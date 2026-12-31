// @vitest-environment node
import { afterEach, describe, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';
import {
  COOKIE_ADMIN_SESSION,
  COOKIE_CUSTOMER_SESSION,
  COOKIE_MFA_PENDING,
  MAX_SEALED_COOKIE_BYTES,
  MFA_PENDING_MAX_AGE_SECONDS,
  SESSION_MAX_AGE_MS,
  SealedCookieTooLargeError,
  SessionSecretConfigError,
  isSessionWithinMaxAge,
  readMfaPendingCookie,
  sealCookiePayload,
  unsealCookiePayload,
  type ServerAuthSession,
} from '@/lib/server/auth-cookies';
import {
  MAX_BFF_UPLOAD_BYTES,
  validateSupabaseProxyTarget,
  verifyCsrfOrigin,
} from '@/lib/server/bff-security';
import { POST as loginPost } from '@/app/api/auth/login/route';
import { POST as passwordPost } from '@/app/api/auth/password/route';
import { POST as uploadVoucherPost } from '@/app/api/storage/vouchers/upload/route';
import { proxy } from '@/proxy';

const TEST_BASE64URL_SECRET_43 = 'VGVzdE9ubHlTZWNyZXRLZXlGb3JWaXRlc3QzMkJ5dGU'; // 43 chars
const TEST_HEX_SECRET_64 = 'a1b2c3d4e5f60718293a4b5c6d7e8f90a1b2c3d4e5f60718293a4b5c6d7e8f90'; // 64 chars

function buildRealisticJwt(aal: 'aal1' | 'aal2', targetLength = 1200): string {
  const header = Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).toString(
    'base64url'
  );
  const basePayload = {
    iss: 'https://example-project.supabase.co/auth/v1',
    sub: '11111111-1111-4111-8111-111111111111',
    aud: 'authenticated',
    exp: Math.floor(Date.now() / 1000) + 3600,
    iat: Math.floor(Date.now() / 1000),
    email: 'admin@granjajara.example',
    phone: '+51928311309',
    app_metadata: { provider: 'email', providers: ['email'] },
    user_metadata: {
      email: 'admin@granjajara.example',
      email_verified: true,
      full_name: 'Administrador Granja Jara',
      phone_verified: false,
      sub: '11111111-1111-4111-8111-111111111111',
    },
    role: 'authenticated',
    aal,
    amr: [{ method: aal === 'aal2' ? 'totp' : 'password', timestamp: Math.floor(Date.now() / 1000) }],
    session_id: '22222222-2222-4222-8222-222222222222',
    is_anonymous: false,
    pad: '',
  };
  let payloadB64 = Buffer.from(JSON.stringify(basePayload)).toString('base64url');
  const sig = 's'.repeat(43);
  const currentLen = header.length + 1 + payloadB64.length + 1 + sig.length;
  if (currentLen < targetLength) {
    basePayload.pad = 'p'.repeat(Math.floor(((targetLength - currentLen) * 3) / 4));
    payloadB64 = Buffer.from(JSON.stringify(basePayload)).toString('base64url');
  }
  return `${header}.${payloadB64}.${sig}`;
}

