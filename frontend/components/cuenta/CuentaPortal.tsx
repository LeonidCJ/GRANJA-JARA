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
} from 'lucide-react';
import BrandLogo from '@/components/ui/BrandLogo';
import {
  CornerBotanicalLeaves,
  SoftFarmHills,
} from '@/components/ui/FarmDecorations';
import WaveDivider from '@/components/ui/WaveDivider';
import { useCustomerAuth } from '@/lib/customer-auth-context';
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
  type DeliveryMethod,
  type OrderRecord,
} from '@/lib/types';

type CuentaTab = 'pedidos' | 'mensajes' | 'notificaciones' | 'datos';

export default function CuentaPortal() {
  const baseId = useId();
  const router = useRouter();
  const searchParams = useSearchParams();
  const requestedTab = searchParams.get('tab') as CuentaTab | null;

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

  const [orders, setOrders] = useState<OrderRecord[]>([]);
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
      setOrders(list);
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

  const activeChatOrder = useMemo(
    () => orders.find((o) => o.id === selectedOrderId) ?? orders[0] ?? null,
    [orders, selectedOrderId]
  );

  const fullName = profileDraft.full_name ?? profile?.full_name ?? '';
  const phone = profileDraft.phone ?? profile?.phone ?? '';
  const preferredDelivery: DeliveryMethod =
    profileDraft.preferred_delivery ?? profile?.preferred_delivery ?? 'ESTABLECIMIENTO';
  const address = profileDraft.address ?? profile?.address ?? '';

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
      await saveProfile({
        full_name: fullName,
        phone,
        preferred_delivery: preferredDelivery,
        address,
      });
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
    setSendingMsg(true);
    try {
      await customerSendMessage(activeChatOrder.id, replyText);
      setReplyText('');
      await loadOrders();
    } finally {
      setSendingMsg(false);
    }
  };

  if (loading) {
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
  // VISTA SIN SESIÓN: ACCESO CON NAVBAR, PANEL VISUAL Y PAISAJE DE GRANJA
  // ==============================================================
  if (!session) {
    return (
      <div className="min-h-screen bg-cream-100 flex flex-col justify-between relative overflow-hidden pt-16 lg:pt-18">
        {/* Ramas botánicas sutiles en esquinas superiores */}
        <CornerBotanicalLeaves
          side="left"
          className="hidden sm:block absolute top-16 -left-4 w-36 lg:w-44 z-0 opacity-85"
        />
        <CornerBotanicalLeaves
          side="right"
          className="hidden sm:block absolute top-16 -right-4 w-36 lg:w-44 z-0 opacity-85"
        />

        <div className="flex-1 flex flex-col items-center justify-center px-4 sm:px-6 py-8 sm:py-10 relative z-20">
          <div className="w-full max-w-4xl mx-auto bg-white rounded-3xl border border-stone-200/90 shadow-soft overflow-hidden grid grid-cols-1 lg:grid-cols-12">
            {/* Panel izquierdo de identidad con foto real de Granja Jara */}
            <div className="hidden lg:flex lg:col-span-5 relative bg-forest-900 text-white p-9 flex-col justify-between overflow-hidden">
              {/* Foto real difuminada con velo verde bosque */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/editorial/nosotros-gallinas.jpg"
                alt=""
                aria-hidden="true"
                className="absolute inset-0 w-full h-full object-cover object-[center_32%] opacity-25"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-b from-forest-900/85 via-forest-900/75 to-forest-900/95"
              />

              <div className="relative z-10 space-y-5">
                <div className="inline-flex items-center gap-3">
                  <BrandLogo size={54} priority alt="Logo Granja Jara" />
                  <div>
                    <p className="font-serif text-xl font-bold leading-tight">Granja Jara</p>
                    <p className="text-[11px] text-yolk-500 font-semibold">
                      Jumbilla, Bongará, Amazonas
                    </p>
                  </div>
                </div>

                <div className="space-y-2 pt-2">
                  <h1 className="font-serif text-3xl font-bold leading-tight text-balance">
                    Gestiona tus pedidos en un solo lugar
                  </h1>
                  <p className="text-sm text-sage-100/85 leading-relaxed">
                    Guarda tus datos de envío, sube tus comprobantes de Yape o transferencia y conversa directamente con nosotros.
                  </p>
                </div>

                <ul className="space-y-2.5 pt-2 text-xs text-sage-100">
                  <li className="flex items-center gap-2.5">
                    <CheckCircle2 size={15} className="text-yolk-500 shrink-0" aria-hidden="true" />
                    <span>Historial completo de tus pedidos</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <CheckCircle2 size={15} className="text-yolk-500 shrink-0" aria-hidden="true" />
                    <span>Mensajes directos con Granja Jara</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <CheckCircle2 size={15} className="text-yolk-500 shrink-0" aria-hidden="true" />
                    <span>Avisos al validar tu pago y despacho</span>
                  </li>
                </ul>
              </div>

              <p className="relative z-10 text-[11px] text-sage-200/80 pt-6 border-t border-white/12">
                Atención de Domingo a Viernes, de 8:00 a.m. a 8:00 p.m.
              </p>
            </div>

            {/* Panel derecho: formulario limpio */}
            <div className="lg:col-span-7 p-6 sm:p-8 lg:p-10 space-y-6">
              {/* Emblema compacto visible en móvil/tablet */}
              <div className="text-center space-y-2 lg:hidden">
                <div className="inline-flex items-center justify-center">
                  <BrandLogo
                    size={76}
                    priority
                    alt="Logo Granja Jara"
                    className="drop-shadow-sm"
                  />
                </div>
                <div>
                  <h1 className="font-serif text-2xl font-bold text-forest-900 leading-tight">
                    Granja Jara
                  </h1>
                  <p className="text-xs font-semibold text-stone-500 tracking-wide mt-0.5">
                    Acceso a tu cuenta
                  </p>
                </div>
              </div>

              {/* Selector Iniciar sesión / Crear cuenta */}
              <div className="grid grid-cols-2 bg-cream-200/80 p-1 rounded-2xl border border-stone-200/80 gap-1">
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode('login');
                    setAuthError(null);
                    setAuthInfo(null);
                  }}
                  className={`py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-[transform,background-color,color] duration-150 active:scale-[0.97] cursor-pointer ${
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
                  className={`py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-[transform,background-color,color] duration-150 active:scale-[0.97] cursor-pointer ${
                    authMode === 'register'
                      ? 'bg-forest-900 text-white shadow-2xs'
                      : 'text-stone-600 hover:text-forest-900'
                  }`}
                >
                  Crear cuenta
                </button>
              </div>

              <div className="text-center space-y-1">
                <h2 className="font-serif text-2xl sm:text-3xl font-bold text-forest-900">
                  {authMode === 'login' ? 'Bienvenido' : 'Crea tu cuenta'}
                </h2>
                <p className="text-xs sm:text-sm text-stone-500">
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

            <div className="pt-1 text-center">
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
        </div>

        {/* Paisaje ilustrado de granja + pie curvo verde bosque */}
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
  // VISTA AUTENTICADA: PORTAL DEL CLIENTE (4 PESTAÑAS)
  // ==============================================================
  const displayName = profile?.full_name || session.user.email.split('@')[0];

  return (
    <div className="min-h-screen bg-cream-100 pt-22 sm:pt-26 pb-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Cabecera del cliente */}
        <div className="bg-forest-900 text-white rounded-[28px] p-5 sm:p-7 shadow-soft flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5 min-w-0">
            <span className="w-13 h-13 rounded-2xl bg-yolk-500 text-forest-900 font-serif text-xl font-bold flex items-center justify-center shrink-0">
              {(displayName[0] || 'C').toUpperCase()}
            </span>
            <div className="min-w-0">
              <p className="text-xs font-semibold uppercase tracking-widest text-yolk-500">
                {isAdmin ? 'Administrador · Granja Jara' : 'Cuenta de cliente'}
              </p>
              <h1 className="font-serif text-2xl sm:text-3xl font-bold leading-tight truncate">
                Hola, {displayName}
              </h1>
              <p className="text-xs text-sage-200 truncate">{session.user.email}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {isAdmin && (
              <Link
                href="/admin"
                className="px-4 py-2 rounded-xl bg-yolk-500 hover:bg-yolk-600 text-forest-900 text-xs font-extrabold inline-flex items-center gap-1.5 shadow-xs"
              >
                <LayoutDashboard size={14} />
                <span>Ir al Panel Admin</span>
              </Link>
            )}
            <button
              type="button"
              onClick={() => {
                void loadOrders();
                void refreshCustomerData();
              }}
              className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/18 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <RefreshCw size={13} className={loadingOrders ? 'animate-spin' : ''} />
              <span>Actualizar</span>
            </button>
            <Link
              href="/catalogo"
              className="px-3.5 py-2 rounded-xl bg-yolk-500 hover:bg-yolk-600 text-forest-900 text-xs font-bold inline-flex items-center gap-1.5"
            >
              <ShoppingBag size={13} />
              <span>Seguir comprando</span>
            </Link>
            <button
              type="button"
              onClick={() => void signOut()}
              className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-red-500/30 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <LogOut size={13} />
              <span>Salir</span>
            </button>
          </div>
        </div>

        {/* Navegación de 4 pestañas */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 bg-white p-1.5 rounded-2xl border border-stone-200/90 shadow-2xs">
          {(
            [
              { id: 'pedidos', label: `Mis pedidos (${orders.length})`, icon: ShoppingBag, badge: 0 },
              { id: 'mensajes', label: 'Mensajes', icon: MessageSquare, badge: 0 },
              { id: 'notificaciones', label: 'Notificaciones', icon: Bell, badge: unreadCount },
              { id: 'datos', label: 'Mis datos', icon: User, badge: 0 },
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
            PESTAÑA 1: MIS PEDIDOS
        ==================================================== */}
        {activeTab === 'pedidos' && (
          <div className="space-y-4">
            {orders.length === 0 ? (
              <div className="bg-white rounded-[26px] border border-stone-200/90 p-10 text-center space-y-3 shadow-2xs">
                <ShoppingBag size={30} className="mx-auto text-forest-700/50" />
                <h2 className="font-serif text-xl font-bold text-forest-900">
                  Todavía no tienes pedidos registrados
                </h2>
                <p className="text-sm text-stone-600 max-w-md mx-auto">
                  Agrega huevos, aves ornamentales o servicio de incubación desde el catálogo para hacer tu primer pedido.
                </p>
                <Link
                  href="/catalogo"
                  className="btn-sheen inline-flex items-center gap-2 bg-forest-900 text-white px-5 py-2.5 rounded-xl text-sm font-bold"
                >
                  <span>Ir al catálogo</span>
                  <ArrowRight size={15} />
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {orders.map((order) => {
                  const payMeta = PAYMENT_STATUS_META[order.payment_status];
                  const ordMeta = ORDER_STATUS_META[order.order_status];
                  return (
                    <div
                      key={order.id}
                      className="bg-white rounded-[24px] border border-stone-200/90 shadow-2xs p-5 space-y-3.5 flex flex-col justify-between"
                    >
                      <div className="space-y-3">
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

                        <ul className="space-y-1 text-xs text-stone-700 border-y border-stone-100 py-2.5">
                          {(order.order_items ?? []).map((item) => (
                            <li key={item.id} className="flex justify-between gap-2">
                              <span className="truncate font-medium">
                                {item.quantity} × {item.product_name}
                                {item.variant_label ? ` (${item.variant_label})` : ''}
                              </span>
                              <span className="font-mono text-stone-500 shrink-0">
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
                            className="px-3 py-1.5 rounded-xl bg-cream-100 hover:bg-forest-50 border border-stone-200 text-xs font-bold text-forest-900 cursor-pointer"
                          >
                            Chat
                          </button>
                          <Link
                            href={`/pedido/${order.code}?token=${order.tracking_token}`}
                            className="px-3.5 py-1.5 rounded-xl bg-forest-900 hover:bg-forest-800 text-white text-xs font-bold inline-flex items-center gap-1"
                          >
                            <span>Ver pedido</span>
                            <ExternalLink size={12} className="text-yolk-500" />
                          </Link>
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
            {orders.length === 0 ? (
              <div className="lg:col-span-12 bg-white rounded-[26px] border border-stone-200/90 p-10 text-center text-sm text-stone-500">
                Cuando realices un pedido podrás chatear directamente con Granja Jara aquí.
              </div>
            ) : (
              <>
                <div className="lg:col-span-4 bg-white rounded-[24px] border border-stone-200/90 divide-y divide-stone-100 overflow-hidden">
                  {orders.map((order) => {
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
                            {last ? formatRelativeTime(last.created_at) : formatRelativeTime(order.created_at)}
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
                          Comunicación directa con el dueño de Granja Jara
                        </p>
                      </div>
                      <Link
                        href={`/pedido/${activeChatOrder.code}?token=${activeChatOrder.tracking_token}`}
                        className="text-xs font-bold text-yolk-500 hover:underline inline-flex items-center gap-1"
                      >
                        <span>Detalle</span>
                        <ExternalLink size={12} />
                      </Link>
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
                Notificaciones ({notifications.length})
              </h2>
              {unreadCount > 0 && (
                <button
                  type="button"
                  onClick={() => void markAllNotificationsRead()}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-forest-800 hover:text-forest-900 cursor-pointer"
                >
                  <CheckCheck size={14} />
                  <span>Marcar todas como leídas</span>
                </button>
              )}
            </div>

            {notifications.length === 0 ? (
              <div className="p-10 text-center space-y-2 text-stone-500">
                <Bell size={28} className="mx-auto text-stone-300" />
                <p className="text-sm">
                  Aquí verás avisos cuando aprobemos tus pagos, despachemos por ETSA/Framel o te enviemos un mensaje.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-stone-100">
                {notifications.map((n) => {
                  const relatedOrder = orders.find((o) => o.id === n.order_id);
                  return (
                    <div
                      key={n.id}
                      onClick={() => {
                        if (!n.is_read) void markNotificationRead(n.id);
                      }}
                      className={`p-4 sm:p-5 flex items-start justify-between gap-3 transition-colors ${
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

                      {relatedOrder && (
                        <Link
                          href={`/pedido/${relatedOrder.code}?token=${relatedOrder.tracking_token}`}
                          onClick={() => {
                            if (!n.is_read) void markNotificationRead(n.id);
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
            PESTAÑA 4: MIS DATOS GUARDADOS
        ==================================================== */}
        {activeTab === 'datos' && (
          <form
            onSubmit={handleSaveProfile}
            className="bg-white rounded-[26px] border border-stone-200/90 shadow-soft p-5 sm:p-7 space-y-5 max-w-2xl"
          >
            <div>
              <h2 className="font-serif text-xl font-bold text-forest-900">
                Tus datos para pedidos rápidos
              </h2>
              <p className="text-xs sm:text-sm text-stone-500 mt-0.5">
                Estos datos se completan automáticamente cada vez que confirmas tu carrito.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="block text-xs font-bold text-forest-900">Nombre completo</label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setProfileDraft((p) => ({ ...p, full_name: e.target.value }))}
                  placeholder="Tu nombre y apellido"
                  className="w-full min-h-[44px] bg-cream-100 border border-stone-200 px-3.5 py-2.5 rounded-xl text-sm outline-none focus:border-forest-900 focus:bg-white"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-bold text-forest-900">Celular / WhatsApp</label>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setProfileDraft((p) => ({ ...p, phone: e.target.value }))}
                  placeholder="Ej: 987 654 321"
                  className="w-full min-h-[44px] bg-cream-100 border border-stone-200 px-3.5 py-2.5 rounded-xl text-sm outline-none focus:border-forest-900 focus:bg-white"
                />
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-bold text-forest-900">Modalidad de entrega favorita</p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                {(['ESTABLECIMIENTO', 'ETSA', 'FRAMEL'] as DeliveryMethod[]).map((m) => {
                  const active = preferredDelivery === m;
                  const Icon = m === 'ESTABLECIMIENTO' ? Store : Truck;
                  return (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setProfileDraft((p) => ({ ...p, preferred_delivery: m }))}
                      className={`min-h-[44px] px-3 py-2.5 rounded-xl border text-xs font-bold flex items-center justify-center gap-2 cursor-pointer transition-colors ${
                        active
                          ? 'bg-forest-900 text-white border-forest-900'
                          : 'bg-cream-100 text-forest-900 border-stone-200 hover:border-forest-400'
                      }`}
                    >
                      <Icon size={15} className={active ? 'text-yolk-500' : ''} />
                      <span>{DELIVERY_LABELS[m].short}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-bold text-forest-900 flex items-center gap-1.5">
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

            <div className="flex items-center justify-between gap-3 pt-2">
              {savedProfileMsg ? (
                <span className="text-xs font-bold text-forest-800 flex items-center gap-1.5">
                  <CheckCircle2 size={15} />
                  <span>Datos guardados correctamente</span>
                </span>
              ) : (
                <span className="text-xs text-stone-400">Correo: {session.user.email}</span>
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
        )}
      </div>
    </div>
  );
}
