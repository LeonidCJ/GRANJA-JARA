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
} from 'lucide-react';
import CopyButton from '@/components/contacto/CopyButton';
import { useCart } from '@/lib/cart-context';
import {
  createGuestOrder,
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

  const [step, setStep] = useState<'cart' | 'checkout'>('cart');
  const [settings, setSettings] = useState<BusinessSettings>(DEFAULT_SETTINGS);
  const [clientName, setClientName] = useState('');
  const [clientPhone, setClientPhone] = useState('');
  const [clientAddress, setClientAddress] = useState('');
  const [deliveryMethod, setDeliveryMethod] = useState<DeliveryMethod>('ESTABLECIMIENTO');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('YAPE');
  const [operationNumber, setOperationNumber] = useState('');
  const [clientNote, setClientNote] = useState('');
  const [voucherFile, setVoucherFile] = useState<File | null>(null);
  const [voucherPreview, setVoucherPreview] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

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

  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (items.length === 0) return;

    setErrorMsg(null);
    setSubmitting(true);
    try {
      const result = await createGuestOrder({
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

      clearCart();
      setStep('cart');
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
    <div className="fixed inset-0 z-[80] flex justify-end" role="dialog" aria-modal="true" aria-label="Carrito de compras">
      {/* Backdrop */}
      <div
        aria-hidden="true"
        onClick={closeCart}
        className="fixed inset-0 bg-black/50 backdrop-blur-[2px]"
      />

      {/* Panel lateral */}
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
                {step === 'cart' ? 'Tu carrito' : 'Finalizar pedido'}
              </h2>
              <p className="text-xs text-sage-200">
                {step === 'cart'
                  ? `${totalItems} ${totalItems === 1 ? 'producto' : 'productos'}`
                  : 'Sin registro ni contraseña'}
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

              {/* Pedidos recientes guardados en este dispositivo */}
              {recentOrders.length > 0 && (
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
                          <span>Ver estado y chat</span>
                          <ArrowRight size={12} />
                        </span>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </>
          ) : (
            /* PASO 2: CHECKOUT + COMPROBANTE YAPE / TRANSFERENCIA */
            <form id={`${baseId}-checkout`} onSubmit={handleSubmitOrder} className="space-y-4">
              {errorMsg && (
                <div className="rounded-xl bg-red-50 border border-red-200 p-3 text-xs text-red-800 flex items-start gap-2">
                  <AlertCircle size={15} className="shrink-0 mt-0.5" />
                  <span>{errorMsg}</span>
                </div>
              )}

              <div className="bg-white rounded-2xl border border-stone-200/90 p-4 space-y-3">
                <p className="text-xs font-bold uppercase tracking-wider text-yolk-700">
                  1. Tus datos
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
                    onChange={(e) => setClientName(e.target.value)}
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
                    onChange={(e) => setClientPhone(e.target.value)}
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
                        onClick={() => setDeliveryMethod(method)}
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
                      onChange={(e) => setClientAddress(e.target.value)}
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
                    Enviaremos tu pedido al dueño para que confirme el monto total. Apenas te responda, podrás subir tu captura de Yape o transferencia desde el enlace de tu pedido.
                  </div>
                ) : (
                  <div className="space-y-3">
                    {/* Datos reales editables desde /admin */}
                    <div className="rounded-xl bg-cream-100 border border-stone-200 p-3.5 space-y-2 text-xs">
                      {paymentMethod === 'YAPE' ? (
                        <>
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
                        </>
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
                              Si no ves el número de cuenta aquí, puedes enviar el pedido y el dueño te lo compartirá en el chat del pedido.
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

                    {/* Subir captura del recibo */}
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
                  <span>Continuar al pedido</span>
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
            ) : (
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
            )}
          </div>
        )}
      </div>
    </div>
  );
}
