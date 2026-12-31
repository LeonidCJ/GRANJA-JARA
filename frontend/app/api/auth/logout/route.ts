import type { NextRequest } from 'next/server';
import {
  clearMfaPendingCookie,
  clearSessionCookie,
  readMfaPendingCookie,
  readSessionCookie,
  SessionSecretConfigError,
} from '@/lib/server/auth-cookies';
import {
  jsonNoStore,
  readJsonBodyWithLimit,
  verifyCsrfOrigin,
} from '@/lib/server/bff-security';
import { revokeSupabaseTokenBestEffort } from '@/lib/server/supabase-server';

interface LogoutBody {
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

    const parsed = await readJsonBodyWithLimit<LogoutBody>(request, 4 * 1024);
    const scope =
      parsed.ok &&
      (parsed.data.scope === 'customer' ||
        parsed.data.scope === 'admin' ||
        parsed.data.scope === 'all')
        ? parsed.data.scope
        : 'all';

    const [{ session: customerSession }, { session: adminSession }, pending] =
      await Promise.all([
        readSessionCookie(request, 'customer'),
        readSessionCookie(request, 'admin'),
        readMfaPendingCookie(request),
      ]);

    let clearCustomer = scope === 'customer' || scope === 'all';
    let clearAdmin = scope === 'admin' || scope === 'all';

    // If the same account holds both cookies, keep unified sign-out consistent.
    if (
      customerSession &&
      adminSession &&
      customerSession.user.email.toLowerCase() === adminSession.user.email.toLowerCase()
    ) {
      if (clearAdmin) clearCustomer = true;
      if (clearCustomer) clearAdmin = true;
    }

    const tokensToRevoke = new Set<string>();
    if (clearCustomer && customerSession?.access_token) {
      tokensToRevoke.add(customerSession.access_token);
    }
    if (clearAdmin && adminSession?.access_token) {
      tokensToRevoke.add(adminSession.access_token);
    }
    if (pending?.session.access_token) {
      tokensToRevoke.add(pending.session.access_token);
    }

    await Promise.all(
      Array.from(tokensToRevoke).map((token) => revokeSupabaseTokenBestEffort(token))
    );

    const res = jsonNoStore({ ok: true });
    if (clearCustomer) clearSessionCookie(res, request, 'customer');
    if (clearAdmin) clearSessionCookie(res, request, 'admin');
    clearMfaPendingCookie(res, request);
    return res;
  } catch (err) {
    if (err instanceof SessionSecretConfigError) {
      return jsonNoStore(
        { error: 'Error de configuración de seguridad en el servidor.' },
        { status: 500 }
      );
    }
    const res = jsonNoStore({ ok: true });
    clearSessionCookie(res, request, 'customer');
    clearSessionCookie(res, request, 'admin');
    clearMfaPendingCookie(res, request);
    return res;
  }
}
