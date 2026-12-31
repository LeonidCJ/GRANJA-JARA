import { NextResponse, type NextRequest } from 'next/server';
import {
  clearSessionCookie,
  SessionSecretConfigError,
  setSessionCookie,
  type ServerAuthSession,
} from '@/lib/server/auth-cookies';
import {
  jsonNoStore,
  MAX_PROXY_JSON_BYTES,
  readJsonBodyWithLimit,
  sanitizePreferHeader,
  sanitizeRestErrorEs,
  validateSupabaseProxyTarget,
  verifyCsrfOrigin,
} from '@/lib/server/bff-security';
import {
  getSupabasePublicConfig,
  isSupabaseServerConfigured,
  resolveValidServerSession,
} from '@/lib/server/supabase-server';

function resolveSelfPlaceholdersInSearch(
  rawSearch: string,
  session: ServerAuthSession | null
): string {
  if (!rawSearch || !rawSearch.includes('__self__') || !session) {
    return rawSearch;
  }
  return rawSearch.replaceAll('__self__', encodeURIComponent(session.user.id));
}

function resolveSelfPlaceholdersInBody(
  body: unknown,
  resourcePath: string,
  scope: 'admin' | 'customer',
  session: ServerAuthSession | null
): unknown {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return body;
  }

  const record = { ...(body as Record<string, unknown>) };

  if (scope === 'customer' && resourcePath === 'site_feedback') {
    record.user_id = session ? session.user.id : null;
    return record;
  }

  if (session) {
    if (record.user_id === '__self__') {
      record.user_id = session.user.id;
    }
    if (record.customer_user_id === '__self__') {
      record.customer_user_id = session.user.id;
    }
    if (record.customer_email === '__self__') {
      record.customer_email = session.user.email;
    }
  }

  return record;
}

async function handleProxy(
  request: NextRequest,
  context: { params: Promise<{ scope: string; path: string[] }> },
  method: 'GET' | 'POST' | 'PATCH' | 'DELETE'
): Promise<NextResponse> {
  try {
    if (method !== 'GET') {
      const csrf = verifyCsrfOrigin(request);
      if (!csrf.ok) {
        return jsonNoStore(
          { error: 'Solicitud bloqueada por validación de origen.' },
          { status: 403 }
        );
      }
    }

    const { scope, path } = await context.params;
    const target = validateSupabaseProxyTarget(scope, path, method);
    if (!target.ok) {
      return jsonNoStore({ error: target.error }, { status: target.status });
    }

    if (!isSupabaseServerConfigured()) {
      return jsonNoStore(
        { error: 'Supabase no está configurado en las variables de entorno.' },
        { status: 503 }
      );
    }

    const { session, refreshed, expired } = await resolveValidServerSession(
      request,
      target.scope
    );

    if (!session && !target.allowAnonFallback) {
      const res = jsonNoStore(
        { error: 'Tu sesión venció. Vuelve a iniciar sesión para continuar.' },
        { status: 401 }
      );
      if (expired) {
        clearSessionCookie(res, request, target.scope);
      }
      return res;
    }

    let payloadToSend: unknown;
    const hasBody = method === 'POST' || method === 'PATCH';
    if (hasBody) {
      const parsedBody = await readJsonBodyWithLimit<unknown>(
        request,
        MAX_PROXY_JSON_BYTES
      );
      if (!parsedBody.ok) {
        return jsonNoStore(
          { error: parsedBody.error },
          { status: parsedBody.status }
        );
      }
      payloadToSend = resolveSelfPlaceholdersInBody(
        parsedBody.data,
        target.resourcePath,
        target.scope,
        session
      );
    }

    const { url, publishableKey } = getSupabasePublicConfig();
    const resolvedSearch = resolveSelfPlaceholdersInSearch(
      request.nextUrl.search,
      session
    );

    if (resolvedSearch.includes('__self__')) {
      return jsonNoStore(
        { error: 'Tu sesión venció. Vuelve a iniciar sesión para continuar.' },
        { status: 401 }
      );
    }

    const upstreamHeaders: Record<string, string> = {
      apikey: publishableKey,
      Authorization: `Bearer ${session ? session.access_token : publishableKey}`,
    };

    if (hasBody) {
      upstreamHeaders['Content-Type'] = 'application/json';
    }

    const safePrefer = sanitizePreferHeader(request.headers.get('prefer'));
    if (safePrefer) {
      upstreamHeaders['Prefer'] = safePrefer;
    }

    const upstreamRes = await fetch(
      `${url}/rest/v1/${target.resourcePath}${resolvedSearch}`,
      {
        method,
        headers: upstreamHeaders,
        body: hasBody ? JSON.stringify(payloadToSend ?? {}) : undefined,
        cache: 'no-store',
      }
    );

    if (!upstreamRes.ok) {
      let rawMessage: string | undefined;
      try {
        const errData = (await upstreamRes.json()) as {
          message?: string;
          details?: string;
          hint?: string;
        };
        rawMessage = errData.message || errData.details;
      } catch {
        // fallback to generic message
      }

      const status =
        upstreamRes.status >= 400 && upstreamRes.status < 600
          ? upstreamRes.status
          : 500;
      const errRes = jsonNoStore(
        { error: sanitizeRestErrorEs(rawMessage, status) },
        { status }
      );

      if (status === 401 && session) {
        clearSessionCookie(errRes, request, target.scope);
      } else if (refreshed && session) {
        await setSessionCookie(errRes, request, target.scope, session);
      }
      return errRes;
    }

    if (upstreamRes.status === 204) {
      const noContentRes = new NextResponse(null, {
        status: 204,
        headers: { 'Cache-Control': 'private, no-store' },
      });
      if (refreshed && session) {
        await setSessionCookie(noContentRes, request, target.scope, session);
      } else if (expired && !session) {
        clearSessionCookie(noContentRes, request, target.scope);
      }
      return noContentRes;
    }

    const text = await upstreamRes.text();
    const data = text ? (JSON.parse(text) as unknown) : null;
    const okRes = jsonNoStore(data, { status: upstreamRes.status });
    if (refreshed && session) {
      await setSessionCookie(okRes, request, target.scope, session);
    } else if (expired && !session) {
      clearSessionCookie(okRes, request, target.scope);
    }
    return okRes;
  } catch (err) {
    if (err instanceof SessionSecretConfigError) {
      return jsonNoStore(
        { error: 'Error de configuración de seguridad en el servidor.' },
        { status: 500 }
      );
    }
    return jsonNoStore(
      {
        error:
          'No pudimos completar la operación. Verifica tu conexión e intenta nuevamente.',
      },
      { status: 500 }
    );
  }
}

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ scope: string; path: string[] }> }
) {
  return handleProxy(request, context, 'GET');
}

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ scope: string; path: string[] }> }
) {
  return handleProxy(request, context, 'POST');
}

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ scope: string; path: string[] }> }
) {
  return handleProxy(request, context, 'PATCH');
}

export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ scope: string; path: string[] }> }
) {
  return handleProxy(request, context, 'DELETE');
}
