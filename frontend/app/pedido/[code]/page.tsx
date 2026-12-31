'use client';

import { useEffect, useState, useCallback, useRef, use } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import {
  CheckCircle2,
  Clock,
  Truck,
  Upload,
  Send,
  AlertCircle,
  AlertTriangle,
  MessageCircle,
  ArrowLeft,
  RefreshCw,
  FileCheck,
  Store,
  Loader2,
} from 'lucide-react';
import CopyButton from '@/components/contacto/CopyButton';
import { Skeleton } from '@/components/ui/Skeleton';
import {
  fetchBusinessSettings,
  fetchGuestOrder,
  isValidUuid,
  sendGuestMessage,
  uploadGuestVoucher,
} from '@/lib/supabase';
import {
  DELIVERY_LABELS,
  ORDER_STATUS_META,
  PAYMENT_STATUS_META,
  formatPEN,
  formatRelativeTime,
  type BusinessSettings,
  type OrderRecord,
  type PaymentMethod,
} from '@/lib/types';
import { getWhatsAppUrl } from '@/data/site';

function readTokenFromHash(): string {
  if (typeof window === 'undefined') return '';
  const rawHash = window.location.hash.replace(/^#/, '');
  if (!rawHash) return '';
  const hashParams = new URLSearchParams(rawHash);
  return (hashParams.get('token') ?? '').trim();
}

export default function PedidoTrackingPage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = use(params);
  const searchParams = useSearchParams();
  const voucherRetry = searchParams.get('voucher_retry') === '1';
  const tokenRef = useRef<{ code: string; token: string } | null>(null);

  const [order, setOrder] = useState<OrderRecord | null>(null);
  const [voucherUrl, setVoucherUrl] = useState<string | null>(null);
  const [agencyReceiptUrl, setAgencyReceiptUrl] = useState<string | null>(null);
  const [settings, setSettings] = useState<BusinessSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  // Subida/re-subida de comprobante
  const [payMethod, setPayMethod] = useState<PaymentMethod>('YAPE');
  const [opNumber, setOpNumber] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadSuccess, setUploadSuccess] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  // Chat del pedido
  const [msgBody, setMsgBody] = useState('');
  const [sendingMsg, setSendingMsg] = useState(false);
  const [chatError, setChatError] = useState<string | null>(null);

  const getCachedTokenForCode = useCallback(
    () => (tokenRef.current?.code === code ? tokenRef.current.token : ''),
    [code]
  );

  const readTokenFromQuery = () => {
    if (typeof window === 'undefined') return '';
    return (new URLSearchParams(window.location.search).get('token') ?? '').trim();
  };

  const loadOrder = useCallback(
    async (silent = false) => {
      const hashToken = readTokenFromHash();
      const queryToken = readTokenFromQuery();
      const resolvedToken = hashToken || getCachedTokenForCode() || queryToken;

      if (!hashToken && queryToken && isValidUuid(queryToken) && typeof window !== 'undefined') {
        const cleanParams = new URLSearchParams(window.location.search);
        cleanParams.delete('token');
        const qs = cleanParams.toString();
        const cleanUrl = `${window.location.pathname}${qs ? `?${qs}` : ''}#token=${encodeURIComponent(queryToken)}`;
        window.history.replaceState(null, '', cleanUrl);
      }

      if (!resolvedToken || !isValidUuid(resolvedToken)) {
        if (!silent) {
          setLoadError(
            'Enlace incompleto o inválido: falta un token privado válido de seguimiento.'
          );
          setLoading(false);
        }
        return;
      }

      tokenRef.current = { code, token: resolvedToken };

      try {
        const [{ order: found, voucherUrl: signed, agencyReceiptUrl: signedReceipt }, cfg] =
          await Promise.all([
            fetchGuestOrder(code, resolvedToken),
            fetchBusinessSettings().catch(() => null),
          ]);
        if (!found) {
          setLoadError('No encontramos este pedido o el enlace no es válido.');
        } else {
          setOrder(found);
          setVoucherUrl(signed);
          setAgencyReceiptUrl(signedReceipt);
          setLoadError(null);
        }
        if (cfg) setSettings(cfg);
      } catch (err) {
        if (!silent) {
          setLoadError(err instanceof Error ? err.message : 'Error al cargar tu pedido.');
        }
      } finally {
        if (!silent) setLoading(false);
      }
    },
    [code, getCachedTokenForCode]
  );

  useEffect(() => {
    let active = true;
    const init = async () => {
      if (!active) return;
      await loadOrder(false);
    };
    void init();
    return () => {
      active = false;
    };
  }, [loadOrder]);

  // Refresco automático en vivo cada 10s solo si la pestaña está visible
  useEffect(() => {
    const interval = window.setInterval(() => {
      if (
        document.visibilityState === 'visible' &&
        (readTokenFromHash() || getCachedTokenForCode() || readTokenFromQuery())
      ) {
        void loadOrder(true);
      }
    }, 10000);
    return () => window.clearInterval(interval);
  }, [loadOrder, getCachedTokenForCode]);

  const hasBankTransfer = Boolean(
    settings?.bank_account?.trim() || settings?.bank_cci?.trim()
  );
  const effectivePayMethod: PaymentMethod =
    !hasBankTransfer && payMethod === 'TRANSFERENCIA' ? 'YAPE' : payMethod;

  const handleVoucherUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    const activeToken =
      readTokenFromHash() || getCachedTokenForCode() || readTokenFromQuery();
    if (!order || !file || !isValidUuid(activeToken)) return;
    setUploading(true);
    setUploadSuccess(false);
    setUploadError(null);
    try {
      await uploadGuestVoucher(order.id, activeToken, file, effectivePayMethod, opNumber);
      setFile(null);
      setOpNumber('');
      setUploadSuccess(true);
      await loadOrder(true);
    } catch (err) {
      setUploadError(
        err instanceof Error ? err.message : 'No se pudo subir el comprobante.'
      );
    } finally {
      setUploading(false);
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = msgBody.trim();
    const activeToken =
      readTokenFromHash() || getCachedTokenForCode() || readTokenFromQuery();
    if (!order || !trimmed || !isValidUuid(activeToken)) return;

    const optimisticId = `optimistic-${Date.now()}`;
    const optimisticMsg = {
      id: optimisticId,
      order_id: order.id,
      sender: 'client' as const,
      body: trimmed,
      read_by_admin: false,
      created_at: new Date().toISOString(),
    };

    setMsgBody('');
    setChatError(null);
    setSendingMsg(true);
    setOrder((prev) =>
      prev
        ? { ...prev, order_messages: [...(prev.order_messages ?? []), optimisticMsg] }
        : prev
    );

    try {
      await sendGuestMessage(order.id, activeToken, trimmed);
      await loadOrder(true);
    } catch (err) {
      setOrder((prev) =>
        prev
          ? {
              ...prev,
              order_messages: (prev.order_messages ?? []).filter(
                (m) => m.id !== optimisticId
              ),
            }
          : prev
      );
      setMsgBody(trimmed);
      setChatError(
        err instanceof Error ? err.message : 'No se pudo enviar tu mensaje.'
      );
    } finally {
      setSendingMsg(false);
    }
  };

  if (loading) {
    return (
      <div
        aria-busy="true"
        aria-label="Cargando seguimiento del pedido"
        className="min-h-screen bg-cream-100 pt-24 sm:pt-28 pb-24 px-4 sm:px-6 lg:px-8"
      >
        <div className="max-w-5xl mx-auto space-y-6">
          <div className="bg-white rounded-3xl border border-stone-200/80 p-6 sm:p-8 space-y-5">
            <div className="flex flex-wrap justify-between gap-4">
              <div className="space-y-2">
                <Skeleton className="h-3.5 w-44 rounded-md" />
                <Skeleton className="h-9 w-48 rounded-lg" />
                <Skeleton className="h-4 w-64 rounded-md" />
              </div>
              <div className="flex gap-2">
                <Skeleton className="h-7 w-24 rounded-full" />
                <Skeleton className="h-7 w-20 rounded-full" />
              </div>
            </div>
            <Skeleton className="h-24 w-full rounded-2xl" />
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-6 bg-white rounded-3xl border border-stone-200/80 p-6 space-y-3">
              <Skeleton className="h-6 w-40 rounded-lg" />
              <Skeleton className="h-12 w-full rounded-xl" />
              <Skeleton className="h-12 w-full rounded-xl" />
            </div>
            <div className="lg:col-span-6 bg-white rounded-3xl border border-stone-200/80 p-6 space-y-3">
              <Skeleton className="h-6 w-44 rounded-lg" />
              <Skeleton className="h-44 w-full rounded-2xl" />
              <Skeleton className="h-11 w-full rounded-xl" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (loadError || !order) {
    return (
      <div className="min-h-[70vh] bg-cream-100 pt-28 pb-16 px-4 flex items-center justify-center text-center">
        <div className="max-w-md bg-white rounded-3xl border border-stone-200 p-8 shadow-soft space-y-4">
          <AlertTriangle size={34} className="mx-auto text-yolk-700" />
          <h1 className="font-serif text-2xl font-bold text-forest-900">Pedido no encontrado</h1>
          <p className="text-sm text-stone-600">{loadError}</p>
          <Link
            href="/catalogo"
            className="btn-sheen inline-flex items-center gap-2 bg-forest-900 text-white px-6 py-3 rounded-xl text-sm font-semibold"
          >
            <ArrowLeft size={16} />
            <span>Volver al catálogo</span>
          </Link>
        </div>
      </div>
    );
  }

  const isQuotePending =
    order.order_status !== 'cancelled' &&
    order.payment_status === 'quote_requested' &&
    !order.voucher_path;

  const isMixedVoucherPendingReview =
    order.order_status !== 'cancelled' &&
    Boolean(order.voucher_path) &&
    order.total_amount === null &&
    order.payment_status !== 'approved' &&
    order.payment_status !== 'observed';

  const canUploadVoucher =
    order.order_status !== 'cancelled' &&
    order.payment_status !== 'approved' &&
    !isQuotePending &&
    (order.payment_status === 'observed' || !order.voucher_path);

  const fixedItemsSubtotal = (order.order_items ?? []).reduce(
    (sum, item) => sum + (item.unit_price !== null ? Number(item.unit_price) * item.quantity : 0),
    0
  );

  const payBadge = PAYMENT_STATUS_META[order.payment_status];
  const orderBadge = ORDER_STATUS_META[order.order_status];

  const shareUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}/pedido/${encodeURIComponent(order.code)}#token=${encodeURIComponent(order.tracking_token)}`
      : '';

  const whatsappHelp = getWhatsAppUrl(
    `Hola Granja Jara, escribo sobre mi pedido #${order.code}.`
  );

  return (
    <div className="min-h-screen bg-cream-100 pt-24 sm:pt-28 pb-24 sm:pb-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto space-y-6">
        {/* Cabecera del pedido */}
        <div className="bg-forest-900 text-white rounded-3xl p-6 sm:p-8 shadow-soft space-y-5">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="space-y-1">
              <p className="text-xs font-semibold uppercase tracking-widest text-yolk-500">
                Seguimiento en vivo · Granja Jara
              </p>
              <h1 className="font-serif text-3xl sm:text-4xl font-bold">
                Pedido #{order.code}
              </h1>
              <p className="text-xs sm:text-sm text-sage-200">
                Cliente: <strong className="text-white">{order.client_name}</strong> ·{' '}
                {DELIVERY_LABELS[order.delivery_method].label}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`px-3 py-1 rounded-full text-xs font-bold ${
                  payBadge.tone === 'success'
                    ? 'bg-emerald-400/20 text-emerald-200 border border-emerald-400/40'
                    : payBadge.tone === 'error'
                    ? 'bg-red-500/25 text-red-100 border border-red-400/50'
                    : 'bg-yolk-500/20 text-yolk-500 border border-yolk-500/45'
                }`}
              >
                {payBadge.label}
              </span>
              <span className="px-3 py-1 rounded-full text-xs font-bold bg-white/10 border border-white/20 text-white">
                {orderBadge.label}
              </span>
              <button
                type="button"
                onClick={() => loadOrder(true)}
                aria-label="Actualizar estado"
                className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer"
              >
                <RefreshCw size={15} />
              </button>
            </div>
          </div>

          {/* Pasos visuales con barra conectora y estados claros */}
          <div className="rounded-2xl bg-white/[0.07] border border-white/12 p-4 sm:p-5">
            <div className="relative">
              <div
                aria-hidden="true"
                className="absolute top-4 left-[16%] right-[16%] h-1 rounded-full bg-white/15 overflow-hidden"
              >
                <div
                  style={{
                    width: `${
                      order.order_status === 'dispatched'
                        ? 100
                        : order.payment_status === 'approved'
                        ? 50
                        : 12
                    }%`,
                  }}
                  className={`h-full rounded-full transition-[width] duration-300 ${
                    order.payment_status === 'observed' ? 'bg-red-400' : 'bg-yolk-500'
                  }`}
                />
              </div>

              <ol className="relative grid grid-cols-3 gap-2">
                {[
                  {
                    n: 1,
                    label: 'Pedido recibido',
                    sub: 'Registrado',
                    icon: Clock,
                    status: 'done' as const,
                  },
                  {
                    n: 2,
                    label: isQuotePending ? 'Cotización' : 'Pago validado',
                    sub: isQuotePending
                      ? 'Confirmando monto'
                      : order.payment_status === 'observed'
                      ? 'Nueva captura'
                      : order.payment_status === 'approved'
                      ? 'Aprobado'
                      : 'En revisión',
                    icon: isQuotePending ? Clock : CheckCircle2,
                    status:
                      order.payment_status === 'observed'
                        ? ('error' as const)
                        : order.payment_status === 'approved'
                        ? ('done' as const)
                        : ('current' as const),
                  },
                  {
                    n: 3,
                    label:
                      order.delivery_method === 'ESTABLECIMIENTO'
                        ? 'Listo en local'
                        : 'Envío',
                    sub:
                      order.order_status === 'dispatched'
                        ? order.delivery_method === 'ESTABLECIMIENTO'
                          ? 'Listo para retiro'
                          : 'Despachado'
                        : order.payment_status === 'approved'
                        ? 'Preparando'
                        : 'Pendiente',
                    icon: order.delivery_method === 'ESTABLECIMIENTO' ? Store : Truck,
                    status:
                      order.order_status === 'dispatched'
                        ? ('done' as const)
                        : order.payment_status === 'approved'
                        ? ('current' as const)
                        : ('upcoming' as const),
                  },
                ].map((s) => {
                  const Icon = s.icon;
                  return (
                    <li key={s.n} className="flex flex-col items-center text-center gap-1.5">
                      <span
                        className={`w-9 h-9 rounded-full border-2 flex items-center justify-center transition-colors ${
                          s.status === 'done'
                            ? 'bg-yolk-500 text-forest-900 border-yolk-500 shadow-sm'
                            : s.status === 'error'
                            ? 'bg-red-500 text-white border-red-400 ring-4 ring-red-500/25'
                            : s.status === 'current'
                            ? 'bg-white text-forest-900 border-yolk-500 ring-4 ring-yolk-500/25'
                            : 'bg-forest-800 text-sage-300/70 border-white/20'
                        }`}
                      >
                        <Icon size={17} />
                      </span>
                      <div className="space-y-0.5">
                        <p className="text-[11px] sm:text-xs font-bold text-white leading-tight">
                          {s.label}
                        </p>
                        <p
                          className={`text-[10px] font-semibold ${
                            s.status === 'error'
                              ? 'text-red-200'
                              : s.status === 'done' || s.status === 'current'
                              ? 'text-yolk-500'
                              : 'text-sage-200/70'
                          }`}
                        >
                          {s.sub}
                        </p>
                      </div>
                    </li>
                  );
                })}
              </ol>
            </div>
          </div>

          {shareUrl && (
            <div className="pt-3 border-t border-white/12 flex flex-wrap items-center justify-between gap-2 text-xs text-sage-200">
              <span>Guarda este enlace para volver a ver tu pedido y mensajes:</span>
              <CopyButton value={shareUrl} label="Copiar enlace" />
            </div>
          )}
        </div>

        {/* Aviso recuperable si falló el upload del comprobante por red tras crear el pedido */}
        {voucherRetry &&
          !order.voucher_path &&
          order.order_status !== 'cancelled' &&
          order.payment_status !== 'approved' && (
            <div
              role="alert"
              className="rounded-2xl bg-amber-50 border-2 border-amber-300 p-5 flex items-start gap-3 text-amber-950"
            >
              <AlertTriangle size={22} className="text-amber-600 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <p className="font-bold text-sm">
                  Tu pedido fue registrado, pero faltó subir el comprobante
                </p>
                <p className="text-sm text-justify leading-relaxed">
                  Hubo un corte temporal al enviar tu captura. No necesitas volver a registrar el pedido: súbela ahora en el formulario de abajo para que podamos validarlo.
                </p>
              </div>
            </div>
          )}

        {/* Alerta de observación si el dueño pidió nueva captura */}
        {order.payment_status === 'observed' && (
          <div className="rounded-2xl bg-amber-50 border-2 border-amber-300 p-5 flex items-start gap-3 text-amber-950">
            <AlertTriangle size={22} className="text-amber-600 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <p className="font-bold text-sm">Tu comprobante necesita una nueva captura</p>
              <p className="text-sm text-justify leading-relaxed">
                {order.observation_reason ||
                  'Por favor verifica el pago y sube una foto más nítida del comprobante.'}
              </p>
            </div>
          </div>
        )}

        {/* Información de despacho cuando ya fue enviado */}
        {(order.agency_guide || order.agency_note || agencyReceiptUrl) && (
          <div className="rounded-2xl bg-forest-50 border border-forest-200 p-5 flex flex-col sm:flex-row sm:items-start justify-between gap-4">
            <div className="flex items-start gap-3 min-w-0">
              <Truck size={20} className="text-forest-900 shrink-0 mt-0.5" />
              <div className="space-y-1 text-sm text-forest-900">
                <p className="font-bold">Datos de despacho ({DELIVERY_LABELS[order.delivery_method].label})</p>
                {order.agency_guide && (
                  <p>
                    <span className="text-stone-600">N.º de boleta / guía:</span>{' '}
                    <strong className="font-mono">{order.agency_guide}</strong>
                  </p>
                )}
                {order.agency_note && (
                  <p className="text-stone-700 text-justify leading-relaxed">{order.agency_note}</p>
                )}
              </div>
            </div>

            {agencyReceiptUrl && (
              <a
                href={agencyReceiptUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group shrink-0 flex items-center gap-3 rounded-2xl bg-white border border-forest-200 p-2 pr-3.5 hover:border-forest-500 transition-colors"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={agencyReceiptUrl}
                  alt="Foto de boleta de envío"
                  className="w-14 h-14 rounded-xl object-cover border border-stone-200 bg-cream-100"
                />
                <div className="text-left">
                  <p className="text-xs font-bold text-forest-900 group-hover:underline">
                    Ver foto de boleta
                  </p>
                  <p className="text-[11px] text-stone-500">Ticket de agencia</p>
                </div>
              </a>
            )}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Izquierda: Detalle + Pago / Comprobante */}
          <div className="lg:col-span-6 flex flex-col gap-6">
            {/* Productos */}
            <div className="bg-white rounded-3xl border border-stone-200/90 p-6 shadow-soft space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-serif text-xl font-bold text-forest-900">Resumen del pedido</h2>
                <span className="font-serif text-xl font-bold text-forest-900 tabular-nums">
                  {formatPEN(order.total_amount)}
                </span>
              </div>

              <ul className="divide-y divide-stone-100">
                {(order.order_items ?? []).map((item) => (
                  <li key={item.id} className="py-3 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="font-semibold text-sm text-forest-900">
                        {item.quantity} × {item.product_name}
                      </p>
                      {item.variant_label && (
                        <p className="text-xs text-yolk-700">{item.variant_label}</p>
                      )}
                    </div>
                    <span className="text-sm font-semibold text-stone-700 tabular-nums shrink-0">
                      {item.unit_price !== null
                        ? formatPEN(Number(item.unit_price) * item.quantity)
                        : 'A cotizar'}
                    </span>
                  </li>
                ))}
              </ul>

              {isQuotePending && fixedItemsSubtotal > 0 && (
                <p className="text-xs text-stone-500 pt-2 border-t border-stone-100">
                  Subtotal confirmado: <strong className="text-forest-900">{formatPEN(fixedItemsSubtotal)}</strong> + productos pendientes de cotización.
                </p>
              )}
            </div>

            {/* Comprobante actual o estado de cotización */}
            <div className="flex-1 bg-white rounded-3xl border border-stone-200/90 p-5 sm:p-6 shadow-soft flex flex-col space-y-4">
              <h2 className="font-serif text-xl font-bold text-forest-900 flex items-center gap-2">
                {isQuotePending ? (
                  <Clock size={20} className="text-yolk-700" />
                ) : (
                  <FileCheck size={20} className="text-yolk-700" />
                )}
                <span>{isQuotePending ? 'Cotización en proceso' : 'Comprobante de pago'}</span>
              </h2>

              {isQuotePending && (
                <div className="rounded-2xl bg-forest-50 border border-forest-100 p-4 space-y-2 text-xs sm:text-sm text-forest-900">
                  <p className="font-bold">Aún no necesitas realizar ningún pago</p>
                  <p className="text-stone-700 leading-relaxed text-justify">
                    Estamos revisando disponibilidad, edad y color de tus productos para confirmarte el monto exacto. Apenas fijemos el total, aquí mismo aparecerá el número de Yape para subir tu comprobante.
                  </p>
                  <p className="text-xs text-stone-600 leading-relaxed text-justify">
                    Si quieres indicar algún detalle adicional, escríbenos en el chat del pedido.
                  </p>
                </div>
              )}

              {isMixedVoucherPendingReview && (
                <div
                  role="status"
                  aria-live="polite"
                  className="rounded-2xl bg-amber-50 border border-amber-200 p-4 space-y-1.5 text-xs sm:text-sm text-amber-950"
                >
                  <p className="font-bold flex items-center gap-2">
                    <Clock size={16} className="text-amber-700 shrink-0" />
                    <span>Comprobante recibido · En validación</span>
                  </p>
                  <p className="text-amber-900 leading-relaxed text-justify">
                    Recibimos tu captura correctamente. Estamos verificando el monto final de tu pedido junto con tu comprobante y te avisaremos por aquí apenas sea validado.
                  </p>
                </div>
              )}

              {voucherUrl && (
                <div className="space-y-2">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={voucherUrl}
                    alt="Comprobante de pago enviado"
                    className="w-full max-h-72 object-contain rounded-2xl bg-cream-100 border border-stone-200"
                  />
                  {order.operation_number && (
                    <p className="text-xs text-stone-600 text-center">
                      N.º de operación: <strong className="font-mono">{order.operation_number}</strong>
                    </p>
                  )}
                </div>
              )}

              {canUploadVoucher && (
                <form onSubmit={handleVoucherUpload} className="space-y-3 pt-2 border-t border-stone-100">
                  {settings && (
                    <div className="rounded-xl bg-cream-100 border border-stone-200 p-3.5 text-xs space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <div>
                          <p className="font-bold text-forest-900">Yape: {settings.yape_number}</p>
                          <p className="text-stone-600">Titular: {settings.yape_holder}</p>
                        </div>
                        <CopyButton value={settings.yape_number} label="Copiar" />
                      </div>
                      {settings.bank_account && (
                        <p className="text-stone-700 pt-1 border-t border-stone-200/70">
                          {settings.bank_name}: <span className="font-mono">{settings.bank_account}</span>
                          {settings.bank_cci ? ` · CCI: ${settings.bank_cci}` : ''}
                        </p>
                      )}
                    </div>
                  )}

                  {hasBankTransfer && (
                    <div className="grid grid-cols-2 gap-2">
                      {(['YAPE', 'TRANSFERENCIA'] as PaymentMethod[]).map((m) => (
                        <button
                          key={m}
                          type="button"
                          onClick={() => setPayMethod(m)}
                          className={`py-2 rounded-xl border text-xs font-semibold cursor-pointer ${
                            effectivePayMethod === m
                              ? 'bg-forest-900 text-white border-forest-900'
                              : 'bg-cream-100 text-forest-900 border-stone-200'
                          }`}
                        >
                          {m === 'YAPE' ? 'Yape' : 'Transferencia'}
                        </button>
                      ))}
                    </div>
                  )}

                  <input
                    type="text"
                    inputMode="numeric"
                    enterKeyHint="done"
                    placeholder="N.º de operación (opcional)"
                    value={opNumber}
                    onChange={(e) => setOpNumber(e.target.value)}
                    className="w-full min-h-[42px] bg-cream-100 border border-stone-200 px-3.5 py-2 rounded-xl text-sm font-mono"
                  />

                  <label className="flex flex-col items-center justify-center gap-1.5 p-4 rounded-xl border-2 border-dashed border-forest-300 bg-forest-50/40 hover:bg-forest-50 cursor-pointer text-center">
                    <Upload size={18} className="text-forest-800" />
                    <span className="text-xs font-semibold text-forest-900">
                      {file ? file.name : 'Seleccionar foto del comprobante'}
                    </span>
                    <input
                      type="file"
                      accept="image/*"
                      required
                      onChange={(e) => {
                        const selected = e.target.files?.[0] ?? null;
                        if (!selected) {
                          setFile(null);
                          return;
                        }
                        if (selected.size > 5 * 1024 * 1024) {
                          setUploadError(
                            'La imagen supera el límite de 5 MB. Toma una captura más ligera e intenta nuevamente.'
                          );
                          setFile(null);
                          setUploadSuccess(false);
                          e.target.value = '';
                          return;
                        }
                        setFile(selected);
                        setUploadError(null);
                        setUploadSuccess(false);
                      }}
                      className="sr-only"
                    />
                  </label>

                  {uploadError && (
                    <div
                      role="alert"
                      className="rounded-xl bg-red-50 border border-red-200 p-3 text-xs text-red-800 flex items-start gap-2"
                    >
                      <AlertCircle size={15} className="shrink-0 mt-0.5 text-red-700" />
                      <span>{uploadError}</span>
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={!file || uploading}
                    className="btn-sheen w-full min-h-[44px] bg-yolk-500 hover:bg-yolk-600 disabled:opacity-60 disabled:cursor-not-allowed text-forest-900 rounded-xl font-bold text-sm inline-flex items-center justify-center gap-2 cursor-pointer"
                  >
                    {uploading && <Loader2 size={15} className="animate-spin" />}
                    <span>
                      {uploading ? 'Subiendo comprobante...' : 'Enviar comprobante para revisión'}
                    </span>
                  </button>

                  {uploadSuccess && (
                    <p className="text-xs font-semibold text-forest-800 text-center">
                      ¡Comprobante recibido! El dueño lo revisará pronto.
                    </p>
                  )}
                </form>
              )}
            </div>
          </div>

          {/* Derecha: Chat en vivo del pedido (altura simétrica con la columna izquierda) */}
          <div className="lg:col-span-6 bg-white rounded-3xl border border-stone-200/90 shadow-soft overflow-hidden flex flex-col h-full min-h-[460px]">
            <div className="px-6 py-4 bg-cream-200 border-b border-stone-200/80 flex items-center justify-between gap-2 shrink-0">
              <div>
                <h2 className="font-serif text-lg font-bold text-forest-900">
                  Mensajes del pedido
                </h2>
                <p className="text-xs text-stone-600">
                  Conversación directa con Granja Jara sobre #{order.code}
                </p>
              </div>
              <a
                href={whatsappHelp}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border border-stone-200 text-xs font-semibold text-forest-900 hover:border-forest-400 shrink-0"
              >
                <MessageCircle size={14} className="text-[#189e4b]" />
                <span>WhatsApp</span>
              </a>
            </div>

            <div className="flex-1 p-5 space-y-3 overflow-y-auto max-h-[420px] lg:max-h-[540px] bg-cream-100/50">
              {(order.order_messages ?? []).length === 0 ? (
                <p className="text-xs text-stone-500 text-center py-10">
                  ¿Tienes alguna duda sobre tu pedido o la entrega? Escribe un mensaje abajo y te responderemos aquí mismo.
                </p>
              ) : (
                (order.order_messages ?? []).map((msg) => {
                  const isAdmin = msg.sender === 'admin';
                  const isOptimistic = msg.id.startsWith('optimistic-');
                  return (
                    <div
                      key={msg.id}
                      className={`flex flex-col ${isAdmin ? 'items-start' : 'items-end'}`}
                    >
                      <div
                        className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed transition-opacity ${
                          isAdmin
                            ? 'bg-white border border-stone-200 text-forest-900 rounded-tl-sm'
                            : 'bg-forest-900 text-white rounded-tr-sm'
                        } ${isOptimistic ? 'opacity-75' : ''}`}
                      >
                        <p className="text-[10px] font-bold uppercase tracking-wider opacity-75 mb-0.5">
                          {isAdmin ? 'Granja Jara' : 'Tú'}
                        </p>
                        <p className="whitespace-pre-wrap break-words text-justify leading-relaxed">
                          {msg.body}
                        </p>
                      </div>
                      <span className="text-[10px] text-stone-400 mt-1 px-1">
                        {isOptimistic ? 'Enviando...' : formatRelativeTime(msg.created_at)}
                      </span>
                    </div>
                  );
                })
              )}
            </div>

            <div className="bg-white border-t border-stone-200">
              {chatError && (
                <div
                  role="alert"
                  className="mx-4 mt-3 rounded-xl bg-red-50 border border-red-200 px-3 py-2 text-xs text-red-800 flex items-start gap-2"
                >
                  <AlertCircle size={15} className="shrink-0 mt-0.5 text-red-700" />
                  <span>{chatError}</span>
                </div>
              )}
              <form
                onSubmit={handleSendMessage}
                className="p-4 flex items-center gap-2"
              >
                <input
                  type="text"
                  enterKeyHint="send"
                  value={msgBody}
                  onChange={(e) => {
                    setMsgBody(e.target.value);
                    if (chatError) setChatError(null);
                  }}
                  placeholder="Escribe un mensaje sobre tu pedido..."
                  className="flex-1 min-h-[44px] bg-cream-100 border border-stone-200 px-4 py-2 rounded-xl text-sm outline-none focus:border-forest-900"
                />
                <button
                  type="submit"
                  disabled={sendingMsg || !msgBody.trim()}
                  aria-label="Enviar mensaje"
                  className="w-11 h-11 rounded-xl bg-forest-900 hover:bg-forest-800 disabled:opacity-50 disabled:cursor-not-allowed text-yolk-500 flex items-center justify-center shrink-0 cursor-pointer transition-colors"
                >
                  {sendingMsg ? (
                    <Loader2 size={17} className="animate-spin" />
                  ) : (
                    <Send size={17} />
                  )}
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
