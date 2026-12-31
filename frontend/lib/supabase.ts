import type {
  AdminApprovePaymentResult,
  AdminStorageUsage,
  AuthSession,
  BusinessSettings,
  CartItem,
  CreateCustomerOrderResult,
  CustomerNotificationKind,
  CustomerNotificationRecord,
  CustomerProfile,
  DbProduct,
  DeliveryMethod,
  LedgerEntryRecord,
  LedgerType,
  MfaEnrollResult,
  MfaFactor,
  OrderMessageRecord,
  OrderRecord,
  PaymentMethod,
  PaymentStatus,
  SiteFeedbackKind,
  SiteFeedbackRecord,
  SiteFeedbackStatus,
  SupportMessageRecord,
  TrustedMfaDevice,
} from '@/lib/types';
import { getPeruTodayIso } from '@/lib/types';

const SUPABASE_URL = (process.env.NEXT_PUBLIC_SUPABASE_URL ?? '').replace(/\/+$/, '');
const SUPABASE_KEY = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? '';
const PENDING_PROFILE_STORAGE_KEY = 'gj_pending_customer_profile_v1';

const LEGACY_AUTH_STORAGE_KEYS = [
  'gj_admin_session_v1',
  'gj_customer_session_v1',
  'gj_mfa_device_token_v1',
  'gj_my_orders_v1',
] as const;

export const SESSION_MAX_AGE_DAYS = 30;
export const TRUSTED_MFA_DAYS = 30;

export class BffHttpError extends Error {
  readonly status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = 'BffHttpError';
    this.status = status;
  }
}

export interface MfaChallengeInfo {
  factorId: string;
  email: string;
}

export type AuthLoginResult =
  | {
      status: 'authenticated';
      session: AuthSession;
      isAdmin: boolean;
    }
  | {
      status: 'mfa_required';
      mfaChallenge: MfaChallengeInfo;
    };

export function isSupabaseConfigured(): boolean {
  return Boolean(SUPABASE_URL && SUPABASE_KEY);
}

export function purgeLegacyAuthStorage(): void {
  if (typeof window === 'undefined') return;
  try {
    for (const key of LEGACY_AUTH_STORAGE_KEYS) {
      window.localStorage.removeItem(key);
    }
  } catch {
    // ignore storage errors (e.g. private browsing restrictions)
  }
}

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const VOUCHER_PATH_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\/[a-z0-9._-]+$/i;
const HEIC_MAJOR_BRANDS = new Set([
  'heic',
  'heix',
  'hevc',
  'hevx',
  'mif1',
  'msf1',
  'heim',
  'heis',
]);

export function isValidUuid(value: string | null | undefined): boolean {
  return typeof value === 'string' && UUID_REGEX.test(value.trim());
}

function assertValidUuid(value: string, label: string): string {
  const trimmed = typeof value === 'string' ? value.trim() : '';
  if (!UUID_REGEX.test(trimmed)) {
    throw new Error(`Identificador no válido (${label}).`);
  }
  return trimmed;
}

export function assertValidVoucherPath(path: string): string {
  const trimmed = typeof path === 'string' ? path.trim() : '';
  if (
    !trimmed ||
    trimmed.includes('..') ||
    trimmed.includes('//') ||
    trimmed.includes('\\') ||
    !VOUCHER_PATH_REGEX.test(trimmed)
  ) {
    throw new Error('Ruta de archivo de comprobante no válida.');
  }
  return trimmed;
}

function decodeJwtPayload(jwt: string): Record<string, unknown> | null {
  try {
    const parts = jwt.split('.');
    if (parts.length < 2) return null;
    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const padded = base64 + '='.repeat((4 - (base64.length % 4)) % 4);
    const json =
      typeof window !== 'undefined' && typeof window.atob === 'function'
        ? window.atob(padded)
        : Buffer.from(padded, 'base64').toString('utf8');
    const payload = JSON.parse(json) as unknown;
    return payload && typeof payload === 'object'
      ? (payload as Record<string, unknown>)
      : null;
  } catch {
    return null;
  }
}

export function getJwtAal(jwt: string): 'aal1' | 'aal2' | null {
  const payload = decodeJwtPayload(jwt);
  if (payload?.aal === 'aal1' || payload?.aal === 'aal2') {
    return payload.aal;
  }
  return null;
}

function sanitizeRestError(raw: string | undefined, status: number): string {
  const msg = (raw ?? '').trim();
  const lower = msg.toLowerCase();

  if (lower.includes('rate_limit_orders:')) {
    return 'Has registrado varios pedidos en poco tiempo. Espera unos minutos antes de enviar otro.';
  }
  if (lower.includes('rate_limit_messages:')) {
    return 'Has enviado muchos mensajes seguidos. Espera un momento antes de volver a escribir.';
  }
  if (lower.includes('rate_limit_feedback:')) {
    return 'Has enviado varios reportes en poco tiempo. Espera unos minutos antes de enviar otro.';
  }
  if (lower.includes('order_immutable_field:')) {
    return 'No tienes permiso para modificar esos datos del pedido.';
  }
  if (lower.includes('support_message_immutable_field:')) {
    return 'Solo puedes marcar como leídos los mensajes enviados por Granja Jara.';
  }
  if (lower.includes('mfa_aal2_required:')) {
    return 'Se requiere verificación en dos pasos (2FA) activa para completar esta acción.';
  }
  if (lower.includes('admin_only:')) {
    return 'Solo un administrador con verificación 2FA activa puede realizar esta acción.';
  }
  if (lower.includes('order_not_found:')) {
    return 'El pedido indicado no existe o ya no está disponible.';
  }
  if (lower.includes('order_cancelled:')) {
    return 'No se puede aprobar el pago de un pedido cancelado.';
  }
  if (lower.includes('invalid_order_amount:')) {
    return 'Define primero un monto total válido mayor a S/ 0.00 antes de aprobar el pago.';
  }
  if (lower.includes('product_unavailable:')) {
    const outOfStockMatch = msg.match(
      /product_unavailable:\s*"([^"]{1,80})"\s+se encuentra agotado/i
    );
    if (outOfStockMatch?.[1]) {
      return `"${outOfStockMatch[1]}" se encuentra agotado en este momento. Quítalo del carrito para continuar.`;
    }
    return 'Uno de los productos de tu carrito se encuentra agotado o ya no está disponible. Quítalo del carrito para continuar.';
  }
  if (lower.includes('invalid_order_input:')) {
    return 'Verifica tu nombre, teléfono, dirección y modalidad de entrega/pago e intenta nuevamente.';
  }
  if (lower.includes('invalid_order_items:')) {
    return 'Revisa los productos y cantidades de tu carrito (entre 1 y 300 unidades por producto).';
  }
  if (lower.includes('auth_required:')) {
    return 'Inicia sesión con tu cuenta de cliente para registrar tu pedido.';
  }
  if (status === 401 || lower.includes('jwt expired')) {
    return 'Tu sesión venció. Vuelve a iniciar sesión para continuar.';
  }
  if (status === 403 || lower.includes('row-level security') || lower.includes('permission denied')) {
    return 'No tienes permisos para realizar esta acción.';
  }
  if (status === 429 || lower.includes('too many requests')) {
    return 'Demasiadas solicitudes en poco tiempo. Intenta nuevamente en unos segundos.';
  }
  if (lower.includes('check constraint') || lower.includes('invalid input')) {
    return 'Verifica los datos ingresados e intenta nuevamente.';
  }
  return 'No pudimos completar la operación. Verifica tu conexión e intenta nuevamente.';
}

