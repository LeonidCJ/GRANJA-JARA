import { NextResponse } from 'next/server';
import type { AuthScope } from '@/lib/server/auth-cookies';

export type AllowedProxyMethod = 'GET' | 'POST' | 'PATCH' | 'DELETE';

export const MAX_BFF_UPLOAD_BYTES = 4 * 1024 * 1024;
export const MAX_SIGN_JSON_BYTES = 4 * 1024;
export const MAX_PROXY_JSON_BYTES = 256 * 1024;

export const UPLOAD_TOO_LARGE_ERROR_ES =
  'La imagen supera el límite de 4 MB permitido. Toma una captura más ligera o recórtala e intenta nuevamente.';

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const VOUCHER_PATH_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\/[a-z0-9._-]+$/i;
const SAFE_SEGMENT_REGEX = /^[a-z0-9_]+$/;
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

const ALLOWED_PREFER_DIRECTIVES = new Set([
  'return=representation',
  'return=minimal',
  'resolution=merge-duplicates',
  'count=exact',
]);

export const ADMIN_REST_ALLOWLIST: Readonly<Record<string, readonly AllowedProxyMethod[]>> = {
  orders: ['GET', 'PATCH'],
  order_items: ['GET', 'PATCH'],
  order_messages: ['GET', 'POST', 'PATCH'],
  products: ['GET', 'PATCH'],
  business_settings: ['GET', 'PATCH'],
  ledger_entries: ['GET', 'POST', 'DELETE'],
  customer_notifications: ['POST'],
  site_feedback: ['GET', 'PATCH', 'DELETE'],
  support_messages: ['GET', 'POST', 'PATCH'],
  admin_users: ['GET'],
  'rpc/admin_approve_order_payment': ['POST'],
  'rpc/admin_get_storage_usage': ['POST'],
};

export const CUSTOMER_REST_ALLOWLIST: Readonly<Record<string, readonly AllowedProxyMethod[]>> = {
  orders: ['GET', 'PATCH'],
  order_items: ['GET'],
  order_messages: ['GET', 'POST', 'PATCH'],
  customer_profiles: ['GET', 'POST', 'PATCH'],
  customer_notifications: ['GET', 'PATCH'],
  support_messages: ['GET', 'POST', 'PATCH'],
  site_feedback: ['POST'],
  trusted_mfa_devices: ['GET', 'DELETE'],
  'rpc/create_customer_order': ['POST'],
};

export function jsonNoStore(body: unknown, init?: ResponseInit): NextResponse {
  const headers = new Headers(init?.headers);
  headers.set('Cache-Control', 'private, no-store');
  return NextResponse.json(body, {
    ...init,
    headers,
  });
}

export function verifyCsrfOrigin(
  request: Request
): { ok: true } | { ok: false; reason: string } {
  const secFetchSite = request.headers.get('sec-fetch-site')?.trim().toLowerCase();
  if (secFetchSite === 'cross-site') {
    return { ok: false, reason: 'cross_site_fetch' };
  }

  const expectedOrigins = new Set<string>();
  let reqProtocol = 'http:';
  try {
    const parsedReqUrl = new URL(request.url);
    expectedOrigins.add(parsedReqUrl.origin.toLowerCase());
    reqProtocol = parsedReqUrl.protocol;
  } catch {
    // ignore malformed URL
  }

  const forwardedHost = request.headers
    .get('x-forwarded-host')
    ?.split(',')[0]
    ?.trim();
  const host = forwardedHost || request.headers.get('host')?.trim();
  const forwardedProto = request.headers
    .get('x-forwarded-proto')
    ?.split(',')[0]
    ?.trim()
    .toLowerCase();
  const proto = forwardedProto
    ? `${forwardedProto.replace(/:$/, '')}:`
    : reqProtocol;

  if (host) {
    expectedOrigins.add(`${proto}//${host}`.toLowerCase());
  }

  const originHeader = request.headers.get('origin')?.trim();
  if (originHeader) {
    if (originHeader.toLowerCase() === 'null') {
      return { ok: false, reason: 'null_origin' };
    }
    try {
      const parsedOrigin = new URL(originHeader).origin.toLowerCase();
      if (!expectedOrigins.has(parsedOrigin)) {
        return { ok: false, reason: 'origin_mismatch' };
      }
      return { ok: true };
    } catch {
      return { ok: false, reason: 'invalid_origin' };
    }
  }

  const refererHeader = request.headers.get('referer')?.trim();
  if (refererHeader) {
    try {
      const parsedReferer = new URL(refererHeader).origin.toLowerCase();
      if (!expectedOrigins.has(parsedReferer)) {
        return { ok: false, reason: 'referer_mismatch' };
      }
      return { ok: true };
    } catch {
      return { ok: false, reason: 'invalid_referer' };
    }
  }

  return { ok: false, reason: 'missing_origin' };
}

