'use client';

import { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import {
  Home,
  ShoppingCart,
  MessageSquare,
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
  ChevronLeft,
  ShieldCheck,
} from 'lucide-react';
import BrandLogo from '@/components/ui/BrandLogo';
import AlertDialog from '@/components/ui/AlertDialog';
import AdminLogin from '@/components/admin/AdminLogin';
import {
  adminFetchLedger,
  adminFetchOrders,
  adminFetchSiteFeedback,
  adminFetchStorageUsage,
  adminFetchSupportMessages,
  authListMfaFactors,
  fetchBusinessSettings,
  fetchProducts,
  getJwtAal,
  getStoredCustomerSession,
  getStoredSession,
  refreshAuthSession,
  saveStoredCustomerSession,
  saveStoredSession,
  signOutSession,
  verifyIsAdmin,
} from '@/lib/supabase';
import type {
  AdminStorageUsage,
  AuthSession,
  BusinessSettings,
  DbProduct,
  LedgerEntryRecord,
  OrderRecord,
  SiteFeedbackRecord,
  SupportMessageRecord,
} from '@/lib/types';

function ViewSkeleton() {
  return (
    <div className="space-y-4" aria-busy="true" aria-label="Cargando sección">
      <div className="h-8 w-56 rounded-xl skeleton-shimmer" />
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="h-28 rounded-[22px] bg-white border border-stone-200/70 p-4 space-y-3">
          <div className="h-3 w-20 rounded-md skeleton-shimmer" />
          <div className="h-7 w-24 rounded-lg skeleton-shimmer" />
        </div>
        <div className="h-28 rounded-[22px] bg-white border border-stone-200/70 p-4 space-y-3">
          <div className="h-3 w-24 rounded-md skeleton-shimmer" />
          <div className="h-7 w-16 rounded-lg skeleton-shimmer" />
        </div>
        <div className="h-28 rounded-[22px] bg-white border border-stone-200/70 p-4 space-y-3">
          <div className="h-3 w-20 rounded-md skeleton-shimmer" />
          <div className="h-7 w-28 rounded-lg skeleton-shimmer" />
        </div>
        <div className="h-28 rounded-[22px] bg-white border border-stone-200/70 p-4 space-y-3">
          <div className="h-3 w-24 rounded-md skeleton-shimmer" />
          <div className="h-7 w-20 rounded-lg skeleton-shimmer" />
        </div>
      </div>
      <div className="h-72 rounded-[26px] bg-white border border-stone-200/70 p-5 space-y-3">
        <div className="h-5 w-44 rounded-lg skeleton-shimmer" />
        <div className="h-14 w-full rounded-2xl skeleton-shimmer" />
        <div className="h-14 w-full rounded-2xl skeleton-shimmer" />
        <div className="h-14 w-3/4 rounded-2xl skeleton-shimmer" />
      </div>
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
const AdminSupportInbox = dynamic(() => import('@/components/admin/AdminSupportInbox'), {
  loading: () => <ViewSkeleton />,
});

export type AdminTab = 'inicio' | 'pedidos' | 'mensajes' | 'pagos' | 'catalogo' | 'finanzas';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

interface NavItemConfig {
  id: AdminTab;
  label: string;
  headerTitle: string;
  icon: React.ComponentType<{ size?: number; className?: string }>;
}

// Menú lateral PC/tablet: 6 secciones claras con Mensajes independiente
const SIDEBAR_NAV_ITEMS: NavItemConfig[] = [
  { id: 'inicio', label: 'Inicio', headerTitle: 'Resumen del negocio', icon: Home },
  { id: 'pedidos', label: 'Pedidos', headerTitle: 'Pedidos', icon: ShoppingCart },
  { id: 'mensajes', label: 'Mensajes', headerTitle: 'Mensajes', icon: MessageSquare },
  { id: 'pagos', label: 'Pagos', headerTitle: 'Validación de Pagos', icon: Wallet },
  { id: 'catalogo', label: 'Catálogo', headerTitle: 'Catálogo y Cobros', icon: Package },
  { id: 'finanzas', label: 'Finanzas', headerTitle: 'Finanzas', icon: BarChart3 },
];

// Barra inferior móvil: 5 pestañas cómodas (Mensajes accesible en 1 toque desde cabecera y menú)
const MOBILE_BOTTOM_NAV: NavItemConfig[] = SIDEBAR_NAV_ITEMS.filter(
  (item) => item.id !== 'mensajes'
);

export default function AdminApp() {
  const [session, setSession] = useState<AuthSession | null>(null);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [activeTab, setActiveTab] = useState<AdminTab>('inicio');
  const [focusedOrderId, setFocusedOrderId] = useState<string | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [logoutDialogOpen, setLogoutDialogOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [products, setProducts] = useState<DbProduct[]>([]);
  const [ledger, setLedger] = useState<LedgerEntryRecord[]>([]);
  const [settings, setSettings] = useState<BusinessSettings | null>(null);
  const [storageUsage, setStorageUsage] = useState<AdminStorageUsage | null>(null);
  const [feedbackItems, setFeedbackItems] = useState<SiteFeedbackRecord[]>([]);
  const [supportMessages, setSupportMessages] = useState<SupportMessageRecord[]>([]);
  const [messagesSubTab, setMessagesSubTab] = useState<'consultas' | 'pedidos'>('consultas');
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
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [mobileMenuOpen]);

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
        if (!ok) {
          saveStoredSession(null);
          if (mounted) setSession(null);
          return;
        }
        if (getJwtAal(valid.access_token) !== 'aal2') {
          try {
            const factors = await authListMfaFactors(valid.access_token);
            const hasVerifiedTotp = factors.some(
              (f) => f.factor_type === 'totp' && f.status === 'verified'
            );
            if (hasVerifiedTotp) {
              saveStoredSession(null);
              if (mounted) setSession(null);
              return;
            }
          } catch {
            saveStoredSession(null);
            if (mounted) setSession(null);
            return;
          }
        }
        if (mounted) {
          setSession(valid);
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
        const [ord, prods, led, cfg, usage, fb, sup] = await Promise.all([
          adminFetchOrders(),
          fetchProducts(),
          adminFetchLedger(),
          fetchBusinessSettings(),
          adminFetchStorageUsage().catch(() => null),
          adminFetchSiteFeedback().catch(() => []),
          adminFetchSupportMessages().catch(() => []),
        ]);
        setOrders(ord);
        setProducts(prods);
        setLedger(led);
        setSettings(cfg);
        if (usage) setStorageUsage(usage);
        setFeedbackItems(fb);
        setSupportMessages(sup);
        setSyncError(null);
        setLastSyncedAt(
          new Date().toLocaleTimeString('es-PE', {
            timeZone: 'America/Lima',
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
    const ensureFreshAdminSession = async () => {
      const current = getStoredSession() ?? session;
      if (Date.now() > current.expires_at - 5 * 60_000) {
        const refreshed = await refreshAuthSession(current).catch(() => null);
        if (refreshed) {
          saveStoredCustomerSession(refreshed);
          setSession(refreshed);
        }
      }
    };
    const timer = window.setInterval(() => {
      if (document.visibilityState !== 'visible') return;
      const activeTag = document.activeElement?.tagName;
      if (activeTag === 'INPUT' || activeTag === 'TEXTAREA' || activeTag === 'SELECT') {
        return;
      }
      void ensureFreshAdminSession().then(() => refreshAll(false));
    }, 15000);
    const onVisibility = () => {
      if (document.visibilityState === 'visible') {
        void ensureFreshAdminSession();
      }
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      mounted = false;
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [session, refreshAll]);

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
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
      setLogoutDialogOpen(false);
      setMobileMenuOpen(false);
    } finally {
      setLoggingOut(false);
    }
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

  const newOrdersCount = orders.filter((o) => o.order_status === 'new').length;
  const pendingPaymentsCount = orders.filter(
    (o) =>
      o.order_status !== 'cancelled' &&
      o.payment_status === 'pending' &&
      Boolean(o.voucher_path)
  ).length;
  const unreadOrderMessagesCount = orders.filter((o) =>
    (o.order_messages ?? []).some((m) => m.sender === 'client' && !m.read_by_admin)
  ).length;
  const unreadSupportThreadsCount = new Set(
    supportMessages
      .filter((m) => m.sender === 'client' && !m.read_by_admin)
      .map((m) => m.customer_user_id)
  ).size;
  const unreadMessagesCount = unreadOrderMessagesCount + unreadSupportThreadsCount;
  const totalAlerts = pendingPaymentsCount + unreadMessagesCount;

  const getBadgeForTab = (tabId: AdminTab): number => {
    if (tabId === 'pedidos') return newOrdersCount;
    if (tabId === 'mensajes') return unreadMessagesCount;
    if (tabId === 'pagos') return pendingPaymentsCount;
    return 0;
  };

  const openTab = (tab: AdminTab, orderId?: string) => {
    setActiveTab(tab);
    setFocusedOrderId(orderId ?? null);
    if (tab === 'mensajes') {
      setMessagesSubTab(
        orderId
          ? 'pedidos'
          : unreadSupportThreadsCount > 0 || unreadOrderMessagesCount === 0
          ? 'consultas'
          : 'pedidos'
      );
    }
    setMobileMenuOpen(false);
  };

  const currentNav = SIDEBAR_NAV_ITEMS.find((n) => n.id === activeTab) ?? SIDEBAR_NAV_ITEMS[0];

  return (
    <div className="min-h-screen bg-cream-100 text-earth-900 flex flex-col md:flex-row overflow-x-clip">
      {/* =======================================================
          SIDEBAR TABLET / ESCRITORIO (md+): 6 secciones incluyendo Mensajes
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
          {SIDEBAR_NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            const badge = getBadgeForTab(item.id);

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
            href="/cuenta?tab=seguridad"
            aria-label="Mi cuenta y seguridad"
            title="Mi cuenta y seguridad"
            className="w-full min-h-[40px] px-2 lg:px-3.5 py-2 rounded-xl bg-white/8 hover:bg-white/15 text-xs font-semibold text-sage-100 flex items-center justify-center gap-2 transition-colors"
          >
            <ShieldCheck size={15} className="text-yolk-500 shrink-0" />
            <span className="hidden lg:inline truncate">Mi cuenta y seguridad</span>
          </Link>

          <Link
            href="/"
            target="_blank"
            aria-label="Ver tienda pública"
            className="w-full min-h-[40px] px-2 lg:px-3.5 py-2 rounded-xl bg-white/8 hover:bg-white/15 text-xs font-semibold text-sage-100 flex items-center justify-center gap-2 transition-colors"
          >
            <ExternalLink size={15} className="shrink-0" />
            <span className="hidden lg:inline truncate">Ver tienda pública</span>
          </Link>

          <div className="flex flex-col lg:flex-row items-center justify-center lg:justify-between gap-2 pt-1.5 px-1">
            <span
              title={session.user.email}
              className="hidden lg:inline text-[11px] text-sage-200/85 truncate"
            >
              {session.user.email}
            </span>
            <button
              type="button"
              onClick={() => setLogoutDialogOpen(true)}
              aria-label="Cerrar sesión"
              className="w-full lg:w-auto px-2.5 py-2 rounded-xl bg-white/8 hover:bg-red-500/25 text-sage-100 hover:text-white cursor-pointer flex items-center justify-center gap-1.5 text-xs font-semibold transition-[transform,background-color,color] duration-150 active:scale-95 shrink-0"
            >
              <LogOut size={15} className="shrink-0" />
              <span className="lg:hidden">Salir</span>
            </button>
          </div>
        </div>
      </aside>

      {/* =======================================================
          CABECERA MÓVIL (< md) — arco suave y limpio estilo app de referencia
      ======================================================= */}
      <header className="md:hidden sticky top-0 z-30 select-none">
        <div className="bg-forest-900 text-white px-4 pt-3 pb-2.5 flex items-center justify-between gap-2">
          {activeTab === 'inicio' ? (
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Abrir menú"
              className="w-9 h-9 rounded-full hover:bg-white/10 active:scale-95 flex items-center justify-center cursor-pointer transition-transform shrink-0"
            >
              <Menu size={21} />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => openTab('inicio')}
              aria-label="Volver a Inicio"
              className="w-9 h-9 rounded-full hover:bg-white/10 active:scale-95 flex items-center justify-center cursor-pointer transition-transform shrink-0"
            >
              <ChevronLeft size={22} />
            </button>
          )}

          <div className="flex items-center gap-2 min-w-0">
            {activeTab === 'inicio' && <BrandLogo size={32} priority alt="" />}
            <span className="font-serif text-[19px] font-bold tracking-tight truncate">
              {activeTab === 'inicio' ? 'Granja Jara' : currentNav.headerTitle}
            </span>
          </div>

          <div className="flex items-center gap-0.5 shrink-0">
            <button
              type="button"
              onClick={() =>
                activeTab === 'pagos'
                  ? void refreshAll(true)
                  : openTab(pendingPaymentsCount > 0 ? 'pagos' : 'mensajes')
              }
              aria-label={
                activeTab === 'pagos'
                  ? 'Actualizar comprobantes'
                  : `Alertas pendientes (${totalAlerts})`
              }
              className="relative w-9 h-9 rounded-full hover:bg-white/10 active:scale-95 flex items-center justify-center cursor-pointer transition-transform"
            >
              {activeTab === 'pagos' ? (
                <RefreshCw size={18} className={refreshing ? 'animate-spin' : ''} />
              ) : (
                <>
                  <Bell size={19} />
                  {pendingPaymentsCount > 0 && (
                    <span className="absolute top-0.5 right-0.5 min-w-[16px] h-4 px-1 rounded-full bg-yolk-500 text-forest-900 text-[10px] font-extrabold flex items-center justify-center ring-2 ring-forest-900">
                      {pendingPaymentsCount}
                    </span>
                  )}
                </>
              )}
            </button>
          </div>
        </div>

        {/* Curva cóncava suave integrada al fondo crema (estilo mockup de referencia) */}
        <div className="bg-forest-900 overflow-hidden leading-none" aria-hidden="true">
          <svg
            viewBox="0 0 390 16"
            preserveAspectRatio="none"
            className="w-full h-3.5 block"
          >
            <path d="M0,16 Q195,-4 390,16 L390,16 L0,16 Z" fill="#F9F7F2" />
          </svg>
        </div>
      </header>

      {/* Drawer lateral móvil */}
      {mobileMenuOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Menú del panel"
          onClick={() => setMobileMenuOpen(false)}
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
                  onClick={() => setMobileMenuOpen(false)}
                  aria-label="Cerrar menú"
                  className="w-9 h-9 rounded-full bg-white/10 active:scale-95 flex items-center justify-center cursor-pointer transition-transform shrink-0"
                >
                  <X size={18} />
                </button>
              </div>

              <div className="space-y-1.5">
                <button
                  type="button"
                  onClick={() => openTab('mensajes')}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white/10 active:scale-[0.98] text-left text-sm font-semibold flex items-center justify-between gap-2.5 cursor-pointer transition-transform"
                >
                  <span className="flex items-center gap-2.5">
                    <MessageSquare size={16} className="text-yolk-500" />
                    <span>Bandeja de Mensajes</span>
                  </span>
                  {unreadMessagesCount > 0 && (
                    <span className="px-2 py-0.5 rounded-full bg-red-500 text-white text-[11px] font-bold">
                      {unreadMessagesCount}
                    </span>
                  )}
                </button>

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
                  href="/cuenta?tab=seguridad"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-sm font-semibold text-white flex items-center gap-2.5 transition-colors"
                >
                  <ShieldCheck size={16} className="text-yolk-500 shrink-0" />
                  <span>Mi cuenta y seguridad</span>
                </Link>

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
              onClick={() => {
                setMobileMenuOpen(false);
                setLogoutDialogOpen(true);
              }}
              className="w-full px-3.5 py-3 rounded-xl bg-white/10 hover:bg-red-500/30 text-white text-sm font-bold flex items-center justify-center gap-2 cursor-pointer active:scale-[0.98] transition-[transform,background-color]"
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
      <div className="flex-1 md:pl-[88px] lg:pl-60 xl:pl-64 flex flex-col min-w-0">
        {/* Barra superior Tablet/PC (md+) */}
        <div className="hidden md:flex items-center justify-between gap-4 px-5 lg:px-7 xl:px-8 h-16 bg-white/95 backdrop-blur-xs border-b border-stone-200/80 sticky top-0 z-20">
          <h1 className="font-serif text-xl lg:text-2xl font-bold text-forest-900 truncate">
            {currentNav.headerTitle}
          </h1>
          <div className="flex items-center gap-3 shrink-0">
            {lastSyncedAt && (
              <span className="hidden xl:inline text-[11px] font-medium text-stone-400 tabular-nums">
                Actualizado {lastSyncedAt}
              </span>
            )}
            {totalAlerts > 0 && (
              <button
                type="button"
                onClick={() =>
                  openTab(pendingPaymentsCount > 0 ? 'pagos' : 'mensajes')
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

        <main className="flex-1 px-4 sm:px-6 lg:px-7 xl:px-8 py-4 sm:py-6 pb-24 md:pb-10 max-w-[1440px] w-full mx-auto min-w-0">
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

          <div key={activeTab} className="animate-tab-in">
            {activeTab === 'inicio' && (
              <AdminInicioView
                orders={orders}
                products={products}
                ledger={ledger}
                storageUsage={storageUsage}
                feedbackItems={feedbackItems}
                onRefresh={() => void refreshAll(false)}
                onNavigateTab={(tab, orderId) => openTab(tab, orderId)}
              />
            )}

            {activeTab === 'pedidos' && (
              <AdminPedidosView
                key={`pedidos-${focusedOrderId ?? 'all'}`}
                orders={orders}
                products={products}
                initialOrderId={focusedOrderId}
                sectionMode="pedidos"
                onRefresh={refreshAll}
                onOpenPayment={(orderId) => openTab('pagos', orderId)}
                onOpenMessages={(orderId) => openTab('mensajes', orderId)}
              />
            )}

            {activeTab === 'mensajes' && (
              <div className="space-y-4">
                <div className="inline-grid grid-cols-2 gap-1.5 bg-white p-1.5 rounded-2xl border border-stone-200/80 shadow-2xs w-full sm:w-auto">
                  <button
                    type="button"
                    onClick={() => setMessagesSubTab('consultas')}
                    className={`min-h-[38px] px-4 py-1.5 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                      messagesSubTab === 'consultas'
                        ? 'bg-forest-900 text-white'
                        : 'text-stone-600 hover:bg-cream-100'
                    }`}
                  >
                    <span>Consultas web</span>
                    {unreadSupportThreadsCount > 0 && (
                      <span className="px-1.5 py-0.5 rounded-full bg-red-500 text-white text-[10px] font-extrabold tabular-nums">
                        {unreadSupportThreadsCount}
                      </span>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => setMessagesSubTab('pedidos')}
                    className={`min-h-[38px] px-4 py-1.5 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                      messagesSubTab === 'pedidos'
                        ? 'bg-forest-900 text-white'
                        : 'text-stone-600 hover:bg-cream-100'
                    }`}
                  >
                    <span>Chat de pedidos</span>
                    {unreadOrderMessagesCount > 0 && (
                      <span className="px-1.5 py-0.5 rounded-full bg-red-500 text-white text-[10px] font-extrabold tabular-nums">
                        {unreadOrderMessagesCount}
                      </span>
                    )}
                  </button>
                </div>

                {messagesSubTab === 'consultas' ? (
                  <AdminSupportInbox
                    messages={supportMessages}
                    onRefresh={() => refreshAll(false)}
                  />
                ) : (
                  <AdminPedidosView
                    key={`mensajes-${focusedOrderId ?? 'all'}`}
                    orders={orders}
                    products={products}
                    initialOrderId={focusedOrderId}
                    sectionMode="mensajes"
                    onRefresh={refreshAll}
                    onOpenPayment={(orderId) => openTab('pagos', orderId)}
                    onOpenMessages={(orderId) => openTab('mensajes', orderId)}
                    onOpenOrder={(orderId) => openTab('pedidos', orderId)}
                  />
                )}
              </div>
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
          </div>
        </main>
      </div>

      {/* =======================================================
          BOTÓN FLOTANTE DE MENSAJES MÓVIL (< md)
      ======================================================= */}
      {activeTab !== 'mensajes' && (
        <button
          type="button"
          onClick={() => openTab('mensajes')}
          aria-label={`Abrir mensajes (${unreadMessagesCount} sin leer)`}
          className="md:hidden fixed bottom-[5rem] right-3.5 z-30 min-h-[46px] pl-3.5 pr-4 rounded-full bg-forest-900 hover:bg-forest-800 text-white border border-yolk-500/45 shadow-lg inline-flex items-center gap-2 cursor-pointer active:scale-95 transition-transform"
        >
          <MessageSquare size={18} className="text-yolk-500 shrink-0" />
          <span className="text-xs font-bold">Mensajes</span>
          {unreadMessagesCount > 0 && (
            <span className="min-w-[18px] h-[18px] px-1 rounded-full bg-red-500 text-white text-[10px] font-extrabold flex items-center justify-center tabular-nums">
              {unreadMessagesCount}
            </span>
          )}
        </button>
      )}

      {/* =======================================================
          BARRA INFERIOR FIJA MÓVIL (< md) — 5 pestañas principales
      ======================================================= */}
      <nav
        aria-label="Navegación inferior"
        className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-white border-t border-stone-200/90 px-2 py-1.5 shadow-[0_-4px_20px_rgba(0,0,0,0.06)]"
      >
        <div className="grid grid-cols-5 gap-1 max-w-lg mx-auto">
          {MOBILE_BOTTOM_NAV.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            const badge = getBadgeForTab(item.id);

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

      <AlertDialog
        open={logoutDialogOpen}
        tone="danger"
        title="¿Cerrar sesión?"
        description="Se cerrará tu sesión actual en este dispositivo. Tendrás que volver a ingresar tus credenciales para entrar al panel."
        details={
          <p className="font-medium text-forest-900">
            Cuenta conectada: <span className="font-mono">{session.user.email}</span>
          </p>
        }
        confirmLabel="Sí, cerrar sesión"
        cancelLabel="Seguir en el panel"
        busy={loggingOut}
        onConfirm={handleLogout}
        onCancel={() => setLogoutDialogOpen(false)}
      />
    </div>
  );
}
