'use client';

import {
  ShoppingCart,
  CreditCard,
  BarChart2,
  Package,
  MessageSquare,
  ChevronRight,
} from 'lucide-react';
import {
  formatPEN,
  formatRelativeTime,
  type DbProduct,
  type LedgerEntryRecord,
  type OrderRecord,
} from '@/lib/types';

interface AdminInicioViewProps {
  orders: OrderRecord[];
  products: DbProduct[];
  ledger: LedgerEntryRecord[];
  onNavigateTab: (
    tab: 'pedidos' | 'pagos' | 'catalogo' | 'finanzas',
    orderId?: string,
    mode?: 'pedidos' | 'mensajes'
  ) => void;
}

export default function AdminInicioView({
  orders,
  products,
  ledger,
  onNavigateTab,
}: AdminInicioViewProps) {
  const newOrdersCount = orders.filter((o) => o.order_status === 'new').length;
  const pendingPaymentsCount = orders.filter(
    (o) => o.payment_status === 'pending' && Boolean(o.voucher_path)
  ).length;
  const lowStockProducts = products.filter(
    (p) => p.disponibilidad === 'AGOTADO' || p.stock_cantidad <= 5
  );

  const todayIso = new Date().toISOString().slice(0, 10);
  const salesToday = ledger
    .filter((e) => e.entry_type === 'venta' && e.entry_date === todayIso)
    .reduce((sum, e) => sum + Number(e.amount), 0);

  const todaySalesCount = ledger.filter(
    (e) => e.entry_type === 'venta' && e.entry_date === todayIso
  ).length;

  const todayLabel = new Date().toLocaleDateString('es-PE', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

  // Hilos con mensajes de clientes (tarjeta estilo "Mensajes" del mockup)
  const ordersWithMessages = orders
    .filter((o) => (o.order_messages?.length ?? 0) > 0)
    .slice(0, 4);
  const unreadMessagesCount = orders.filter((o) =>
    (o.order_messages ?? []).some((m) => m.sender === 'client' && !m.read_by_admin)
  ).length;

  const recentOrders = orders.slice(0, 5);

  return (
    <div className="space-y-5">
      {/* Encabezado estilo Resumen del Negocio */}
      <div>
        <h1 className="font-serif text-2xl sm:text-3xl font-bold text-forest-900 leading-tight">
          Resumen del Negocio
        </h1>
        <p className="text-xs sm:text-sm text-stone-500 mt-0.5">Hoy, {todayLabel}</p>
      </div>

      {/* 4 tarjetas KPI (2x2 amplio en móvil/tablet/laptop compacta, 4 columnas en escritorio xl+) */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-4">
        {/* Pedidos nuevos */}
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

        {/* Pagos pendientes */}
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
              Pagos pendientes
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

        {/* Ventas hoy */}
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

        {/* Stock bajo */}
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
              {lowStockProducts.length}
            </span>
            {lowStockProducts.length === 1 ? 'producto' : 'productos'}
          </p>
        </button>
      </div>

      {/* En laptop (lg): 50/50 cómodo; en PC (xl): 7/5 balanceado; en móvil/tablet: apilado */}
      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-12 gap-5 items-start">
        {/* Tarjeta suave verde "Actividad reciente" */}
        <section className="xl:col-span-7 bg-forest-50/90 rounded-[26px] border border-forest-100 p-4 sm:p-5 space-y-3 min-w-0">
          <div className="flex items-center justify-between px-1">
            <h2 className="font-serif text-lg font-bold text-forest-900">
              Actividad reciente
            </h2>
            <button
              type="button"
              onClick={() => onNavigateTab('pedidos')}
              className="text-xs font-bold text-forest-800 hover:text-forest-900 inline-flex items-center gap-0.5 cursor-pointer"
            >
              <span>Ver todo</span>
              <ChevronRight size={14} />
            </button>
          </div>

          {recentOrders.length === 0 ? (
            <div className="bg-white rounded-2xl border border-stone-200/70 p-7 text-center space-y-1.5">
              <p className="font-serif text-base font-bold text-forest-900">
                Sin actividad todavía
              </p>
              <p className="text-xs text-stone-500 max-w-sm mx-auto">
                Cuando ingrese un pedido desde la web, un pago Yape o un mensaje de cliente, aparecerá aquí al instante.
              </p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {recentOrders.map((order) => {
                const hasUnread = (order.order_messages ?? []).some(
                  (m) => m.sender === 'client' && !m.read_by_admin
                );
                const needsVoucher =
                  order.payment_status === 'pending' && Boolean(order.voucher_path);

                const rowIcon = needsVoucher ? (
                  <CreditCard size={17} />
                ) : hasUnread ? (
                  <MessageSquare size={17} />
                ) : (
                  <ShoppingCart size={17} />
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
                  : `Nuevo pedido #${order.code}`;

                return (
                  <button
                    key={order.id}
                    type="button"
                    onClick={() =>
                      onNavigateTab(
                        needsVoucher ? 'pagos' : 'pedidos',
                        order.id,
                        hasUnread ? 'mensajes' : 'pedidos'
                      )
                    }
                    className="w-full bg-white hover:border-forest-300 rounded-2xl border border-stone-200/70 px-3.5 py-3 flex items-center justify-between gap-3 text-left shadow-2xs transition-colors cursor-pointer"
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

        {/* Tarjeta "Mensajes" estilo bandeja WhatsApp */}
        <section className="xl:col-span-5 bg-white rounded-[26px] border border-stone-200/90 shadow-2xs overflow-hidden min-w-0">
          <div className="bg-forest-900 text-white px-5 py-3.5 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <MessageSquare size={17} className="text-yolk-500" />
              <h2 className="font-serif text-base font-bold">Mensajes</h2>
            </div>
            <div className="flex items-center gap-2">
              {unreadMessagesCount > 0 && (
                <span className="min-w-[22px] h-[22px] px-1.5 rounded-full bg-red-500 text-white text-[11px] font-extrabold flex items-center justify-center">
                  {unreadMessagesCount}
                </span>
              )}
              <button
                type="button"
                onClick={() => onNavigateTab('pedidos', undefined, 'mensajes')}
                className="text-xs font-semibold text-yolk-500 hover:underline cursor-pointer"
              >
                Abrir
              </button>
            </div>
          </div>

          {ordersWithMessages.length === 0 ? (
            <div className="p-6 text-center text-xs text-stone-500">
              Aún no hay mensajes de clientes en tus pedidos.
            </div>
          ) : (
            <div className="divide-y divide-stone-100">
              {ordersWithMessages.map((order) => {
                const msgs = order.order_messages ?? [];
                const last = msgs[msgs.length - 1];
                const unread = msgs.some((m) => m.sender === 'client' && !m.read_by_admin);
                const initial = (order.client_name.trim()[0] || 'C').toUpperCase();

                return (
                  <button
                    key={order.id}
                    type="button"
                    onClick={() => onNavigateTab('pedidos', order.id, 'mensajes')}
                    className="w-full px-4 py-3.5 hover:bg-cream-100/70 flex items-center justify-between gap-3 text-left transition-colors cursor-pointer"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="w-10 h-10 rounded-full bg-forest-100 text-forest-900 font-bold text-sm flex items-center justify-center shrink-0">
                        {initial}
                      </span>
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-forest-900 truncate">
                          {order.client_name}
                        </p>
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
    </div>
  );
}