export type ProxyTargetValidationResult =
  | {
      ok: true;
      scope: AuthScope;
      resourcePath: string;
      method: AllowedProxyMethod;
      allowAnonFallback: boolean;
    }
  | {
      ok: false;
      status: 403;
      error: string;
    };

export function validateSupabaseProxyTarget(
  scope: string,
  segments: string[] | undefined,
  method: string
): ProxyTargetValidationResult {
  if (scope !== 'admin' && scope !== 'customer') {
    return { ok: false, status: 403, error: 'Ámbito de acceso no permitido.' };
  }

  const upperMethod = method.toUpperCase();
  if (
    upperMethod !== 'GET' &&
    upperMethod !== 'POST' &&
    upperMethod !== 'PATCH' &&
    upperMethod !== 'DELETE'
  ) {
    return { ok: false, status: 403, error: 'Método HTTP no permitido.' };
  }

  if (!Array.isArray(segments) || segments.length < 1 || segments.length > 2) {
    return { ok: false, status: 403, error: 'Recurso no permitido.' };
  }

  const normalizedSegments: string[] = [];
  for (const rawSeg of segments) {
    if (
      typeof rawSeg !== 'string' ||
      !rawSeg ||
      rawSeg.includes('..') ||
      rawSeg.includes('\\') ||
      rawSeg.includes('/') ||
      /[\x00-\x1f\x7f]/.test(rawSeg)
    ) {
      return { ok: false, status: 403, error: 'Ruta de recurso no válida.' };
    }

    let decoded: string;
    try {
      decoded = decodeURIComponent(rawSeg);
    } catch {
      return { ok: false, status: 403, error: 'Ruta de recurso no válida.' };
    }

    if (
      decoded !== rawSeg ||
      decoded.includes('..') ||
      decoded.includes('\\') ||
      decoded.includes('/') ||
      /[\x00-\x1f\x7f]/.test(decoded) ||
      !SAFE_SEGMENT_REGEX.test(decoded)
    ) {
      return { ok: false, status: 403, error: 'Ruta de recurso no válida.' };
    }

    normalizedSegments.push(decoded);
  }

  const resourcePath = normalizedSegments.join('/');
  const allowlist = scope === 'admin' ? ADMIN_REST_ALLOWLIST : CUSTOMER_REST_ALLOWLIST;
  if (!Object.prototype.hasOwnProperty.call(allowlist, resourcePath)) {
    return { ok: false, status: 403, error: 'Recurso fuera de la lista permitida.' };
  }

  const allowedMethods = allowlist[resourcePath];
  if (!allowedMethods.includes(upperMethod)) {
    return { ok: false, status: 403, error: 'Operación no permitida para este recurso.' };
  }

  return {
    ok: true,
    scope,
    resourcePath,
    method: upperMethod,
    allowAnonFallback:
      scope === 'customer' && resourcePath === 'site_feedback' && upperMethod === 'POST',
  };
}

export function sanitizePreferHeader(raw: string | null): string | null {
  if (!raw) return null;
  const valid = raw
    .split(',')
    .map((part) => part.trim())
    .filter((part) => ALLOWED_PREFER_DIRECTIVES.has(part));
  return valid.length > 0 ? valid.join(',') : null;
}

