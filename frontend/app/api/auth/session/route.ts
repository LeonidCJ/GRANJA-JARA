import type { NextRequest } from 'next/server';
import {
  clearSessionCookie,
  SessionSecretConfigError,
  setSessionCookie,
  toPublicAuthSession,
  type ServerAuthSession,
} from '@/lib/server/auth-cookies';
import { jsonNoStore } from '@/lib/server/bff-security';
import {
  getJwtAalServer,
  isAdminSessionAuthorizedAal2,
  isSupabaseServerConfigured,
  resolveValidServerSession,
  verifyIsAdminServer,
} from '@/lib/server/supabase-server';

export async function GET(request: NextRequest) {
  try {
    const scopeParam = request.nextUrl.searchParams.get('scope') ?? 'customer';
    if (scopeParam !== 'customer' && scopeParam !== 'admin') {
      return jsonNoStore({ error: 'Ámbito de sesión no válido.' }, { status: 400 });
    }

    if (!isSupabaseServerConfigured()) {
      return jsonNoStore({ session: null, isAdmin: false });
    }

    if (scopeParam === 'admin') {
      const { session, refreshed, expired } = await resolveValidServerSession(
        request,
        'admin'
      );
      if (!session) {
        const res = jsonNoStore({ session: null, isAdmin: false });
        if (expired) {
          clearSessionCookie(res, request, 'admin');
        }
        return res;
      }

      const authorized = await isAdminSessionAuthorizedAal2(session);
      if (!authorized) {
        const res = jsonNoStore({ session: null, isAdmin: false });
        clearSessionCookie(res, request, 'admin');
        return res;
      }

      const res = jsonNoStore({
        session: toPublicAuthSession(session),
        isAdmin: true,
      });
      if (refreshed) {
        await setSessionCookie(res, request, 'admin', session);
      }
      return res;
    }

    // scope === 'customer' (unified customer/owner view)
    const customerRes = await resolveValidServerSession(request, 'customer');
    const adminRes = await resolveValidServerSession(request, 'admin');

    let active: ServerAuthSession | null = customerRes.session;
    let shouldWriteCustomerCookie = customerRes.refreshed;

    const preferAdmin =
      Boolean(adminRes.session) &&
      (!customerRes.session ||
        (getJwtAalServer(adminRes.session!.access_token) === 'aal2' &&
          getJwtAalServer(customerRes.session.access_token) !== 'aal2'));

    if (preferAdmin && adminRes.session) {
      active = adminRes.session;
      shouldWriteCustomerCookie = true;
    }

    if (!active) {
      const res = jsonNoStore({ session: null, isAdmin: false });
      if (customerRes.expired) clearSessionCookie(res, request, 'customer');
      if (adminRes.expired) clearSessionCookie(res, request, 'admin');
      return res;
    }

    const isAdmin = await verifyIsAdminServer(active.access_token);
    let shouldWriteAdminCookie = adminRes.refreshed;
    let adminCookieSession: ServerAuthSession | null = adminRes.session;
    let shouldClearAdminCookie = adminRes.expired;

    if (isAdmin) {
      const activeAuthorizedAdmin = await isAdminSessionAuthorizedAal2(active);
      if (activeAuthorizedAdmin) {
        adminCookieSession = active;
        shouldWriteAdminCookie =
          adminRes.refreshed ||
          !adminRes.session ||
          adminRes.session.access_token !== active.access_token;
        shouldClearAdminCookie = false;
      } else {
        const existingAdminAal2 =
          Boolean(adminRes.session) &&
          getJwtAalServer(adminRes.session!.access_token) === 'aal2';
        if (!existingAdminAal2) {
          shouldClearAdminCookie = true;
          shouldWriteAdminCookie = false;
        }
      }
    }

    const res = jsonNoStore({
      session: toPublicAuthSession(active),
      isAdmin,
    });

    if (shouldWriteCustomerCookie) {
      await setSessionCookie(res, request, 'customer', active);
    }
    if (shouldClearAdminCookie) {
      clearSessionCookie(res, request, 'admin');
    } else if (shouldWriteAdminCookie && adminCookieSession) {
      await setSessionCookie(res, request, 'admin', adminCookieSession);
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
      { error: 'No pudimos verificar tu sesión en este momento.' },
      { status: 500 }
    );
  }
}
