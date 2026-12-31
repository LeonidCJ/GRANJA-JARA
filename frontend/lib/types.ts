import type { CategoriaProducto, EstadoDisponibilidad } from '@/data/productos';

export type DeliveryMethod = 'ESTABLECIMIENTO' | 'ETSA' | 'FRAMEL';
export type PaymentMethod = 'YAPE' | 'TRANSFERENCIA' | 'POR_DEFINIR';
export type PaymentStatus = 'quote_requested' | 'pending' | 'approved' | 'observed';
export type OrderStatus = 'new' | 'to_dispatch' | 'dispatched' | 'cancelled';
export type LedgerType = 'venta' | 'gasto';
export type CustomerNotificationKind =
  | 'order_created'
  | 'quote_ready'
  | 'payment_approved'
  | 'payment_observed'
  | 'order_dispatched'
  | 'admin_message';

export interface CustomerProfile {
  user_id: string;
  full_name: string;
  nickname?: string;
  phone: string;
  preferred_delivery: DeliveryMethod;
  address: string;
  created_at?: string;
  updated_at?: string;
}

export interface MfaFactor {
  id: string;
  friendly_name?: string;
  factor_type: 'totp' | string;
  status: 'verified' | 'unverified' | string;
  created_at?: string;
}

export interface MfaEnrollResult {
  id: string;
  qr_code: string;
  secret: string;
  uri: string;
}

export interface CustomerNotificationRecord {
  id: string;
  user_id: string;
  order_id: string | null;
  order_code: string;
  kind: CustomerNotificationKind;
  title: string;
  body: string;
  is_read: boolean;
  created_at: string;
}

export interface DbProduct {
  id: string;
  nombre: string;
  categoria: CategoriaProducto;
  categoria_etiqueta: string;
  subtitulo: string;
  resumen: string;
  dato_clave: string;
  precio_referencial: number | null;
  unidad_medida: string;
  disponibilidad: EstadoDisponibilidad;
  stock_cantidad: number;
  destacado: boolean;
  solo_destacado: boolean;
  imagen: string | null;
  object_position: string;
  sort_order: number;
  updated_at?: string;
}

export interface BusinessSettings {
  id: number;
  yape_number: string;
  yape_holder: string;
  bank_name: string;
  bank_account: string;
  bank_cci: string;
  bank_holder: string;
  payment_notes: string;
  updated_at?: string;
}

export interface OrderItemRecord {
  id: string;
  order_id: string;
  product_id: string | null;
  product_name: string;
  variant_label: string;
  quantity: number;
  unit_label: string;
  unit_price: number | null;
  image_url: string | null;
}

export interface OrderMessageRecord {
  id: string;
  order_id: string;
  sender: 'client' | 'admin';
  body: string;
  read_by_admin: boolean;
  created_at: string;
}

export interface OrderRecord {
  id: string;
  code: string;
  tracking_token: string;
  customer_user_id?: string | null;
  client_name: string;
  client_phone: string;
  client_address: string;
  delivery_method: DeliveryMethod;
  payment_method: PaymentMethod;
  payment_status: PaymentStatus;
  order_status: OrderStatus;
  total_amount: number | null;
  voucher_path: string | null;
  operation_number: string | null;
  observation_reason: string | null;
  agency_guide: string;
  agency_note: string;
  agency_receipt_path?: string | null;
  client_note: string;
  unread_admin: boolean;
  created_at: string;
  updated_at: string;
  order_items?: OrderItemRecord[];
  order_messages?: OrderMessageRecord[];
}

export interface LedgerEntryRecord {
  id: string;
  entry_type: LedgerType;
  concept: string;
  payment_method: string;
  amount: number;
  order_id: string | null;
  notes: string;
  entry_date: string;
  created_at: string;
}

export interface CartItem {
  key: string;
  productId: string;
  name: string;
  variantLabel: string;
  unitLabel: string;
  unitPrice: number | null;
  quantity: number;
  image: string | null;
  disponibilidad?: EstadoDisponibilidad;
}

export interface CreateCustomerOrderResult {
  code: string;
  trackingToken: string;
  orderId: string;
  paymentStatus: PaymentStatus;
  totalAmount: number | null;
  voucherUploaded: boolean;
  voucherError?: string;
}

export interface AuthSession {
  user: {
    id: string;
    email: string;
  };
  aal: 'aal1' | 'aal2' | null;
  expires_at: number;
}

export interface TrustedMfaDevice {
  id: string;
  device_label: string;
  created_at: string;
  expires_at: string;
  last_used_at: string;
}

