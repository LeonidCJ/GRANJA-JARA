import type { NextRequest } from 'next/server';
import {
  clearSessionCookie,
  SessionSecretConfigError,
  setSessionCookie,
} from '@/lib/server/auth-cookies';
import {
  jsonNoStore,
  readJsonBodyWithLimit,
  sanitizeAuthErrorEs,
  verifyCsrfOrigin,
} from '@/lib/server/bff-security';
import {
  getSupabasePublicConfig,
  isSupabaseServerConfigured,
  resolveValidServerSession,
} from '@/lib/server/supabase-server';

interface EnrollBody {
  friendlyName?: unknown;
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

    if (!isSupabaseServerConfigured()) {
      return jsonNoStore({ error: 'Servicio no disponible.' }, { status: 503 });
    }

    const { session, refreshed, expired } = await resolveValidServerSession(
      request,
      'customer'
    );
    if (!session) {
      const res = jsonNoStore(
        { error: 'Tu sesión venció. Vuelve a iniciar sesión para continuar.' },
        { status: 401 }
      );
      if (expired) clearSessionCookie(res, request, 'customer');
      return res;
    }

    const respondWithRefreshed = async (
      body: Record<string, unknown>,
      status = 200
    ) => {
      const res = jsonNoStore(body, { status });
      if (refreshed && status !== 401) {
        await setSessionCookie(res, request, 'customer', session);
      }
      return res;
    };

    const parsed = await readJsonBodyWithLimit<EnrollBody>(request, 4 * 1024);
    if (!parsed.ok) {
      return respondWithRefreshed({ error: parsed.error }, parsed.status);
    }

    const friendlyName =
      typeof parsed.data.friendlyName === 'string' && parsed.data.friendlyName.trim()
        ? parsed.data.friendlyName.trim().slice(0, 80)
        : 'Granja Jara';

    const { url, publishableKey } = getSupabasePublicConfig();
    const enrollRes = await fetch(`${url}/auth/v1/factors`, {
      method: 'POST',
      headers: {
        apikey: publishableKey,
        Authorization: `Bearer ${session.access_token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        factor_type: 'totp',
        friendly_name: friendlyName,
        issuer: 'Granja Jara',
      }),
      cache: 'no-store',
    });

    const data = (await enrollRes.json().catch(() => ({}))) as {
      id?: string;
      totp?: { qr_code?: string; secret?: string; uri?: string };
      msg?: string;
      message?: string;
      error_description?: string;
    };

    if (!enrollRes.ok || !data.id || !data.totp?.qr_code || !data.totp?.secret) {
      return respondWithRefreshed(
        {
          error: sanitizeAuthErrorEs(
            data.error_description || data.msg || data.message,
            'No se pudo iniciar la configuración de doble autenticación.'
          ),
        },
        enrollRes.status === 429 ? 429 : enrollRes.status === 401 ? 401 : 400
      );
    }

    return respondWithRefreshed({
      id: data.id,
      qr_code: data.totp.qr_code,
      secret: data.totp.secret,
      uri: data.totp.uri ?? '',
    });
  } catch (err) {
    if (err instanceof SessionSecretConfigError) {
      return jsonNoStore(
        { error: 'Error de configuración de seguridad en el servidor.' },
        { status: 500 }
      );
    }
    return jsonNoStore(
      { error: 'No se pudo iniciar la configuración de doble autenticación.' },
      { status: 500 }
    );
  }
}
