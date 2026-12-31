import type { NextRequest, NextResponse } from 'next/server';
import type { AuthSession } from '@/lib/types';

export type AuthScope = 'customer' | 'admin';

export const COOKIE_CUSTOMER_SESSION = 'gj_customer_session';
export const COOKIE_ADMIN_SESSION = 'gj_admin_session';
export const COOKIE_MFA_PENDING = 'gj_mfa_pending';
export const COOKIE_MFA_DEVICE = 'gj_mfa_device';

export const SESSION_MAX_AGE_DAYS = 30;
export const SESSION_MAX_AGE_SECONDS = SESSION_MAX_AGE_DAYS * 24 * 60 * 60;
export const SESSION_MAX_AGE_MS = SESSION_MAX_AGE_SECONDS * 1000;
export const MFA_PENDING_MAX_AGE_SECONDS = 5 * 60;
export const MAX_SEALED_COOKIE_BYTES = 3800;
export const MIN_SESSION_SECRET_BYTES = 32;

const COOKIE_VERSION_PREFIX = 'v1.';
const AES_GCM_IV_BYTES = 12;
const AES_GCM_TAG_BYTES = 16;
const DEV_ONLY_SESSION_COOKIE_SECRET =
  'granja-jara-local-dev-only-session-cookie-secret-never-use-prod-32b';

export interface ServerAuthSession {
  access_token: string;
  refresh_token: string;
  expires_at: number;
  session_created_at: number;
  user: {
    id: string;
    email: string;
  };
}

export interface MfaPendingCookiePayload {
  session: ServerAuthSession;
  factorId: string;
  scope: AuthScope;
  issued_at?: number;
}

interface MfaDeviceCookiePayload {
  token: string;
}

export class SessionSecretConfigError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'SessionSecretConfigError';
  }
}

export class SealedCookieTooLargeError extends Error {
  constructor(byteLength: number) {
    super(
      `Sealed cookie payload (${byteLength} bytes) exceeds maximum allowed (${MAX_SEALED_COOKIE_BYTES} bytes).`
    );
    this.name = 'SealedCookieTooLargeError';
  }
}

let cachedDerivedKey: { secret: string; key: CryptoKey } | null = null;

export function resolveSessionCookieSecret(): string {
  const raw = (process.env.SESSION_COOKIE_SECRET ?? '').trim();
  const byteLength = new TextEncoder().encode(raw).byteLength;
  const isStrictEnv =
    process.env.NODE_ENV === 'production' || Boolean(process.env.VERCEL);

  if (byteLength >= MIN_SESSION_SECRET_BYTES) {
    return raw;
  }

  if (isStrictEnv) {
    throw new SessionSecretConfigError(
      'SESSION_COOKIE_SECRET must be set to at least 32 UTF-8 bytes in production or Vercel environments.'
    );
  }

  return DEV_ONLY_SESSION_COOKIE_SECRET;
}

async function getAesGcmKey(): Promise<CryptoKey> {
  const secret = resolveSessionCookieSecret();
  if (cachedDerivedKey && cachedDerivedKey.secret === secret) {
    return cachedDerivedKey.key;
  }

  const secretBytes = new TextEncoder().encode(secret);
  const hashBuffer = await crypto.subtle.digest('SHA-256', secretBytes);
  const key = await crypto.subtle.importKey(
    'raw',
    hashBuffer,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt']
  );

  cachedDerivedKey = { secret, key };
  return key;
}

export async function sealCookiePayload<T>(payload: T): Promise<string> {
  const key = await getAesGcmKey();
  const iv = new Uint8Array(new ArrayBuffer(AES_GCM_IV_BYTES));
  crypto.getRandomValues(iv);

  const plaintext = new TextEncoder().encode(JSON.stringify(payload));
  const encryptedBuffer = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv },
    key,
    plaintext
  );
  const encryptedBytes = new Uint8Array(encryptedBuffer);

  const combined = new Uint8Array(AES_GCM_IV_BYTES + encryptedBytes.byteLength);
  combined.set(iv, 0);
  combined.set(encryptedBytes, AES_GCM_IV_BYTES);

  const sealed = `${COOKIE_VERSION_PREFIX}${Buffer.from(combined).toString('base64url')}`;
  const sealedBytes = Buffer.byteLength(sealed, 'utf8');
  if (sealedBytes > MAX_SEALED_COOKIE_BYTES) {
    throw new SealedCookieTooLargeError(sealedBytes);
  }

  return sealed;
}

