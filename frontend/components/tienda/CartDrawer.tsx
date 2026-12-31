'use client';

import { useEffect, useRef } from 'react';
import Link from 'next/link';
import {
  X,
  ShoppingBag,
  Minus,
  Plus,
  Trash2,
  MessageCircle,
  MessageSquare,
  PackageSearch,
  ArrowRight,
  ShieldCheck,
  AlertCircle,
} from 'lucide-react';
import { openWebChat } from '@/components/layout/ChatFloatWidget';
import { useCart, type CatalogSyncEntry } from '@/lib/cart-context';
import { useCustomerAuth } from '@/lib/customer-auth-context';
import { fetchProducts, isSupabaseConfigured } from '@/lib/supabase';
import { formatPEN } from '@/lib/types';
import { getWhatsAppUrl } from '@/data/site';

export default function CartDrawer() {
  const {
    items,
    totalItems,
    estimatedTotal,
    hasQuotedItems,
    hasUnavailableItems,
    isOpen,
    closeCart,
    updateQuantity,
    removeItem,
    syncCatalog,
  } = useCart();

  const hasItems = items.length > 0;

  useEffect(() => {
    if (!isOpen || !hasItems || !isSupabaseConfigured()) return;
    let active = true;
    fetchProducts()
      .then((rows) => {
        if (!active || rows.length === 0) return;
        const catalogMap: Record<string, CatalogSyncEntry> = {};
        for (const r of rows) {
          catalogMap[r.id] = {
            unitPrice: r.precio_referencial !== null ? Number(r.precio_referencial) : null,
            disponibilidad: r.disponibilidad,
          };
        }
        syncCatalog(catalogMap);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [isOpen, hasItems, syncCatalog]);

  const fixedSubtotal = items.reduce(
    (sum, item) => sum + (item.unitPrice !== null ? item.unitPrice * item.quantity : 0),
    0
  );
  const quotedCount = items.filter((item) => item.unitPrice === null).length;

  const { session } = useCustomerAuth();
  const drawerRef = useRef<HTMLDivElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    const prevFocused = document.activeElement as HTMLElement | null;
    document.body.style.overflow = 'hidden';
    closeBtnRef.current?.focus();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        closeCart();
        return;
      }
      if (e.key === 'Tab' && drawerRef.current) {
        const focusables = Array.from(
          drawerRef.current.querySelectorAll<HTMLElement>(
            'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
          )
        );
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
      prevFocused?.focus();
    };
  }, [isOpen, closeCart]);

  if (!isOpen) return null;

  const whatsappFallbackUrl = getWhatsAppUrl(
    [
      'Hola Granja Jara, quisiera consultar por este pedido:',
      ...items.map(
        (i) =>
          `- ${i.quantity} ${i.unitLabel} de ${i.name}${i.variantLabel ? ` (${i.variantLabel})` : ''}`
      ),
    ].join('\n')
  );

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
        className="fixed inset-0 bg-black/50 backdrop-blur-[2px] animate-backdrop-in"
      />

      <div
        ref={drawerRef}
        className="relative z-10 w-full max-w-md bg-white h-full shadow-2xl flex flex-col animate-drawer-right"
      >
        {/* Cabecera verde bosque */}
        <div className="bg-forest-900 text-white px-5 py-4 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2.5">
            <span className="w-9 h-9 rounded-lg bg-yolk-500 text-forest-900 flex items-center justify-center">
              <ShoppingBag size={18} strokeWidth={2.2} />
            </span>
            <div>
              <h2 className="font-serif text-lg font-bold leading-tight">Tu carrito</h2>
              <p className="text-xs text-sage-200">
                {totalItems} {totalItems === 1 ? 'producto' : 'productos'}
              </p>
            </div>
          </div>

          <button
            ref={closeBtnRef}
            type="button"
            onClick={closeCart}
            aria-label="Cerrar carrito"
            className="w-10 h-10 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        {/* Contenido scrollable */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4 bg-cream-100/60">
          {items.length === 0 ? (
            <div className="bg-white rounded-2xl border border-stone-200/90 p-8 text-center space-y-3">
              <span className="w-12 h-12 mx-auto rounded-2xl bg-forest-50 text-forest-900 flex items-center justify-center">
                <ShoppingBag size={22} />
              </span>
              <p className="font-serif text-lg font-bold text-forest-900">
                Tu carrito está vacío
              </p>
              <p className="text-sm text-stone-600">
                Agrega huevos, pollos ornamentales o el servicio de incubación desde el catálogo.
              </p>
              <div className="pt-2">
                <Link
                  href="/catalogo"
                  onClick={closeCart}
                  className="btn-sheen inline-flex items-center justify-center bg-forest-900 text-white px-5 py-2.5 rounded-xl text-sm font-semibold"
                >
                  Explorar catálogo
                </Link>
              </div>
            </div>
          ) : (
            <>
              <ul className="space-y-3">
                {items.map((item) => {
                  const isOutOfStock = item.disponibilidad === 'AGOTADO';
                  return (
                    <li
                      key={item.key}
                      className={`rounded-2xl border p-3.5 flex gap-3 items-center shadow-2xs ${
                        isOutOfStock
                          ? 'bg-red-50/40 border-red-200'
                          : 'bg-white border-stone-200/90'
                      }`}
                    >
                      <div className="w-16 h-16 rounded-xl overflow-hidden bg-cream-100 shrink-0 border border-stone-200/80 relative">
                        {item.image ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={item.image}
                            alt={item.name}
                            className={`w-full h-full object-cover ${isOutOfStock ? 'opacity-60 grayscale' : ''}`}
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-forest-900">
                            <ShoppingBag size={18} />
                          </div>
                        )}
                      </div>

                      <div className="flex-1 min-w-0 space-y-1">
                        <div className="flex items-start justify-between gap-2">
                          <p className="font-serif text-sm font-bold text-forest-900 leading-tight truncate">
                            {item.name}
                          </p>
                          {isOutOfStock && (
                            <span className="px-2 py-0.5 rounded-full bg-red-100 text-red-800 border border-red-200 text-[10px] font-bold shrink-0">
                              Agotado
                            </span>
                          )}
                        </div>
                        {item.variantLabel && (
                          <p className="text-xs text-yolk-700 font-medium truncate">
                            {item.variantLabel}
                          </p>
                        )}
                        {isOutOfStock ? (
                          <p className="text-[11px] font-semibold text-red-700">
                            Sin stock disponible. Quítalo para continuar.
                          </p>
                        ) : (
                          <p className="text-xs text-stone-600 font-semibold">
                            {item.unitPrice !== null
                              ? `${formatPEN(item.unitPrice)} / ${item.unitLabel}`
                              : 'Monto a confirmar'}
                          </p>
                        )}

                        <div className="flex items-center justify-between pt-1">
                          <div className="inline-flex items-center gap-1 bg-cream-100 rounded-xl border border-stone-200 p-0.5">
                            <button
                              type="button"
                              aria-label={`Disminuir cantidad de ${item.name}`}
                              onClick={() => updateQuantity(item.key, item.quantity - 1)}
                              className="w-9 h-9 rounded-lg bg-white hover:bg-forest-900 hover:text-white text-forest-900 flex items-center justify-center transition-[transform,background-color,color] active:scale-95 cursor-pointer"
                            >
                              <Minus size={14} />
                            </button>
                            <span className="w-7 text-center text-xs font-bold text-forest-900 tabular-nums">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              disabled={isOutOfStock}
                              aria-label={`Aumentar cantidad de ${item.name}`}
                              onClick={() => updateQuantity(item.key, item.quantity + 1)}
                              className="w-9 h-9 rounded-lg bg-white hover:bg-forest-900 hover:text-white disabled:opacity-45 disabled:cursor-not-allowed text-forest-900 flex items-center justify-center transition-[transform,background-color,color] active:scale-95 cursor-pointer"
                            >
                              <Plus size={14} />
                            </button>
                          </div>

                          <button
                            type="button"
                            aria-label={`Quitar ${item.name}`}
                            onClick={() => removeItem(item.key)}
                            className={`h-9 rounded-lg flex items-center justify-center gap-1 transition-colors cursor-pointer ${
                              isOutOfStock
                                ? 'px-2.5 bg-red-600 hover:bg-red-700 text-white text-xs font-bold'
                                : 'w-9 text-stone-400 hover:text-red-600 hover:bg-red-50'
                            }`}
                          >
                            <Trash2 size={15} />
                            {isOutOfStock && <span>Quitar</span>}
                          </button>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>

              <div className="rounded-2xl bg-forest-50 border border-forest-100 p-3.5 flex items-start gap-2.5 text-xs text-forest-900">
                <ShieldCheck size={16} className="text-forest-800 shrink-0 mt-0.5" />
                <p className="leading-relaxed text-justify">
                  {hasQuotedItems ? (
                    <>
                      Tu pedido incluye productos <strong>por cotizar</strong> según edad y color. En el siguiente paso enviarás tu solicitud <strong>sin pagar aún</strong>; te confirmaremos el monto exacto antes de yapear.
                    </>
                  ) : (
                    <>
                      En el siguiente paso confirmarás tu entrega, realizarás tu pago por <strong>Yape</strong> y subirás la captura de tu recibo.
                    </>
                  )}
                </p>
              </div>
            </>
          )}

          {/* Acceso directo al historial (solo visible si el usuario inició sesión) */}
          {session && (
            <Link
              href="/cuenta?tab=pedidos"
              onClick={closeCart}
              className="flex items-center justify-between px-4 py-3 rounded-2xl bg-white hover:bg-forest-50 border border-stone-200/90 text-xs font-bold text-forest-900 transition-colors"
            >
              <span className="inline-flex items-center gap-2">
                <PackageSearch size={15} className="text-yolk-700" />
                <span>Ver mi historial de pedidos y mensajes</span>
              </span>
              <ArrowRight size={14} className="text-stone-400" />
            </Link>
          )}
        </div>

        {/* Footer del drawer */}
        {items.length > 0 && (
          <div className="p-5 bg-white border-t border-stone-200 space-y-3 shrink-0">
            {hasQuotedItems ? (
              <div className="space-y-1">
                {fixedSubtotal > 0 && (
                  <div className="flex items-center justify-between text-xs text-stone-600">
                    <span>Subtotal confirmado</span>
                    <span className="font-mono font-bold text-forest-900 tabular-nums">
                      {formatPEN(fixedSubtotal)}
                    </span>
                  </div>
                )}
                <div className="flex items-center justify-between text-sm">
                  <span className="text-stone-600 font-medium">
                    {fixedSubtotal > 0
                      ? `+ ${quotedCount} ${quotedCount === 1 ? 'producto' : 'productos'} por cotizar`
                      : 'Monto total'}
                  </span>
                  <span className="font-serif text-lg font-bold text-forest-900">
                    A cotizar
                  </span>
                </div>
              </div>
            ) : (
              <div className="flex items-center justify-between text-sm">
                <span className="text-stone-600 font-medium">Total a pagar</span>
                <span className="font-serif text-xl font-bold text-forest-900 tabular-nums">
                  {formatPEN(estimatedTotal)}
                </span>
              </div>
            )}

            <div className="space-y-2">
              {hasUnavailableItems && (
                <div
                  role="alert"
                  className="rounded-xl bg-red-50 border border-red-200 px-3 py-2 text-xs text-red-800 flex items-start gap-2"
                >
                  <AlertCircle size={15} className="shrink-0 mt-0.5 text-red-700" />
                  <span>
                    Quita los productos marcados como <strong>Agotado</strong> antes de continuar al pago.
                  </span>
                </div>
              )}

              {hasUnavailableItems ? (
                <button
                  type="button"
                  disabled
                  className="w-full min-h-[48px] bg-stone-200 text-stone-500 rounded-xl font-bold text-sm flex items-center justify-center gap-2 cursor-not-allowed"
                >
                  <span>Quita los agotados para continuar</span>
                </button>
              ) : (
                <Link
                  href="/checkout"
                  onClick={closeCart}
                  className="btn-sheen w-full min-h-[48px] bg-forest-900 hover:bg-forest-800 text-white rounded-xl font-bold text-sm flex items-center justify-center gap-2 shadow-soft"
                >
                  <span>
                    {hasQuotedItems ? 'Ir a solicitar cotización' : 'Ir a pagar'}
                  </span>
                  <ArrowRight size={16} className="text-yolk-500" />
                </Link>
              )}
              <button
                type="button"
                onClick={() => {
                  closeCart();
                  openWebChat(
                    `Hola, tengo una duda sobre: ${items.map((i) => `${i.quantity} ${i.name}`).join(', ')}.`
                  );
                }}
                className="w-full min-h-[42px] bg-cream-100 hover:bg-cream-200 border border-stone-200 text-forest-900 rounded-xl font-semibold text-xs flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
              >
                <MessageSquare size={15} className="text-forest-800" />
                <span>¿Tienes dudas? Escríbenos por el chat web</span>
              </button>
              <a
                href={whatsappFallbackUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-1 text-[11px] font-semibold text-stone-500 hover:text-[#189e4b] flex items-center justify-center gap-1 transition-colors"
              >
                <MessageCircle size={12} />
                <span>¿Compra grande o caso especial? WhatsApp</span>
              </a>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
