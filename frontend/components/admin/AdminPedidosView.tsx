'use client';

import { useEffect, useState } from 'react';
import {
  Phone,
  Truck,
  Store,
  Send,
  Wallet,
  MessageSquare,
  ArrowLeft,
  CheckCircle2,
  MapPin,
  Save,
  ExternalLink,
} from 'lucide-react';
import {
  adminMarkMessagesRead,
  adminSendMessage,
  adminUpdateOrder,
} from '@/lib/supabase';
import {
  DELIVERY_LABELS,
  ORDER_STATUS_META,
  PAYMENT_STATUS_META,
  formatPEN,
  formatRelativeTime,
  type DeliveryMethod,
  type OrderRecord,
} from '@/lib/types';

interface AdminPedidosViewProps {
  orders: OrderRecord[];
  initialOrderId?: string | null;
  onRefresh: () => Promise<void>;
  onOpenPayment: (orderId: string) => void;
}

type InboxFilter = 'todos' | 'pagos' | 'por_enviar' | 'enviados' | 'mensajes';

export default function AdminPedidosView({
  orders,
  initialOrderId,
  onRefresh,
  onOpenPayment,
}: AdminPedidosViewProps) {
  const [filter, setFilter] = useState<InboxFilter>('todos');
  const [selectedId, setSelectedId] = useState<string | null>(initialOrderId ?? orders[0]?.id ?? null);
  const [mobileDetailOpen, setMobileDetailOpen] = useState<boolean>(Boolean(initialOrderId));

  // Borradores por pedido (evita setState síncrono en useEffect)
  const [orderEdits, setOrderEdits] = useState<
    Record<
      string,
      { quoteInput?: string; agency?: DeliveryMethod; guide?: string; agencyNote?: string }
    >
  >({});
  const [replyText, setReplyText] = useState('');
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const filtered = orders.filter((o) => {
    if (filter === 'pagos') return o.payment_status === 'pending' || o.payment_status === 'observed';
    if (filter === 'por_enviar') return o.order_status === 'new' || o.order_status === 'to_dispatch';
    if (filter === 'enviados') return o.order_status === 'dispatched';
    if (filter === 'mensajes') return (o.order_messages?.length ?? 0) > 0;
    return true;
  });

  const activeOrder =
    filtered.find((o) => o.id === selectedId) ??
    orders.find((o) => o.id === selectedId) ??
    filtered[0] ??
    null;

  const currentEdit = activeOrder ? orderEdits[activeOrder.id] ?? {} : {};
  const quoteInput =
    currentEdit.quoteInput ??
    (activeOrder && activeOrder.total_amount !== null ? String(activeOrder.total_amount) : '');
  const agency: DeliveryMethod =
    currentEdit.agency ?? activeOrder?.delivery_method ?? 'ESTABLECIMIENTO';
  const guide = currentEdit.guide ?? activeOrder?.agency_guide ?? '';
  const agencyNote = currentEdit.agencyNote ?? activeOrder?.agency_note ?? '';

  const patchCurrentEdit = (
    patch: Partial<{
      quoteInput: string;
      agency: DeliveryMethod;
      guide: string;
      agencyNote: string;
    }>
  ) => {
    if (!activeOrder) return;
    setOrderEdits((prev) => ({
      ...prev,
      [activeOrder.id]: { ...(prev[activeOrder.id] ?? {}), ...patch },
    }));
  };

  useEffect(() => {
    if (!activeOrder) return;
    const hasUnread =
      activeOrder.unread_admin ||
      (activeOrder.order_messages ?? []).some((m) => m.sender === 'client' && !m.read_by_admin);
    if (hasUnread) {
      adminMarkMessagesRead(activeOrder.id)
        .then(() => onRefresh())
        .catch(() => {});
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeOrder?.id]);

  const handleSaveQuote = async () => {
    if (!activeOrder) return;
    const numeric = Number(quoteInput);
    if (Number.isNaN(numeric) || numeric < 0) return;
    setBusy(true);
    setFeedback(null);
    try {
      await adminUpdateOrder(activeOrder.id, {
        total_amount: numeric,
        payment_status:
          activeOrder.payment_status === 'quote_requested'
            ? 'pending'
            : activeOrder.payment_status,
      });
      await adminSendMessage(
        activeOrder.id,
        `El monto total confirmado de tu pedido #${activeOrder.code} es ${formatPEN(numeric)}. Ya puedes subir tu comprobante de Yape o transferencia aquí.`
      ).catch(() => {});
      setFeedback('Monto actualizado y notificado al cliente en el chat.');
      await onRefresh();
    } finally {
      setBusy(false);
    }
  };

  const handleMarkDispatched = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeOrder) return;
    setBusy(true);
    setFeedback(null);
    try {
      await adminUpdateOrder(activeOrder.id, {
        delivery_method: agency,
        agency_guide: guide.trim(),
        agency_note: agencyNote.trim(),
        order_status: 'dispatched',
        unread_admin: false,
      });

      const dispatchMsg =
        agency === 'ESTABLECIMIENTO'
          ? `Tu pedido #${activeOrder.code} está listo para retiro en nuestro establecimiento en Jumbilla.${agencyNote.trim() ? ` Nota: ${agencyNote.trim()}` : ''}`
          : `Tu pedido #${activeOrder.code} fue despachado por ${DELIVERY_LABELS[agency].label}.${guide.trim() ? ` Guía/boleta: ${guide.trim()}.` : ''}${agencyNote.trim() ? ` ${agencyNote.trim()}` : ''}`;

      await adminSendMessage(activeOrder.id, dispatchMsg).catch(() => {});
      setFeedback(`Pedido #${activeOrder.code} marcado como enviado.`);
      await onRefresh();
    } finally {
      setBusy(false);
    }
  };

  const handleSendReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeOrder || !replyText.trim()) return;
    setBusy(true);
    try {
      await adminSendMessage(activeOrder.id, replyText);
      setReplyText('');
      await onRefresh();
    } finally {
      setBusy(false);
    }
  };

  const phoneClean = activeOrder?.client_phone.replace(/[^0-9]/g, '') ?? '';
  const whatsappClientUrl = phoneClean
    ? `https://wa.me/${phoneClean.startsWith('51') ? phoneClean : `51${phoneClean}`}?text=${encodeURIComponent(
        `Hola ${activeOrder?.client_name ?? ''}, te escribimos de Granja Jara por tu pedido #${activeOrder?.code ?? ''}.`
      )}`
    : null;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-forest-900">
            Pedidos y mensajes
          </h1>
          <p className="text-xs sm:text-sm text-stone-600">
            Bandeja privada del negocio: pedidos, despachos ETSA/Framel y chat por pedido.
          </p>
        </div>
        <span className="text-xs font-semibold text-stone-500">
          {filtered.length} {filtered.length === 1 ? 'pedido' : 'pedidos'}
        </span>
      </div>

      {/* Filtros horizontales */}
      <div className="flex flex-wrap gap-2">
        {(
          [
            { id: 'todos', label: `Todos (${orders.length})` },
            {
              id: 'pagos',
              label: `Pagos (${orders.filter((o) => o.payment_status === 'pending' || o.payment_status === 'observed').length})`,
            },
            {
              id: 'por_enviar',
              label: `Por enviar (${orders.filter((o) => o.order_status === 'new' || o.order_status === 'to_dispatch').length})`,
            },
            {
              id: 'mensajes',
              label: `Chat (${orders.filter((o) => (o.order_messages?.length ?? 0) > 0).length})`,
            },
            {
              id: 'enviados',
              label: `Enviados (${orders.filter((o) => o.order_status === 'dispatched').length})`,
            },
          ] as Array<{ id: InboxFilter; label: string }>
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setFilter(tab.id)}
            className={`px-3.5 py-2 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
              filter === tab.id
                ? 'bg-forest-900 text-white border-forest-900'
                : 'bg-white text-stone-700 border-stone-200 hover:border-forest-300'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="bg-white rounded-3xl border border-stone-200/90 p-10 text-center text-sm text-stone-500">
          No hay pedidos en esta vista por ahora.
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Columna izquierda: Lista de pedidos (en móvil se oculta cuando se abre un detalle) */}
          <div
            className={`lg:col-span-5 space-y-3 ${
              mobileDetailOpen ? 'hidden lg:block' : 'block'
            }`}
          >
            {filtered.map((order) => {
              const active = order.id === activeOrder?.id;
              const unreadMsgs = (order.order_messages ?? []).filter(
                (m) => m.sender === 'client' && !m.read_by_admin
              ).length;
              const payMeta = PAYMENT_STATUS_META[order.payment_status];
              const ordMeta = ORDER_STATUS_META[order.order_status];
              const lastMsg = order.order_messages?.[order.order_messages.length - 1];

              return (
                <button
                  key={order.id}
                  type="button"
                  onClick={() => {
                    setSelectedId(order.id);
                    setMobileDetailOpen(true);
                    setFeedback(null);
                  }}
                  className={`w-full rounded-2xl border p-4 text-left space-y-2.5 transition-colors cursor-pointer ${
                    active
                      ? 'bg-forest-900 text-white border-forest-900 shadow-soft'
                      : 'bg-white text-forest-900 border-stone-200/90 hover:border-forest-300'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="font-mono text-xs font-bold">#{order.code}</span>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          active
                            ? 'bg-yolk-500/20 text-yolk-500'
                            : payMeta.tone === 'success'
                            ? 'bg-forest-50 text-forest-800'
                            : payMeta.tone === 'error'
                            ? 'bg-red-50 text-red-700'
                            : 'bg-amber-50 text-amber-800'
                        }`}
                      >
                        {payMeta.label}
                      </span>
                    </div>
                    <span className="font-serif text-base font-bold tabular-nums shrink-0">
                      {formatPEN(order.total_amount)}
                    </span>
                  </div>

                  <div>
                    <p className="text-sm font-bold truncate">{order.client_name}</p>
                    <p className={`text-xs truncate ${active ? 'text-sage-200' : 'text-stone-500'}`}>
                      {DELIVERY_LABELS[order.delivery_method].short} · {ordMeta.label} ·{' '}
                      {formatRelativeTime(order.created_at)}
                    </p>
                  </div>

                  {lastMsg && (
                    <div
                      className={`rounded-xl px-3 py-2 text-xs truncate flex items-center justify-between gap-2 ${
                        active ? 'bg-white/10 text-sage-100' : 'bg-cream-100 text-stone-600'
                      }`}
                    >
                      <span className="truncate">
                        {lastMsg.sender === 'admin' ? 'Tú: ' : ''}
                        {lastMsg.body}
                      </span>
                      {unreadMsgs > 0 && (
                        <span className="px-1.5 py-0.5 rounded-full bg-yolk-500 text-forest-900 text-[10px] font-extrabold shrink-0">
                          {unreadMsgs}
                        </span>
                      )}
                    </div>
                  )}
                </button>
              );
            })}
          </div>

          {/* Columna derecha: Detalle completo + Despacho + Chat */}
          {activeOrder && (
            <div
              className={`lg:col-span-7 space-y-4 ${
                mobileDetailOpen ? 'block' : 'hidden lg:block'
              }`}
            >
              <button
                type="button"
                onClick={() => setMobileDetailOpen(false)}
                className="lg:hidden inline-flex items-center gap-1.5 text-xs font-bold text-forest-900 mb-1 cursor-pointer"
              >
                <ArrowLeft size={15} />
                <span>Volver a la lista</span>
              </button>

              {feedback && (
                <div className="rounded-2xl bg-forest-50 border border-forest-200 px-4 py-3 text-xs font-semibold text-forest-900">
                  {feedback}
                </div>
              )}

              {/* Datos del cliente + monto */}
              <div className="bg-white rounded-3xl border border-stone-200/90 shadow-soft p-5 sm:p-6 space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <h2 className="font-serif text-2xl font-bold text-forest-900">
                        #{activeOrder.code}
                      </h2>
                      <span className="px-2.5 py-0.5 rounded-full bg-forest-50 text-forest-800 text-xs font-bold">
                        {ORDER_STATUS_META[activeOrder.order_status].label}
                      </span>
                    </div>
                    <p className="text-sm font-semibold text-stone-800 mt-1">
                      {activeOrder.client_name} · {activeOrder.client_phone}
                    </p>
                    {activeOrder.client_address && (
                      <p className="text-xs text-stone-500 flex items-center gap-1 mt-0.5">
                        <MapPin size={12} />
                        <span>{activeOrder.client_address}</span>
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    {activeOrder.voucher_path && (
                      <button
                        type="button"
                        onClick={() => onOpenPayment(activeOrder.id)}
                        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-yolk-500 hover:bg-yolk-600 text-forest-900 text-xs font-bold cursor-pointer"
                      >
                        <Wallet size={14} />
                        <span>Ver comprobante</span>
                      </button>
                    )}
                    {whatsappClientUrl && (
                      <a
                        href={whatsappClientUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label="Contactar cliente por WhatsApp"
                        className="w-10 h-10 rounded-xl bg-forest-900 hover:bg-forest-800 text-yolk-500 flex items-center justify-center"
                      >
                        <Phone size={16} />
                      </a>
                    )}
                  </div>
                </div>

                {/* Lista de ítems */}
                <ul className="divide-y divide-stone-100 border-y border-stone-100 py-1">
                  {(activeOrder.order_items ?? []).map((item) => (
                    <li key={item.id} className="py-2.5 flex items-center justify-between gap-3 text-sm">
                      <div>
                        <p className="font-semibold text-forest-900">
                          {item.quantity} × {item.product_name}
                        </p>
                        {item.variant_label && (
                          <p className="text-xs text-yolk-700">{item.variant_label}</p>
                        )}
                      </div>
                      <span className="font-mono text-xs sm:text-sm font-semibold text-stone-700">
                        {item.unit_price !== null
                          ? formatPEN(Number(item.unit_price) * item.quantity)
                          : 'A cotizar'}
                      </span>
                    </li>
                  ))}
                </ul>

                {/* Asignar o editar monto total (ideal para productos a cotizar) */}
                <div className="flex flex-wrap items-center justify-between gap-3 bg-cream-100 rounded-2xl p-3.5 border border-stone-200/80">
                  <div className="space-y-0.5">
                    <p className="text-xs font-bold text-forest-900">Monto total del pedido (S/)</p>
                    <p className="text-[11px] text-stone-500">
                      Si era «A cotizar», ingresa el total para que el cliente pueda yapear.
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      step="0.50"
                      min="0"
                      value={quoteInput}
                      onChange={(e) => patchCurrentEdit({ quoteInput: e.target.value })}
                      placeholder="0.00"
                      className="w-28 min-h-[40px] bg-white border border-stone-300 px-3 py-1.5 rounded-xl text-sm font-mono font-bold text-forest-900"
                    />
                    <button
                      type="button"
                      disabled={busy || !quoteInput}
                      onClick={handleSaveQuote}
                      className="min-h-[40px] px-3.5 rounded-xl bg-forest-900 hover:bg-forest-800 disabled:opacity-50 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Save size={14} className="text-yolk-500" />
                      <span>Guardar</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Despacho por agencia (Jumbilla / ETSA / Framel) */}
              <form
                onSubmit={handleMarkDispatched}
                className="bg-white rounded-3xl border border-stone-200/90 shadow-soft p-5 sm:p-6 space-y-4"
              >
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <h3 className="font-serif text-lg font-bold text-forest-900">
                      Despacho / Entrega
                    </h3>
                    <p className="text-xs text-stone-500">
                      Elige modalidad, agrega guía o nota y marca como enviado.
                    </p>
                  </div>
                  <a
                    href={`/pedido/${activeOrder.code}?token=${activeOrder.tracking_token}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-yolk-700 hover:underline"
                  >
                    <span>Vista cliente</span>
                    <ExternalLink size={12} />
                  </a>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  {(['ESTABLECIMIENTO', 'ETSA', 'FRAMEL'] as DeliveryMethod[]).map((m) => {
                    const active = agency === m;
                    const Icon = m === 'ESTABLECIMIENTO' ? Store : Truck;
                    return (
                      <button
                        key={m}
                        type="button"
                        onClick={() => patchCurrentEdit({ agency: m })}
                        className={`min-h-[42px] px-2 py-2 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                          active
                            ? 'bg-forest-900 text-white border-forest-900'
                            : 'bg-cream-100 text-forest-900 border-stone-200 hover:border-forest-300'
                        }`}
                      >
                        <Icon size={14} className={active ? 'text-yolk-500' : ''} />
                        <span>{m === 'ESTABLECIMIENTO' ? 'Local' : m}</span>
                      </button>
                    );
                  })}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    value={guide}
                    onChange={(e) => patchCurrentEdit({ guide: e.target.value })}
                    placeholder="N.º de boleta o guía (ej: ETSA-00948)"
                    className="w-full min-h-[42px] bg-cream-100 border border-stone-200 px-3.5 py-2 rounded-xl text-sm font-mono outline-none focus:border-forest-900 focus:bg-white"
                  />
                  <input
                    type="text"
                    value={agencyNote}
                    onChange={(e) => patchCurrentEdit({ agencyNote: e.target.value })}
                    placeholder="Nota (ej: Sale en turno 2:00 p. m.)"
                    className="w-full min-h-[42px] bg-cream-100 border border-stone-200 px-3.5 py-2 rounded-xl text-sm outline-none focus:border-forest-900 focus:bg-white"
                  />
                </div>

                <button
                  type="submit"
                  disabled={busy}
                  className="btn-sheen w-full min-h-[46px] bg-forest-900 hover:bg-forest-800 disabled:opacity-60 text-white rounded-xl font-bold text-sm flex items-center justify-center gap-2 cursor-pointer"
                >
                  <CheckCircle2 size={17} className="text-yolk-500" />
                  <span>
                    {activeOrder.order_status === 'dispatched'
                      ? 'Actualizar datos de envío'
                      : 'Marcar como enviado / listo'}
                  </span>
                </button>
              </form>

              {/* Hilo de mensajes del negocio */}
              <div className="bg-white rounded-3xl border border-stone-200/90 shadow-soft overflow-hidden flex flex-col">
                <div className="px-5 py-3.5 bg-cream-200 border-b border-stone-200/80 flex items-center gap-2">
                  <MessageSquare size={16} className="text-forest-900" />
                  <h3 className="font-serif text-base font-bold text-forest-900">
                    Mensajes con {activeOrder.client_name}
                  </h3>
                </div>

                <div className="p-4 space-y-2.5 max-h-64 overflow-y-auto bg-cream-100/50">
                  {(activeOrder.order_messages ?? []).length === 0 ? (
                    <p className="text-xs text-stone-500 text-center py-6">
                      Sin mensajes todavía. Escribe abajo para enviarle un aviso a su página de pedido.
                    </p>
                  ) : (
                    (activeOrder.order_messages ?? []).map((msg) => {
                      const isAdmin = msg.sender === 'admin';
                      return (
                        <div
                          key={msg.id}
                          className={`flex flex-col ${isAdmin ? 'items-end' : 'items-start'}`}
                        >
                          <div
                            className={`max-w-[85%] rounded-2xl px-3.5 py-2 text-sm ${
                              isAdmin
                                ? 'bg-forest-900 text-white rounded-tr-sm'
                                : 'bg-white border border-stone-200 text-forest-900 rounded-tl-sm'
                            }`}
                          >
                            <p className="whitespace-pre-wrap break-words">{msg.body}</p>
                          </div>
                          <span className="text-[10px] text-stone-400 mt-0.5 px-1">
                            {isAdmin ? 'Tú' : activeOrder.client_name} ·{' '}
                            {formatRelativeTime(msg.created_at)}
                          </span>
                        </div>
                      );
                    })
                  )}
                </div>

                <form
                  onSubmit={handleSendReply}
                  className="p-3.5 bg-white border-t border-stone-200 flex items-center gap-2"
                >
                  <input
                    type="text"
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    placeholder="Responder al cliente..."
                    className="flex-1 min-h-[42px] bg-cream-100 border border-stone-200 px-3.5 py-2 rounded-xl text-sm outline-none focus:border-forest-900"
                  />
                  <button
                    type="submit"
                    disabled={busy || !replyText.trim()}
                    aria-label="Enviar respuesta"
                    className="w-11 h-11 rounded-xl bg-yolk-500 hover:bg-yolk-600 disabled:opacity-50 text-forest-900 flex items-center justify-center shrink-0 cursor-pointer"
                  >
                    <Send size={16} />
                  </button>
                </form>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
