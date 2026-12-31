import type { NextRequest } from 'next/server';
import {
  clearMfaPendingCookie,
  readMfaDeviceCookie,
  SessionSecretConfigError,
  setMfaPendingCookie,
  setSessionCookie,
  toPublicAuthSession,
  type AuthScope,
  type ServerAuthSession,
} from '@/lib/server/auth-cookies';
import {
  jsonNoStore,
  readJsonBodyWithLimit,
  sanitizeAuthErrorEs,
  verifyCsrfOrigin,
} from '@/lib/server/bff-security';
import {
  checkIsAdminServer,
  getSupabasePublicConfig,
  hasTrustedMfaDeviceServer,
  isSupabaseServerConfigured,
  listMfaFactorsServer,
  revokeSupabaseTokenBestEffort,
} from '@/lib/server/supabase-server';

interface LoginBody {
  email?: unknown;
  password?: unknown;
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

    if (!isSupabaseServerConfigured()) {
      return jsonNoStore(
        { error: 'Servicio de autenticación no disponible en este momento.' },
        { status: 503 }
      );
    }

    const parsed = await readJsonBodyWithLimit<LoginBody>(request, 16 * 1024);
    if (!parsed.ok) {
      return jsonNoStore({ error: parsed.error }, { status: parsed.status });
    }

    const email =
      typeof parsed.data.email === 'string'
        ? parsed.data.email.trim().toLowerCase()
        : '';
    const password =
      typeof parsed.data.password === 'string' ? parsed.data.password : '';
    const scope: AuthScope =
      parsed.data.scope === 'admin'
        ? 'admin'
        : parsed.data.scope === 'customer'
          ? 'customer'
          : ('' as AuthScope);

    if (!email || !password || (scope !== 'admin' && scope !== 'customer')) {
      return jsonNoStore(
        { error: 'Ingresa tu correo y contraseña para continuar.' },
        { status: 400 }
      );
    }

    const { url, publishableKey } = getSupabasePublicConfig();
    const authRes = await fetch(`${url}/auth/v1/token?grant_type=password`, {
      method: 'POST',
      headers: {
        apikey: publishableKey,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email, password }),
      cache: 'no-store',
    });

    const authData = (await authRes.json().catch(() => ({}))) as {
      access_token?: string;
      refresh_token?: string;
      expires_in?: number;
      user?: { id?: string; email?: string };
      error_description?: string;
      msg?: string;
    };

    if (!authRes.ok || !authData.access_token || !authData.user?.id || !authData.user?.email) {
      return jsonNoStore(
        {
          error: sanitizeAuthErrorEs(
            authData.error_description || authData.msg,
            'Correo o contraseña incorrectos.'
          ),
        },
        { status: authRes.status === 429 ? 429 : 401 }
      );
    }

    const rawSession: ServerAuthSession = {
      access_token: authData.access_token,
      refresh_token: authData.refresh_token ?? '',
      expires_at: Date.now() + (authData.expires_in ?? 3600) * 1000,
      session_created_at: Date.now(),
      user: {
        id: authData.user.id,
        email: authData.user.email,
      },
    };

    const adminCheck = await checkIsAdminServer(rawSession.access_token);
    if (scope === 'admin' && (!adminCheck.ok || !adminCheck.isAdmin)) {
      await revokeSupabaseTokenBestEffort(rawSession.access_token);
      return jsonNoStore(
        {
          error:
            'Esta cuenta no está autorizada como administrador de Granja Jara.',
        },
        { status: 403 }
      );
    }

    const isAdmin = adminCheck.ok && adminCheck.isAdmin;
    const isConfirmedNonAdmin = adminCheck.ok && !adminCheck.isAdmin;

    let factors;
    try {
      factors = await listMfaFactorsServer(rawSession.access_token);
    } catch {
      await revokeSupabaseTokenBestEffort(rawSession.access_token);
      return jsonNoStore(
        {
          error:
            'No pudimos verificar el estado de seguridad 2FA de tu cuenta. Intenta nuevamente.',
        },
        { status: 503 }
      );
    }

    const verifiedTotp = factors.find(
      (f) => f.factor_type === 'totp' && f.status === 'verified'
    );

    if (verifiedTotp) {
      // Trusted device bypass is STRICTLY limited to confirmed non-admin customers on customer scope.
      if (scope === 'customer' && isConfirmedNonAdmin) {
        const rawDeviceToken = await readMfaDeviceCookie(request);
        if (rawDeviceToken) {
          const trusted = await hasTrustedMfaDeviceServer(
            rawSession.access_token,
            rawSession.user.id,
            rawDeviceToken
          );
          if (trusted) {
            const res = jsonNoStore({
              status: 'authenticated',
              session: toPublicAuthSession(rawSession),
              isAdmin: false,
            });
            await setSessionCookie(res, request, 'customer', rawSession);
            clearMfaPendingCookie(res, request);
            return res;
          }
        }
      }

      const res = jsonNoStore({
        status: 'mfa_required',
        mfaChallenge: {
          factorId: verifiedTotp.id,
          email: rawSession.user.email,
        },
      });
      await setMfaPendingCookie(res, request, {
        session: rawSession,
        factorId: verifiedTotp.id,
        scope,
      });
      return res;
    }

    const res = jsonNoStore({
      status: 'authenticated',
      session: toPublicAuthSession(rawSession),
      isAdmin,
    });
    await setSessionCookie(res, request, 'customer', rawSession);
    if (isAdmin) {
      await setSessionCookie(res, request, 'admin', rawSession);
    }
    clearMfaPendingCookie(res, request);
    return res;
  } catch (err) {
    if (err instanceof SessionSecretConfigError) {
      return jsonNoStore(
        { error: 'Error de configuración de seguridad en el servidor.' },
        { status: 500 }
      );
    }
    return jsonNoStore(
      { error: 'No se pudo iniciar sesión en este momento. Intenta nuevamente.' },
      { status: 500 }
    );
  }
}
