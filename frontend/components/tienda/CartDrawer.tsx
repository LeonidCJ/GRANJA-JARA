'use client';

import { useEffect, useState, useId } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  X,
  ShoppingBag,
  Minus,
  Plus,
  Trash2,
  ArrowRight,
  ArrowLeft,
  Upload,
  MessageCircle,
  Truck,
  Store,
  CheckCircle2,
  PackageSearch,
  AlertCircle,
  Lock,
  Mail,
  User,
  Phone,
  LogIn,
  UserPlus,
} from 'lucide-react';
import CopyButton from '@/components/contacto/CopyButton';
import { useCart } from '@/lib/cart-context';
import { useCustomerAuth } from '@/lib/customer-auth-context';
import {
  customerCreateOrder,
  fetchBusinessSettings,
  isSupabaseConfigured,
} from '@/lib/supabase';
import {
  DELIVERY_LABELS,
  formatPEN,
  type BusinessSettings,
  type DeliveryMethod,
  type PaymentMethod,
} from '@/lib/types';
import { getWhatsAppUrl } from '@/data/site';

const DEFAULT_SETTINGS: BusinessSettings = {
  id: 1,
  yape_number: '+51 928 311 309',
  yape_holder: 'Granja Jara',
  bank_name: 'BCP',
  bank_account: '',
  bank_cci: '',
  bank_holder: 'Granja Jara',
  payment_notes:
    'Después de yapear o transferir, sube la captura de tu comprobante aquí para que el dueño apruebe tu pedido.',
};

