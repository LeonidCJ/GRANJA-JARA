import { PRODUCTOS } from '@/data/productos';
import type {
  BusinessSettings,
  CartItem,
  CustomerNotificationRecord,
  CustomerProfile,
  DbProduct,
  LedgerEntryRecord,
  OrderRecord,
} from '@/lib/types';

function isoMinutesAgo(minutes: number): string {
  return new Date(Date.now() - minutes * 60_000).toISOString();
}

function isoDaysAgo(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() - days);
  return d.toISOString().slice(0, 10);
}

/**
 * Genera una imagen SVG de comprobante Yape/Transferencia simulado en data URI
 * para visualizar sin depender de archivos externos ni modificar el Storage real.
 */
export function buildDemoVoucherDataUrl(opts: {
  method: 'YAPE' | 'TRANSFERENCIA';
  amount: string;
  sender: string;
  opNumber: string;
  dateLabel: string;
}): string {
  const isYape = opts.method === 'YAPE';
  const headerBg = isYape ? '#742284' : '#002A8D';
  const accent = isYape ? '#0FC9B4' : '#FF7800';
  const title = isYape ? '¡Yapeaste!' : 'Transferencia Exitosa';
  const subtitle = isYape ? 'Comprobante simulado Yape' : 'Constancia simulada BCP / CCI';

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="420" height="620" viewBox="0 0 420 620">
    <rect width="420" height="620" rx="28" fill="#F8F7F4"/>
    <rect width="420" height="170" rx="28" fill="${headerBg}"/>
    <rect y="140" width="420" height="30" fill="${headerBg}"/>
    <circle cx="210" cy="64" r="28" fill="${accent}" opacity="0.22"/>
    <path d="M198 64 L206 72 L223 55" stroke="#ffffff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
    <text x="210" y="118" text-anchor="middle" fill="#ffffff" font-family="system-ui,sans-serif" font-size="24" font-weight="700">${title}</text>
    <text x="210" y="143" text-anchor="middle" fill="#ffffff" opacity="0.82" font-family="system-ui,sans-serif" font-size="12">${subtitle}</text>

    <rect x="26" y="192" width="368" height="396" rx="22" fill="#ffffff" stroke="#E5E7EB" stroke-width="1.5"/>
    <text x="210" y="242" text-anchor="middle" fill="#6B7280" font-family="system-ui,sans-serif" font-size="13" font-weight="600">MONTO TRANSFERIDO</text>
    <text x="210" y="294" text-anchor="middle" fill="#264d32" font-family="Georgia,serif" font-size="42" font-weight="700">${opts.amount}</text>

    <line x1="54" y1="322" x2="366" y2="322" stroke="#E5E7EB" stroke-dasharray="5 5"/>

    <text x="54" y="360" fill="#6B7280" font-family="system-ui,sans-serif" font-size="12">DESTINATARIO</text>
    <text x="54" y="382" fill="#1C1917" font-family="system-ui,sans-serif" font-size="16" font-weight="700">Granja Jara · Jumbilla</text>

    <text x="54" y="422" fill="#6B7280" font-family="system-ui,sans-serif" font-size="12">ENVIADO POR</text>
    <text x="54" y="444" fill="#1C1917" font-family="system-ui,sans-serif" font-size="15" font-weight="600">${opts.sender}</text>

    <text x="54" y="484" fill="#6B7280" font-family="system-ui,sans-serif" font-size="12">N.º DE OPERACIÓN</text>
    <text x="54" y="506" fill="#264d32" font-family="monospace" font-size="17" font-weight="700">${opts.opNumber}</text>

    <text x="54" y="544" fill="#6B7280" font-family="system-ui,sans-serif" font-size="12">FECHA Y HORA</text>
    <text x="54" y="564" fill="#374151" font-family="system-ui,sans-serif" font-size="13">${opts.dateLabel}</text>
  </svg>`;

  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

export const DEMO_VOUCHER_MAP: Record<string, string> = {
  'demo/voucher-gj-1042.svg': buildDemoVoucherDataUrl({
    method: 'YAPE',
    amount: 'S/ 180.00',
    sender: 'Carlos Mendoza Ríos',
    opNumber: '849201',
    dateLabel: 'Hoy · 10:24 a.m.',
  }),
  'demo/voucher-gj-1041.svg': buildDemoVoucherDataUrl({
    method: 'TRANSFERENCIA',
    amount: 'S/ 320.00',
    sender: 'Lucía Fernández Chávez',
    opNumber: 'BCP-0049281',
    dateLabel: 'Ayer · 04:15 p.m.',
  }),
  'demo/voucher-gj-1039.svg': buildDemoVoucherDataUrl({
    method: 'YAPE',
    amount: 'S/ 96.00',
    sender: 'Jorge Luis Tafur',
    opNumber: '771340',
    dateLabel: 'Hace 2 días · 09:40 a.m.',
  }),
};

export const DEMO_BUSINESS_SETTINGS: BusinessSettings = {
  id: 1,
  yape_number: '+51 928 311 309',
  yape_holder: 'Janine Jara · Granja Jara',
  bank_name: 'BCP (Banco de Crédito del Perú)',
  bank_account: '191-09482731-0-45',
  bank_cci: '002-191-009482731045-58',
  bank_holder: 'Janine Jara · Granja Jara',
  payment_notes:
    'Después de realizar tu Yape o transferencia bancaria/interbancaria, sube la captura del recibo aquí para validar tu pedido.',
};

export const DEMO_CART_ITEMS: CartItem[] = [
  {
    key: 'huevos-fertiles::Brahma Armiñado Negro',
    productId: 'huevos-fertiles',
    name: 'Huevos fértiles',
    variantLabel: 'Brahma Armiñado Negro',
    unitLabel: 'unidad',
    unitPrice: 15,
    quantity: 12,
    image: '/images/productos/huevos-fertiles.jpg',
  },
  {
    key: 'pollos-brahma::Línea Buff',
    productId: 'pollos-brahma',
    name: 'Pollos Brahma',
    variantLabel: 'Línea Buff',
    unitLabel: 'ave',
    unitPrice: 85,
    quantity: 2,
    image: '/images/razas/brahma-buff.jpg',
  },
];

export const DEMO_CUSTOMER_PROFILE: CustomerProfile = {
  user_id: 'demo-customer-001',
  full_name: 'Carlos Mendoza Ríos',
  phone: '942 815 304',
  preferred_delivery: 'ETSA',
  address: 'Chachapoyas — Recojo en terminal ETSA',
};

export const DEMO_PRODUCTS: DbProduct[] = PRODUCTOS.map((p, idx) => ({
  id: p.id,
  nombre: p.nombre,
  categoria: p.categoria,
  categoria_etiqueta: p.categoriaEtiqueta,
  subtitulo: p.subtitulo,
  resumen: p.resumen,
  dato_clave: p.datoClave,
  precio_referencial:
    p.id === 'huevos-fertiles'
      ? 15
      : p.id === 'huevos-consumo'
      ? 1.5
      : p.id === 'servicio-incubacion'
      ? 3.5
      : p.id === 'pollos-brahma'
      ? 85
      : p.id === 'pollos-silkie'
      ? 95
      : 75,
  unidad_medida: p.unidadMedida,
  disponibilidad: p.disponibilidad,
  stock_cantidad: idx === 2 ? 4 : idx === 5 ? 3 : 18 + idx * 3,
  destacado: Boolean(p.destacado),
  solo_destacado: Boolean(p.soloDestacado),
  imagen: p.imagen ?? null,
  object_position: p.objectPosition ?? 'object-center',
  sort_order: idx + 1,
}));

export const DEMO_ORDERS: OrderRecord[] = [
  {
    id: 'demo-order-1',
    code: 'GJ-1042',
    tracking_token: 'demo-token-1042',
    customer_user_id: 'demo-customer-001',
    client_name: 'Carlos Mendoza Ríos',
    client_phone: '942 815 304',
    client_address: 'Chachapoyas — Terminal ETSA',
    delivery_method: 'ETSA',
    payment_method: 'YAPE',
    payment_status: 'pending',
    order_status: 'new',
    total_amount: 180,
    voucher_path: 'demo/voucher-gj-1042.svg',
    operation_number: '849201',
    observation_reason: null,
    agency_guide: '',
    agency_note: '',
    client_note: 'Por favor confirmar si salen en el primer turno de mañana por ETSA.',
    unread_admin: true,
    created_at: isoMinutesAgo(28),
    updated_at: isoMinutesAgo(12),
    order_items: [
      {
        id: 'demo-item-1',
        order_id: 'demo-order-1',
        product_id: 'huevos-fertiles',
        product_name: 'Huevos fértiles',
        variant_label: 'Brahma Armiñado Negro',
        quantity: 12,
        unit_label: 'unidad',
        unit_price: 15,
        image_url: '/images/productos/huevos-fertiles.jpg',
      },
    ],
    order_messages: [
      {
        id: 'demo-msg-1',
        order_id: 'demo-order-1',
        sender: 'client',
        body: 'Hola Granja Jara, acabo de yapear S/ 180 y subí la captura. ¿Salen mañana temprano por ETSA hacia Chachapoyas?',
        read_by_admin: false,
        created_at: isoMinutesAgo(15),
      },
    ],
  },
  {
    id: 'demo-order-2',
    code: 'GJ-1041',
    tracking_token: 'demo-token-1041',
    customer_user_id: 'demo-customer-001',
    client_name: 'Lucía Fernández Chávez',
    client_phone: '988 410 227',
    client_address: 'Lima — Agencia Framel (La Victoria)',
    delivery_method: 'FRAMEL',
    payment_method: 'TRANSFERENCIA',
    payment_status: 'approved',
    order_status: 'to_dispatch',
    total_amount: 320,
    voucher_path: 'demo/voucher-gj-1041.svg',
    operation_number: 'BCP-0049281',
    observation_reason: null,
    agency_guide: '',
    agency_note: 'Empaque ventilado para envío a Lima',
    client_note: 'Coordinar horario de embarque en Framel.',
    unread_admin: false,
    created_at: isoMinutesAgo(260),
    updated_at: isoMinutesAgo(95),
    order_items: [
      {
        id: 'demo-item-2',
        order_id: 'demo-order-2',
        product_id: 'pollos-brahma',
        product_name: 'Pollos Brahma',
        variant_label: 'Línea Buff',
        quantity: 2,
        unit_label: 'ave',
        unit_price: 85,
        image_url: '/images/razas/brahma-buff.jpg',
      },
      {
        id: 'demo-item-3',
        order_id: 'demo-order-2',
        product_id: 'pollos-silkie',
        product_name: 'Pollos Silkie',
        variant_label: 'Ornamental',
        quantity: 1,
        unit_label: 'ave',
        unit_price: 150,
        image_url: '/images/razas/silkie.jpg',
      },
    ],
    order_messages: [
      {
        id: 'demo-msg-2',
        order_id: 'demo-order-2',
        sender: 'client',
        body: 'Transferencia BCP realizada, quedo atenta a la validación.',
        read_by_admin: true,
        created_at: isoMinutesAgo(200),
      },
      {
        id: 'demo-msg-3',
        order_id: 'demo-order-2',
        sender: 'admin',
        body: '¡Pago verificado y aprobado! Ya estamos preparando el envío por Framel para Lima.',
        read_by_admin: true,
        created_at: isoMinutesAgo(95),
      },
    ],
  },
  {
    id: 'demo-order-3',
    code: 'GJ-1039',
    tracking_token: 'demo-token-1039',
    customer_user_id: 'demo-customer-001',
    client_name: 'Jorge Luis Tafur',
    client_phone: '961 204 785',
    client_address: 'Jumbilla — Retiro en granja',
    delivery_method: 'ESTABLECIMIENTO',
    payment_method: 'YAPE',
    payment_status: 'approved',
    order_status: 'dispatched',
    total_amount: 96,
    voucher_path: 'demo/voucher-gj-1039.svg',
    operation_number: '771340',
    observation_reason: null,
    agency_guide: 'RETIRO-JUMBILLA-039',
    agency_note: 'Entregado en establecimiento a las 10:30 a.m.',
    client_note: 'Paso a recoger el sábado por la mañana.',
    unread_admin: false,
    created_at: isoMinutesAgo(2880),
    updated_at: isoMinutesAgo(1440),
    order_items: [
      {
        id: 'demo-item-4',
        order_id: 'demo-order-3',
        product_id: 'servicio-incubacion',
        product_name: 'Servicio de incubación',
        variant_label: 'Incubadora Brinsea Ova-Easy',
        quantity: 24,
        unit_label: 'huevo',
        unit_price: 4,
        image_url: '/images/productos/servicio-incubacion.jpg',
      },
    ],
    order_messages: [
      {
        id: 'demo-msg-4',
        order_id: 'demo-order-3',
        sender: 'admin',
        body: 'Tu pedido #GJ-1039 ya está listo para retiro en nuestro establecimiento en Jumbilla.',
        read_by_admin: true,
        created_at: isoMinutesAgo(1500),
      },
    ],
  },
];

export const DEMO_NOTIFICATIONS: CustomerNotificationRecord[] = [
  {
    id: 'demo-notif-1',
    user_id: 'demo-customer-001',
    order_id: 'demo-order-2',
    order_code: 'GJ-1041',
    kind: 'payment_approved',
    title: 'Pago aprobado · Pedido #GJ-1041',
    body: 'Tu comprobante BCP fue validado por Granja Jara. Estamos preparando tu envío por Framel.',
    is_read: false,
    created_at: isoMinutesAgo(95),
  },
  {
    id: 'demo-notif-2',
    user_id: 'demo-customer-001',
    order_id: 'demo-order-1',
    order_code: 'GJ-1042',
    kind: 'order_created',
    title: 'Pedido #GJ-1042 recibido',
    body: 'Recibimos tu captura de Yape por S/ 180.00. Te avisaremos apenas sea validado.',
    is_read: false,
    created_at: isoMinutesAgo(28),
  },
  {
    id: 'demo-notif-3',
    user_id: 'demo-customer-001',
    order_id: 'demo-order-3',
    order_code: 'GJ-1039',
    kind: 'order_dispatched',
    title: 'Pedido #GJ-1039 listo para retiro',
    body: 'Tu lote de incubación ya está listo en nuestro establecimiento en Jumbilla.',
    is_read: true,
    created_at: isoMinutesAgo(1500),
  },
];

export const DEMO_LEDGER: LedgerEntryRecord[] = [
  {
    id: 'demo-led-1',
    entry_type: 'venta',
    concept: 'Pedido #GJ-1041 · Lucía Fernández Chávez',
    payment_method: 'TRANSFERENCIA',
    amount: 320,
    order_id: 'demo-order-2',
    notes: 'Op. BCP-0049281',
    entry_date: isoDaysAgo(0),
    created_at: isoMinutesAgo(95),
  },
  {
    id: 'demo-led-2',
    entry_type: 'venta',
    concept: 'Venta directa · 2 docenas huevos de consumo',
    payment_method: 'YAPE',
    amount: 36,
    order_id: null,
    notes: 'Retiro en Jumbilla',
    entry_date: isoDaysAgo(0),
    created_at: isoMinutesAgo(180),
  },
  {
    id: 'demo-led-3',
    entry_type: 'gasto',
    concept: 'Compra de alimento especial balanceado (3 sacos)',
    payment_method: 'EFECTIVO',
    amount: 165,
    order_id: null,
    notes: 'Proveedor local Bongará',
    entry_date: isoDaysAgo(0),
    created_at: isoMinutesAgo(220),
  },
  {
    id: 'demo-led-4',
    entry_type: 'venta',
    concept: 'Pedido #GJ-1039 · Jorge Luis Tafur',
    payment_method: 'YAPE',
    amount: 96,
    order_id: 'demo-order-3',
    notes: 'Op. 771340',
    entry_date: isoDaysAgo(1),
    created_at: isoMinutesAgo(1440),
  },
  {
    id: 'demo-led-5',
    entry_type: 'venta',
    concept: 'Pollos Brahma Perdiz Dorado (2 aves)',
    payment_method: 'YAPE',
    amount: 170,
    order_id: null,
    notes: 'Envío por ETSA',
    entry_date: isoDaysAgo(2),
    created_at: isoMinutesAgo(2900),
  },
  {
    id: 'demo-led-6',
    entry_type: 'gasto',
    concept: 'Compra de vacunas y vitaminas avícolas',
    payment_method: 'YAPE',
    amount: 78,
    order_id: null,
    notes: 'Calendario sanitario mensual',
    entry_date: isoDaysAgo(3),
    created_at: isoMinutesAgo(4320),
  },
  {
    id: 'demo-led-7',
    entry_type: 'venta',
    concept: 'Huevos fértiles Cochinchino (18 unidades)',
    payment_method: 'TRANSFERENCIA',
    amount: 270,
    order_id: null,
    notes: 'Envío por Framel Lima',
    entry_date: isoDaysAgo(4),
    created_at: isoMinutesAgo(5760),
  },
  {
    id: 'demo-led-8',
    entry_type: 'venta',
    concept: 'Servicio de incubación (30 huevos)',
    payment_method: 'EFECTIVO',
    amount: 105,
    order_id: null,
    notes: 'Lote semanal',
    entry_date: isoDaysAgo(5),
    created_at: isoMinutesAgo(7200),
  },
];
