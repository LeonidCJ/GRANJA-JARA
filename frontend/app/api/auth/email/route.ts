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

interface EmailBody {
  newEmail?: unknown;
}

const BASIC_EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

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

    const parsed = await readJsonBodyWithLimit<EmailBody>(request, 4 * 1024);
    if (!parsed.ok) {
      return respondWithRefreshed({ error: parsed.error }, parsed.status);
    }

    const newEmail =
      typeof parsed.data.newEmail === 'string'
        ? parsed.data.newEmail.trim().toLowerCase()
        : '';

    if (!newEmail || !BASIC_EMAIL_REGEX.test(newEmail)) {
      return respondWithRefreshed(
        { error: 'Ingresa un correo electrónico válido.' },
        400
      );
    }

    const { url, publishableKey } = getSupabasePublicConfig();
    const updateRes = await fetch(`${url}/auth/v1/user`, {
      method: 'PUT',
      headers: {
        apikey: publishableKey,
        Authorization: `Bearer ${session.access_token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email: newEmail }),
      cache: 'no-store',
    });

    if (!updateRes.ok) {
      const data = (await updateRes.json().catch(() => ({}))) as {
        msg?: string;
        message?: string;
        error_description?: string;
      };
      return respondWithRefreshed(
        {
          error: sanitizeAuthErrorEs(
            data.error_description || data.msg || data.message,
            'No se pudo solicitar el cambio de correo.'
          ),
        },
        updateRes.status === 429 ? 429 : updateRes.status === 401 ? 401 : 400
      );
    }

    return respondWithRefreshed({ ok: true }, 200);
  } catch (err) {
    if (err instanceof SessionSecretConfigError) {
      return jsonNoStore(
        { error: 'Error de configuración de seguridad en el servidor.' },
        { status: 500 }
      );
    }
    return jsonNoStore(
      { error: 'No se pudo solicitar el cambio de correo.' },
      { status: 500 }
    );
  }
}
