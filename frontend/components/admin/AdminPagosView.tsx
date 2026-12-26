'use client';

import { useEffect, useState } from 'react';
import {
  Check,
  Search,
  ZoomIn,
  X,
  Wallet,
  Info,
  RefreshCw,
} from 'lucide-react';
import {
  adminCreateLedgerEntry,
  adminGetSignedVoucherUrl,
  adminNotifyCustomer,
  adminSendMessage,
  adminUpdateOrder,
} from '@/lib/supabase';
import { DEMO_VOUCHER_MAP } from '@/lib/demo-data';
import {
  PAYMENT_STATUS_META,
  formatPEN,
  formatRelativeTime,
  type OrderRecord,
} from '@/lib/types';

interface AdminPagosViewProps {
  orders: OrderRecord[];
  initialOrderId?: string | null;
  onRefresh: () => Promise<void>;
}

export default function AdminPagosView({
  orders,
  initialOrderId,
  onRefresh,
}: AdminPagosViewProps) {
  const queue = orders.filter(
    (o) =>
      o.order_status !== 'cancelled' &&
      (Boolean(o.voucher_path) || o.payment_status === 'pending' || o.payment_status === 'observed')
  );

  const [selectedId, setSelectedId] = useState<string | null>(
    initialOrderId ?? queue[0]?.id ?? null
  );
  const [signedCache, setSignedCache] = useState<{ path: string; url: string | null } | null>(null);
  const [zoomOpen, setZoomOpen] = useState(false);
  const [showObserveForm, setShowObserveForm] = useState(false);
  const [observeReason, setObserveReason] = useState('');
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const activeOrder = queue.find((o) => o.id === selectedId) ?? queue[0] ?? null;
  const activeVoucherPath = activeOrder?.voucher_path ?? null;
  const demoVoucherUrl =
    activeVoucherPath && activeVoucherPath in DEMO_VOUCHER_MAP
      ? DEMO_VOUCHER_MAP[activeVoucherPath]
      : null;
  const voucherUrl =
    demoVoucherUrl ??
    (activeVoucherPath && signedCache?.path === activeVoucherPath ? signedCache.url : null);
  const loadingImg = Boolean(
    activeVoucherPath && !demoVoucherUrl && signedCache?.path !== activeVoucherPath
  );

  useEffect(() => {
    if (!activeVoucherPath || activeVoucherPath in DEMO_VOUCHER_MAP) return;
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

  const handleApprove = async () => {
    if (!activeOrder) return;
    if (activeOrder.id.startsWith('demo-')) {
      setFeedback(`Simulación: el pago de #${activeOrder.code} quedaría aprobado y registrado en Finanzas.`);
      return;
    }
    setBusy(true);
    setFeedback(null);
    try {
      await adminUpdateOrder(activeOrder.id, {
        payment_status: 'approved',
        order_status:
          activeOrder.order_status === 'new' ? 'to_dispatch' : activeOrder.order_status,
        observation_reason: null,
        unread_admin: false,
      });

      if (activeOrder.total_amount && Number(activeOrder.total_amount) > 0) {
        await adminCreateLedgerEntry({
          entry_type: 'venta',
          concept: `Pedido #${activeOrder.code} · ${activeOrder.client_name}`,
          payment_method: activeOrder.payment_method,
          amount: Number(activeOrder.total_amount),
          order_id: activeOrder.id,
          notes: activeOrder.operation_number ? `Op. ${activeOrder.operation_number}` : '',
        }).catch(() => {});
      }

      await adminSendMessage(
        activeOrder.id,
        '¡Pago verificado y aprobado! Ya estamos preparando tu pedido para la entrega.'
      ).catch(() => {});
      await adminNotifyCustomer({
        userId: activeOrder.customer_user_id,
        orderId: activeOrder.id,
        orderCode: activeOrder.code,
        kind: 'payment_approved',
        title: `Pago aprobado · Pedido #${activeOrder.code}`,
        body: 'Tu comprobante fue validado por Granja Jara. Estamos preparando tu entrega.',
      }).catch(() => {});

      setFeedback(`Pago de #${activeOrder.code} aprobado correctamente.`);
      await onRefresh();
    } finally {
      setBusy(false);
    }
  };

  const handleObserve = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeOrder) return;
    if (activeOrder.id.startsWith('demo-')) {
      setShowObserveForm(false);
      setObserveReason('');
      setFeedback(`Simulación: se enviaría la observación al cliente del pedido #${activeOrder.code}.`);
      return;
    }
    const reason =
      observeReason.trim() ||
      'No pudimos validar el comprobante. Por favor sube una captura más clara.';
    setBusy(true);
    setFeedback(null);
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
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* Encabezado Tablet / PC */}
      <div className="hidden md:flex items-end justify-between gap-3">
        <div>
          <h1 className="font-serif text-2xl lg:text-3xl font-bold text-forest-900 leading-tight">
            Validación de Pagos
          </h1>
          <p className="text-xs sm:text-sm text-stone-500 mt-0.5">
            Verifica que el dinero haya llegado a tu Yape o banco antes de aprobar.
          </p>
        </div>
        <button
          type="button"
          onClick={() => onRefresh()}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-stone-200 hover:border-forest-300 text-xs font-semibold text-forest-900 cursor-pointer transition-colors shrink-0"
        >
          <RefreshCw size={14} />
          <span>Actualizar</span>
        </button>
      </div>

      {/* Aviso superior verde suave (idéntico al mockup) */}
      <div className="rounded-2xl bg-forest-50 border border-forest-200/80 px-4 py-3 flex items-center gap-3 text-xs sm:text-sm text-forest-900">
        <span className="w-6 h-6 rounded-full bg-forest-900 text-white flex items-center justify-center shrink-0">
          <Info size={14} />
        </span>
        <span>
          Verifica que el pago haya llegado y luego aprueba o solicita otra captura.
        </span>
      </div>

      {feedback && (
        <div className="rounded-2xl bg-yolk-500/20 border border-yolk-500/50 px-4 py-3 text-xs sm:text-sm font-bold text-forest-900">
          {feedback}
        </div>
      )}

      {queue.length === 0 ? (
        <div className="bg-white rounded-[26px] border border-stone-200/90 p-10 text-center space-y-2 shadow-2xs">
          <Wallet size={32} className="mx-auto text-forest-700/50" />
          <p className="font-serif text-xl font-bold text-forest-900">
            No hay comprobantes pendientes
          </p>
          <p className="text-xs sm:text-sm text-stone-500 max-w-sm mx-auto">
            Cuando un cliente suba una captura de Yape o transferencia, aparecerá aquí lista para aprobar u observar.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Selector horizontal en móvil / Grid 2 col en tablet / Lista lateral sticky en PC */}
          <div className="lg:col-span-5 xl:col-span-4 flex sm:grid sm:grid-cols-2 lg:flex lg:flex-col gap-2.5 overflow-x-auto sm:overflow-visible pb-1 sm:pb-0 lg:sticky lg:top-[84px] lg:max-h-[calc(100vh-108px)] lg:overflow-y-auto lg:pr-1 min-w-0">
            {queue.map((order) => {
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
                  }}
                  className={`min-w-[230px] sm:min-w-0 sm:w-full rounded-[22px] border p-3.5 text-left transition-[transform,background-color,border-color,color] duration-150 active:scale-[0.98] cursor-pointer shrink-0 ${
                    active
                      ? 'bg-forest-900 text-white border-forest-900 shadow-soft'
                      : 'bg-white text-forest-900 border-stone-200/90 hover:border-forest-300'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-bold truncate">
                      #{order.code} · {order.payment_method}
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

          {/* Panel de comprobante: en PC (xl+) imagen a la izquierda y datos + acciones a la derecha */}
          {activeOrder && (
            <div className="lg:col-span-7 xl:col-span-8 min-w-0">
              <div className="bg-white rounded-[26px] border border-stone-200/90 shadow-soft p-5 sm:p-6 space-y-4">
                {/* Encabezado limpio */}
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-stone-100">
                  <div className="min-w-0">
                    <p className="text-xs font-bold uppercase tracking-wider text-stone-400">
                      Pedido #{activeOrder.code} · {activeOrder.payment_method}
                    </p>
                    <p className="text-sm sm:text-base font-bold text-forest-900 truncate">
                      {activeOrder.client_name} · {activeOrder.client_phone}
                    </p>
                  </div>
                  {voucherUrl && (
                    <button
                      type="button"
                      onClick={() => setZoomOpen(true)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-forest-50 hover:bg-forest-100 text-forest-900 border border-forest-200 text-xs font-bold cursor-pointer transition-colors shrink-0"
                    >
                      <ZoomIn size={14} />
                      <span>Ampliar</span>
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
                  {/* Marco del comprobante */}
                  <div className="xl:col-span-6 rounded-3xl bg-gradient-to-b from-cream-100 to-cream-200/70 border border-stone-200/90 p-4 flex flex-col items-center justify-center text-center min-h-[260px] xl:min-h-[340px]">
                    {loadingImg ? (
                      <p className="text-xs text-stone-500">Cargando comprobante privado...</p>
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

                  {/* Resumen de monto + botones Aprobar / Observar */}
                  <div className="xl:col-span-6 space-y-4 flex flex-col justify-between">
                    <div className="rounded-2xl bg-cream-100/80 border border-stone-200/80 p-4 sm:p-5 text-center xl:text-left space-y-1.5">
                      <p className="text-xs font-semibold text-stone-500">Monto del pedido</p>
                      <p className="font-serif text-3xl sm:text-4xl font-bold text-forest-900 tabular-nums">
                        {formatPEN(activeOrder.total_amount)}
                      </p>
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
                      <div className="grid grid-cols-2 gap-3">
                        <button
                          type="button"
                          disabled={busy}
                          onClick={handleApprove}
                          className="btn-sheen min-h-[50px] px-3 bg-forest-900 hover:bg-forest-800 disabled:opacity-60 text-white rounded-2xl font-bold text-xs sm:text-sm flex items-center justify-center gap-2 cursor-pointer shadow-soft"
                        >
                          <Check size={17} strokeWidth={2.6} className="text-yolk-500 shrink-0" />
                          <span>{busy ? 'Guardando...' : 'Aprobar Pago'}</span>
                        </button>

                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => setShowObserveForm((v) => !v)}
                          className="btn-sheen min-h-[50px] px-3 bg-yolk-500 hover:bg-yolk-600 disabled:opacity-60 text-forest-900 rounded-2xl font-bold text-xs sm:text-sm flex items-center justify-center gap-2 cursor-pointer shadow-vibrant"
                        >
                          <Search size={16} strokeWidth={2.4} className="shrink-0" />
                          <span>Observar</span>
                        </button>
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
                              className="px-2.5 py-1 rounded-full bg-white border border-amber-300 text-[11px] font-semibold text-amber-900 hover:bg-amber-100 cursor-pointer"
                            >
                              {preset}
                            </button>
                          ))}
                        </div>
                        <input
                          type="text"
                          required
                          value={observeReason}
                          onChange={(e) => setObserveReason(e.target.value)}
                          placeholder="Escribe la indicación para el cliente..."
                          className="w-full min-h-[42px] bg-white border border-amber-300 px-3 py-2 rounded-xl text-sm text-stone-800"
                        />
                        <button
                          type="submit"
                          disabled={busy}
                          className="w-full min-h-[42px] bg-amber-700 hover:bg-amber-800 text-white rounded-xl font-bold text-xs cursor-pointer"
                        >
                          Enviar observación al cliente
                        </button>
                      </form>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Lightbox de ampliación */}
      {zoomOpen && voucherUrl && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Comprobante ampliado"
          onClick={() => setZoomOpen(false)}
          className="fixed inset-0 z-[100] bg-black/85 p-4 flex items-center justify-center"
        >
          <button
            type="button"
            onClick={() => setZoomOpen(false)}
            aria-label="Cerrar ampliación"
            className="fixed top-4 right-4 w-11 h-11 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center cursor-pointer"
          >
            <X size={22} />
          </button>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={voucherUrl}
            alt="Comprobante ampliado"
            onClick={(e) => e.stopPropagation()}
            className="max-h-[90vh] max-w-[94vw] object-contain rounded-2xl shadow-2xl"
          />
        </div>
      )}
    </div>
  );
}
