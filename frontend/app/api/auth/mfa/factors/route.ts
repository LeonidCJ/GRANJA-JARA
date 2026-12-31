import type { NextRequest } from 'next/server';
import {
  clearSessionCookie,
  SessionSecretConfigError,
  setSessionCookie,
} from '@/lib/server/auth-cookies';
import { jsonNoStore } from '@/lib/server/bff-security';
import {
  isSupabaseServerConfigured,
  listMfaFactorsServer,
  listTrustedMfaDevicesServer,
  resolveValidServerSession,
} from '@/lib/server/supabase-server';

export async function GET(request: NextRequest) {
  try {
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

    let factors;
    try {
      factors = await listMfaFactorsServer(session.access_token);
    } catch (err) {
      const errRes = jsonNoStore(
        {
          error:
            err instanceof Error
              ? err.message
              : 'No pudimos verificar el estado de seguridad 2FA de tu cuenta.',
        },
        { status: 503 }
      );
      if (refreshed) {
        await setSessionCookie(errRes, request, 'customer', session);
      }
      return errRes;
    }

    const trustedDevices = await listTrustedMfaDevicesServer(session.access_token);

    const res = jsonNoStore({ factors, trustedDevices });
    if (refreshed) {
      await setSessionCookie(res, request, 'customer', session);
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
      { error: 'No pudimos cargar la configuración 2FA de tu cuenta.' },
      { status: 500 }
    );
  }
}
