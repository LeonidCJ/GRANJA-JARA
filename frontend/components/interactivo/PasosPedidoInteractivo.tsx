'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  ShoppingBag,
  Wallet,
  Truck,
  Check,
  Store,
  Upload,
  ShieldCheck,
  ChevronRight,
} from 'lucide-react';

interface PasoData {
  id: 'elegir' | 'pagar' | 'recibir';
  pasoCorto: string;
  titulo: string;
  descripcion: string;
  detalles: string[];
  ctaLabel: string;
  ctaHref: string;
  icon: typeof ShoppingBag;
}

const PASOS: PasoData[] = [
  {
    id: 'elegir',
    pasoCorto: 'Elige tu pedido',
    titulo: 'Explora el catálogo o escríbenos',
    descripcion:
      'Agrega huevos fértiles, huevos de consumo, pollos ornamentales o servicio de incubación al carrito desde la web, o arma tu consulta directa por WhatsApp.',
    detalles: [
      'Selecciona la raza y línea de color Brahma que buscas',
      'Confirma disponibilidad semanal antes de realizar cualquier pago',
    ],
    ctaLabel: 'Ir al catálogo',
    ctaHref: '/catalogo',
    icon: ShoppingBag,
  },
  {
    id: 'pagar',
    pasoCorto: 'Paga y sube captura',
    titulo: 'Paga por Yape o transferencia',
    descripcion:
      'Cuando confirmamos tu pedido, realizas el pago por Yape o transferencia y subes la captura directamente desde tu cuenta para validarla sin intermediarios.',
    detalles: [
      'Tu comprobante se guarda de forma privada en tu pedido',
      'Recibes aviso y mensajes directos desde tu cuenta',
    ],
    ctaLabel: 'Ir a Mi cuenta',
    ctaHref: '/cuenta',
    icon: Wallet,
  },
  {
    id: 'recibir',
    pasoCorto: 'Retira o recibe',
    titulo: 'Entrega en Jumbilla, Amazonas o Lima',
    descripcion:
      'Coordinamos la fecha y hora exacta para retiro en nuestro establecimiento en Jumbilla, envío dentro de Amazonas por ETSA o despacho hacia Lima por Framel.',
    detalles: [
      'Te compartimos la ubicación exacta para retiro local',
      'Confirmamos por WhatsApp cuando tu envío sale por agencia',
    ],
    ctaLabel: 'Ver rutas y contacto',
    ctaHref: '/contacto',
    icon: Truck,
  },
];

