'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  Phone,
  Truck,
  Store,
  Send,
  MessageSquare,
  ArrowLeft,
  MapPin,
  Save,
  ExternalLink,
  Search,
  User,
  Clock,
  ShoppingBag,
  AlertCircle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import {
  adminMarkMessagesRead,
  adminNotifyCustomer,
  adminSendMessage,
  adminUpdateOrder,
} from '@/lib/supabase';
import {
  DELIVERY_LABELS,
  ORDER_STATUS_META,
  PAYMENT_STATUS_META,
  formatPEN,
  formatRelativeTime,
  type DbProduct,
  type DeliveryMethod,
  type OrderRecord,
} from '@/lib/types';

interface AdminPedidosViewProps {
  orders: OrderRecord[];
  products: DbProduct[];
  initialOrderId?: string | null;
  sectionMode?: 'pedidos' | 'mensajes';
  onRefresh: () => Promise<void>;
  onOpenPayment: (orderId: string) => void;
  onOpenMessages?: (orderId: string) => void;
}

type LogisticsFilter = 'nuevos' | 'proceso' | 'enviados';

const PAGE_SIZE = 12;

function inferLogisticsFilter(
  orders: OrderRecord[],
  initialOrderId?: string | null
): LogisticsFilter {
  if (initialOrderId) {
    const target = orders.find((o) => o.id === initialOrderId);
    if (target?.order_status === 'to_dispatch') return 'proceso';
    if (target?.order_status === 'dispatched') return 'enviados';
  }
  return 'nuevos';
}

