import type { NextRequest } from 'next/server';
import {
  decodeJwtAalServer,
  decodeJwtPayloadServer,
  isSessionWithinMaxAge,
  readSessionCookie,
  type AuthScope,
  type ServerAuthSession,
} from '@/lib/server/auth-cookies';
import { isValidUuidServer } from '@/lib/server/bff-security';
import type { MfaFactor, TrustedMfaDevice } from '@/lib/types';

export interface SupabasePublicConfig {
  url: string;
  publishableKey: string;
}

export function getSupabasePublicConfig(): SupabasePublicConfig {
  const url = (process.env.NEXT_PUBLIC_SUPABASE_URL ?? '').trim().replace(/\/+$/, '');
  const publishableKey = (process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? '').trim();
  if (!url || !publishableKey) {
    throw new Error('Supabase no está configurado en las variables de entorno.');
  }
  return { url, publishableKey };
}

export function isSupabaseServerConfigured(): boolean {
  return Boolean(
    (process.env.NEXT_PUBLIC_SUPABASE_URL ?? '').trim() &&
      (process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? '').trim()
  );
}

export function getJwtAalServer(accessToken: string): 'aal1' | 'aal2' | null {
  return decodeJwtAalServer(accessToken);
}

export function extractJwtEmailServer(accessToken: string): string | null {
  const payload = decodeJwtPayloadServer(accessToken);
  if (typeof payload?.email === 'string' && payload.email.trim()) {
    return payload.email.trim().toLowerCase();
  }
  return null;
}

export async function refreshSupabaseSession(
  refreshToken: string,
  sessionCreatedAt: number
): Promise<ServerAuthSession | null> {
  if (!refreshToken || !isSessionWithinMaxAge({ session_created_at: sessionCreatedAt })) {
    return null;
  }
  if (!isSupabaseServerConfigured()) return null;
  const { url, publishableKey } = getSupabasePublicConfig();

  let res: Response;
  try {
    res = await fetch(`${url}/auth/v1/token?grant_type=refresh_token`, {
      method: 'POST',
      headers: {
        apikey: publishableKey,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ refresh_token: refreshToken }),
      cache: 'no-store',
    });
  } catch {
    return null;
  }

  if (!res.ok) return null;

  const data = (await res.json().catch(() => null)) as {
    access_token?: string;
    refresh_token?: string;
    expires_in?: number;
    user?: { id?: string; email?: string };
  } | null;

  if (!data?.access_token || !data.user?.id || !data.user?.email) {
    return null;
  }

  return {
    access_token: data.access_token,
    refresh_token: data.refresh_token ?? refreshToken,
    expires_at: Date.now() + (data.expires_in ?? 3600) * 1000,
    session_created_at: sessionCreatedAt,
    user: {
      id: data.user.id,
      email: data.user.email,
    },
  };
}

export interface ResolvedServerSession {
  session: ServerAuthSession | null;
  refreshed: boolean;
  expired: boolean;
}

export async function resolveValidServerSession(
  request: NextRequest,
  scope: AuthScope
): Promise<ResolvedServerSession> {
  const { session, hadCookie } = await readSessionCookie(request, scope);
  if (!session) {
    return { session: null, refreshed: false, expired: hadCookie };
  }

  if (!isSessionWithinMaxAge(session)) {
    return { session: null, refreshed: false, expired: true };
  }

  if (Date.now() > session.expires_at - 60_000) {
    const refreshed = await refreshSupabaseSession(
      session.refresh_token,
      session.session_created_at
    );
    if (!refreshed) {
      return { session: null, refreshed: false, expired: true };
    }
    return { session: refreshed, refreshed: true, expired: false };
  }

  return { session, refreshed: false, expired: false };
}

export async function checkIsAdminServer(
  accessToken: string
): Promise<{ ok: true; isAdmin: boolean } | { ok: false }> {
  const jwtEmail = extractJwtEmailServer(accessToken);
  if (!jwtEmail) return { ok: true, isAdmin: false };
  if (!isSupabaseServerConfigured()) return { ok: false };

  const { url, publishableKey } = getSupabasePublicConfig();
  let res: Response;
  try {
    res = await fetch(`${url}/rest/v1/admin_users?select=email`, {
      method: 'GET',
      headers: {
        apikey: publishableKey,
        Authorization: `Bearer ${accessToken}`,
      },
      cache: 'no-store',
    });
  } catch {
    return { ok: false };
  }

  if (!res.ok) return { ok: false };

  const rows = (await res.json().catch(() => null)) as Array<{ email?: string }> | null;
  if (!Array.isArray(rows)) return { ok: false };

  const matched = rows.some(
    (row) => typeof row.email === 'string' && row.email.trim().toLowerCase() === jwtEmail
  );
  return { ok: true, isAdmin: matched };
}

