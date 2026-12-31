import type { NextRequest } from 'next/server';
import {
  clearMfaDeviceCookie,
  clearSessionCookie,
  SessionSecretConfigError,
  setSessionCookie,
} from '@/lib/server/auth-cookies';
import {
  jsonNoStore,
  sanitizeRestErrorEs,
  verifyCsrfOrigin,
} from '@/lib/server/bff-security';
import {
  getSupabasePublicConfig,
  isSupabaseServerConfigured,
  resolveValidServerSession,
} from '@/lib/server/supabase-server';

export async function DELETE(request: NextRequest) {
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

    const { url, publishableKey } = getSupabasePublicConfig();
    const delRes = await fetch(
      `${url}/rest/v1/trusted_mfa_devices?user_id=eq.${encodeURIComponent(
        session.user.id
      )}`,
      {
        method: 'DELETE',
        headers: {
          apikey: publishableKey,
          Authorization: `Bearer ${session.access_token}`,
          Prefer: 'return=minimal',
        },
        cache: 'no-store',
      }
    );

    if (!delRes.ok) {
      const errData = (await delRes.json().catch(() => ({}))) as {
        message?: string;
        details?: string;
      };
      const status = delRes.status === 401 ? 401 : 400;
      const errRes = jsonNoStore(
        {
          error: sanitizeRestErrorEs(
            errData.message || errData.details,
            delRes.status
          ),
        },
        { status }
      );
      if (refreshed && status !== 401) {
        await setSessionCookie(errRes, request, 'customer', session);
      }
      return errRes;
    }

    const res = jsonNoStore({ ok: true });
    clearMfaDeviceCookie(res, request);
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
      { error: 'No se pudieron cerrar los dispositivos confiables.' },
      { status: 500 }
    );
  }
}
