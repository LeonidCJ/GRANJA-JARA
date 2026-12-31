'use client';

import { useMemo, useState } from 'react';
import {
  ShoppingCart,
  CreditCard,
  BarChart2,
  Package,
  MessageSquare,
  ChevronRight,
  Clock,
  HardDrive,
  Database,
  AlertTriangle,
  Bug,
  CheckCircle2,
  RotateCcw,
} from 'lucide-react';
import { adminUpdateSiteFeedbackStatus } from '@/lib/supabase';
import {
  formatPEN,
  formatRelativeTime,
  getPeruTodayIso,
  type AdminStorageUsage,
  type DbProduct,
  type LedgerEntryRecord,
  type OrderRecord,
  type SiteFeedbackRecord,
} from '@/lib/types';

function formatMB(bytes: number): string {
  const mb = bytes / (1024 * 1024);
  if (mb < 0.01 && bytes > 0) return '< 0.01 MB';
  return `${mb.toFixed(mb >= 100 ? 0 : 2)} MB`;
}

interface AdminInicioViewProps {
  orders: OrderRecord[];
  products: DbProduct[];
  ledger: LedgerEntryRecord[];
  storageUsage?: AdminStorageUsage | null;
  feedbackItems?: SiteFeedbackRecord[];
  onRefresh?: () => void;
  onNavigateTab: (
    tab: 'pedidos' | 'mensajes' | 'pagos' | 'catalogo' | 'finanzas',
    orderId?: string
  ) => void;
}