export async function verifyIsAdminServer(accessToken: string): Promise<boolean> {
  const result = await checkIsAdminServer(accessToken);
  return result.ok && result.isAdmin;
}

export async function listMfaFactorsServer(accessToken: string): Promise<MfaFactor[]> {
  const { url, publishableKey } = getSupabasePublicConfig();
  const res = await fetch(`${url}/auth/v1/user`, {
    method: 'GET',
    headers: {
      apikey: publishableKey,
      Authorization: `Bearer ${accessToken}`,
    },
    cache: 'no-store',
  });

  if (!res.ok) {
    throw new Error(
      'No pudimos verificar el estado de seguridad 2FA de tu cuenta. Intenta nuevamente.'
    );
  }

  const data = (await res.json().catch(() => ({}))) as { factors?: MfaFactor[] };
  return Array.isArray(data.factors) ? data.factors : [];
}

export async function revokeSupabaseTokenBestEffort(
  accessToken: string,
  scope: 'local' | 'global' = 'local'
): Promise<void> {
  if (!accessToken || !isSupabaseServerConfigured()) return;
  const { url, publishableKey } = getSupabasePublicConfig();
  await fetch(`${url}/auth/v1/logout?scope=${scope}`, {
    method: 'POST',
    headers: {
      apikey: publishableKey,
      Authorization: `Bearer ${accessToken}`,
    },
    cache: 'no-store',
  }).catch(() => {});
}

