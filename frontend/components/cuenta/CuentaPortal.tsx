'use client';

import { useCallback, useEffect, useId, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  User,
  ShoppingBag,
  MessageSquare,
  Bell,
  LogOut,
  Mail,
  Lock,
  Eye,
  EyeOff,
  Phone,
  MapPin,
  Store,
  Truck,
  CheckCircle2,
  AlertCircle,
  Send,
  ExternalLink,
  CheckCheck,
  RefreshCw,
  LogIn,
  UserPlus,
  ArrowLeft,
  ArrowRight,
  LayoutDashboard,
  CreditCard,
  ShieldCheck,
  Clock,
  MessageCircle,
} from 'lucide-react';
import BrandLogo from '@/components/ui/BrandLogo';
import {
  CornerBotanicalLeaves,
  SoftFarmHills,
} from '@/components/ui/FarmDecorations';
import WaveDivider from '@/components/ui/WaveDivider';
import { useCart } from '@/lib/cart-context';
import { useCustomerAuth } from '@/lib/customer-auth-context';
import {
  DEMO_CUSTOMER_PROFILE,
  DEMO_NOTIFICATIONS,
  DEMO_ORDERS,
} from '@/lib/demo-data';
import {
  customerFetchOrders,
  customerSendMessage,
} from '@/lib/supabase';
import {
  DELIVERY_LABELS,
  ORDER_STATUS_META,
  PAYMENT_STATUS_META,
  formatPEN,
  formatRelativeTime,
  type CustomerNotificationRecord,
  type CustomerProfile,
  type DeliveryMethod,
  type OrderRecord,
} from '@/lib/types';
import { getWhatsAppUrl, SITE_CONFIG } from '@/data/site';

type CuentaTab = 'pedidos' | 'mensajes' | 'notificaciones' | 'datos';

function OrderProgressSteps({ order }: { order: OrderRecord }) {
  const step1Done = true;
  const step2Done = order.payment_status === 'approved';
  const step3Done = order.order_status === 'dispatched';

  const steps = [
    { label: 'Recibido', done: step1Done },
    { label: 'Pago validado', done: step2Done },
    {
      label: order.delivery_method === 'ESTABLECIMIENTO' ? 'Listo en local' : 'Enviado',
      done: step3Done,
    },
  ];

  return (
    <div className="grid grid-cols-3 gap-2 pt-1">
      {steps.map((s, idx) => (
        <div key={s.label} className="space-y-1">
          <div
            className={`h-1.5 rounded-full transition-colors ${
              s.done ? 'bg-forest-900' : idx === 1 && order.payment_status === 'observed' ? 'bg-red-400' : 'bg-stone-200'
            }`}
          />
          <p
            className={`text-[10px] font-bold truncate ${
              s.done ? 'text-forest-900' : 'text-stone-400'
            }`}
          >
            {s.label}
          </p>
        </div>
      ))}
    </div>
  );
}