export default function AdminInicioView({
  orders,
  products,
  ledger,
  storageUsage = null,
  feedbackItems = [],
  onRefresh,
  onNavigateTab,
}: AdminInicioViewProps) {
  const [feedbackFilter, setFeedbackFilter] = useState<'nuevo' | 'todos'>('nuevo');
  const [updatingFeedbackId, setUpdatingFeedbackId] = useState<string | null>(null);

  const openFeedbackCount = feedbackItems.filter((f) => f.status === 'nuevo').length;
  const visibleFeedback =
    feedbackFilter === 'nuevo'
      ? feedbackItems.filter((f) => f.status === 'nuevo')
      : feedbackItems;

  const handleToggleFeedbackStatus = async (item: SiteFeedbackRecord) => {
    setUpdatingFeedbackId(item.id);
    try {
      await adminUpdateSiteFeedbackStatus(
        item.id,
        item.status === 'nuevo' ? 'resuelto' : 'nuevo'
      );
      onRefresh?.();
    } finally {
      setUpdatingFeedbackId(null);
    }
  };
  const {
    newOrdersCount,
    pendingPaymentsCount,
    lowStockCount,
    salesToday,
    todaySalesCount,
    ordersWithMessages,
    unreadMessagesCount,
    recentOrders,
  } = useMemo(() => {
    const todayIso = getPeruTodayIso();
    let newCount = 0;
    let pendingPay = 0;
    let unreadMsgs = 0;
    const withMessages: OrderRecord[] = [];

    for (const o of orders) {
      if (o.order_status === 'new') newCount++;
      if (
        o.order_status !== 'cancelled' &&
        o.payment_status === 'pending' &&
        Boolean(o.voucher_path)
      ) {
        pendingPay++;
      }
      const msgs = o.order_messages ?? [];
      if (msgs.length > 0 && withMessages.length < 5) withMessages.push(o);
      if (msgs.some((m) => m.sender === 'client' && !m.read_by_admin)) unreadMsgs++;
    }

    let lowStock = 0;
    for (const p of products) {
      if (p.disponibilidad === 'AGOTADO' || p.stock_cantidad <= 5) lowStock++;
    }

    let sales = 0;
    let salesCount = 0;
    for (const e of ledger) {
      if (e.entry_type === 'venta' && e.entry_date === todayIso) {
        sales += Number(e.amount);
        salesCount++;
      }
    }

    return {
      newOrdersCount: newCount,
      pendingPaymentsCount: pendingPay,
      lowStockCount: lowStock,
      salesToday: sales,
      todaySalesCount: salesCount,
      ordersWithMessages: withMessages,
      unreadMessagesCount: unreadMsgs,
      recentOrders: orders.slice(0, 5),
    };
  }, [orders, products, ledger]);

  const todayLabel = new Date().toLocaleDateString('es-PE', {
    timeZone: 'America/Lima',
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });

  return (
    <div className="space-y-5">
      {/* Fecha contextual (en móvil también muestra el título; en md+ el H1 ya está en la barra superior) */}
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h1 className="md:hidden font-serif text-2xl font-bold text-forest-900 leading-tight">
          Resumen del negocio
        </h1>
        <p className="text-xs sm:text-sm text-stone-500 capitalize">
          Hoy, {todayLabel}
        </p>
      </div>

      {/* 4 tarjetas KPI (2x2 cómodo hasta lg, 4 columnas en xl+) */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-4">
        <button
          type="button"
          onClick={() => onNavigateTab('pedidos')}
          className="bg-white rounded-[22px] border border-stone-200/80 hover:border-forest-400 shadow-2xs p-4 sm:p-5 text-left flex flex-col justify-between gap-3 min-w-0 transition-[transform,border-color,box-shadow] duration-150 active:scale-[0.98] cursor-pointer"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="w-9 h-9 rounded-xl bg-forest-50 text-forest-900 flex items-center justify-center shrink-0">
              <ShoppingCart size={18} />
            </span>
            <p className="text-xs sm:text-[13px] font-semibold text-stone-600 leading-tight">
              Pedidos nuevos
            </p>
          </div>
          <div className="flex items-center gap-2 pl-0.5">
            <span className="font-serif text-3xl font-bold text-forest-900 tabular-nums leading-none">
              {newOrdersCount}
            </span>
            {newOrdersCount > 0 && (
              <span className="w-2.5 h-2.5 rounded-full bg-red-500 shrink-0" />
            )}
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigateTab('pagos')}
          className="bg-white rounded-[22px] border border-stone-200/80 hover:border-yolk-500 shadow-2xs p-4 sm:p-5 text-left flex flex-col justify-between gap-3 min-w-0 transition-[transform,border-color,box-shadow] duration-150 active:scale-[0.98] cursor-pointer"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="w-9 h-9 rounded-xl bg-sky-50 text-sky-700 flex items-center justify-center shrink-0">
              <CreditCard size={18} />
            </span>
            <p className="text-xs sm:text-[13px] font-semibold text-stone-600 leading-tight">
              Pagos por validar
            </p>
          </div>
          <div className="flex items-center gap-2 pl-0.5">
            <span className="font-serif text-3xl font-bold text-forest-900 tabular-nums leading-none">
              {pendingPaymentsCount}
            </span>
            {pendingPaymentsCount > 0 && (
              <span className="w-2.5 h-2.5 rounded-full bg-red-500 shrink-0" />
            )}
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigateTab('finanzas')}
          className="bg-white rounded-[22px] border border-stone-200/80 hover:border-forest-400 shadow-2xs p-4 sm:p-5 text-left flex flex-col justify-between gap-2.5 min-w-0 transition-[transform,border-color,box-shadow] duration-150 active:scale-[0.98] cursor-pointer"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="w-9 h-9 rounded-xl bg-forest-50 text-forest-800 flex items-center justify-center shrink-0">
              <BarChart2 size={18} />
            </span>
            <p className="text-xs sm:text-[13px] font-semibold text-stone-600 leading-tight">
              Ventas hoy
            </p>
          </div>
          <div className="pl-0.5 min-w-0">
            <p className="font-serif text-2xl sm:text-[26px] font-bold text-forest-900 tabular-nums leading-tight truncate">
              {formatPEN(salesToday)}
            </p>
            <p className="text-[11px] font-bold text-forest-700 mt-0.5 truncate">
              {todaySalesCount > 0
                ? `${todaySalesCount} ${todaySalesCount === 1 ? 'venta' : 'ventas'} hoy`
                : 'Sin ventas hoy'}
            </p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigateTab('catalogo')}
          className="bg-white rounded-[22px] border border-stone-200/80 hover:border-amber-400 shadow-2xs p-4 sm:p-5 text-left flex flex-col justify-between gap-3 min-w-0 transition-[transform,border-color,box-shadow] duration-150 active:scale-[0.98] cursor-pointer"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="w-9 h-9 rounded-xl bg-yolk-500/20 text-yolk-700 flex items-center justify-center shrink-0">
              <Package size={18} />
            </span>
            <p className="text-xs sm:text-[13px] font-semibold text-stone-600 leading-tight">
              Stock bajo
            </p>
          </div>
          <p className="pl-0.5 text-sm font-bold text-amber-800">
            <span className="font-serif text-2xl font-bold tabular-nums mr-1">
              {lowStockCount}
            </span>
            {lowStockCount === 1 ? 'producto' : 'productos'}
          </p>
        </button>
      </div>

      {/* Dos paneles con lenguaje visual unificado y altura balanceada */}
      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-12 gap-5 items-stretch">
        {/* Actividad reciente */}
        <section className="xl:col-span-7 bg-white rounded-[26px] border border-stone-200/90 shadow-2xs flex flex-col overflow-hidden min-w-0">
          <div className="px-5 py-4 border-b border-stone-100 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <span className="w-8 h-8 rounded-xl bg-forest-50 text-forest-900 flex items-center justify-center shrink-0">
                <Clock size={16} />
              </span>
              <h2 className="font-serif text-lg font-bold text-forest-900">
                Actividad reciente
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigateTab('pedidos')}
              className="text-xs font-bold text-forest-800 hover:text-forest-900 inline-flex items-center gap-0.5 cursor-pointer active:scale-95 transition-transform"
            >
              <span>Ver todos</span>
              <ChevronRight size={14} />
            </button>
          </div>

          {recentOrders.length === 0 ? (
            <div className="p-8 text-center space-y-1.5 flex-1 flex flex-col items-center justify-center">
              <p className="font-serif text-base font-bold text-forest-900">
                Sin actividad todavía
              </p>
              <p className="text-xs text-stone-500 max-w-sm">
                Cuando ingrese un pedido desde la web, un pago Yape o un mensaje de cliente, aparecerá aquí al instante.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-stone-100 flex-1">
              {recentOrders.map((order) => {
                const hasUnread = (order.order_messages ?? []).some(
                  (m) => m.sender === 'client' && !m.read_by_admin
                );
                const needsVoucher =
                  order.order_status !== 'cancelled' &&
                  order.payment_status === 'pending' &&
                  Boolean(order.voucher_path);

                const rowIcon = needsVoucher ? (
                  <CreditCard size={16} />
                ) : hasUnread ? (
                  <MessageSquare size={16} />
                ) : (
                  <ShoppingCart size={16} />
                );

                const rowColor = needsVoucher
                  ? 'bg-sky-50 text-sky-700'
                  : hasUnread
                  ? 'bg-yolk-500/20 text-yolk-700'
                  : 'bg-forest-50 text-forest-800';

                const rowTitle = needsVoucher
                  ? `Pago recibido (${order.payment_method})`
                  : hasUnread
                  ? 'Mensaje de cliente'
                  : `Pedido #${order.code}`;

                return (
                  <button
                    key={order.id}
                    type="button"
                    onClick={() =>
                      onNavigateTab(
                        needsVoucher ? 'pagos' : hasUnread ? 'mensajes' : 'pedidos',
                        order.id
                      )
                    }
                    className="w-full px-5 py-3.5 hover:bg-cream-100/70 flex items-center justify-between gap-3 text-left transition-[transform,background-color] duration-150 active:scale-[0.99] cursor-pointer"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${rowColor}`}
                      >
                        {rowIcon}
                      </span>
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-forest-900 truncate">
                          {rowTitle}
                        </p>
                        <p className="text-xs text-stone-500 truncate">
                          {order.client_name} · {formatPEN(order.total_amount)}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1 text-xs text-stone-400 shrink-0">
                      <span>{formatRelativeTime(order.created_at)}</span>
                      <ChevronRight size={15} />
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </section>

        {/* Mensajes recientes (mismo lenguaje visual limpio y equilibrado) */}
        <section className="xl:col-span-5 bg-white rounded-[26px] border border-stone-200/90 shadow-2xs flex flex-col overflow-hidden min-w-0">
          <div className="px-5 py-4 border-b border-stone-100 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <span className="w-8 h-8 rounded-xl bg-yolk-500/20 text-forest-900 flex items-center justify-center shrink-0">
                <MessageSquare size={16} />
              </span>
              <h2 className="font-serif text-lg font-bold text-forest-900">Mensajes</h2>
              {unreadMessagesCount > 0 && (
                <span className="min-w-[20px] h-5 px-1.5 rounded-full bg-red-500 text-white text-[11px] font-extrabold flex items-center justify-center tabular-nums">
                  {unreadMessagesCount}
                </span>
              )}
            </div>
            <button
              type="button"
              onClick={() => onNavigateTab('mensajes')}
              className="text-xs font-bold text-forest-800 hover:text-forest-900 inline-flex items-center gap-0.5 cursor-pointer active:scale-95 transition-transform"
            >
              <span>Abrir bandeja</span>
              <ChevronRight size={14} />
            </button>
          </div>

          {ordersWithMessages.length === 0 ? (
            <div className="p-8 text-center text-xs text-stone-500 flex-1 flex items-center justify-center">
              Aún no hay mensajes de clientes en tus pedidos.
            </div>
          ) : (
            <div className="divide-y divide-stone-100 flex-1">
              {ordersWithMessages.map((order) => {
                const msgs = order.order_messages ?? [];
                const last = msgs[msgs.length - 1];
                const unread = msgs.some((m) => m.sender === 'client' && !m.read_by_admin);
                const initial = (order.client_name.trim()[0] || 'C').toUpperCase();

                return (
                  <button
                    key={order.id}
                    type="button"
                    onClick={() => onNavigateTab('mensajes', order.id)}
                    className="w-full px-5 py-3.5 hover:bg-cream-100/70 flex items-center justify-between gap-3 text-left transition-[transform,background-color] duration-150 active:scale-[0.99] cursor-pointer"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="w-10 h-10 rounded-full bg-forest-100 text-forest-900 font-bold text-sm flex items-center justify-center shrink-0">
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
                        <p className="text-xs text-stone-500 truncate">
                          {last?.sender === 'admin' ? 'Tú: ' : ''}
                          {last?.body ?? `Pedido #${order.code}`}
                        </p>
                      </div>
                    </div>
                    <div className="flex flex-col items-end gap-1 shrink-0">
                      <span className="text-[11px] text-stone-400">
                        {last ? formatRelativeTime(last.created_at) : ''}
                      </span>
                      {unread && <span className="w-2.5 h-2.5 rounded-full bg-red-500" />}
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </section>
      </div>

      {/* Buzón compacto de reportes y sugerencias de la web */}
      <section className="bg-white rounded-[26px] border border-stone-200/90 shadow-2xs overflow-hidden">
        <div className="px-5 py-4 border-b border-stone-100 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span className="w-8 h-8 rounded-xl bg-amber-50 text-amber-800 flex items-center justify-center shrink-0">
              <Bug size={16} />
            </span>
            <h2 className="font-serif text-base sm:text-lg font-bold text-forest-900">
              Reportes y sugerencias
            </h2>
            {openFeedbackCount > 0 && (
              <span className="min-w-[20px] h-5 px-1.5 rounded-full bg-red-500 text-white text-[11px] font-extrabold flex items-center justify-center tabular-nums">
                {openFeedbackCount}
              </span>
            )}
          </div>

          <div className="inline-grid grid-cols-2 bg-cream-100 p-0.5 rounded-xl border border-stone-200 text-xs font-bold">
            <button
              type="button"
              onClick={() => setFeedbackFilter('nuevo')}
              className={`px-3 py-1 rounded-lg cursor-pointer transition-colors ${
                feedbackFilter === 'nuevo' ? 'bg-forest-900 text-white' : 'text-stone-600'
              }`}
            >
              Pendientes ({openFeedbackCount})
            </button>
            <button
              type="button"
              onClick={() => setFeedbackFilter('todos')}
              className={`px-3 py-1 rounded-lg cursor-pointer transition-colors ${
                feedbackFilter === 'todos' ? 'bg-forest-900 text-white' : 'text-stone-600'
              }`}
            >
              Todos ({feedbackItems.length})
            </button>
          </div>
        </div>

        {visibleFeedback.length === 0 ? (
          <div className="px-5 py-6 text-center text-xs text-stone-500">
            {feedbackFilter === 'nuevo'
              ? 'No hay reportes ni sugerencias pendientes por revisar.'
              : 'Todavía no se han recibido reportes desde la web.'}
          </div>
        ) : (
          <div className="divide-y divide-stone-100">
            {visibleFeedback.slice(0, 8).map((item) => {
              const kindLabel =
                item.kind === 'problema'
                  ? 'Problema'
                  : item.kind === 'sugerencia'
                  ? 'Sugerencia'
                  : 'Duda';
              const kindBadge =
                item.kind === 'problema'
                  ? 'bg-red-50 text-red-800 border-red-200'
                  : item.kind === 'sugerencia'
                  ? 'bg-amber-50 text-amber-900 border-amber-200'
                  : 'bg-sky-50 text-sky-800 border-sky-200';
              const busy = updatingFeedbackId === item.id;

              return (
                <div
                  key={item.id}
                  className="px-5 py-4 flex flex-col sm:flex-row sm:items-start justify-between gap-3"
                >
                  <div className="space-y-1.5 min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2 text-[11px]">
                      <span className={`px-2 py-0.5 rounded-full border font-bold ${kindBadge}`}>
                        {kindLabel}
                      </span>
                      <span className="font-mono text-stone-500">{item.page_path || '/'}</span>
                      <span className="text-stone-400">· {formatRelativeTime(item.created_at)}</span>
                      {item.status === 'resuelto' && (
                        <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 font-bold">
                          Resuelto
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-forest-900 leading-relaxed text-justify break-words">
                      {item.message}
                    </p>
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-stone-500">
                      {item.contact_info && (
                        <span>
                          Contacto: <strong className="text-forest-900">{item.contact_info}</strong>
                        </span>
                      )}
                      {item.user_agent && (
                        <span className="truncate max-w-md" title={item.user_agent}>
                          Navegador: {item.user_agent.slice(0, 72)}
                        </span>
                      )}
                    </div>
                  </div>

                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => void handleToggleFeedbackStatus(item)}
                    className={`shrink-0 min-h-[36px] px-3 py-1.5 rounded-xl border text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50 transition-colors ${
                      item.status === 'nuevo'
                        ? 'bg-forest-50 hover:bg-forest-900 hover:text-white border-forest-200 text-forest-900'
                        : 'bg-cream-100 hover:bg-cream-200 border-stone-200 text-stone-700'
                    }`}
                  >
                    {item.status === 'nuevo' ? (
                      <>
                        <CheckCircle2 size={14} />
                        <span>Marcar resuelto</span>
                      </>
                    ) : (
                      <>
                        <RotateCcw size={13} />
                        <span>Reabrir</span>
                      </>
                    )}
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Uso real de espacio en Supabase (recibos comprimidos + base de datos) */}
      {storageUsage && (
        <section className="bg-white rounded-[26px] border border-stone-200/90 shadow-2xs p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <span className="w-8 h-8 rounded-xl bg-forest-50 text-forest-900 flex items-center justify-center shrink-0">
                <HardDrive size={16} />
              </span>
              <div>
                <h2 className="font-serif text-base sm:text-lg font-bold text-forest-900 leading-tight">
                  Espacio del sistema (Supabase)
                </h2>
                <p className="text-[11px] text-stone-500">
                  Compresión automática de recibos activa (~150–250 KB por captura)
                </p>
              </div>
            </div>
            {(storageUsage.voucher_bytes / storageUsage.voucher_limit_bytes >= 0.75 ||
              storageUsage.db_bytes / storageUsage.db_limit_bytes >= 0.75) && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 border border-amber-300 text-amber-900 text-xs font-bold">
                <AlertTriangle size={13} />
                <span>Acercándose al límite gratuito</span>
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {(() => {
              const voucherPct = Math.min(
                100,
                (storageUsage.voucher_bytes / Math.max(1, storageUsage.voucher_limit_bytes)) * 100
              );
              const dbPct = Math.min(
                100,
                (storageUsage.db_bytes / Math.max(1, storageUsage.db_limit_bytes)) * 100
              );
              const barTone = (pct: number) =>
                pct >= 90 ? 'bg-red-600' : pct >= 75 ? 'bg-amber-500' : 'bg-forest-900';

              return (
                <>
                  <div className="rounded-2xl bg-cream-100/90 border border-stone-200/80 p-4 space-y-2">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-bold text-forest-900 inline-flex items-center gap-1.5">
                        <HardDrive size={13} className="text-forest-800" />
                        <span>Recibos guardados ({storageUsage.voucher_files})</span>
                      </span>
                      <span className="font-mono font-bold text-forest-900 tabular-nums">
                        {formatMB(storageUsage.voucher_bytes)} / 1,024 MB
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-stone-200 overflow-hidden">
                      <div
                        style={{ width: `${Math.max(voucherPct, storageUsage.voucher_files > 0 ? 2 : 0)}%` }}
                        className={`h-full rounded-full transition-[width] duration-300 ${barTone(voucherPct)}`}
                      />
                    </div>
                    <p className="text-[11px] text-stone-500">
                      {voucherPct < 1 ? '< 1%' : `${voucherPct.toFixed(1)}%`} ocupado del plan gratuito
                    </p>
                  </div>

                  <div className="rounded-2xl bg-cream-100/90 border border-stone-200/80 p-4 space-y-2">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-bold text-forest-900 inline-flex items-center gap-1.5">
                        <Database size={13} className="text-forest-800" />
                        <span>Base de datos (pedidos y mensajes)</span>
                      </span>
                      <span className="font-mono font-bold text-forest-900 tabular-nums">
                        {formatMB(storageUsage.db_bytes)} / 500 MB
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-stone-200 overflow-hidden">
                      <div
                        style={{ width: `${Math.max(dbPct, 2)}%` }}
                        className={`h-full rounded-full transition-[width] duration-300 ${barTone(dbPct)}`}
                      />
                    </div>
                    <p className="text-[11px] text-stone-500">
                      {dbPct.toFixed(1)}% ocupado del plan gratuito
                    </p>
                  </div>
                </>
              );
            })()}
          </div>
        </section>
      )}
    </div>
  );
}
