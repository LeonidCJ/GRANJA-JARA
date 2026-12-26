'use client';

import { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import dynamic from 'next/dynamic';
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
  AlertCircle,
} from 'lucide-react';
import BrandLogo from '@/components/ui/BrandLogo';
import AdminLogin from '@/components/admin/AdminLogin';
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

function ViewSkeleton() {
  return (
    <div className="space-y-4 animate-pulse" aria-busy="true" aria-label="Cargando sección">
      <div className="h-8 w-56 rounded-xl bg-stone-200/80" />
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="h-28 rounded-[22px] bg-white border border-stone-200/70" />
        <div className="h-28 rounded-[22px] bg-white border border-stone-200/70" />
        <div className="h-28 rounded-[22px] bg-white border border-stone-200/70" />
        <div className="h-28 rounded-[22px] bg-white border border-stone-200/70" />
      </div>
      <div className="h-72 rounded-[26px] bg-white border border-stone-200/70" />
    </div>
  );
}

const AdminInicioView = dynamic(() => import('@/components/admin/AdminInicioView'), {
  loading: () => <ViewSkeleton />,
});
const AdminPedidosView = dynamic(() => import('@/components/admin/AdminPedidosView'), {
  loading: () => <ViewSkeleton />,
});
const AdminPagosView = dynamic(() => import('@/components/admin/AdminPagosView'), {
  loading: () => <ViewSkeleton />,
});
const AdminCatalogoView = dynamic(() => import('@/components/admin/AdminCatalogoView'), {
  loading: () => <ViewSkeleton />,
});
const AdminFinanzasView = dynamic(() => import('@/components/admin/AdminFinanzasView'), {
  loading: () => <ViewSkeleton />,
});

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
  { id: 'inicio', label: 'Inicio', headerTitle: 'Resumen del negocio', icon: Home },
  { id: 'pedidos', label: 'Pedidos', headerTitle: 'Pedidos y Mensajes', icon: ShoppingCart },
  { id: 'pagos', label: 'Pagos', headerTitle: 'Validación de Pagos', icon: Wallet },
  { id: 'catalogo', label: 'Catálogo', headerTitle: 'Catálogo y Cobros', icon: Package },
  { id: 'finanzas', label: 'Finanzas', headerTitle: 'Finanzas', icon: BarChart3 },
];