export default function CuentaPortal() {
  const baseId = useId();
  const router = useRouter();
  const searchParams = useSearchParams();
  const requestedTab = searchParams.get('tab') as CuentaTab | null;
  const initialDemo = searchParams.get('demo') === '1';

  const { totalItems } = useCart();
  const {
    session,
    isAdmin,
    profile,
    notifications,
    unreadCount,
    loading,
    signIn,
    signUp,
    signOut,
    refreshCustomerData,
    saveProfile,
    markNotificationRead,
    markAllNotificationsRead,
  } = useCustomerAuth();

  // Modo demostración local con datos simulados
  const [demoMode, setDemoMode] = useState(initialDemo);
  const [demoProfile, setDemoProfile] = useState<CustomerProfile>(DEMO_CUSTOMER_PROFILE);
  const [demoOrders, setDemoOrders] = useState<OrderRecord[]>(DEMO_ORDERS);
  const [demoNotifs, setDemoNotifs] = useState<CustomerNotificationRecord[]>(DEMO_NOTIFICATIONS);

  // Estado login / registro
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [regName, setRegName] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [authInfo, setAuthInfo] = useState<string | null>(null);

  // Estado portal autenticado
  const [activeTabOverride, setActiveTabOverride] = useState<CuentaTab | null>(null);
  const activeTab: CuentaTab =
    activeTabOverride ??
    (requestedTab && ['pedidos', 'mensajes', 'notificaciones', 'datos'].includes(requestedTab)
      ? requestedTab
      : 'pedidos');

  const [realOrders, setRealOrders] = useState<OrderRecord[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(false);
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);
  const [replyText, setReplyText] = useState('');
  const [sendingMsg, setSendingMsg] = useState(false);

  // Borrador de perfil (sparse overrides sobre profile)
  const [profileDraft, setProfileDraft] = useState<{
    full_name?: string;
    phone?: string;
    preferred_delivery?: DeliveryMethod;
    address?: string;
  }>({});
  const [savingProfile, setSavingProfile] = useState(false);
  const [savedProfileMsg, setSavedProfileMsg] = useState(false);

  const loadOrders = useCallback(async () => {
    if (!session) return;
    setLoadingOrders(true);
    try {
      const list = await customerFetchOrders();
      setRealOrders(list);
    } catch {
      // Silencioso
    } finally {
      setLoadingOrders(false);
    }
  }, [session]);

  useEffect(() => {
    if (!session) return;
    let active = true;
    const run = async () => {
      if (!active) return;
      await loadOrders();
    };
    void run();
    const timer = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        void loadOrders();
      }
    }, 15000);
    return () => {
      active = false;
      window.clearInterval(timer);
    };
  }, [session, loadOrders]);

  const effectiveProfile = demoMode ? demoProfile : profile;
  const effectiveOrders = demoMode ? demoOrders : realOrders;
  const effectiveNotifications = demoMode ? demoNotifs : notifications;
  const effectiveUnreadCount = demoMode
    ? demoNotifs.filter((n) => !n.is_read).length
    : unreadCount;

  const activeChatOrder = useMemo(
    () => effectiveOrders.find((o) => o.id === selectedOrderId) ?? effectiveOrders[0] ?? null,
    [effectiveOrders, selectedOrderId]
  );

  const fullName = profileDraft.full_name ?? effectiveProfile?.full_name ?? '';
  const phone = profileDraft.phone ?? effectiveProfile?.phone ?? '';
  const preferredDelivery: DeliveryMethod =
    profileDraft.preferred_delivery ?? effectiveProfile?.preferred_delivery ?? 'ESTABLECIMIENTO';
  const address = profileDraft.address ?? effectiveProfile?.address ?? '';

  const profileFieldsDone = [
    fullName.trim().length >= 2,
    phone.trim().length >= 6,
    Boolean(preferredDelivery),
    preferredDelivery === 'ESTABLECIMIENTO' || address.trim().length >= 4,
  ].filter(Boolean).length;
  const profileCompletionPct = Math.round((profileFieldsDone / 4) * 100);

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthInfo(null);
    setAuthBusy(true);
    try {
      if (authMode === 'login') {
        const res = await signIn(email, password);
        if (res.isAdmin) {
          router.push('/admin');
        }
      } else {
        const res = await signUp({
          email,
          password,
          fullName: regName,
          phone: regPhone,
        });
        if (res.isAdmin) {
          router.push('/admin');
        } else if (res.needsEmailConfirmation) {
          setAuthInfo(
            '¡Cuenta creada! Revisa tu bandeja de entrada (o Spam), confirma el enlace de Supabase y luego inicia sesión aquí.'
          );
          setAuthMode('login');
        }
      }
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'No pudimos iniciar sesión.');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    setSavedProfileMsg(false);
    try {
      if (demoMode) {
        setDemoProfile((prev) => ({
          ...prev,
          full_name: fullName.trim(),
          phone: phone.trim(),
          preferred_delivery: preferredDelivery,
          address: address.trim(),
        }));
      } else {
        await saveProfile({
          full_name: fullName,
          phone,
          preferred_delivery: preferredDelivery,
          address,
        });
      }
      setProfileDraft({});
      setSavedProfileMsg(true);
      window.setTimeout(() => setSavedProfileMsg(false), 2400);
    } finally {
      setSavingProfile(false);
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeChatOrder || !replyText.trim()) return;
    const text = replyText.trim();
    setSendingMsg(true);
    try {
      if (demoMode) {
        setDemoOrders((prev) =>
          prev.map((o) =>
            o.id === activeChatOrder.id
              ? {
                  ...o,
                  order_messages: [
                    ...(o.order_messages ?? []),
                    {
                      id: `demo-msg-${Date.now()}`,
                      order_id: o.id,
                      sender: 'client',
                      body: text,
                      read_by_admin: false,
                      created_at: new Date().toISOString(),
                    },
                  ],
                }
              : o
          )
        );
        setReplyText('');
      } else {
        await customerSendMessage(activeChatOrder.id, text);
        setReplyText('');
        await loadOrders();
      }
    } finally {
      setSendingMsg(false);
    }
  };

  const handleMarkNotifRead = (id: string) => {
    if (demoMode) {
      setDemoNotifs((prev) => prev.map((n) => (n.id === id ? { ...n, is_read: true } : n)));
      return;
    }
    void markNotificationRead(id);
  };

  const handleMarkAllNotifsRead = () => {
    if (demoMode) {
      setDemoNotifs((prev) => prev.map((n) => ({ ...n, is_read: true })));
      return;
    }
    void markAllNotificationsRead();
  };

  if (loading && !demoMode) {
    return (
      <div className="min-h-screen bg-forest-900 flex flex-col items-center justify-center gap-3 text-white">
        <BrandLogo size={74} priority alt="" className="drop-shadow-md" />
        <p className="text-xs font-semibold uppercase tracking-widest text-yolk-500">
          Cargando tu cuenta...
        </p>
      </div>
    );
  }

  // ==============================================================
  // VISTA SIN SESIÓN: TARJETA CENTRADA ORIGINAL + NAVBAR Y DECORACIONES
  // ==============================================================
  if (!session && !demoMode) {
    return (
      <div className="min-h-screen bg-cream-100 flex flex-col justify-between relative overflow-hidden pt-16 lg:pt-18">
        <CornerBotanicalLeaves
          side="left"
          className="hidden sm:block absolute top-16 -left-4 w-36 lg:w-44 z-0 opacity-85"
        />
        <CornerBotanicalLeaves
          side="right"
          className="hidden sm:block absolute top-16 -right-4 w-36 lg:w-44 z-0 opacity-85"
        />

        <div className="flex-1 flex flex-col items-center justify-center px-4 sm:px-6 py-8 sm:py-10 relative z-20">
          <div className="w-full max-w-md mx-auto sm:bg-white sm:rounded-3xl sm:border sm:border-stone-200/90 sm:shadow-soft sm:p-8 space-y-6">
            <div className="text-center space-y-2">
              <div className="inline-flex items-center justify-center">
                <BrandLogo
                  size={92}
                  priority
                  alt="Logo Granja Jara"
                  className="drop-shadow-sm"
                />
              </div>
              <div>
                <h1 className="font-serif text-3xl font-bold text-forest-900 leading-tight">
                  Granja Jara
                </h1>
                <p className="text-xs font-semibold text-stone-500 tracking-wide mt-0.5">
                  Acceso a tu cuenta
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 bg-cream-200/80 p-1 rounded-2xl border border-stone-200/80 gap-1">
              <button
                type="button"
                onClick={() => {
                  setAuthMode('login');
                  setAuthError(null);
                  setAuthInfo(null);
                }}
                className={`py-2 rounded-xl text-xs font-bold transition-[transform,background-color,color] duration-150 active:scale-[0.97] cursor-pointer ${
                  authMode === 'login'
                    ? 'bg-forest-900 text-white shadow-2xs'
                    : 'text-stone-600 hover:text-forest-900'
                }`}
              >
                Ingresar
              </button>
              <button
                type="button"
                onClick={() => {
                  setAuthMode('register');
                  setAuthError(null);
                  setAuthInfo(null);
                }}
                className={`py-2 rounded-xl text-xs font-bold transition-[transform,background-color,color] duration-150 active:scale-[0.97] cursor-pointer ${
                  authMode === 'register'
                    ? 'bg-forest-900 text-white shadow-2xs'
                    : 'text-stone-600 hover:text-forest-900'
                }`}
              >
                Crear cuenta
              </button>
            </div>

            <div className="text-center space-y-0.5">
              <h2 className="font-serif text-2xl font-bold text-forest-900">
                {authMode === 'login' ? 'Bienvenido' : 'Crea tu cuenta'}
              </h2>
              <p className="text-xs text-stone-500">
                {authMode === 'login'
                  ? 'Ingresa para ver tus pedidos, mensajes o panel'
                  : 'Guarda tus datos de envío y sigue tus pedidos'}
              </p>
            </div>

            {authError && (
              <div className="rounded-2xl bg-red-50 border border-red-200 p-3 text-xs text-red-800 flex items-start gap-2">
                <AlertCircle size={15} className="shrink-0 mt-0.5" />
                <span>{authError}</span>
              </div>
            )}

            {authInfo && (
              <div className="rounded-2xl bg-forest-50 border border-forest-200 p-3 text-xs text-forest-900 flex items-start gap-2">
                <CheckCircle2 size={15} className="shrink-0 mt-0.5 text-forest-800" />
                <span>{authInfo}</span>
              </div>
            )}

            <form onSubmit={handleAuthSubmit} className="space-y-3.5">
              {authMode === 'register' && (
                <>
                  <div className="relative">
                    <label htmlFor={`${baseId}-rname`} className="sr-only">
                      Nombre completo
                    </label>
                    <User
                      size={17}
                      aria-hidden="true"
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-400"
                    />
                    <input
                      id={`${baseId}-rname`}
                      type="text"
                      required
                      minLength={2}
                      value={regName}
                      onChange={(e) => setRegName(e.target.value)}
                      placeholder="Nombre completo"
                      className="w-full min-h-[50px] bg-white sm:bg-cream-100 border border-stone-200/90 pl-11 pr-4 py-3 rounded-2xl text-sm text-stone-800 outline-none focus:border-forest-900 focus:bg-white shadow-2xs"
                    />
                  </div>
                  <div className="relative">
                    <label htmlFor={`${baseId}-rphone`} className="sr-only">
                      Celular / WhatsApp
                    </label>
                    <Phone
                      size={17}
                      aria-hidden="true"
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-400"
                    />
                    <input
                      id={`${baseId}-rphone`}
                      type="tel"
                      required
                      minLength={6}
                      value={regPhone}
                      onChange={(e) => setRegPhone(e.target.value)}
                      placeholder="Celular / WhatsApp"
                      className="w-full min-h-[50px] bg-white sm:bg-cream-100 border border-stone-200/90 pl-11 pr-4 py-3 rounded-2xl text-sm text-stone-800 outline-none focus:border-forest-900 focus:bg-white shadow-2xs"
                    />
                  </div>
                </>
              )}

              <div className="relative">
                <label htmlFor={`${baseId}-email`} className="sr-only">
                  Correo electrónico
                </label>
                <Mail
                  size={17}
                  aria-hidden="true"
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-400"
                />
                <input
                  id={`${baseId}-email`}
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Correo electrónico"
                  className="w-full min-h-[50px] bg-white sm:bg-cream-100 border border-stone-200/90 pl-11 pr-4 py-3 rounded-2xl text-sm text-stone-800 outline-none focus:border-forest-900 focus:bg-white shadow-2xs"
                />
              </div>

              <div className="relative">
                <label htmlFor={`${baseId}-pass`} className="sr-only">
                  Contraseña
                </label>
                <Lock
                  size={17}
                  aria-hidden="true"
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-400"
                />
                <input
                  id={`${baseId}-pass`}
                  type={showPass ? 'text' : 'password'}
                  required
                  minLength={6}
                  autoComplete={authMode === 'login' ? 'current-password' : 'new-password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={
                    authMode === 'login' ? 'Contraseña' : 'Crea una contraseña (mín. 6)'
                  }
                  className="w-full min-h-[50px] bg-white sm:bg-cream-100 border border-stone-200/90 pl-11 pr-12 py-3 rounded-2xl text-sm text-stone-800 outline-none focus:border-forest-900 focus:bg-white shadow-2xs"
                />
                <button
                  type="button"
                  onClick={() => setShowPass((p) => !p)}
                  aria-label={showPass ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                  className="absolute right-2 top-1/2 -translate-y-1/2 w-10 h-10 rounded-xl text-stone-500 hover:text-forest-900 flex items-center justify-center cursor-pointer"
                >
                  {showPass ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>

              <button
                type="submit"
                disabled={authBusy}
                className="btn-sheen w-full min-h-[52px] bg-forest-900 hover:bg-forest-800 disabled:opacity-60 text-white rounded-2xl font-bold text-base flex items-center justify-center gap-2 cursor-pointer shadow-soft mt-1"
              >
                {authMode === 'login' ? (
                  <LogIn size={18} className="text-yolk-500" />
                ) : (
                  <UserPlus size={18} className="text-yolk-500" />
                )}
                <span>
                  {authBusy
                    ? 'Verificando...'
                    : authMode === 'login'
                    ? 'Ingresar'
                    : 'Crear cuenta'}
                </span>
              </button>
            </form>

            <div className="pt-1 space-y-2.5 text-center">
              <button
                type="button"
                onClick={() => setDemoMode(true)}
                className="w-full min-h-[42px] px-4 rounded-2xl bg-forest-50 hover:bg-forest-100 border border-forest-200 text-forest-900 text-xs font-bold inline-flex items-center justify-center gap-2 cursor-pointer transition-colors"
              >
                <Eye size={15} className="text-forest-800" />
                <span>Ver perfil con datos simulados</span>
              </button>

              <Link
                href="/"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-stone-500 hover:text-forest-900 transition-colors"
              >
                <ArrowLeft size={13} />
                <span>Volver a la tienda</span>
              </Link>
            </div>
          </div>
        </div>

        <div className="relative w-full mt-auto select-none">
          <SoftFarmHills className="relative z-0 -mb-6 sm:-mb-8" />
          <WaveDivider fillClass="fill-forest-900" className="relative z-10 -mb-px" />
          <div className="bg-forest-900 pb-6 pt-2 text-center px-4">
            <p className="text-sm font-medium text-white/95 tracking-wide">
              Crianza avícola familiar
            </p>
            <p className="text-[11px] text-yolk-500/90 mt-0.5">
              Granja Jara, Jumbilla, Amazonas
            </p>
          </div>
        </div>
      </div>
    );
  }

  // ==============================================================
  // VISTA AUTENTICADA O DEMO: PERFIL DE USUARIO MEJORADO
  // ==============================================================
  const displayName =
    effectiveProfile?.full_name ||
    session?.user.email.split('@')[0] ||
    'Cliente Granja Jara';
  const displayEmail = demoMode
    ? 'carlos.mendoza@ejemplo.pe'
    : session?.user.email ?? '';

  const activeOrdersCount = effectiveOrders.filter(
    (o) => o.order_status !== 'dispatched' && o.order_status !== 'cancelled'
  ).length;
  const totalMessagesCount = effectiveOrders.reduce(
    (sum, o) => sum + (o.order_messages?.length ?? 0),
    0
  );

  return (
    <div className="min-h-screen bg-cream-100 pt-22 sm:pt-26 pb-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Banner modo datos simulados */}
        {demoMode && (
          <div className="rounded-2xl bg-amber-50 border border-amber-200 px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm text-amber-950">
            <p className="font-medium">
              <strong>Modo datos simulados:</strong> estás viendo un perfil de cliente con pedidos, mensajes y notificaciones de ejemplo.
            </p>
            <button
              type="button"
              onClick={() => {
                setDemoMode(false);
                setProfileDraft({});
              }}
              className="px-3 py-1.5 rounded-xl bg-white border border-amber-300 text-xs font-bold text-amber-950 hover:bg-amber-100 cursor-pointer"
            >
              {session ? 'Volver a mi cuenta real' : 'Ir a iniciar sesión'}
            </button>
          </div>
        )}

        {/* Cabecera enriquecida del perfil */}
        <div className="bg-forest-900 text-white rounded-[28px] p-5 sm:p-7 shadow-soft space-y-5">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
            <div className="flex items-center gap-4 min-w-0">
              <div className="relative shrink-0">
                <span className="w-15 h-15 sm:w-16 sm:h-16 rounded-2xl bg-yolk-500 text-forest-900 font-serif text-2xl font-bold flex items-center justify-center shadow-sm">
                  {(displayName[0] || 'C').toUpperCase()}
                </span>
                <span
                  title="Cuenta activa"
                  className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-forest-100 text-forest-900 flex items-center justify-center ring-2 ring-forest-900"
                >
                  <ShieldCheck size={12} />
                </span>
              </div>
              <div className="min-w-0 space-y-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-[11px] font-bold uppercase tracking-widest text-yolk-500">
                    {demoMode
                      ? 'Perfil de demostración'
                      : isAdmin
                      ? 'Administrador · Granja Jara'
                      : 'Perfil de cliente'}
                  </span>
                  {effectiveProfile?.preferred_delivery && (
                    <span className="px-2 py-0.5 rounded-full bg-white/10 text-[10px] font-semibold text-sage-100">
                      {DELIVERY_LABELS[effectiveProfile.preferred_delivery].short}
                    </span>
                  )}
                </div>
                <h1 className="font-serif text-2xl sm:text-3xl font-bold leading-tight truncate">
                  {displayName}
                </h1>
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-sage-200">
                  <span className="inline-flex items-center gap-1.5 truncate">
                    <Mail size={12} className="text-yolk-500 shrink-0" />
                    <span className="truncate">{displayEmail}</span>
                  </span>
                  {effectiveProfile?.phone && (
                    <span className="inline-flex items-center gap-1.5">
                      <Phone size={12} className="text-yolk-500 shrink-0" />
                      <span>{effectiveProfile.phone}</span>
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {!demoMode && isAdmin && (
                <Link
                  href="/admin"
                  className="px-4 py-2 rounded-xl bg-white text-forest-900 hover:bg-cream-100 text-xs font-extrabold inline-flex items-center gap-1.5 shadow-xs transition-colors"
                >
                  <LayoutDashboard size={14} />
                  <span>Panel Admin</span>
                </Link>
              )}
              <Link
                href={demoMode ? '/checkout?demo=1' : '/checkout'}
                className="px-4 py-2 rounded-xl bg-yolk-500 hover:bg-yolk-600 text-forest-900 text-xs font-bold inline-flex items-center gap-1.5 shadow-xs transition-colors"
              >
                <CreditCard size={14} />
                <span>
                  {totalItems > 0 ? `Ir al checkout (${totalItems})` : 'Checkout y pagos'}
                </span>
              </Link>
              <button
                type="button"
                onClick={() => {
                  setDemoMode((v) => !v);
                  setProfileDraft({});
                }}
                className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/18 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
              >
                <Eye size={13} className="text-yolk-500" />
                <span>{demoMode ? 'Salir de demo' : 'Datos simulados'}</span>
              </button>
              {!demoMode && (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      void loadOrders();
                      void refreshCustomerData();
                    }}
                    className="px-3 py-2 rounded-xl bg-white/10 hover:bg-white/18 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
                  >
                    <RefreshCw size={13} className={loadingOrders ? 'animate-spin' : ''} />
                    <span className="hidden sm:inline">Actualizar</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => void signOut()}
                    className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-red-500/30 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
                  >
                    <LogOut size={13} />
                    <span>Salir</span>
                  </button>
                </>
              )}
            </div>
          </div>

          {/* Indicadores rápidos del cliente */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 pt-2 border-t border-white/12">
            <button
              type="button"
              onClick={() => setActiveTabOverride('pedidos')}
              className="rounded-2xl bg-white/8 hover:bg-white/14 px-4 py-3 text-left transition-colors cursor-pointer"
            >
              <p className="text-[11px] text-sage-200 font-medium">Pedidos totales</p>
              <p className="font-serif text-2xl font-bold text-white tabular-nums mt-0.5">
                {effectiveOrders.length}
              </p>
            </button>
            <button
              type="button"
              onClick={() => setActiveTabOverride('pedidos')}
              className="rounded-2xl bg-white/8 hover:bg-white/14 px-4 py-3 text-left transition-colors cursor-pointer"
            >
              <p className="text-[11px] text-sage-200 font-medium">Pedidos en curso</p>
              <p className="font-serif text-2xl font-bold text-yolk-500 tabular-nums mt-0.5">
                {activeOrdersCount}
              </p>
            </button>
            <button
              type="button"
              onClick={() => setActiveTabOverride('mensajes')}
              className="rounded-2xl bg-white/8 hover:bg-white/14 px-4 py-3 text-left transition-colors cursor-pointer"
            >
              <p className="text-[11px] text-sage-200 font-medium">Mensajes</p>
              <p className="font-serif text-2xl font-bold text-white tabular-nums mt-0.5">
                {totalMessagesCount}
              </p>
            </button>
            <button
              type="button"
              onClick={() => setActiveTabOverride('notificaciones')}
              className="rounded-2xl bg-white/8 hover:bg-white/14 px-4 py-3 text-left transition-colors cursor-pointer"
            >
              <p className="text-[11px] text-sage-200 font-medium">Sin leer</p>
              <p className="font-serif text-2xl font-bold text-white tabular-nums mt-0.5">
                {effectiveUnreadCount}
              </p>
            </button>
          </div>
        </div>

        {/* Navegación de 4 pestañas */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 bg-white p-1.5 rounded-2xl border border-stone-200/90 shadow-2xs">
          {(
            [
              {
                id: 'pedidos',
                label: `Mis pedidos (${effectiveOrders.length})`,
                icon: ShoppingBag,
                badge: 0,
              },
              { id: 'mensajes', label: 'Mensajes', icon: MessageSquare, badge: 0 },
              {
                id: 'notificaciones',
                label: 'Notificaciones',
                icon: Bell,
                badge: effectiveUnreadCount,
              },
              { id: 'datos', label: 'Mi perfil y envío', icon: User, badge: 0 },
            ] as Array<{
              id: CuentaTab;
              label: string;
              icon: React.ComponentType<{ size?: number }>;
              badge: number;
            }>
          ).map((t) => {
            const Icon = t.icon;
            const active = activeTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTabOverride(t.id)}
                className={`min-h-[42px] px-3 py-2 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                  active
                    ? 'bg-forest-900 text-white shadow-2xs'
                    : 'text-stone-600 hover:bg-cream-100 hover:text-forest-900'
                }`}
              >
                <Icon size={15} />
                <span className="truncate">{t.label}</span>
                {t.badge > 0 && (
                  <span
                    className={`min-w-[18px] h-[18px] px-1 rounded-full text-[10px] font-extrabold flex items-center justify-center ${
                      active ? 'bg-yolk-500 text-forest-900' : 'bg-red-500 text-white'
                    }`}
                  >
                    {t.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* ====================================================
            PESTAÑA 1: MIS PEDIDOS CON PROGRESO Y MINIATURAS
        ==================================================== */}
        {activeTab === 'pedidos' && (
          <div className="space-y-4">
            {effectiveOrders.length === 0 ? (
              <div className="bg-white rounded-[26px] border border-stone-200/90 p-10 text-center space-y-3 shadow-2xs">
                <ShoppingBag size={30} className="mx-auto text-forest-700/50" />
                <h2 className="font-serif text-xl font-bold text-forest-900">
                  Todavía no tienes pedidos registrados
                </h2>
                <p className="text-sm text-stone-600 max-w-md mx-auto">
                  Agrega huevos, pollos ornamentales o servicio de incubación desde el catálogo, o activa los datos simulados para ver cómo queda tu historial.
                </p>
                <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
                  <Link
                    href="/catalogo"
                    className="btn-sheen inline-flex items-center gap-2 bg-forest-900 text-white px-5 py-2.5 rounded-xl text-sm font-bold"
                  >
                    <span>Ir al catálogo</span>
                    <ArrowRight size={15} />
                  </Link>
                  <button
                    type="button"
                    onClick={() => setDemoMode(true)}
                    className="inline-flex items-center gap-2 bg-yolk-500 hover:bg-yolk-600 text-forest-900 px-5 py-2.5 rounded-xl text-sm font-bold cursor-pointer"
                  >
                    <Eye size={15} />
                    <span>Ver datos simulados</span>
                  </button>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {effectiveOrders.map((order) => {
                  const payMeta = PAYMENT_STATUS_META[order.payment_status];
                  const ordMeta = ORDER_STATUS_META[order.order_status];
                  return (
                    <div
                      key={order.id}
                      className="bg-white rounded-[24px] border border-stone-200/90 shadow-2xs p-5 space-y-4 flex flex-col justify-between"
                    >
                      <div className="space-y-3.5">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="font-mono text-sm font-extrabold text-forest-900">
                                #{order.code}
                              </span>
                              <span
                                className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                                  payMeta.tone === 'success'
                                    ? 'bg-forest-50 text-forest-800'
                                    : payMeta.tone === 'error'
                                    ? 'bg-red-50 text-red-700'
                                    : 'bg-amber-50 text-amber-800'
                                }`}
                              >
                                {payMeta.label}
                              </span>
                            </div>
                            <p className="text-xs text-stone-400 mt-0.5">
                              {formatRelativeTime(order.created_at)} ·{' '}
                              {DELIVERY_LABELS[order.delivery_method].label}
                            </p>
                          </div>
                          <span className="font-serif text-xl font-bold text-forest-900 tabular-nums shrink-0">
                            {formatPEN(order.total_amount)}
                          </span>
                        </div>

                        <OrderProgressSteps order={order} />

                        <ul className="space-y-2 border-y border-stone-100 py-3">
                          {(order.order_items ?? []).map((item) => (
                            <li key={item.id} className="flex items-center justify-between gap-3">
                              <div className="flex items-center gap-2.5 min-w-0">
                                <div className="w-10 h-10 rounded-xl overflow-hidden bg-cream-100 border border-stone-200 shrink-0 flex items-center justify-center">
                                  {item.image_url ? (
                                    // eslint-disable-next-line @next/next/no-img-element
                                    <img
                                      src={item.image_url}
                                      alt={item.product_name}
                                      className="w-full h-full object-cover"
                                    />
                                  ) : (
                                    <ShoppingBag size={14} className="text-stone-400" />
                                  )}
                                </div>
                                <div className="min-w-0">
                                  <p className="text-xs font-bold text-forest-900 truncate">
                                    {item.quantity} × {item.product_name}
                                  </p>
                                  {item.variant_label && (
                                    <p className="text-[11px] text-yolk-700 truncate">
                                      {item.variant_label}
                                    </p>
                                  )}
                                </div>
                              </div>
                              <span className="font-mono text-xs font-bold text-stone-600 shrink-0 tabular-nums">
                                {item.unit_price !== null
                                  ? formatPEN(Number(item.unit_price) * item.quantity)
                                  : 'A cotizar'}
                              </span>
                            </li>
                          ))}
                        </ul>

                        {order.agency_guide && (
                          <p className="text-xs bg-forest-50 text-forest-900 rounded-xl px-3 py-2 font-medium">
                            Guía / boleta: <strong className="font-mono">{order.agency_guide}</strong>
                          </p>
                        )}
                      </div>

                      <div className="flex items-center justify-between gap-2 pt-1">
                        <span className="text-xs font-semibold text-stone-500">
                          Estado: <strong className="text-forest-900">{ordMeta.label}</strong>
                        </span>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedOrderId(order.id);
                              setActiveTabOverride('mensajes');
                            }}
                            className="px-3 py-1.5 rounded-xl bg-cream-100 hover:bg-forest-50 border border-stone-200 text-xs font-bold text-forest-900 cursor-pointer transition-colors"
                          >
                            Chat ({order.order_messages?.length ?? 0})
                          </button>
                          {!demoMode && (
                            <Link
                              href={`/pedido/${order.code}?token=${order.tracking_token}`}
                              className="px-3.5 py-1.5 rounded-xl bg-forest-900 hover:bg-forest-800 text-white text-xs font-bold inline-flex items-center gap-1 transition-colors"
                            >
                              <span>Ver pedido</span>
                              <ExternalLink size={12} className="text-yolk-500" />
                            </Link>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* ====================================================
            PESTAÑA 2: MENSAJES CON GRANJA JARA
        ==================================================== */}
        {activeTab === 'mensajes' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            {effectiveOrders.length === 0 ? (
              <div className="lg:col-span-12 bg-white rounded-[26px] border border-stone-200/90 p-10 text-center text-sm text-stone-500">
                Cuando realices un pedido podrás chatear directamente con Granja Jara aquí.
              </div>
            ) : (
              <>
                <div className="lg:col-span-4 bg-white rounded-[24px] border border-stone-200/90 divide-y divide-stone-100 overflow-hidden lg:sticky lg:top-24">
                  {effectiveOrders.map((order) => {
                    const active = order.id === activeChatOrder?.id;
                    const msgs = order.order_messages ?? [];
                    const last = msgs[msgs.length - 1];
                    return (
                      <button
                        key={order.id}
                        type="button"
                        onClick={() => setSelectedOrderId(order.id)}
                        className={`w-full p-4 text-left transition-colors cursor-pointer ${
                          active ? 'bg-forest-50' : 'hover:bg-cream-100/70'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono text-xs font-extrabold text-forest-900">
                            Pedido #{order.code}
                          </span>
                          <span className="text-[11px] text-stone-400">
                            {last
                              ? formatRelativeTime(last.created_at)
                              : formatRelativeTime(order.created_at)}
                          </span>
                        </div>
                        <p className="text-xs text-stone-600 truncate mt-1">
                          {last
                            ? `${last.sender === 'admin' ? 'Granja Jara: ' : 'Tú: '}${last.body}`
                            : 'Sin mensajes todavía'}
                        </p>
                      </button>
                    );
                  })}
                </div>

                {activeChatOrder && (
                  <div className="lg:col-span-8 bg-white rounded-[26px] border border-stone-200/90 shadow-soft overflow-hidden">
                    <div className="bg-forest-900 text-white px-5 py-3.5 flex items-center justify-between gap-2">
                      <div>
                        <p className="font-serif text-base font-bold">
                          Chat · Pedido #{activeChatOrder.code}
                        </p>
                        <p className="text-[11px] text-sage-200">
                          Comunicación directa con Granja Jara
                        </p>
                      </div>
                      {!demoMode && (
                        <Link
                          href={`/pedido/${activeChatOrder.code}?token=${activeChatOrder.tracking_token}`}
                          className="text-xs font-bold text-yolk-500 hover:underline inline-flex items-center gap-1"
                        >
                          <span>Detalle</span>
                          <ExternalLink size={12} />
                        </Link>
                      )}
                    </div>

                    <div className="p-4 space-y-2.5 max-h-80 overflow-y-auto bg-cream-100/60">
                      {(activeChatOrder.order_messages ?? []).length === 0 ? (
                        <p className="text-xs text-stone-500 text-center py-8">
                          Escribe tu consulta abajo (por ejemplo sobre horario de envío o detalles de raza).
                        </p>
                      ) : (
                        (activeChatOrder.order_messages ?? []).map((msg) => {
                          const isClient = msg.sender === 'client';
                          return (
                            <div
                              key={msg.id}
                              className={`flex flex-col ${isClient ? 'items-end' : 'items-start'}`}
                            >
                              <div
                                className={`max-w-[85%] rounded-2xl px-3.5 py-2 text-sm ${
                                  isClient
                                    ? 'bg-forest-900 text-white rounded-tr-sm'
                                    : 'bg-white border border-stone-200 text-forest-900 rounded-tl-sm'
                                }`}
                              >
                                <p className="whitespace-pre-wrap break-words">{msg.body}</p>
                              </div>
                              <span className="text-[10px] text-stone-400 mt-0.5 px-1">
                                {isClient ? 'Tú' : 'Granja Jara'} · {formatRelativeTime(msg.created_at)}
                              </span>
                            </div>
                          );
                        })
                      )}
                    </div>

                    <form
                      onSubmit={handleSendMessage}
                      className="p-3.5 bg-white border-t border-stone-200 flex items-center gap-2"
                    >
                      <input
                        type="text"
                        value={replyText}
                        onChange={(e) => setReplyText(e.target.value)}
                        placeholder="Escribe un mensaje a Granja Jara..."
                        className="flex-1 min-h-[44px] bg-cream-100 border border-stone-200 px-3.5 py-2 rounded-xl text-sm outline-none focus:border-forest-900 focus:bg-white"
                      />
                      <button
                        type="submit"
                        disabled={sendingMsg || !replyText.trim()}
                        aria-label="Enviar mensaje"
                        className="w-11 h-11 rounded-xl bg-yolk-500 hover:bg-yolk-600 disabled:opacity-50 text-forest-900 flex items-center justify-center shrink-0 cursor-pointer"
                      >
                        <Send size={16} />
                      </button>
                    </form>
                  </div>
                )}
              </>
            )}
          </div>
        )}

        {/* ====================================================
            PESTAÑA 3: NOTIFICACIONES
        ==================================================== */}
        {activeTab === 'notificaciones' && (
          <div className="bg-white rounded-[26px] border border-stone-200/90 shadow-2xs overflow-hidden">
            <div className="px-5 py-4 border-b border-stone-100 flex items-center justify-between gap-2">
              <h2 className="font-serif text-lg font-bold text-forest-900">
                Notificaciones ({effectiveNotifications.length})
              </h2>
              {effectiveUnreadCount > 0 && (
                <button
                  type="button"
                  onClick={handleMarkAllNotifsRead}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-forest-800 hover:text-forest-900 cursor-pointer"
                >
                  <CheckCheck size={14} />
                  <span>Marcar todas como leídas</span>
                </button>
              )}
            </div>

            {effectiveNotifications.length === 0 ? (
              <div className="p-10 text-center space-y-2 text-stone-500">
                <Bell size={28} className="mx-auto text-stone-300" />
                <p className="text-sm">
                  Aquí verás avisos cuando aprobemos tus pagos, despachemos por ETSA/Framel o te enviemos un mensaje.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-stone-100">
                {effectiveNotifications.map((n) => {
                  const relatedOrder = effectiveOrders.find((o) => o.id === n.order_id);
                  return (
                    <div
                      key={n.id}
                      onClick={() => {
                        if (!n.is_read) handleMarkNotifRead(n.id);
                      }}
                      className={`p-4 sm:p-5 flex items-start justify-between gap-3 transition-colors cursor-pointer ${
                        n.is_read ? 'bg-white' : 'bg-forest-50/60'
                      }`}
                    >
                      <div className="flex items-start gap-3 min-w-0">
                        <span
                          className={`mt-1.5 w-2.5 h-2.5 rounded-full shrink-0 ${
                            n.is_read ? 'bg-stone-300' : 'bg-yolk-500'
                          }`}
                        />
                        <div className="min-w-0 space-y-0.5">
                          <p className="text-sm font-bold text-forest-900">{n.title}</p>
                          <p className="text-xs sm:text-sm text-stone-600">{n.body}</p>
                          <p className="text-[11px] text-stone-400">
                            {formatRelativeTime(n.created_at)}
                          </p>
                        </div>
                      </div>

                      {relatedOrder && !demoMode && (
                        <Link
                          href={`/pedido/${relatedOrder.code}?token=${relatedOrder.tracking_token}`}
                          onClick={() => {
                            if (!n.is_read) handleMarkNotifRead(n.id);
                          }}
                          className="shrink-0 px-3 py-1.5 rounded-xl bg-cream-100 hover:bg-forest-900 hover:text-white text-forest-900 text-xs font-bold transition-colors"
                        >
                          Ver #{relatedOrder.code}
                        </Link>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* ====================================================
            PESTAÑA 4: MI PERFIL Y ENVÍO (LAYOUT 2 COLUMNAS PC)
        ==================================================== */}
        {activeTab === 'datos' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            <form
              onSubmit={handleSaveProfile}
              className="lg:col-span-7 bg-white rounded-[26px] border border-stone-200/90 shadow-soft p-5 sm:p-7 space-y-5 min-w-0"
            >
              <div>
                <h2 className="font-serif text-xl font-bold text-forest-900">
                  Información personal y entrega rápida
                </h2>
                <p className="text-xs sm:text-sm text-stone-500 mt-0.5">
                  Estos datos se autocompletan en el checkout para que pidas en segundos.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="block text-xs font-bold text-forest-900">
                    Nombre completo
                  </label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) =>
                      setProfileDraft((p) => ({ ...p, full_name: e.target.value }))
                    }
                    placeholder="Tu nombre y apellido"
                    className="w-full min-h-[44px] bg-cream-100 border border-stone-200 px-3.5 py-2.5 rounded-xl text-sm outline-none focus:border-forest-900 focus:bg-white"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-xs font-bold text-forest-900">
                    Celular / WhatsApp
                  </label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setProfileDraft((p) => ({ ...p, phone: e.target.value }))}
                    placeholder="Ej: 942 815 304"
                    className="w-full min-h-[44px] bg-cream-100 border border-stone-200 px-3.5 py-2.5 rounded-xl text-sm outline-none focus:border-forest-900 focus:bg-white"
                  />
                </div>

                <div className="sm:col-span-2 space-y-1">
                  <label className="block text-xs font-bold text-forest-900">
                    Correo electrónico registrado
                  </label>
                  <input
                    type="email"
                    disabled
                    value={displayEmail}
                    className="w-full min-h-[44px] bg-stone-100 border border-stone-200 px-3.5 py-2.5 rounded-xl text-sm text-stone-500 cursor-not-allowed"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <p className="text-xs font-bold text-forest-900">Modalidad de entrega favorita</p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  {(['ESTABLECIMIENTO', 'ETSA', 'FRAMEL'] as DeliveryMethod[]).map((m) => {
                    const active = preferredDelivery === m;
                    const Icon = m === 'ESTABLECIMIENTO' ? Store : Truck;
                    return (
                      <button
                        key={m}
                        type="button"
                        onClick={() =>
                          setProfileDraft((p) => ({ ...p, preferred_delivery: m }))
                        }
                        className={`p-3 rounded-2xl border text-left space-y-1 cursor-pointer transition-colors ${
                          active
                            ? 'bg-forest-900 text-white border-forest-900 shadow-xs'
                            : 'bg-cream-100 text-forest-900 border-stone-200 hover:border-forest-400'
                        }`}
                      >
                        <Icon size={16} className={active ? 'text-yolk-500' : 'text-forest-800'} />
                        <p className="text-xs font-bold leading-tight">
                          {DELIVERY_LABELS[m].short}
                        </p>
                        <p className={`text-[11px] ${active ? 'text-sage-200' : 'text-stone-500'}`}>
                          {DELIVERY_LABELS[m].zone}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-forest-900 flex items-center gap-1.5">
                  <MapPin size={13} className="text-yolk-700" />
                  <span>Ciudad, agencia o referencia de entrega</span>
                </label>
                <input
                  type="text"
                  value={address}
                  onChange={(e) => setProfileDraft((p) => ({ ...p, address: e.target.value }))}
                  placeholder="Ej: Chachapoyas — recoger en agencia ETSA / Lima agencia Framel"
                  className="w-full min-h-[44px] bg-cream-100 border border-stone-200 px-3.5 py-2.5 rounded-xl text-sm outline-none focus:border-forest-900 focus:bg-white"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-stone-100">
                {savedProfileMsg ? (
                  <span className="text-xs font-bold text-forest-800 flex items-center gap-1.5">
                    <CheckCircle2 size={15} />
                    <span>
                      {demoMode ? 'Cambios aplicados en vista demo' : 'Datos guardados correctamente'}
                    </span>
                  </span>
                ) : (
                  <span className="text-xs text-stone-400">
                    Actualiza tus datos cuando cambies de agencia o teléfono.
                  </span>
                )}
                <button
                  type="submit"
                  disabled={savingProfile}
                  className="btn-sheen min-h-[44px] px-6 rounded-xl bg-forest-900 hover:bg-forest-800 disabled:opacity-60 text-white text-sm font-bold cursor-pointer"
                >
                  {savingProfile ? 'Guardando...' : 'Guardar mis datos'}
                </button>
              </div>
            </form>

            {/* Columna derecha: Estado del perfil + accesos rápidos */}
            <aside className="lg:col-span-5 space-y-4 min-w-0">
              <div className="bg-white rounded-[26px] border border-stone-200/90 shadow-2xs p-5 sm:p-6 space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-serif text-lg font-bold text-forest-900">
                    Estado de tu perfil
                  </h3>
                  <span className="px-2.5 py-0.5 rounded-full bg-forest-50 text-forest-900 border border-forest-200 text-xs font-extrabold tabular-nums">
                    {profileCompletionPct}%
                  </span>
                </div>

                <div className="h-2 rounded-full bg-cream-200 overflow-hidden">
                  <div
                    style={{ width: `${profileCompletionPct}%` }}
                    className="h-full bg-forest-900 rounded-full transition-[width] duration-300"
                  />
                </div>

                <p className="text-xs text-stone-600 leading-relaxed">
                  {profileCompletionPct === 100
                    ? 'Tu perfil está completo y listo para confirmar pedidos en el checkout con Yape o transferencia sin volver a llenar tus datos.'
                    : 'Completa tu nombre, teléfono y preferencia de envío para agilizar tus próximos pedidos.'}
                </p>

                <div className="rounded-2xl bg-cream-100 border border-stone-200/80 p-4 space-y-2 text-xs">
                  <p className="font-bold text-forest-900">Resumen de entrega predeterminada</p>
                  <p className="text-stone-600">
                    Modalidad: <strong className="text-forest-900">{DELIVERY_LABELS[preferredDelivery].label}</strong>
                  </p>
                  <p className="text-stone-600">
                    Destino / referencia:{' '}
                    <strong className="text-forest-900">{address || 'Jumbilla, Amazonas'}</strong>
                  </p>
                </div>

                <div className="space-y-2 pt-1">
                  <Link
                    href={demoMode ? '/checkout?demo=1' : '/checkout'}
                    className="btn-sheen w-full min-h-[44px] rounded-xl bg-yolk-500 hover:bg-yolk-600 text-forest-900 text-xs font-bold flex items-center justify-center gap-2"
                  >
                    <CreditCard size={15} />
                    <span>Ir al checkout y métodos de pago</span>
                  </Link>
                  <a
                    href={getWhatsAppUrl('Hola Granja Jara, necesito ayuda con mi cuenta o pedido.')}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full min-h-[42px] rounded-xl bg-cream-100 hover:bg-cream-200 border border-stone-200 text-forest-900 text-xs font-semibold flex items-center justify-center gap-2 transition-colors"
                  >
                    <MessageCircle size={15} className="text-[#189e4b]" />
                    <span>Soporte por WhatsApp</span>
                  </a>
                </div>

                <p className="text-[11px] text-stone-400 flex items-center gap-1.5 pt-1">
                  <Clock size={12} className="shrink-0" />
                  <span>{SITE_CONFIG.horario}</span>
                </p>
              </div>
            </aside>
          </div>
        )}
      </div>
    </div>
  );
}
