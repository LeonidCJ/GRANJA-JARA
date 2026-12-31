'use client';

import { useEffect, useId, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  ShoppingBag,
  Minus,
  Plus,
  Trash2,
  Store,
  Truck,
  Smartphone,
  Landmark,
  FileText,
  Upload,
  CheckCircle2,
  AlertCircle,
  Lock,
  Eye,
  EyeOff,
  Mail,
  User,
  Phone,
  LogIn,
  UserPlus,
  MessageCircle,
  MessageSquare,
  LocateFixed,
  Clock,
  ShieldCheck,
  X,
  Loader2,
} from 'lucide-react';
import BrandLogo from '@/components/ui/BrandLogo';
import CopyButton from '@/components/contacto/CopyButton';
import { openWebChat } from '@/components/layout/ChatFloatWidget';
import { detectDeliveryFromBrowser } from '@/lib/geo-delivery';
import { useCart, type CatalogSyncEntry } from '@/lib/cart-context';
import { useCustomerAuth } from '@/lib/customer-auth-context';
import {
  validateDeliveryAddress,
  validateFullName,
  validatePhone,
} from '@/lib/form-validation';
import {
  authResendSignupConfirmation,
  customerCreateOrder,
  fetchBusinessSettings,
  fetchProducts,
  isSupabaseConfigured,
  TRUSTED_MFA_DAYS,
  type MfaChallengeInfo,
} from '@/lib/supabase';
import {
  DELIVERY_LABELS,
  formatPEN,
  type BusinessSettings,
  type DeliveryMethod,
  type PaymentMethod,
} from '@/lib/types';
import { getWhatsAppUrl, SITE_CONFIG } from '@/data/site';

const DEFAULT_SETTINGS: BusinessSettings = {
  id: 1,
  yape_number: '+51 928 311 309',
  yape_holder: 'Janine Jara · Granja Jara',
  bank_name: '',
  bank_account: '',
  bank_cci: '',
  bank_holder: 'Janine Jara · Granja Jara',
  payment_notes:
    'Después de realizar tu Yape al +51 928 311 309, sube la captura de tu comprobante aquí para validar tu pedido.',
};