function translateAuthError(raw: string | undefined, fallback: string): string {
  if (!raw) return fallback;
  const lower = raw.toLowerCase();
  if (lower.includes('email not confirmed')) {
    return 'Tu correo aún no está confirmado. Abre el enlace que enviamos a tu bandeja (o Spam) antes de iniciar sesión, o usa "Reenviar confirmación".';
  }
  if (lower.includes('invalid login credentials')) {
    return 'Correo o contraseña incorrectos. Si acabas de crear la cuenta, confirma primero el enlace enviado a tu correo.';
  }
  if (lower.includes('user already registered') || lower.includes('already been registered')) {
    return 'Este correo ya fue registrado. Usa la pestaña "Ingresar".';
  }
  if (
    lower.includes('rate limit') ||
    lower.includes('too many requests') ||
    lower.includes('for security purposes')
  ) {
    return 'Demasiados intentos en poco tiempo. Espera un minuto y vuelve a intentar.';
  }
  return fallback;
}

export async function validateImageMagicBytes(file: File): Promise<string> {
  if (file.size <= 0) {
    throw new Error('El archivo seleccionado está vacío o no es una imagen válida.');
  }
  if (file.size > 5 * 1024 * 1024) {
    throw new Error('La imagen del comprobante no debe superar los 5 MB.');
  }
  const buffer = await file.slice(0, 12).arrayBuffer();
  const bytes = new Uint8Array(buffer);
  if (bytes.length < 4) {
    throw new Error('El archivo seleccionado no es una imagen válida.');
  }

  // JPEG: FF D8 FF
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return 'image/jpeg';
  }
  // PNG: firma completa de 8 bytes (89 50 4E 47 0D 0A 1A 0A)
  if (
    bytes.length >= 8 &&
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47 &&
    bytes[4] === 0x0d &&
    bytes[5] === 0x0a &&
    bytes[6] === 0x1a &&
    bytes[7] === 0x0a
  ) {
    return 'image/png';
  }
  // WebP: RIFF....WEBP
  if (
    bytes.length >= 12 &&
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46 &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50
  ) {
    return 'image/webp';
  }
  // HEIC / HEIF: ....ftyp + major brand exacto (rechaza MP4/MOV/M4A/3GP)
  if (
    bytes.length >= 12 &&
    bytes[4] === 0x66 &&
    bytes[5] === 0x74 &&
    bytes[6] === 0x79 &&
    bytes[7] === 0x70
  ) {
    const majorBrand = String.fromCharCode(bytes[8], bytes[9], bytes[10], bytes[11]);
    if (HEIC_MAJOR_BRANDS.has(majorBrand)) {
      return 'image/heic';
    }
  }

  throw new Error('Solo se permiten imágenes reales en formato JPG, PNG, WebP o HEIC.');
}

// ============================================================
// CLIENTES HTTP INTERNOS (PUBLIC DIRECTO VS BFF SAME-ORIGIN)
// ============================================================

interface PublicRestOptions {
  method?: 'GET' | 'POST' | 'PATCH' | 'DELETE';
  body?: unknown;
  orderToken?: string;
  prefer?: string;
}

async function publicRestFetch<T>(
  path: string,
  opts: PublicRestOptions = {}
): Promise<T> {
  if (!isSupabaseConfigured()) {
    throw new Error('Supabase no está configurado en las variables de entorno.');
  }

  const headers: Record<string, string> = {
    apikey: SUPABASE_KEY,
    Authorization: `Bearer ${SUPABASE_KEY}`,
  };

  if (opts.body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }
  if (opts.orderToken) {
    headers['x-order-token'] = opts.orderToken;
  }
  if (opts.prefer) {
    headers['Prefer'] = opts.prefer;
  }

  const res = await fetch(`${SUPABASE_URL}/rest/v1/${path}`, {
    method: opts.method ?? 'GET',
    headers,
    body: opts.body !== undefined ? JSON.stringify(opts.body) : undefined,
    cache: 'no-store',
  });

  if (!res.ok) {
    let rawMessage: string | undefined;
    try {
      const errData = (await res.json()) as { message?: string; details?: string };
      rawMessage = errData.message || errData.details;
    } catch {
      // keep default
    }
    throw new Error(sanitizeRestError(rawMessage, res.status));
  }

  if (res.status === 204) return undefined as T;
  const text = await res.text();
  if (!text) return undefined as T;
  return JSON.parse(text) as T;
}

interface BffRequestOptions {
  method?: 'GET' | 'POST' | 'PATCH' | 'DELETE';
  body?: unknown;
  prefer?: string;
}

async function bffJsonFetch<T>(
  url: string,
  opts: BffRequestOptions = {}
): Promise<T> {
  const headers: Record<string, string> = {};
  if (opts.body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }
  if (opts.prefer) {
    headers['Prefer'] = opts.prefer;
  }

  const res = await fetch(url, {
    method: opts.method ?? 'GET',
    headers,
    body: opts.body !== undefined ? JSON.stringify(opts.body) : undefined,
    credentials: 'same-origin',
    cache: 'no-store',
  });

  if (!res.ok) {
    let message = 'No pudimos completar la operación. Intenta nuevamente.';
    try {
      const errData = (await res.json()) as { error?: string };
      if (typeof errData.error === 'string' && errData.error.trim()) {
        message = errData.error.trim();
      }
    } catch {
      // keep fallback
    }
    throw new BffHttpError(message, res.status);
  }

  if (res.status === 204) return undefined as T;
  const text = await res.text();
  if (!text) return undefined as T;
  return JSON.parse(text) as T;
}

