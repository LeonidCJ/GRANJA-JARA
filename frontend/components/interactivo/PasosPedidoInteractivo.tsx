'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Check, ChevronRight } from 'lucide-react';
import { PasoIlustracion } from '@/components/ui/FarmDecorations';

interface PasoData {
  id: 'elegir' | 'pagar' | 'recibir';
  numero: number;
  titulo: string;
  resumen: string;
  detalles: string[];
  ctaLabel: string;
  ctaHref: string;
}

const PASOS: PasoData[] = [
  {
    id: 'elegir',
    numero: 1,
    titulo: 'Elige en el catálogo o escríbenos',
    resumen:
      'Agrega huevos, pollos ornamentales o servicio de incubación al carrito, o consúltanos directo por WhatsApp.',
    detalles: [
      'Selecciona la raza y línea de color Brahma que buscas',
      'Confirmamos disponibilidad semanal antes de cualquier pago',
    ],
    ctaLabel: 'Explorar catálogo',
    ctaHref: '/catalogo',
  },
  {
    id: 'pagar',
    numero: 2,
    titulo: 'Confirma y paga por Yape o transferencia',
    resumen:
      'Confirmamos disponibilidad y precios actuales. Al subir tu comprobante en tu cuenta, validamos el pago y te avisamos.',
    detalles: [
      'Comprobante privado guardado directamente en tu pedido',
      'Validación directa del dueño sin intermediarios',
    ],
    ctaLabel: 'Ir a Mi cuenta',
    ctaHref: '/cuenta',
  },
  {
    id: 'recibir',
    numero: 3,
    titulo: 'Retira en Jumbilla o recibe por agencia',
    resumen:
      'Coordinamos el retiro directo en el establecimiento, el envío dentro de Amazonas por ETSA o hacia Lima por Framel.',
    detalles: [
      'Ubicación exacta por WhatsApp para retiro en Jumbilla',
      'Confirmación de despacho al enviar por ETSA o Framel',
    ],
    ctaLabel: 'Ver rutas de envío',
    ctaHref: '/contacto',
  },
];

export default function PasosPedidoInteractivo() {
  const [activeIdx, setActiveIdx] = useState(0);
  const current = PASOS[activeIdx];

  const handleNext = () => {
    setActiveIdx((prev) => (prev + 1) % PASOS.length);
  };

  return (
    <div className="space-y-8 relative z-10">
      {/* 3 pasos interactivos centrados con medallón numerado e ilustración orgánica */}
      <div
        role="tablist"
        aria-label="Pasos para hacer un pedido"
        className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-7 pt-4"
      >
        {PASOS.map((paso, idx) => {
          const isActive = idx === activeIdx;
          return (
            <button
              key={paso.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setActiveIdx(idx)}
              className={`group relative rounded-3xl px-6 pt-9 pb-7 border text-center flex flex-col items-center justify-between gap-4 transition-[transform,border-color,box-shadow,background-color] duration-250 ease-out active:scale-[0.985] cursor-pointer ${
                isActive
                  ? 'bg-white border-forest-900 shadow-lg -translate-y-1'
                  : 'bg-white/90 border-stone-200/90 shadow-soft hover:border-forest-400 hover:-translate-y-0.5'
              }`}
            >
              {/* Medallón circular numerado en el borde superior */}
              <span
                className={`absolute -top-4.5 left-1/2 -translate-x-1/2 w-9 h-9 rounded-full font-serif font-bold text-base flex items-center justify-center shadow-sm transition-colors duration-200 ${
                  isActive
                    ? 'bg-forest-900 text-yolk-500 ring-4 ring-yolk-500/25'
                    : 'bg-forest-700 text-white group-hover:bg-forest-900'
                }`}
              >
                {paso.numero}
              </span>

              <div className="space-y-4 w-full">
                <div className="transition-transform duration-300 ease-out group-hover:scale-[1.03]">
                  <PasoIlustracion tipo={paso.id} active={isActive} />
                </div>

                <h3 className="font-serif text-xl lg:text-[1.35rem] font-bold text-forest-900 leading-snug text-balance px-1">
                  {paso.titulo}
                </h3>

                <p className="text-sm text-stone-600 leading-relaxed text-balance">
                  {paso.resumen}
                </p>
              </div>

              <span
                className={`text-xs font-semibold pt-1 transition-colors duration-200 ${
                  isActive
                    ? 'text-forest-900'
                    : 'text-stone-400 group-hover:text-forest-700'
                }`}
              >
                {isActive ? 'Paso seleccionado' : 'Ver detalle'}
              </span>
            </button>
          );
        })}
      </div>

      {/* Barra de progreso suave */}
      <div
        className="max-w-md mx-auto h-1.5 bg-forest-900/10 rounded-full overflow-hidden"
        aria-hidden="true"
      >
        <div
          className="h-full bg-forest-900 rounded-full origin-left transition-transform duration-300 ease-out"
          style={{ transform: `scaleX(${(activeIdx + 1) / PASOS.length})` }}
        />
      </div>

      {/* Panel de detalle y acciones 100 % centrado */}
      <div
        key={current.id}
        className="animate-panel-reveal max-w-4xl mx-auto rounded-3xl bg-white/95 border border-stone-200/90 shadow-soft px-6 py-7 sm:px-10 sm:py-8 text-center space-y-5"
      >
        <div className="space-y-1.5">
          <p className="text-xs font-bold uppercase tracking-wider text-forest-700">
            Paso {current.numero} de {PASOS.length}
          </p>
          <h3 className="font-serif text-xl sm:text-2xl font-bold text-forest-900 text-balance">
            {current.titulo}
          </h3>
        </div>

        <ul className="flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-5 text-xs sm:text-sm font-medium text-forest-900">
          {current.detalles.map((item) => (
            <li
              key={item}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-forest-50 border border-forest-100"
            >
              <span className="w-4 h-4 rounded-full bg-yolk-500 text-forest-900 flex items-center justify-center shrink-0">
                <Check size={11} strokeWidth={3} aria-hidden="true" />
              </span>
              <span>{item}</span>
            </li>
          ))}
        </ul>

        <div className="flex flex-wrap items-center justify-center gap-4 pt-1">
          <Link
            href={current.ctaHref}
            className="btn-sheen min-h-[44px] inline-flex items-center justify-center bg-forest-900 hover:bg-forest-800 text-white px-6 py-2.5 rounded-xl font-semibold text-sm shadow-soft"
          >
            {current.ctaLabel}
          </Link>
          <button
            type="button"
            onClick={handleNext}
            className="inline-flex items-center gap-1 text-sm font-semibold text-forest-900 hover:text-yolk-700 transition-colors cursor-pointer"
          >
            <span>
              {activeIdx < PASOS.length - 1 ? 'Siguiente paso' : 'Volver al paso 1'}
            </span>
            <ChevronRight size={16} aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
