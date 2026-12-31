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
  revokeSupabaseTokenBestEffort,
} from '@/lib/server/supabase-server';

interface PasswordBody {
  currentPassword?: unknown;
  newPassword?: unknown;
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

    const parsed = await readJsonBodyWithLimit<PasswordBody>(request, 8 * 1024);
    if (!parsed.ok) {
      return respondWithRefreshed({ error: parsed.error }, parsed.status);
    }

    const currentPassword =
      typeof parsed.data.currentPassword === 'string'
        ? parsed.data.currentPassword
        : '';
    const newPassword =
      typeof parsed.data.newPassword === 'string' ? parsed.data.newPassword : '';

    if (!currentPassword || !newPassword || newPassword.length < 8) {
      return respondWithRefreshed(
        { error: 'La nueva contraseña debe tener al menos 8 caracteres.' },
        400
      );
    }

    const { url, publishableKey } = getSupabasePublicConfig();

    // Confirm current password first
    const checkRes = await fetch(`${url}/auth/v1/token?grant_type=password`, {
      method: 'POST',
      headers: {
        apikey: publishableKey,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email: session.user.email.trim().toLowerCase(),
        password: currentPassword,
      }),
      cache: 'no-store',
    });

    const checkData = (await checkRes.json().catch(() => ({}))) as {
      access_token?: string;
    };

    if (!checkRes.ok) {
      return respondWithRefreshed(
        { error: 'La contraseña actual es incorrecta.' },
        400
      );
    }

    if (checkData.access_token) {
      await revokeSupabaseTokenBestEffort(checkData.access_token, 'local');
    }

    const updateRes = await fetch(`${url}/auth/v1/user`, {
      method: 'PUT',
      headers: {
        apikey: publishableKey,
        Authorization: `Bearer ${session.access_token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ password: newPassword }),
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
            'No se pudo actualizar la contraseña.'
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
      { error: 'No se pudo actualizar la contraseña.' },
      { status: 500 }
    );
  }
}