async function bffRestFetch<T>(
  scope: 'admin' | 'customer',
  path: string,
  opts: BffRequestOptions = {}
): Promise<T> {
  return bffJsonFetch<T>(`/api/supabase/${scope}/${path}`, opts);
}

// ============================================================
// AUTENTICACIÓN BFF (HttpOnly cookies, 0 tokens en cliente)
// ============================================================

export async function fetchAuthSession(
  scope: 'customer' | 'admin'
): Promise<{ session: AuthSession | null; isAdmin: boolean }> {
  return bffJsonFetch<{ session: AuthSession | null; isAdmin: boolean }>(
    `/api/auth/session?scope=${encodeURIComponent(scope)}`
  );
}

export async function authSignIn(
  email: string,
  password: string,
  scope: 'customer' | 'admin'
): Promise<AuthLoginResult> {
  return bffJsonFetch<AuthLoginResult>('/api/auth/login', {
    method: 'POST',
    body: {
      email: email.trim().toLowerCase(),
      password,
      scope,
    },
  });
}

export async function adminAuthSignIn(
  email: string,
  password: string
): Promise<AuthLoginResult> {
  return authSignIn(email, password, 'admin');
}

export async function authVerifyMfaLogin(
  factorId: string,
  code: string,
  trustDevice = false
): Promise<{ session: AuthSession; isAdmin: boolean }> {
  const safeFactorId = assertValidUuid(factorId, 'factorId');
  return bffJsonFetch<{ session: AuthSession; isAdmin: boolean }>(
    '/api/auth/mfa/verify',
    {
      method: 'POST',
      body: {
        factorId: safeFactorId,
        code: code.replace(/\s+/g, ''),
        trustDevice,
        mode: 'login',
      },
    }
  );
}

export async function authCancelMfaLogin(): Promise<void> {
  await bffJsonFetch<{ ok: true }>('/api/auth/mfa/cancel', {
    method: 'POST',
    body: {},
  }).catch(() => {});
}

export async function authSignOut(
  scope: 'customer' | 'admin' | 'all' = 'all'
): Promise<void> {
  purgeLegacyAuthStorage();
  await bffJsonFetch<{ ok: true }>('/api/auth/logout', {
    method: 'POST',
    body: { scope },
  }).catch(() => {});
}

export async function customerSignUp(input: {
  email: string;
  password: string;
  fullName: string;
  phone: string;
  preferredDelivery?: DeliveryMethod;
  address?: string;
}): Promise<{
  session: AuthSession | null;
  isAdmin: boolean;
  needsEmailConfirmation: boolean;
}> {
  const normalizedEmail = input.email.trim().toLowerCase();
  const data = await bffJsonFetch<{
    session: AuthSession | null;
    isAdmin: boolean;
    needsEmailConfirmation: boolean;
  }>('/api/auth/signup', {
    method: 'POST',
    body: {
      email: normalizedEmail,
      password: input.password,
      fullName: input.fullName.trim(),
      phone: input.phone.trim(),
      preferredDelivery: input.preferredDelivery ?? 'ESTABLECIMIENTO',
      address: input.address?.trim() ?? '',
    },
  });

  if (data.needsEmailConfirmation && typeof window !== 'undefined') {
    window.localStorage.setItem(
      PENDING_PROFILE_STORAGE_KEY,
      JSON.stringify({
        email: normalizedEmail,
        full_name: input.fullName.trim(),
        phone: input.phone.trim(),
        preferred_delivery: input.preferredDelivery ?? 'ESTABLECIMIENTO',
        address: input.address?.trim() ?? '',
      })
    );
  }

  return data;
}

export async function flushPendingCustomerProfile(
  session: AuthSession
): Promise<void> {
  if (typeof window === 'undefined') return;
  const pendingRaw = window.localStorage.getItem(PENDING_PROFILE_STORAGE_KEY);
  if (!pendingRaw) return;
  try {
    const pending = JSON.parse(pendingRaw) as {
      email?: string;
      full_name?: string;
      phone?: string;
      preferred_delivery?: DeliveryMethod;
      address?: string;
    };
    if (pending.email?.toLowerCase() === session.user.email.toLowerCase()) {
      await customerUpsertProfile({
        full_name: pending.full_name ?? '',
        phone: pending.phone ?? '',
        preferred_delivery: pending.preferred_delivery ?? 'ESTABLECIMIENTO',
        address: pending.address ?? '',
      });
      window.localStorage.removeItem(PENDING_PROFILE_STORAGE_KEY);
    }
  } catch {
    window.localStorage.removeItem(PENDING_PROFILE_STORAGE_KEY);
  }
}

export async function authResendSignupConfirmation(email: string): Promise<void> {
  const res = await fetch(`${SUPABASE_URL}/auth/v1/resend`, {
    method: 'POST',
    headers: {
      apikey: SUPABASE_KEY,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      type: 'signup',
      email: email.trim().toLowerCase(),
    }),
  });
  if (!res.ok) {
    const data = (await res.json().catch(() => ({}))) as {
      msg?: string;
      message?: string;
      error_description?: string;
    };
    throw new Error(
      translateAuthError(
        data.error_description || data.msg || data.message,
        'No se pudo reenviar el correo de confirmación. Espera un minuto e intenta nuevamente.'
      )
    );
  }
}

// ============================================================
// SEGURIDAD DE CUENTA: 2FA (TOTP), CONTRASEÑA Y CORREO (BFF)
// ============================================================

export async function authGetMfaOverview(): Promise<{
  factors: MfaFactor[];
  trustedDevices: TrustedMfaDevice[];
}> {
  return bffJsonFetch<{
    factors: MfaFactor[];
    trustedDevices: TrustedMfaDevice[];
  }>('/api/auth/mfa/factors');
}

export async function authEnrollTotp(
  friendlyName = 'Granja Jara'
): Promise<MfaEnrollResult> {
  return bffJsonFetch<MfaEnrollResult>('/api/auth/mfa/enroll', {
    method: 'POST',
    body: { friendlyName },
  });
}

