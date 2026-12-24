'use client';

import { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import {
  Home,
  ShoppingCart,
  Wallet,
  Package,
  BarChart3,
  Sprout,
  LogOut,
  RefreshCw,
  ExternalLink,
  Smartphone,
  Bell,
} from 'lucide-react';
import AdminLogin from '@/components/admin/AdminLogin';
import AdminInicioView from '@/components/admin/AdminInicioView';
import AdminPedidosView from '@/components/admin/AdminPedidosView';
import AdminPagosView from '@/components/admin/AdminPagosView';
import AdminCatalogoView from '@/components/admin/AdminCatalogoView';
import AdminFinanzasView from '@/components/admin/AdminFinanzasView';
import {
  adminFetchLedger,
  adminFetchOrders,
  fetchBusinessSettings,
  fetchProducts,
  getStoredSession,
  refreshAuthSession,
  signOutSession,
  verifyIsAdmin,
} from '@/lib/supabase';
import type {
  AuthSession,
  BusinessSettings,
  DbProduct,
  LedgerEntryRecord,
  OrderRecord,
} from '@/lib/types';

type AdminTab = 'inicio' | 'pedidos' | 'pagos' | 'catalogo' | 'finanzas';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

const NAV_ITEMS: Array<{
  id: AdminTab;
  label: string;
  icon: React.ComponentType<{ size?: number; className?: string }>;
}> = [
  { id: 'inicio', label: 'Inicio', icon: Home },
  { id: 'pedidos', label: 'Pedidos', icon: ShoppingCart },
  { id: 'pagos', label: 'Pagos', icon: Wallet },
  { id: 'catalogo', label: 'Catálogo', icon: Package },
  { id: 'finanzas', label: 'Finanzas', icon: BarChart3 },
];

export default function AdminApp() {
  const [session, setSession] = useState<AuthSession | null>(null);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [activeTab, setActiveTab] = useState<AdminTab>('inicio');
  const [focusedOrderId, setFocusedOrderId] = useState<string | null>(null);

  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [products, setProducts] = useState<DbProduct[]>([]);
  const [ledger, setLedger] = useState<LedgerEntryRecord[]>([]);
  const [settings, setSettings] = useState<BusinessSettings | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(null);

  // Captura evento de instalación PWA (Android Chrome / Desktop Chrome / Edge)
  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault();
      setInstallPrompt(e as BeforeInstallPromptEvent);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  const handleInstallPwa = async () => {
    if (!installPrompt) return;
    await installPrompt.prompt();
    setInstallPrompt(null);
  };

  // Validar sesión guardada al montar
  useEffect(() => {
    let mounted = true;
    const bootstrapAuth = async () => {
      const stored = getStoredSession();
      if (!stored) {
        if (mounted) setCheckingAuth(false);
        return;
      }
      try {
        let valid = stored;
        if (Date.now() > stored.expires_at - 60_000) {
          const refreshed = await refreshAuthSession(stored);
          if (!refreshed) {
            if (mounted) setCheckingAuth(false);
            return;
          }
          valid = refreshed;
        }
        const ok = await verifyIsAdmin(valid.access_token);
        if (mounted) {
          setSession(ok ? valid : null);
        }
      } catch {
        if (mounted) setSession(null);
      } finally {
        if (mounted) setCheckingAuth(false);
      }
    };
    bootstrapAuth();
    return () => {
      mounted = false;
    };
  }, []);

  const refreshAll = useCallback(async (showSpinner = true) => {
    if (!session) return;
    if (showSpinner) setRefreshing(true);
    try {
      const [ord, prods, led, cfg] = await Promise.all([
        adminFetchOrders(),
        fetchProducts(),
        adminFetchLedger(),
        fetchBusinessSettings(),
      ]);
      setOrders(ord);
      setProducts(prods);
      setLedger(led);
      setSettings(cfg);
    } catch {
      // Si falla por sesión expirada, el usuario podrá reintentar o cerrar sesión
    } finally {
      if (showSpinner) setRefreshing(false);
    }
  }, [session]);

  useEffect(() => {
    if (!session) return;
    let mounted = true;
    const loadSilent = async () => {
      if (!mounted) return;
      await refreshAll(false);
    };
    void loadSilent();
    const timer = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        void refreshAll(false);
      }
    }, 10000);
    return () => {
      mounted = false;
      window.clearInterval(timer);
    };
  }, [session, refreshAll]);

  const handleLogout = async () => {
    await signOutSession(session?.access_token);
    setSession(null);
    setOrders([]);
    setLedger([]);
  };

  if (checkingAuth) {
    return (
      <div className="min-h-screen bg-forest-900 flex flex-col items-center justify-center gap-3 text-white">
        <span className="w-14 h-14 rounded-2xl bg-yolk-500 text-forest-900 flex items-center justify-center">
          <Sprout size={28} strokeWidth={2.2} />
        </span>
        <p className="text-xs font-semibold uppercase tracking-widest text-yolk-500">
          Verificando acceso...
        </p>
      </div>
    );
  }

  if (!session) {
    return (
      <AdminLogin
        onSuccess={(s) => setSession(s)}
        canInstallPwa={Boolean(installPrompt)}
        onInstallPwa={handleInstallPwa}
      />
    );
  }

  const pendingPaymentsCount = orders.filter(
    (o) => o.payment_status === 'pending' && Boolean(o.voucher_path)
  ).length;
  const unreadInboxCount = orders.filter(
    (o) =>
      o.unread_admin ||
      (o.order_messages ?? []).some((m) => m.sender === 'client' && !m.read_by_admin)
  ).length;
  const totalAlerts = pendingPaymentsCount + unreadInboxCount;

  const openTab = (tab: AdminTab, orderId?: string) => {
    setActiveTab(tab);
    setFocusedOrderId(orderId ?? null);
  };

  return (
    <div className="min-h-screen bg-cream-100 text-earth-900 flex flex-col lg:flex-row">
      {/* =======================================================
          SIDEBAR ESCRITORIO / PC (lg+)
      ======================================================= */}
      <aside className="hidden lg:flex lg:w-64 xl:w-72 lg:flex-col lg:fixed lg:inset-y-0 lg:left-0 z-30 bg-forest-900 text-white border-r border-white/10">
        <div className="px-6 py-6 border-b border-white/12 flex items-center gap-3">
          <span className="w-11 h-11 rounded-xl bg-yolk-500 text-forest-900 flex items-center justify-center shrink-0">
            <Sprout size={22} strokeWidth={2.2} />
          </span>
          <div className="min-w-0">
            <p className="font-serif text-xl font-bold leading-tight truncate">Granja Jara</p>
            <p className="text-[11px] font-semibold text-yolk-500 flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-[#25D366]" />
              <span>En vivo · Panel PC</span>
            </p>
          </div>
        </div>

        <nav aria-label="Navegación panel administrador" className="flex-1 px-3 py-5 space-y-1.5">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            const badge =
              item.id === 'pagos'
                ? pendingPaymentsCount
                : item.id === 'pedidos'
                ? unreadInboxCount
                : 0;

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => openTab(item.id)}
                className={`w-full min-h-[46px] px-4 py-2.5 rounded-xl flex items-center justify-between gap-3 text-sm font-semibold transition-colors cursor-pointer ${
                  active
                    ? 'bg-yolk-500 text-forest-900 shadow-xs'
                    : 'text-sage-100 hover:bg-white/10 hover:text-white'
                }`}
              >
                <span className="flex items-center gap-3">
                  <Icon size={18} />
                  <span>{item.label}</span>
                </span>
                {badge > 0 && (
                  <span
                    className={`px-2 py-0.5 rounded-full text-[11px] font-extrabold tabular-nums ${
                      active ? 'bg-forest-900 text-yolk-500' : 'bg-yolk-500 text-forest-900'
                    }`}
                  >
                    {badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-white/12 space-y-2">
          {installPrompt && (
            <button
              type="button"
              onClick={handleInstallPwa}
              className="w-full px-3.5 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-semibold text-yolk-500 flex items-center justify-center gap-2 cursor-pointer"
            >
              <Smartphone size={15} />
              <span>Instalar app (PWA)</span>
            </button>
          )}
          <Link
            href="/"
            target="_blank"
            className="w-full px-3.5 py-2 rounded-xl bg-white/8 hover:bg-white/15 text-xs font-semibold text-sage-100 flex items-center justify-center gap-2 transition-colors"
          >
            <span>Ver tienda pública</span>
            <ExternalLink size={13} />
          </Link>
          <div className="flex items-center justify-between gap-2 pt-2 px-1">
            <span className="text-[11px] text-sage-200/80 truncate">{session.user.email}</span>
            <button
              type="button"
              onClick={handleLogout}
              aria-label="Cerrar sesión"
              title="Cerrar sesión"
              className="p-2 rounded-lg bg-white/8 hover:bg-red-500/25 text-sage-100 hover:text-white cursor-pointer"
            >
              <LogOut size={15} />
            </button>
          </div>
        </div>
      </aside>

      {/* =======================================================
          CABECERA CURVA MÓVIL (< lg)
      ======================================================= */}
      <header className="lg:hidden sticky top-0 z-30 bg-forest-900 text-white px-4 py-3.5 rounded-b-3xl shadow-md flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="w-10 h-10 rounded-xl bg-yolk-500 text-forest-900 flex items-center justify-center shrink-0">
            <Sprout size={20} strokeWidth={2.2} />
          </span>
          <div className="min-w-0">
            <p className="font-serif text-lg font-bold leading-tight truncate">Granja Jara</p>
            <p className="text-[11px] text-yolk-500 font-semibold flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-[#25D366]" />
              <span>En vivo · /admin</span>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => openTab(pendingPaymentsCount > 0 ? 'pagos' : 'pedidos')}
            aria-label={`Notificaciones (${totalAlerts})`}
            className="relative w-10 h-10 rounded-full bg-white/10 flex items-center justify-center cursor-pointer"
          >
            <Bell size={18} />
            {totalAlerts > 0 && (
              <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-red-600 text-white text-[10px] font-extrabold flex items-center justify-center">
                {totalAlerts}
              </span>
            )}
          </button>
          <button
            type="button"
            onClick={handleLogout}
            aria-label="Cerrar sesión"
            className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center cursor-pointer"
          >
            <LogOut size={16} />
          </button>
        </div>
      </header>

      {/* =======================================================
          ÁREA PRINCIPAL (Móvil + PC)
      ======================================================= */}
      <div className="flex-1 lg:pl-64 xl:pl-72 flex flex-col min-w-0">
        {/* Barra superior sutil en PC */}
        <div className="hidden lg:flex items-center justify-between gap-4 px-8 py-4 bg-white border-b border-stone-200/80 sticky top-0 z-20">
          <p className="text-xs font-bold uppercase tracking-widest text-yolk-700">
            Panel Administrativo · Jumbilla, Amazonas
          </p>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => refreshAll()}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-cream-100 hover:bg-cream-200 border border-stone-200 text-xs font-semibold text-forest-900 cursor-pointer"
            >
              <RefreshCw size={13} className={refreshing ? 'animate-spin' : ''} />
              <span>{refreshing ? 'Actualizando...' : 'Actualizar datos'}</span>
            </button>
          </div>
        </div>

        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 pb-24 lg:pb-10 max-w-7xl w-full mx-auto">
          {activeTab === 'inicio' && (
            <AdminInicioView
              orders={orders}
              products={products}
              ledger={ledger}
              onNavigateTab={(tab, orderId) => openTab(tab, orderId)}
            />
          )}

          {activeTab === 'pedidos' && (
            <AdminPedidosView
              key={focusedOrderId ?? 'pedidos'}
              orders={orders}
              initialOrderId={focusedOrderId}
              onRefresh={refreshAll}
              onOpenPayment={(orderId) => openTab('pagos', orderId)}
            />
          )}

          {activeTab === 'pagos' && (
            <AdminPagosView
              key={focusedOrderId ?? 'pagos'}
              orders={orders}
              initialOrderId={focusedOrderId}
              onRefresh={refreshAll}
            />
          )}

          {activeTab === 'catalogo' && (
            <AdminCatalogoView
              products={products}
              settings={settings}
              onRefresh={refreshAll}
            />
          )}

          {activeTab === 'finanzas' && (
            <AdminFinanzasView ledger={ledger} onRefresh={refreshAll} />
          )}
        </main>
      </div>

      {/* =======================================================
          BARRA INFERIOR FIJA MÓVIL (< lg) — 5 pestañas
      ======================================================= */}
      <nav
        aria-label="Navegación inferior"
        className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-white border-t border-stone-200 px-2 py-1.5 shadow-lg"
      >
        <div className="grid grid-cols-5 gap-1 max-w-lg mx-auto">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            const badge =
              item.id === 'pagos'
                ? pendingPaymentsCount
                : item.id === 'pedidos'
                ? unreadInboxCount
                : 0;

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => openTab(item.id)}
                className={`relative min-h-[52px] rounded-xl flex flex-col items-center justify-center gap-0.5 text-[11px] font-semibold transition-colors cursor-pointer ${
                  active ? 'bg-forest-50 text-forest-900 font-bold' : 'text-stone-500'
                }`}
              >
                <Icon size={19} className={active ? 'text-forest-900' : 'text-stone-500'} />
                <span>{item.label}</span>
                {badge > 0 && (
                  <span className="absolute top-1 right-2 min-w-[16px] h-4 px-1 rounded-full bg-yolk-500 text-forest-900 text-[10px] font-extrabold flex items-center justify-center">
                    {badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