export default function CheckoutPageClient() {
  const baseId = useId();
  const router = useRouter();

  const {
    items,
    estimatedTotal,
    hasQuotedItems,
    hasUnavailableItems,
    hydrated,
    updateQuantity,
    removeItem,
    syncCatalog,
    clearCart,
  } = useCart();
  const {
    session,
    profile,
    signIn,
    completeMfaSignIn,
    cancelMfaSignIn,
    signUp,
    refreshCustomerData,
  } = useCustomerAuth();

  const [settings, setSettings] = useState<BusinessSettings>(DEFAULT_SETTINGS);
  const [formOverrides, setFormOverrides] = useState<{
    clientName?: string;
    clientPhone?: string;
    clientAddress?: string;
    deliveryMethod?: DeliveryMethod;
  }>({});
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('YAPE');
  const [forcePayNow, setForcePayNow] = useState(false);
  const [operationNumber, setOperationNumber] = useState('');
  const [clientNote, setClientNote] = useState('');
  const [voucherFile, setVoucherFile] = useState<File | null>(null);
  const [voucherPreview, setVoucherPreview] = useState<string | null>(null);
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [geoLoading, setGeoLoading] = useState(false);
  const [geoNotice, setGeoNotice] = useState<{ tone: 'ok' | 'info' | 'error'; text: string } | null>(
    null
  );
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Acceso rápido para clientes sin sesión
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [showAuthPassword, setShowAuthPassword] = useState(false);
  const [authName, setAuthName] = useState('');
  const [authPhone, setAuthPhone] = useState('');
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [authInfo, setAuthInfo] = useState<string | null>(null);
  const [pendingConfirmEmail, setPendingConfirmEmail] = useState<string | null>(null);
  const [resendingConfirm, setResendingConfirm] = useState(false);
  const [mfaChallenge, setMfaChallenge] = useState<MfaChallengeInfo | null>(null);
  const [mfaCode, setMfaCode] = useState('');
  const [trustMfaDevice, setTrustMfaDevice] = useState(true);

  useEffect(() => {
    if (!isSupabaseConfigured()) return;
    fetchBusinessSettings()
      .then((res) => {
        if (res) setSettings(res);
      })
      .catch(() => {});
    fetchProducts()
      .then((rows) => {
        if (rows.length === 0) return;
        const map: Record<string, CatalogSyncEntry> = {};
        for (const r of rows) {
          map[r.id] = {
            unitPrice: r.precio_referencial !== null ? Number(r.precio_referencial) : null,
            disponibilidad: r.disponibilidad,
          };
        }
        syncCatalog(map);
      })
      .catch(() => {});
  }, [syncCatalog]);

  useEffect(() => {
    return () => {
      if (voucherPreview && voucherPreview.startsWith('blob:')) {
        URL.revokeObjectURL(voucherPreview);
      }
    };
  }, [voucherPreview]);

  const clientName = formOverrides.clientName ?? profile?.full_name ?? '';
  const clientPhone = formOverrides.clientPhone ?? profile?.phone ?? '';
  const clientAddress = formOverrides.clientAddress ?? profile?.address ?? '';
  const deliveryMethod: DeliveryMethod =
    formOverrides.deliveryMethod ?? profile?.preferred_delivery ?? 'ESTABLECIMIENTO';
  const hasBankTransfer = Boolean(
    settings.bank_account.trim() || settings.bank_cci.trim()
  );
  const fixedSubtotal = items.reduce(
    (sum, item) => sum + (item.unitPrice !== null ? item.unitPrice * item.quantity : 0),
    0
  );
  const quotedItemsCount = items.filter((item) => item.unitPrice === null).length;
  const isQuoteMode = hasQuotedItems && !forcePayNow;
  const effectivePaymentMethod: PaymentMethod = isQuoteMode
    ? 'POR_DEFINIR'
    : !hasBankTransfer && paymentMethod === 'TRANSFERENCIA'
    ? 'YAPE'
    : paymentMethod;

  const nameError = validateFullName(clientName);
  const phoneError = validatePhone(clientPhone);
  const addressError = validateDeliveryAddress(clientAddress, deliveryMethod);

  const missingRequirements: string[] = [];
  if (!session) missingRequirements.push('Iniciar sesión arriba');
  if (hasUnavailableItems) missingRequirements.push('Quitar productos agotados del carrito');
  if (nameError) missingRequirements.push('Tu nombre completo');
  if (phoneError) missingRequirements.push('Celular de 9 dígitos');
  if (addressError) missingRequirements.push('Ciudad y agencia de recojo');
  const canConfirmOrder = missingRequirements.length === 0;

  const handleDetectLocation = async () => {
    setGeoLoading(true);
    setGeoNotice(null);
    try {
      const res = await detectDeliveryFromBrowser();
      if (res.suggestedMethod) {
        setFormOverrides((prev) => ({
          ...prev,
          deliveryMethod: res.suggestedMethod!,
          ...(res.suggestedAddressHint && !clientAddress.trim()
            ? { clientAddress: res.suggestedAddressHint }
            : {}),
        }));
        setGeoNotice({ tone: 'ok', text: res.message });
      } else {
        setGeoNotice({ tone: 'info', text: res.message });
      }
    } catch (err) {
      setGeoNotice({
        tone: 'error',
        text:
          err instanceof Error
            ? err.message
            : 'No pudimos detectar tu ubicación. Elige tu modalidad manualmente.',
      });
    } finally {
      setGeoLoading(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] ?? null;
    if (voucherPreview && voucherPreview.startsWith('blob:')) {
      URL.revokeObjectURL(voucherPreview);
    }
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
        const res = await signIn(authEmail, authPassword);
        if (res.mfaChallenge) {
          setMfaChallenge(res.mfaChallenge);
          setMfaCode('');
          return;
        }
      } else {
        const res = await signUp({
          email: authEmail,
          password: authPassword,
          fullName: authName,
          phone: authPhone,
        });
        if (res.needsEmailConfirmation) {
          const cleanMail = authEmail.trim().toLowerCase();
          setPendingConfirmEmail(cleanMail);
          setAuthInfo(
            `¡Cuenta creada para ${cleanMail}! Falta un paso: abre el enlace de confirmación que enviamos a tu correo (revisa Spam) y luego inicia sesión aquí para terminar tu pedido.`
          );
          setAuthMode('login');
        }
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'No se pudo iniciar sesión.';
      setAuthError(msg);
      if (msg.toLowerCase().includes('confirmado') && authEmail.trim().includes('@')) {
        setPendingConfirmEmail(authEmail.trim().toLowerCase());
      }
    } finally {
      setAuthBusy(false);
    }
  };

  const handleResendConfirmation = async () => {
    const targetEmail = pendingConfirmEmail || authEmail.trim().toLowerCase();
    if (!targetEmail) return;
    setResendingConfirm(true);
    setAuthError(null);
    try {
      await authResendSignupConfirmation(targetEmail);
      setAuthInfo(
        `Reenviamos el enlace de confirmación a ${targetEmail}. Revisa tu bandeja de entrada o Spam.`
      );
    } catch (err) {
      setAuthError(
        err instanceof Error ? err.message : 'No pudimos reenviar el correo de confirmación.'
      );
    } finally {
      setResendingConfirm(false);
    }
  };

  const handleInlineMfaVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!mfaChallenge) return;
    setAuthError(null);
    setAuthBusy(true);
    try {
      await completeMfaSignIn(
        mfaChallenge.factorId,
        mfaCode,
        trustMfaDevice
      );
      setMfaChallenge(null);
      setMfaCode('');
    } catch (err) {
      setAuthError(
        err instanceof Error
          ? err.message
          : 'Código 2FA incorrecto o expirado.'
      );
    } finally {
      setAuthBusy(false);
    }
  };

  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (items.length === 0) return;

    setTouched({ name: true, phone: true, address: true });

    if (!session) {
      setErrorMsg('Inicia sesión o crea tu cuenta arriba para registrar tu pedido.');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    if (hasUnavailableItems) {
      setErrorMsg('Quita los productos agotados de tu carrito antes de confirmar tu pedido.');
      return;
    }

    if (nameError || phoneError || addressError) {
      setErrorMsg('Revisa los campos marcados antes de confirmar tu pedido.');
      return;
    }

    setErrorMsg(null);
    setSubmitting(true);
    try {
      const result = await customerCreateOrder({
        clientName,
        clientPhone,
        clientAddress,
        deliveryMethod,
        paymentMethod: effectivePaymentMethod,
        payNow: effectivePaymentMethod !== 'POR_DEFINIR',
        clientNote,
        items,
        voucherFile: effectivePaymentMethod === 'POR_DEFINIR' ? null : voucherFile,
        operationNumber,
      });

      await refreshCustomerData().catch(() => {});
      clearCart();
      router.push(
        `/pedido/${result.code}${result.voucherUploaded ? '' : '?voucher_retry=1'}#token=${result.trackingToken}`
      );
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

  const whatsappUrl = getWhatsAppUrl(
    [
      'Hola Granja Jara, quisiera coordinar este pedido:',
      ...items.map(
        (i) =>
          `- ${i.quantity} ${i.unitLabel} de ${i.name}${i.variantLabel ? ` (${i.variantLabel})` : ''}`
      ),
      `Entrega: ${DELIVERY_LABELS[deliveryMethod].label}.`,
      `Pago: ${effectivePaymentMethod}.`,
    ].join('\n')
  );

  const inputClass =
    'w-full min-h-[44px] bg-cream-100 border border-stone-200 px-3.5 py-2.5 rounded-xl focus:border-forest-900 focus:bg-white outline-none text-sm text-stone-800';

  return (
    <div className="min-h-screen bg-cream-100 pt-22 sm:pt-26 pb-20 sm:pb-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto space-y-5 sm:space-y-6">
        <div className="space-y-1.5">
          <Link
            href="/catalogo"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-forest-800 hover:text-forest-900"
          >
            <ArrowLeft size={14} />
            <span>Volver al catálogo</span>
          </Link>
          <h1 className="font-serif text-2xl sm:text-4xl font-bold text-forest-900 leading-tight">
            {isQuoteMode ? 'Solicitar cotización' : 'Finalizar pedido y pago'}
          </h1>
          <p className="text-xs sm:text-sm text-stone-600 text-justify leading-relaxed max-w-2xl">
            {isQuoteMode
              ? 'Tu pedido incluye aves o productos cuyo precio varía según edad y color. Envía tu solicitud sin pagar ahora; te confirmaremos el monto exacto antes de yapear.'
              : hasBankTransfer
              ? 'Confirma tu entrega, realiza tu Yape o transferencia bancaria / CCI y sube la captura de tu recibo.'
              : 'Confirma tu entrega, realiza tu pago por Yape y sube la captura de tu recibo.'}
          </p>
        </div>

        {!hydrated ? (
          <div
            aria-busy="true"
            aria-label="Cargando carrito y checkout"
            className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start"
          >
            <div className="lg:col-span-7 space-y-5">
              <div className="bg-white rounded-[26px] border border-stone-200/90 p-6 space-y-4">
                <div className="h-6 w-48 rounded-lg skeleton-shimmer" />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div className="h-11 rounded-xl skeleton-shimmer" />
                  <div className="h-11 rounded-xl skeleton-shimmer" />
                </div>
              </div>
              <div className="bg-white rounded-[26px] border border-stone-200/90 p-6 space-y-4">
                <div className="h-6 w-52 rounded-lg skeleton-shimmer" />
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  <div className="h-24 rounded-2xl skeleton-shimmer" />
                  <div className="h-24 rounded-2xl skeleton-shimmer" />
                  <div className="h-24 rounded-2xl skeleton-shimmer" />
                </div>
              </div>
            </div>
            <div className="lg:col-span-5">
              <div className="bg-white rounded-[26px] border border-stone-200/90 p-6 space-y-4">
                <div className="h-6 w-44 rounded-lg skeleton-shimmer" />
                <div className="h-16 rounded-xl skeleton-shimmer" />
                <div className="h-16 rounded-xl skeleton-shimmer" />
                <div className="h-12 rounded-2xl skeleton-shimmer" />
              </div>
            </div>
          </div>
        ) : items.length === 0 ? (
          <div className="bg-white rounded-[28px] border border-stone-200/90 shadow-soft p-10 text-center space-y-4 max-w-xl mx-auto">
            <span className="w-14 h-14 mx-auto rounded-2xl bg-forest-50 text-forest-900 flex items-center justify-center">
              <ShoppingBag size={26} />
            </span>
            <h2 className="font-serif text-2xl font-bold text-forest-900">
              Tu carrito está vacío
            </h2>
            <p className="text-sm text-stone-600">
              Agrega huevos fértiles, pollos ornamentales o servicio de incubación desde el catálogo para continuar con el pago.
            </p>
            <div className="pt-1">
              <Link
                href="/catalogo"
                className="btn-sheen inline-flex items-center justify-center px-6 py-3 rounded-xl bg-forest-900 text-white text-sm font-bold"
              >
                Ir al catálogo
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* =====================================================
                COLUMNA IZQUIERDA: ACCESO + DATOS + ENTREGA + PAGOS
            ===================================================== */}
            <div className="lg:col-span-7 space-y-5 min-w-0">
              {!session && (
                <div className="bg-white rounded-[26px] border border-stone-200/90 shadow-soft overflow-hidden">
                  {/* Cabecera verde bosque consistente con el login de /admin y /cuenta */}
                  <div className="bg-forest-900 text-white px-5 py-4 sm:px-6 sm:py-5 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <BrandLogo size={38} alt="" />
                      <div className="min-w-0">
                        <h2 className="font-serif text-lg sm:text-xl font-bold leading-tight">
                          {authMode === 'login' ? 'Ingresa a tu cuenta' : 'Crea tu cuenta gratis'}
                        </h2>
                        <p className="text-xs text-sage-200 mt-0.5">
                          Necesario para guardar tu pedido y avisarte cada cambio.
                        </p>
                      </div>
                    </div>

                    <div className="inline-grid grid-cols-2 bg-white/10 p-1 rounded-xl border border-white/15 gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          setAuthMode('login');
                          setAuthError(null);
                          setAuthInfo(null);
                        }}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-colors ${
                          authMode === 'login'
                            ? 'bg-yolk-500 text-forest-900'
                            : 'text-white/85 hover:text-white'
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
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-colors ${
                          authMode === 'register'
                            ? 'bg-yolk-500 text-forest-900'
                            : 'text-white/85 hover:text-white'
                        }`}
                      >
                        Crear cuenta
                      </button>
                    </div>
                  </div>

                  <div className="p-5 sm:p-6 space-y-4">
                    {authError && (
                      <div className="rounded-xl bg-red-50 border border-red-200 p-3.5 text-xs text-red-800 flex items-start gap-2 leading-relaxed">
                        <AlertCircle size={15} className="shrink-0 mt-0.5" />
                        <span>{authError}</span>
                      </div>
                    )}
                    {authInfo && (
                      <div
                        role="status"
                        aria-live="polite"
                        className="rounded-2xl bg-amber-50 border border-amber-300/90 p-3.5 text-xs text-amber-950 space-y-2.5"
                      >
                        <div className="flex items-start gap-2">
                          <Mail size={15} className="shrink-0 mt-0.5 text-amber-700" />
                          <div className="space-y-0.5">
                            {pendingConfirmEmail && (
                              <p className="font-bold text-forest-900">
                                Paso pendiente: confirma tu correo
                              </p>
                            )}
                            <p className="text-justify leading-relaxed">{authInfo}</p>
                          </div>
                        </div>
                        {pendingConfirmEmail && (
                          <button
                            type="button"
                            disabled={resendingConfirm}
                            onClick={() => void handleResendConfirmation()}
                            className="min-h-[36px] px-3 py-1.5 rounded-xl bg-white hover:bg-cream-100 border border-amber-300 text-forest-900 font-bold text-xs inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed transition-colors"
                          >
                            {resendingConfirm ? (
                              <Loader2 size={13} className="animate-spin" />
                            ) : (
                              <Mail size={13} />
                            )}
                            <span>
                              {resendingConfirm
                                ? 'Reenviando...'
                                : 'Reenviar correo de confirmación'}
                            </span>
                          </button>
                        )}
                      </div>
                    )}

                    {mfaChallenge ? (
                      <form onSubmit={handleInlineMfaVerify} className="space-y-3.5">
                        <p className="text-xs text-stone-600 text-justify leading-relaxed">
                          Tu cuenta tiene doble autenticación activa. Ingresa el código de 6 dígitos de tu app autenticadora:
                        </p>
                        <div className="flex flex-col sm:flex-row gap-2.5">
                          <input
                            type="text"
                            inputMode="numeric"
                            autoComplete="one-time-code"
                            required
                            maxLength={6}
                            pattern="[0-9]{6}"
                            value={mfaCode}
                            onChange={(e) =>
                              setMfaCode(e.target.value.replace(/[^0-9]/g, '').slice(0, 6))
                            }
                            placeholder="000000"
                            className="sm:w-44 min-h-[44px] bg-cream-100 border border-stone-200 px-3.5 py-2 rounded-xl font-mono text-lg font-bold tracking-[0.25em] text-center text-forest-900 outline-none focus:border-forest-900 focus:bg-white"
                          />
                          <button
                            type="submit"
                            disabled={authBusy || mfaCode.length !== 6}
                            className="flex-1 min-h-[44px] bg-forest-900 hover:bg-forest-800 disabled:opacity-60 text-white rounded-xl font-bold text-sm flex items-center justify-center gap-2 cursor-pointer"
                          >
                            <ShieldCheck size={16} className="text-yolk-500" />
                            <span>{authBusy ? 'Verificando...' : 'Verificar código'}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              void cancelMfaSignIn();
                              setMfaChallenge(null);
                              setMfaCode('');
                              setAuthError(null);
                            }}
                            className="min-h-[44px] px-3.5 rounded-xl bg-cream-100 hover:bg-cream-200 border border-stone-200 text-xs font-bold text-stone-700 cursor-pointer"
                          >
                            Volver
                          </button>
                        </div>
                        <label className="flex items-center gap-2 text-xs text-stone-600 cursor-pointer select-none">
                          <input
                            type="checkbox"
                            checked={trustMfaDevice}
                            onChange={(e) => setTrustMfaDevice(e.target.checked)}
                            className="w-4 h-4 rounded border-stone-300 accent-forest-900 cursor-pointer shrink-0"
                          />
                          <span>
                            Confiar en este dispositivo por{' '}
                            <strong className="text-forest-900">{TRUSTED_MFA_DAYS} días</strong>
                          </span>
                        </label>
                      </form>
                    ) : (
                      <form onSubmit={handleInlineAuth} className="space-y-3.5">
                        {authMode === 'register' && (
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                            <div className="space-y-1">
                              <label htmlFor={`${baseId}-auth-name`} className="block text-xs font-bold text-forest-900">
                                Nombre completo *
                              </label>
                              <div className="relative">
                                <User
                                  size={15}
                                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-400"
                                />
                                <input
                                  id={`${baseId}-auth-name`}
                                  type="text"
                                  required
                                  minLength={2}
                                  autoComplete="name"
                                  enterKeyHint="next"
                                  value={authName}
                                  onChange={(e) => setAuthName(e.target.value)}
                                  placeholder="Ej: Carlos Mendoza"
                                  className={`${inputClass} pl-10`}
                                />
                              </div>
                            </div>
                            <div className="space-y-1">
                              <label htmlFor={`${baseId}-auth-phone`} className="block text-xs font-bold text-forest-900">
                                Celular / WhatsApp *
                              </label>
                              <div className="relative">
                                <Phone
                                  size={15}
                                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-400"
                                />
                                <input
                                  id={`${baseId}-auth-phone`}
                                  type="tel"
                                  inputMode="tel"
                                  autoComplete="tel"
                                  enterKeyHint="next"
                                  required
                                  minLength={9}
                                  value={authPhone}
                                  onChange={(e) => setAuthPhone(e.target.value)}
                                  placeholder="9 dígitos"
                                  className={`${inputClass} pl-10`}
                                />
                              </div>
                            </div>
                          </div>
                        )}

                        <div className="space-y-1">
                          <label htmlFor={`${baseId}-auth-email`} className="block text-xs font-bold text-forest-900">
                            Correo electrónico *
                          </label>
                          <div className="relative">
                            <Mail
                              size={15}
                              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-400"
                            />
                            <input
                              id={`${baseId}-auth-email`}
                              type="email"
                              inputMode="email"
                              autoComplete="email"
                              enterKeyHint="next"
                              required
                              value={authEmail}
                              onChange={(e) => setAuthEmail(e.target.value)}
                              placeholder="tucorreo@ejemplo.com"
                              className={`${inputClass} pl-10`}
                            />
                          </div>
                        </div>

                        <div className="space-y-1">
                          <div className="flex items-center justify-between gap-2">
                            <label htmlFor={`${baseId}-auth-pass`} className="block text-xs font-bold text-forest-900">
                              Contraseña *
                            </label>
                            {authMode === 'login' && (
                              <Link
                                href="/cuenta"
                                className="text-[11px] font-semibold text-forest-800 hover:underline"
                              >
                                ¿Olvidaste tu contraseña?
                              </Link>
                            )}
                          </div>
                          <div className="relative">
                            <Lock
                              size={15}
                              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-400"
                            />
                            <input
                              id={`${baseId}-auth-pass`}
                              type={showAuthPassword ? 'text' : 'password'}
                              autoComplete={authMode === 'login' ? 'current-password' : 'new-password'}
                              enterKeyHint="done"
                              required
                              minLength={6}
                              value={authPassword}
                              onChange={(e) => setAuthPassword(e.target.value)}
                              placeholder={
                                authMode === 'login' ? 'Tu contraseña' : 'Mínimo 6 caracteres'
                              }
                              className={`${inputClass} pl-10 pr-11`}
                            />
                            <button
                              type="button"
                              onClick={() => setShowAuthPassword((v) => !v)}
                              aria-label={showAuthPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                              className="absolute right-2.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-lg text-stone-400 hover:text-forest-900 flex items-center justify-center cursor-pointer transition-colors"
                            >
                              {showAuthPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                            </button>
                          </div>
                        </div>

                        {authMode === 'register' && (
                          <div className="rounded-xl bg-cream-100 border border-stone-200/90 px-3.5 py-2.5 flex items-start gap-2 text-[11px] text-stone-600">
                            <Mail size={14} className="text-forest-800 shrink-0 mt-0.5" />
                            <p className="text-justify leading-relaxed">
                              Usa un <strong className="text-forest-900">correo real</strong> al que tengas acceso: al registrarte te enviaremos un enlace de confirmación antes de poder iniciar sesión.
                            </p>
                          </div>
                        )}

                        <button
                          type="submit"
                          disabled={authBusy}
                          className="w-full btn-sheen min-h-[46px] bg-forest-900 hover:bg-forest-800 disabled:opacity-60 disabled:cursor-not-allowed text-white rounded-xl font-bold text-sm flex items-center justify-center gap-2 cursor-pointer shadow-xs"
                        >
                          {authBusy ? (
                            <Loader2 size={16} className="animate-spin text-yolk-500" />
                          ) : authMode === 'login' ? (
                            <LogIn size={16} className="text-yolk-500" />
                          ) : (
                            <UserPlus size={16} className="text-yolk-500" />
                          )}
                          <span>
                            {authBusy
                              ? 'Verificando...'
                              : authMode === 'login'
                              ? 'Ingresar y continuar pedido'
                              : 'Crear cuenta gratis'}
                          </span>
                        </button>
                      </form>
                    )}
                  </div>
                </div>
              )}

              <form id={`${baseId}-checkout-form`} onSubmit={handleSubmitOrder} className="space-y-5">
                {errorMsg && (
                  <div
                    role="alert"
                    className="rounded-2xl bg-red-50 border border-red-200 p-4 text-xs sm:text-sm text-red-800 flex items-start gap-2.5"
                  >
                    <AlertCircle size={16} className="shrink-0 mt-0.5" />
                    <span>{errorMsg}</span>
                  </div>
                )}

                {/* 1. Datos de contacto */}
                <section className="bg-white rounded-[24px] sm:rounded-[26px] border border-stone-200/90 shadow-2xs p-4 sm:p-6 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="font-serif text-lg sm:text-xl font-bold text-forest-900">
                      1. Datos del comprador
                    </h2>
                    {session && (
                      <span className="text-[11px] sm:text-xs font-semibold text-forest-800 bg-forest-50 border border-forest-100 px-2.5 py-1 rounded-full">
                        Guardado en tu perfil
                      </span>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 items-start">
                    <div className="space-y-1">
                      <label htmlFor={`${baseId}-name`} className="block text-xs font-bold text-forest-900">
                        Nombre completo *
                      </label>
                      <input
                        id={`${baseId}-name`}
                        type="text"
                        autoComplete="name"
                        enterKeyHint="next"
                        required
                        minLength={2}
                        aria-invalid={Boolean(touched.name && nameError)}
                        aria-describedby={`${baseId}-name-hint`}
                        placeholder="Ej: Carlos Mendoza Ríos"
                        value={clientName}
                        onBlur={() => setTouched((t) => ({ ...t, name: true }))}
                        onChange={(e) =>
                          setFormOverrides((p) => ({ ...p, clientName: e.target.value }))
                        }
                        className={`${inputClass} ${
                          touched.name && nameError ? 'border-red-400 bg-red-50/40' : ''
                        }`}
                      />
                      <p
                        id={`${baseId}-name-hint`}
                        className={`text-[11px] ${
                          touched.name && nameError ? 'text-red-700 font-semibold' : 'text-stone-500'
                        }`}
                      >
                        {touched.name && nameError
                          ? nameError
                          : 'Nombre de quien recibe o recoge el pedido.'}
                      </p>
                    </div>
                    <div className="space-y-1">
                      <label htmlFor={`${baseId}-phone`} className="block text-xs font-bold text-forest-900">
                        Celular / WhatsApp *
                      </label>
                      <input
                        id={`${baseId}-phone`}
                        type="tel"
                        inputMode="tel"
                        autoComplete="tel"
                        enterKeyHint="next"
                        required
                        minLength={9}
                        aria-invalid={Boolean(touched.phone && phoneError)}
                        aria-describedby={`${baseId}-phone-hint`}
                        placeholder="Ej: 942 815 304"
                        value={clientPhone}
                        onBlur={() => setTouched((t) => ({ ...t, phone: true }))}
                        onChange={(e) =>
                          setFormOverrides((p) => ({ ...p, clientPhone: e.target.value }))
                        }
                        className={`${inputClass} ${
                          touched.phone && phoneError ? 'border-red-400 bg-red-50/40' : ''
                        }`}
                      />
                      <p
                        id={`${baseId}-phone-hint`}
                        className={`text-[11px] ${
                          touched.phone && phoneError ? 'text-red-700 font-semibold' : 'text-stone-500'
                        }`}
                      >
                        {touched.phone && phoneError
                          ? phoneError
                          : '9 dígitos para avisarte el despacho por WhatsApp.'}
                      </p>
                    </div>
                  </div>
                </section>

                {/* 2. Entrega o envío */}
                <section className="bg-white rounded-[24px] sm:rounded-[26px] border border-stone-200/90 shadow-2xs p-4 sm:p-6 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="font-serif text-lg sm:text-xl font-bold text-forest-900">
                      2. Modalidad de entrega
                    </h2>
                    <button
                      type="button"
                      disabled={geoLoading}
                      onClick={() => void handleDetectLocation()}
                      className="inline-flex items-center gap-1.5 min-h-[34px] px-3 py-1 rounded-full bg-cream-100 hover:bg-forest-50 border border-stone-200 hover:border-forest-300 text-forest-900 text-xs font-bold cursor-pointer disabled:opacity-60 transition-colors"
                    >
                      {geoLoading ? (
                        <Loader2 size={13} className="animate-spin text-forest-800" />
                      ) : (
                        <LocateFixed size={13} className="text-forest-800" />
                      )}
                      <span>{geoLoading ? 'Ubicando...' : 'Usar mi ubicación'}</span>
                    </button>
                  </div>

                  {geoNotice && (
                    <div
                      role="status"
                      aria-live="polite"
                      className={`rounded-xl border px-3.5 py-2.5 text-xs leading-relaxed text-justify ${
                        geoNotice.tone === 'ok'
                          ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
                          : geoNotice.tone === 'error'
                          ? 'bg-amber-50 border-amber-200 text-amber-950'
                          : 'bg-forest-50 border-forest-200 text-forest-900'
                      }`}
                    >
                      {geoNotice.text}
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    {(['ESTABLECIMIENTO', 'ETSA', 'FRAMEL'] as DeliveryMethod[]).map((method) => {
                      const active = deliveryMethod === method;
                      const Icon = method === 'ESTABLECIMIENTO' ? Store : Truck;
                      return (
                        <button
                          key={method}
                          type="button"
                          aria-pressed={active}
                          onClick={() =>
                            setFormOverrides((p) => ({ ...p, deliveryMethod: method }))
                          }
                          className={`p-3.5 rounded-2xl border text-left space-y-1.5 transition-[transform,background-color,border-color,color] duration-150 active:scale-[0.98] cursor-pointer ${
                            active
                              ? 'bg-forest-900 text-white border-forest-900 shadow-xs'
                              : 'bg-cream-100 text-forest-900 border-stone-200 hover:border-forest-400'
                          }`}
                        >
                          <Icon size={18} className={active ? 'text-yolk-500' : 'text-forest-800'} />
                          <p className="text-xs font-bold leading-snug">
                            {DELIVERY_LABELS[method].label}
                          </p>
                          <p className={`text-[11px] ${active ? 'text-sage-200' : 'text-stone-500'}`}>
                            {DELIVERY_LABELS[method].zone}
                          </p>
                        </button>
                      );
                    })}
                  </div>

                  {deliveryMethod !== 'ESTABLECIMIENTO' && (
                    <div className="space-y-1 pt-1">
                      <label htmlFor={`${baseId}-addr`} className="block text-xs font-bold text-forest-900">
                        Ciudad y agencia de recojo *
                      </label>
                      <input
                        id={`${baseId}-addr`}
                        type="text"
                        autoComplete="street-address"
                        enterKeyHint="next"
                        required
                        aria-invalid={Boolean(touched.address && addressError)}
                        aria-describedby={`${baseId}-addr-hint`}
                        placeholder={
                          deliveryMethod === 'FRAMEL'
                            ? 'Ej: Lima — Agencia Framel / DNI de quien recoge'
                            : 'Ej: Chachapoyas o Bagua — Terminal ETSA'
                        }
                        value={clientAddress}
                        onBlur={() => setTouched((t) => ({ ...t, address: true }))}
                        onChange={(e) =>
                          setFormOverrides((p) => ({ ...p, clientAddress: e.target.value }))
                        }
                        className={`${inputClass} ${
                          touched.address && addressError ? 'border-red-400 bg-red-50/40' : ''
                        }`}
                      />
                      <p
                        id={`${baseId}-addr-hint`}
                        className={`text-[11px] ${
                          touched.address && addressError
                            ? 'text-red-700 font-semibold'
                            : 'text-stone-500'
                        }`}
                      >
                        {touched.address && addressError
                          ? addressError
                          : 'Indica ciudad y terminal para rotular tu encomienda.'}
                      </p>
                    </div>
                  )}
                </section>

                {/* 3. Cotización inteligente o Pago directo por Yape */}
                <section className="bg-white rounded-[24px] sm:rounded-[26px] border border-stone-200/90 shadow-soft p-4 sm:p-6 space-y-5">
                  {isQuoteMode ? (
                    <>
                      <div className="space-y-1">
                        <h2 className="font-serif text-lg sm:text-xl font-bold text-forest-900">
                          3. Solicitud de cotización (sin pago ahora)
                        </h2>
                        <p className="text-xs sm:text-sm text-stone-600 text-justify leading-relaxed">
                          No necesitas yapear ni subir comprobante en este momento. Así funciona tu solicitud:
                        </p>
                      </div>

                      <ol className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                        {[
                          {
                            n: '1',
                            title: 'Envías tu pedido',
                            desc: 'Recibimos tu lista y modalidad de entrega sin cobrarte aún.',
                          },
                          {
                            n: '2',
                            title: 'Confirmamos monto',
                            desc: 'Te indicamos el precio exacto según edad, color y stock real.',
                          },
                          {
                            n: '3',
                            title: 'Yapeas al aprobar',
                            desc: 'Cuando estés conforme, se activa Yape directo en tu pedido.',
                          },
                        ].map((step) => (
                          <li
                            key={step.n}
                            className="rounded-2xl bg-cream-100 border border-stone-200/90 p-3.5 space-y-1"
                          >
                            <div className="flex items-center gap-2">
                              <span className="w-6 h-6 rounded-full bg-forest-900 text-yolk-500 text-xs font-bold flex items-center justify-center shrink-0">
                                {step.n}
                              </span>
                              <p className="text-xs font-bold text-forest-900">{step.title}</p>
                            </div>
                            <p className="text-[11px] text-stone-600 leading-relaxed text-justify">
                              {step.desc}
                            </p>
                          </li>
                        ))}
                      </ol>

                      <div className="space-y-1.5 pt-1">
                        <label
                          htmlFor={`${baseId}-quote-note`}
                          className="block text-xs font-bold text-forest-900"
                        >
                          ¿Qué edad, color o fecha prefieres? (opcional)
                        </label>
                        <textarea
                          id={`${baseId}-quote-note`}
                          rows={2}
                          placeholder="Ej: Pollitos de 1 mes, línea Brahma Buff, o consultar fecha de envío por ETSA."
                          value={clientNote}
                          onChange={(e) => setClientNote(e.target.value)}
                          className={`${inputClass} min-h-[76px] resize-none leading-relaxed`}
                        />
                      </div>

                      <div className="pt-2 border-t border-stone-100 flex flex-wrap items-center justify-between gap-2 text-xs">
                        <span className="text-stone-500">
                          ¿Ya coordinaste el monto exacto con Granja Jara?
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            setForcePayNow(true);
                            setPaymentMethod('YAPE');
                          }}
                          className="font-bold text-forest-900 hover:underline cursor-pointer"
                        >
                          Subir pago por Yape ahora
                        </button>
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div className="space-y-0.5">
                          <h2 className="font-serif text-lg sm:text-xl font-bold text-forest-900">
                            3. Método de pago y comprobante
                          </h2>
                          <p className="text-xs sm:text-sm text-stone-500 text-justify leading-relaxed">
                            {hasBankTransfer
                              ? 'Realiza el pago por Yape o transferencia bancaria / interbancaria y adjunta la captura de tu recibo.'
                              : 'Realiza el pago por Yape al número oficial de Granja Jara y adjunta la captura de tu recibo.'}
                          </p>
                        </div>
                        {hasQuotedItems && forcePayNow && (
                          <button
                            type="button"
                            onClick={() => setForcePayNow(false)}
                            className="text-xs font-bold text-forest-800 hover:text-forest-900 bg-forest-50 border border-forest-200 px-3 py-1.5 rounded-xl cursor-pointer transition-colors"
                          >
                            Volver a cotizar sin pagar
                          </button>
                        )}
                      </div>

                      <div
                        className={`grid grid-cols-1 gap-2.5 ${
                          hasBankTransfer ? 'sm:grid-cols-3' : 'sm:grid-cols-2'
                        }`}
                      >
                        {(
                          [
                            {
                              id: 'YAPE',
                              label: 'Yape',
                              sub: 'Pago directo al número',
                              icon: Smartphone,
                            },
                            ...(hasBankTransfer
                              ? [
                                  {
                                    id: 'TRANSFERENCIA' as PaymentMethod,
                                    label: 'Transferencia / CCI',
                                    sub: 'Bancaria e interbancaria',
                                    icon: Landmark,
                                  },
                                ]
                              : []),
                            {
                              id: 'POR_DEFINIR',
                              label: 'Coordinar pago luego',
                              sub: 'Reservar y pagar al confirmar',
                              icon: FileText,
                            },
                          ] as Array<{
                            id: PaymentMethod;
                            label: string;
                            sub: string;
                            icon: React.ComponentType<{ size?: number; className?: string }>;
                          }>
                        ).map((opt) => {
                          const active = effectivePaymentMethod === opt.id;
                          const Icon = opt.icon;
                          return (
                            <button
                              key={opt.id}
                              type="button"
                              aria-pressed={active}
                              onClick={() => setPaymentMethod(opt.id)}
                              className={`p-3.5 rounded-2xl border text-left flex sm:flex-col items-center sm:items-start gap-3 sm:gap-1.5 transition-[transform,background-color,border-color,color] duration-150 active:scale-[0.98] cursor-pointer ${
                                active
                                  ? 'bg-yolk-500/20 border-yolk-500 text-forest-900 ring-1 ring-yolk-500'
                                  : 'bg-cream-100 border-stone-200 text-stone-700 hover:border-forest-300'
                              }`}
                            >
                              <span
                                className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                                  active ? 'bg-forest-900 text-yolk-500' : 'bg-white text-forest-800 border border-stone-200'
                                }`}
                              >
                                <Icon size={17} />
                              </span>
                              <div className="min-w-0">
                                <p className="text-xs font-bold text-forest-900 leading-tight">
                                  {opt.label}
                                </p>
                                <p className="text-[11px] text-stone-500">{opt.sub}</p>
                              </div>
                            </button>
                          );
                        })}
                      </div>

                      {effectivePaymentMethod === 'YAPE' && (
                        <div className="rounded-2xl bg-cream-100 border border-stone-200/90 p-4 sm:p-5 space-y-3.5">
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                            <div className="flex items-start gap-3 min-w-0">
                              <span className="w-10 h-10 sm:w-11 sm:h-11 rounded-2xl bg-[#742284]/10 text-[#742284] border border-[#742284]/20 flex items-center justify-center shrink-0">
                                <Smartphone size={19} />
                              </span>
                              <div className="min-w-0">
                                <p className="text-[11px] font-bold uppercase tracking-wider text-[#742284]">
                                  Yape oficial · Granja Jara
                                </p>
                                <p className="font-serif text-xl sm:text-2xl font-bold text-forest-900 tabular-nums mt-0.5 break-words">
                                  {settings.yape_number}
                                </p>
                                <p className="text-xs text-stone-600 mt-0.5">
                                  Titular: <strong className="text-forest-900">{settings.yape_holder}</strong>
                                </p>
                              </div>
                            </div>

                            <div className="shrink-0">
                              <CopyButton value={settings.yape_number} label="Copiar número Yape" />
                            </div>
                          </div>

                          <p className="text-[11px] text-stone-500 leading-relaxed text-justify pt-2.5 border-t border-stone-200/80">
                            {settings.payment_notes}
                          </p>
                        </div>
                      )}

                      {effectivePaymentMethod === 'TRANSFERENCIA' && hasBankTransfer && (
                        <div className="rounded-2xl bg-cream-100 border border-stone-200/90 p-4 sm:p-5 space-y-3.5">
                          <div className="pb-2.5 border-b border-stone-200/80">
                            <p className="text-[11px] font-bold uppercase tracking-wider text-yolk-700">
                              Transferencia bancaria e interbancaria
                            </p>
                            <p className="font-serif text-lg font-bold text-forest-900">
                              {settings.bank_name || 'Cuenta bancaria'} · {settings.bank_holder}
                            </p>
                          </div>

                          <div className="grid grid-cols-1 gap-3">
                            {settings.bank_account && (
                              <div className="bg-white rounded-xl border border-stone-200 p-3.5 flex flex-wrap items-center justify-between gap-3">
                                <div className="min-w-0">
                                  <p className="text-[11px] font-semibold text-stone-500">
                                    N.º de cuenta bancaria (mismo banco)
                                  </p>
                                  <p className="font-mono text-sm sm:text-base font-bold text-forest-900 break-all">
                                    {settings.bank_account}
                                  </p>
                                </div>
                                <CopyButton value={settings.bank_account} label="Copiar cuenta" />
                              </div>
                            )}

                            {settings.bank_cci && (
                              <div className="bg-white rounded-xl border border-stone-200 p-3.5 flex flex-wrap items-center justify-between gap-3">
                                <div className="min-w-0">
                                  <p className="text-[11px] font-semibold text-stone-500">
                                    Código de Cuenta Interbancario (CCI — desde otros bancos)
                                  </p>
                                  <p className="font-mono text-sm sm:text-base font-bold text-forest-900 break-all">
                                    {settings.bank_cci}
                                  </p>
                                </div>
                                <CopyButton value={settings.bank_cci} label="Copiar CCI" />
                              </div>
                            )}
                          </div>
                        </div>
                      )}

                      {effectivePaymentMethod === 'POR_DEFINIR' && (
                        <div className="space-y-3">
                          <div className="rounded-2xl bg-forest-50 border border-forest-100 p-4 text-xs sm:text-sm text-forest-900 leading-relaxed text-justify">
                            Recibiremos tu pedido para confirmar disponibilidad y fecha de entrega. Te avisaremos en tu cuenta cuando esté listo para{' '}
                            {hasBankTransfer ? 'yapear o transferir' : 'yapear'}.
                          </div>
                          <div className="space-y-1">
                            <label htmlFor={`${baseId}-note-defer`} className="block text-xs font-bold text-forest-900">
                              Nota para Granja Jara (opcional)
                            </label>
                            <input
                              id={`${baseId}-note-defer`}
                              type="text"
                              enterKeyHint="done"
                              placeholder="Ej: Fecha en la que prefieres recoger o recibir"
                              value={clientNote}
                              onChange={(e) => setClientNote(e.target.value)}
                              className={inputClass}
                            />
                          </div>
                        </div>
                      )}

                      {effectivePaymentMethod !== 'POR_DEFINIR' && (
                        <div className="space-y-4 pt-2 border-t border-stone-100">
                          <div className="space-y-2">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <label
                                htmlFor={`${baseId}-voucher`}
                                className="text-xs sm:text-sm font-bold text-forest-900"
                              >
                                Captura de la imagen del recibo
                              </label>
                              {voucherPreview && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    setVoucherFile(null);
                                    setVoucherPreview(null);
                                  }}
                                  className="inline-flex items-center gap-1 text-xs font-semibold text-stone-500 hover:text-red-600 cursor-pointer"
                                >
                                  <X size={13} />
                                  <span>Quitar imagen</span>
                                </button>
                              )}
                            </div>

                            <label
                              htmlFor={`${baseId}-voucher`}
                              className="flex flex-col items-center justify-center gap-2.5 p-4 sm:p-5 rounded-2xl border-2 border-dashed border-forest-300 bg-forest-50/40 hover:bg-forest-50 cursor-pointer transition-colors text-center"
                            >
                              {voucherPreview ? (
                                <div className="space-y-2.5 w-full">
                                  {/* eslint-disable-next-line @next/next/no-img-element */}
                                  <img
                                    src={voucherPreview}
                                    alt="Vista previa del comprobante de pago"
                                    className="max-h-56 mx-auto rounded-xl object-contain border border-stone-200 bg-white shadow-xs"
                                  />
                                  <p className="text-xs font-bold text-forest-900 inline-flex items-center justify-center gap-1.5 break-all">
                                    <CheckCircle2 size={15} className="text-[#189e4b] shrink-0" />
                                    <span>{voucherFile?.name} (toca para cambiar)</span>
                                  </p>
                                </div>
                              ) : (
                                <>
                                  <span className="w-11 h-11 rounded-2xl bg-white border border-forest-200 text-forest-900 flex items-center justify-center shadow-2xs">
                                    <Upload size={20} />
                                  </span>
                                  <div className="space-y-0.5">
                                    <p className="text-xs sm:text-sm font-bold text-forest-900">
                                      {hasBankTransfer
                                        ? 'Sube la captura de tu Yape o transferencia'
                                        : 'Sube la captura de tu Yape'}
                                    </p>
                                    <p className="text-[11px] sm:text-xs text-stone-500">
                                      Formatos JPG, PNG, WebP o HEIC (máx. 5 MB)
                                    </p>
                                  </div>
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

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                            <div className="space-y-1">
                              <label htmlFor={`${baseId}-op`} className="block text-xs font-bold text-forest-900">
                                N.º de operación (opcional)
                              </label>
                              <input
                                id={`${baseId}-op`}
                                type="text"
                                inputMode="numeric"
                                enterKeyHint="next"
                                placeholder="Ej: 849201"
                                value={operationNumber}
                                onChange={(e) => setOperationNumber(e.target.value)}
                                className={`${inputClass} font-mono`}
                              />
                            </div>
                            <div className="space-y-1">
                              <label htmlFor={`${baseId}-note`} className="block text-xs font-bold text-forest-900">
                                Nota para Granja Jara (opcional)
                              </label>
                              <input
                                id={`${baseId}-note`}
                                type="text"
                                enterKeyHint="done"
                                placeholder="Ej: Línea Brahma o fecha deseada"
                                value={clientNote}
                                onChange={(e) => setClientNote(e.target.value)}
                                className={inputClass}
                              />
                            </div>
                          </div>
                        </div>
                      )}
                    </>
                  )}
                </section>
              </form>
            </div>

            {/* =====================================================
                COLUMNA DERECHA: RESUMEN STICKY DEL PEDIDO
            ===================================================== */}
            <aside className="lg:col-span-5 lg:sticky lg:top-24 space-y-4 min-w-0">
              <div className="bg-white rounded-[24px] sm:rounded-[26px] border border-stone-200/90 shadow-soft p-4 sm:p-6 space-y-4 sm:space-y-5">
                <div className="flex items-center justify-between gap-2 pb-3 border-b border-stone-100">
                  <h2 className="font-serif text-lg sm:text-xl font-bold text-forest-900">
                    Resumen de tu pedido
                  </h2>
                  <span className="text-xs font-bold text-stone-500">
                    {items.reduce((s, i) => s + i.quantity, 0)} ítems
                  </span>
                </div>

                <ul className="divide-y divide-stone-100 max-h-[340px] overflow-y-auto pr-1">
                  {items.map((item) => {
                    const isOutOfStock = item.disponibilidad === 'AGOTADO';
                    return (
                      <li
                        key={item.key}
                        className={`py-3 flex items-start gap-2.5 sm:gap-3 ${
                          isOutOfStock ? 'bg-red-50/50 -mx-2 px-2 rounded-xl' : ''
                        }`}
                      >
                        <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-xl overflow-hidden bg-cream-100 border border-stone-200 shrink-0">
                          {item.image ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={item.image}
                              alt={item.name}
                              className={`w-full h-full object-cover ${isOutOfStock ? 'opacity-60 grayscale' : ''}`}
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-forest-900">
                              <ShoppingBag size={16} />
                            </div>
                          )}
                        </div>

                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <div className="flex items-center gap-1.5 flex-wrap">
                                <p className="font-serif text-sm font-bold text-forest-900 leading-snug truncate">
                                  {item.name}
                                </p>
                                {isOutOfStock && (
                                  <span className="px-2 py-0.5 rounded-full bg-red-100 text-red-800 border border-red-200 text-[10px] font-bold shrink-0">
                                    Agotado
                                  </span>
                                )}
                              </div>
                              {item.variantLabel && (
                                <p className="text-xs text-yolk-700 truncate">{item.variantLabel}</p>
                              )}
                              {isOutOfStock && (
                                <p className="text-[11px] font-semibold text-red-700 mt-0.5">
                                  Sin stock. Quítalo para confirmar tu pedido.
                                </p>
                              )}
                            </div>
                            <span className="font-mono text-xs sm:text-sm font-bold text-forest-900 tabular-nums shrink-0 pt-0.5">
                              {item.unitPrice !== null
                                ? formatPEN(item.unitPrice * item.quantity)
                                : 'A cotizar'}
                            </span>
                          </div>
                          <div className="flex items-center justify-between gap-2 mt-2">
                            <div className="inline-flex items-center gap-1 bg-cream-100 rounded-xl border border-stone-200 p-0.5">
                              <button
                                type="button"
                                aria-label={`Disminuir ${item.name}`}
                                onClick={() => updateQuantity(item.key, item.quantity - 1)}
                                className="w-8 h-8 rounded-lg bg-white hover:bg-forest-900 hover:text-white text-forest-900 flex items-center justify-center cursor-pointer active:scale-95 transition-[transform,background-color,color]"
                              >
                                <Minus size={13} />
                              </button>
                              <span className="w-6 text-center text-xs font-bold tabular-nums">
                                {item.quantity}
                              </span>
                              <button
                                type="button"
                                disabled={isOutOfStock}
                                aria-label={`Aumentar ${item.name}`}
                                onClick={() => updateQuantity(item.key, item.quantity + 1)}
                                className="w-8 h-8 rounded-lg bg-white hover:bg-forest-900 hover:text-white disabled:opacity-45 disabled:cursor-not-allowed text-forest-900 flex items-center justify-center cursor-pointer active:scale-95 transition-[transform,background-color,color]"
                              >
                                <Plus size={13} />
                              </button>
                            </div>
                            <button
                              type="button"
                              aria-label={`Quitar ${item.name}`}
                              onClick={() => removeItem(item.key)}
                              className={`h-8 rounded-lg flex items-center justify-center gap-1 cursor-pointer transition-colors ${
                                isOutOfStock
                                  ? 'px-2.5 bg-red-600 hover:bg-red-700 text-white text-xs font-bold'
                                  : 'w-8 text-stone-400 hover:text-red-600 hover:bg-red-50'
                              }`}
                            >
                              <Trash2 size={14} />
                              {isOutOfStock && <span>Quitar</span>}
                            </button>
                          </div>
                        </div>
                      </li>
                    );
                  })}
                </ul>

                <div className="space-y-2 pt-3 border-t border-stone-100 text-xs text-stone-600">
                  <div className="flex items-center justify-between gap-2">
                    <span>Entrega seleccionada</span>
                    <span className="font-bold text-forest-900 text-right">
                      {DELIVERY_LABELS[deliveryMethod].short}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span>Modalidad</span>
                    <span className="font-bold text-forest-900 text-right">
                      {isQuoteMode
                        ? 'Cotización sin pago aún'
                        : effectivePaymentMethod === 'YAPE'
                        ? 'Yape'
                        : effectivePaymentMethod === 'TRANSFERENCIA'
                        ? 'Transferencia / CCI'
                        : 'Coordinar pago luego'}
                    </span>
                  </div>
                  {hasQuotedItems && fixedSubtotal > 0 && (
                    <div className="flex items-center justify-between gap-2">
                      <span>Subtotal confirmado</span>
                      <span className="font-mono font-bold text-forest-900 tabular-nums">
                        {formatPEN(fixedSubtotal)}
                      </span>
                    </div>
                  )}
                  <div className="flex items-baseline justify-between gap-2 pt-2 border-t border-stone-100">
                    <span className="text-sm font-bold text-forest-900">
                      {isQuoteMode
                        ? `Total (${quotedItemsCount} por cotizar)`
                        : 'Total a pagar'}
                    </span>
                    <span className="font-serif text-xl sm:text-2xl font-bold text-forest-900 tabular-nums text-right">
                      {isQuoteMode ? 'A cotizar' : formatPEN(estimatedTotal)}
                    </span>
                  </div>
                </div>

                <div className="space-y-2.5">
                  {missingRequirements.length > 0 && (
                    <div
                      role="status"
                      aria-live="polite"
                      className="rounded-xl bg-amber-50 border border-amber-200/90 px-3.5 py-2.5 text-xs text-amber-950 space-y-0.5"
                    >
                      <p className="font-bold">Falta para continuar:</p>
                      <p className="text-amber-900 leading-relaxed">{missingRequirements.join(' · ')}</p>
                    </div>
                  )}

                  <button
                    type="submit"
                    form={`${baseId}-checkout-form`}
                    disabled={submitting || !canConfirmOrder}
                    className="btn-sheen w-full min-h-[50px] bg-yolk-500 hover:bg-yolk-600 disabled:opacity-55 disabled:cursor-not-allowed text-forest-900 rounded-2xl font-bold text-sm flex items-center justify-center gap-2 cursor-pointer shadow-vibrant"
                  >
                    {submitting ? (
                      <Loader2 size={18} className="animate-spin" />
                    ) : (
                      <CheckCircle2 size={18} />
                    )}
                    <span>
                      {submitting
                        ? isQuoteMode
                          ? 'Enviando solicitud...'
                          : 'Registrando pedido...'
                        : !session
                        ? 'Inicia sesión arriba para continuar'
                        : isQuoteMode
                        ? 'Enviar solicitud sin pagar'
                        : voucherPreview && effectivePaymentMethod !== 'POR_DEFINIR'
                        ? 'Confirmar pedido y enviar recibo'
                        : 'Confirmar pedido'}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      openWebChat(
                        `Hola, tengo una duda con mi pedido (${items
                          .map((i) => `${i.quantity} ${i.name}`)
                          .join(', ')}).`
                      )
                    }
                    className="w-full min-h-[42px] bg-cream-100 hover:bg-cream-200 border border-stone-200 text-forest-900 rounded-xl font-semibold text-xs flex items-center justify-center gap-2 cursor-pointer transition-colors"
                  >
                    <MessageSquare size={15} className="text-forest-800" />
                    <span>¿Tienes dudas? Escríbenos por el chat web</span>
                  </button>

                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full py-1 text-[11px] font-semibold text-stone-500 hover:text-[#189e4b] flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <MessageCircle size={13} />
                    <span>¿Compra grande o caso especial? Coordinar por WhatsApp</span>
                  </a>
                </div>

                <div className="rounded-2xl bg-forest-50/80 border border-forest-100 p-3.5 space-y-1.5 text-[11px] text-forest-900">
                  <p className="flex items-start gap-1.5 font-semibold leading-relaxed">
                    <ShieldCheck size={14} className="text-forest-800 shrink-0 mt-0.5" />
                    <span>
                      {isQuoteMode
                        ? 'No se realiza ningún cobro hasta que confirmemos el precio contigo.'
                        : 'Tu comprobante se guarda en almacenamiento privado verificado.'}
                    </span>
                  </p>
                  <p className="flex items-start gap-1.5 text-stone-600 leading-relaxed">
                    <Clock size={13} className="text-forest-800 shrink-0 mt-0.5" />
                    <span>Atención: {SITE_CONFIG.horario}</span>
                  </p>
                </div>
              </div>
            </aside>
          </div>
        )}
      </div>
    </div>
  );
}