export default function CartDrawer() {
  const router = useRouter();
  const baseId = useId();
  const {
    items,
    totalItems,
    estimatedTotal,
    hasQuotedItems,
    isOpen,
    recentOrders,
    closeCart,
    updateQuantity,
    removeItem,
    clearCart,
    saveGuestOrderRef,
  } = useCart();

  const { session, profile, signIn, signUp, refreshCustomerData } = useCustomerAuth();

  const [step, setStep] = useState<'cart' | 'checkout'>('cart');
  const [settings, setSettings] = useState<BusinessSettings>(DEFAULT_SETTINGS);

  // Overrides del formulario (si están undefined, heredan los datos guardados del perfil)
  const [formOverrides, setFormOverrides] = useState<{
    clientName?: string;
    clientPhone?: string;
    clientAddress?: string;
    deliveryMethod?: DeliveryMethod;
  }>({});
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('YAPE');
  const [operationNumber, setOperationNumber] = useState('');
  const [clientNote, setClientNote] = useState('');
  const [voucherFile, setVoucherFile] = useState<File | null>(null);
  const [voucherPreview, setVoucherPreview] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Acceso rápido integrado en el checkout (obligatorio para confirmar pedido)
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authName, setAuthName] = useState('');
  const [authPhone, setAuthPhone] = useState('');
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [authInfo, setAuthInfo] = useState<string | null>(null);

  const clientName = formOverrides.clientName ?? profile?.full_name ?? '';
  const clientPhone = formOverrides.clientPhone ?? profile?.phone ?? '';
  const clientAddress = formOverrides.clientAddress ?? profile?.address ?? '';
  const deliveryMethod: DeliveryMethod =
    formOverrides.deliveryMethod ?? profile?.preferred_delivery ?? 'ESTABLECIMIENTO';

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeCart();
    };
    window.addEventListener('keydown', onKey);
    if (isSupabaseConfigured()) {
      fetchBusinessSettings()
        .then((res) => {
          if (res) setSettings(res);
        })
        .catch(() => {});
    }
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, closeCart]);

  useEffect(() => {
    return () => {
      if (voucherPreview) URL.revokeObjectURL(voucherPreview);
    };
  }, [voucherPreview]);

  if (!isOpen) return null;

  const whatsappFallbackUrl = getWhatsAppUrl(
    [
      'Hola Granja Jara, quisiera hacer este pedido:',
      ...items.map(
        (i) =>
          `- ${i.quantity} ${i.unitLabel} de ${i.name}${i.variantLabel ? ` (${i.variantLabel})` : ''}`
      ),
      `Entrega: ${DELIVERY_LABELS[deliveryMethod].label}.`,
    ].join('\n')
  );

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] ?? null;
    if (voucherPreview) URL.revokeObjectURL(voucherPreview);
    if (!file) {
      setVoucherFile(null);
      setVoucherPreview(null);
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setErrorMsg('La imagen del comprobante no debe superar los 5 MB.');
      setVoucherFile(null);
      setVoucherPreview(null);
      return;
    }
    setErrorMsg(null);
    setVoucherFile(file);
    setVoucherPreview(URL.createObjectURL(file));
  };

  const handleInlineAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthInfo(null);
    setAuthBusy(true);
    try {
      if (authMode === 'login') {
        await signIn(authEmail, authPassword);
      } else {
        const res = await signUp({
          email: authEmail,
          password: authPassword,
          fullName: authName,
          phone: authPhone,
        });
        if (res.needsEmailConfirmation) {
          setAuthInfo(
            '¡Cuenta creada! Confirma el enlace que enviamos a tu correo (revisa Spam) y luego inicia sesión aquí para terminar tu pedido.'
          );
          setAuthMode('login');
        }
      }
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'No se pudo autenticar.');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (items.length === 0 || !session) return;

    setErrorMsg(null);
    setSubmitting(true);
    try {
      const result = await customerCreateOrder({
        clientName,
        clientPhone,
        clientAddress,
        deliveryMethod,
        paymentMethod,
        clientNote,
        items,
        voucherFile: paymentMethod === 'POR_DEFINIR' ? null : voucherFile,
        operationNumber,
      });

      saveGuestOrderRef({
        code: result.code,
        token: result.trackingToken,
        createdAt: new Date().toISOString(),
      });

      await refreshCustomerData().catch(() => {});
      clearCart();
      setStep('cart');
      setFormOverrides({});
      setVoucherFile(null);
      setOperationNumber('');
      setClientNote('');
      closeCart();
      router.push(`/pedido/${result.code}?token=${result.trackingToken}`);
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'No pudimos registrar tu pedido. Intenta nuevamente.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const inputClass =
    'w-full min-h-[44px] bg-cream-100 border border-stone-200 px-3.5 py-2.5 rounded-xl focus:border-forest-900 focus:bg-white outline-none text-sm text-stone-800';

  return (
    <div
      className="fixed inset-0 z-[80] flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Carrito de compras"
    >
      <div
        aria-hidden="true"
        onClick={closeCart}
        className="fixed inset-0 bg-black/50 backdrop-blur-[2px]"
      />

      <div className="relative z-10 w-full max-w-md bg-white h-full shadow-2xl flex flex-col animate-tab-in">
        {/* Cabecera verde bosque */}
        <div className="bg-forest-900 text-white px-5 py-4 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2.5">
            {step === 'checkout' ? (
              <button
                type="button"
                onClick={() => {
                  setStep('cart');
                  setErrorMsg(null);
                  setAuthError(null);
                }}
                aria-label="Volver al carrito"
                className="w-9 h-9 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer"
              >
                <ArrowLeft size={18} />
              </button>
            ) : (
              <span className="w-9 h-9 rounded-lg bg-yolk-500 text-forest-900 flex items-center justify-center">
                <ShoppingBag size={18} strokeWidth={2.2} />
              </span>
            )}
            <div>
              <h2 className="font-serif text-lg font-bold leading-tight">
                {step === 'cart'
                  ? 'Tu carrito'
                  : session
                  ? 'Finalizar pedido'
                  : 'Inicia sesión para pedir'}
              </h2>
              <p className="text-xs text-sage-200">
                {step === 'cart'
                  ? `${totalItems} ${totalItems === 1 ? 'producto' : 'productos'}`
                  : session
                  ? `Conectado como ${session.user.email}`
                  : 'Tu carrito se mantiene guardado'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={closeCart}
            aria-label="Cerrar carrito"
            className="w-9 h-9 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        {/* Contenido scrollable */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5 bg-cream-100/60">
          {step === 'cart' ? (
            <>
              {items.length === 0 ? (
                <div className="bg-white rounded-2xl border border-stone-200/90 p-8 text-center space-y-3">
                  <span className="w-12 h-12 mx-auto rounded-2xl bg-forest-50 text-forest-900 flex items-center justify-center">
                    <ShoppingBag size={22} />
                  </span>
                  <p className="font-serif text-lg font-bold text-forest-900">
                    Tu carrito está vacío
                  </p>
                  <p className="text-sm text-stone-600">
                    Agrega huevos, aves ornamentales o el servicio de incubación desde el catálogo.
                  </p>
                  <Link
                    href="/catalogo"
                    onClick={closeCart}
                    className="btn-sheen mt-2 inline-flex items-center justify-center gap-2 bg-forest-900 text-white px-5 py-2.5 rounded-xl text-sm font-semibold"
                  >
                    <span>Explorar catálogo</span>
                    <ArrowRight size={15} />
                  </Link>
                </div>
              ) : (
                <ul className="space-y-3">
                  {items.map((item) => (
                    <li
                      key={item.key}
                      className="bg-white rounded-2xl border border-stone-200/90 p-3.5 flex gap-3 items-center shadow-2xs"
                    >
                      <div className="w-16 h-16 rounded-xl overflow-hidden bg-cream-100 shrink-0 border border-stone-200/80">
                        {item.image ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={item.image}
                            alt={item.name}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-forest-900">
                            <ShoppingBag size={18} />
                          </div>
                        )}
                      </div>

                      <div className="flex-1 min-w-0 space-y-1">
                        <p className="font-serif text-sm font-bold text-forest-900 leading-tight truncate">
                          {item.name}
                        </p>
                        {item.variantLabel && (
                          <p className="text-xs text-yolk-700 font-medium truncate">
                            {item.variantLabel}
                          </p>
                        )}
                        <p className="text-xs text-stone-600 font-semibold">
                          {item.unitPrice !== null
                            ? `${formatPEN(item.unitPrice)} / ${item.unitLabel}`
                            : 'Monto a confirmar'}
                        </p>

                        <div className="flex items-center justify-between pt-1">
                          <div className="inline-flex items-center gap-1.5 bg-cream-100 rounded-lg border border-stone-200 p-0.5">
                            <button
                              type="button"
                              aria-label={`Disminuir cantidad de ${item.name}`}
                              onClick={() => updateQuantity(item.key, item.quantity - 1)}
                              className="w-7 h-7 rounded-md bg-white hover:bg-forest-900 hover:text-white text-forest-900 flex items-center justify-center transition-colors cursor-pointer"
                            >
                              <Minus size={13} />
                            </button>
                            <span className="w-7 text-center text-xs font-bold text-forest-900 tabular-nums">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              aria-label={`Aumentar cantidad de ${item.name}`}
                              onClick={() => updateQuantity(item.key, item.quantity + 1)}
                              className="w-7 h-7 rounded-md bg-white hover:bg-forest-900 hover:text-white text-forest-900 flex items-center justify-center transition-colors cursor-pointer"
                            >
                              <Plus size={13} />
                            </button>
                          </div>

                          <button
                            type="button"
                            aria-label={`Quitar ${item.name}`}
                            onClick={() => removeItem(item.key)}
                            className="p-1.5 rounded-lg text-stone-400 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              )}

              {/* Acceso directo al historial */}
              {session ? (
                <Link
                  href="/cuenta?tab=pedidos"
                  onClick={closeCart}
                  className="flex items-center justify-between px-4 py-3 rounded-2xl bg-white hover:bg-forest-50 border border-stone-200/90 text-xs font-bold text-forest-900 transition-colors"
                >
                  <span className="inline-flex items-center gap-2">
                    <PackageSearch size={15} className="text-yolk-700" />
                    <span>Ver mi historial de pedidos y mensajes</span>
                  </span>
                  <ArrowRight size={14} className="text-yolk-700" />
                </Link>
              ) : (
                recentOrders.length > 0 && (
                  <div className="bg-white rounded-2xl border border-stone-200/90 p-4 space-y-2.5">
                    <p className="text-xs font-bold uppercase tracking-wider text-yolk-700 flex items-center gap-1.5">
                      <PackageSearch size={14} />
                      <span>Tus pedidos recientes</span>
                    </p>
                    <div className="space-y-1.5">
                      {recentOrders.slice(0, 3).map((ref) => (
                        <Link
                          key={ref.code}
                          href={`/pedido/${ref.code}?token=${ref.token}`}
                          onClick={closeCart}
                          className="flex items-center justify-between px-3 py-2 rounded-xl bg-cream-100 hover:bg-forest-50 border border-stone-200/80 text-xs font-semibold text-forest-900 transition-colors"
                        >
                          <span>Pedido #{ref.code}</span>
                          <span className="inline-flex items-center gap-1 text-yolk-700">
                            <span>Ver estado</span>
                            <ArrowRight size={12} />
                          </span>
                        </Link>
                      ))}
                    </div>
                  </div>
                )
              )}
            </>
          ) : !session ? (
            /* PASO 2A: LOGIN / REGISTRO OBLIGATORIO INTEGRADO SIN PERDER CARRITO */
            <div className="bg-white rounded-2xl border border-stone-200/90 p-5 space-y-4 shadow-2xs">
              <div className="space-y-1 text-center">
                <p className="text-xs font-bold uppercase tracking-wider text-yolk-700">
                  Paso requerido
                </p>
                <h3 className="font-serif text-xl font-bold text-forest-900">
                  {authMode === 'login' ? 'Ingresa a tu cuenta' : 'Crea tu cuenta gratis'}
                </h3>
                <p className="text-xs text-stone-600">
                  Así guardamos tus datos de envío, tu historial de pedidos y tus notificaciones de pago.
                </p>
              </div>

              <div className="grid grid-cols-2 bg-cream-100 p-1 rounded-xl border border-stone-200 gap-1">
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode('login');
                    setAuthError(null);
                    setAuthInfo(null);
                  }}
                  className={`py-2 rounded-lg text-xs font-bold cursor-pointer ${
                    authMode === 'login' ? 'bg-forest-900 text-white' : 'text-stone-600'
                  }`}
                >
                  Ya tengo cuenta
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode('register');
                    setAuthError(null);
                    setAuthInfo(null);
                  }}
                  className={`py-2 rounded-lg text-xs font-bold cursor-pointer ${
                    authMode === 'register' ? 'bg-forest-900 text-white' : 'text-stone-600'
                  }`}
                >
                  Crear cuenta
                </button>
              </div>

              {authError && (
                <div className="rounded-xl bg-red-50 border border-red-200 p-3 text-xs text-red-800 flex items-start gap-2">
                  <AlertCircle size={14} className="shrink-0 mt-0.5" />
                  <span>{authError}</span>
                </div>
              )}

              {authInfo && (
                <div className="rounded-xl bg-forest-50 border border-forest-200 p-3 text-xs text-forest-900 flex items-start gap-2">
                  <CheckCircle2 size={14} className="shrink-0 mt-0.5" />
                  <span>{authInfo}</span>
                </div>
              )}

              <form onSubmit={handleInlineAuth} className="space-y-3">
                {authMode === 'register' && (
                  <>
                    <div className="relative">
                      <User
                        size={15}
                        className="absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-400"
                      />
                      <input
                        type="text"
                        required
                        minLength={2}
                        value={authName}
                        onChange={(e) => setAuthName(e.target.value)}
                        placeholder="Nombre completo *"
                        className={`${inputClass} pl-10`}
                      />
                    </div>
                    <div className="relative">
                      <Phone
                        size={15}
                        className="absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-400"
                      />
                      <input
                        type="tel"
                        required
                        minLength={6}
                        value={authPhone}
                        onChange={(e) => setAuthPhone(e.target.value)}
                        placeholder="Celular / WhatsApp *"
                        className={`${inputClass} pl-10`}
                      />
                    </div>
                  </>
                )}

                <div className="relative">
                  <Mail
                    size={15}
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-400"
                  />
                  <input
                    type="email"
                    required
                    value={authEmail}
                    onChange={(e) => setAuthEmail(e.target.value)}
                    placeholder="Correo electrónico *"
                    className={`${inputClass} pl-10`}
                  />
                </div>

                <div className="relative">
                  <Lock
                    size={15}
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-400"
                  />
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={authPassword}
                    onChange={(e) => setAuthPassword(e.target.value)}
                    placeholder={
                      authMode === 'login' ? 'Contraseña *' : 'Crea una contraseña (mín. 6) *'
                    }
                    className={`${inputClass} pl-10`}
                  />
                </div>

                <button
                  type="submit"
                  disabled={authBusy}
                  className="btn-sheen w-full min-h-[46px] bg-forest-900 hover:bg-forest-800 disabled:opacity-60 text-white rounded-xl font-bold text-sm flex items-center justify-center gap-2 cursor-pointer"
                >
                  {authMode === 'login' ? (
                    <LogIn size={16} className="text-yolk-500" />
                  ) : (
                    <UserPlus size={16} className="text-yolk-500" />
                  )}
                  <span>
                    {authBusy
                      ? 'Verificando...'
                      : authMode === 'login'
                      ? 'Ingresar y continuar pedido'
                      : 'Crear cuenta y continuar'}
                  </span>
                </button>
              </form>
            </div>
          ) : (
            /* PASO 2B: CHECKOUT AUTENTICADO CON DATOS AUTOCOMPLETADOS + COMPROBANTE */
            <form id={`${baseId}-checkout`} onSubmit={handleSubmitOrder} className="space-y-4">
              {errorMsg && (
                <div className="rounded-xl bg-red-50 border border-red-200 p-3 text-xs text-red-800 flex items-start gap-2">
                  <AlertCircle size={15} className="shrink-0 mt-0.5" />
                  <span>{errorMsg}</span>
                </div>
              )}

              <div className="bg-white rounded-2xl border border-stone-200/90 p-4 space-y-3">
                <p className="text-xs font-bold uppercase tracking-wider text-yolk-700">
                  1. Tus datos (se guardan en tu cuenta)
                </p>
                <div className="space-y-1">
                  <label htmlFor={`${baseId}-name`} className="block text-xs font-semibold text-forest-900">
                    Nombre completo *
                  </label>
                  <input
                    id={`${baseId}-name`}
                    type="text"
                    required
                    minLength={2}
                    placeholder="Ej: María López"
                    value={clientName}
                    onChange={(e) =>
                      setFormOverrides((p) => ({ ...p, clientName: e.target.value }))
                    }
                    className={inputClass}
                  />
                </div>
                <div className="space-y-1">
                  <label htmlFor={`${baseId}-phone`} className="block text-xs font-semibold text-forest-900">
                    Celular / WhatsApp *
                  </label>
                  <input
                    id={`${baseId}-phone`}
                    type="tel"
                    required
                    minLength={6}
                    placeholder="Ej: 987 654 321"
                    value={clientPhone}
                    onChange={(e) =>
                      setFormOverrides((p) => ({ ...p, clientPhone: e.target.value }))
                    }
                    className={inputClass}
                  />
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-stone-200/90 p-4 space-y-3">
                <p className="text-xs font-bold uppercase tracking-wider text-yolk-700">
                  2. Entrega o envío
                </p>
                <div className="grid grid-cols-1 gap-2">
                  {(['ESTABLECIMIENTO', 'ETSA', 'FRAMEL'] as DeliveryMethod[]).map((method) => {
                    const active = deliveryMethod === method;
                    const Icon = method === 'ESTABLECIMIENTO' ? Store : Truck;
                    return (
                      <button
                        key={method}
                        type="button"
                        onClick={() =>
                          setFormOverrides((p) => ({ ...p, deliveryMethod: method }))
                        }
                        className={`p-3 rounded-xl border text-left flex items-center gap-3 transition-colors cursor-pointer ${
                          active
                            ? 'bg-forest-900 text-white border-forest-900'
                            : 'bg-cream-100 text-forest-900 border-stone-200 hover:border-forest-300'
                        }`}
                      >
                        <Icon size={17} className={active ? 'text-yolk-500' : 'text-forest-800'} />
                        <div className="min-w-0">
                          <p className="text-xs font-bold leading-tight">
                            {DELIVERY_LABELS[method].label}
                          </p>
                          <p className={`text-[11px] ${active ? 'text-sage-200' : 'text-stone-500'}`}>
                            {DELIVERY_LABELS[method].zone}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>

                {deliveryMethod !== 'ESTABLECIMIENTO' && (
                  <div className="space-y-1 pt-1">
                    <label htmlFor={`${baseId}-addr`} className="block text-xs font-semibold text-forest-900">
                      Ciudad / referencia de agencia *
                    </label>
                    <input
                      id={`${baseId}-addr`}
                      type="text"
                      required
                      placeholder={
                        deliveryMethod === 'FRAMEL'
                          ? 'Ej: Agencia Framel Lima / DNI para recojo'
                          : 'Ej: Chachapoyas / Bagua · Agencia ETSA'
                      }
                      value={clientAddress}
                      onChange={(e) =>
                        setFormOverrides((p) => ({ ...p, clientAddress: e.target.value }))
                      }
                      className={inputClass}
                    />
                  </div>
                )}
              </div>

              <div className="bg-white rounded-2xl border border-stone-200/90 p-4 space-y-3">
                <p className="text-xs font-bold uppercase tracking-wider text-yolk-700">
                  3. Pago y comprobante
                </p>

                <div className="grid grid-cols-3 gap-2">
                  {(
                    [
                      { id: 'YAPE', label: 'Yape' },
                      { id: 'TRANSFERENCIA', label: 'Transferencia' },
                      { id: 'POR_DEFINIR', label: 'Cotizar primero' },
                    ] as Array<{ id: PaymentMethod; label: string }>
                  ).map((opt) => {
                    const active = paymentMethod === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setPaymentMethod(opt.id)}
                        className={`px-2 py-2.5 rounded-xl border text-xs font-semibold text-center transition-colors cursor-pointer ${
                          active
                            ? 'bg-yolk-500 text-forest-900 border-yolk-500'
                            : 'bg-cream-100 text-stone-700 border-stone-200 hover:border-forest-300'
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>

                {paymentMethod === 'POR_DEFINIR' ? (
                  <div className="rounded-xl bg-forest-50 border border-forest-100 p-3 text-xs text-forest-900 leading-relaxed">
                    Enviaremos tu pedido al dueño para que confirme el monto total. Te llegará una notificación en Mi cuenta apenas esté listo para yapear.
                  </div>
                ) : (
                  <div className="space-y-3">
                    <div className="rounded-xl bg-cream-100 border border-stone-200 p-3.5 space-y-2 text-xs">
                      {paymentMethod === 'YAPE' ? (
                        <div className="flex items-center justify-between gap-2">
                          <div>
                            <p className="text-[11px] uppercase tracking-wider text-stone-500 font-semibold">
                              Número Yape
                            </p>
                            <p className="font-serif text-base font-bold text-forest-900">
                              {settings.yape_number}
                            </p>
                            <p className="text-stone-600">Titular: {settings.yape_holder}</p>
                          </div>
                          <CopyButton value={settings.yape_number} label="Copiar" />
                        </div>
                      ) : (
                        <div className="space-y-1.5">
                          <p className="font-bold text-forest-900">
                            {settings.bank_name || 'Transferencia bancaria'} · {settings.bank_holder}
                          </p>
                          {settings.bank_account ? (
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-mono text-stone-700 break-all">
                                Cuenta: {settings.bank_account}
                              </span>
                              <CopyButton value={settings.bank_account} label="Copiar" />
                            </div>
                          ) : (
                            <p className="text-stone-600">
                              Si no ves el número de cuenta aquí, envía el pedido y el dueño te lo compartirá en el chat.
                            </p>
                          )}
                          {settings.bank_cci && (
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-mono text-stone-700 break-all">
                                CCI: {settings.bank_cci}
                              </span>
                              <CopyButton value={settings.bank_cci} label="Copiar" />
                            </div>
                          )}
                        </div>
                      )}
                      {settings.payment_notes && (
                        <p className="text-[11px] text-stone-500 pt-1 border-t border-stone-200/80">
                          {settings.payment_notes}
                        </p>
                      )}
                    </div>

                    <div className="space-y-1.5">
                      <label htmlFor={`${baseId}-voucher`} className="block text-xs font-semibold text-forest-900">
                        Foto del comprobante (opcional ahora, también puedes subirla luego)
                      </label>
                      <label
                        htmlFor={`${baseId}-voucher`}
                        className="flex flex-col items-center justify-center gap-2 p-4 rounded-xl border-2 border-dashed border-forest-300 bg-forest-50/50 hover:bg-forest-50 cursor-pointer transition-colors text-center"
                      >
                        {voucherPreview ? (
                          <div className="space-y-2 w-full">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={voucherPreview}
                              alt="Vista previa del comprobante"
                              className="max-h-40 mx-auto rounded-lg object-contain border border-stone-200 bg-white"
                            />
                            <p className="text-xs font-semibold text-forest-900 inline-flex items-center gap-1">
                              <CheckCircle2 size={14} className="text-[#189e4b]" />
                              <span>{voucherFile?.name} (toca para cambiar)</span>
                            </p>
                          </div>
                        ) : (
                          <>
                            <Upload size={20} className="text-forest-800" />
                            <span className="text-xs font-semibold text-forest-900">
                              Subir captura de Yape o transferencia
                            </span>
                            <span className="text-[11px] text-stone-500">JPG, PNG o WebP (máx. 5 MB)</span>
                          </>
                        )}
                      </label>
                      <input
                        id={`${baseId}-voucher`}
                        type="file"
                        accept="image/*"
                        onChange={handleFileChange}
                        className="sr-only"
                      />
                    </div>

                    <div className="space-y-1">
                      <label htmlFor={`${baseId}-op`} className="block text-xs font-semibold text-forest-900">
                        N.º de operación (opcional)
                      </label>
                      <input
                        id={`${baseId}-op`}
                        type="text"
                        placeholder="Ej: 849201"
                        value={operationNumber}
                        onChange={(e) => setOperationNumber(e.target.value)}
                        className={inputClass}
                      />
                    </div>
                  </div>
                )}
              </div>

              <div className="bg-white rounded-2xl border border-stone-200/90 p-4 space-y-1.5">
                <label htmlFor={`${baseId}-note`} className="block text-xs font-semibold text-forest-900">
                  Mensaje para Granja Jara (opcional)
                </label>
                <textarea
                  id={`${baseId}-note`}
                  rows={2}
                  placeholder="Ej: Quisiera huevos fértiles de Brahma buff, ¿tienen para esta semana?"
                  value={clientNote}
                  onChange={(e) => setClientNote(e.target.value)}
                  className={inputClass}
                />
              </div>
            </form>
          )}
        </div>

        {/* Footer del drawer */}
        {items.length > 0 && (
          <div className="p-5 bg-white border-t border-stone-200 space-y-3 shrink-0">
            <div className="flex items-center justify-between text-sm">
              <span className="text-stone-600 font-medium">Total estimado</span>
              <span className="font-serif text-xl font-bold text-forest-900">
                {formatPEN(estimatedTotal)}
              </span>
            </div>

            {step === 'cart' ? (
              <div className="space-y-2">
                <button
                  type="button"
                  onClick={() => {
                    setPaymentMethod(hasQuotedItems ? 'POR_DEFINIR' : 'YAPE');
                    setStep('checkout');
                  }}
                  className="btn-sheen w-full min-h-[48px] bg-forest-900 hover:bg-forest-800 text-white rounded-xl font-semibold text-sm flex items-center justify-center gap-2 cursor-pointer shadow-soft"
                >
                  <span>{session ? 'Continuar al pedido' : 'Iniciar sesión y pedir'}</span>
                  <ArrowRight size={16} />
                </button>
                <a
                  href={whatsappFallbackUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full min-h-[42px] bg-cream-100 hover:bg-cream-200 border border-stone-200 text-forest-900 rounded-xl font-semibold text-xs flex items-center justify-center gap-1.5 transition-colors"
                >
                  <MessageCircle size={15} className="text-[#189e4b]" />
                  <span>O enviar carrito por WhatsApp</span>
                </a>
              </div>
            ) : session ? (
              <button
                type="submit"
                form={`${baseId}-checkout`}
                disabled={submitting}
                className="btn-sheen w-full min-h-[48px] bg-yolk-500 hover:bg-yolk-600 disabled:opacity-60 text-forest-900 rounded-xl font-bold text-sm flex items-center justify-center gap-2 cursor-pointer shadow-vibrant"
              >
                <span>
                  {submitting
                    ? 'Registrando pedido...'
                    : voucherFile && paymentMethod !== 'POR_DEFINIR'
                    ? 'Enviar pedido y comprobante'
                    : 'Confirmar pedido'}
                </span>
                {!submitting && <ArrowRight size={16} />}
              </button>
            ) : null}
          </div>
        )}
      </div>
    </div>
  );
}
