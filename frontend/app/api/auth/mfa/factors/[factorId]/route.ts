import type { NextRequest } from 'next/server';
import {
  clearSessionCookie,
  SessionSecretConfigError,
  setSessionCookie,
} from '@/lib/server/auth-cookies';
import {
  isValidUuidServer,
  jsonNoStore,
  sanitizeAuthErrorEs,
  verifyCsrfOrigin,
} from '@/lib/server/bff-security';
import {
  getSupabasePublicConfig,
  isSupabaseServerConfigured,
  resolveValidServerSession,
} from '@/lib/server/supabase-server';

export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ factorId: string }> }
) {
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

    const { factorId } = await context.params;
    if (!isValidUuidServer(factorId)) {
      return jsonNoStore(
        { error: 'Identificador de factor 2FA no válido.' },
        { status: 400 }
      );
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
      `${url}/auth/v1/factors/${encodeURIComponent(factorId.trim())}`,
      {
        method: 'DELETE',
        headers: {
          apikey: publishableKey,
          Authorization: `Bearer ${session.access_token}`,
        },
        cache: 'no-store',
      }
    );

    if (!delRes.ok) {
      const data = (await delRes.json().catch(() => ({}))) as {
        msg?: string;
        message?: string;
        error_description?: string;
      };
      const rawErr = data.error_description || data.msg || data.message;
      const status =
        delRes.status === 401
          ? 401
          : delRes.status === 403 || (rawErr ?? '').toLowerCase().includes('aal2')
            ? 403
            : 400;
      const errRes = jsonNoStore(
        {
          error: sanitizeAuthErrorEs(
            rawErr,
            'No se pudo desactivar la doble autenticación. Vuelve a iniciar sesión e intenta.'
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
      { error: 'No se pudo desactivar la doble autenticación.' },
      { status: 500 }
    );
  }
}