export default function AdminApp() {
  const [session, setSession] = useState<AuthSession | null>(null);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [activeTab, setActiveTab] = useState<AdminTab>('inicio');
  const [focusedOrderId, setFocusedOrderId] = useState<string | null>(null);
  const [pedidosInitialMode, setPedidosInitialMode] = useState<'pedidos' | 'mensajes'>('pedidos');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [confirmLogout, setConfirmLogout] = useState(false);

  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [products, setProducts] = useState<DbProduct[]>([]);
  const [ledger, setLedger] = useState<LedgerEntryRecord[]>([]);
  const [settings, setSettings] = useState<BusinessSettings | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [syncError, setSyncError] = useState<string | null>(null);
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(null);

  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(null);

  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault();
      setInstallPrompt(e as BeforeInstallPromptEvent);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMobileMenuOpen(false);
        setConfirmLogout(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [mobileMenuOpen]);

  useEffect(() => {
    if (!confirmLogout) return;
    const timer = window.setTimeout(() => setConfirmLogout(false), 4500);
    return () => window.clearTimeout(timer);
  }, [confirmLogout]);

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
    void bootstrapAuth();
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
        setSyncError(null);
        setLastSyncedAt(
          new Date().toLocaleTimeString('es-PE', {
            hour: '2-digit',
            minute: '2-digit',
          })
        );
      } catch (err) {
        if (showSpinner) {
          setSyncError(
            err instanceof Error
              ? err.message
              : 'No pudimos actualizar los datos. Verifica tu conexión.'
          );
        }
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
      if (document.visibilityState !== 'visible') return;
      const activeTag = document.activeElement?.tagName;
      if (activeTag === 'INPUT' || activeTag === 'TEXTAREA' || activeTag === 'SELECT') {
        return;
      }
      void refreshAll(false);
    }, 15000);
    return () => {
      mounted = false;
      window.clearInterval(timer);
    };
  }, [session, refreshAll]);

  const handleLogout = async () => {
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
    setOrders([]);
    setLedger([]);
    setConfirmLogout(false);
    setMobileMenuOpen(false);
  };

  if (checkingAuth) {
    return (
      <div className="min-h-screen bg-forest-900 flex flex-col items-center justify-center gap-3 text-white">
        <BrandLogo size={74} priority alt="" className="drop-shadow-md" />
        <p className="text-xs font-semibold uppercase tracking-widest text-yolk-500">
          Cargando panel...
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

  const openTab = (
    tab: AdminTab,
    orderId?: string,
    mode: 'pedidos' | 'mensajes' = 'pedidos'
  ) => {
    setActiveTab(tab);
    setFocusedOrderId(orderId ?? null);
    setPedidosInitialMode(mode);
    setMobileMenuOpen(false);
    setConfirmLogout(false);
  };

  const currentNav = NAV_ITEMS.find((n) => n.id === activeTab) ?? NAV_ITEMS[0];

  return (
    <div className="min-h-screen bg-cream-100 text-earth-900 flex flex-col md:flex-row overflow-x-clip">
      {/* =======================================================
          SIDEBAR TABLET / ESCRITORIO (md+):
          - md (768-1023px): rail compacto de 88px con íconos y etiqueta visible
          - lg (1024-1279px): barra lateral completa de 240px
          - xl (1280px+): barra lateral completa de 256px
      ======================================================= */}
      <aside className="hidden md:flex md:w-[88px] lg:w-60 xl:w-64 md:flex-col md:fixed md:inset-y-0 md:left-0 z-30 bg-forest-900 text-white border-r border-white/10">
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
          className="flex-1 px-2 lg:px-3 py-4 lg:py-5 space-y-1.5 overflow-y-auto"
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
                aria-current={active ? 'page' : undefined}
                onClick={() => openTab(item.id)}
                className={`relative w-full min-h-[54px] lg:min-h-[46px] px-1.5 lg:px-3.5 py-2 lg:py-2.5 rounded-2xl flex flex-col lg:flex-row items-center justify-center lg:justify-between gap-1 lg:gap-3 text-sm font-semibold transition-[transform,background-color,color] duration-150 active:scale-[0.97] cursor-pointer ${
                  active
                    ? 'bg-yolk-500 text-forest-900 shadow-xs'
                    : 'text-sage-100 hover:bg-white/10 hover:text-white'
                }`}
              >
                <span className="flex flex-col lg:flex-row items-center gap-1 lg:gap-3 min-w-0">
                  <Icon size={19} className="shrink-0" />
                  <span className="text-[10px] lg:text-sm leading-tight truncate">
                    {item.label}
                  </span>
                </span>
                {badge > 0 && (
                  <span
                    className={`lg:static absolute top-1 right-1.5 min-w-[18px] h-[18px] lg:h-auto lg:min-w-0 px-1 lg:px-2 lg:py-0.5 rounded-full text-[10px] lg:text-[11px] font-extrabold tabular-nums flex items-center justify-center ${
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
              aria-label="Instalar app (PWA)"
              className="w-full min-h-[40px] px-2 lg:px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-semibold text-yolk-500 flex items-center justify-center gap-2 cursor-pointer transition-[transform,background-color] duration-150 active:scale-[0.97]"
            >
              <Smartphone size={16} className="shrink-0" />
              <span className="hidden lg:inline truncate">Instalar app</span>
            </button>
          )}
          <Link
            href="/"
            target="_blank"
            aria-label="Ver tienda pública"
            className="w-full min-h-[40px] px-2 lg:px-3.5 py-2 rounded-xl bg-white/8 hover:bg-white/15 text-xs font-semibold text-sage-100 flex items-center justify-center gap-2 transition-colors"
          >
            <ExternalLink size={15} className="shrink-0" />
            <span className="hidden lg:inline truncate">Ver tienda pública</span>
          </Link>

          {/* Cierre de sesión con confirmación en 2 pasos */}
          {confirmLogout ? (
            <div className="rounded-xl bg-red-500/20 border border-red-400/30 p-2 space-y-1.5">
              <p className="text-[10px] lg:text-[11px] font-bold text-center text-white">
                ¿Cerrar sesión?
              </p>
              <div className="grid grid-cols-2 gap-1">
                <button
                  type="button"
                  onClick={handleLogout}
                  className="py-1 rounded-lg bg-red-500 hover:bg-red-600 text-white text-[11px] font-bold cursor-pointer active:scale-95 transition-transform"
                >
                  Sí
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmLogout(false)}
                  className="py-1 rounded-lg bg-white/15 hover:bg-white/25 text-white text-[11px] font-bold cursor-pointer active:scale-95 transition-transform"
                >
                  No
                </button>
              </div>
            </div>
          ) : (
            <div className="flex flex-col lg:flex-row items-center justify-center lg:justify-between gap-1.5 pt-1.5 px-1">
              <span className="hidden lg:inline text-[11px] text-sage-200/85 truncate">
                {session.user.email}
              </span>
              <button
                type="button"
                onClick={() => setConfirmLogout(true)}
                aria-label="Cerrar sesión"
                className="w-full lg:w-auto px-2.5 py-2 rounded-lg bg-white/8 hover:bg-red-500/25 text-sage-100 hover:text-white cursor-pointer flex items-center justify-center gap-1.5 text-[11px] font-semibold transition-[transform,background-color,color] duration-150 active:scale-95"
              >
                <LogOut size={15} className="shrink-0" />
                <span className="lg:hidden">Salir</span>
              </button>
            </div>
          )}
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
            className="w-10 h-10 rounded-full hover:bg-white/10 active:scale-95 flex items-center justify-center cursor-pointer transition-transform"
          >
            <Menu size={22} />
          </button>

          <div className="flex items-center gap-2 min-w-0">
            {activeTab === 'inicio' && <BrandLogo size={34} priority alt="" />}
            <span className="font-serif text-lg font-bold tracking-tight truncate">
              {activeTab === 'inicio' ? 'Granja Jara' : currentNav.headerTitle}
            </span>
          </div>

          <button
            type="button"
            onClick={() =>
              activeTab === 'pagos'
                ? void refreshAll(true)
                : openTab(pendingPaymentsCount > 0 ? 'pagos' : 'pedidos', undefined, 'mensajes')
            }
            aria-label={
              activeTab === 'pagos'
                ? 'Actualizar comprobantes'
                : `Notificaciones (${totalAlerts})`
            }
            className="relative w-10 h-10 rounded-full hover:bg-white/10 active:scale-95 flex items-center justify-center cursor-pointer transition-transform"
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
          onClick={() => {
            setMobileMenuOpen(false);
            setConfirmLogout(false);
          }}
          className="md:hidden fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex animate-backdrop-in"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-72 max-w-[82vw] bg-forest-900 text-white h-full p-5 flex flex-col justify-between shadow-2xl animate-panel-reveal"
          >
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5 min-w-0">
                  <BrandLogo size={42} alt="" className="shrink-0" />
                  <div className="min-w-0">
                    <p className="font-serif text-lg font-bold leading-tight">Granja Jara</p>
                    <p className="text-[11px] text-yolk-500 truncate">
                      {session.user.email}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    setConfirmLogout(false);
                  }}
                  aria-label="Cerrar menú"
                  className="w-9 h-9 rounded-full bg-white/10 active:scale-95 flex items-center justify-center cursor-pointer transition-transform shrink-0"
                >
                  <X size={18} />
                </button>
              </div>

              <div className="space-y-1.5">
                <button
                  type="button"
                  onClick={() => {
                    void refreshAll(true);
                    setMobileMenuOpen(false);
                  }}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white/10 active:scale-[0.98] text-left text-sm font-semibold flex items-center gap-2.5 cursor-pointer transition-transform"
                >
                  <RefreshCw size={16} className={refreshing ? 'animate-spin' : ''} />
                  <span>Actualizar datos ahora</span>
                </button>

                {installPrompt && (
                  <button
                    type="button"
                    onClick={handleInstallPwa}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-yolk-500 text-forest-900 active:scale-[0.98] text-left text-sm font-bold flex items-center gap-2.5 cursor-pointer transition-transform"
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

            {confirmLogout ? (
              <div className="rounded-xl bg-red-500/20 border border-red-400/30 p-3 space-y-2">
                <p className="text-xs font-bold text-center text-white">
                  ¿Seguro que deseas cerrar sesión?
                </p>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="py-2 rounded-xl bg-red-500 hover:bg-red-600 text-white text-xs font-bold cursor-pointer active:scale-95 transition-transform"
                  >
                    Sí, salir
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmLogout(false)}
                    className="py-2 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-bold cursor-pointer active:scale-95 transition-transform"
                  >
                    Cancelar
                  </button>
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmLogout(true)}
                className="w-full px-3.5 py-3 rounded-xl bg-red-500/20 hover:bg-red-500/30 text-red-100 text-sm font-bold flex items-center justify-center gap-2 cursor-pointer active:scale-[0.98] transition-transform"
              >
                <LogOut size={16} />
                <span>Cerrar sesión</span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* =======================================================
          ÁREA PRINCIPAL (Móvil + Tablet + PC)
      ======================================================= */}
      <div className="flex-1 md:pl-[88px] lg:pl-60 xl:pl-64 flex flex-col min-w-0">
        {/* Barra superior Tablet/PC (md+) — única fuente de título y botón Actualizar */}
        <div className="hidden md:flex items-center justify-between gap-4 px-5 lg:px-7 xl:px-8 h-16 bg-white/95 backdrop-blur-xs border-b border-stone-200/80 sticky top-0 z-20">
          <div className="flex items-center gap-3 min-w-0">
            <h1 className="font-serif text-xl lg:text-2xl font-bold text-forest-900 truncate">
              {currentNav.headerTitle}
            </h1>
            {lastSyncedAt && (
              <span className="hidden lg:inline text-xs text-stone-400 shrink-0 tabular-nums">
                Actualizado {lastSyncedAt}
              </span>
            )}
          </div>
          <div className="flex items-center gap-2.5 shrink-0">
            {totalAlerts > 0 && (
              <button
                type="button"
                onClick={() =>
                  openTab(pendingPaymentsCount > 0 ? 'pagos' : 'pedidos', undefined, 'mensajes')
                }
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-red-50 hover:bg-red-100/80 border border-red-200 text-red-700 text-xs font-bold cursor-pointer transition-[transform,background-color] duration-150 active:scale-[0.97]"
              >
                <Bell size={13} />
                <span>{totalAlerts} pendientes</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => void refreshAll(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-cream-100 hover:bg-cream-200 border border-stone-200 text-xs font-semibold text-forest-900 cursor-pointer transition-[transform,background-color] duration-150 active:scale-[0.97]"
            >
              <RefreshCw size={13} className={refreshing ? 'animate-spin' : ''} />
              <span>{refreshing ? 'Actualizando...' : 'Actualizar'}</span>
            </button>
          </div>
        </div>

        <main className="flex-1 px-4 sm:px-6 lg:px-7 xl:px-8 py-5 sm:py-6 pb-24 md:pb-10 max-w-[1440px] w-full mx-auto min-w-0">
          {syncError && (
            <div
              role="alert"
              className="mb-4 rounded-2xl bg-red-50 border border-red-200 px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm text-red-800"
            >
              <span className="inline-flex items-center gap-2 font-medium">
                <AlertCircle size={16} className="shrink-0" />
                <span>{syncError}</span>
              </span>
              <button
                type="button"
                onClick={() => void refreshAll(true)}
                className="px-3 py-1.5 rounded-xl bg-white border border-red-200 text-xs font-bold text-red-800 hover:bg-red-100/60 cursor-pointer active:scale-95 transition-transform"
              >
                Reintentar
              </button>
            </div>
          )}

          {activeTab === 'inicio' && (
            <AdminInicioView
              orders={orders}
              products={products}
              ledger={ledger}
              onNavigateTab={(tab, orderId, mode) => openTab(tab, orderId, mode)}
            />
          )}

          {activeTab === 'pedidos' && (
            <AdminPedidosView
              key={`${focusedOrderId ?? 'pedidos'}-${pedidosInitialMode}`}
              orders={orders}
              products={products}
              initialOrderId={focusedOrderId}
              initialMode={pedidosInitialMode}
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
