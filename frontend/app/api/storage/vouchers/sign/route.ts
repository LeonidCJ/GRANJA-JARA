import type { NextRequest } from 'next/server';
import {
  clearSessionCookie,
  SessionSecretConfigError,
  setSessionCookie,
  type AuthScope,
} from '@/lib/server/auth-cookies';
import {
  isValidVoucherPathServer,
  jsonNoStore,
  MAX_SIGN_JSON_BYTES,
  readJsonBodyWithLimit,
  verifyCsrfOrigin,
} from '@/lib/server/bff-security';
import {
  getSupabasePublicConfig,
  isSupabaseServerConfigured,
  resolveValidServerSession,
} from '@/lib/server/supabase-server';

interface SignBody {
  voucherPath?: unknown;
  scope?: unknown;
}

export async function POST(request: NextRequest) {
  try {
    const csrf = verifyCsrfOrigin(request);
    if (!csrf.ok) {
      return jsonNoStore(
        { error: 'Solicitud bloqueada por validación de origen.' },
        { status: 403 }
      );
    }

    const parsed = await readJsonBodyWithLimit<SignBody>(
      request,
      MAX_SIGN_JSON_BYTES
    );
    if (!parsed.ok) {
      return jsonNoStore({ error: parsed.error }, { status: parsed.status });
    }

    const scope: AuthScope | '' =
      parsed.data.scope === 'admin'
        ? 'admin'
        : parsed.data.scope === 'customer'
          ? 'customer'
          : '';
    if (scope !== 'admin' && scope !== 'customer') {
      return jsonNoStore({ error: 'Ámbito no válido.' }, { status: 400 });
    }

    if (!isValidVoucherPathServer(parsed.data.voucherPath)) {
      return jsonNoStore(
        { error: 'Ruta de archivo de comprobante no válida.' },
        { status: 400 }
      );
    }
    const safePath = parsed.data.voucherPath.trim();

    if (!isSupabaseServerConfigured()) {
      return jsonNoStore({ signedUrl: null });
    }

    const { session, refreshed, expired } = await resolveValidServerSession(
      request,
      scope
    );
    if (!session) {
      const res = jsonNoStore(
        { error: 'Tu sesión venció. Vuelve a iniciar sesión para continuar.' },
        { status: 401 }
      );
      if (expired) clearSessionCookie(res, request, scope);
      return res;
    }

    const encodedPath = safePath
      .split('/')
      .map((segment) => encodeURIComponent(segment))
      .join('/');

    const { url, publishableKey } = getSupabasePublicConfig();
    const signRes = await fetch(
      `${url}/storage/v1/object/sign/vouchers/${encodedPath}`,
      {
        method: 'POST',
        headers: {
          apikey: publishableKey,
          Authorization: `Bearer ${session.access_token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ expiresIn: 3600 }),
        cache: 'no-store',
      }
    );

    if (!signRes.ok) {
      const res = jsonNoStore({ signedUrl: null });
      if (refreshed) {
        await setSessionCookie(res, request, scope, session);
      }
      return res;
    }

    const data = (await signRes.json().catch(() => ({}))) as { signedURL?: unknown };
    const signedUrl =
      typeof data.signedURL === 'string' &&
      data.signedURL.startsWith('/') &&
      !data.signedURL.startsWith('//')
        ? `${url}/storage/v1${data.signedURL}`
        : null;

    const res = jsonNoStore({ signedUrl });
    if (refreshed) {
      await setSessionCookie(res, request, scope, session);
    }
    return res;
  } catch (err) {
    if (err instanceof SessionSecretConfigError) {
      return jsonNoStore(
        { error: 'Error de configuración de seguridad en el servidor.' },
        { status: 500 }
      );
    }
    return jsonNoStore(
      { error: 'No se pudo obtener el enlace del comprobante.' },
      { status: 500 }
    );
  }
}