export function isUploadTooLarge(byteLength: number): boolean {
  return !Number.isFinite(byteLength) || byteLength >= MAX_BFF_UPLOAD_BYTES;
}

export function validateServerImageMagicBytes(
  bytes: Uint8Array
): { ok: true; mime: string; extension: string } | { ok: false; error: string } {
  if (bytes.byteLength <= 0) {
    return {
      ok: false,
      error: 'El archivo seleccionado está vacío o no es una imagen válida.',
    };
  }
  if (bytes.byteLength < 4) {
    return {
      ok: false,
      error: 'El archivo seleccionado no es una imagen válida.',
    };
  }

  // JPEG: FF D8 FF
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return { ok: true, mime: 'image/jpeg', extension: 'jpg' };
  }

  // PNG: exact 8-byte signature
  if (
    bytes.byteLength >= 8 &&
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47 &&
    bytes[4] === 0x0d &&
    bytes[5] === 0x0a &&
    bytes[6] === 0x1a &&
    bytes[7] === 0x0a
  ) {
    return { ok: true, mime: 'image/png', extension: 'png' };
  }

  // WebP: RIFF....WEBP
  if (
    bytes.byteLength >= 12 &&
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46 &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50
  ) {
    return { ok: true, mime: 'image/webp', extension: 'webp' };
  }

  // HEIC/HEIF: ....ftyp + exact HEIC/HEIF major brand (rejects MP4/MOV/M4A/3GP)
  if (
    bytes.byteLength >= 12 &&
    bytes[4] === 0x66 &&
    bytes[5] === 0x74 &&
    bytes[6] === 0x79 &&
    bytes[7] === 0x70
  ) {
    const majorBrand = String.fromCharCode(
      bytes[8],
      bytes[9],
      bytes[10],
      bytes[11]
    );
    if (HEIC_MAJOR_BRANDS.has(majorBrand)) {
      return { ok: true, mime: 'image/heic', extension: 'heic' };
    }
  }

  return {
    ok: false,
    error: 'Solo se permiten imágenes reales en formato JPG, PNG, WebP o HEIC.',
  };
}

export function isValidUuidServer(value: unknown): value is string {
  return typeof value === 'string' && UUID_REGEX.test(value.trim());
}

export function isValidVoucherPathServer(value: unknown): value is string {
  if (typeof value !== 'string') return false;
  const trimmed = value.trim();
  if (
    !trimmed ||
    trimmed.includes('..') ||
    trimmed.includes('//') ||
    trimmed.includes('\\')
  ) {
    return false;
  }
  return VOUCHER_PATH_REGEX.test(trimmed);
}

export async function readJsonBodyWithLimit<T>(
  request: Request,
  maxBytes: number
): Promise<{ ok: true; data: T } | { ok: false; status: number; error: string }> {
  const contentLengthHeader = request.headers.get('content-length');
  if (contentLengthHeader) {
    const parsedLength = Number(contentLengthHeader);
    if (Number.isFinite(parsedLength) && parsedLength > maxBytes) {
      return {
        ok: false,
        status: 413,
        error: 'La solicitud excede el tamaño máximo permitido.',
      };
    }
  }

  let text: string;
  try {
    text = await request.text();
  } catch {
    return { ok: false, status: 400, error: 'Cuerpo de solicitud no válido.' };
  }

  if (Buffer.byteLength(text, 'utf8') > maxBytes) {
    return {
      ok: false,
      status: 413,
      error: 'La solicitud excede el tamaño máximo permitido.',
    };
  }

  if (!text.trim()) {
    return { ok: true, data: {} as T };
  }

  try {
    const parsed = JSON.parse(text) as T;
    return { ok: true, data: parsed };
  } catch {
    return { ok: false, status: 400, error: 'JSON de solicitud no válido.' };
  }
}

export function sanitizeAuthErrorEs(raw: string | undefined, fallback: string): string {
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

export function sanitizeRestErrorEs(raw: string | undefined, status: number): string {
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