export default function AdminPedidosView({
  orders,
  products,
  initialOrderId,
  sectionMode = 'pedidos',
  onRefresh,
  onOpenPayment,
  onOpenMessages,
}: AdminPedidosViewProps) {
  const isMessagesSection = sectionMode === 'mensajes';

  const [filter, setFilter] = useState<LogisticsFilter>(() =>
    inferLogisticsFilter(orders, initialOrderId)
  );
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);
  const [selectedId, setSelectedId] = useState<string | null>(initialOrderId ?? null);
  const [mobileDetailOpen, setMobileDetailOpen] = useState<boolean>(Boolean(initialOrderId));

  const [orderEdits, setOrderEdits] = useState<
    Record<
      string,
      { quoteInput?: string; agency?: DeliveryMethod; guide?: string; agencyNote?: string }
    >
  >({});
  const [replyText, setReplyText] = useState('');
  const [optimisticMsgs, setOptimisticMsgs] = useState<
    Array<{ id: string; order_id: string; body: string; created_at: string }>
  >([]);
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const productImageMap = useMemo(() => {
    const map = new Map<string, { imagen: string; object_position: string }>();
    for (const p of products) {
      if (p.imagen) {
        map.set(p.id, { imagen: p.imagen, object_position: p.object_position });
        map.set(p.nombre.toLowerCase(), {
          imagen: p.imagen,
          object_position: p.object_position,
        });
      }
    }
    return map;
  }, [products]);

  const getItemThumb = (productId: string | null, productName: string) => {
    if (productId && productImageMap.has(productId)) {
      return productImageMap.get(productId);
    }
    return productImageMap.get(productName.toLowerCase()) ?? null;
  };

  const counts = useMemo(() => {
    let nuevos = 0;
    let proceso = 0;
    let enviados = 0;
    for (const o of orders) {
      if (o.order_status === 'new') nuevos++;
      else if (o.order_status === 'to_dispatch') proceso++;
      else if (o.order_status === 'dispatched') enviados++;
    }
    return { nuevos, proceso, enviados };
  }, [orders]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = orders.filter((o) => {
      const matchesQuery =
        !q ||
        o.code.toLowerCase().includes(q) ||
        o.client_name.toLowerCase().includes(q) ||
        o.client_phone.toLowerCase().includes(q);
      if (!matchesQuery) return false;

      if (isMessagesSection) {
        return (o.order_messages?.length ?? 0) > 0;
      }
      if (filter === 'nuevos') return o.order_status === 'new';
      if (filter === 'proceso') return o.order_status === 'to_dispatch';
      return o.order_status === 'dispatched';
    });

    if (isMessagesSection) {
      // Conversaciones con mensajes no leídos o más recientes primero
      return [...list].sort((a, b) => {
        const aUnread = (a.order_messages ?? []).some(
          (m) => m.sender === 'client' && !m.read_by_admin
        );
        const bUnread = (b.order_messages ?? []).some(
          (m) => m.sender === 'client' && !m.read_by_admin
        );
        if (aUnread !== bUnread) return aUnread ? -1 : 1;
        const aLast = a.order_messages?.[a.order_messages.length - 1]?.created_at ?? a.updated_at;
        const bLast = b.order_messages?.[b.order_messages.length - 1]?.created_at ?? b.updated_at;
        return new Date(bLast).getTime() - new Date(aLast).getTime();
      });
    }

    return list;
  }, [orders, query, filter, isMessagesSection]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginated = useMemo(
    () => filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE),
    [filtered, safePage]
  );

  const activeOrder = useMemo(
    () =>
      filtered.find((o) => o.id === selectedId) ??
      paginated[0] ??
      filtered[0] ??
      null,
    [filtered, paginated, selectedId]
  );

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
    if (Number.isNaN(numeric) || numeric < 0) {
      setErrorMsg('Ingresa un monto válido mayor o igual a 0.');
      return;
    }
    setBusy(true);
    setFeedback(null);
    setErrorMsg(null);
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
      await adminNotifyCustomer({
        userId: activeOrder.customer_user_id,
        orderId: activeOrder.id,
        orderCode: activeOrder.code,
        kind: 'quote_ready',
        title: `Monto confirmado para #${activeOrder.code}`,
        body: `El total de tu pedido es ${formatPEN(numeric)}. Ya puedes subir tu comprobante de Yape o transferencia.`,
      }).catch(() => {});
      setFeedback('Monto guardado y notificado al cliente en el chat.');
      await onRefresh();
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'No pudimos guardar el monto. Revisa tu conexión e intenta de nuevo.'
      );
    } finally {
      setBusy(false);
    }
  };

  const handleMarkDispatched = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeOrder) return;
    setBusy(true);
    setFeedback(null);
    setErrorMsg(null);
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
      await adminNotifyCustomer({
        userId: activeOrder.customer_user_id,
        orderId: activeOrder.id,
        orderCode: activeOrder.code,
        kind: 'order_dispatched',
        title:
          agency === 'ESTABLECIMIENTO'
            ? `Pedido #${activeOrder.code} listo para retiro`
            : `Pedido #${activeOrder.code} enviado por ${agency}`,
        body: dispatchMsg,
      }).catch(() => {});
      setFeedback(`Pedido #${activeOrder.code} marcado como enviado.`);
      await onRefresh();
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'No pudimos actualizar el estado de envío. Intenta nuevamente.'
      );
    } finally {
      setBusy(false);
    }
  };

  const handleSendReply = async (e: React.FormEvent) => {
    e.preventDefault();
    const text = replyText.trim();
    if (!activeOrder || !text) return;

    const targetOrder = activeOrder;
    const optimisticId = `optimistic-${Date.now()}`;
    setOptimisticMsgs((prev) => [
      ...prev,
      {
        id: optimisticId,
        order_id: targetOrder.id,
        body: text,
        created_at: new Date().toISOString(),
      },
    ]);
    setReplyText('');
    setBusy(true);
    setErrorMsg(null);

    try {
      await adminSendMessage(targetOrder.id, text);
      await adminNotifyCustomer({
        userId: targetOrder.customer_user_id,
        orderId: targetOrder.id,
        orderCode: targetOrder.code,
        kind: 'admin_message',
        title: `Mensaje de Granja Jara (#${targetOrder.code})`,
        body: text.length > 140 ? `${text.slice(0, 137)}...` : text,
      }).catch(() => {});
      await onRefresh();
    } catch (err) {
      setReplyText(text);
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'No pudimos enviar el mensaje. Intenta nuevamente.'
      );
    } finally {
      setOptimisticMsgs((prev) => prev.filter((m) => m.id !== optimisticId));
      setBusy(false);
    }
  };

  const phoneClean = activeOrder?.client_phone.replace(/[^0-9]/g, '') ?? '';
  const whatsappClientUrl = phoneClean
    ? `https://wa.me/${phoneClean.startsWith('51') ? phoneClean : `51${phoneClean}`}?text=${encodeURIComponent(
        `Hola ${activeOrder?.client_name ?? ''}, te escribimos de Granja Jara por tu pedido #${activeOrder?.code ?? ''}.`
      )}`
    : null;

  const chatCard = activeOrder ? (
    <div className="bg-white rounded-[26px] border border-stone-200/90 shadow-soft overflow-hidden">
      <div className="px-5 py-3.5 bg-forest-900 text-white flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <MessageSquare size={16} className="text-yolk-500 shrink-0" />
          <h3 className="font-serif text-base font-bold truncate">
            Chat con {activeOrder.client_name}
          </h3>
        </div>
        <div className="flex items-center gap-2.5 shrink-0">
          <span className="text-[11px] font-mono text-sage-200">#{activeOrder.code}</span>
          {whatsappClientUrl && (
            <a
              href={whatsappClientUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="px-2.5 py-1 rounded-lg bg-white/12 hover:bg-white/20 text-[11px] font-semibold text-yolk-500 inline-flex items-center gap-1 transition-colors"
            >
              <Phone size={11} />
              <span>WhatsApp</span>
            </a>
          )}
        </div>
      </div>

      <div
        className={`p-4 space-y-2.5 overflow-y-auto bg-cream-100/60 ${
          isMessagesSection ? 'max-h-[400px] min-h-[240px]' : 'max-h-64 lg:max-h-72'
        }`}
      >
        {(activeOrder.order_messages ?? []).length === 0 &&
        optimisticMsgs.filter((m) => m.order_id === activeOrder.id).length === 0 ? (
          <p className="text-xs text-stone-500 text-center py-6">
            Sin mensajes todavía. Escribe aquí y el cliente lo verá en su seguimiento.
          </p>
        ) : (
          <>
            {(activeOrder.order_messages ?? []).map((msg) => {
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
                    <p className="whitespace-pre-wrap break-words text-justify leading-relaxed">
                      {msg.body}
                    </p>
                  </div>
                  <span className="text-[10px] text-stone-400 mt-0.5 px-1">
                    {isAdmin ? 'Tú' : activeOrder.client_name} ·{' '}
                    {formatRelativeTime(msg.created_at)}
                  </span>
                </div>
              );
            })}
            {optimisticMsgs
              .filter((m) => m.order_id === activeOrder.id)
              .map((msg) => (
                <div key={msg.id} className="flex flex-col items-end">
                  <div className="max-w-[85%] rounded-2xl px-3.5 py-2 text-sm bg-forest-900 text-white rounded-tr-sm opacity-75">
                    <p className="whitespace-pre-wrap break-words text-justify leading-relaxed">
                      {msg.body}
                    </p>
                  </div>
                  <span className="text-[10px] text-stone-400 mt-0.5 px-1">Enviando...</span>
                </div>
              ))}
          </>
        )}
      </div>

      <form
        onSubmit={handleSendReply}
        className="p-3 bg-white border-t border-stone-200 flex items-center gap-2"
      >
        <input
          type="text"
          enterKeyHint="send"
          aria-label="Responder al cliente"
          value={replyText}
          onChange={(e) => setReplyText(e.target.value)}
          placeholder="Responder al cliente..."
          className="flex-1 min-h-[42px] bg-cream-100 border border-stone-200 px-3.5 py-2 rounded-xl text-sm outline-none focus:border-forest-900 focus:bg-white"
        />
        <button
          type="submit"
          disabled={busy || !replyText.trim()}
          aria-label="Enviar respuesta"
          className="w-11 h-11 rounded-xl bg-yolk-500 hover:bg-yolk-600 disabled:opacity-50 text-forest-900 flex items-center justify-center shrink-0 cursor-pointer transition-[transform,background-color] duration-150 active:scale-95"
        >
          <Send size={16} />
        </button>
      </form>
    </div>
  ) : null;

  const detailCard = activeOrder ? (
    <div className="bg-white rounded-[26px] border border-stone-200/90 shadow-soft p-5 sm:p-6 space-y-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <h2 className="font-serif text-2xl font-bold text-forest-900">
              #{activeOrder.code}
            </h2>
            <span className="px-2.5 py-0.5 rounded-full bg-forest-50 text-forest-900 border border-forest-200 text-xs font-bold">
              {ORDER_STATUS_META[activeOrder.order_status].label}
            </span>
          </div>
          <p className="text-xs text-stone-400 mt-0.5">
            {new Date(activeOrder.created_at).toLocaleString('es-PE', {
              timeZone: 'America/Lima',
              day: 'numeric',
              month: 'short',
              year: 'numeric',
              hour: '2-digit',
              minute: '2-digit',
            })}
          </p>
        </div>

        <a
          href={`/pedido/${activeOrder.code}?token=${activeOrder.tracking_token}`}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 text-xs font-semibold text-yolk-700 hover:underline shrink-0"
        >
          <span>Abrir seguimiento</span>
          <ExternalLink size={12} />
        </a>
      </div>

      {/* Bloque cliente */}
      <div className="rounded-2xl bg-cream-100/80 border border-stone-200/80 p-4 flex items-center justify-between gap-3">
        <div className="space-y-1 min-w-0">
          <p className="text-sm font-bold text-forest-900 flex items-center gap-2">
            <User size={14} className="text-forest-800 shrink-0" />
            <span className="truncate">{activeOrder.client_name}</span>
          </p>
          <p className="text-xs text-stone-600 pl-5">{activeOrder.client_phone}</p>
          <p className="text-xs text-stone-600 flex items-center gap-1.5 pt-0.5">
            <MapPin size={13} className="text-forest-800 shrink-0" />
            <span className="truncate">
              {DELIVERY_LABELS[activeOrder.delivery_method].label}
              {activeOrder.client_address ? ` · ${activeOrder.client_address}` : ''}
            </span>
          </p>
        </div>

        {whatsappClientUrl && (
          <a
            href={whatsappClientUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Escribir por WhatsApp al cliente"
            className="w-11 h-11 rounded-2xl bg-forest-900 hover:bg-forest-800 text-white flex items-center justify-center shrink-0 shadow-xs transition-[transform,background-color] duration-150 active:scale-95"
          >
            <Phone size={18} className="text-yolk-500" />
          </a>
        )}
      </div>

      {/* Lista de productos */}
      <div className="space-y-2.5">
        <h3 className="text-xs font-bold uppercase tracking-wider text-stone-500">
          Productos
        </h3>
        <ul className="divide-y divide-stone-100 border-y border-stone-100">
          {(activeOrder.order_items ?? []).map((item) => {
            const thumb = getItemThumb(item.product_id, item.product_name);
            return (
              <li key={item.id} className="py-3 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-12 h-12 rounded-xl overflow-hidden bg-cream-100 border border-stone-200 shrink-0 flex items-center justify-center">
                    {thumb ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={thumb.imagen}
                        alt={item.product_name}
                        className={`w-full h-full object-cover ${thumb.object_position}`}
                      />
                    ) : (
                      <ShoppingBag size={16} className="text-stone-400" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-forest-900 truncate">
                      {item.quantity} × {item.product_name}
                    </p>
                    {item.variant_label && (
                      <p className="text-xs text-yolk-700 truncate">{item.variant_label}</p>
                    )}
                  </div>
                </div>
                <span className="font-mono text-sm font-bold text-forest-900 shrink-0 tabular-nums">
                  {item.unit_price !== null
                    ? formatPEN(Number(item.unit_price) * item.quantity)
                    : 'A cotizar'}
                </span>
              </li>
            );
          })}
        </ul>
      </div>

      {/* Total + edición de monto */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-semibold text-stone-500">Total:</p>
          <p className="font-serif text-3xl font-bold text-forest-900 tabular-nums">
            {formatPEN(activeOrder.total_amount)}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <input
            type="number"
            step="0.50"
            min="0"
            aria-label="Monto total en soles"
            value={quoteInput}
            onChange={(e) => patchCurrentEdit({ quoteInput: e.target.value })}
            placeholder="S/ monto"
            className="w-28 min-h-[40px] bg-cream-100 border border-stone-200 px-3 py-1.5 rounded-xl text-sm font-mono font-bold text-forest-900 outline-none focus:border-forest-900 focus:bg-white"
          />
          <button
            type="button"
            disabled={busy || !quoteInput}
            onClick={handleSaveQuote}
            className="min-h-[40px] px-3.5 rounded-xl bg-forest-50 hover:bg-forest-100 border border-forest-200 text-forest-900 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-[transform,background-color] duration-150 active:scale-[0.97]"
          >
            <Save size={14} />
            <span>Guardar monto</span>
          </button>
        </div>
      </div>

      {/* Estado de pago + Formulario de despacho */}
      <form
        onSubmit={handleMarkDispatched}
        className="pt-4 border-t border-stone-100 space-y-3.5"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-xs font-bold text-forest-900">Estado del pago</p>
            <p className="text-xs text-stone-600 flex items-center gap-1.5 mt-0.5">
              <span
                className={`w-2.5 h-2.5 rounded-full ${
                  activeOrder.payment_status === 'approved'
                    ? 'bg-forest-800'
                    : activeOrder.payment_status === 'observed'
                    ? 'bg-red-500'
                    : 'bg-yolk-500'
                }`}
              />
              <span>{PAYMENT_STATUS_META[activeOrder.payment_status].label}</span>
            </p>
          </div>
          {activeOrder.voucher_path && (
            <button
              type="button"
              onClick={() => onOpenPayment(activeOrder.id)}
              className="px-3.5 py-1.5 rounded-full bg-yolk-500 hover:bg-yolk-600 text-forest-900 text-xs font-bold cursor-pointer transition-[transform,background-color] duration-150 active:scale-[0.97]"
            >
              {activeOrder.payment_status === 'approved'
                ? 'Ver comprobante'
                : 'Validar comprobante'}
            </button>
          )}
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
                className={`min-h-[40px] px-2 py-2 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-[transform,background-color,color,border-color] duration-150 active:scale-[0.97] ${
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

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <input
            type="text"
            aria-label="Número de boleta o guía"
            value={guide}
            onChange={(e) => patchCurrentEdit({ guide: e.target.value })}
            placeholder="N.º de boleta / guía (ej: ETSA-00948)"
            className="w-full min-h-[40px] bg-cream-100 border border-stone-200 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-mono outline-none focus:border-forest-900 focus:bg-white"
          />
          <input
            type="text"
            aria-label="Nota de entrega"
            value={agencyNote}
            onChange={(e) => patchCurrentEdit({ agencyNote: e.target.value })}
            placeholder="Nota de entrega (opcional)"
            className="w-full min-h-[40px] bg-cream-100 border border-stone-200 px-3.5 py-2 rounded-xl text-xs sm:text-sm outline-none focus:border-forest-900 focus:bg-white"
          />
        </div>

        <button
          type="submit"
          disabled={busy}
          className="w-full min-h-[48px] bg-forest-900 hover:bg-forest-800 disabled:opacity-60 text-white rounded-2xl font-bold text-sm flex items-center justify-center gap-2 cursor-pointer shadow-soft transition-[transform,background-color] duration-150 active:scale-[0.98]"
        >
          <Truck size={18} className="text-yolk-500" />
          <span>
            {activeOrder.order_status === 'dispatched'
              ? 'Actualizar datos de envío'
              : 'Marcar como enviado'}
          </span>
        </button>
      </form>
    </div>
  ) : null;

  return (
    <div className="space-y-4">
      {/* Barra de herramientas: 3 pestañas limpias en Pedidos (o resumen + buscador en Mensajes) */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        {isMessagesSection ? (
          <p className="text-xs sm:text-sm text-stone-500">
            Conversaciones directas con tus clientes ({filtered.length}{' '}
            {filtered.length === 1 ? 'hilo' : 'hilos'}).
          </p>
        ) : (
          <div className="grid grid-cols-3 sm:inline-grid sm:grid-cols-3 gap-1.5 bg-white p-1.5 rounded-2xl border border-stone-200/80 shadow-2xs w-full lg:w-auto">
            {(
              [
                { id: 'nuevos', label: 'Nuevos', count: counts.nuevos },
                { id: 'proceso', label: 'En proceso', count: counts.proceso },
                { id: 'enviados', label: 'Enviados', count: counts.enviados },
              ] as Array<{ id: LogisticsFilter; label: string; count: number }>
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setFilter(tab.id);
                  setPage(1);
                  setSelectedId(null);
                  setMobileDetailOpen(false);
                  setFeedback(null);
                  setErrorMsg(null);
                }}
                className={`min-h-[38px] px-3 sm:px-4 py-1.5 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-[transform,background-color,color] duration-150 active:scale-[0.97] cursor-pointer whitespace-nowrap ${
                  filter === tab.id
                    ? 'bg-forest-900 text-white shadow-2xs'
                    : 'text-stone-600 hover:bg-cream-100'
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`px-1.5 py-0.5 rounded-full text-[10px] font-extrabold tabular-nums ${
                    filter === tab.id
                      ? 'bg-yolk-500 text-forest-900'
                      : 'bg-stone-100 text-stone-600'
                  }`}
                >
                  {tab.count}
                </span>
              </button>
            ))}
          </div>
        )}

        <div className="relative w-full lg:w-72 xl:w-80 shrink-0">
          <Search
            size={16}
            aria-hidden="true"
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-400"
          />
          <input
            type="search"
            enterKeyHint="search"
            aria-label={
              isMessagesSection
                ? 'Buscar conversación por cliente o código'
                : 'Buscar pedido por cliente, teléfono o código'
            }
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setPage(1);
            }}
            placeholder={
              isMessagesSection
                ? 'Buscar conversación o #GJ...'
                : 'Buscar cliente, teléfono o #GJ...'
            }
            className="w-full min-h-[42px] bg-white border border-stone-200 pl-10 pr-4 py-2 rounded-full text-xs sm:text-sm outline-none focus:border-forest-900"
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="bg-white rounded-[26px] border border-stone-200/90 p-10 text-center space-y-2 shadow-2xs">
          {isMessagesSection ? (
            <MessageSquare size={28} className="mx-auto text-stone-300" />
          ) : (
            <ShoppingBag size={28} className="mx-auto text-stone-300" />
          )}
          <p className="font-serif text-lg font-bold text-forest-900">
            {isMessagesSection
              ? 'No hay conversaciones todavía'
              : 'No hay pedidos en esta sección'}
          </p>
          <p className="text-xs text-stone-500">
            {isMessagesSection
              ? 'Cuando un cliente escriba una consulta en su pedido, aparecerá aquí.'
              : 'Cuando recibas pedidos en esta categoría, aparecerán aquí.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* ===================================================
              LISTA IZQUIERDA CON PAGINACIÓN NUMERADA
          =================================================== */}
          <div
            className={`lg:col-span-5 xl:col-span-4 space-y-3 min-w-0 lg:sticky lg:top-[84px] lg:max-h-[calc(100vh-108px)] lg:overflow-y-auto lg:pr-1 ${
              mobileDetailOpen ? 'hidden lg:block' : 'block'
            }`}
          >
            {isMessagesSection ? (
              <div className="bg-white rounded-[24px] border border-stone-200/90 shadow-2xs divide-y divide-stone-100 overflow-hidden">
                {paginated.map((order) => {
                  const active = order.id === activeOrder?.id;
                  const msgs = order.order_messages ?? [];
                  const last = msgs[msgs.length - 1];
                  const unread = msgs.filter((m) => m.sender === 'client' && !m.read_by_admin).length;
                  const initial = (order.client_name.trim()[0] || 'C').toUpperCase();

                  return (
                    <button
                      key={order.id}
                      type="button"
                      onClick={() => {
                        setSelectedId(order.id);
                        setMobileDetailOpen(true);
                        setFeedback(null);
                        setErrorMsg(null);
                      }}
                      className={`w-full px-4 py-3.5 flex items-center justify-between gap-3 text-left transition-colors cursor-pointer ${
                        active ? 'bg-forest-50' : 'hover:bg-cream-100/70'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span
                          className={`w-11 h-11 rounded-full font-bold text-sm flex items-center justify-center shrink-0 ${
                            active
                              ? 'bg-forest-900 text-yolk-500'
                              : 'bg-forest-100 text-forest-900'
                          }`}
                        >
                          {initial}
                        </span>
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <p className="text-sm font-bold text-forest-900 truncate">
                              {order.client_name}
                            </p>
                            <span className="text-[10px] font-mono text-stone-400 shrink-0">
                              #{order.code}
                            </span>
                          </div>
                          <p className="text-xs text-stone-500 truncate mt-0.5">
                            {last?.sender === 'admin' ? 'Tú: ' : ''}
                            {last?.body}
                          </p>
                        </div>
                      </div>
                      <div className="flex flex-col items-end gap-1 shrink-0">
                        <span className="text-[11px] text-stone-400">
                          {last ? formatRelativeTime(last.created_at) : ''}
                        </span>
                        {unread > 0 && (
                          <span className="min-w-[18px] h-[18px] px-1 rounded-full bg-red-500 text-white text-[10px] font-extrabold flex items-center justify-center">
                            {unread}
                          </span>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            ) : (
              paginated.map((order) => {
                const active = order.id === activeOrder?.id;
                const firstItem = order.order_items?.[0];
                const extraCount = Math.max(0, (order.order_items?.length ?? 0) - 1);
                const thumb = firstItem
                  ? getItemThumb(firstItem.product_id, firstItem.product_name)
                  : null;
                const ordMeta = ORDER_STATUS_META[order.order_status];
                const needsPaymentValidation =
                  order.payment_status === 'pending' || order.payment_status === 'observed';

                return (
                  <div
                    key={order.id}
                    className={`bg-white rounded-[24px] border p-4 space-y-3 shadow-2xs transition-[border-color,box-shadow] duration-150 ${
                      active
                        ? 'border-forest-900 ring-2 ring-forest-900/10'
                        : 'border-stone-200/90 hover:border-forest-300'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wide ${
                            order.order_status === 'new'
                              ? 'bg-forest-900 text-white'
                              : order.order_status === 'dispatched'
                              ? 'bg-forest-50 text-forest-800 border border-forest-200'
                              : 'bg-yolk-500/25 text-forest-900'
                          }`}
                        >
                          {ordMeta.label}
                        </span>
                        <span className="font-mono text-sm font-extrabold text-forest-900">
                          #{order.code}
                        </span>
                      </div>
                      <span className="font-serif text-lg font-bold text-forest-900 tabular-nums shrink-0">
                        {formatPEN(order.total_amount)}
                      </span>
                    </div>

                    <div className="space-y-1 text-xs text-stone-600">
                      <p className="flex items-center gap-2 font-semibold text-stone-800">
                        <User size={13} className="text-stone-400 shrink-0" />
                        <span className="truncate">{order.client_name}</span>
                      </p>
                      <p className="flex items-center gap-2">
                        <Phone size={13} className="text-stone-400 shrink-0" />
                        <span>{order.client_phone}</span>
                      </p>
                      <p className="flex items-center gap-2 text-stone-400">
                        <Clock size={13} className="shrink-0" />
                        <span>
                          {formatRelativeTime(order.created_at)} ·{' '}
                          {DELIVERY_LABELS[order.delivery_method].short}
                        </span>
                      </p>
                    </div>

                    <div className="flex items-center gap-3 pt-2 border-t border-stone-100">
                      <div className="w-12 h-12 rounded-xl overflow-hidden bg-cream-100 border border-stone-200 shrink-0 flex items-center justify-center">
                        {thumb ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={thumb.imagen}
                            alt={firstItem?.product_name ?? 'Producto'}
                            className={`w-full h-full object-cover ${thumb.object_position}`}
                          />
                        ) : (
                          <ShoppingBag size={18} className="text-stone-400" />
                        )}
                      </div>

                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-bold text-forest-900 truncate">
                          {firstItem
                            ? `${firstItem.quantity} ${firstItem.product_name}`
                            : 'Pedido personalizado'}
                        </p>
                        {(firstItem?.variant_label || extraCount > 0) && (
                          <p className="text-[11px] text-stone-500 truncate">
                            {firstItem?.variant_label}
                            {extraCount > 0 ? ` (+${extraCount} más)` : ''}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedId(order.id);
                          setMobileDetailOpen(true);
                          setFeedback(null);
                          setErrorMsg(null);
                        }}
                        className="min-h-[36px] px-2.5 rounded-full border border-forest-900/30 bg-white hover:bg-forest-50 text-forest-900 text-xs font-bold cursor-pointer transition-[transform,background-color] duration-150 active:scale-[0.97]"
                      >
                        Ver detalle
                      </button>

                      {needsPaymentValidation ? (
                        <button
                          type="button"
                          onClick={() => onOpenPayment(order.id)}
                          className="min-h-[36px] px-2.5 rounded-full bg-forest-900 hover:bg-forest-800 text-white text-xs font-bold cursor-pointer transition-[transform,background-color] duration-150 active:scale-[0.97]"
                        >
                          Validar pago
                        </button>
                      ) : order.voucher_path ? (
                        <button
                          type="button"
                          onClick={() => onOpenPayment(order.id)}
                          className="min-h-[36px] px-2.5 rounded-full bg-forest-50 hover:bg-forest-100 border border-forest-200 text-forest-900 text-xs font-bold cursor-pointer transition-[transform,background-color] duration-150 active:scale-[0.97]"
                        >
                          Ver recibo
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => onOpenMessages?.(order.id)}
                          className="min-h-[36px] px-2.5 rounded-full bg-cream-100 hover:bg-cream-200 border border-stone-200 text-forest-900 text-xs font-bold cursor-pointer transition-[transform,background-color] duration-150 active:scale-[0.97]"
                        >
                          Abrir chat
                        </button>
                      )}
                    </div>
                  </div>
                );
              })
            )}

            {/* Paginación numerada cuando hay más de PAGE_SIZE elementos */}
            {totalPages > 1 && (
              <div className="bg-white rounded-2xl border border-stone-200/90 px-3 py-2.5 flex items-center justify-between gap-2 text-xs">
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

          {/* ===================================================
              DERECHA: EN MENSAJES EL CHAT VA PRIMERO
          =================================================== */}
          {activeOrder && (
            <div
              className={`lg:col-span-7 xl:col-span-8 space-y-4 min-w-0 ${
                mobileDetailOpen ? 'block' : 'hidden lg:block'
              }`}
            >
              <button
                type="button"
                onClick={() => setMobileDetailOpen(false)}
                className="lg:hidden inline-flex items-center gap-1.5 text-xs font-bold text-forest-900 cursor-pointer active:scale-95 transition-transform"
              >
                <ArrowLeft size={15} />
                <span>Volver a la lista</span>
              </button>

              {errorMsg && (
                <div
                  role="alert"
                  className="rounded-2xl bg-red-50 border border-red-200 px-4 py-3 text-xs font-semibold text-red-800 flex items-start gap-2"
                >
                  <AlertCircle size={15} className="shrink-0 mt-0.5" />
                  <span>{errorMsg}</span>
                </div>
              )}

              {feedback && (
                <div className="rounded-2xl bg-forest-50 border border-forest-200 px-4 py-3 text-xs font-semibold text-forest-900 flex items-center gap-2">
                  <CheckCircle2 size={15} className="text-forest-800 shrink-0" />
                  <span>{feedback}</span>
                </div>
              )}

              {isMessagesSection ? (
                <>
                  {chatCard}
                  {detailCard}
                </>
              ) : (
                <>
                  {detailCard}
                  {chatCard}
                </>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
