'use client';

import { useEffect, useId, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  ArrowLeft,
  ShoppingBag,
  Minus,
  Plus,
  Trash2,
  Store,
  Truck,
  QrCode,
  Landmark,
  FileText,
  Upload,
  CheckCircle2,
  AlertCircle,
  Lock,
  Mail,
  User,
  Phone,
  LogIn,
  UserPlus,
  MessageCircle,
  Clock,
  ShieldCheck,
  Eye,
  X,
} from 'lucide-react';
import CopyButton from '@/components/contacto/CopyButton';
import BrandLogo from '@/components/ui/BrandLogo';
import { useCart } from '@/lib/cart-context';
import { useCustomerAuth } from '@/lib/customer-auth-context';
import {
  DEMO_BUSINESS_SETTINGS,
  DEMO_CART_ITEMS,
  DEMO_CUSTOMER_PROFILE,
  DEMO_VOUCHER_MAP,
} from '@/lib/demo-data';
import {
  customerCreateOrder,
  fetchBusinessSettings,
  isSupabaseConfigured,
} from '@/lib/supabase';
import {
  DELIVERY_LABELS,
  formatPEN,
  type BusinessSettings,
  type CartItem,
  type DeliveryMethod,
  type PaymentMethod,
} from '@/lib/types';
import { getWhatsAppUrl, SITE_CONFIG } from '@/data/site';

const DEFAULT_SETTINGS: BusinessSettings = {
  id: 1,
  yape_number: '+51 928 311 309',
  yape_holder: 'Janine Jara · Granja Jara',
  bank_name: 'BCP',
  bank_account: '',
  bank_cci: '',
  bank_holder: 'Granja Jara',
  payment_notes:
    'Después de yapear o transferir, sube la captura de tu comprobante aquí para que validemos tu pedido.',
};

/**
 * Representación visual limpia de código QR Yape (referencial) con el emblema de Granja Jara.
 * Cuando se suba una imagen de QR oficial de Yape, puede reemplazarse directamente aquí.
 */