export async function authVerifyMfaEnroll(
  factorId: string,
  code: string
): Promise<{ session: AuthSession; isAdmin: boolean }> {
  const safeFactorId = assertValidUuid(factorId, 'factorId');
  return bffJsonFetch<{ session: AuthSession; isAdmin: boolean }>(
    '/api/auth/mfa/verify',
    {
      method: 'POST',
      body: {
        factorId: safeFactorId,
        code: code.replace(/\s+/g, ''),
        mode: 'enroll',
      },
    }
  );
}

export async function authVerifyMfaStepUp(
  factorId: string,
  code: string
): Promise<{ session: AuthSession; isAdmin: boolean }> {
  const safeFactorId = assertValidUuid(factorId, 'factorId');
  return bffJsonFetch<{ session: AuthSession; isAdmin: boolean }>(
    '/api/auth/mfa/verify',
    {
      method: 'POST',
      body: {
        factorId: safeFactorId,
        code: code.replace(/\s+/g, ''),
        mode: 'step_up',
      },
    }
  );
}

export async function authUnenrollTotp(factorId: string): Promise<void> {
  const safeFactorId = assertValidUuid(factorId, 'factorId');
  await bffJsonFetch<{ ok: true }>(
    `/api/auth/mfa/factors/${encodeURIComponent(safeFactorId)}`,
    {
      method: 'DELETE',
    }
  );
}

export async function revokeAllTrustedMfaDevices(): Promise<void> {
  await bffJsonFetch<{ ok: true }>('/api/auth/mfa/trusted-devices', {
    method: 'DELETE',
  });
}

export async function authChangePassword(
  currentPassword: string,
  newPassword: string
): Promise<void> {
  await bffJsonFetch<{ ok: true }>('/api/auth/password', {
    method: 'POST',
    body: { currentPassword, newPassword },
  });
}

export async function authChangeEmail(newEmail: string): Promise<void> {
  await bffJsonFetch<{ ok: true }>('/api/auth/email', {
    method: 'POST',
    body: { newEmail: newEmail.trim().toLowerCase() },
  });
}

// ============================================================
// CATÁLOGO Y CONFIGURACIÓN PÚBLICA (DIRECTO A SUPABASE)
// ============================================================

export async function fetchProducts(): Promise<DbProduct[]> {
  return publicRestFetch<DbProduct[]>('products?select=*&order=sort_order.asc,id.asc');
}

export async function fetchBusinessSettings(): Promise<BusinessSettings | null> {
  const rows = await publicRestFetch<BusinessSettings[]>(
    'business_settings?select=*&id=eq.1'
  );
  return rows[0] ?? null;
}

// ============================================================
// STORAGE PRIVADO DE COMPROBANTES (bucket: vouchers)
// ============================================================

interface PreparedVoucherUpload {
  blob: Blob;
  contentType: string;
  extension: string;
}

async function compressVoucherImage(
  file: File,
  detectedMime: string
): Promise<PreparedVoucherUpload> {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    throw new Error('La validación de imágenes solo está disponible desde el navegador.');
  }

  const objectUrl = URL.createObjectURL(file);
  try {
    let img: HTMLImageElement;
    try {
      img = await new Promise<HTMLImageElement>((resolve, reject) => {
        const el = new Image();
        el.onload = () => resolve(el);
        el.onerror = () => reject(new Error('decode_failed'));
        el.src = objectUrl;
      });
    } catch {
      if (detectedMime === 'image/heic') {
        throw new Error(
          'Tu navegador no puede procesar fotos HEIC directamente. Toma una captura o guárdala en JPG, PNG o WebP e intenta nuevamente.'
        );
      }
      throw new Error(
        'La imagen está dañada o no es válida. Sube una captura real en JPG, PNG o WebP.'
      );
    }

    if (!img.naturalWidth || !img.naturalHeight) {
      throw new Error(
        'La imagen está dañada o no es válida. Sube una captura real en JPG, PNG o WebP.'
      );
    }

    const maxEdge = 1400;
    const scale = Math.min(1, maxEdge / Math.max(img.naturalWidth, img.naturalHeight));
    const targetW = Math.max(1, Math.round(img.naturalWidth * scale));
    const targetH = Math.max(1, Math.round(img.naturalHeight * scale));

    const canvas = document.createElement('canvas');
    canvas.width = targetW;
    canvas.height = targetH;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error(
        'No pudimos procesar la imagen en tu navegador. Intenta nuevamente con una captura JPG o PNG.'
      );
    }

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, targetW, targetH);
    ctx.drawImage(img, 0, 0, targetW, targetH);

    const compressedBlob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, 'image/jpeg', 0.82)
    );

    if (!compressedBlob || compressedBlob.size <= 0) {
      throw new Error(
        'La imagen está dañada o no es válida. Sube una captura real en JPG, PNG o WebP.'
      );
    }
    if (compressedBlob.size >= 4 * 1024 * 1024) {
      throw new Error(
        'La imagen supera el límite de 4 MB permitido. Toma una captura más ligera o recórtala e intenta nuevamente.'
      );
    }

    return {
      blob: compressedBlob,
      contentType: 'image/jpeg',
      extension: 'jpg',
    };
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

async function prepareVoucherUpload(file: File): Promise<PreparedVoucherUpload> {
  const detectedMime = await validateImageMagicBytes(file);
  return compressVoucherImage(file, detectedMime);
}

async function uploadGuestPreparedVoucherToStorage(
  trackingToken: string,
  prepared: PreparedVoucherUpload
): Promise<string> {
  const safeToken = assertValidUuid(trackingToken, 'trackingToken');
  const fileName = `voucher-${Date.now()}.${prepared.extension}`;
  const safePath = `${safeToken}/${fileName}`;
  const encodedPath = `${encodeURIComponent(safeToken)}/${encodeURIComponent(fileName)}`;

  const res = await fetch(`${SUPABASE_URL}/storage/v1/object/vouchers/${encodedPath}`, {
    method: 'POST',
    headers: {
      apikey: SUPABASE_KEY,
      Authorization: `Bearer ${SUPABASE_KEY}`,
      'Content-Type': prepared.contentType,
      'x-upsert': 'true',
      'x-order-token': safeToken,
    },
    body: prepared.blob,
  });

  if (!res.ok) {
    throw new Error(
      res.status === 413
        ? 'La imagen supera el tamaño máximo de 5 MB.'
        : 'No se pudo subir la imagen del comprobante. Intenta con otro archivo JPG o PNG.'
    );
  }

  return safePath;
}

