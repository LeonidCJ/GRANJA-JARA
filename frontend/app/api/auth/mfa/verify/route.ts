import type { NextRequest } from 'next/server';
import {
  clearMfaPendingCookie,
  clearSessionCookie,
  readMfaDeviceCookie,
  readMfaPendingCookie,
  SessionSecretConfigError,
  setMfaDeviceCookie,
  setSessionCookie,
  toPublicAuthSession,
  type AuthScope,
  type ServerAuthSession,
} from '@/lib/server/auth-cookies';
import {
  isValidUuidServer,
  jsonNoStore,
  readJsonBodyWithLimit,
  sanitizeAuthErrorEs,
  verifyCsrfOrigin,
} from '@/lib/server/bff-security';
import {
  checkIsAdminServer,
  generateRandomHexToken,
  getJwtAalServer,
  getSupabasePublicConfig,
  isSupabaseServerConfigured,
  registerTrustedMfaDeviceServer,
  resolveValidServerSession,
  revokeSupabaseTokenBestEffort,
} from '@/lib/server/supabase-server';

interface MfaVerifyBody {
  code?: unknown;
  factorId?: unknown;
  trustDevice?: unknown;
  mode?: unknown;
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
        { error: 'Servicio de autenticación no disponible.' },
        { status: 503 }
      );
    }

    const parsed = await readJsonBodyWithLimit<MfaVerifyBody>(request, 8 * 1024);
    if (!parsed.ok) {
      return jsonNoStore({ error: parsed.error }, { status: parsed.status });
    }

    const mode = parsed.data.mode;
    if (mode !== 'login' && mode !== 'enroll' && mode !== 'step_up') {
      return jsonNoStore({ error: 'Modo de verificación 2FA no válido.' }, { status: 400 });
    }

    const rawCode = typeof parsed.data.code === 'string' ? parsed.data.code : '';
    const cleanCode = rawCode.replace(/\s+/g, '');
    if (!/^\d{6}$/.test(cleanCode)) {
      return jsonNoStore(
        { error: 'Ingresa el código de 6 dígitos de tu app autenticadora.' },
        { status: 400 }
      );
    }

    let baseSession: ServerAuthSession;
    let effectiveFactorId: string;
    let scope: AuthScope = 'customer';
    let refreshedCustomerSession = false;

    const persistRefreshedIfNeeded = async (
      response: ReturnType<typeof jsonNoStore>,
      status: number
    ) => {
      if (refreshedCustomerSession && status !== 401) {
        await setSessionCookie(response, request, 'customer', baseSession);
      }
      return response;
    };

    if (mode === 'login') {
      const pending = await readMfaPendingCookie(request);
      if (!pending) {
        const res = jsonNoStore(
          { error: 'Tu verificación 2FA expiró. Vuelve a iniciar sesión.' },
          { status: 401 }
        );
        clearMfaPendingCookie(res, request);
        return res;
      }

      const providedFactorId =
        typeof parsed.data.factorId === 'string' ? parsed.data.factorId.trim() : '';
      if (providedFactorId && providedFactorId !== pending.factorId) {
        return jsonNoStore(
          { error: 'El factor de verificación no coincide con la sesión pendiente.' },
          { status: 400 }
        );
      }

      effectiveFactorId = pending.factorId;
      baseSession = pending.session;
      scope = pending.scope;
    } else {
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
      refreshedCustomerSession = refreshed;
      baseSession = session;
      scope = 'customer';
      if (!isValidUuidServer(parsed.data.factorId)) {
        return persistRefreshedIfNeeded(
          jsonNoStore({ error: 'Identificador de factor 2FA no válido.' }, { status: 400 }),
          400
        );
      }
      effectiveFactorId = parsed.data.factorId.trim();
    }

    if (!isValidUuidServer(effectiveFactorId)) {
      return persistRefreshedIfNeeded(
        jsonNoStore({ error: 'Identificador de factor 2FA no válido.' }, { status: 400 }),
        400
      );
    }

    const { url, publishableKey } = getSupabasePublicConfig();
    const encodedFactorId = encodeURIComponent(effectiveFactorId);

    const chRes = await fetch(
      `${url}/auth/v1/factors/${encodedFactorId}/challenge`,
      {
        method: 'POST',
        headers: {
          apikey: publishableKey,
          Authorization: `Bearer ${baseSession.access_token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({}),
        cache: 'no-store',
      }
    );

    const chData = (await chRes.json().catch(() => ({}))) as {
      id?: string;
      msg?: string;
      message?: string;
      error_description?: string;
    };

    if (!chRes.ok || !chData.id) {
      const status = chRes.status === 429 ? 429 : 401;
      const errRes = jsonNoStore(
        {
          error: sanitizeAuthErrorEs(
            chData.error_description || chData.msg || chData.message,
            'No se pudo iniciar la verificación 2FA.'
          ),
        },
        { status }
      );
      if (refreshedCustomerSession && chRes.status !== 401) {
        await setSessionCookie(errRes, request, 'customer', baseSession);
      }
      return errRes;
    }

    const verRes = await fetch(`${url}/auth/v1/factors/${encodedFactorId}/verify`, {
      method: 'POST',
      headers: {
        apikey: publishableKey,
        Authorization: `Bearer ${baseSession.access_token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        challenge_id: chData.id,
        code: cleanCode,
      }),
      cache: 'no-store',
    });

    const verData = (await verRes.json().catch(() => ({}))) as {
      access_token?: string;
      refresh_token?: string;
      expires_in?: number;
      user?: { id?: string; email?: string };
      msg?: string;
      message?: string;
      error_description?: string;
    };

    if (
      !verRes.ok ||
      !verData.access_token ||
      !verData.user?.id ||
      !verData.user?.email
    ) {
      const status = verRes.status === 429 ? 429 : 401;
      const errRes = jsonNoStore(
        {
          error: sanitizeAuthErrorEs(
            verData.error_description || verData.msg || verData.message,
            'Código incorrecto o expirado. Verifica los 6 dígitos en tu app autenticadora.'
          ),
        },
        { status }
      );
      // Keep the rotated customer refresh token when user simply mistypes the TOTP code.
      if (refreshedCustomerSession && verRes.status !== 401) {
        await setSessionCookie(errRes, request, 'customer', baseSession);
      }
      return errRes;
    }

    const upgraded: ServerAuthSession = {
      access_token: verData.access_token,
      refresh_token: verData.refresh_token ?? baseSession.refresh_token,
      expires_at: Date.now() + (verData.expires_in ?? 3600) * 1000,
      session_created_at: baseSession.session_created_at,
      user: {
        id: verData.user.id,
        email: verData.user.email,
      },
    };

    const adminCheck = await checkIsAdminServer(upgraded.access_token);
    const isAdmin = adminCheck.ok && adminCheck.isAdmin;
    const isConfirmedNonAdmin = adminCheck.ok && !adminCheck.isAdmin;

    if (mode === 'login' && scope === 'admin' && !isAdmin) {
      await revokeSupabaseTokenBestEffort(upgraded.access_token);
      const res = jsonNoStore(
        {
          error:
            'Esta cuenta no está autorizada como administrador de Granja Jara.',
        },
        { status: 403 }
      );
      clearMfaPendingCookie(res, request);
      return res;
    }

    const res = jsonNoStore({
      session: toPublicAuthSession(upgraded),
      isAdmin,
    });

    await setSessionCookie(res, request, 'customer', upgraded);
    if (isAdmin && getJwtAalServer(upgraded.access_token) === 'aal2') {
      await setSessionCookie(res, request, 'admin', upgraded);
    }

    if (mode === 'login') {
      clearMfaPendingCookie(res, request);
      // NEVER register or issue gj_mfa_device for admin users.
      const shouldTrustDevice =
        scope === 'customer' &&
        parsed.data.trustDevice === true &&
        isConfirmedNonAdmin;

      if (shouldTrustDevice) {
        const existingDeviceToken = await readMfaDeviceCookie(request);
        const deviceToken = existingDeviceToken ?? generateRandomHexToken(32);
        const registered = await registerTrustedMfaDeviceServer(
          upgraded.access_token,
          upgraded.user.id,
          deviceToken,
          request.headers.get('user-agent'),
          30
        );
        if (registered) {
          await setMfaDeviceCookie(res, request, deviceToken);
        }
      }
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
      { error: 'No pudimos verificar el código 2FA. Intenta nuevamente.' },
      { status: 500 }
    );
  }
}