function YapeQrVisual({ phone }: { phone: string }) {
  const cells = [
    // Patrón estilizado simétrico (solo visual referencial)
    [1, 1, 1, 1, 1, 1, 1, 0, 1, 0, 1, 0, 1, 1, 1, 1, 1, 1, 1],
    [1, 0, 0, 0, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 0, 1],
    [1, 0, 1, 1, 1, 0, 1, 0, 1, 1, 1, 0, 1, 0, 1, 1, 1, 0, 1],
    [1, 0, 1, 1, 1, 0, 1, 0, 0, 1, 0, 0, 1, 0, 1, 1, 1, 0, 1],
    [1, 0, 1, 1, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 1, 1, 0, 1],
    [1, 0, 0, 0, 0, 0, 1, 0, 1, 1, 0, 0, 1, 0, 0, 0, 0, 0, 1],
    [1, 1, 1, 1, 1, 1, 1, 0, 1, 0, 1, 0, 1, 1, 1, 1, 1, 1, 1],
    [0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    [1, 0, 1, 1, 0, 1, 1, 0, 0, 0, 0, 0, 1, 1, 0, 1, 0, 1, 1],
    [0, 1, 1, 0, 1, 0, 0, 1, 0, 0, 0, 1, 0, 1, 1, 0, 1, 0, 0],
    [1, 1, 0, 1, 1, 0, 1, 0, 0, 0, 0, 0, 1, 0, 1, 1, 0, 1, 1],
    [0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 1, 1, 0, 1, 0, 1, 1, 0, 1],
    [1, 1, 1, 1, 1, 1, 1, 0, 1, 1, 0, 0, 1, 0, 1, 0, 1, 1, 0],
    [1, 0, 0, 0, 0, 0, 1, 0, 0, 1, 1, 0, 0, 1, 1, 1, 0, 0, 1],
    [1, 0, 1, 1, 1, 0, 1, 0, 1, 0, 1, 1, 1, 0, 0, 1, 1, 0, 1],
    [1, 0, 1, 1, 1, 0, 1, 0, 1, 1, 0, 1, 0, 1, 1, 0, 1, 1, 0],
    [1, 0, 1, 1, 1, 0, 1, 0, 0, 0, 1, 0, 1, 1, 0, 1, 0, 1, 1],
    [1, 0, 0, 0, 0, 0, 1, 0, 1, 1, 0, 1, 0, 0, 1, 0, 1, 0, 0],
    [1, 1, 1, 1, 1, 1, 1, 0, 1, 0, 1, 0, 1, 1, 0, 1, 1, 1, 1],
  ];

  return (
    <div className="bg-white rounded-2xl border border-[#742284]/20 p-3.5 shadow-xs flex flex-col items-center gap-2 shrink-0">
      <div className="relative w-36 h-36 rounded-xl bg-white p-2 border border-stone-200 flex items-center justify-center">
        <svg
          viewBox="0 0 19 19"
          className="w-full h-full"
          role="img"
          aria-label={`Código QR referencial Yape para ${phone}`}
        >
          {cells.map((row, r) =>
            row.map((val, c) =>
              val ? (
                <rect
                  key={`${r}-${c}`}
                  x={c}
                  y={r}
                  width="0.92"
                  height="0.92"
                  rx="0.18"
                  fill="#264d32"
                />
              ) : null
            )
          )}
        </svg>
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="w-9 h-9 rounded-lg bg-white p-1 shadow-xs border border-stone-200 flex items-center justify-center">
            <BrandLogo size={26} alt="" />
          </div>
        </div>
      </div>
      <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-[#742284]/10 text-[#742284]">
        QR Yape
      </span>
    </div>
  );
}

export default function CheckoutPageClient() {
  const baseId = useId();
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialDemoParam = searchParams.get('demo') === '1';

  const {
    items: realItems,
    updateQuantity,
    removeItem,
    clearCart,
  } = useCart();
  const { session, profile, signIn, signUp, refreshCustomerData } = useCustomerAuth();

  const [demoMode, setDemoMode] = useState(initialDemoParam);
  const [demoItems, setDemoItems] = useState<CartItem[]>(DEMO_CART_ITEMS);
  const [demoConfirmedCode, setDemoConfirmedCode] = useState<string | null>(null);

  const [realSettings, setRealSettings] = useState<BusinessSettings>(DEFAULT_SETTINGS);
  const [formOverrides, setFormOverrides] = useState<{
    clientName?: string;
    clientPhone?: string;
    clientAddress?: string;
    deliveryMethod?: DeliveryMethod;
  }>({});
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('YAPE');
  const [operationNumber, setOperationNumber] = useState(initialDemoParam ? '849201' : '');
  const [clientNote, setClientNote] = useState(
    initialDemoParam ? 'Por favor confirmar turno de salida por ETSA hacia Chachapoyas.' : ''
  );
  const [voucherFile, setVoucherFile] = useState<File | null>(null);
  const [voucherPreview, setVoucherPreview] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Acceso rápido para usuarios no logeados en modo real
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authName, setAuthName] = useState('');
  const [authPhone, setAuthPhone] = useState('');
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [authInfo, setAuthInfo] = useState<string | null>(null);

  useEffect(() => {
    if (!isSupabaseConfigured()) return;
    fetchBusinessSettings()
      .then((res) => {
        if (res) setRealSettings(res);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    return () => {
      if (voucherPreview && voucherPreview.startsWith('blob:')) {
        URL.revokeObjectURL(voucherPreview);
      }
    };
  }, [voucherPreview]);

  const activeItems = demoMode ? demoItems : realItems;
  const activeSettings = useMemo<BusinessSettings>(() => {
    if (demoMode) return DEMO_BUSINESS_SETTINGS;
    return {
      ...realSettings,
      yape_number: realSettings.yape_number || DEMO_BUSINESS_SETTINGS.yape_number,
      yape_holder: realSettings.yape_holder || DEMO_BUSINESS_SETTINGS.yape_holder,
      bank_name: realSettings.bank_name || DEMO_BUSINESS_SETTINGS.bank_name,
      bank_holder: realSettings.bank_holder || DEMO_BUSINESS_SETTINGS.bank_holder,
    };
  }, [demoMode, realSettings]);

  const hasQuotedItems = activeItems.some((item) => item.unitPrice === null);
  const estimatedTotal =
    activeItems.length > 0 && !hasQuotedItems
      ? activeItems.reduce((sum, item) => sum + (item.unitPrice ?? 0) * item.quantity, 0)
      : null;

  const clientName =
    formOverrides.clientName ??
    (demoMode ? DEMO_CUSTOMER_PROFILE.full_name : profile?.full_name ?? '');
  const clientPhone =
    formOverrides.clientPhone ??
    (demoMode ? DEMO_CUSTOMER_PROFILE.phone : profile?.phone ?? '');
  const clientAddress =
    formOverrides.clientAddress ??
    (demoMode ? DEMO_CUSTOMER_PROFILE.address : profile?.address ?? '');
  const deliveryMethod: DeliveryMethod =
    formOverrides.deliveryMethod ??
    (demoMode
      ? DEMO_CUSTOMER_PROFILE.preferred_delivery
      : profile?.preferred_delivery ?? 'ESTABLECIMIENTO');

  const effectiveVoucherPreview =
    voucherPreview ?? (demoMode ? DEMO_VOUCHER_MAP['demo/voucher-gj-1042.svg'] : null);

  const toggleDemoMode = () => {
    setDemoConfirmedCode(null);
    setErrorMsg(null);
    setDemoMode((prev) => {
      const next = !prev;
      if (next) {
        setDemoItems(DEMO_CART_ITEMS);
        if (!operationNumber) setOperationNumber('849201');
        if (!clientNote) {
          setClientNote('Por favor confirmar turno de salida por ETSA hacia Chachapoyas.');
        }
      } else {
        setOperationNumber('');
        setClientNote('');
      }
      return next;
    });
  };

  const handleQtyChange = (key: string, nextQty: number) => {
    if (demoMode) {
      if (nextQty <= 0) {
        setDemoItems((prev) => prev.filter((i) => i.key !== key));
      } else {
        setDemoItems((prev) =>
          prev.map((i) => (i.key === key ? { ...i, quantity: Math.min(300, nextQty) } : i))
        );
      }
      return;
    }
    updateQuantity(key, nextQty);
  };

  const handleRemove = (key: string) => {
    if (demoMode) {
      setDemoItems((prev) => prev.filter((i) => i.key !== key));
      return;
    }
    removeItem(key);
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
            '¡Cuenta creada! Confirma el enlace en tu correo (revisa Spam) y luego inicia sesión aquí para terminar tu pedido.'
          );
          setAuthMode('login');
        }
      }
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'No se pudo iniciar sesión.');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (activeItems.length === 0) return;

    if (demoMode) {
      setDemoConfirmedCode('GJ-1043');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    if (!session) {
      setErrorMsg('Inicia sesión o crea tu cuenta arriba para registrar tu pedido real.');
      window.scrollTo({ top: 0, behavior: 'smooth' });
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
        paymentMethod,
        clientNote,
        items: activeItems,
        voucherFile: paymentMethod === 'POR_DEFINIR' ? null : voucherFile,
        operationNumber,
      });

      await refreshCustomerData().catch(() => {});
      clearCart();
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

  const whatsappUrl = getWhatsAppUrl(
    [
      'Hola Granja Jara, quisiera coordinar este pedido:',
      ...activeItems.map(
        (i) =>
          `- ${i.quantity} ${i.unitLabel} de ${i.name}${i.variantLabel ? ` (${i.variantLabel})` : ''}`
      ),
      `Entrega: ${DELIVERY_LABELS[deliveryMethod].label}.`,
      `Pago: ${paymentMethod}.`,
    ].join('\n')
  );

  const inputClass =
    'w-full min-h-[44px] bg-cream-100 border border-stone-200 px-3.5 py-2.5 rounded-xl focus:border-forest-900 focus:bg-white outline-none text-sm text-stone-800';

  const bankAccountDisplay =
    activeSettings.bank_account || (demoMode ? DEMO_BUSINESS_SETTINGS.bank_account : '');
  const bankCciDisplay =
    activeSettings.bank_cci || (demoMode ? DEMO_BUSINESS_SETTINGS.bank_cci : '');

  return (
    <div className="min-h-screen bg-cream-100 pt-22 sm:pt-26 pb-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Cabecera superior + toggle de datos simulados */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-1.5">
            <Link
              href="/catalogo"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-forest-800 hover:text-forest-900"
            >
              <ArrowLeft size={14} />
              <span>Volver al catálogo</span>
            </Link>
            <h1 className="font-serif text-3xl sm:text-4xl font-bold text-forest-900 leading-tight">
              Checkout y Pago
            </h1>
            <p className="text-sm text-stone-600">
              Confirma tu entrega, realiza tu Yape o transferencia bancaria / CCI y sube la captura de tu comprobante.
            </p>
          </div>

          <button
            type="button"
            onClick={toggleDemoMode}
            className={`self-start md:self-auto inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold border transition-colors cursor-pointer shrink-0 ${
              demoMode
                ? 'bg-yolk-500 text-forest-900 border-yolk-500 shadow-xs'
                : 'bg-white hover:bg-forest-50 text-forest-900 border-stone-200'
            }`}
          >
            <Eye size={15} />
            <span>{demoMode ? 'Salir de datos simulados' : 'Ver con datos simulados'}</span>
          </button>
        </div>

        {/* Banner informativo cuando está en modo simulado */}
        {demoMode && (
          <div className="rounded-2xl bg-amber-50 border border-amber-200 px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm text-amber-950">
            <p className="font-medium">
              <strong>Vista con datos simulados:</strong> estás viendo un pedido, cuentas bancarias de muestra y comprobante de ejemplo para revisar el flujo completo.
            </p>
            <button
              type="button"
              onClick={toggleDemoMode}
              className="px-3 py-1 rounded-lg bg-white border border-amber-300 text-xs font-bold text-amber-950 hover:bg-amber-100 cursor-pointer"
            >
              Volver a datos reales
            </button>
          </div>
        )}

        {/* Confirmación simulada en modo demo */}
        {demoConfirmedCode && (
          <div className="rounded-3xl bg-forest-900 text-white p-6 shadow-soft flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <span className="w-10 h-10 rounded-xl bg-yolk-500 text-forest-900 flex items-center justify-center shrink-0">
                <CheckCircle2 size={22} />
              </span>
              <div>
                <p className="font-serif text-xl font-bold">
                  ¡Pedido simulado #{demoConfirmedCode} listo!
                </p>
                <p className="text-xs sm:text-sm text-sage-200 mt-0.5">
                  En modo real, tu pedido y tu comprobante se envían al panel del dueño y pasas directo a tu pantalla de seguimiento.
                </p>
              </div>
            </div>
            <Link
              href="/cuenta?demo=1"
              className="btn-sheen px-5 py-2.5 rounded-xl bg-yolk-500 text-forest-900 text-xs sm:text-sm font-bold text-center shrink-0"
            >
              Ver en Perfil de usuario
            </Link>
          </div>
        )}

        {activeItems.length === 0 ? (
          <div className="bg-white rounded-[28px] border border-stone-200/90 shadow-soft p-10 text-center space-y-4 max-w-xl mx-auto">
            <span className="w-14 h-14 mx-auto rounded-2xl bg-forest-50 text-forest-900 flex items-center justify-center">
              <ShoppingBag size={26} />
            </span>
            <h2 className="font-serif text-2xl font-bold text-forest-900">
              Tu carrito está vacío
            </h2>
            <p className="text-sm text-stone-600">
              Agrega huevos fértiles, pollos ornamentales o servicio de incubación desde el catálogo, o activa los datos simulados para explorar el checkout.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
              <Link
                href="/catalogo"
                className="btn-sheen px-5 py-3 rounded-xl bg-forest-900 text-white text-sm font-bold"
              >
                Ir al catálogo
              </Link>
              <button
                type="button"
                onClick={toggleDemoMode}
                className="px-5 py-3 rounded-xl bg-yolk-500 hover:bg-yolk-600 text-forest-900 text-sm font-bold cursor-pointer"
              >
                Cargar datos simulados
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* =====================================================
                COLUMNA IZQUIERDA: ACCESO + DATOS + ENTREGA + PAGOS
            ===================================================== */}
            <div className="lg:col-span-7 space-y-5 min-w-0">
              {/* Acceso rápido si no está autenticado (en modo real) */}
              {!session && !demoMode && (
                <div className="bg-white rounded-[26px] border border-stone-200/90 shadow-soft p-5 sm:p-6 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wider text-yolk-700">
                        Paso requerido para confirmar
                      </p>
                      <h2 className="font-serif text-xl font-bold text-forest-900">
                        Inicia sesión o crea tu cuenta
                      </h2>
                    </div>
                    <div className="inline-grid grid-cols-2 bg-cream-100 p-1 rounded-xl border border-stone-200 gap-1">
                      <button
                        type="button"
                        onClick={() => {
                          setAuthMode('login');
                          setAuthError(null);
                          setAuthInfo(null);
                        }}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                          authMode === 'login' ? 'bg-forest-900 text-white' : 'text-stone-600'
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
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                          authMode === 'register' ? 'bg-forest-900 text-white' : 'text-stone-600'
                        }`}
                      >
                        Crear cuenta
                      </button>
                    </div>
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

                  <form onSubmit={handleInlineAuth} className="grid grid-cols-1 sm:grid-cols-2 gap-3">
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
                          authMode === 'login' ? 'Contraseña *' : 'Contraseña (mín. 6) *'
                        }
                        className={`${inputClass} pl-10`}
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={authBusy}
                      className="sm:col-span-2 btn-sheen min-h-[44px] bg-forest-900 hover:bg-forest-800 disabled:opacity-60 text-white rounded-xl font-bold text-sm flex items-center justify-center gap-2 cursor-pointer"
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
                          ? 'Ingresar a mi cuenta'
                          : 'Crear cuenta gratis'}
                      </span>
                    </button>
                  </form>
                </div>
              )}

              <form id={`${baseId}-checkout-form`} onSubmit={handleSubmitOrder} className="space-y-5">
                {errorMsg && (
                  <div className="rounded-2xl bg-red-50 border border-red-200 p-4 text-xs sm:text-sm text-red-800 flex items-start gap-2.5">
                    <AlertCircle size={16} className="shrink-0 mt-0.5" />
                    <span>{errorMsg}</span>
                  </div>
                )}

                {/* 1. Datos de contacto */}
                <section className="bg-white rounded-[26px] border border-stone-200/90 shadow-2xs p-5 sm:p-6 space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="font-serif text-xl font-bold text-forest-900">
                      Datos del comprador
                    </h2>
                    {session && (
                      <span className="text-xs font-semibold text-forest-800 bg-forest-50 border border-forest-100 px-2.5 py-1 rounded-full">
                        Guardado en tu perfil
                      </span>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div className="space-y-1">
                      <label htmlFor={`${baseId}-name`} className="block text-xs font-bold text-forest-900">
                        Nombre completo *
                      </label>
                      <input
                        id={`${baseId}-name`}
                        type="text"
                        required
                        minLength={2}
                        placeholder="Ej: Carlos Mendoza Ríos"
                        value={clientName}
                        onChange={(e) =>
                          setFormOverrides((p) => ({ ...p, clientName: e.target.value }))
                        }
                        className={inputClass}
                      />
                    </div>
                    <div className="space-y-1">
                      <label htmlFor={`${baseId}-phone`} className="block text-xs font-bold text-forest-900">
                        Celular / WhatsApp *
                      </label>
                      <input
                        id={`${baseId}-phone`}
                        type="tel"
                        required
                        minLength={6}
                        placeholder="Ej: 942 815 304"
                        value={clientPhone}
                        onChange={(e) =>
                          setFormOverrides((p) => ({ ...p, clientPhone: e.target.value }))
                        }
                        className={inputClass}
                      />
                    </div>
                  </div>
                </section>

                {/* 2. Entrega o envío */}
                <section className="bg-white rounded-[26px] border border-stone-200/90 shadow-2xs p-5 sm:p-6 space-y-4">
                  <h2 className="font-serif text-xl font-bold text-forest-900">
                    Modalidad de entrega
                  </h2>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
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
                          className={`p-3.5 rounded-2xl border text-left space-y-1.5 transition-colors cursor-pointer ${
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
                        required
                        placeholder={
                          deliveryMethod === 'FRAMEL'
                            ? 'Ej: Lima — Agencia Framel / DNI de quien recoge'
                            : 'Ej: Chachapoyas o Bagua — Terminal ETSA'
                        }
                        value={clientAddress}
                        onChange={(e) =>
                          setFormOverrides((p) => ({ ...p, clientAddress: e.target.value }))
                        }
                        className={inputClass}
                      />
                    </div>
                  )}
                </section>

                {/* 3. Métodos de pago (Yape QR/número + Transferencia bancaria/interbancaria CCI) + Comprobante */}
                <section className="bg-white rounded-[26px] border border-stone-200/90 shadow-soft p-5 sm:p-6 space-y-5">
                  <div>
                    <h2 className="font-serif text-xl font-bold text-forest-900">
                      Método de pago y comprobante
                    </h2>
                    <p className="text-xs sm:text-sm text-stone-500 mt-0.5">
                      Realiza el pago por Yape o transferencia y adjunta la captura de tu recibo.
                    </p>
                  </div>

                  {/* Selector de método de pago */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    {(
                      [
                        {
                          id: 'YAPE',
                          label: 'Yape (QR o número)',
                          sub: 'Validación rápida',
                          icon: QrCode,
                        },
                        {
                          id: 'TRANSFERENCIA',
                          label: 'Transferencia / CCI',
                          sub: 'Bancaria e interbancaria',
                          icon: Landmark,
                        },
                        {
                          id: 'POR_DEFINIR',
                          label: 'Cotizar primero',
                          sub: 'Confirmar monto antes',
                          icon: FileText,
                        },
                      ] as Array<{
                        id: PaymentMethod;
                        label: string;
                        sub: string;
                        icon: React.ComponentType<{ size?: number; className?: string }>;
                      }>
                    ).map((opt) => {
                      const active = paymentMethod === opt.id;
                      const Icon = opt.icon;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setPaymentMethod(opt.id)}
                          className={`p-3.5 rounded-2xl border text-left flex sm:flex-col items-center sm:items-start gap-3 sm:gap-1.5 transition-colors cursor-pointer ${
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
                          <div>
                            <p className="text-xs font-bold text-forest-900 leading-tight">
                              {opt.label}
                            </p>
                            <p className="text-[11px] text-stone-500">{opt.sub}</p>
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  {/* Panel detallado del método elegido */}
                  {paymentMethod === 'YAPE' && (
                    <div className="rounded-2xl bg-cream-100 border border-stone-200/90 p-4 sm:p-5 flex flex-col sm:flex-row items-center gap-5">
                      <YapeQrVisual phone={activeSettings.yape_number} />

                      <div className="flex-1 w-full space-y-3 text-center sm:text-left">
                        <div>
                          <p className="text-[11px] font-bold uppercase tracking-wider text-[#742284]">
                            Paga con Yape
                          </p>
                          <p className="font-serif text-2xl font-bold text-forest-900 tabular-nums mt-0.5">
                            {activeSettings.yape_number}
                          </p>
                          <p className="text-xs text-stone-600 mt-0.5">
                            Titular: <strong className="text-forest-900">{activeSettings.yape_holder}</strong>
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                          <CopyButton value={activeSettings.yape_number} label="Copiar número Yape" />
                        </div>

                        <p className="text-[11px] text-stone-500 leading-relaxed">
                          Escanea el QR referencial o yapea directo al número oficial. Luego sube la captura abajo.
                        </p>
                      </div>
                    </div>
                  )}

                  {paymentMethod === 'TRANSFERENCIA' && (
                    <div className="rounded-2xl bg-cream-100 border border-stone-200/90 p-4 sm:p-5 space-y-3.5">
                      <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-stone-200/80">
                        <div>
                          <p className="text-[11px] font-bold uppercase tracking-wider text-yolk-700">
                            Transferencia bancaria e interbancaria
                          </p>
                          <p className="font-serif text-lg font-bold text-forest-900">
                            {activeSettings.bank_name || 'BCP'} · {activeSettings.bank_holder}
                          </p>
                        </div>
                        {demoMode && (
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-900">
                            Cuentas de muestra
                          </span>
                        )}
                      </div>

                      <div className="grid grid-cols-1 gap-3">
                        <div className="bg-white rounded-xl border border-stone-200 p-3.5 flex flex-wrap items-center justify-between gap-3">
                          <div className="min-w-0">
                            <p className="text-[11px] font-semibold text-stone-500">
                              N.º de cuenta bancaria (mismo banco)
                            </p>
                            <p className="font-mono text-sm sm:text-base font-bold text-forest-900 break-all">
                              {bankAccountDisplay || 'Configura el N.º de cuenta en /admin → Catálogo → Pagos'}
                            </p>
                          </div>
                          {bankAccountDisplay && (
                            <CopyButton value={bankAccountDisplay} label="Copiar cuenta" />
                          )}
                        </div>

                        <div className="bg-white rounded-xl border border-stone-200 p-3.5 flex flex-wrap items-center justify-between gap-3">
                          <div className="min-w-0">
                            <p className="text-[11px] font-semibold text-stone-500">
                              Código de Cuenta Interbancario (CCI — desde otros bancos)
                            </p>
                            <p className="font-mono text-sm sm:text-base font-bold text-forest-900 break-all">
                              {bankCciDisplay || 'Configura el CCI en /admin → Catálogo → Pagos'}
                            </p>
                          </div>
                          {bankCciDisplay && (
                            <CopyButton value={bankCciDisplay} label="Copiar CCI" />
                          )}
                        </div>
                      </div>
                    </div>
                  )}

                  {paymentMethod === 'POR_DEFINIR' && (
                    <div className="rounded-2xl bg-forest-50 border border-forest-100 p-4 text-xs sm:text-sm text-forest-900 leading-relaxed">
                      Recibiremos tu pedido para confirmar disponibilidad y el monto total exacto. Te notificaremos en tu perfil apenas esté listo para yapear o transferir.
                    </div>
                  )}

                  {/* Carga de captura del recibo */}
                  {paymentMethod !== 'POR_DEFINIR' && (
                    <div className="space-y-4 pt-2 border-t border-stone-100">
                      <div className="space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <label
                            htmlFor={`${baseId}-voucher`}
                            className="text-xs sm:text-sm font-bold text-forest-900"
                          >
                            Captura de la imagen del recibo
                          </label>
                          {effectiveVoucherPreview && (
                            <button
                              type="button"
                              onClick={() => {
                                setVoucherFile(null);
                                setVoucherPreview('');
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
                          className="flex flex-col items-center justify-center gap-2.5 p-5 rounded-2xl border-2 border-dashed border-forest-300 bg-forest-50/40 hover:bg-forest-50 cursor-pointer transition-colors text-center"
                        >
                          {effectiveVoucherPreview ? (
                            <div className="space-y-2.5 w-full">
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img
                                src={effectiveVoucherPreview}
                                alt="Vista previa del comprobante de pago"
                                className="max-h-56 mx-auto rounded-xl object-contain border border-stone-200 bg-white shadow-xs"
                              />
                              <p className="text-xs font-bold text-forest-900 inline-flex items-center justify-center gap-1.5">
                                <CheckCircle2 size={15} className="text-[#189e4b]" />
                                <span>
                                  {voucherFile?.name || 'comprobante-yape-ejemplo.svg (toca para cambiar)'}
                                </span>
                              </p>
                            </div>
                          ) : (
                            <>
                              <span className="w-11 h-11 rounded-2xl bg-white border border-forest-200 text-forest-900 flex items-center justify-center shadow-2xs">
                                <Upload size={20} />
                              </span>
                              <div className="space-y-0.5">
                                <p className="text-sm font-bold text-forest-900">
                                  Sube la captura de tu Yape o transferencia
                                </p>
                                <p className="text-xs text-stone-500">
                                  Formatos JPG, PNG o WebP (máx. 5 MB)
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
                            placeholder="Ej: Línea Brahma o fecha deseada"
                            value={clientNote}
                            onChange={(e) => setClientNote(e.target.value)}
                            className={inputClass}
                          />
                        </div>
                      </div>
                    </div>
                  )}
                </section>
              </form>
            </div>

            {/* =====================================================
                COLUMNA DERECHA: RESUMEN STICKY DEL PEDIDO
            ===================================================== */}
            <aside className="lg:col-span-5 lg:sticky lg:top-24 space-y-4 min-w-0">
              <div className="bg-white rounded-[26px] border border-stone-200/90 shadow-soft p-5 sm:p-6 space-y-5">
                <div className="flex items-center justify-between gap-2 pb-3 border-b border-stone-100">
                  <h2 className="font-serif text-xl font-bold text-forest-900">
                    Resumen de tu pedido
                  </h2>
                  <span className="text-xs font-bold text-stone-500">
                    {activeItems.reduce((s, i) => s + i.quantity, 0)} ítems
                  </span>
                </div>

                <ul className="divide-y divide-stone-100 max-h-[340px] overflow-y-auto pr-1">
                  {activeItems.map((item) => (
                    <li key={item.key} className="py-3 flex items-center gap-3">
                      <div className="w-14 h-14 rounded-xl overflow-hidden bg-cream-100 border border-stone-200 shrink-0">
                        {item.image ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={item.image}
                            alt={item.name}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-forest-900">
                            <ShoppingBag size={16} />
                          </div>
                        )}
                      </div>

                      <div className="flex-1 min-w-0">
                        <p className="font-serif text-sm font-bold text-forest-900 truncate">
                          {item.name}
                        </p>
                        {item.variantLabel && (
                          <p className="text-xs text-yolk-700 truncate">{item.variantLabel}</p>
                        )}
                        <div className="flex items-center gap-2 mt-1.5">
                          <div className="inline-flex items-center gap-1 bg-cream-100 rounded-lg border border-stone-200 p-0.5">
                            <button
                              type="button"
                              aria-label={`Disminuir ${item.name}`}
                              onClick={() => handleQtyChange(item.key, item.quantity - 1)}
                              className="w-6 h-6 rounded-md bg-white hover:bg-forest-900 hover:text-white text-forest-900 flex items-center justify-center cursor-pointer"
                            >
                              <Minus size={11} />
                            </button>
                            <span className="w-6 text-center text-xs font-bold tabular-nums">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              aria-label={`Aumentar ${item.name}`}
                              onClick={() => handleQtyChange(item.key, item.quantity + 1)}
                              className="w-6 h-6 rounded-md bg-white hover:bg-forest-900 hover:text-white text-forest-900 flex items-center justify-center cursor-pointer"
                            >
                              <Plus size={11} />
                            </button>
                          </div>
                          <button
                            type="button"
                            aria-label={`Quitar ${item.name}`}
                            onClick={() => handleRemove(item.key)}
                            className="p-1 rounded-lg text-stone-400 hover:text-red-600 cursor-pointer"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </div>

                      <span className="font-mono text-sm font-bold text-forest-900 tabular-nums shrink-0">
                        {item.unitPrice !== null
                          ? formatPEN(item.unitPrice * item.quantity)
                          : 'A cotizar'}
                      </span>
                    </li>
                  ))}
                </ul>

                <div className="space-y-2 pt-3 border-t border-stone-100 text-xs text-stone-600">
                  <div className="flex items-center justify-between">
                    <span>Entrega seleccionada</span>
                    <span className="font-bold text-forest-900">
                      {DELIVERY_LABELS[deliveryMethod].short}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Método de pago</span>
                    <span className="font-bold text-forest-900">
                      {paymentMethod === 'YAPE'
                        ? 'Yape'
                        : paymentMethod === 'TRANSFERENCIA'
                        ? 'Transferencia / CCI'
                        : 'Cotizar primero'}
                    </span>
                  </div>
                  <div className="flex items-center justify-between pt-2 border-t border-stone-100 text-base">
                    <span className="font-bold text-forest-900">Total estimado</span>
                    <span className="font-serif text-2xl font-bold text-forest-900 tabular-nums">
                      {formatPEN(estimatedTotal)}
                    </span>
                  </div>
                </div>

                <div className="space-y-2.5">
                  <button
                    type="submit"
                    form={`${baseId}-checkout-form`}
                    disabled={submitting || (!demoMode && !session)}
                    className="btn-sheen w-full min-h-[50px] bg-yolk-500 hover:bg-yolk-600 disabled:opacity-55 text-forest-900 rounded-2xl font-bold text-sm flex items-center justify-center gap-2 cursor-pointer shadow-vibrant"
                  >
                    <CheckCircle2 size={18} />
                    <span>
                      {submitting
                        ? 'Registrando pedido...'
                        : demoMode
                        ? 'Simular confirmación de pedido'
                        : !session
                        ? 'Inicia sesión arriba para confirmar'
                        : effectiveVoucherPreview && paymentMethod !== 'POR_DEFINIR'
                        ? 'Confirmar pedido y enviar recibo'
                        : 'Confirmar pedido'}
                    </span>
                  </button>

                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full min-h-[42px] bg-cream-100 hover:bg-cream-200 border border-stone-200 text-forest-900 rounded-xl font-semibold text-xs flex items-center justify-center gap-2 transition-colors"
                  >
                    <MessageCircle size={15} className="text-[#189e4b]" />
                    <span>¿Dudas? Coordinar por WhatsApp</span>
                  </a>
                </div>

                <div className="rounded-2xl bg-forest-50/80 border border-forest-100 p-3.5 space-y-1.5 text-[11px] text-forest-900">
                  <p className="flex items-center gap-1.5 font-semibold">
                    <ShieldCheck size={14} className="text-forest-800 shrink-0" />
                    <span>Tu comprobante se guarda en almacenamiento privado verificado.</span>
                  </p>
                  <p className="flex items-center gap-1.5 text-stone-600">
                    <Clock size={13} className="text-forest-800 shrink-0" />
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
