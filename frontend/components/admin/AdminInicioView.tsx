'use client';

import {
  ShoppingBag,
  Wallet,
  TrendingUp,
  AlertTriangle,
  MessageSquare,
  ChevronRight,
  Truck,
} from 'lucide-react';
import {
  DELIVERY_LABELS,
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
  onNavigateTab: (tab: 'pedidos' | 'pagos' | 'catalogo' | 'finanzas', orderId?: string) => void;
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
  const unreadMessagesCount = orders.reduce(
    (sum, o) =>
      sum + (o.order_messages ?? []).filter((m) => m.sender === 'client' && !m.read_by_admin).length,
    0
  );
  const lowStockProducts = products.filter(
    (p) => p.disponibilidad === 'AGOTADO' || p.stock_cantidad <= 5
  );

  const todayIso = new Date().toISOString().slice(0, 10);
  const salesToday = ledger
    .filter((e) => e.entry_type === 'venta' && e.entry_date === todayIso)
    .reduce((sum, e) => sum + Number(e.amount), 0);

  const todayLabel = new Date().toLocaleDateString('es-PE', {
    weekday: 'long',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

  // Actividad reciente combinada
  const recentOrders = orders.slice(0, 6);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-forest-900">
            Resumen del negocio
          </h1>
          <p className="text-xs sm:text-sm text-stone-500 capitalize">{todayLabel}</p>
        </div>
        {unreadMessagesCount > 0 && (
          <button
            type="button"
            onClick={() => onNavigateTab('pedidos')}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-yolk-500/20 border border-yolk-500/60 text-forest-900 text-xs font-bold cursor-pointer hover:bg-yolk-500/30 transition-colors"
          >
            <MessageSquare size={14} className="text-yolk-700" />
            <span>
              {unreadMessagesCount}{' '}
              {unreadMessagesCount === 1 ? 'mensaje sin leer' : 'mensajes sin leer'}
            </span>
          </button>
        )}
      </div>

      {/* 4 tarjetas KPI (2x2 en móvil, 4 en PC) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
        <button
          type="button"
          onClick={() => onNavigateTab('pedidos')}
          className="bg-white rounded-2xl border border-stone-200/90 hover:border-forest-300 shadow-2xs p-4 sm:p-5 text-left flex items-center gap-3.5 transition-colors cursor-pointer"
        >
          <span className="w-11 h-11 rounded-xl bg-forest-50 text-forest-900 flex items-center justify-center shrink-0">
            <ShoppingBag size={20} />
          </span>
          <div className="min-w-0">
            <p className="text-xs text-stone-500 font-medium truncate">Pedidos nuevos</p>
            <p className="font-serif text-2xl sm:text-3xl font-bold text-forest-900 tabular-nums">
              {newOrdersCount}
            </p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigateTab('pagos')}
          className="bg-white rounded-2xl border border-stone-200/90 hover:border-yolk-500 shadow-2xs p-4 sm:p-5 text-left flex items-center gap-3.5 transition-colors cursor-pointer"
        >
          <span className="w-11 h-11 rounded-xl bg-yolk-500/20 text-yolk-700 flex items-center justify-center shrink-0">
            <Wallet size={20} />
          </span>
          <div className="min-w-0">
            <p className="text-xs text-stone-500 font-medium truncate">Por validar</p>
            <p className="font-serif text-2xl sm:text-3xl font-bold text-yolk-700 tabular-nums">
              {pendingPaymentsCount}
            </p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigateTab('finanzas')}
          className="bg-white rounded-2xl border border-stone-200/90 hover:border-forest-300 shadow-2xs p-4 sm:p-5 text-left flex items-center gap-3.5 transition-colors cursor-pointer"
        >
          <span className="w-11 h-11 rounded-xl bg-forest-50 text-forest-800 flex items-center justify-center shrink-0">
            <TrendingUp size={20} />
          </span>
          <div className="min-w-0">
            <p className="text-xs text-stone-500 font-medium truncate">Ventas hoy</p>
            <p className="font-serif text-xl sm:text-2xl font-bold text-forest-900 tabular-nums truncate">
              {formatPEN(salesToday)}
            </p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigateTab('catalogo')}
          className="bg-white rounded-2xl border border-stone-200/90 hover:border-amber-400 shadow-2xs p-4 sm:p-5 text-left flex items-center gap-3.5 transition-colors cursor-pointer"
        >
          <span className="w-11 h-11 rounded-xl bg-amber-50 text-amber-800 flex items-center justify-center shrink-0">
            <AlertTriangle size={20} />
          </span>
          <div className="min-w-0">
            <p className="text-xs text-stone-500 font-medium truncate">Stock bajo</p>
            <p className="font-serif text-xl sm:text-2xl font-bold text-amber-800 tabular-nums">
              {lowStockProducts.length}{' '}
              <span className="text-xs font-sans font-semibold">
                {lowStockProducts.length === 1 ? 'ítem' : 'ítems'}
              </span>
            </p>
          </div>
        </button>
      </div>

      {/* Actividad reciente */}
      <div className="bg-forest-50/70 rounded-3xl border border-forest-100 p-4 sm:p-6 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-serif text-lg sm:text-xl font-bold text-forest-900">
            Actividad reciente
          </h2>
          <button
            type="button"
            onClick={() => onNavigateTab('pedidos')}
            className="text-xs font-bold text-forest-900 hover:text-yolk-700 inline-flex items-center gap-0.5 cursor-pointer"
          >
            <span>Ver bandeja</span>
            <ChevronRight size={14} />
          </button>
        </div>

        {recentOrders.length === 0 ? (
          <div className="bg-white rounded-2xl border border-stone-200/80 p-8 text-center space-y-2">
            <p className="font-serif text-lg font-bold text-forest-900">
              Aún no hay pedidos registrados
            </p>
            <p className="text-xs sm:text-sm text-stone-600 max-w-md mx-auto">
              Cuando un cliente haga un pedido desde el carrito de la web o suba un comprobante de Yape, aparecerá aquí automáticamente.
            </p>
          </div>
        ) : (
          <div className="space-y-2.5">
            {recentOrders.map((order) => {
              const unread = (order.order_messages ?? []).some(
                (m) => m.sender === 'client' && !m.read_by_admin
              );
              const needsVoucherCheck =
                order.payment_status === 'pending' && Boolean(order.voucher_path);

              return (
                <button
                  key={order.id}
                  type="button"
                  onClick={() =>
                    onNavigateTab(needsVoucherCheck ? 'pagos' : 'pedidos', order.id)
                  }
                  className="w-full bg-white hover:border-forest-400 rounded-2xl border border-stone-200/90 p-3.5 sm:p-4 flex items-center justify-between gap-3 text-left transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                        needsVoucherCheck
                          ? 'bg-yolk-500/25 text-yolk-700'
                          : unread
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-forest-50 text-forest-900'
                      }`}
                    >
                      {needsVoucherCheck ? (
                        <Wallet size={18} />
                      ) : unread ? (
                        <MessageSquare size={18} />
                      ) : (
                        <Truck size={18} />
                      )}
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-forest-900 truncate">
                        {needsVoucherCheck
                          ? `Comprobante ${order.payment_method} por validar`
                          : unread
                          ? `Mensaje de ${order.client_name}`
                          : `Pedido #${order.code} · ${DELIVERY_LABELS[order.delivery_method].short}`}
                      </p>
                      <p className="text-xs text-stone-500 truncate">
                        #{order.code} · {order.client_name} · {formatPEN(order.total_amount)}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 text-xs text-stone-400 shrink-0">
                    <span>{formatRelativeTime(order.created_at)}</span>
                    <ChevronRight size={15} />
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