async function uploadAuthenticatedVoucherViaBff(
  trackingToken: string,
  prepared: PreparedVoucherUpload,
  scope: 'customer' | 'admin',
  kind: 'voucher' | 'boleta'
): Promise<string> {
  const safeToken = assertValidUuid(trackingToken, 'trackingToken');
  const formData = new FormData();
  formData.append(
    'file',
    new File([prepared.blob], `${kind}.${prepared.extension}`, {
      type: prepared.contentType,
    })
  );
  formData.append('trackingToken', safeToken);
  formData.append('scope', scope);
  formData.append('kind', kind);

  const res = await fetch('/api/storage/vouchers/upload', {
    method: 'POST',
    body: formData,
    credentials: 'same-origin',
    cache: 'no-store',
  });

  if (!res.ok) {
    let message =
      kind === 'boleta'
        ? 'No se pudo subir la foto de la boleta de envío. Intenta con otra imagen JPG o PNG.'
        : 'No se pudo subir la imagen del comprobante. Intenta con otro archivo JPG o PNG.';
    try {
      const errData = (await res.json()) as { error?: string };
      if (typeof errData.error === 'string' && errData.error.trim()) {
        message = errData.error.trim();
      }
    } catch {
      // keep default
    }
    throw new BffHttpError(message, res.status);
  }

  const data = (await res.json()) as { path?: string };
  if (!data.path) {
    throw new Error('No se recibió la ruta del comprobante subido.');
  }
  return data.path;
}

export async function adminUploadAgencyReceipt(
  trackingToken: string,
  file: File
): Promise<string> {
  const safeToken = assertValidUuid(trackingToken, 'trackingToken');
  const prepared = await prepareVoucherUpload(file);
  return uploadAuthenticatedVoucherViaBff(safeToken, prepared, 'admin', 'boleta');
}

export async function getSignedVoucherUrl(
  voucherPath: string,
  opts: { orderToken?: string }
): Promise<string | null> {
  if (!voucherPath) return null;
  let safePath: string;
  try {
    safePath = assertValidVoucherPath(voucherPath);
  } catch {
    return null;
  }

  const headers: Record<string, string> = {
    apikey: SUPABASE_KEY,
    Authorization: `Bearer ${SUPABASE_KEY}`,
    'Content-Type': 'application/json',
  };
  if (opts.orderToken) {
    if (!isValidUuid(opts.orderToken)) return null;
    headers['x-order-token'] = opts.orderToken.trim();
  }

  const encodedPath = safePath
    .split('/')
    .map((segment) => encodeURIComponent(segment))
    .join('/');

  const res = await fetch(`${SUPABASE_URL}/storage/v1/object/sign/vouchers/${encodedPath}`, {
    method: 'POST',
    headers,
    body: JSON.stringify({ expiresIn: 3600 }),
  });

  if (!res.ok) return null;
  const data = (await res.json()) as { signedURL?: unknown };
  if (
    typeof data.signedURL !== 'string' ||
    !data.signedURL.startsWith('/') ||
    data.signedURL.startsWith('//')
  ) {
    return null;
  }
  return `${SUPABASE_URL}/storage/v1${data.signedURL}`;
}

export async function adminGetSignedVoucherUrl(
  voucherPath: string
): Promise<string | null> {
  if (!voucherPath) return null;
  let safePath: string;
  try {
    safePath = assertValidVoucherPath(voucherPath);
  } catch {
    return null;
  }

  try {
    const data = await bffJsonFetch<{ signedUrl: string | null }>(
      '/api/storage/vouchers/sign',
      {
        method: 'POST',
        body: { voucherPath: safePath, scope: 'admin' },
      }
    );
    return data.signedUrl ?? null;
  } catch {
    return null;
  }
}

// ============================================================
// SEGUIMIENTO DE PEDIDO (acotado por x-order-token, sin sesión)
// ============================================================

export interface CreateCustomerOrderInput {
  clientName: string;
  clientPhone: string;
  clientAddress: string;
  deliveryMethod: DeliveryMethod;
  paymentMethod: PaymentMethod;
  clientNote: string;
  items: CartItem[];
  voucherFile?: File | null;
  operationNumber?: string;
  payNow?: boolean;
}

