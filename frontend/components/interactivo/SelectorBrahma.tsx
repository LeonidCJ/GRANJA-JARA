'use client';

import { useState, useId } from 'react';
import { MessageCircle, ShoppingBag, FileText, Check } from 'lucide-react';
import { BRAHMA_VARIEDADES, type EstadoDisponibilidad } from '@/data/productos';
import { getWhatsAppUrl } from '@/data/site';
import { useCart } from '@/lib/cart-context';

interface SelectorBrahmaProps {
  brahmaPrice?: number | null;
  brahmaDisponibilidad?: EstadoDisponibilidad;
}

export default function SelectorBrahma({
  brahmaPrice = null,
  brahmaDisponibilidad = 'BAJO_PEDIDO',
}: SelectorBrahmaProps) {
  const baseId = useId();
  const { addItem, openCart } = useCart();
  const [selectedId, setSelectedId] = useState(BRAHMA_VARIEDADES[0].id);
  const [justAdded, setJustAdded] = useState(false);
  const isOutOfStock = brahmaDisponibilidad === 'AGOTADO';
  const actualIndex = BRAHMA_VARIEDADES.findIndex((v) => v.id === selectedId);
  const actual = BRAHMA_VARIEDADES[actualIndex >= 0 ? actualIndex : 0];

  const handleKeyDown = (e: React.KeyboardEvent, idx: number) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    e.preventDefault();
    const nextIdx =
      e.key === 'ArrowRight'
        ? (idx + 1) % BRAHMA_VARIEDADES.length
        : (idx - 1 + BRAHMA_VARIEDADES.length) % BRAHMA_VARIEDADES.length;
    setSelectedId(BRAHMA_VARIEDADES[nextIdx].id);
    document.getElementById(`${baseId}-tab-${BRAHMA_VARIEDADES[nextIdx].id}`)?.focus();
  };

  const whatsappUrl = getWhatsAppUrl(
    `Hola Granja Jara, quisiera consultar disponibilidad de raza Brahma línea ${actual.nombre} (huevos o pollos).`
  );

  return (
    <div className="w-full max-w-7xl mx-auto space-y-6 text-center">
      {/* Selector de líneas con muestra de color */}
      <div
        role="tablist"
        aria-label="Líneas de color de raza Brahma"
        className="flex flex-wrap justify-center gap-2"
      >
        {BRAHMA_VARIEDADES.map((variedad, idx) => {
          const active = variedad.id === actual.id;
          return (
            <button
              key={variedad.id}
              id={`${baseId}-tab-${variedad.id}`}
              role="tab"
              type="button"
              aria-selected={active}
              aria-controls={`${baseId}-panel`}
              tabIndex={active ? 0 : -1}
              onClick={() => setSelectedId(variedad.id)}
              onKeyDown={(e) => handleKeyDown(e, idx)}
              className={`inline-flex items-center gap-2.5 min-h-[42px] px-4 py-2.5 rounded-full border text-xs sm:text-sm font-semibold transition-[background-color,color,border-color,transform] duration-200 cursor-pointer active:scale-95 ${
                active
                  ? 'bg-forest-900 text-white border-forest-900 shadow-sm'
                  : 'bg-cream-100 text-forest-900 border-stone-200 hover:border-forest-400'
              }`}
            >
              <span
                aria-hidden="true"
                className="w-4 h-4 rounded-full shrink-0 border"
                style={{
                  background: variedad.swatchBg,
                  borderColor: active ? 'rgba(255,255,255,0.6)' : variedad.swatchBorder,
                }}
              />
              <span>{variedad.nombre}</span>
            </button>
          );
        })}
      </div>

      {/* Tarjeta principal con transición */}
      <div
        key={actual.id}
        id={`${baseId}-panel`}
        role="tabpanel"
        aria-labelledby={`${baseId}-tab-${actual.id}`}
        className="bg-cream-100 rounded-3xl border border-stone-200/90 overflow-hidden shadow-soft grid grid-cols-1 md:grid-cols-12 animate-tab-in"
      >
        <div className="md:col-span-7 relative aspect-[4/3] md:aspect-auto md:h-[420px] lg:h-[480px] bg-stone-200 overflow-hidden">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={actual.imagen}
            alt={`Ave Brahma línea ${actual.nombre}${actual.fotoReal ? ' en Granja Jara' : ' (imagen referencial)'}`}
            decoding="async"
            className={`w-full h-full object-cover ${actual.objectPosition}`}
          />
          <span className="absolute bottom-3 left-3 bg-forest-900/85 backdrop-blur-xs text-white text-[11px] font-medium px-2.5 py-1 rounded-full">
            {actual.fotoReal ? 'Foto real de Granja Jara' : 'Foto referencial'}
          </span>
        </div>

        <div className="md:col-span-5 p-6 sm:p-10 lg:p-12 flex flex-col items-center justify-center text-center space-y-6 bg-white">
          <div className="space-y-2">
            <p className="text-xs sm:text-sm font-semibold uppercase tracking-widest text-yolk-700">
              Raza Brahma
            </p>
            <h3 className="text-2xl sm:text-3xl lg:text-4xl font-serif font-bold text-forest-900">
              {actual.nombre}
            </h3>
            <p className="text-sm sm:text-base text-stone-600 leading-relaxed max-w-sm mx-auto">
              {actual.plumaje}
            </p>
          </div>

          <div className="flex flex-wrap justify-center gap-2 text-xs font-medium text-forest-800">
            <span className="px-3 py-1 rounded-lg bg-forest-50 border border-forest-100">
              Porte grande
            </span>
            <span className="px-3 py-1 rounded-lg bg-forest-50 border border-forest-100">
              Carácter dócil
            </span>
            {isOutOfStock && (
              <span className="px-3 py-1 rounded-lg bg-stone-100 border border-stone-200 text-stone-600 font-semibold">
                Próximamente
              </span>
            )}
          </div>

          <div className="w-full pt-3 border-t border-stone-100 space-y-3">
            {brahmaPrice !== null ? (
              <p className="text-2xl font-serif text-forest-900 font-bold tabular-nums">
                S/ {brahmaPrice.toFixed(2)}
                <span className="text-xs font-sans text-stone-500 font-normal ml-1">
                  / unidad
                </span>
              </p>
            ) : (
              <p className="text-sm font-serif text-forest-900 font-semibold">
                Precio según edad y color
              </p>
            )}

            <div className="w-full space-y-2.5">
              {isOutOfStock ? (
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-sheen w-full min-h-[46px] inline-flex items-center justify-center gap-2 bg-stone-100 hover:bg-forest-900 text-stone-700 hover:text-white px-5 py-2.5 rounded-xl font-semibold text-sm transition-colors"
                >
                  <MessageCircle size={16} aria-hidden="true" />
                  <span>Consultar próxima fecha</span>
                </a>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      if (justAdded) {
                        openCart();
                        return;
                      }
                      addItem({
                        productId: 'pollos-brahma',
                        name: 'Pollos Brahma',
                        variantLabel: `Línea ${actual.nombre}`,
                        unitLabel: 'unidad',
                        unitPrice: brahmaPrice,
                        quantity: 1,
                        image: actual.imagen,
                      });
                      setJustAdded(true);
                      window.setTimeout(() => setJustAdded(false), 1400);
                    }}
                    className={`btn-sheen w-full min-h-[46px] inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl font-semibold text-sm cursor-pointer ${
                      justAdded
                        ? 'bg-yolk-500 text-forest-900'
                        : 'bg-forest-900 hover:bg-forest-800 text-white'
                    }`}
                  >
                    {justAdded ? (
                      <>
                        <Check size={16} strokeWidth={2.5} aria-hidden="true" />
                        <span>Agregado · Ver pedido</span>
                      </>
                    ) : brahmaPrice !== null ? (
                      <>
                        <ShoppingBag size={16} className="text-yolk-500" aria-hidden="true" />
                        <span>Agregar línea al carrito</span>
                      </>
                    ) : (
                      <>
                        <FileText size={16} className="text-yolk-500" aria-hidden="true" />
                        <span>Agregar línea para cotizar</span>
                      </>
                    )}
                  </button>

                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full min-h-[42px] inline-flex items-center justify-center gap-2 bg-cream-100 hover:bg-cream-200 border border-stone-200 text-forest-900 px-5 py-2 rounded-xl font-semibold text-xs transition-colors"
                  >
                    <MessageCircle size={15} className="text-[#189e4b]" aria-hidden="true" />
                    <span>Consultar por WhatsApp</span>
                  </a>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
