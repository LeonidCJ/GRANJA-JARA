import type { NextRequest } from 'next/server';
import {
  SessionSecretConfigError,
  setSessionCookie,
  toPublicAuthSession,
  type ServerAuthSession,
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
  verifyIsAdminServer,
} from '@/lib/server/supabase-server';
import type { DeliveryMethod } from '@/lib/types';

interface SignupBody {
  email?: unknown;
  password?: unknown;
  fullName?: unknown;
  phone?: unknown;
  preferredDelivery?: unknown;
  address?: unknown;
}

const VALID_DELIVERIES = new Set<DeliveryMethod>(['ESTABLECIMIENTO', 'ETSA', 'FRAMEL']);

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
        { error: 'Servicio de registro no disponible en este momento.' },
        { status: 503 }
      );
    }

    const parsed = await readJsonBodyWithLimit<SignupBody>(request, 16 * 1024);
    if (!parsed.ok) {
      return jsonNoStore({ error: parsed.error }, { status: parsed.status });
    }

    const email =
      typeof parsed.data.email === 'string'
        ? parsed.data.email.trim().toLowerCase()
        : '';
    const password =
      typeof parsed.data.password === 'string' ? parsed.data.password : '';
    const fullName =
      typeof parsed.data.fullName === 'string' ? parsed.data.fullName.trim() : '';
    const phone =
      typeof parsed.data.phone === 'string' ? parsed.data.phone.trim() : '';
    const rawDelivery =
      typeof parsed.data.preferredDelivery === 'string'
        ? (parsed.data.preferredDelivery as DeliveryMethod)
        : 'ESTABLECIMIENTO';
    const preferredDelivery: DeliveryMethod = VALID_DELIVERIES.has(rawDelivery)
      ? rawDelivery
      : 'ESTABLECIMIENTO';
    const address =
      typeof parsed.data.address === 'string' ? parsed.data.address.trim() : '';

    if (!email || !password || !fullName || !phone) {
      return jsonNoStore(
        { error: 'Completa tu correo, contraseña, nombre y teléfono para registrarte.' },
        { status: 400 }
      );
    }

    const { url, publishableKey } = getSupabasePublicConfig();
    const signupRes = await fetch(`${url}/auth/v1/signup`, {
      method: 'POST',
      headers: {
        apikey: publishableKey,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email,
        password,
        data: {
          full_name: fullName,
          phone,
        },
      }),
      cache: 'no-store',
    });

    const data = (await signupRes.json().catch(() => ({}))) as {
      access_token?: string;
      refresh_token?: string;
      expires_in?: number;
      user?: { id?: string; email?: string };
      error_description?: string;
      msg?: string;
      message?: string;
    };

    if (!signupRes.ok) {
      const rawErr = data.error_description || data.msg || data.message;
      const lower = (rawErr ?? '').toLowerCase();
      const status =
        signupRes.status === 429
          ? 429
          : lower.includes('already')
            ? 409
            : 400;
      return jsonNoStore(
        { error: sanitizeAuthErrorEs(rawErr, 'No se pudo crear tu cuenta.') },
        { status }
      );
    }

    if (data.access_token && data.user?.id && data.user?.email) {
      const session: ServerAuthSession = {
        access_token: data.access_token,
        refresh_token: data.refresh_token ?? '',
        expires_at: Date.now() + (data.expires_in ?? 3600) * 1000,
        session_created_at: Date.now(),
        user: {
          id: data.user.id,
          email: data.user.email,
        },
      };

      // Best-effort initial customer profile upsert
      await fetch(`${url}/rest/v1/customer_profiles?on_conflict=user_id`, {
        method: 'POST',
        headers: {
          apikey: publishableKey,
          Authorization: `Bearer ${session.access_token}`,
          'Content-Type': 'application/json',
          Prefer: 'resolution=merge-duplicates,return=minimal',
        },
        body: JSON.stringify({
          user_id: session.user.id,
          full_name: fullName,
          phone,
          preferred_delivery: preferredDelivery,
          address,
          updated_at: new Date().toISOString(),
        }),
        cache: 'no-store',
      }).catch(() => {});

      const isAdmin = await verifyIsAdminServer(session.access_token);
      const res = jsonNoStore({
        session: toPublicAuthSession(session),
        isAdmin,
        needsEmailConfirmation: false,
      });

      await setSessionCookie(res, request, 'customer', session);
      if (isAdmin) {
        await setSessionCookie(res, request, 'admin', session);
      }
      return res;
    }

    return jsonNoStore({
      session: null,
      isAdmin: false,
      needsEmailConfirmation: true,
    });
  } catch (err) {
    if (err instanceof SessionSecretConfigError) {
      return jsonNoStore(
        { error: 'Error de configuración de seguridad en el servidor.' },
        { status: 500 }
      );
    }
    return jsonNoStore(
      { error: 'No se pudo crear tu cuenta en este momento.' },
      { status: 500 }
    );
  }
}