export async function unsealCookiePayload<T>(
  raw: string | undefined | null
): Promise<T | null> {
  // Always enforce secret configuration fail-closed before accepting or rejecting cookies.
  const key = await getAesGcmKey();

  if (!raw || typeof raw !== 'string') return null;
  if (!raw.startsWith(COOKIE_VERSION_PREFIX)) return null;

  const encoded = raw.slice(COOKIE_VERSION_PREFIX.length);
  if (!encoded || !/^[A-Za-z0-9_-]+$/.test(encoded)) return null;

  let combined: Buffer;
  try {
    combined = Buffer.from(encoded, 'base64url');
  } catch {
    return null;
  }

  if (combined.byteLength < AES_GCM_IV_BYTES + AES_GCM_TAG_BYTES + 2) {
    return null;
  }

  const iv = new Uint8Array(new ArrayBuffer(AES_GCM_IV_BYTES));
  iv.set(combined.subarray(0, AES_GCM_IV_BYTES));

  const ciphertextLen = combined.byteLength - AES_GCM_IV_BYTES;
  const ciphertext = new Uint8Array(new ArrayBuffer(ciphertextLen));
  ciphertext.set(combined.subarray(AES_GCM_IV_BYTES));

  try {
    const decryptedBuffer = await crypto.subtle.decrypt(
      { name: 'AES-GCM', iv },
      key,
      ciphertext
    );
    const json = new TextDecoder().decode(decryptedBuffer);
    return JSON.parse(json) as T;
  } catch {
    return null;
  }
}

export function isSessionWithinMaxAge(
  session: Pick<ServerAuthSession, 'session_created_at'>,
  nowMs: number = Date.now()
): boolean {
  if (
    typeof session.session_created_at !== 'number' ||
    !Number.isFinite(session.session_created_at) ||
    session.session_created_at <= 0
  ) {
    return false;
  }
  return nowMs - session.session_created_at <= SESSION_MAX_AGE_MS;
}

export function decodeJwtPayloadServer(
  accessToken: string
): Record<string, unknown> | null {
  try {
    const parts = accessToken.split('.');
    if (parts.length < 2) return null;
    const json = Buffer.from(parts[1], 'base64url').toString('utf8');
    const parsed = JSON.parse(json) as unknown;
    return parsed && typeof parsed === 'object'
      ? (parsed as Record<string, unknown>)
      : null;
  } catch {
    return null;
  }
}

export function decodeJwtAalServer(accessToken: string): 'aal1' | 'aal2' | null {
  const payload = decodeJwtPayloadServer(accessToken);
  if (payload?.aal === 'aal1' || payload?.aal === 'aal2') {
    return payload.aal;
  }
  return null;
}

export function toPublicAuthSession(session: ServerAuthSession): AuthSession {
  return {
    user: {
      id: session.user.id,
      email: session.user.email,
    },
    aal: decodeJwtAalServer(session.access_token),
    expires_at: session.expires_at,
  };
}

function isLocalHostname(hostname: string): boolean {
  const clean = hostname.trim().toLowerCase().replace(/^\[|\]$/g, '');
  return clean === 'localhost' || clean === '127.0.0.1' || clean === '::1';
}

export function isSecureCookieRequest(request: Request): boolean {
  const forwardedProto = request.headers
    .get('x-forwarded-proto')
    ?.split(',')[0]
    ?.trim()
    .toLowerCase();
  if (forwardedProto === 'https') return true;

  let urlHostname = '';
  try {
    const parsed = new URL(request.url);
    if (parsed.protocol === 'https:') return true;
    urlHostname = parsed.hostname;
  } catch {
    // fallback to Host headers
  }

  const forwardedHost = request.headers
    .get('x-forwarded-host')
    ?.split(',')[0]
    ?.trim();
  const hostHeader = forwardedHost || request.headers.get('host')?.trim() || '';
  const hostWithoutPort = hostHeader.startsWith('[')
    ? hostHeader.replace(/\]:\d+$/, ']')
    : hostHeader.split(':')[0];

  const effectiveHost = hostWithoutPort || urlHostname;
  if (process.env.NODE_ENV === 'production' && effectiveHost && !isLocalHostname(effectiveHost)) {
    return true;
  }
  return false;
}

export function getSessionCookieName(scope: AuthScope): string {
  return scope === 'admin' ? COOKIE_ADMIN_SESSION : COOKIE_CUSTOMER_SESSION;
}

function isValidServerAuthSessionShape(value: unknown): value is ServerAuthSession {
  if (!value || typeof value !== 'object') return false;
  const s = value as Record<string, unknown>;
  const user = s.user as Record<string, unknown> | undefined;
  return (
    typeof s.access_token === 'string' &&
    s.access_token.length > 0 &&
    typeof s.refresh_token === 'string' &&
    typeof s.expires_at === 'number' &&
    Number.isFinite(s.expires_at) &&
    typeof s.session_created_at === 'number' &&
    Number.isFinite(s.session_created_at) &&
    Boolean(user) &&
    typeof user?.id === 'string' &&
    user.id.length > 0 &&
    typeof user?.email === 'string' &&
    user.email.length > 0
  );
}