export async function fetchGuestOrder(
  code: string,
  trackingToken: string
): Promise<{
  order: OrderRecord | null;
  voucherUrl: string | null;
  agencyReceiptUrl: string | null;
}> {
  const safeToken = assertValidUuid(trackingToken, 'trackingToken');
  const encodedCode = encodeURIComponent(code.trim().toUpperCase());
  const rows = await publicRestFetch<OrderRecord[]>(
    `orders?select=*,order_items(*),order_messages(*)&code=eq.${encodedCode}&order=created_at.asc.nullslast&order_messages.order=created_at.asc`,
    { orderToken: safeToken }
  );

  const order = rows[0] ?? null;
  if (!order) return { order: null, voucherUrl: null, agencyReceiptUrl: null };

  if (order.order_messages) {
    order.order_messages.sort(
      (a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
    );
  }

  const [voucherUrl, agencyReceiptUrl] = await Promise.all([
    order.voucher_path
      ? getSignedVoucherUrl(order.voucher_path, { orderToken: safeToken })
      : Promise.resolve(null),
    order.agency_receipt_path
      ? getSignedVoucherUrl(order.agency_receipt_path, { orderToken: safeToken })
      : Promise.resolve(null),
  ]);

  return { order, voucherUrl, agencyReceiptUrl };
}

export async function uploadGuestVoucher(
  orderId: string,
  trackingToken: string,
  file: File,
  paymentMethod: PaymentMethod,
  operationNumber: string
): Promise<string> {
  const safeOrderId = assertValidUuid(orderId, 'orderId');
  const safeToken = assertValidUuid(trackingToken, 'trackingToken');
  const prepared = await prepareVoucherUpload(file);
  const voucherPath = await uploadGuestPreparedVoucherToStorage(safeToken, prepared);
  await publicRestFetch(`orders?id=eq.${encodeURIComponent(safeOrderId)}`, {
    method: 'PATCH',
    orderToken: safeToken,
    body: {
      voucher_path: voucherPath,
      payment_method: paymentMethod === 'POR_DEFINIR' ? 'YAPE' : paymentMethod,
      payment_status: 'pending',
      operation_number: operationNumber.trim() || null,
      unread_admin: true,
    },
  });
  return voucherPath;
}

export async function sendGuestMessage(
  orderId: string,
  trackingToken: string,
  body: string
): Promise<OrderMessageRecord> {
  const safeOrderId = assertValidUuid(orderId, 'orderId');
  const safeToken = assertValidUuid(trackingToken, 'trackingToken');
  const rows = await publicRestFetch<OrderMessageRecord[]>('order_messages', {
    method: 'POST',
    orderToken: safeToken,
    prefer: 'return=representation',
    body: {
      order_id: safeOrderId,
      sender: 'client',
      body: body.trim(),
      read_by_admin: false,
    },
  });
  return rows[0];
}

// ============================================================
// API PRIVADA DEL DUEÑO (/admin) — VÍA BFF HttpOnly
// ============================================================

export async function adminFetchOrders(): Promise<OrderRecord[]> {
  const rows = await bffRestFetch<OrderRecord[]>(
    'admin',
    'orders?select=*,order_items(*),order_messages(*)&order=created_at.desc'
  );
  return rows.map((o) => ({
    ...o,
    order_messages: [...(o.order_messages ?? [])].sort(
      (a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
    ),
  }));
}

export async function adminUpdateOrder(
  orderId: string,
  patch: Partial<
    Pick<
      OrderRecord,
      | 'payment_status'
      | 'order_status'
      | 'total_amount'
      | 'observation_reason'
      | 'delivery_method'
      | 'agency_guide'
      | 'agency_note'
      | 'agency_receipt_path'
      | 'unread_admin'
    >
  >
): Promise<OrderRecord> {
  const safeOrderId = assertValidUuid(orderId, 'orderId');
  const rows = await bffRestFetch<OrderRecord[]>(
    'admin',
    `orders?id=eq.${encodeURIComponent(safeOrderId)}`,
    {
      method: 'PATCH',
      prefer: 'return=representation',
      body: patch,
    }
  );
  return rows[0];
}

export async function adminApproveOrderPayment(
  orderId: string
): Promise<AdminApprovePaymentResult> {
  const safeOrderId = assertValidUuid(orderId, 'orderId');
  return bffRestFetch<AdminApprovePaymentResult>(
    'admin',
    'rpc/admin_approve_order_payment',
    {
      method: 'POST',
      body: { p_order_id: safeOrderId },
    }
  );
}

export async function adminSendMessage(
  orderId: string,
  body: string
): Promise<OrderMessageRecord> {
  const safeOrderId = assertValidUuid(orderId, 'orderId');
  const rows = await bffRestFetch<OrderMessageRecord[]>('admin', 'order_messages', {
    method: 'POST',
    prefer: 'return=representation',
    body: {
      order_id: safeOrderId,
      sender: 'admin',
      body: body.trim(),
      read_by_admin: true,
    },
  });
  await adminUpdateOrder(safeOrderId, { unread_admin: false }).catch(() => {});
  return rows[0];
}

export async function adminMarkMessagesRead(orderId: string): Promise<void> {
  const safeOrderId = assertValidUuid(orderId, 'orderId');
  await bffRestFetch(
    'admin',
    `order_messages?order_id=eq.${encodeURIComponent(safeOrderId)}&read_by_admin=eq.false`,
    {
      method: 'PATCH',
      body: { read_by_admin: true },
    }
  );
  await adminUpdateOrder(safeOrderId, { unread_admin: false }).catch(() => {});
}

export async function adminUpdateProduct(
  productId: string,
  patch: Partial<Pick<DbProduct, 'precio_referencial' | 'disponibilidad' | 'stock_cantidad'>>
): Promise<DbProduct> {
  const safeProductId = productId.trim();
  if (!safeProductId) {
    throw new Error('Identificador de producto no válido.');
  }
  const rows = await bffRestFetch<DbProduct[]>(
    'admin',
    `products?id=eq.${encodeURIComponent(safeProductId)}`,
    {
      method: 'PATCH',
      prefer: 'return=representation',
      body: patch,
    }
  );
  return rows[0];
}

export async function adminUpdateBusinessSettings(
  patch: Partial<
    Pick<
      BusinessSettings,
      | 'yape_number'
      | 'yape_holder'
      | 'bank_name'
      | 'bank_account'
      | 'bank_cci'
      | 'bank_holder'
      | 'payment_notes'
    >
  >
): Promise<BusinessSettings> {
  const rows = await bffRestFetch<BusinessSettings[]>(
    'admin',
    'business_settings?id=eq.1',
    {
      method: 'PATCH',
      prefer: 'return=representation',
      body: patch,
    }
  );
  return rows[0];
}

export async function adminFetchLedger(): Promise<LedgerEntryRecord[]> {
  return bffRestFetch<LedgerEntryRecord[]>(
    'admin',
    'ledger_entries?select=*&order=entry_date.desc,created_at.desc'
  );
}

export async function adminFetchStorageUsage(): Promise<AdminStorageUsage | null> {
  try {
    return await bffRestFetch<AdminStorageUsage>(
      'admin',
      'rpc/admin_get_storage_usage',
      {
        method: 'POST',
        body: {},
      }
    );
  } catch {
    return null;
  }
}

export async function adminCreateLedgerEntry(input: {
  entry_type: LedgerType;
  concept: string;
  payment_method: string;
  amount: number;
  entry_date?: string;
  order_id?: string | null;
  notes?: string;
}): Promise<LedgerEntryRecord> {
  const safeOrderId = input.order_id ? assertValidUuid(input.order_id, 'orderId') : null;
  const rows = await bffRestFetch<LedgerEntryRecord[]>('admin', 'ledger_entries', {
    method: 'POST',
    prefer: 'return=representation',
    body: {
      entry_type: input.entry_type,
      concept: input.concept.trim(),
      payment_method: input.payment_method,
      amount: input.amount,
      entry_date: input.entry_date ?? getPeruTodayIso(),
      order_id: safeOrderId,
      notes: input.notes?.trim() ?? '',
    },
  });
  return rows[0];
}

export async function adminDeleteLedgerEntry(entryId: string): Promise<void> {
  const safeEntryId = assertValidUuid(entryId, 'entryId');
  await bffRestFetch(
    'admin',
    `ledger_entries?id=eq.${encodeURIComponent(safeEntryId)}`,
    {
      method: 'DELETE',
    }
  );
}

export async function adminNotifyCustomer(input: {
  userId?: string | null;
  orderId: string;
  orderCode: string;
  kind: CustomerNotificationKind;
  title: string;
  body: string;
}): Promise<void> {
  if (!input.userId) return;
  const safeUserId = assertValidUuid(input.userId, 'userId');
  const safeOrderId = assertValidUuid(input.orderId, 'orderId');
  await bffRestFetch('admin', 'customer_notifications', {
    method: 'POST',
    body: {
      user_id: safeUserId,
      order_id: safeOrderId,
      order_code: input.orderCode,
      kind: input.kind,
      title: input.title,
      body: input.body,
      is_read: false,
    },
  });
}

export async function adminFetchSiteFeedback(): Promise<SiteFeedbackRecord[]> {
  const rows = await bffRestFetch<SiteFeedbackRecord[]>(
    'admin',
    'site_feedback?select=*&order=status.asc,created_at.desc&limit=50'
  );
  return Array.isArray(rows) ? rows : [];
}

export async function adminUpdateSiteFeedbackStatus(
  id: string,
  status: SiteFeedbackStatus
): Promise<void> {
  const safeId = assertValidUuid(id, 'feedbackId');
  await bffRestFetch('admin', `site_feedback?id=eq.${encodeURIComponent(safeId)}`, {
    method: 'PATCH',
    prefer: 'return=minimal',
    body: { status },
  });
}

export async function adminDeleteSiteFeedback(id: string): Promise<void> {
  const safeId = assertValidUuid(id, 'feedbackId');
  await bffRestFetch('admin', `site_feedback?id=eq.${encodeURIComponent(safeId)}`, {
    method: 'DELETE',
    prefer: 'return=minimal',
  });
}

export async function adminUpdateOrderItemPrice(
  itemId: string,
  unitPrice: number
): Promise<void> {
  const safeItemId = assertValidUuid(itemId, 'itemId');
  await bffRestFetch('admin', `order_items?id=eq.${encodeURIComponent(safeItemId)}`, {
    method: 'PATCH',
    prefer: 'return=minimal',
    body: { unit_price: unitPrice },
  });
}

export async function adminFetchSupportMessages(): Promise<SupportMessageRecord[]> {
  const rows = await bffRestFetch<SupportMessageRecord[]>(
    'admin',
    'support_messages?select=*&order=created_at.desc,id.desc&limit=500'
  );
  return Array.isArray(rows) ? [...rows].reverse() : [];
}

export async function adminSendSupportReply(input: {
  customerUserId: string;
  customerName: string;
  customerEmail: string;
  body: string;
}): Promise<SupportMessageRecord> {
  const safeCustomerUserId = assertValidUuid(input.customerUserId, 'customerUserId');
  const cleanBody = input.body.trim().slice(0, 1500);
  if (!cleanBody) throw new Error('Escribe una respuesta antes de enviar.');
  const rows = await bffRestFetch<SupportMessageRecord[]>(
    'admin',
    'support_messages',
    {
      method: 'POST',
      prefer: 'return=representation',
      body: {
        customer_user_id: safeCustomerUserId,
        customer_name: input.customerName,
        customer_email: input.customerEmail,
        sender: 'admin',
        body: cleanBody,
        read_by_admin: true,
        read_by_client: false,
      },
    }
  );
  return rows[0];
}

export async function adminMarkSupportRead(customerUserId: string): Promise<void> {
  const safeCustomerUserId = assertValidUuid(customerUserId, 'customerUserId');
  await bffRestFetch(
    'admin',
    `support_messages?customer_user_id=eq.${encodeURIComponent(
      safeCustomerUserId
    )}&sender=eq.client&read_by_admin=eq.false`,
    {
      method: 'PATCH',
      prefer: 'return=minimal',
      body: { read_by_admin: true },
    }
  );
}

// ============================================================
// API PRIVADA DE CLIENTES (/cuenta, /checkout) — VÍA BFF HttpOnly
// ============================================================

export async function customerFetchProfile(): Promise<CustomerProfile | null> {
  const rows = await bffRestFetch<CustomerProfile[]>(
    'customer',
    'customer_profiles?select=*&user_id=eq.__self__'
  );
  return rows[0] ?? null;
}

export async function customerUpsertProfile(input: {
  full_name: string;
  nickname?: string;
  phone: string;
  preferred_delivery: DeliveryMethod;
  address: string;
}): Promise<CustomerProfile> {
  const payload: Record<string, unknown> = {
    user_id: '__self__',
    full_name: input.full_name.trim(),
    phone: input.phone.trim(),
    preferred_delivery: input.preferred_delivery,
    address: input.address.trim(),
    updated_at: new Date().toISOString(),
  };
  if (input.nickname !== undefined) {
    payload.nickname = input.nickname.trim();
  }
  const rows = await bffRestFetch<CustomerProfile[]>(
    'customer',
    'customer_profiles?on_conflict=user_id',
    {
      method: 'POST',
      prefer: 'resolution=merge-duplicates,return=representation',
      body: payload,
    }
  );
  return rows[0];
}

interface CreateCustomerOrderRpcRow {
  order_id: string;
  code: string;
  tracking_token: string;
  payment_status: PaymentStatus;
  total_amount: number | string | null;
}

export async function customerCreateOrder(
  input: CreateCustomerOrderInput
): Promise<CreateCustomerOrderResult> {
  // 1. Pre-validar y recodificar comprobante ANTES de crear el pedido
  const shouldUploadVoucher = Boolean(
    input.voucherFile && input.paymentMethod !== 'POR_DEFINIR'
  );
  const preparedVoucher =
    shouldUploadVoucher && input.voucherFile
      ? await prepareVoucherUpload(input.voucherFile)
      : null;

  const effectivePayNow = Boolean(input.payNow ?? input.paymentMethod !== 'POR_DEFINIR');

  // 2. Creación transaccional atómica en PostgreSQL vía BFF
  const rpcResult = await bffRestFetch<CreateCustomerOrderRpcRow>(
    'customer',
    'rpc/create_customer_order',
    {
      method: 'POST',
      body: {
        p_client_name: input.clientName.trim(),
        p_client_phone: input.clientPhone.trim(),
        p_client_address: input.clientAddress.trim(),
        p_delivery_method: input.deliveryMethod,
        p_payment_method: input.paymentMethod,
        p_client_note: input.clientNote.trim(),
        p_operation_number: input.operationNumber?.trim() || null,
        p_pay_now: effectivePayNow,
        p_items: input.items.map((item) => ({
          product_id: item.productId,
          variant_label: item.variantLabel || '',
          quantity: item.quantity,
        })),
      },
    }
  );

  if (!rpcResult?.order_id || !rpcResult?.code || !rpcResult?.tracking_token) {
    throw new Error('No se pudo crear el pedido.');
  }

  const safeOrderId = assertValidUuid(rpcResult.order_id, 'orderId');
  const safeTrackingToken = assertValidUuid(rpcResult.tracking_token, 'trackingToken');

  // 3. Subir comprobante pre-validado vía BFF Storage + PATCH orders
  let voucherUploaded = true;
  let voucherError: string | undefined;

  if (preparedVoucher) {
    try {
      const voucherPath = await uploadAuthenticatedVoucherViaBff(
        safeTrackingToken,
        preparedVoucher,
        'customer',
        'voucher'
      );
      await bffRestFetch('customer', `orders?id=eq.${encodeURIComponent(safeOrderId)}`, {
        method: 'PATCH',
        body: {
          voucher_path: voucherPath,
          payment_status: 'pending',
          payment_method:
            input.paymentMethod === 'POR_DEFINIR' ? 'YAPE' : input.paymentMethod,
          operation_number: input.operationNumber?.trim() || null,
          unread_admin: true,
        },
      });
    } catch (err) {
      voucherUploaded = false;
      voucherError =
        err instanceof Error
          ? err.message
          : 'Tu pedido fue registrado, pero no pudimos subir tu comprobante. Puedes adjuntarlo ahora en la página de seguimiento.';
    }
  }

  // 4. Guardar perfil del cliente en best-effort
  await customerUpsertProfile({
    full_name: input.clientName.trim(),
    phone: input.clientPhone.trim(),
    preferred_delivery: input.deliveryMethod,
    address: input.clientAddress.trim(),
  }).catch(() => {});

  return {
    code: rpcResult.code,
    trackingToken: safeTrackingToken,
    orderId: safeOrderId,
    paymentStatus: rpcResult.payment_status,
    totalAmount:
      rpcResult.total_amount === null || rpcResult.total_amount === undefined
        ? null
        : Number(rpcResult.total_amount),
    voucherUploaded,
    ...(voucherError ? { voucherError } : {}),
  };
}

export async function customerFetchOrders(): Promise<OrderRecord[]> {
  return bffRestFetch<OrderRecord[]>(
    'customer',
    'orders?select=*,order_items(*),order_messages(*)&customer_user_id=eq.__self__&order=created_at.desc'
  );
}

export async function customerSendMessage(
  orderId: string,
  body: string
): Promise<OrderMessageRecord> {
  const safeOrderId = assertValidUuid(orderId, 'orderId');
  const rows = await bffRestFetch<OrderMessageRecord[]>('customer', 'order_messages', {
    method: 'POST',
    prefer: 'return=representation',
    body: {
      order_id: safeOrderId,
      sender: 'client',
      body: body.trim(),
      read_by_admin: false,
    },
  });
  return rows[0];
}

export async function customerFetchNotifications(): Promise<CustomerNotificationRecord[]> {
  return bffRestFetch<CustomerNotificationRecord[]>(
    'customer',
    'customer_notifications?select=*&user_id=eq.__self__&order=created_at.desc&limit=50'
  );
}

export async function customerMarkNotificationRead(id: string): Promise<void> {
  const safeId = assertValidUuid(id, 'notificationId');
  await bffRestFetch(
    'customer',
    `customer_notifications?id=eq.${encodeURIComponent(safeId)}`,
    {
      method: 'PATCH',
      body: { is_read: true },
    }
  );
}

export async function customerMarkAllNotificationsRead(): Promise<void> {
  await bffRestFetch(
    'customer',
    'customer_notifications?user_id=eq.__self__&is_read=eq.false',
    {
      method: 'PATCH',
      body: { is_read: true },
    }
  );
}

export async function submitSiteFeedback(input: {
  kind: SiteFeedbackKind;
  message: string;
  contactInfo?: string;
}): Promise<void> {
  const cleanMessage = input.message.trim().slice(0, 1500);
  if (cleanMessage.length < 5) {
    throw new Error('Escribe al menos 5 caracteres para poder ayudarte.');
  }

  const pagePath =
    typeof window !== 'undefined' ? window.location.pathname.slice(0, 200) : '/';
  const userAgent =
    typeof navigator !== 'undefined' ? navigator.userAgent.slice(0, 300) : '';
  const contactInfo = (input.contactInfo ?? '').trim().slice(0, 160);

  await bffRestFetch('customer', 'site_feedback', {
    method: 'POST',
    prefer: 'return=minimal',
    body: {
      kind: input.kind,
      message: cleanMessage,
      page_path: pagePath,
      user_agent: userAgent,
      contact_info: contactInfo,
      user_id: null,
      status: 'nuevo',
    },
  });
}

export async function customerFetchSupportMessages(): Promise<SupportMessageRecord[]> {
  const rows = await bffRestFetch<SupportMessageRecord[]>(
    'customer',
    'support_messages?select=*&customer_user_id=eq.__self__&order=created_at.asc'
  );
  return Array.isArray(rows) ? rows : [];
}

export async function customerSendSupportMessage(input: {
  body: string;
  customerName?: string;
}): Promise<SupportMessageRecord> {
  const cleanBody = input.body.trim().slice(0, 1500);
  if (!cleanBody) throw new Error('Escribe un mensaje antes de enviar.');
  const rows = await bffRestFetch<SupportMessageRecord[]>(
    'customer',
    'support_messages',
    {
      method: 'POST',
      prefer: 'return=representation',
      body: {
        customer_user_id: '__self__',
        customer_name: (input.customerName ?? '').trim().slice(0, 120),
        customer_email: '__self__',
        sender: 'client',
        body: cleanBody,
        read_by_admin: false,
        read_by_client: true,
      },
    }
  );
  return rows[0];
}

export async function customerMarkSupportMessagesRead(): Promise<void> {
  await bffRestFetch(
    'customer',
    'support_messages?customer_user_id=eq.__self__&sender=eq.admin&read_by_client=eq.false',
    {
      method: 'PATCH',
      prefer: 'return=minimal',
      body: { read_by_client: true },
    }
  );
}
