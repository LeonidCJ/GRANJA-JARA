'use client';

import { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import {
  Home,
  ShoppingCart,
  Wallet,
  Package,
  BarChart3,
  LogOut,
  RefreshCw,
  ExternalLink,
  Smartphone,
  Bell,
  Menu,
  X,
  Eye,
} from 'lucide-react';
import BrandLogo from '@/components/ui/BrandLogo';
import AdminLogin from '@/components/admin/AdminLogin';
import AdminInicioView from '@/components/admin/AdminInicioView';
import AdminPedidosView from '@/components/admin/AdminPedidosView';
import AdminPagosView from '@/components/admin/AdminPagosView';
import AdminCatalogoView from '@/components/admin/AdminCatalogoView';
import AdminFinanzasView from '@/components/admin/AdminFinanzasView';
import {
  DEMO_BUSINESS_SETTINGS,
  DEMO_LEDGER,
  DEMO_ORDERS,
  DEMO_PRODUCTS,
} from '@/lib/demo-data';
import {
  adminFetchLedger,
  adminFetchOrders,
  fetchBusinessSettings,
  fetchProducts,
  getStoredCustomerSession,
  getStoredSession,
  refreshAuthSession,
  saveStoredCustomerSession,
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
  headerTitle: string;
  icon: React.ComponentType<{ size?: number; className?: string }>;
}> = [
  { id: 'inicio', label: 'Inicio', headerTitle: 'Granja Jara', icon: Home },
  { id: 'pedidos', label: 'Pedidos', headerTitle: 'Pedidos', icon: ShoppingCart },
  { id: 'pagos', label: 'Pagos', headerTitle: 'Validación de Pagos', icon: Wallet },
  { id: 'catalogo', label: 'Catálogo', headerTitle: 'Catálogo', icon: Package },
  { id: 'finanzas', label: 'Finanzas', headerTitle: 'Finanzas', icon: BarChart3 },
];

export default function AdminApp() {
  const [session, setSession] = useState<AuthSession | null>(null);
  const [demoMode, setDemoMode] = useState(false);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [activeTab, setActiveTab] = useState<AdminTab>('inicio');
  const [focusedOrderId, setFocusedOrderId] = useState<string | null>(null);
  const [pedidosInitialMode, setPedidosInitialMode] = useState<'pedidos' | 'mensajes'>('pedidos');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [products, setProducts] = useState<DbProduct[]>([]);
  const [ledger, setLedger] = useState<LedgerEntryRecord[]>([]);
  const [settings, setSettings] = useState<BusinessSettings | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(null);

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

  const refreshAll = useCallback(
    async (showSpinner = true) => {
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
        // Silencioso en auto-refresh
      } finally {
        if (showSpinner) setRefreshing(false);
      }
    },
    [session]
  );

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
    if (demoMode && !session) {
      setDemoMode(false);
      setMobileMenuOpen(false);
      return;
    }
    const customerStored = getStoredCustomerSession();
    if (
      customerStored &&
      session?.user.email &&
      customerStored.user.email.toLowerCase() === session.user.email.toLowerCase()
    ) {
      saveStoredCustomerSession(null);
    }
    await signOutSession(session?.access_token);
    setSession(null);
    setDemoMode(false);
    setOrders([]);
    setLedger([]);
    setMobileMenuOpen(false);
  };

  if (checkingAuth && !demoMode) {
    return (
      <div className="min-h-screen bg-forest-900 flex flex-col items-center justify-center gap-3 text-white">
        <BrandLogo size={74} priority alt="" className="drop-shadow-md" />
        <p className="text-xs font-semibold uppercase tracking-widest text-yolk-500">
          Cargando panel...
        </p>
      </div>
    );
  }

  if (!session && !demoMode) {
    return (
      <AdminLogin
        onSuccess={(s) => setSession(s)}
        canInstallPwa={Boolean(installPrompt)}
        onInstallPwa={handleInstallPwa}
        onEnterDemo={() => setDemoMode(true)}
      />
    );
  }

  const effectiveOrders = demoMode ? DEMO_ORDERS : orders;
  const effectiveProducts = demoMode ? DEMO_PRODUCTS : products;
  const effectiveLedger = demoMode ? DEMO_LEDGER : ledger;
  const effectiveSettings = demoMode ? DEMO_BUSINESS_SETTINGS : settings;
  const displayEmail = demoMode
    ? 'Vista demo · datos simulados'
    : session?.user.email ?? '';

  const pendingPaymentsCount = effectiveOrders.filter(
    (o) => o.payment_status === 'pending' && Boolean(o.voucher_path)
  ).length;
  const unreadInboxCount = effectiveOrders.filter(
    (o) =>
      o.unread_admin ||
      (o.order_messages ?? []).some((m) => m.sender === 'client' && !m.read_by_admin)
  ).length;
  const totalAlerts = pendingPaymentsCount + unreadInboxCount;

  const openTab = (
    tab: AdminTab,
    orderId?: string,
    mode: 'pedidos' | 'mensajes' = 'pedidos'
  ) => {
    setActiveTab(tab);
    setFocusedOrderId(orderId ?? null);
    setPedidosInitialMode(mode);
    setMobileMenuOpen(false);
  };

  const currentNav = NAV_ITEMS.find((n) => n.id === activeTab) ?? NAV_ITEMS[0];

  return (
    <div className="min-h-screen bg-cream-100 text-earth-900 flex flex-col md:flex-row overflow-x-clip">
      {/* =======================================================
          SIDEBAR TABLET / ESCRITORIO (md+):
          - md (768-1023px): rail compacto de 80px con íconos y tooltips
          - lg (1024-1279px): barra lateral completa de 240px
          - xl (1280px+): barra lateral completa de 256px
      ======================================================= */}
      <aside className="hidden md:flex md:w-20 lg:w-60 xl:w-64 md:flex-col md:fixed md:inset-y-0 md:left-0 z-30 bg-forest-900 text-white border-r border-white/10">
        <div className="px-3 lg:px-5 py-4 lg:py-5 border-b border-white/12 flex items-center justify-center lg:justify-start gap-3">
          <BrandLogo size={42} priority alt="" className="shrink-0" />
          <div className="hidden lg:block min-w-0">
            <p className="font-serif text-lg xl:text-xl font-bold leading-tight truncate">
              Granja Jara
            </p>
            <p className="text-[11px] font-semibold text-yolk-500">
              Panel Administrativo
            </p>
          </div>
        </div>

        <nav
          aria-label="Navegación panel administrador"
          className="flex-1 px-2.5 lg:px-3 py-4 lg:py-5 space-y-1.5 overflow-y-auto"
        >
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
                title={item.label}
                aria-label={item.label}
                aria-current={active ? 'page' : undefined}
                onClick={() => openTab(item.id)}
                className={`relative w-full min-h-[46px] px-2 lg:px-3.5 py-2.5 rounded-2xl flex items-center justify-center lg:justify-between gap-3 text-sm font-semibold transition-[transform,background-color,color] duration-150 active:scale-[0.98] cursor-pointer ${
                  active
                    ? 'bg-yolk-500 text-forest-900 shadow-xs'
                    : 'text-sage-100 hover:bg-white/10 hover:text-white'
                }`}
              >
                <span className="flex items-center gap-3 min-w-0">
                  <Icon size={19} className="shrink-0" />
                  <span className="hidden lg:inline truncate">{item.label}</span>
                </span>
                {badge > 0 && (
                  <span
                    className={`lg:static absolute top-1.5 right-1.5 min-w-[18px] h-[18px] lg:h-auto lg:min-w-0 px-1 lg:px-2 lg:py-0.5 rounded-full text-[10px] lg:text-[11px] font-extrabold tabular-nums flex items-center justify-center ${
                      active ? 'bg-forest-900 text-yolk-500' : 'bg-red-500 text-white'
                    }`}
                  >
                    {badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="p-2.5 lg:p-4 border-t border-white/12 space-y-2">
          {installPrompt && (
            <button
              type="button"
              onClick={handleInstallPwa}
              title="Instalar app (PWA)"
              aria-label="Instalar app (PWA)"
              className="w-full min-h-[40px] px-2 lg:px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-semibold text-yolk-500 flex items-center justify-center gap-2 cursor-pointer transition-colors"
            >
              <Smartphone size={16} className="shrink-0" />
              <span className="hidden lg:inline truncate">Instalar app (PWA)</span>
            </button>
          )}
          <Link
            href="/"
            target="_blank"
            title="Ver tienda pública"
            aria-label="Ver tienda pública"
            className="w-full min-h-[40px] px-2 lg:px-3.5 py-2 rounded-xl bg-white/8 hover:bg-white/15 text-xs font-semibold text-sage-100 flex items-center justify-center gap-2 transition-colors"
          >
            <ExternalLink size={15} className="shrink-0" />
            <span className="hidden lg:inline truncate">Ver tienda pública</span>
          </Link>
          <div className="flex items-center justify-center lg:justify-between gap-2 pt-1.5 px-1">
            <span className="hidden lg:inline text-[11px] text-sage-200/80 truncate">
              {displayEmail}
            </span>
            <button
              type="button"
              onClick={handleLogout}
              aria-label="Cerrar sesión"
              title="Cerrar sesión"
              className="p-2 rounded-lg bg-white/8 hover:bg-red-500/25 text-sage-100 hover:text-white cursor-pointer transition-colors"
            >
              <LogOut size={15} />
            </button>
          </div>
        </div>
      </aside>

      {/* =======================================================
          CABECERA CURVA MÓVIL (< md) — estilo app nativa
      ======================================================= */}
      <header className="md:hidden sticky top-0 z-30 bg-forest-900 text-white px-4 pt-3.5 pb-4 rounded-b-[26px] shadow-md">
        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            aria-label="Abrir menú"
            className="w-10 h-10 rounded-full hover:bg-white/10 flex items-center justify-center cursor-pointer"
          >
            <Menu size={22} />
          </button>

          <div className="flex items-center gap-2 min-w-0">
            {activeTab === 'inicio' && <BrandLogo size={36} priority alt="" />}
            <span className="font-serif text-xl font-bold tracking-tight truncate">
              {currentNav.headerTitle}
            </span>
          </div>

          <button
            type="button"
            onClick={() =>
              activeTab === 'pagos'
                ? void refreshAll(true)
                : openTab(pendingPaymentsCount > 0 ? 'pagos' : 'pedidos', undefined, 'mensajes')
            }
            aria-label={activeTab === 'pagos' ? 'Actualizar comprobantes' : `Notificaciones (${totalAlerts})`}
            className="relative w-10 h-10 rounded-full hover:bg-white/10 flex items-center justify-center cursor-pointer"
          >
            {activeTab === 'pagos' ? (
              <RefreshCw size={19} className={refreshing ? 'animate-spin' : ''} />
            ) : (
              <>
                <Bell size={20} />
                {totalAlerts > 0 && (
                  <span className="absolute top-1 right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-red-500 text-white text-[10px] font-extrabold flex items-center justify-center ring-2 ring-forest-900">
                    {totalAlerts}
                  </span>
                )}
              </>
            )}
          </button>
        </div>
      </header>

      {/* Drawer lateral móvil desde el icono hamburguesa */}
      {mobileMenuOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Menú del panel"
          onClick={() => setMobileMenuOpen(false)}
          className="md:hidden fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-72 max-w-[82vw] bg-forest-900 text-white h-full p-5 flex flex-col justify-between shadow-2xl"
          >
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <BrandLogo size={42} alt="" />
                  <div>
                    <p className="font-serif text-lg font-bold leading-tight">Granja Jara</p>
                    <p className="text-[11px] text-yolk-500 truncate max-w-[140px]">
                      {displayEmail}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  aria-label="Cerrar menú"
                  className="w-9 h-9 rounded-full bg-white/10 flex items-center justify-center cursor-pointer"
                >
                  <X size={18} />
                </button>
              </div>

              <div className="space-y-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setDemoMode((v) => !v);
                    setMobileMenuOpen(false);
                  }}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white/10 text-left text-sm font-semibold flex items-center gap-2.5 cursor-pointer"
                >
                  <Eye size={16} className="text-yolk-500" />
                  <span>{demoMode ? 'Salir de datos simulados' : 'Ver con datos simulados'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    void refreshAll(true);
                    setMobileMenuOpen(false);
                  }}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white/10 text-left text-sm font-semibold flex items-center gap-2.5 cursor-pointer"
                >
                  <RefreshCw size={16} className={refreshing ? 'animate-spin' : ''} />
                  <span>Actualizar datos ahora</span>
                </button>

                {installPrompt && (
                  <button
                    type="button"
                    onClick={handleInstallPwa}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-yolk-500 text-forest-900 text-left text-sm font-bold flex items-center gap-2.5 cursor-pointer"
                  >
                    <Smartphone size={16} />
                    <span>Instalar en inicio (PWA)</span>
                  </button>
                )}

                <Link
                  href="/"
                  target="_blank"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white/8 text-sm font-semibold text-sage-100 flex items-center gap-2.5"
                >
                  <ExternalLink size={16} />
                  <span>Abrir tienda pública</span>
                </Link>
              </div>
            </div>

            <button
              type="button"
              onClick={handleLogout}
              className="w-full px-3.5 py-3 rounded-xl bg-red-500/20 hover:bg-red-500/30 text-red-100 text-sm font-bold flex items-center justify-center gap-2 cursor-pointer"
            >
              <LogOut size={16} />
              <span>Cerrar sesión</span>
            </button>
          </div>
        </div>
      )}

      {/* =======================================================
          ÁREA PRINCIPAL (Móvil + Tablet + PC)
      ======================================================= */}
      <div className="flex-1 md:pl-20 lg:pl-60 xl:pl-64 flex flex-col min-w-0">
        {/* Barra superior Tablet/PC (md+) */}
        <div className="hidden md:flex items-center justify-between gap-4 px-5 lg:px-7 xl:px-8 h-16 bg-white/95 backdrop-blur-xs border-b border-stone-200/80 sticky top-0 z-20">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="text-xs font-bold uppercase tracking-widest text-yolk-700 truncate">
              {currentNav.headerTitle}
            </span>
            <span className="text-stone-300 shrink-0" aria-hidden="true">
              /
            </span>
            <span className="text-xs text-stone-500 truncate">
              Jumbilla, Bongará, Amazonas
            </span>
          </div>
          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setDemoMode((v) => !v)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-bold cursor-pointer transition-colors ${
                demoMode
                  ? 'bg-yolk-500 border-yolk-500 text-forest-900'
                  : 'bg-cream-100 hover:bg-cream-200 border-stone-200 text-forest-900'
              }`}
            >
              <Eye size={13} />
              <span>{demoMode ? 'Modo demo activo' : 'Datos simulados'}</span>
            </button>
            {totalAlerts > 0 && (
              <button
                type="button"
                onClick={() =>
                  openTab(pendingPaymentsCount > 0 ? 'pagos' : 'pedidos', undefined, 'mensajes')
                }
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-red-50 hover:bg-red-100/80 border border-red-200 text-red-700 text-xs font-bold cursor-pointer transition-colors"
              >
                <Bell size={13} />
                <span>{totalAlerts} pendientes</span>
              </button>
            )}
            {!demoMode && (
              <button
                type="button"
                onClick={() => void refreshAll(true)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-cream-100 hover:bg-cream-200 border border-stone-200 text-xs font-semibold text-forest-900 cursor-pointer transition-colors"
              >
                <RefreshCw size={13} className={refreshing ? 'animate-spin' : ''} />
                <span>{refreshing ? 'Actualizando...' : 'Actualizar'}</span>
              </button>
            )}
          </div>
        </div>

        <main className="flex-1 px-4 sm:px-6 lg:px-7 xl:px-8 py-5 sm:py-6 pb-24 md:pb-10 max-w-[1440px] w-full mx-auto min-w-0">
          {demoMode && (
            <div className="mb-5 rounded-2xl bg-amber-50 border border-amber-200 px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm text-amber-950">
              <p className="font-medium">
                <strong>Vista con datos simulados:</strong> estás previsualizando pedidos, comprobantes y finanzas de muestra (no afecta tu base de datos real).
              </p>
              <button
                type="button"
                onClick={() => setDemoMode(false)}
                className="px-3 py-1.5 rounded-xl bg-white border border-amber-300 text-xs font-bold text-amber-950 hover:bg-amber-100 cursor-pointer"
              >
                {session ? 'Volver a datos reales' : 'Salir e iniciar sesión'}
              </button>
            </div>
          )}

          {activeTab === 'inicio' && (
            <AdminInicioView
              orders={effectiveOrders}
              products={effectiveProducts}
              ledger={effectiveLedger}
              onNavigateTab={(tab, orderId, mode) => openTab(tab, orderId, mode)}
            />
          )}

          {activeTab === 'pedidos' && (
            <AdminPedidosView
              key={`${focusedOrderId ?? 'pedidos'}-${pedidosInitialMode}-${demoMode ? 'demo' : 'real'}`}
              orders={effectiveOrders}
              products={effectiveProducts}
              initialOrderId={focusedOrderId}
              initialMode={pedidosInitialMode}
              onRefresh={refreshAll}
              onOpenPayment={(orderId) => openTab('pagos', orderId)}
            />
          )}

          {activeTab === 'pagos' && (
            <AdminPagosView
              key={`${focusedOrderId ?? 'pagos'}-${demoMode ? 'demo' : 'real'}`}
              orders={effectiveOrders}
              initialOrderId={focusedOrderId}
              onRefresh={refreshAll}
            />
          )}

          {activeTab === 'catalogo' && (
            <AdminCatalogoView
              products={effectiveProducts}
              settings={effectiveSettings}
              onRefresh={refreshAll}
            />
          )}

          {activeTab === 'finanzas' && (
            <AdminFinanzasView ledger={effectiveLedger} onRefresh={refreshAll} />
          )}
        </main>
      </div>

      {/* =======================================================
          BARRA INFERIOR FIJA MÓVIL (< md) — 5 pestañas estilo app
      ======================================================= */}
      <nav
        aria-label="Navegación inferior"
        className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-white border-t border-stone-200/90 px-2 py-1.5 shadow-[0_-4px_20px_rgba(0,0,0,0.06)]"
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
                aria-current={active ? 'page' : undefined}
                onClick={() => openTab(item.id)}
                className={`relative min-h-[54px] rounded-2xl flex flex-col items-center justify-center gap-0.5 text-[11px] transition-[transform,color] duration-150 active:scale-95 cursor-pointer ${
                  active
                    ? 'text-forest-900 font-bold'
                    : 'text-stone-400 font-medium hover:text-stone-600'
                }`}
              >
                <span
                  className={`w-9 h-7 rounded-full flex items-center justify-center transition-colors ${
                    active ? 'bg-forest-50 text-forest-900' : ''
                  }`}
                >
                  <Icon size={19} />
                </span>
                <span>{item.label}</span>
                {badge > 0 && (
                  <span className="absolute top-1 right-2.5 min-w-[16px] h-4 px-1 rounded-full bg-red-500 text-white text-[10px] font-extrabold flex items-center justify-center">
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