function toHex(bytes: Uint8Array): string {
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export function generateRandomHexToken(byteLength = 32): string {
  const bytes = new Uint8Array(byteLength);
  crypto.getRandomValues(bytes);
  return toHex(bytes);
}

export async function sha256HexServer(value: string): Promise<string> {
  const encoded = new TextEncoder().encode(value);
  const digest = await crypto.subtle.digest('SHA-256', encoded);
  return toHex(new Uint8Array(digest));
}

export function detectDeviceLabelFromUserAgent(ua: string | null): string {
  if (!ua) return 'Navegador web';
  if (/Android/i.test(ua)) return 'Celular Android';
  if (/iPhone|iPad|iPod/i.test(ua)) return 'iPhone / iPad';
  if (/Windows/i.test(ua)) return 'PC Windows';
  if (/Macintosh|Mac OS/i.test(ua)) return 'Mac';
  if (/Linux/i.test(ua)) return 'PC Linux';
  return 'Navegador web';
}

export async function hasTrustedMfaDeviceServer(
  accessToken: string,
  userId: string,
  rawDeviceToken: string
): Promise<boolean> {
  if (!isValidUuidServer(userId) || !rawDeviceToken || rawDeviceToken.length < 32) {
    return false;
  }
  if (!isSupabaseServerConfigured()) return false;

  const { url, publishableKey } = getSupabasePublicConfig();
  const safeUserId = userId.trim();
  const tokenHash = await sha256HexServer(rawDeviceToken);
  const nowIso = new Date().toISOString();

  let res: Response;
  try {
    res = await fetch(
      `${url}/rest/v1/trusted_mfa_devices?select=id&user_id=eq.${encodeURIComponent(
        safeUserId
      )}&token_hash=eq.${encodeURIComponent(tokenHash)}&expires_at=gt.${encodeURIComponent(
        nowIso
      )}&limit=1`,
      {
        method: 'GET',
        headers: {
          apikey: publishableKey,
          Authorization: `Bearer ${accessToken}`,
        },
        cache: 'no-store',
      }
    );
  } catch {
    return false;
  }

  if (!res.ok) return false;
  const rows = (await res.json().catch(() => [])) as Array<{ id?: string }>;
  if (!Array.isArray(rows) || rows.length === 0 || !isValidUuidServer(rows[0]?.id)) {
    return false;
  }

  // Best-effort last_used_at touch (permitted in aal1 by RLS trigger)
  void fetch(
    `${url}/rest/v1/trusted_mfa_devices?id=eq.${encodeURIComponent(rows[0].id.trim())}`,
    {
      method: 'PATCH',
      headers: {
        apikey: publishableKey,
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
        Prefer: 'return=minimal',
      },
      body: JSON.stringify({ last_used_at: nowIso }),
      cache: 'no-store',
    }
  ).catch(() => {});

  return true;
}

export async function registerTrustedMfaDeviceServer(
  accessToken: string,
  userId: string,
  rawDeviceToken: string,
  userAgent: string | null,
  days = 30
): Promise<boolean> {
  if (!isValidUuidServer(userId) || !rawDeviceToken || rawDeviceToken.length < 32) {
    return false;
  }
  if (!isSupabaseServerConfigured()) return false;

  const { url, publishableKey } = getSupabasePublicConfig();
  const safeUserId = userId.trim();
  const tokenHash = await sha256HexServer(rawDeviceToken);
  const clampedDays = Math.min(Math.max(1, days), 30);
  const nowIso = new Date().toISOString();
  const expiresAt = new Date(
    Date.now() + clampedDays * 24 * 60 * 60 * 1000
  ).toISOString();

  try {
    const res = await fetch(
      `${url}/rest/v1/trusted_mfa_devices?on_conflict=user_id,token_hash`,
      {
        method: 'POST',
        headers: {
          apikey: publishableKey,
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
          Prefer: 'resolution=merge-duplicates,return=minimal',
        },
        body: JSON.stringify({
          user_id: safeUserId,
          token_hash: tokenHash,
          device_label: detectDeviceLabelFromUserAgent(userAgent),
          expires_at: expiresAt,
          last_used_at: nowIso,
        }),
        cache: 'no-store',
      }
    );
    return res.ok;
  } catch {
    return false;
  }
}

export async function listTrustedMfaDevicesServer(
  accessToken: string
): Promise<TrustedMfaDevice[]> {
  if (!isSupabaseServerConfigured()) return [];
  const { url, publishableKey } = getSupabasePublicConfig();
  const nowIso = new Date().toISOString();

  try {
    const res = await fetch(
      `${url}/rest/v1/trusted_mfa_devices?select=id,device_label,created_at,expires_at,last_used_at&expires_at=gt.${encodeURIComponent(
        nowIso
      )}&order=last_used_at.desc`,
      {
        method: 'GET',
        headers: {
          apikey: publishableKey,
          Authorization: `Bearer ${accessToken}`,
        },
        cache: 'no-store',
      }
    );
    if (!res.ok) return [];
    const rows = (await res.json().catch(() => [])) as TrustedMfaDevice[];
    return Array.isArray(rows) ? rows : [];
  } catch {
    return [];
  }
}

export async function isAdminSessionAuthorizedAal2(
  session: ServerAuthSession
): Promise<boolean> {
  const isAdmin = await verifyIsAdminServer(session.access_token);
  if (!isAdmin) return false;

  if (getJwtAalServer(session.access_token) === 'aal2') {
    return true;
  }

  // Fail-closed: if aal !== 'aal2', require /auth/v1/user to succeed AND report 0 verified TOTP factors.
  try {
    const factors = await listMfaFactorsServer(session.access_token);
    const hasVerifiedTotp = factors.some(
      (f) => f.factor_type === 'totp' && f.status === 'verified'
    );
    return !hasVerifiedTotp;
  } catch {
    return false;
  }
}

export interface AdminProxyDecision {
  action: 'next' | 'redirect';
  destination?: '/admin' | '/admin/login';
  refreshedSession: ServerAuthSession | null;
  clearAdminCookie: boolean;
  addNoIndex: boolean;
}

export async function evaluateAdminProxyAccess(
  request: NextRequest
): Promise<AdminProxyDecision> {
  const pathname = request.nextUrl.pathname;
  const isLoginRoute =
    pathname === '/admin/login' || pathname.startsWith('/admin/login/');

  const { session, refreshed, expired } = await resolveValidServerSession(
    request,
    'admin'
  );

  if (isLoginRoute) {
    if (session) {
      const authorized = await isAdminSessionAuthorizedAal2(session);
      if (authorized) {
        return {
          action: 'redirect',
          destination: '/admin',
          refreshedSession: refreshed ? session : null,
          clearAdminCookie: false,
          addNoIndex: true,
        };
      }
      return {
        action: 'next',
        refreshedSession: null,
        clearAdminCookie: true,
        addNoIndex: true,
      };
    }

    return {
      action: 'next',
      refreshedSession: null,
      clearAdminCookie: expired,
      addNoIndex: true,
    };
  }

  // Protected /admin and /admin/* routes
  if (!session) {
    return {
      action: 'redirect',
      destination: '/admin/login',
      refreshedSession: null,
      clearAdminCookie: expired,
      addNoIndex: false,
    };
  }

  const authorized = await isAdminSessionAuthorizedAal2(session);
  if (!authorized) {
    return {
      action: 'redirect',
      destination: '/admin/login',
      refreshedSession: null,
      clearAdminCookie: true,
      addNoIndex: false,
    };
  }

  return {
    action: 'next',
    refreshedSession: refreshed ? session : null,
    clearAdminCookie: false,
    addNoIndex: false,
  };
}