export default function PasosPedidoInteractivo() {
  const [activeIdx, setActiveIdx] = useState(0);
  const current = PASOS[activeIdx];

  const handleNext = () => {
    setActiveIdx((prev) => (prev + 1) % PASOS.length);
  };

  return (
    <div className="space-y-8">
      {/* Selector superior con riel de progreso animado */}
      <div className="space-y-4">
        <div
          role="tablist"
          aria-label="Pasos para hacer un pedido"
          className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 sm:gap-4"
        >
          {PASOS.map((paso, idx) => {
            const Icon = paso.icon;
            const isActive = idx === activeIdx;
            const isCompleted = idx < activeIdx;

            return (
              <button
                key={paso.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveIdx(idx)}
                className={`group text-left rounded-2xl p-4 sm:p-5 border transition-[background-color,border-color,transform] duration-200 ease-out active:scale-[0.985] cursor-pointer ${
                  isActive
                    ? 'bg-forest-900 text-white border-forest-900 shadow-soft'
                    : 'bg-cream-100/80 text-forest-900 border-stone-200 hover:border-forest-400 hover:bg-white'
                }`}
              >
                <div className="flex items-center gap-3">
                  <span
                    className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition-[background-color,color] duration-200 ${
                      isActive
                        ? 'bg-yolk-500 text-forest-900'
                        : isCompleted
                        ? 'bg-forest-900 text-white'
                        : 'bg-white text-forest-900 border border-stone-200 group-hover:border-forest-300'
                    }`}
                  >
                    {isCompleted ? (
                      <Check size={18} strokeWidth={2.5} aria-hidden="true" />
                    ) : (
                      <Icon size={18} strokeWidth={2} aria-hidden="true" />
                    )}
                  </span>
                  <div className="min-w-0">
                    <span
                      className={`block text-[11px] font-bold uppercase tracking-wider ${
                        isActive ? 'text-yolk-500' : 'text-stone-500'
                      }`}
                    >
                      Paso {idx + 1} de {PASOS.length}
                    </span>
                    <span className="block font-serif text-base sm:text-lg font-bold leading-tight truncate">
                      {paso.pasoCorto}
                    </span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Riel continuo animado sincronizado */}
        <div className="h-1.5 w-full bg-stone-200/80 rounded-full overflow-hidden" aria-hidden="true">
          <div
            className="h-full bg-forest-900 rounded-full origin-left transition-transform duration-350 ease-out"
            style={{ transform: `scaleX(${(activeIdx + 1) / PASOS.length})` }}
          />
        </div>
      </div>

      {/* Escenario interactivo del paso activo */}
      <div
        key={current.id}
        className="animate-panel-reveal rounded-3xl border border-stone-200/90 bg-cream-100/60 overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch"
      >
        {/* Explicación y acción directa */}
        <div className="lg:col-span-7 p-6 sm:p-8 lg:p-10 flex flex-col justify-between gap-6">
          <div className="space-y-4">
            <h3 className="font-serif text-2xl sm:text-3xl font-bold text-forest-900 leading-tight text-balance">
              {current.titulo}
            </h3>
            <p className="text-sm sm:text-base text-stone-600 leading-relaxed max-w-xl">
              {current.descripcion}
            </p>
            <ul className="space-y-2.5 pt-1">
              {current.detalles.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-2.5 text-sm font-medium text-forest-900"
                >
                  <span className="w-5 h-5 rounded-full bg-yolk-500/25 text-forest-900 flex items-center justify-center shrink-0 mt-0.5">
                    <Check size={12} strokeWidth={2.8} aria-hidden="true" />
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="flex flex-wrap items-center gap-4 pt-2">
            <Link
              href={current.ctaHref}
              className="btn-sheen min-h-[44px] inline-flex items-center justify-center bg-forest-900 hover:bg-forest-800 text-white px-6 py-2.5 rounded-xl font-semibold text-sm shadow-soft"
            >
              {current.ctaLabel}
            </Link>
            <button
              type="button"
              onClick={handleNext}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-forest-900 hover:text-yolk-700 transition-colors cursor-pointer"
            >
              <span>
                {activeIdx < PASOS.length - 1 ? 'Ver siguiente paso' : 'Volver al paso 1'}
              </span>
              <ChevronRight size={16} aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Vista esquemática visual del paso activo */}
        <div className="lg:col-span-5 bg-forest-900 text-white p-6 sm:p-8 flex flex-col justify-center">
          {current.id === 'elegir' && (
            <div className="space-y-4">
              <p className="text-xs font-bold uppercase tracking-wider text-yolk-500">
                Catálogo disponible
              </p>
              <div className="space-y-2.5">
                {[
                  { titulo: 'Huevos fértiles y de consumo', sub: 'Recolección seleccionada' },
                  { titulo: 'Pollos ornamentales', sub: 'Brahma (5 líneas) y 5 razas más' },
                  { titulo: 'Servicio de incubación', sub: 'Equipo Brinsea Ova-Easy' },
                ].map((row) => (
                  <div
                    key={row.titulo}
                    className="rounded-2xl bg-white/8 border border-white/12 px-4 py-3 flex items-center justify-between gap-3"
                  >
                    <div>
                      <p className="text-sm font-semibold text-white">{row.titulo}</p>
                      <p className="text-xs text-sage-200/80">{row.sub}</p>
                    </div>
                    <ShoppingBag size={16} className="text-yolk-500 shrink-0" aria-hidden="true" />
                  </div>
                ))}
              </div>
            </div>
          )}

          {current.id === 'pagar' && (
            <div className="space-y-4">
              <p className="text-xs font-bold uppercase tracking-wider text-yolk-500">
                Flujo de verificación
              </p>
              <div className="space-y-3">
                <div className="rounded-2xl bg-white/8 border border-white/12 p-4 flex items-center gap-3.5">
                  <span className="w-9 h-9 rounded-xl bg-yolk-500 text-forest-900 flex items-center justify-center shrink-0">
                    <Wallet size={17} aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-white">Yape o transferencia</p>
                    <p className="text-xs text-sage-200/80">Pago directo al número oficial</p>
                  </div>
                </div>
                <div className="rounded-2xl bg-white/8 border border-white/12 p-4 flex items-center gap-3.5">
                  <span className="w-9 h-9 rounded-xl bg-white/15 text-yolk-500 flex items-center justify-center shrink-0">
                    <Upload size={17} aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-white">Subes tu comprobante</p>
                    <p className="text-xs text-sage-200/80">Desde tu pedido en Mi cuenta</p>
                  </div>
                </div>
                <div className="rounded-2xl bg-yolk-500/15 border border-yolk-500/40 p-4 flex items-center gap-3.5">
                  <span className="w-9 h-9 rounded-xl bg-yolk-500 text-forest-900 flex items-center justify-center shrink-0">
                    <ShieldCheck size={17} aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-white">Validación confirmada</p>
                    <p className="text-xs text-sage-100/90">El dueño aprueba y coordina fecha</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {current.id === 'recibir' && (
            <div className="space-y-4">
              <p className="text-xs font-bold uppercase tracking-wider text-yolk-500">
                Opciones reales de entrega
              </p>
              <div className="space-y-2.5">
                {[
                  {
                    icon: Store,
                    titulo: 'Retiro en Jumbilla',
                    sub: 'Entrega directa en el establecimiento',
                  },
                  {
                    icon: Truck,
                    titulo: 'Amazonas por ETSA',
                    sub: 'Envíos regionales con aviso previo',
                  },
                  {
                    icon: Truck,
                    titulo: 'Lima por Framel',
                    sub: 'Empaque cuidadoso y confirmación',
                  },
                ].map((opt) => {
                  const Icon = opt.icon;
                  return (
                    <div
                      key={opt.titulo}
                      className="rounded-2xl bg-white/8 border border-white/12 px-4 py-3 flex items-center gap-3.5"
                    >
                      <span className="w-9 h-9 rounded-xl bg-yolk-500/20 text-yolk-500 flex items-center justify-center shrink-0">
                        <Icon size={17} aria-hidden="true" />
                      </span>
                      <div>
                        <p className="text-sm font-semibold text-white">{opt.titulo}</p>
                        <p className="text-xs text-sage-200/80">{opt.sub}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
