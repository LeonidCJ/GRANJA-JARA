'use client';

import { useState } from 'react';
import Link from 'next/link';
import { PasoIlustracion } from '@/components/ui/FarmDecorations';

interface PasoData {
  id: 'elegir' | 'pagar' | 'recibir';
  numero: number;
  titulo: string;
  resumen: string;
  ctaLabel: string;
  ctaHref: string;
}

const PASOS: PasoData[] = [
  {
    id: 'elegir',
    numero: 1,
    titulo: 'Elige en el catálogo o escríbenos',
    resumen:
      'Agrega huevos, pollos ornamentales o incubación al carrito, o consulta por WhatsApp.',
    ctaLabel: 'Ir al catálogo',
    ctaHref: '/catalogo',
  },
  {
    id: 'pagar',
    numero: 2,
    titulo: 'Confirma y paga por Yape o transferencia',
    resumen:
      'Validamos disponibilidad y apruebas tu pedido subiendo el comprobante desde tu cuenta.',
    ctaLabel: 'Ir a Mi cuenta',
    ctaHref: '/cuenta',
  },
  {
    id: 'recibir',
    numero: 3,
    titulo: 'Retira en Jumbilla o recibe por agencia',
    resumen:
      'Acordamos fecha para retiro local, envío en Amazonas por ETSA o despacho a Lima por Framel.',
    ctaLabel: 'Ver rutas de envío',
    ctaHref: '/contacto',
  },
];

export default function PasosPedidoInteractivo() {
  const [activeIdx, setActiveIdx] = useState(0);

  return (
    <div className="space-y-6 relative z-10">
      {/* 3 pasos centrados, interactivos y sin bloques repetitivos debajo */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-7 pt-4">
        {PASOS.map((paso, idx) => {
          const isActive = idx === activeIdx;
          return (
            <div
              key={paso.id}
              onClick={() => setActiveIdx(idx)}
              onMouseEnter={() => setActiveIdx(idx)}
              className={`group relative rounded-3xl px-6 pt-9 pb-7 border text-center flex flex-col items-center justify-between gap-5 transition-[transform,border-color,box-shadow,background-color] duration-250 ease-out cursor-pointer ${
                isActive
                  ? 'bg-white border-forest-900 shadow-lg -translate-y-1'
                  : 'bg-white/90 border-stone-200/90 shadow-soft hover:border-forest-400'
              }`}
            >
              {/* Medallón numerado en el borde superior */}
              <span
                className={`absolute -top-4.5 left-1/2 -translate-x-1/2 w-9 h-9 rounded-full font-serif font-bold text-base flex items-center justify-center shadow-sm transition-colors duration-200 ${
                  isActive
                    ? 'bg-forest-900 text-yolk-500 ring-4 ring-yolk-500/25'
                    : 'bg-forest-700 text-white'
                }`}
              >
                {paso.numero}
              </span>

              <div className="space-y-3.5 w-full">
                <div className="transition-transform duration-300 ease-out group-hover:scale-[1.04]">
                  <PasoIlustracion tipo={paso.id} active={isActive} />
                </div>

                <h3 className="font-serif text-xl font-bold text-forest-900 leading-snug text-balance">
                  {paso.titulo}
                </h3>

                <p className="text-sm text-stone-600 leading-relaxed text-balance">
                  {paso.resumen}
                </p>
              </div>

              <Link
                href={paso.ctaHref}
                className={`min-h-[40px] inline-flex items-center justify-center px-5 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-[background-color,color,transform] duration-180 active:scale-[0.97] ${
                  isActive
                    ? 'bg-forest-900 text-white hover:bg-forest-800 shadow-xs'
                    : 'bg-forest-50 text-forest-900 hover:bg-forest-900 hover:text-white'
                }`}
              >
                {paso.ctaLabel}
              </Link>
            </div>
          );
        })}
      </div>

      {/* Barra sutil de progreso sincronizada */}
      <div
        className="max-w-xs mx-auto h-1 bg-forest-900/10 rounded-full overflow-hidden"
        aria-hidden="true"
      >
        <div
          className="h-full bg-forest-900 rounded-full origin-left transition-transform duration-300 ease-out"
          style={{ transform: `scaleX(${(activeIdx + 1) / PASOS.length})` }}
        />
      </div>
    </div>
  );
}