export interface AdminApprovePaymentResult {
  order_id: string;
  order_code: string;
  payment_status: PaymentStatus;
  order_status: OrderStatus;
  already_approved: boolean;
  ledger_entry_id: string | null;
  ledger_created: boolean;
  notified_customer: boolean;
}

export interface AdminStorageUsage {
  voucher_files: number;
  voucher_bytes: number;
  voucher_limit_bytes: number;
  db_bytes: number;
  db_limit_bytes: number;
}

export type SiteFeedbackKind = 'problema' | 'sugerencia' | 'duda';
export type SiteFeedbackStatus = 'nuevo' | 'resuelto';

export interface SiteFeedbackRecord {
  id: string;
  kind: SiteFeedbackKind;
  message: string;
  page_path: string;
  user_agent: string;
  contact_info: string;
  user_id: string | null;
  status: SiteFeedbackStatus;
  created_at: string;
}

export interface SupportMessageRecord {
  id: string;
  customer_user_id: string;
  customer_name: string;
  customer_email: string;
  sender: 'client' | 'admin';
  body: string;
  read_by_admin: boolean;
  read_by_client: boolean;
  created_at: string;
}

export const DELIVERY_LABELS: Record<DeliveryMethod, { label: string; short: string; zone: string }> = {
  ESTABLECIMIENTO: {
    label: 'Retiro en el establecimiento',
    short: 'Jumbilla · Local',
    zone: 'Jumbilla, Amazonas',
  },
  ETSA: {
    label: 'Envío por ETSA',
    short: 'Amazonas · ETSA',
    zone: 'Amazonas',
  },
  FRAMEL: {
    label: 'Envío por Framel',
    short: 'Lima · Framel',
    zone: 'Lima',
  },
};

export const PAYMENT_STATUS_META: Record<
  PaymentStatus,
  { label: string; tone: 'warning' | 'success' | 'error' | 'neutral' }
> = {
  quote_requested: { label: 'Monto por confirmar', tone: 'neutral' },
  pending: { label: 'Pago por validar', tone: 'warning' },
  approved: { label: 'Pago aprobado', tone: 'success' },
  observed: { label: 'Captura observada', tone: 'error' },
};

export const ORDER_STATUS_META: Record<
  OrderStatus,
  { label: string; tone: 'warning' | 'success' | 'error' | 'neutral' }
> = {
  new: { label: 'Nuevo', tone: 'warning' },
  to_dispatch: { label: 'Por enviar', tone: 'neutral' },
  dispatched: { label: 'Enviado / Entregado', tone: 'success' },
  cancelled: { label: 'Cancelado', tone: 'error' },
};

export function formatPEN(amount: number | null | undefined): string {
  if (amount === null || amount === undefined || Number.isNaN(Number(amount))) {
    return 'A cotizar';
  }
  return `S/ ${Number(amount).toLocaleString('es-PE', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export function getShortDisplayName(
  profile?: { nickname?: string; full_name?: string } | null,
  email?: string | null
): string {
  const nick = profile?.nickname?.trim();
  if (nick) return nick;
  const firstWord = profile?.full_name?.trim().split(/\s+/)[0];
  if (firstWord) return firstWord;
  if (email) return email.split('@')[0];
  return 'Mi cuenta';
}

export function getPeruDateIso(date: Date = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Lima',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(date);
}

export function getPeruTodayIso(): string {
  return getPeruDateIso(new Date());
}

export function getPreviousMonthPrefix(todayIso: string): string {
  const [yStr, mStr] = todayIso.split('-');
  let year = Number(yStr);
  let month = Number(mStr) - 1;
  if (!Number.isFinite(year) || !Number.isFinite(month)) {
    return todayIso.slice(0, 7);
  }
  if (month < 1) {
    month = 12;
    year -= 1;
  }
  return `${year}-${String(month).padStart(2, '0')}`;
}

export function toSafeLocalImageUrl(url: string | null | undefined): string | null {
  if (!url) return null;
  const trimmed = url.trim();
  if (!trimmed.startsWith('/images/')) return null;
  if (trimmed.includes('..') || trimmed.includes('//') || trimmed.includes('\\')) {
    return null;
  }
  return trimmed;
}

export function formatRelativeTime(iso: string): string {
  const diffMs = Date.now() - new Date(iso).getTime();
  const mins = Math.max(0, Math.floor(diffMs / 60000));
  if (mins < 1) return 'Ahora';
  if (mins < 60) return `Hace ${mins} min`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `Hace ${hours} h`;
  const days = Math.floor(hours / 24);
  if (days === 1) return 'Ayer';
  return new Date(iso).toLocaleDateString('es-PE', {
    day: '2-digit',
    month: 'short',
  });
}
