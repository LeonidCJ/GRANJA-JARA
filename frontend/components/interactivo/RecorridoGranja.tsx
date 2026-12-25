'use client';

import { useState, useId } from 'react';
import {
  Home,
  Thermometer,
  Wheat,
  Stethoscope,
  ShieldCheck,
  CheckCircle2,
  Heart,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';

const AREAS = [
  {
    id: 'gallinas',
    num: '01',
    tab: 'Área de gallinas',
    resumenCorto: 'Crianza y postura',
    etiqueta: 'Crianza y postura',
    titulo: 'Espacio dedicado a las gallinas',
    descripcion:
      'Aquí viven nuestras aves de distintas razas en un ambiente propio, con comederos, cama seca y manejo familiar diario.',
    imagen: '/images/editorial/nosotros-gallinas.jpg',
    imagenAlt: 'Aves ornamentales Brahma fotografiadas en Granja Jara',
    objectPosition: 'object-[center_32%]',
    icon: Home,
    destacadoPrincipal: {
      icon: Home,
      titulo: 'Ambiente exclusivo',
      detalle: 'Espacio propio para las aves',
    },
    destacados: [
      { icon: Stethoscope, texto: 'Vacunación preventiva aplicada' },
      { icon: CheckCircle2, texto: '6 razas criadas con trato directo' },
    ],
  },
  {
    id: 'incubadora',
    num: '02',
    tab: 'Incubadora',
    resumenCorto: 'Ambiente aparte',
    etiqueta: 'Ambiente aparte',
    titulo: 'Incubación y nacimientos',
    descripcion:
      'Contamos con un ambiente separado exclusivamente para la incubadora, donde acompañamos el nacimiento de nuestros pollos y también brindamos el servicio de incubación.',
    imagen: '/images/editorial/nosotros-incubacion.jpg',
    imagenAlt: 'Pollitos nacidos en Granja Jara, Jumbilla',
    objectPosition: 'object-[center_28%]',
    icon: Thermometer,
    destacadoPrincipal: {
      icon: ShieldCheck,
      titulo: 'Servicio de incubación',
      detalle: 'Cupos coordinados por WhatsApp',
    },
    destacados: [
      { icon: Heart, texto: 'Espacio separado del área de gallinas' },
      { icon: CheckCircle2, texto: 'Atención directa al nacimiento' },
    ],
  },
  {
    id: 'alimento',
    num: '03',
    tab: 'Alimento y cuidado',
    resumenCorto: 'Manejo diario',
    etiqueta: 'Manejo diario',
    titulo: 'Comida especial y vacunas',
    descripcion:
      'Alimentamos a nuestras aves con comida especial formulada para su etapa de desarrollo y postura, y aplicamos sus vacunas correspondientes.',
    imagen: '/images/editorial/nosotros-alimento.jpg',
    imagenAlt: 'Grano de maíz seleccionado para la alimentación de las aves',
    objectPosition: 'object-center',
    icon: Wheat,
    destacadoPrincipal: {
      icon: Wheat,
      titulo: 'Comida especial',
      detalle: 'Formulada para aves',
    },
    destacados: [
      { icon: Stethoscope, texto: 'Esquema de vacunas aplicado' },
      { icon: CheckCircle2, texto: 'Información clara y sin exageraciones' },
    ],
  },
] as const;

export default function RecorridoGranja() {
  const baseId = useId();
  const [activeId, setActiveId] = useState<(typeof AREAS)[number]['id']>('gallinas');
  const activeIndex = AREAS.findIndex((a) => a.id === activeId);
  const safeIndex = activeIndex >= 0 ? activeIndex : 0;
  const activeArea = AREAS[safeIndex];
  const MainIcon = activeArea.icon;
  const HighlightIcon = activeArea.destacadoPrincipal.icon;

  const goToIndex = (nextIdx: number, shouldFocus = false) => {
    const normalized = (nextIdx + AREAS.length) % AREAS.length;
    const nextArea = AREAS[normalized];
    setActiveId(nextArea.id);
    if (shouldFocus) {
      document.getElementById(`${baseId}-tab-${nextArea.id}`)?.focus();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent, idx: number) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      goToIndex(idx + 1, true);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      goToIndex(idx - 1, true);
    }
  };

  return (
    <div className="w-full max-w-7xl mx-auto space-y-6 text-center">
      {/* Selector horizontal a ancho completo con 3 tarjetas interactivas */}
      <div
        role="tablist"
        aria-label="Áreas de la granja"
        className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4"
      >
        {AREAS.map((area, idx) => {
          const active = area.id === activeId;
          const TabIcon = area.icon;
          return (
            <button
              key={area.id}
              id={`${baseId}-tab-${area.id}`}
              role="tab"
              type="button"
              aria-selected={active}
              aria-controls={`${baseId}-panel`}
              tabIndex={active ? 0 : -1}
              onClick={() => setActiveId(area.id)}
              onKeyDown={(e) => handleKeyDown(e, idx)}
              className={`relative overflow-hidden rounded-2xl border border-t-4 p-4 sm:p-5 flex items-center justify-center gap-4 text-left transition-[background-color,color,border-color,box-shadow,transform] duration-200 cursor-pointer ${
                active
                  ? 'bg-forest-900 text-white border-forest-900 border-t-yolk-500 shadow-soft -translate-y-0.5'
                  : 'bg-white text-forest-900 border-stone-200/90 border-t-transparent hover:border-forest-300 hover:bg-cream-50'
              }`}
            >
              <span
                className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
                  active
                    ? 'bg-yolk-500 text-forest-900'
                    : 'bg-cream-100 text-forest-900 border border-stone-200'
                }`}
              >
                <TabIcon size={20} strokeWidth={1.9} aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <span
                  className={`block text-[11px] font-bold uppercase tracking-widest ${
                    active ? 'text-yolk-500' : 'text-yolk-700'
                  }`}
                >
                  {area.resumenCorto}
                </span>
                <span className="block font-serif text-base sm:text-lg font-bold leading-snug">
                  {area.tab}
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Composición Bento asimétrica (7 / 5) */}
      <div
        key={activeArea.id}
        id={`${baseId}-panel`}
        role="tabpanel"
        aria-labelledby={`${baseId}-tab-${activeArea.id}`}
        className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch animate-tab-in"
      >
        {/* Izquierda (7 cols): Fotografía protagonista con título superpuesto */}
        <div className="lg:col-span-7 relative rounded-3xl overflow-hidden ring-4 ring-white shadow-soft aspect-[4/3] lg:aspect-auto lg:min-h-[450px] bg-forest-900 group">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={activeArea.imagen}
            alt={activeArea.imagenAlt}
            loading="lazy"
            decoding="async"
            className={`w-full h-full object-cover ${activeArea.objectPosition} group-hover:scale-105 transition-transform duration-700`}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-forest-900/90 via-forest-900/20 to-transparent" />

          <span className="absolute top-4 left-4 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-forest-900/85 backdrop-blur-xs border border-yolk-500/45 text-yolk-500 text-xs font-bold uppercase tracking-wider shadow-sm">
            <MainIcon size={13} aria-hidden="true" />
            <span>{activeArea.etiqueta}</span>
          </span>

          <div className="absolute bottom-0 inset-x-0 p-6 sm:p-8 text-center sm:text-left">
            <h3 className="text-2xl sm:text-3xl lg:text-4xl font-serif font-bold text-white leading-tight drop-shadow-xs">
              {activeArea.titulo}
            </h3>
          </div>
        </div>

        {/* Derecha (5 cols): Tarjeta descriptiva + bloque destacado oscuro + 2 píldoras */}
        <div className="lg:col-span-5 flex flex-col gap-4">
          {/* Descripción + controles prev/next */}
          <div className="bg-white rounded-3xl border border-stone-200/90 shadow-soft p-6 sm:p-8 flex-1 flex flex-col items-center justify-center text-center space-y-5">
            <div className="w-13 h-13 rounded-2xl bg-yolk-500/15 border border-yolk-500/35 text-forest-900 flex items-center justify-center">
              <MainIcon size={24} strokeWidth={1.8} aria-hidden="true" />
            </div>

            <p className="text-sm sm:text-base lg:text-lg text-stone-600 leading-relaxed text-balance max-w-md">
              {activeArea.descripcion}
            </p>

            <div className="flex items-center justify-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => goToIndex(safeIndex - 1)}
                aria-label="Área anterior"
                className="w-10 h-10 rounded-full bg-cream-100 hover:bg-forest-900 text-forest-900 hover:text-white border border-stone-200 flex items-center justify-center transition-colors cursor-pointer"
              >
                <ChevronLeft size={18} aria-hidden="true" />
              </button>
              <span className="text-xs font-bold uppercase tracking-widest text-stone-500 tabular-nums min-w-[54px]">
                {safeIndex + 1} / {AREAS.length}
              </span>
              <button
                type="button"
                onClick={() => goToIndex(safeIndex + 1)}
                aria-label="Siguiente área"
                className="w-10 h-10 rounded-full bg-cream-100 hover:bg-forest-900 text-forest-900 hover:text-white border border-stone-200 flex items-center justify-center transition-colors cursor-pointer"
              >
                <ChevronRight size={18} aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Tarjeta destacada oscura */}
          <div className="bg-forest-900 text-white rounded-2xl p-5 shadow-soft flex items-center justify-center gap-4 text-left">
            <span className="w-11 h-11 rounded-xl bg-yolk-500 text-forest-900 flex items-center justify-center shrink-0">
              <HighlightIcon size={20} strokeWidth={2} aria-hidden="true" />
            </span>
            <div>
              <p className="font-serif text-base font-bold text-white leading-tight">
                {activeArea.destacadoPrincipal.titulo}
              </p>
              <p className="text-xs text-sage-200/90 mt-0.5">
                {activeArea.destacadoPrincipal.detalle}
              </p>
            </div>
          </div>

          {/* 2 tarjetas cálidas de apoyo */}
          <div className="grid grid-cols-1 gap-3">
            {activeArea.destacados.map((item) => {
              const ChipIcon = item.icon;
              return (
                <div
                  key={item.texto}
                  className="bg-cream-200 border border-stone-200/90 rounded-2xl px-4 py-3 flex items-center justify-center gap-2.5 text-xs sm:text-sm font-semibold text-forest-900"
                >
                  <ChipIcon size={16} className="text-yolk-700 shrink-0" aria-hidden="true" />
                  <span>{item.texto}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <p className="text-xs sm:text-sm text-stone-500">
        Fotografías reales de Granja Jara y de referencia. También puedes solicitar fotos actuales por WhatsApp.
      </p>
    </div>
  );
}
