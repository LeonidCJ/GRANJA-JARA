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
const SESSION_STORAGE_KEY = 'gj_admin_session_v1';
const CUSTOMER_SESSION_STORAGE_KEY = 'gj_customer_session_v1';
const PENDING_PROFILE_STORAGE_KEY = 'gj_pending_customer_profile_v1';
const TRUSTED_MFA_DEVICE_KEY = 'gj_mfa_device_token_v1';

export const SESSION_MAX_AGE_DAYS = 30;
export const TRUSTED_MFA_DAYS = 30;
const SESSION_MAX_AGE_MS = SESSION_MAX_AGE_DAYS * 24 * 60 * 60 * 1000;

function isSessionExpiredByMaxAge(session: AuthSession): boolean {
  if (!session.session_created_at) return false;
  return Date.now() - session.session_created_at > SESSION_MAX_AGE_MS;
}

export function isSupabaseConfigured(): boolean {
  return Boolean(SUPABASE_URL && SUPABASE_KEY);
}

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const VOUCHER_PATH_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\/[a-z0-9._-]+$/i;
const HEIC_MAJOR_BRANDS = new Set(['heic', 'heix', 'hevc', 'hevx', 'mif1', 'msf1']);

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

function assertValidVoucherPath(path: string): string {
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

interface RequestOptions {
  method?: 'GET' | 'POST' | 'PATCH' | 'DELETE';
  body?: unknown;
  accessToken?: string;
  orderToken?: string;
  prefer?: string;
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
    const outOfStockMatch = msg.match(/product_unavailable:\s*"([^"]{1,80})"\s+se encuentra agotado/i);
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

async function validateImageMagicBytes(file: File): Promise<string> {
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

async function restFetch<T>(path: string, opts: RequestOptions = {}): Promise<T> {
  if (!isSupabaseConfigured()) {
    throw new Error('Supabase no está configurado en las variables de entorno.');
  }

  const headers: Record<string, string> = {
    apikey: SUPABASE_KEY,
    Authorization: `Bearer ${opts.accessToken || SUPABASE_KEY}`,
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
      const errData = (await res.json()) as { message?: string; details?: string; hint?: string };
      rawMessage = errData.message || errData.details;
    } catch {
      // keep default
    }
    throw new Error(sanitizeRestError(rawMessage, res.status));
  }

  if (res.status === 204) {
    return undefined as T;
  }

  const text = await res.text();
  if (!text) return undefined as T;
  return JSON.parse(text) as T;
}

// ============================================================
// AUTENTICACIÓN DEL DUEÑO (/admin)
// ============================================================

export function getStoredSession(): AuthSession | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(SESSION_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as AuthSession;
    if (!parsed?.access_token || !parsed?.user?.email) return null;
    if (isSessionExpiredByMaxAge(parsed)) {
      window.localStorage.removeItem(SESSION_STORAGE_KEY);
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function saveStoredSession(session: AuthSession | null): void {
  if (typeof window === 'undefined') return;
  if (!session) {
    window.localStorage.removeItem(SESSION_STORAGE_KEY);
    return;
  }
  const stamped: AuthSession = {
    ...session,
    session_created_at: session.session_created_at ?? Date.now(),
  };
  window.localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(stamped));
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
  if (lower.includes('password should be at least') || lower.includes('weak password')) {
    return 'La contraseña no cumple el mínimo de seguridad requerido.';
  }
  if (
    lower.includes('same password') ||
    lower.includes('different from the old password')
  ) {
    return 'La nueva contraseña debe ser diferente a tu contraseña actual.';
  }
  if (lower.includes('invalid email') || lower.includes('unable to validate email')) {
    return 'Ingresa un correo electrónico válido.';
  }
  if (
    lower.includes('invalid totp') ||
    lower.includes('invalid mfa') ||
    lower.includes('invalid verification code')
  ) {
    return 'Código incorrecto o expirado. Verifica los 6 dígitos en tu app autenticadora.';
  }
  if (lower.includes('aal2') || lower.includes('mfa')) {
    return 'Se requiere verificación en dos pasos (2FA) activa para completar esta acción.';
  }
  if (lower.includes('jwt expired') || lower.includes('session')) {
    return 'Tu sesión venció. Vuelve a iniciar sesión para continuar.';
  }
  return fallback;
}

function decodeJwtPayload(accessToken: string): Record<string, unknown> | null {
  try {
    const parts = accessToken.split('.');
    if (parts.length < 2) return null;
    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const padded = base64 + '='.repeat((4 - (base64.length % 4)) % 4);
    const json =
      typeof window !== 'undefined' && typeof window.atob === 'function'
        ? window.atob(padded)
        : Buffer.from(padded, 'base64').toString('utf8');
    const payload = JSON.parse(json) as unknown;
    return payload && typeof payload === 'object' ? (payload as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}

function getJwtEmail(accessToken: string): string | null {
  const payload = decodeJwtPayload(accessToken);
  if (typeof payload?.email === 'string' && payload.email.trim()) {
    return payload.email.trim().toLowerCase();
  }
  return null;
}

export function getJwtAal(accessToken: string): 'aal1' | 'aal2' | null {
  const payload = decodeJwtPayload(accessToken);
  if (payload?.aal === 'aal1' || payload?.aal === 'aal2') {
    return payload.aal;
  }
  return null;
}

export async function refreshAuthSession(current: AuthSession): Promise<AuthSession | null> {
  if (!current.refresh_token || isSessionExpiredByMaxAge(current)) {
    saveStoredSession(null);
    return null;
  }
  const res = await fetch(`${SUPABASE_URL}/auth/v1/token?grant_type=refresh_token`, {
    method: 'POST',
    headers: {
      apikey: SUPABASE_KEY,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ refresh_token: current.refresh_token }),
  });

  if (!res.ok) {
    saveStoredSession(null);
    return null;
  }

  const data = (await res.json()) as {
    access_token?: string;
    refresh_token?: string;
    expires_in?: number;
    user?: { id: string; email?: string };
  };

  if (!data.access_token || !data.user?.email) {
    saveStoredSession(null);
    return null;
  }

  const next: AuthSession = {
    access_token: data.access_token,
    refresh_token: data.refresh_token ?? current.refresh_token,
    expires_at: Date.now() + (data.expires_in ?? 3600) * 1000,
    session_created_at: current.session_created_at ?? Date.now(),
    user: { id: data.user.id, email: data.user.email },
  };
  saveStoredSession(next);
  return next;
}

export async function getValidAdminToken(): Promise<string> {
  const session = getStoredSession();
  if (!session) throw new Error('Sesión expirada. Inicia sesión nuevamente.');
  if (Date.now() > session.expires_at - 60_000) {
    const refreshed = await refreshAuthSession(session);
    if (!refreshed) throw new Error('Sesión expirada. Inicia sesión nuevamente.');
    return refreshed.access_token;
  }
  return session.access_token;
}

export async function verifyIsAdmin(accessToken: string): Promise<boolean> {
  const jwtEmail = getJwtEmail(accessToken);
  if (!jwtEmail) return false;
  const rows = await restFetch<Array<{ email?: string }>>('admin_users?select=email', {
    accessToken,
  });
  return (
    Array.isArray(rows) &&
    rows.some((r) => typeof r.email === 'string' && r.email.trim().toLowerCase() === jwtEmail)
  );
}

export async function signOutSession(accessToken?: string): Promise<void> {
  const token = accessToken ?? getStoredSession()?.access_token;
  saveStoredSession(null);
  if (!token || !isSupabaseConfigured()) return;
  await fetch(`${SUPABASE_URL}/auth/v1/logout`, {
    method: 'POST',
    headers: {
      apikey: SUPABASE_KEY,
      Authorization: `Bearer ${token}`,
    },
  }).catch(() => {});
}

// ============================================================
// CATÁLOGO Y CONFIGURACIÓN PÚBLICA
// ============================================================

export async function fetchProducts(): Promise<DbProduct[]> {
  return restFetch<DbProduct[]>('products?select=*&order=sort_order.asc,id.asc');
}

export async function fetchBusinessSettings(): Promise<BusinessSettings | null> {
  const rows = await restFetch<BusinessSettings[]>('business_settings?select=*&id=eq.1');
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

    // Fondo blanco para evitar fondos negros si el usuario subió un PNG transparente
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
    if (compressedBlob.size > 5 * 1024 * 1024) {
      throw new Error('La imagen del comprobante no debe superar los 5 MB.');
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

async function uploadPreparedVoucherToStorage(
  trackingToken: string,
  prepared: PreparedVoucherUpload,
  accessToken?: string
): Promise<string> {
  const safeToken = assertValidUuid(trackingToken, 'trackingToken');
  const fileName = `voucher-${Date.now()}.${prepared.extension}`;
  const safePath = `${safeToken}/${fileName}`;
  const encodedPath = `${encodeURIComponent(safeToken)}/${encodeURIComponent(fileName)}`;

  const headers: Record<string, string> = {
    apikey: SUPABASE_KEY,
    Authorization: `Bearer ${accessToken || SUPABASE_KEY}`,
    'Content-Type': prepared.contentType,
    'x-upsert': 'true',
  };

  if (!accessToken) {
    headers['x-order-token'] = safeToken;
  }

  const res = await fetch(`${SUPABASE_URL}/storage/v1/object/vouchers/${encodedPath}`, {
    method: 'POST',
    headers,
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

export async function adminUploadAgencyReceipt(
  trackingToken: string,
  file: File
): Promise<string> {
  const safeToken = assertValidUuid(trackingToken, 'trackingToken');
  const accessToken = await getValidAdminToken();
  const prepared = await prepareVoucherUpload(file);

  const fileName = `boleta-${Date.now()}.${prepared.extension}`;
  const safePath = `${safeToken}/${fileName}`;
  const encodedPath = `${encodeURIComponent(safeToken)}/${encodeURIComponent(fileName)}`;

  const res = await fetch(`${SUPABASE_URL}/storage/v1/object/vouchers/${encodedPath}`, {
    method: 'POST',
    headers: {
      apikey: SUPABASE_KEY,
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': prepared.contentType,
      'x-upsert': 'true',
    },
    body: prepared.blob,
  });

  if (!res.ok) {
    throw new Error(
      res.status === 413
        ? 'La foto de la boleta supera el tamaño máximo de 5 MB.'
        : 'No se pudo subir la foto de la boleta de envío. Intenta con otra imagen JPG o PNG.'
    );
  }

  return safePath;
}

export async function getSignedVoucherUrl(
  voucherPath: string,
  opts: { accessToken?: string; orderToken?: string }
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
    Authorization: `Bearer ${opts.accessToken || SUPABASE_KEY}`,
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

// ============================================================
// SEGUIMIENTO DE PEDIDO (acotado por x-order-token)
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
  const rows = await restFetch<OrderRecord[]>(
    `orders?select=*,order_items(*),order_messages(*)&code=eq.${encodedCode}&order=created_at.asc.nullslast&order_messages.order=created_at.asc`,
    { orderToken: safeToken }
  );

  const order = rows[0] ?? null;
  if (!order) return { order: null, voucherUrl: null, agencyReceiptUrl: null };

  // Ordenar mensajes por fecha ascendente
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
  const voucherPath = await uploadPreparedVoucherToStorage(safeToken, prepared);
  await restFetch(`orders?id=eq.${encodeURIComponent(safeOrderId)}`, {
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
  const rows = await restFetch<OrderMessageRecord[]>('order_messages', {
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
// API PRIVADA DEL DUEÑO (/admin)
// ============================================================

export async function adminFetchOrders(): Promise<OrderRecord[]> {
  const accessToken = await getValidAdminToken();
  const rows = await restFetch<OrderRecord[]>(
    'orders?select=*,order_items(*),order_messages(*)&order=created_at.desc',
    { accessToken }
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
  const accessToken = await getValidAdminToken();
  const rows = await restFetch<OrderRecord[]>(`orders?id=eq.${encodeURIComponent(safeOrderId)}`, {
    method: 'PATCH',
    accessToken,
    prefer: 'return=representation',
    body: patch,
  });
  return rows[0];
}

export async function adminApproveOrderPayment(
  orderId: string
): Promise<AdminApprovePaymentResult> {
  const safeOrderId = assertValidUuid(orderId, 'orderId');
  const accessToken = await getValidAdminToken();
  return restFetch<AdminApprovePaymentResult>('rpc/admin_approve_order_payment', {
    method: 'POST',
    accessToken,
    body: { p_order_id: safeOrderId },
  });
}

export async function adminSendMessage(
  orderId: string,
  body: string
): Promise<OrderMessageRecord> {
  const safeOrderId = assertValidUuid(orderId, 'orderId');
  const accessToken = await getValidAdminToken();
  const rows = await restFetch<OrderMessageRecord[]>('order_messages', {
    method: 'POST',
    accessToken,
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
  const accessToken = await getValidAdminToken();
  await restFetch(
    `order_messages?order_id=eq.${encodeURIComponent(safeOrderId)}&read_by_admin=eq.false`,
    {
      method: 'PATCH',
      accessToken,
      body: { read_by_admin: true },
    }
  );
  await adminUpdateOrder(safeOrderId, { unread_admin: false }).catch(() => {});
}

export async function adminGetSignedVoucherUrl(voucherPath: string): Promise<string | null> {
  const accessToken = await getValidAdminToken();
  return getSignedVoucherUrl(voucherPath, { accessToken });
}

export async function adminUpdateProduct(
  productId: string,
  patch: Partial<Pick<DbProduct, 'precio_referencial' | 'disponibilidad' | 'stock_cantidad'>>
): Promise<DbProduct> {
  const safeProductId = productId.trim();
  if (!safeProductId) {
    throw new Error('Identificador de producto no válido.');
  }
  const accessToken = await getValidAdminToken();
  const rows = await restFetch<DbProduct[]>(
    `products?id=eq.${encodeURIComponent(safeProductId)}`,
    {
      method: 'PATCH',
      accessToken,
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
  const accessToken = await getValidAdminToken();
  const rows = await restFetch<BusinessSettings[]>('business_settings?id=eq.1', {
    method: 'PATCH',
    accessToken,
    prefer: 'return=representation',
    body: patch,
  });
  return rows[0];
}

export async function adminFetchLedger(): Promise<LedgerEntryRecord[]> {
  const accessToken = await getValidAdminToken();
  return restFetch<LedgerEntryRecord[]>(
    'ledger_entries?select=*&order=entry_date.desc,created_at.desc',
    { accessToken }
  );
}

export async function adminFetchStorageUsage(): Promise<AdminStorageUsage | null> {
  const accessToken = await getValidAdminToken();
  const res = await fetch(`${SUPABASE_URL}/rest/v1/rpc/admin_get_storage_usage`, {
    method: 'POST',
    headers: {
      apikey: SUPABASE_KEY,
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({}),
    cache: 'no-store',
  });
  if (!res.ok) return null;
  return (await res.json()) as AdminStorageUsage;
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
  const accessToken = await getValidAdminToken();
  const rows = await restFetch<LedgerEntryRecord[]>('ledger_entries', {
    method: 'POST',
    accessToken,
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
  const accessToken = await getValidAdminToken();
  await restFetch(`ledger_entries?id=eq.${encodeURIComponent(safeEntryId)}`, {
    method: 'DELETE',
    accessToken,
  });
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
  const accessToken = await getValidAdminToken();
  await restFetch('customer_notifications', {
    method: 'POST',
    accessToken,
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

// ============================================================
// AUTENTICACIÓN Y PORTAL DE CLIENTES (/cuenta) — SEPARADO DE /admin
// ============================================================

export function getStoredCustomerSession(): AuthSession | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(CUSTOMER_SESSION_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as AuthSession;
    if (!parsed?.access_token || !parsed?.user?.email) return null;
    if (isSessionExpiredByMaxAge(parsed)) {
      window.localStorage.removeItem(CUSTOMER_SESSION_STORAGE_KEY);
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function saveStoredCustomerSession(session: AuthSession | null): void {
  if (typeof window === 'undefined') return;
  if (!session) {
    window.localStorage.removeItem(CUSTOMER_SESSION_STORAGE_KEY);
    return;
  }
  const stamped: AuthSession = {
    ...session,
    session_created_at: session.session_created_at ?? Date.now(),
  };
  window.localStorage.setItem(CUSTOMER_SESSION_STORAGE_KEY, JSON.stringify(stamped));
}

export async function customerRefreshSession(
  current: AuthSession
): Promise<AuthSession | null> {
  if (!current.refresh_token || isSessionExpiredByMaxAge(current)) {
    saveStoredCustomerSession(null);
    return null;
  }
  const res = await fetch(`${SUPABASE_URL}/auth/v1/token?grant_type=refresh_token`, {
    method: 'POST',
    headers: {
      apikey: SUPABASE_KEY,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ refresh_token: current.refresh_token }),
  });

  if (!res.ok) {
    saveStoredCustomerSession(null);
    return null;
  }

  const data = (await res.json()) as {
    access_token?: string;
    refresh_token?: string;
    expires_in?: number;
    user?: { id: string; email?: string };
  };

  if (!data.access_token || !data.user?.email) {
    saveStoredCustomerSession(null);
    return null;
  }

  const next: AuthSession = {
    access_token: data.access_token,
    refresh_token: data.refresh_token ?? current.refresh_token,
    expires_at: Date.now() + (data.expires_in ?? 3600) * 1000,
    session_created_at: current.session_created_at ?? Date.now(),
    user: { id: data.user.id, email: data.user.email },
  };
  saveStoredCustomerSession(next);
  return next;
}

export async function getValidCustomerSession(): Promise<AuthSession> {
  const session = getStoredCustomerSession();
  if (!session) throw new Error('Inicia sesión con tu cuenta de cliente para continuar.');
  if (Date.now() > session.expires_at - 60_000) {
    const refreshed = await customerRefreshSession(session);
    if (!refreshed) throw new Error('Tu sesión venció. Vuelve a iniciar sesión.');
    return refreshed;
  }
  return session;
}

export async function customerSignUp(input: {
  email: string;
  password: string;
  fullName: string;
  phone: string;
  preferredDelivery?: DeliveryMethod;
  address?: string;
}): Promise<{ session: AuthSession | null; needsEmailConfirmation: boolean }> {
  const normalizedEmail = input.email.trim().toLowerCase();
  const res = await fetch(`${SUPABASE_URL}/auth/v1/signup`, {
    method: 'POST',
    headers: {
      apikey: SUPABASE_KEY,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      email: normalizedEmail,
      password: input.password,
      data: {
        full_name: input.fullName.trim(),
        phone: input.phone.trim(),
      },
    }),
  });

  const data = (await res.json()) as {
    access_token?: string;
    refresh_token?: string;
    expires_in?: number;
    user?: { id: string; email?: string };
    error_description?: string;
    msg?: string;
  };

  if (!res.ok) {
    throw new Error(
      translateAuthError(data.error_description || data.msg, 'No se pudo crear tu cuenta.')
    );
  }

  if (data.access_token && data.user?.email) {
    const session: AuthSession = {
      access_token: data.access_token,
      refresh_token: data.refresh_token ?? '',
      expires_at: Date.now() + (data.expires_in ?? 3600) * 1000,
      user: { id: data.user.id, email: data.user.email },
    };
    saveStoredCustomerSession(session);
    await customerUpsertProfile({
      full_name: input.fullName.trim(),
      phone: input.phone.trim(),
      preferred_delivery: input.preferredDelivery ?? 'ESTABLECIMIENTO',
      address: input.address?.trim() ?? '',
    }).catch(() => {});
    return { session, needsEmailConfirmation: false };
  }

  if (typeof window !== 'undefined') {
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

  return { session: null, needsEmailConfirmation: true };
}

export async function flushPendingCustomerProfile(session: AuthSession): Promise<void> {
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

export async function customerSignOut(accessToken?: string): Promise<void> {
  const token = accessToken ?? getStoredCustomerSession()?.access_token;
  saveStoredCustomerSession(null);
  if (typeof window !== 'undefined') {
    window.localStorage.removeItem('gj_my_orders_v1');
  }
  if (!token || !isSupabaseConfigured()) return;
  await fetch(`${SUPABASE_URL}/auth/v1/logout`, {
    method: 'POST',
    headers: {
      apikey: SUPABASE_KEY,
      Authorization: `Bearer ${token}`,
    },
  }).catch(() => {});
}

export async function customerFetchProfile(): Promise<CustomerProfile | null> {
  const session = await getValidCustomerSession();
  const safeUserId = assertValidUuid(session.user.id, 'userId');
  const rows = await restFetch<CustomerProfile[]>(
    `customer_profiles?select=*&user_id=eq.${encodeURIComponent(safeUserId)}`,
    { accessToken: session.access_token }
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
  const session = await getValidCustomerSession();
  const safeUserId = assertValidUuid(session.user.id, 'userId');
  const payload: Record<string, unknown> = {
    user_id: safeUserId,
    full_name: input.full_name.trim(),
    phone: input.phone.trim(),
    preferred_delivery: input.preferred_delivery,
    address: input.address.trim(),
    updated_at: new Date().toISOString(),
  };
  if (input.nickname !== undefined) {
    payload.nickname = input.nickname.trim();
  }
  const rows = await restFetch<CustomerProfile[]>('customer_profiles?on_conflict=user_id', {
    method: 'POST',
    accessToken: session.access_token,
    prefer: 'resolution=merge-duplicates,return=representation',
    body: payload,
  });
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
  const session = await getValidCustomerSession();

  // 1. Pre-validar y recodificar comprobante ANTES de crear el pedido (cero pedidos huérfanos por imagen inválida)
  const shouldUploadVoucher = Boolean(input.voucherFile && input.paymentMethod !== 'POR_DEFINIR');
  const preparedVoucher = shouldUploadVoucher && input.voucherFile
    ? await prepareVoucherUpload(input.voucherFile)
    : null;

  const effectivePayNow = Boolean(input.payNow ?? input.paymentMethod !== 'POR_DEFINIR');

  // 2. Creación transaccional atómica en PostgreSQL (orders + order_items + order_messages + customer_notifications)
  const rpcResult = await restFetch<CreateCustomerOrderRpcRow>('rpc/create_customer_order', {
    method: 'POST',
    accessToken: session.access_token,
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
  });

  if (!rpcResult?.order_id || !rpcResult?.code || !rpcResult?.tracking_token) {
    throw new Error('No se pudo crear el pedido.');
  }

  const safeOrderId = assertValidUuid(rpcResult.order_id, 'orderId');
  const safeTrackingToken = assertValidUuid(rpcResult.tracking_token, 'trackingToken');

  // 3. Subir comprobante pre-validado a Storage + PATCH orders (recuperable si falla la red sin duplicar pedido)
  let voucherUploaded = true;
  let voucherError: string | undefined;

  if (preparedVoucher) {
    try {
      const voucherPath = await uploadPreparedVoucherToStorage(
        safeTrackingToken,
        preparedVoucher,
        session.access_token
      );
      await restFetch(`orders?id=eq.${encodeURIComponent(safeOrderId)}`, {
        method: 'PATCH',
        accessToken: session.access_token,
        body: {
          voucher_path: voucherPath,
          payment_status: 'pending',
          payment_method: input.paymentMethod === 'POR_DEFINIR' ? 'YAPE' : input.paymentMethod,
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
  const session = await getValidCustomerSession();
  const safeUserId = assertValidUuid(session.user.id, 'userId');
  return restFetch<OrderRecord[]>(
    `orders?select=*,order_items(*),order_messages(*)&customer_user_id=eq.${encodeURIComponent(
      safeUserId
    )}&order=created_at.desc`,
    { accessToken: session.access_token }
  );
}

export async function customerSendMessage(
  orderId: string,
  body: string
): Promise<OrderMessageRecord> {
  const safeOrderId = assertValidUuid(orderId, 'orderId');
  const session = await getValidCustomerSession();
  const rows = await restFetch<OrderMessageRecord[]>('order_messages', {
    method: 'POST',
    accessToken: session.access_token,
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
  const session = await getValidCustomerSession();
  const safeUserId = assertValidUuid(session.user.id, 'userId');
  return restFetch<CustomerNotificationRecord[]>(
    `customer_notifications?select=*&user_id=eq.${encodeURIComponent(
      safeUserId
    )}&order=created_at.desc&limit=50`,
    { accessToken: session.access_token }
  );
}

export async function customerMarkNotificationRead(id: string): Promise<void> {
  const safeId = assertValidUuid(id, 'notificationId');
  const session = await getValidCustomerSession();
  await restFetch(`customer_notifications?id=eq.${encodeURIComponent(safeId)}`, {
    method: 'PATCH',
    accessToken: session.access_token,
    body: { is_read: true },
  });
}

export async function customerMarkAllNotificationsRead(): Promise<void> {
  const session = await getValidCustomerSession();
  const safeUserId = assertValidUuid(session.user.id, 'userId');
  await restFetch(
    `customer_notifications?user_id=eq.${encodeURIComponent(safeUserId)}&is_read=eq.false`,
    {
      method: 'PATCH',
      accessToken: session.access_token,
      body: { is_read: true },
    }
  );
}

// ============================================================
// SEGURIDAD DE CUENTA: CONTRASEÑA, CORREO Y 2FA (TOTP) REAL
// ============================================================

export async function authListMfaFactors(accessToken: string): Promise<MfaFactor[]> {
  const res = await fetch(`${SUPABASE_URL}/auth/v1/user`, {
    headers: {
      apikey: SUPABASE_KEY,
      Authorization: `Bearer ${accessToken}`,
    },
    cache: 'no-store',
  });
  if (!res.ok) {
    throw new Error(
      'No pudimos verificar el estado de seguridad 2FA de tu cuenta. Intenta nuevamente.'
    );
  }
  const data = (await res.json()) as { factors?: MfaFactor[] };
  return Array.isArray(data.factors) ? data.factors : [];
}

export async function authEnrollTotp(
  accessToken: string,
  friendlyName = 'Granja Jara'
): Promise<MfaEnrollResult> {
  const res = await fetch(`${SUPABASE_URL}/auth/v1/factors`, {
    method: 'POST',
    headers: {
      apikey: SUPABASE_KEY,
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      factor_type: 'totp',
      friendly_name: friendlyName,
      issuer: 'Granja Jara',
    }),
  });
  const data = (await res.json().catch(() => ({}))) as {
    id?: string;
    totp?: { qr_code?: string; secret?: string; uri?: string };
    msg?: string;
    message?: string;
    error_description?: string;
  };
  if (!res.ok || !data.id || !data.totp?.qr_code || !data.totp?.secret) {
    throw new Error(
      translateAuthError(
        data.error_description || data.msg || data.message,
        'No se pudo iniciar la configuración de doble autenticación.'
      )
    );
  }
  return {
    id: data.id,
    qr_code: data.totp.qr_code,
    secret: data.totp.secret,
    uri: data.totp.uri ?? '',
  };
}

export async function authVerifyTotp(
  accessToken: string,
  factorId: string,
  code: string
): Promise<AuthSession> {
  const safeFactorId = assertValidUuid(factorId, 'factorId');
  const encodedFactorId = encodeURIComponent(safeFactorId);
  const cleanCode = code.replace(/\s+/g, '');
  const chRes = await fetch(`${SUPABASE_URL}/auth/v1/factors/${encodedFactorId}/challenge`, {
    method: 'POST',
    headers: {
      apikey: SUPABASE_KEY,
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({}),
  });
  const chData = (await chRes.json().catch(() => ({}))) as {
    id?: string;
    msg?: string;
    message?: string;
    error_description?: string;
  };
  if (!chRes.ok || !chData.id) {
    throw new Error(
      translateAuthError(
        chData.error_description || chData.msg || chData.message,
        'No se pudo iniciar la verificación 2FA.'
      )
    );
  }

  const verRes = await fetch(`${SUPABASE_URL}/auth/v1/factors/${encodedFactorId}/verify`, {
    method: 'POST',
    headers: {
      apikey: SUPABASE_KEY,
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      challenge_id: chData.id,
      code: cleanCode,
    }),
  });
  const verData = (await verRes.json().catch(() => ({}))) as {
    access_token?: string;
    refresh_token?: string;
    expires_in?: number;
    user?: { id: string; email?: string };
    msg?: string;
    message?: string;
    error_description?: string;
  };

  if (!verRes.ok || !verData.access_token || !verData.user?.email) {
    throw new Error(
      translateAuthError(
        verData.error_description || verData.msg || verData.message,
        'Código incorrecto o expirado. Verifica los 6 dígitos en tu app autenticadora.'
      )
    );
  }

  return {
    access_token: verData.access_token,
    refresh_token: verData.refresh_token ?? '',
    expires_at: Date.now() + (verData.expires_in ?? 3600) * 1000,
    user: { id: verData.user.id, email: verData.user.email },
  };
}

export async function authUnenrollFactor(accessToken: string, factorId: string): Promise<void> {
  const safeFactorId = assertValidUuid(factorId, 'factorId');
  const res = await fetch(
    `${SUPABASE_URL}/auth/v1/factors/${encodeURIComponent(safeFactorId)}`,
    {
      method: 'DELETE',
      headers: {
        apikey: SUPABASE_KEY,
        Authorization: `Bearer ${accessToken}`,
      },
    }
  );
  if (!res.ok) {
    const data = (await res.json().catch(() => ({}))) as {
      msg?: string;
      message?: string;
      error_description?: string;
    };
    throw new Error(
      translateAuthError(
        data.error_description || data.msg || data.message,
        'No se pudo desactivar la doble autenticación. Vuelve a iniciar sesión e intenta.'
      )
    );
  }
}

export async function authUpdatePassword(
  accessToken: string,
  currentEmail: string,
  currentPassword: string,
  newPassword: string
): Promise<void> {
  // Confirmar primero la contraseña actual
  const checkRes = await fetch(`${SUPABASE_URL}/auth/v1/token?grant_type=password`, {
    method: 'POST',
    headers: {
      apikey: SUPABASE_KEY,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      email: currentEmail.trim().toLowerCase(),
      password: currentPassword,
    }),
  });
  if (!checkRes.ok) {
    throw new Error('La contraseña actual es incorrecta.');
  }

  const res = await fetch(`${SUPABASE_URL}/auth/v1/user`, {
    method: 'PUT',
    headers: {
      apikey: SUPABASE_KEY,
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ password: newPassword }),
  });

  if (!res.ok) {
    const data = (await res.json().catch(() => ({}))) as { msg?: string; message?: string };
    throw new Error(
      translateAuthError(data.msg || data.message, 'No se pudo actualizar la contraseña.')
    );
  }
}

export async function authUpdateEmail(accessToken: string, newEmail: string): Promise<void> {
  const res = await fetch(`${SUPABASE_URL}/auth/v1/user`, {
    method: 'PUT',
    headers: {
      apikey: SUPABASE_KEY,
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ email: newEmail.trim().toLowerCase() }),
  });
  if (!res.ok) {
    const data = (await res.json().catch(() => ({}))) as { msg?: string; message?: string };
    throw new Error(
      translateAuthError(data.msg || data.message, 'No se pudo solicitar el cambio de correo.')
    );
  }
}

export async function authSignInRaw(email: string, password: string): Promise<AuthSession> {
  const res = await fetch(`${SUPABASE_URL}/auth/v1/token?grant_type=password`, {
    method: 'POST',
    headers: {
      apikey: SUPABASE_KEY,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ email: email.trim().toLowerCase(), password }),
  });

  const data = (await res.json()) as {
    access_token?: string;
    refresh_token?: string;
    expires_in?: number;
    user?: { id: string; email?: string };
    error_description?: string;
    msg?: string;
  };

  if (!res.ok || !data.access_token || !data.user?.email) {
    throw new Error(
      translateAuthError(data.error_description || data.msg, 'Correo o contraseña incorrectos.')
    );
  }

  return {
    access_token: data.access_token,
    refresh_token: data.refresh_token ?? '',
    expires_at: Date.now() + (data.expires_in ?? 3600) * 1000,
    session_created_at: Date.now(),
    user: { id: data.user.id, email: data.user.email },
  };
}

// ============================================================
// DISPOSITIVOS CONFIABLES PARA 2FA (30 DÍAS · SHA-256 + RLS)
// ============================================================

function toHex(bytes: Uint8Array): string {
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

async function sha256Hex(value: string): Promise<string | null> {
  if (typeof window === 'undefined' || !window.crypto?.subtle) return null;
  const encoded = new TextEncoder().encode(value);
  const digest = await window.crypto.subtle.digest('SHA-256', encoded);
  return toHex(new Uint8Array(digest));
}

function getOrCreateLocalMfaDeviceToken(): string | null {
  if (typeof window === 'undefined' || !window.crypto?.getRandomValues) return null;
  const existing = window.localStorage.getItem(TRUSTED_MFA_DEVICE_KEY);
  if (existing && existing.length >= 32) return existing;
  const bytes = new Uint8Array(32);
  window.crypto.getRandomValues(bytes);
  const token = toHex(bytes);
  window.localStorage.setItem(TRUSTED_MFA_DEVICE_KEY, token);
  return token;
}

function detectDeviceLabel(): string {
  if (typeof navigator === 'undefined') return 'Navegador web';
  const ua = navigator.userAgent;
  if (/Android/i.test(ua)) return 'Celular Android';
  if (/iPhone|iPad|iPod/i.test(ua)) return 'iPhone / iPad';
  if (/Windows/i.test(ua)) return 'PC Windows';
  if (/Macintosh|Mac OS/i.test(ua)) return 'Mac';
  if (/Linux/i.test(ua)) return 'PC Linux';
  return 'Navegador web';
}

export async function trustCurrentDeviceForMfa(
  accessToken: string,
  userId: string,
  days = TRUSTED_MFA_DAYS
): Promise<void> {
  const safeUserId = assertValidUuid(userId, 'userId');
  const rawToken = getOrCreateLocalMfaDeviceToken();
  if (!rawToken) return;
  const tokenHash = await sha256Hex(rawToken);
  if (!tokenHash) return;

  const clampedDays = Math.min(Math.max(1, days), 30);
  const expiresAt = new Date(Date.now() + clampedDays * 24 * 60 * 60 * 1000).toISOString();

  await restFetch('trusted_mfa_devices?on_conflict=user_id,token_hash', {
    method: 'POST',
    accessToken,
    prefer: 'resolution=merge-duplicates,return=minimal',
    body: {
      user_id: safeUserId,
      token_hash: tokenHash,
      device_label: detectDeviceLabel(),
      expires_at: expiresAt,
      last_used_at: new Date().toISOString(),
    },
  });
}

export async function isCurrentDeviceTrustedForMfa(
  accessToken: string,
  userId: string
): Promise<boolean> {
  if (typeof window === 'undefined') return false;
  if (!isValidUuid(userId)) return false;
  const safeUserId = userId.trim();
  const rawToken = window.localStorage.getItem(TRUSTED_MFA_DEVICE_KEY);
  if (!rawToken) return false;
  const tokenHash = await sha256Hex(rawToken);
  if (!tokenHash) return false;

  const nowIso = new Date().toISOString();
  const rows = await restFetch<Array<{ id: string }>>(
    `trusted_mfa_devices?select=id&user_id=eq.${encodeURIComponent(
      safeUserId
    )}&token_hash=eq.${encodeURIComponent(tokenHash)}&expires_at=gt.${encodeURIComponent(
      nowIso
    )}&limit=1`,
    { accessToken }
  ).catch(() => []);

  if (!Array.isArray(rows) || rows.length === 0 || !isValidUuid(rows[0].id)) {
    return false;
  }

  void restFetch(`trusted_mfa_devices?id=eq.${encodeURIComponent(rows[0].id.trim())}`, {
    method: 'PATCH',
    accessToken,
    prefer: 'return=minimal',
    body: { last_used_at: nowIso },
  }).catch(() => {});

  return true;
}

export async function listTrustedMfaDevices(accessToken: string): Promise<TrustedMfaDevice[]> {
  const nowIso = new Date().toISOString();
  const rows = await restFetch<TrustedMfaDevice[]>(
    `trusted_mfa_devices?select=id,device_label,created_at,expires_at,last_used_at&expires_at=gt.${encodeURIComponent(
      nowIso
    )}&order=last_used_at.desc`,
    { accessToken }
  ).catch(() => []);
  return Array.isArray(rows) ? rows : [];
}

export async function revokeAllTrustedMfaDevices(
  accessToken: string,
  userId: string
): Promise<void> {
  const safeUserId = assertValidUuid(userId, 'userId');
  await restFetch(`trusted_mfa_devices?user_id=eq.${encodeURIComponent(safeUserId)}`, {
    method: 'DELETE',
    accessToken,
    prefer: 'return=minimal',
  });
  if (typeof window !== 'undefined') {
    window.localStorage.removeItem(TRUSTED_MFA_DEVICE_KEY);
  }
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

  const stored = getStoredCustomerSession();
  const validToken =
    stored && Date.now() < stored.expires_at - 60_000 ? stored.access_token : undefined;

  await restFetch('site_feedback', {
    method: 'POST',
    accessToken: validToken,
    prefer: 'return=minimal',
    body: {
      kind: input.kind,
      message: cleanMessage,
      page_path: pagePath,
      user_agent: userAgent,
      contact_info: contactInfo,
      user_id: validToken && stored ? stored.user.id : null,
      status: 'nuevo',
    },
  });
}

export async function adminFetchSiteFeedback(): Promise<SiteFeedbackRecord[]> {
  const accessToken = await getValidAdminToken();
  const rows = await restFetch<SiteFeedbackRecord[]>(
    'site_feedback?select=*&order=status.asc,created_at.desc&limit=50',
    { accessToken }
  );
  return Array.isArray(rows) ? rows : [];
}

export async function adminUpdateSiteFeedbackStatus(
  id: string,
  status: SiteFeedbackStatus
): Promise<void> {
  const safeId = assertValidUuid(id, 'feedbackId');
  const accessToken = await getValidAdminToken();
  await restFetch(`site_feedback?id=eq.${encodeURIComponent(safeId)}`, {
    method: 'PATCH',
    accessToken,
    prefer: 'return=minimal',
    body: { status },
  });
}

export async function adminDeleteSiteFeedback(id: string): Promise<void> {
  const safeId = assertValidUuid(id, 'feedbackId');
  const accessToken = await getValidAdminToken();
  await restFetch(`site_feedback?id=eq.${encodeURIComponent(safeId)}`, {
    method: 'DELETE',
    accessToken,
    prefer: 'return=minimal',
  });
}

export async function adminUpdateOrderItemPrice(
  itemId: string,
  unitPrice: number
): Promise<void> {
  const safeItemId = assertValidUuid(itemId, 'itemId');
  const accessToken = await getValidAdminToken();
  await restFetch(`order_items?id=eq.${encodeURIComponent(safeItemId)}`, {
    method: 'PATCH',
    accessToken,
    prefer: 'return=minimal',
    body: { unit_price: unitPrice },
  });
}

// ============================================================
// MENSAJERÍA DIRECTA / CONSULTAS PREVIAS (support_messages)
// ============================================================

export async function customerFetchSupportMessages(): Promise<SupportMessageRecord[]> {
  const session = await getValidCustomerSession();
  const safeUserId = assertValidUuid(session.user.id, 'userId');
  const rows = await restFetch<SupportMessageRecord[]>(
    `support_messages?select=*&customer_user_id=eq.${encodeURIComponent(
      safeUserId
    )}&order=created_at.asc`,
    { accessToken: session.access_token }
  );
  return Array.isArray(rows) ? rows : [];
}

export async function customerSendSupportMessage(input: {
  body: string;
  customerName?: string;
}): Promise<SupportMessageRecord> {
  const session = await getValidCustomerSession();
  const safeUserId = assertValidUuid(session.user.id, 'userId');
  const cleanBody = input.body.trim().slice(0, 1500);
  if (!cleanBody) throw new Error('Escribe un mensaje antes de enviar.');
  const rows = await restFetch<SupportMessageRecord[]>('support_messages', {
    method: 'POST',
    accessToken: session.access_token,
    prefer: 'return=representation',
    body: {
      customer_user_id: safeUserId,
      customer_name: (input.customerName ?? '').trim().slice(0, 120),
      customer_email: session.user.email,
      sender: 'client',
      body: cleanBody,
      read_by_admin: false,
      read_by_client: true,
    },
  });
  return rows[0];
}

export async function customerMarkSupportMessagesRead(): Promise<void> {
  const session = await getValidCustomerSession();
  const safeUserId = assertValidUuid(session.user.id, 'userId');
  await restFetch(
    `support_messages?customer_user_id=eq.${encodeURIComponent(
      safeUserId
    )}&sender=eq.admin&read_by_client=eq.false`,
    {
      method: 'PATCH',
      accessToken: session.access_token,
      prefer: 'return=minimal',
      body: { read_by_client: true },
    }
  );
}

export async function adminFetchSupportMessages(): Promise<SupportMessageRecord[]> {
  const accessToken = await getValidAdminToken();
  const rows = await restFetch<SupportMessageRecord[]>(
    'support_messages?select=*&order=created_at.desc,id.desc&limit=500',
    { accessToken }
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
  const accessToken = await getValidAdminToken();
  const cleanBody = input.body.trim().slice(0, 1500);
  if (!cleanBody) throw new Error('Escribe una respuesta antes de enviar.');
  const rows = await restFetch<SupportMessageRecord[]>('support_messages', {
    method: 'POST',
    accessToken,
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
  });
  return rows[0];
}

export async function adminMarkSupportRead(customerUserId: string): Promise<void> {
  const safeCustomerUserId = assertValidUuid(customerUserId, 'customerUserId');
  const accessToken = await getValidAdminToken();
  await restFetch(
    `support_messages?customer_user_id=eq.${encodeURIComponent(
      safeCustomerUserId
    )}&sender=eq.client&read_by_admin=eq.false`,
    {
      method: 'PATCH',
      accessToken,
      prefer: 'return=minimal',
      body: { read_by_admin: true },
    }
  );
}