export async function readSessionCookie(
  request: NextRequest,
  scope: AuthScope
): Promise<{ session: ServerAuthSession | null; hadCookie: boolean }> {
  const cookieName = getSessionCookieName(scope);
  const raw = request.cookies.get(cookieName)?.value;
  // Always invoke unsealCookiePayload so fail-closed secret check always executes.
  const unsealed = await unsealCookiePayload<unknown>(raw);
  if (!raw) {
    return { session: null, hadCookie: false };
  }
  if (!isValidServerAuthSessionShape(unsealed)) {
    return { session: null, hadCookie: true };
  }
  return { session: unsealed, hadCookie: true };
}

export async function setSessionCookie(
  response: NextResponse,
  request: Request,
  scope: AuthScope,
  session: ServerAuthSession
): Promise<void> {
  const sealed = await sealCookiePayload(session);
  response.cookies.set(getSessionCookieName(scope), sealed, {
    httpOnly: true,
    sameSite: 'lax',
    secure: isSecureCookieRequest(request),
    path: '/',
    maxAge: SESSION_MAX_AGE_SECONDS,
  });
}

export function clearSessionCookie(
  response: NextResponse,
  request: Request,
  scope: AuthScope
): void {
  response.cookies.set(getSessionCookieName(scope), '', {
    httpOnly: true,
    sameSite: 'lax',
    secure: isSecureCookieRequest(request),
    path: '/',
    maxAge: 0,
  });
}

export async function readMfaPendingCookie(
  request: NextRequest,
  nowMs = Date.now()
): Promise<MfaPendingCookiePayload | null> {
  const raw = request.cookies.get(COOKIE_MFA_PENDING)?.value;
  const unsealed = await unsealCookiePayload<unknown>(raw);
  if (!unsealed || typeof unsealed !== 'object') return null;
  const obj = unsealed as Record<string, unknown>;
  if (
    !isValidServerAuthSessionShape(obj.session) ||
    typeof obj.factorId !== 'string' ||
    !obj.factorId ||
    (obj.scope !== 'customer' && obj.scope !== 'admin')
  ) {
    return null;
  }
  const issuedAt =
    typeof obj.issued_at === 'number' && Number.isFinite(obj.issued_at)
      ? obj.issued_at
      : obj.session.session_created_at;
  if (
    nowMs - issuedAt > MFA_PENDING_MAX_AGE_SECONDS * 1000 ||
    issuedAt > nowMs + 60_000
  ) {
    return null;
  }
  return {
    session: obj.session,
    factorId: obj.factorId,
    scope: obj.scope,
    issued_at: issuedAt,
  };
}

export async function setMfaPendingCookie(
  response: NextResponse,
  request: Request,
  payload: MfaPendingCookiePayload
): Promise<void> {
  const sealed = await sealCookiePayload({
    ...payload,
    issued_at: payload.issued_at ?? Date.now(),
  });
  response.cookies.set(COOKIE_MFA_PENDING, sealed, {
    httpOnly: true,
    sameSite: 'lax',
    secure: isSecureCookieRequest(request),
    path: '/api/auth',
    maxAge: MFA_PENDING_MAX_AGE_SECONDS,
  });
}

export function clearMfaPendingCookie(
  response: NextResponse,
  request: Request
): void {
  response.cookies.set(COOKIE_MFA_PENDING, '', {
    httpOnly: true,
    sameSite: 'lax',
    secure: isSecureCookieRequest(request),
    path: '/api/auth',
    maxAge: 0,
  });
}

export async function readMfaDeviceCookie(
  request: NextRequest
): Promise<string | null> {
  const raw = request.cookies.get(COOKIE_MFA_DEVICE)?.value;
  const unsealed = await unsealCookiePayload<MfaDeviceCookiePayload>(raw);
  if (!unsealed || typeof unsealed.token !== 'string' || unsealed.token.length < 32) {
    return null;
  }
  return unsealed.token;
}

export async function setMfaDeviceCookie(
  response: NextResponse,
  request: Request,
  rawDeviceToken: string
): Promise<void> {
  const sealed = await sealCookiePayload<MfaDeviceCookiePayload>({
    token: rawDeviceToken,
  });
  response.cookies.set(COOKIE_MFA_DEVICE, sealed, {
    httpOnly: true,
    sameSite: 'lax',
    secure: isSecureCookieRequest(request),
    path: '/api/auth',
    maxAge: SESSION_MAX_AGE_SECONDS,
  });
}

export function clearMfaDeviceCookie(
  response: NextResponse,
  request: Request
): void {
  response.cookies.set(COOKIE_MFA_DEVICE, '', {
    httpOnly: true,
    sameSite: 'lax',
    secure: isSecureCookieRequest(request),
    path: '/api/auth',
    maxAge: 0,
  });
}
