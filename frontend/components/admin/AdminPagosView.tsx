'use client';

import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  Check,
  Search,
  ZoomIn,
  X,
  Wallet,
  Info,
  AlertCircle,
  CheckCircle2,
  MapPin,
  Phone,
  ShoppingBag,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import AlertDialog from '@/components/ui/AlertDialog';
import {
  adminApproveOrderPayment,
  adminGetSignedVoucherUrl,
  adminNotifyCustomer,
  adminSendMessage,
  adminUpdateOrder,
} from '@/lib/supabase';
import {
  DELIVERY_LABELS,
  PAYMENT_STATUS_META,
  formatPEN,
  formatRelativeTime,
  type OrderRecord,
  type PaymentMethod,
} from '@/lib/types';

function formatPaymentMethodLabel(method: PaymentMethod): string {
  if (method === 'YAPE') return 'Yape';
  if (method === 'TRANSFERENCIA') return 'Transferencia';
  return 'Cotización';
}

interface AdminPagosViewProps {
  orders: OrderRecord[];
  initialOrderId?: string | null;
  onRefresh: () => Promise<void>;
}

type PaymentFilter = 'pendientes' | 'observados' | 'aprobados' | 'todos';
const PAGOS_PAGE_SIZE = 8;

export default function AdminPagosView({
  orders,
  initialOrderId,
  onRefresh,
}: AdminPagosViewProps) {
  const allQueue = orders.filter(
    (o) =>
      o.order_status !== 'cancelled' &&
      (Boolean(o.voucher_path) || o.payment_status === 'pending' || o.payment_status === 'observed')
  );

  const counts = {
    pendientes: allQueue.filter((o) => o.payment_status === 'pending').length,
    observados: allQueue.filter((o) => o.payment_status === 'observed').length,
    aprobados: allQueue.filter((o) => o.payment_status === 'approved').length,
    todos: allQueue.length,
  };

  const [payFilter, setPayFilter] = useState<PaymentFilter>(() => {
    if (initialOrderId) return 'todos';
    return counts.pendientes > 0 ? 'pendientes' : 'todos';
  });
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);

  const queue = allQueue.filter((o) => {
    if (payFilter === 'pendientes' && o.payment_status !== 'pending') return false;
    if (payFilter === 'observados' && o.payment_status !== 'observed') return false;
    if (payFilter === 'aprobados' && o.payment_status !== 'approved') return false;
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      o.code.toLowerCase().includes(q) ||
      o.client_name.toLowerCase().includes(q) ||
      o.client_phone.toLowerCase().includes(q) ||
      (o.operation_number ?? '').toLowerCase().includes(q)
    );
  });

  const totalPages = Math.max(1, Math.ceil(queue.length / PAGOS_PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginatedQueue = queue.slice(
    (safePage - 1) * PAGOS_PAGE_SIZE,
    safePage * PAGOS_PAGE_SIZE
  );

  const [selectedId, setSelectedId] = useState<string | null>(
    initialOrderId ?? queue[0]?.id ?? null
  );
  const [signedCache, setSignedCache] = useState<{ path: string; url: string | null } | null>(null);
  const [zoomOpen, setZoomOpen] = useState(false);
  const [showObserveForm, setShowObserveForm] = useState(false);
  const [observeReason, setObserveReason] = useState('');
  const [approveDialogOpen, setApproveDialogOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const activeOrder =
    queue.find((o) => o.id === selectedId) ?? paginatedQueue[0] ?? queue[0] ?? null;
  const hasValidTotal =
    activeOrder !== null &&
    activeOrder.total_amount !== null &&
    Number(activeOrder.total_amount) > 0;
  const activeFixedSubtotal = (activeOrder?.order_items ?? []).reduce(
    (sum, item) =>
      sum + (item.unit_price !== null ? Number(item.unit_price) * item.quantity : 0),
    0
  );
  const activeVoucherPath = activeOrder?.voucher_path ?? null;
  const voucherUrl =
    activeVoucherPath && signedCache?.path === activeVoucherPath ? signedCache.url : null;
  const loadingImg = Boolean(activeVoucherPath && signedCache?.path !== activeVoucherPath);

  useEffect(() => {
    if (!activeVoucherPath) return;
    let active = true;
    adminGetSignedVoucherUrl(activeVoucherPath)
      .then((url) => {
        if (active) setSignedCache({ path: activeVoucherPath, url });
      })
      .catch(() => {
        if (active) setSignedCache({ path: activeVoucherPath, url: null });
      });

    return () => {
      active = false;
    };
  }, [activeVoucherPath]);

  useEffect(() => {
    if (!zoomOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setZoomOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [zoomOpen]);

  const handleApprove = async () => {
    if (!activeOrder) return;
    if (!hasValidTotal) {
      setApproveDialogOpen(false);
      setErrorMsg(
        'Define primero un monto total válido mayor a S/ 0.00 en la pestaña Pedidos antes de aprobar el pago.'
      );
      return;
    }
    setBusy(true);
    setFeedback(null);
    setErrorMsg(null);
    try {
      const result = await adminApproveOrderPayment(activeOrder.id);
      setApproveDialogOpen(false);
      setFeedback(
        result.already_approved
          ? `El pago de #${activeOrder.code} ya figuraba aprobado en Finanzas.`
          : `Pago de #${activeOrder.code} aprobado y registrado en Finanzas.`
      );
      await onRefresh();
    } catch (err) {
      setApproveDialogOpen(false);
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'No pudimos aprobar el pago. Revisa tu conexión e intenta nuevamente.'
      );
    } finally {
      setBusy(false);
    }
  };

  const handleObserve = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeOrder) return;
    const reason =
      observeReason.trim() ||
      'No pudimos validar el comprobante. Por favor sube una captura más clara.';
    setBusy(true);
    setFeedback(null);
    setErrorMsg(null);
    try {
      await adminUpdateOrder(activeOrder.id, {
        payment_status: 'observed',
        observation_reason: reason,
        unread_admin: false,
      });
      await adminSendMessage(activeOrder.id, `Observación en tu pago: ${reason}`).catch(() => {});
      await adminNotifyCustomer({
        userId: activeOrder.customer_user_id,
        orderId: activeOrder.id,
        orderCode: activeOrder.code,
        kind: 'payment_observed',
        title: `Comprobante observado · #${activeOrder.code}`,
        body: reason,
      }).catch(() => {});
      setShowObserveForm(false);
      setObserveReason('');
      setFeedback(`Se solicitó una nueva captura para #${activeOrder.code}.`);
      await onRefresh();
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'No pudimos enviar la observación. Intenta nuevamente.'
      );
    } finally {
      setBusy(false);
    }
  };

  const phoneClean = activeOrder?.client_phone.replace(/[^0-9]/g, '') ?? '';
  const whatsappClientUrl = phoneClean
    ? `https://wa.me/${phoneClean.startsWith('51') ? phoneClean : `51${phoneClean}`}?text=${encodeURIComponent(
        `Hola ${activeOrder?.client_name ?? ''}, te escribimos de Granja Jara sobre el comprobante de tu pedido #${activeOrder?.code ?? ''}.`
      )}`
    : null;

  return (
    <div className="space-y-4">
      {/* Aviso breve (sin botón Actualizar duplicado; ya vive en la barra superior) */}
      <div className="rounded-2xl bg-forest-50 border border-forest-200/80 px-4 py-3 flex items-center gap-3 text-xs sm:text-sm text-forest-900">
        <span className="w-6 h-6 rounded-full bg-forest-900 text-white flex items-center justify-center shrink-0">
          <Info size={14} />
        </span>
        <span className="text-justify leading-relaxed">
          Verifica que el abono figure en tu Yape o banco antes de aprobar o pedir otra captura.
        </span>
      </div>

      {errorMsg && (
        <div
          role="alert"
          className="rounded-2xl bg-red-50 border border-red-200 px-4 py-3 text-xs sm:text-sm font-semibold text-red-800 flex items-start gap-2"
        >
          <AlertCircle size={16} className="shrink-0 mt-0.5" />
          <span>{errorMsg}</span>
        </div>
      )}

      {feedback && (
        <div className="rounded-2xl bg-yolk-500/20 border border-yolk-500/50 px-4 py-3 text-xs sm:text-sm font-bold text-forest-900 flex items-center gap-2">
          <CheckCircle2 size={16} className="text-forest-900 shrink-0" />
          <span>{feedback}</span>
        </div>
      )}

      {/* Barra de filtros + buscador para escalar con muchos pagos */}
      {allQueue.length > 0 && (
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="grid grid-cols-2 sm:inline-grid sm:grid-cols-4 gap-1.5 bg-white p-1.5 rounded-2xl border border-stone-200/80 shadow-2xs w-full lg:w-auto">
            {(
              [
                { id: 'pendientes', label: 'Por validar', count: counts.pendientes },
                { id: 'observados', label: 'Observados', count: counts.observados },
                { id: 'aprobados', label: 'Aprobados', count: counts.aprobados },
                { id: 'todos', label: 'Todos', count: counts.todos },
              ] as Array<{ id: PaymentFilter; label: string; count: number }>
            ).map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => {
                  setPayFilter(f.id);
                  setPage(1);
                  setSelectedId(null);
                }}
                className={`min-h-[36px] px-3 py-1.5 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap ${
                  payFilter === f.id
                    ? 'bg-forest-900 text-white'
                    : 'text-stone-600 hover:bg-cream-100'
                }`}
              >
                <span>{f.label}</span>
                <span
                  className={`px-1.5 py-0.5 rounded-full text-[10px] font-extrabold tabular-nums ${
                    payFilter === f.id
                      ? 'bg-yolk-500 text-forest-900'
                      : 'bg-stone-100 text-stone-600'
                  }`}
                >
                  {f.count}
                </span>
              </button>
            ))}
          </div>

          <div className="relative w-full lg:w-72 shrink-0">
            <Search
              size={15}
              aria-hidden="true"
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-400"
            />
            <input
              type="search"
              enterKeyHint="search"
              aria-label="Buscar pago por cliente, código o número de operación"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setPage(1);
              }}
              placeholder="Buscar cliente, #GJ u operación..."
              className="w-full min-h-[40px] bg-white border border-stone-200 pl-9 pr-4 py-2 rounded-full text-xs sm:text-sm outline-none focus:border-forest-900"
            />
          </div>
        </div>
      )}

      {queue.length === 0 ? (
        <div className="bg-white rounded-[26px] border border-stone-200/90 p-10 text-center space-y-2 shadow-2xs">
          <Wallet size={32} className="mx-auto text-forest-700/50" />
          <p className="font-serif text-xl font-bold text-forest-900">
            {allQueue.length === 0
              ? 'No hay comprobantes pendientes'
              : 'Sin pagos en este filtro'}
          </p>
          <p className="text-xs sm:text-sm text-stone-500 max-w-sm mx-auto text-justify sm:text-center leading-relaxed">
            {allQueue.length === 0
              ? 'Cuando un cliente suba una captura de Yape, aparecerá aquí lista para aprobar u observar.'
              : 'Prueba cambiando de pestaña o borrando el texto de búsqueda.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Lista paginada vertical en móvil/PC y 2 col en tablet (escala a cientos de pagos) */}
          <div className="lg:col-span-5 xl:col-span-4 space-y-2.5 lg:sticky lg:top-[84px] min-w-0">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2.5 max-h-[260px] sm:max-h-none overflow-y-auto lg:max-h-[calc(100vh-200px)] pr-0.5">
              {paginatedQueue.map((order) => {
                const active = order.id === activeOrder?.id;
                const badge = PAYMENT_STATUS_META[order.payment_status];
                return (
                  <button
                    key={order.id}
                    type="button"
                    onClick={() => {
                      setSelectedId(order.id);
                      setShowObserveForm(false);
                      setObserveReason('');
                      setFeedback(null);
                      setErrorMsg(null);
                    }}
                    className={`w-full rounded-[20px] border p-3.5 text-left transition-[transform,background-color,border-color,color] duration-150 active:scale-[0.98] cursor-pointer ${
                      active
                        ? 'bg-forest-900 text-white border-forest-900 shadow-soft'
                        : 'bg-white text-forest-900 border-stone-200/90 hover:border-forest-300'
                    }`}
                  >
                    <div className="flex items-baseline justify-between gap-3">
                      <span className="font-mono text-xs font-bold truncate">
                        #{order.code} · {formatPaymentMethodLabel(order.payment_method)}
                      </span>
                      <span className="font-serif text-base font-bold tabular-nums shrink-0">
                        {formatPEN(order.total_amount)}
                      </span>
                    </div>
                    <p className="text-sm font-semibold mt-0.5 truncate">{order.client_name}</p>
                    <div className="flex items-center justify-between gap-2 mt-2 text-[11px]">
                      <span
                        className={`px-2 py-0.5 rounded-full font-semibold ${
                          active
                            ? 'bg-yolk-500/20 text-yolk-500'
                            : badge.tone === 'success'
                            ? 'bg-forest-50 text-forest-800'
                            : badge.tone === 'error'
                            ? 'bg-red-50 text-red-700'
                            : 'bg-amber-50 text-amber-800'
                        }`}
                      >
                        {badge.label}
                      </span>
                      <span className={active ? 'text-sage-200' : 'text-stone-400'}>
                        {formatRelativeTime(order.updated_at)}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>

            {totalPages > 1 && (
              <div className="bg-white rounded-2xl border border-stone-200/90 px-3 py-2 flex items-center justify-between gap-2 text-xs">
                <button
                  type="button"
                  disabled={safePage <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-cream-100 hover:bg-cream-200 disabled:opacity-45 font-bold text-forest-900 cursor-pointer"
                >
                  <ChevronLeft size={14} />
                  <span>Ant.</span>
                </button>
                <span className="font-semibold text-stone-600 tabular-nums">
                  Pág. {safePage} de {totalPages}
                </span>
                <button
                  type="button"
                  disabled={safePage >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-cream-100 hover:bg-cream-200 disabled:opacity-45 font-bold text-forest-900 cursor-pointer"
                >
                  <span>Sig.</span>
                  <ChevronRight size={14} />
                </button>
              </div>
            )}
          </div>

          {/* Panel de comprobante + evidencia completa del pedido */}
          {activeOrder && (
            <div className="lg:col-span-7 xl:col-span-8 min-w-0">
              <div className="bg-white rounded-[26px] border border-stone-200/90 shadow-soft p-5 sm:p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-stone-100">
                  <div className="min-w-0">
                    <p className="text-xs font-bold uppercase tracking-wider text-stone-400">
                      Pedido #{activeOrder.code} · {formatPaymentMethodLabel(activeOrder.payment_method)}
                    </p>
                    <p className="text-sm sm:text-base font-bold text-forest-900 truncate">
                      {activeOrder.client_name} · {activeOrder.client_phone}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {whatsappClientUrl && (
                      <a
                        href={whatsappClientUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-cream-100 hover:bg-cream-200 border border-stone-200 text-forest-900 text-xs font-bold transition-colors"
                      >
                        <Phone size={13} className="text-[#189e4b]" />
                        <span>WhatsApp</span>
                      </a>
                    )}
                    {voucherUrl && (
                      <button
                        type="button"
                        onClick={() => setZoomOpen(true)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-forest-50 hover:bg-forest-100 text-forest-900 border border-forest-200 text-xs font-bold cursor-pointer transition-[transform,background-color] duration-150 active:scale-[0.97]"
                      >
                        <ZoomIn size={14} />
                        <span>Ampliar</span>
                      </button>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
                  {/* Marco del comprobante */}
                  <div className="xl:col-span-6 rounded-3xl bg-gradient-to-b from-cream-100 to-cream-200/70 border border-stone-200/90 p-4 flex flex-col items-center justify-center text-center min-h-[260px] xl:min-h-[360px]">
                    {loadingImg ? (
                      <div
                        aria-busy="true"
                        aria-label="Cargando comprobante privado"
                        className="w-full max-w-[260px] space-y-3"
                      >
                        <div className="w-full h-64 rounded-2xl skeleton-shimmer" />
                        <p className="text-xs text-stone-500">Cargando comprobante privado...</p>
                      </div>
                    ) : voucherUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={voucherUrl}
                        alt={`Comprobante del pedido ${activeOrder.code}`}
                        onClick={() => setZoomOpen(true)}
                        className="max-h-[380px] xl:max-h-[430px] w-auto max-w-full object-contain rounded-2xl shadow-md cursor-zoom-in"
                      />
                    ) : (
                      <p className="text-xs text-stone-500 px-6">
                        El cliente aún no subió imagen de comprobante para este pedido.
                      </p>
                    )}
                  </div>

                  {/* Monto + acciones + resumen de productos y envío */}
                  <div className="xl:col-span-6 space-y-4">
                    <div className="rounded-2xl bg-cream-100/80 border border-stone-200/80 p-4 sm:p-5 text-center xl:text-left space-y-1.5">
                      <p className="text-xs font-semibold text-stone-500">Monto del pedido</p>
                      <p className="font-serif text-3xl sm:text-4xl font-bold text-forest-900 tabular-nums">
                        {formatPEN(activeOrder.total_amount)}
                      </p>
                      {activeOrder.total_amount === null && activeFixedSubtotal > 0 && (
                        <p className="text-xs font-semibold text-amber-900 bg-amber-50 border border-amber-200/80 rounded-xl px-3 py-1.5 inline-flex items-center gap-1.5">
                          <span>
                            Subtotal referencial de ítems con precio fijo:{' '}
                            <strong className="font-mono tabular-nums">
                              {formatPEN(activeFixedSubtotal)}
                            </strong>
                          </span>
                        </p>
                      )}
                      <p className="text-xs text-stone-600 pt-1">
                        N.º de operación:{' '}
                        <span className="font-mono font-bold text-forest-900">
                          {activeOrder.operation_number || 'No indicado'}
                        </span>
                      </p>
                      <p className="text-xs text-stone-500">
                        Estado:{' '}
                        <span className="font-bold text-forest-900">
                          {PAYMENT_STATUS_META[activeOrder.payment_status].label}
                        </span>
                      </p>
                    </div>

                    {activeOrder.payment_status !== 'approved' && (
                      <div className="space-y-2.5">
                        <div className="grid grid-cols-2 gap-3">
                          <button
                            type="button"
                            disabled={busy || !hasValidTotal}
                            onClick={() => {
                              if (hasValidTotal) setApproveDialogOpen(true);
                            }}
                            className="min-h-[48px] px-3 bg-forest-900 hover:bg-forest-800 disabled:opacity-55 disabled:cursor-not-allowed text-white rounded-2xl font-bold text-xs sm:text-sm flex items-center justify-center gap-2 cursor-pointer shadow-soft transition-[transform,background-color] duration-150 active:scale-[0.97]"
                          >
                            <Check size={17} strokeWidth={2.6} className="text-yolk-500 shrink-0" />
                            <span>{busy ? 'Guardando...' : 'Aprobar pago'}</span>
                          </button>

                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => setShowObserveForm((v) => !v)}
                            className="min-h-[48px] px-3 bg-yolk-500 hover:bg-yolk-600 disabled:opacity-60 text-forest-900 rounded-2xl font-bold text-xs sm:text-sm flex items-center justify-center gap-2 cursor-pointer shadow-vibrant transition-[transform,background-color] duration-150 active:scale-[0.97]"
                          >
                            <Search size={16} strokeWidth={2.4} className="shrink-0" />
                            <span>Pedir otra captura</span>
                          </button>
                        </div>

                        {!hasValidTotal && (
                          <p
                            role="note"
                            className="rounded-xl bg-amber-50 border border-amber-200 px-3 py-2 text-xs text-amber-900 flex items-start gap-2 leading-relaxed"
                          >
                            <AlertCircle size={14} className="shrink-0 mt-0.5 text-amber-700" />
                            <span>
                              Define primero un monto total mayor a S/ 0.00 en la pestaña{' '}
                              <strong className="font-bold">Pedidos</strong> antes de aprobar este pago.
                            </span>
                          </p>
                        )}
                      </div>
                    )}

                    {showObserveForm && (
                      <form
                        onSubmit={handleObserve}
                        className="rounded-2xl bg-amber-50 border border-amber-200 p-4 space-y-3"
                      >
                        <p className="text-xs font-bold text-amber-950">
                          Motivo de la observación (lo verá el cliente):
                        </p>
                        <div className="flex flex-wrap gap-1.5">
                          {[
                            'Captura borrosa o cortada',
                            'El monto no coincide',
                            'Aún no figura el abono en cuenta',
                          ].map((preset) => (
                            <button
                              key={preset}
                              type="button"
                              onClick={() => setObserveReason(preset)}
                              className="px-2.5 py-1 rounded-full bg-white border border-amber-300 text-[11px] font-semibold text-amber-900 hover:bg-amber-100 cursor-pointer active:scale-95 transition-transform"
                            >
                              {preset}
                            </button>
                          ))}
                        </div>
                        <input
                          type="text"
                          required
                          aria-label="Indicación para el cliente"
                          value={observeReason}
                          onChange={(e) => setObserveReason(e.target.value)}
                          placeholder="Escribe la indicación para el cliente..."
                          className="w-full min-h-[42px] bg-white border border-amber-300 px-3 py-2 rounded-xl text-sm text-stone-800 outline-none focus:border-amber-700"
                        />
                        <button
                          type="submit"
                          disabled={busy}
                          className="w-full min-h-[42px] bg-amber-700 hover:bg-amber-800 text-white rounded-xl font-bold text-xs cursor-pointer active:scale-[0.98] transition-transform"
                        >
                          Enviar observación al cliente
                        </button>
                      </form>
                    )}

                    {/* Evidencia contextual del pedido: qué está pagando y a dónde se envía */}
                    <div className="rounded-2xl bg-white border border-stone-200/90 p-4 space-y-3">
                      <p className="text-xs font-bold uppercase tracking-wider text-stone-400 flex items-center gap-1.5">
                        <ShoppingBag size={13} className="text-forest-800" />
                        <span>Detalle que respalda este pago</span>
                      </p>

                      {(activeOrder.order_items ?? []).length > 0 && (
                        <ul className="space-y-1.5 text-xs text-stone-700 divide-y divide-stone-100">
                          {(activeOrder.order_items ?? []).map((item) => (
                            <li
                              key={item.id}
                              className="pt-1.5 first:pt-0 flex items-center justify-between gap-2"
                            >
                              <span className="truncate font-medium">
                                <strong className="text-forest-900">{item.quantity} ×</strong>{' '}
                                {item.product_name}
                                {item.variant_label ? ` (${item.variant_label})` : ''}
                              </span>
                              <span className="font-mono font-bold text-forest-900 shrink-0 tabular-nums">
                                {item.unit_price !== null
                                  ? formatPEN(Number(item.unit_price) * item.quantity)
                                  : 'A cotizar'}
                              </span>
                            </li>
                          ))}
                        </ul>
                      )}

                      <div className="pt-2 border-t border-stone-100 text-xs text-stone-600 flex items-start gap-2">
                        <MapPin size={14} className="text-forest-800 shrink-0 mt-0.5" />
                        <p className="leading-snug">
                          <strong className="text-forest-900">
                            {DELIVERY_LABELS[activeOrder.delivery_method].label}
                          </strong>
                          {activeOrder.client_address ? ` · ${activeOrder.client_address}` : ''}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Lightbox renderizado en document.body vía portal para evitar recorte por transform */}
      {zoomOpen &&
        voucherUrl &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Comprobante ampliado"
            onClick={() => setZoomOpen(false)}
            className="fixed inset-0 z-[120] bg-black/88 backdrop-blur-xs p-4 sm:p-8 flex items-center justify-center animate-backdrop-in"
          >
            <button
              type="button"
              onClick={() => setZoomOpen(false)}
              aria-label="Cerrar ampliación"
              className="fixed top-4 right-4 sm:top-6 sm:right-6 z-[130] w-11 h-11 rounded-full bg-white hover:bg-cream-100 text-forest-900 shadow-xl flex items-center justify-center cursor-pointer active:scale-95 transition-transform"
            >
              <X size={22} />
            </button>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={voucherUrl}
              alt="Comprobante ampliado"
              onClick={(e) => e.stopPropagation()}
              className="max-h-[86vh] max-w-[92vw] w-auto h-auto object-contain rounded-2xl shadow-2xl animate-popover"
            />
          </div>,
          document.body
        )}
      <AlertDialog
        open={approveDialogOpen && Boolean(activeOrder)}
        tone="primary"
        title="¿Confirmar aprobación del pago?"
        description="El pedido pasará a preparación, el cliente recibirá una notificación y el monto se registrará automáticamente en Finanzas."
        details={
          activeOrder && (
            <>
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono font-bold text-forest-900">
                  Pedido #{activeOrder.code}
                </span>
                <span className="font-mono font-extrabold text-forest-900 text-sm">
                  {formatPEN(activeOrder.total_amount)}
                </span>
              </div>
              <p className="text-stone-600">
                Cliente: <strong className="text-forest-900">{activeOrder.client_name}</strong>
              </p>
              <p className="text-stone-600">
                Medio:{' '}
                <strong className="text-forest-900">
                  {formatPaymentMethodLabel(activeOrder.payment_method)}
                </strong>
                {activeOrder.operation_number
                  ? ` · Op. ${activeOrder.operation_number}`
                  : ''}
              </p>
            </>
          )
        }
        confirmLabel="Sí, aprobar pago"
        cancelLabel="Revisar de nuevo"
        busy={busy}
        onConfirm={handleApprove}
        onCancel={() => setApproveDialogOpen(false)}
      />
    </div>
  );
}