function makeRealisticSession(
  aal: 'aal1' | 'aal2' = 'aal2',
  sessionCreatedAt: number = Date.now()
): ServerAuthSession {
  return {
    access_token: buildRealisticJwt(aal, 1200),
    refresh_token: 'r'.repeat(64),
    expires_at: Date.now() + 3600_000,
    session_created_at: sessionCreatedAt,
    user: {
      id: '11111111-1111-4111-8111-111111111111',
      email: 'admin@granjajara.example',
    },
  };
}

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('BFF Auth Cookies, Security Guardrails & proxy.ts', () => {
  describe('AES-256-GCM cookie sealing & size budget', () => {
    it.each([
      ['43-char base64url secret', TEST_BASE64URL_SECRET_43],
      ['64-char hex secret', TEST_HEX_SECRET_64],
    ])(
      'seals a realistic ServerAuthSession comfortably under 3800 bytes using %s',
      async (label, secret) => {
        vi.stubEnv('SESSION_COOKIE_SECRET', secret);
        const session = makeRealisticSession('aal2');
        expect(session.access_token.length).toBeGreaterThanOrEqual(1150);

        const sealed = await sealCookiePayload(session);
        const sealedBytes = Buffer.byteLength(sealed, 'utf8');
        console.info(`[cookie-budget] ${label}: ${sealedBytes} bytes (jwt=${session.access_token.length} chars)`);

        expect(sealed.startsWith('v1.')).toBe(true);
        expect(sealedBytes).toBeLessThan(MAX_SEALED_COOKIE_BYTES);
        expect(sealedBytes).toBeLessThan(4096);

        const roundTrip = await unsealCookiePayload<ServerAuthSession>(sealed);
        expect(roundTrip).toEqual(session);

        // Tamper 1 byte inside ciphertext payload -> must return null
        const idx = sealed.length - 10;
        const tamperedChar = sealed[idx] === 'A' ? 'B' : 'A';
        const tampered = sealed.slice(0, idx) + tamperedChar + sealed.slice(idx + 1);
        expect(await unsealCookiePayload<ServerAuthSession>(tampered)).toBeNull();
      }
    );

    it('rejects oversized payloads exceeding 3800 sealed bytes', async () => {
      vi.stubEnv('SESSION_COOKIE_SECRET', TEST_HEX_SECRET_64);
      const hugePayload = { blob: 'x'.repeat(3500) };
      await expect(sealCookiePayload(hugePayload)).rejects.toBeInstanceOf(
        SealedCookieTooLargeError
      );
    });
  });

  describe('Guardrail #3: fail-closed SESSION_COOKIE_SECRET', () => {
    it.each([
      ['NODE_ENV=production with missing secret', { NODE_ENV: 'production', SESSION_COOKIE_SECRET: '' }],
      ['NODE_ENV=production with short secret', { NODE_ENV: 'production', SESSION_COOKIE_SECRET: 'short-secret-under-32-bytes' }],
      ['VERCEL=1 with missing secret', { VERCEL: '1', SESSION_COOKIE_SECRET: '' }],
      ['VERCEL=1 with short secret', { VERCEL: '1', SESSION_COOKIE_SECRET: 'too-short' }],
    ])('throws SessionSecretConfigError for %s', async (_desc, envs) => {
      for (const [k, v] of Object.entries(envs)) {
        vi.stubEnv(k, v);
      }

      await expect(sealCookiePayload({ ok: true })).rejects.toBeInstanceOf(
        SessionSecretConfigError
      );
      await expect(unsealCookiePayload('v1.anything')).rejects.toBeInstanceOf(
        SessionSecretConfigError
      );
    });
  });

  describe('Server-side 30-day session cap', () => {
    it('accepts a 29-day-old session and rejects a 31-day-old session', () => {
      const now = 1_800_000_000_000;
      const dayMs = 24 * 60 * 60 * 1000;
      expect(SESSION_MAX_AGE_MS).toBe(30 * dayMs);
      expect(isSessionWithinMaxAge({ session_created_at: now - 29 * dayMs }, now)).toBe(true);
      expect(isSessionWithinMaxAge({ session_created_at: now - 31 * dayMs }, now)).toBe(false);
      expect(isSessionWithinMaxAge({ session_created_at: 0 }, now)).toBe(false);
    });
  });

  describe('Guardrail #1: CSRF Origin validation & PostgREST allowlist', () => {
    it('blocks cross-site origin and sec-fetch-site headers and allows same-origin', () => {
      const evilOrigin = new Request('http://localhost:3000/api/auth/logout', {
        method: 'POST',
        headers: { origin: 'https://evil.example' },
      });
      expect(verifyCsrfOrigin(evilOrigin).ok).toBe(false);

      const crossSite = new Request('http://localhost:3000/api/auth/logout', {
        method: 'POST',
        headers: {
          origin: 'http://localhost:3000',
          'sec-fetch-site': 'cross-site',
        },
      });
      expect(verifyCsrfOrigin(crossSite).ok).toBe(false);

      const sameOrigin = new Request('http://localhost:3000/api/auth/logout', {
        method: 'POST',
        headers: { origin: 'http://localhost:3000' },
      });
      expect(verifyCsrfOrigin(sameOrigin)).toEqual({ ok: true });
    });

    it('enforces explicit scope/resource/method allowlist and blocks traversal', () => {
      expect(validateSupabaseProxyTarget('admin', ['orders'], 'GET').ok).toBe(true);
      expect(validateSupabaseProxyTarget('customer', ['rpc', 'create_customer_order'], 'POST').ok).toBe(true);

      const customerLedger = validateSupabaseProxyTarget('customer', ['ledger_entries'], 'GET');
      expect(customerLedger).toMatchObject({ ok: false, status: 403 });

      const adminDeleteOrder = validateSupabaseProxyTarget('admin', ['orders'], 'DELETE');
      expect(adminDeleteOrder).toMatchObject({ ok: false, status: 403 });

      const traversalDotDot = validateSupabaseProxyTarget('admin', ['..', 'orders'], 'GET');
      expect(traversalDotDot).toMatchObject({ ok: false, status: 403 });

      const traversalBackslash = validateSupabaseProxyTarget('admin', ['orders\\items'], 'GET');
      expect(traversalBackslash).toMatchObject({ ok: false, status: 403 });

      const unknownRpc = validateSupabaseProxyTarget('admin', ['rpc', 'exec_sql'], 'POST');
      expect(unknownRpc).toMatchObject({ ok: false, status: 403 });
    });
  });

  describe('Guardrail #2: voucher upload < 4 MB limit returns HTTP 413', () => {
    it('returns HTTP 413 early when Content-Length >= 4 MB', async () => {
      const req = new NextRequest('http://localhost:3000/api/storage/vouchers/upload', {
        method: 'POST',
        headers: {
          origin: 'http://localhost:3000',
          'content-length': String(MAX_BFF_UPLOAD_BYTES),
          'content-type': 'multipart/form-data; boundary=----boundary',
        },
        body: '',
      });

      const res = await uploadVoucherPost(req);
      expect(res.status).toBe(413);
      const body = (await res.json()) as { error?: string };
      expect(body.error).toMatch(/4 MB/i);
    });

    it('returns HTTP 413 when parsed File.size is exactly 4 MB', async () => {
      const form = new FormData();
      const fourMbBytes = new Uint8Array(MAX_BFF_UPLOAD_BYTES);
      fourMbBytes[0] = 0xff;
      fourMbBytes[1] = 0xd8;
      fourMbBytes[2] = 0xff;
      form.append('file', new File([fourMbBytes], 'big.jpg', { type: 'image/jpeg' }));
      form.append('trackingToken', '11111111-1111-4111-8111-111111111111');
      form.append('scope', 'customer');
      form.append('kind', 'voucher');

      const req = new NextRequest('http://localhost:3000/api/storage/vouchers/upload', {
        method: 'POST',
        headers: { origin: 'http://localhost:3000' },
        body: form,
      });

      const res = await uploadVoucherPost(req);
      expect(res.status).toBe(413);
      const body = (await res.json()) as { error?: string };
      expect(body.error).toMatch(/4 MB/i);
    });
  });

  describe('frontend/proxy.ts /admin server guard', () => {
    const setupProxyEnv = () => {
      vi.stubEnv('SESSION_COOKIE_SECRET', TEST_HEX_SECRET_64);
      vi.stubEnv('NEXT_PUBLIC_SUPABASE_URL', 'https://example-project.supabase.co');
      vi.stubEnv('NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY', 'sb_publishable_test_dummy');
    };

    const makeAdminRequest = (pathname: string, sealedCookie?: string): NextRequest => {
      const headers = new Headers();
      if (sealedCookie) {
        headers.set('cookie', `${COOKIE_ADMIN_SESSION}=${sealedCookie}`);
      }
      return new NextRequest(`http://localhost:3000${pathname}`, { headers });
    };

    it('redirects /admin without cookie to /admin/login with 307', async () => {
      setupProxyEnv();
      const res = await proxy(makeAdminRequest('/admin'));
      expect(res.status).toBe(307);
      expect(res.headers.get('location')).toBe('http://localhost:3000/admin/login');
      expect(res.headers.get('cache-control')).toContain('no-store');
    });

    it('redirects /admin with expired (> 30d) cookie to /admin/login and clears cookie', async () => {
      setupProxyEnv();
      const expiredSession = makeRealisticSession(
        'aal2',
        Date.now() - 31 * 24 * 60 * 60 * 1000
      );
      const sealed = await sealCookiePayload(expiredSession);

      const res = await proxy(makeAdminRequest('/admin', sealed));
      expect(res.status).toBe(307);
      expect(res.headers.get('location')).toBe('http://localhost:3000/admin/login');
      const setCookie = res.headers.get('set-cookie') ?? '';
      expect(setCookie).toContain(`${COOKIE_ADMIN_SESSION}=;`);
      expect(setCookie).toContain('Max-Age=0');
    });

    it('redirects /admin with aal1 admin session when TOTP is verified', async () => {
      setupProxyEnv();
      vi.stubGlobal(
        'fetch',
        vi.fn(async (input: RequestInfo | URL) => {
          const url = String(input);
          if (url.includes('/rest/v1/admin_users')) {
            return new Response(JSON.stringify([{ email: 'admin@granjajara.example' }]), {
              status: 200,
              headers: { 'Content-Type': 'application/json' },
            });
          }
          if (url.includes('/auth/v1/user')) {
            return new Response(
              JSON.stringify({
                factors: [{ id: 'fac-1', factor_type: 'totp', status: 'verified' }],
              }),
              { status: 200, headers: { 'Content-Type': 'application/json' } }
            );
          }
          return new Response('not found', { status: 404 });
        })
      );

      const sealed = await sealCookiePayload(makeRealisticSession('aal1'));
      const res = await proxy(makeAdminRequest('/admin', sealed));
      expect(res.status).toBe(307);
      expect(res.headers.get('location')).toBe('http://localhost:3000/admin/login');
      expect(res.headers.get('set-cookie') ?? '').toContain(`${COOKIE_ADMIN_SESSION}=;`);
    });

    it('fails closed and redirects /admin when /auth/v1/user fails for aal1 session', async () => {
      setupProxyEnv();
      vi.stubGlobal(
        'fetch',
        vi.fn(async (input: RequestInfo | URL) => {
          const url = String(input);
          if (url.includes('/rest/v1/admin_users')) {
            return new Response(JSON.stringify([{ email: 'admin@granjajara.example' }]), {
              status: 200,
              headers: { 'Content-Type': 'application/json' },
            });
          }
          if (url.includes('/auth/v1/user')) {
            return new Response(JSON.stringify({ error: 'upstream error' }), { status: 500 });
          }
          return new Response('not found', { status: 404 });
        })
      );

      const sealed = await sealCookiePayload(makeRealisticSession('aal1'));
      const res = await proxy(makeAdminRequest('/admin', sealed));
      expect(res.status).toBe(307);
      expect(res.headers.get('location')).toBe('http://localhost:3000/admin/login');
      expect(res.headers.get('set-cookie') ?? '').toContain('Max-Age=0');
    });

    it('allows valid aal2 admin session with Cache-Control: private, no-store', async () => {
      setupProxyEnv();
      vi.stubGlobal(
        'fetch',
        vi.fn(async (input: RequestInfo | URL) => {
          const url = String(input);
          if (url.includes('/rest/v1/admin_users')) {
            return new Response(JSON.stringify([{ email: 'admin@granjajara.example' }]), {
              status: 200,
              headers: { 'Content-Type': 'application/json' },
            });
          }
          return new Response('not found', { status: 404 });
        })
      );

      const sealed = await sealCookiePayload(makeRealisticSession('aal2'));
      const res = await proxy(makeAdminRequest('/admin', sealed));
      expect(res.status).toBe(200);
      expect(res.headers.get('x-middleware-next')).toBe('1');
      expect(res.headers.get('cache-control')).toBe('private, no-store');
    });

    it('serves /admin/login without cookie with X-Robots-Tag: noindex, nofollow', async () => {
      setupProxyEnv();
      const res = await proxy(makeAdminRequest('/admin/login'));
      expect(res.status).toBe(200);
      expect(res.headers.get('x-middleware-next')).toBe('1');
      expect(res.headers.get('x-robots-tag')).toBe('noindex, nofollow');
      expect(res.headers.get('cache-control')).toBe('private, no-store');
    });
  });

  describe('Auth route regressions (local logout scope, refreshed error cookie, MFA TTL, zero token JSON)', () => {
    it('enforces 5-minute server-side TTL on gj_mfa_pending cookie', async () => {
      vi.stubEnv('SESSION_COOKIE_SECRET', TEST_BASE64URL_SECRET_43);
      const now = Date.now();
      const freshSealed = await sealCookiePayload({
        session: makeRealisticSession('aal1'),
        factorId: '11111111-1111-4111-8111-111111111111',
        scope: 'customer' as const,
        issued_at: now - 60_000,
      });
      const expiredSealed = await sealCookiePayload({
        session: makeRealisticSession('aal1'),
        factorId: '11111111-1111-4111-8111-111111111111',
        scope: 'customer' as const,
        issued_at: now - (MFA_PENDING_MAX_AGE_SECONDS * 1000 + 5_000),
      });

      const freshReq = new NextRequest('http://localhost:3000/api/auth/mfa/verify', {
        headers: { cookie: `${COOKIE_MFA_PENDING}=${freshSealed}` },
      });
      const expiredReq = new NextRequest('http://localhost:3000/api/auth/mfa/verify', {
        headers: { cookie: `${COOKIE_MFA_PENDING}=${expiredSealed}` },
      });

      expect(await readMfaPendingCookie(freshReq, now)).not.toBeNull();
      expect(await readMfaPendingCookie(expiredReq, now)).toBeNull();
    });

    it('POST /api/auth/password revokes temp token with ?scope=local before updating password', async () => {
      vi.stubEnv('SESSION_COOKIE_SECRET', TEST_BASE64URL_SECRET_43);
      vi.stubEnv('NEXT_PUBLIC_SUPABASE_URL', 'https://example-project.supabase.co');
      vi.stubEnv('NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY', 'sb_publishable_test_key');

      const fetchCalls: string[] = [];
      vi.stubGlobal(
        'fetch',
        vi.fn(async (input: string | URL) => {
          const url = String(input);
          fetchCalls.push(url);
          if (url.includes('/auth/v1/token?grant_type=password')) {
            return new Response(
              JSON.stringify({ access_token: 'temp-check-token' }),
              { status: 200, headers: { 'Content-Type': 'application/json' } }
            );
          }
          if (url.includes('/auth/v1/logout')) {
            return new Response(null, { status: 204 });
          }
          if (url.includes('/auth/v1/user')) {
            return new Response(JSON.stringify({ id: '11111111-1111-4111-8111-111111111111' }), {
              status: 200,
              headers: { 'Content-Type': 'application/json' },
            });
          }
          return new Response('not found', { status: 404 });
        })
      );

      const sealed = await sealCookiePayload(makeRealisticSession('aal1'));
      const req = new NextRequest('http://localhost:3000/api/auth/password', {
        method: 'POST',
        headers: {
          origin: 'http://localhost:3000',
          'content-type': 'application/json',
          cookie: `${COOKIE_CUSTOMER_SESSION}=${sealed}`,
        },
        body: JSON.stringify({
          currentPassword: 'old-password-123',
          newPassword: 'new-password-456',
        }),
      });

      const res = await passwordPost(req);
      expect(res.status).toBe(200);
      const logoutCall = fetchCalls.find((u) => u.includes('/auth/v1/logout'));
      expect(logoutCall).toBe('https://example-project.supabase.co/auth/v1/logout?scope=local');
    });

    it('POST /api/auth/password persists rotated session cookie on 400 wrong currentPassword', async () => {
      vi.stubEnv('SESSION_COOKIE_SECRET', TEST_BASE64URL_SECRET_43);
      vi.stubEnv('NEXT_PUBLIC_SUPABASE_URL', 'https://example-project.supabase.co');
      vi.stubEnv('NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY', 'sb_publishable_test_key');

      const freshJwt = buildRealisticJwt('aal1');
      vi.stubGlobal(
        'fetch',
        vi.fn(async (input: string | URL) => {
          const url = String(input);
          if (url.includes('/auth/v1/token?grant_type=refresh_token')) {
            return new Response(
              JSON.stringify({
                access_token: freshJwt,
                refresh_token: 'rotated_refresh_token_xyz',
                expires_in: 3600,
                user: {
                  id: '11111111-1111-4111-8111-111111111111',
                  email: 'cliente@granjajara.example',
                },
              }),
              { status: 200, headers: { 'Content-Type': 'application/json' } }
            );
          }
          if (url.includes('/auth/v1/token?grant_type=password')) {
            return new Response(
              JSON.stringify({ error_description: 'Invalid login credentials' }),
              { status: 400, headers: { 'Content-Type': 'application/json' } }
            );
          }
          return new Response('not found', { status: 404 });
        })
      );

      // Force refresh because expires_at is already within 60s
      const expiringSession: ServerAuthSession = {
        ...makeRealisticSession('aal1'),
        expires_at: Date.now() + 10_000,
      };
      const sealed = await sealCookiePayload(expiringSession);
      const req = new NextRequest('http://localhost:3000/api/auth/password', {
        method: 'POST',
        headers: {
          origin: 'http://localhost:3000',
          'content-type': 'application/json',
          cookie: `${COOKIE_CUSTOMER_SESSION}=${sealed}`,
        },
        body: JSON.stringify({
          currentPassword: 'wrong-password',
          newPassword: 'new-password-456',
        }),
      });

      const res = await passwordPost(req);
      expect(res.status).toBe(400);
      const setCookie = res.headers.get('set-cookie') ?? '';
      expect(setCookie).toContain(`${COOKIE_CUSTOMER_SESSION}=`);
      expect(setCookie.toLowerCase()).toContain('httponly');
    });

    it('POST /api/auth/login returns zero tokens in JSON body and sets HttpOnly cookie', async () => {
      vi.stubEnv('SESSION_COOKIE_SECRET', TEST_BASE64URL_SECRET_43);
      vi.stubEnv('NEXT_PUBLIC_SUPABASE_URL', 'https://example-project.supabase.co');
      vi.stubEnv('NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY', 'sb_publishable_test_key');

      const loginJwt = buildRealisticJwt('aal1');
      vi.stubGlobal(
        'fetch',
        vi.fn(async (input: string | URL) => {
          const url = String(input);
          if (url.includes('/auth/v1/token?grant_type=password')) {
            return new Response(
              JSON.stringify({
                access_token: loginJwt,
                refresh_token: 'secret_refresh_token_never_in_json',
                expires_in: 3600,
                user: {
                  id: '11111111-1111-4111-8111-111111111111',
                  email: 'cliente@granjajara.example',
                },
              }),
              { status: 200, headers: { 'Content-Type': 'application/json' } }
            );
          }
          if (url.includes('/auth/v1/user')) {
            return new Response(JSON.stringify({ factors: [] }), {
              status: 200,
              headers: { 'Content-Type': 'application/json' },
            });
          }
          if (url.includes('/rest/v1/admin_users')) {
            return new Response(JSON.stringify([]), {
              status: 200,
              headers: { 'Content-Type': 'application/json' },
            });
          }
          return new Response('not found', { status: 404 });
        })
      );

      const req = new NextRequest('http://localhost:3000/api/auth/login', {
        method: 'POST',
        headers: {
          origin: 'http://localhost:3000',
          'content-type': 'application/json',
        },
        body: JSON.stringify({
          email: 'cliente@granjajara.example',
          password: 'password123',
          scope: 'customer',
        }),
      });

      const res = await loginPost(req);
      expect(res.status).toBe(200);
      const rawBody = await res.text();
      expect(rawBody).not.toContain('access_token');
      expect(rawBody).not.toContain('refresh_token');
      expect(rawBody).not.toContain('secret_refresh_token_never_in_json');
      const setCookie = res.headers.get('set-cookie') ?? '';
      expect(setCookie).toContain(`${COOKIE_CUSTOMER_SESSION}=`);
      expect(setCookie.toLowerCase()).toContain('httponly');
      expect(setCookie.toLowerCase()).toContain('samesite=lax');
    });
  });
});
