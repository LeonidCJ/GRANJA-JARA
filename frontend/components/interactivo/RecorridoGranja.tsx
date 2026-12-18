'use client';

import { useState, useId } from 'react';
import { Home, Thermometer, Wheat, Stethoscope, ShieldCheck, CheckCircle2, Heart } from 'lucide-react';

const AREAS = [
  {
    id: 'gallinas',
    tab: 'Área de gallinas',
    etiqueta: 'Crianza y postura',
    titulo: 'Espacio dedicado a las gallinas',
    descripcion:
      'Aquí viven nuestras aves de distintas razas en un ambiente propio, con comederos, cama seca y manejo familiar diario.',
    imagen: '/images/editorial/nosotros-gallinas.jpg',
    imagenAlt: 'Imagen referencial de gallinas alimentándose en un espacio cerrado de madera',
    icon: Home,
    destacados: [
      { icon: Home, texto: 'Ambiente exclusivo para las aves' },
      { icon: Stethoscope, texto: 'Vacunación preventiva aplicada' },
      { icon: CheckCircle2, texto: '6 razas criadas con trato directo' },
    ],
  },
  {
    id: 'incubadora',
    tab: 'Incubadora',
    etiqueta: 'Ambiente aparte',
    titulo: 'Incubación y nacimientos',
    descripcion:
      'Contamos con un ambiente separado exclusivamente para la incubadora, donde acompañamos el nacimiento de nuestros pollos y también brindamos el servicio de incubación.',
    imagen: '/images/editorial/nosotros-incubacion.jpg',
    imagenAlt: 'Imagen referencial de pollitos recién nacidos descansando bajo luz cálida',
    icon: Thermometer,
    destacados: [
      { icon: ShieldCheck, texto: 'Servicio de incubación disponible' },
      { icon: Heart, texto: 'Espacio separado del área de gallinas' },
      { icon: CheckCircle2, texto: 'Coordinación previa por WhatsApp' },
    ],
  },
  {
    id: 'alimento',
    tab: 'Alimento y cuidado',
    etiqueta: 'Manejo diario',
    titulo: 'Comida especial y vacunas',
    descripcion:
      'Alimentamos a nuestras aves con comida especial formulada para su etapa de desarrollo y postura, y aplicamos sus vacunas correspondientes.',
    imagen: '/images/editorial/nosotros-alimento.jpg',
    imagenAlt: 'Imagen referencial de alimento especial balanceado para aves',
    icon: Wheat,
    destacados: [
      { icon: Wheat, texto: 'Comida especial para aves' },
      { icon: Stethoscope, texto: 'Esquema de vacunas aplicado' },
      { icon: CheckCircle2, texto: 'Información clara y sin exageraciones' },
    ],
  },
] as const;

export default function RecorridoGranja() {
  const baseId = useId();
  const [activeId, setActiveId] = useState<(typeof AREAS)[number]['id']>('gallinas');
  const activeArea = AREAS.find((a) => a.id === activeId) ?? AREAS[0];
  const MainIcon = activeArea.icon;

  const handleKeyDown = (e: React.KeyboardEvent, idx: number) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    e.preventDefault();
    const nextIdx =
      e.key === 'ArrowRight'
        ? (idx + 1) % AREAS.length
        : (idx - 1 + AREAS.length) % AREAS.length;
    setActiveId(AREAS[nextIdx].id);
    document.getElementById(`${baseId}-tab-${AREAS[nextIdx].id}`)?.focus();
  };

  return (
    <div className="w-full max-w-7xl mx-auto space-y-6 text-center">
      {/* Pestañas interactivas */}
      <div
        role="tablist"
        aria-label="Áreas de la granja"
        className="inline-flex flex-wrap justify-center bg-white p-1.5 rounded-2xl border border-stone-200 gap-1.5 shadow-xs"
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
              className={`inline-flex items-center gap-2 min-h-[44px] px-5 sm:px-6 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-[background-color,color,box-shadow] duration-200 cursor-pointer ${
                active
                  ? 'bg-forest-900 text-white shadow-sm'
                  : 'text-stone-600 hover:text-forest-900 hover:bg-stone-50'
              }`}
            >
              <TabIcon size={16} className={active ? 'text-yolk-500' : 'text-stone-400'} />
              <span>{area.tab}</span>
            </button>
          );
        })}
      </div>

      {/* Tarjeta fotográfica amplia en 2 columnas */}
      <div
        key={activeArea.id}
        id={`${baseId}-panel`}
        role="tabpanel"
        aria-labelledby={`${baseId}-tab-${activeArea.id}`}
        className="bg-white rounded-3xl border border-stone-200/90 shadow-soft overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch animate-tab-in"
      >
        <div className="lg:col-span-6 relative aspect-[4/3] lg:aspect-auto lg:min-h-[430px] bg-forest-900 overflow-hidden group">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={activeArea.imagen}
            alt={activeArea.imagenAlt}
            loading="lazy"
            decoding="async"
            className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-forest-900/50 via-transparent to-transparent" />
          <span className="absolute top-4 left-4 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-forest-900/85 backdrop-blur-xs border border-yolk-500/40 text-yolk-500 text-xs font-semibold uppercase tracking-wider shadow-sm">
            <MainIcon size={14} />
            <span>{activeArea.etiqueta}</span>
          </span>
        </div>

        <div className="lg:col-span-6 p-7 sm:p-10 lg:p-14 flex flex-col items-center justify-center text-center space-y-6">
          <div className="w-15 h-15 rounded-2xl bg-forest-900 text-yolk-500 flex items-center justify-center shadow-md">
            <MainIcon size={28} strokeWidth={1.7} />
          </div>

          <div className="space-y-2.5 max-w-lg mx-auto">
            <h3 className="text-2xl sm:text-3xl font-serif font-bold text-forest-900">
              {activeArea.titulo}
            </h3>
            <p className="text-sm sm:text-base lg:text-lg text-stone-600 leading-relaxed text-balance">
              {activeArea.descripcion}
            </p>
          </div>

          <div className="flex flex-col items-center gap-2.5 w-full max-w-sm pt-1">
            {activeArea.destacados.map((item) => {
              const ChipIcon = item.icon;
              return (
                <span
                  key={item.texto}
                  className="w-full inline-flex items-center justify-center gap-2.5 px-4 py-2.5 rounded-xl bg-cream-100 border border-stone-200/80 text-xs sm:text-sm font-medium text-forest-900"
                >
                  <ChipIcon size={16} className="text-yolk-600 shrink-0" />
                  <span>{item.texto}</span>
                </span>
              );
            })}
          </div>
        </div>
      </div>

      <p className="text-xs sm:text-sm text-stone-500">
        Imágenes ilustrativas referenciales. Puedes solicitar fotos reales actuales por WhatsApp.
      </p>
    </div>
  );
}
