'use client';

import { useState } from 'react';
import { Home, Thermometer, Wind, Wheat, Stethoscope, ShieldCheck } from 'lucide-react';

const AREAS = [
  {
    id: 'gallinas',
    tab: 'Área de gallinas',
    titulo: 'Espacio de crianza y postura',
    descripcion:
      'Aquí viven nuestras gallinas y reproductores Brahma. Reciben comida especial formulada para su desarrollo y cuentan con sus vacunas aplicadas.',
    icon: Home,
    destacados: [
      { icon: Wheat, texto: 'Comida especial para aves' },
      { icon: Stethoscope, texto: 'Vacunación aplicada' },
    ],
  },
  {
    id: 'incubadora',
    tab: 'Incubadora',
    titulo: 'Ambiente aparte para incubación',
    descripcion:
      'Contamos con un espacio separado exclusivamente para la incubadora, donde seleccionamos huevos fértiles y acompañamos el nacimiento de pollitos.',
    icon: Thermometer,
    destacados: [
      { icon: ShieldCheck, texto: 'Huevos fértiles seleccionados' },
      { icon: Stethoscope, texto: 'Vacuna inicial en pollitos' },
    ],
  },
  {
    id: 'entorno',
    tab: 'Entorno',
    titulo: 'Pueblo tranquilo con poca contaminación',
    descripcion:
      'Nuestra granja familiar está ubicada en un pueblo calmado, lejos del ruido urbano, lo que permite un manejo diario tranquilo y directo.',
    icon: Wind,
    destacados: [
      { icon: Wind, texto: 'Baja contaminación ambiental' },
      { icon: Home, texto: 'Atención familiar directa' },
    ],
  },
] as const;

export default function RecorridoGranja() {
  const [activeId, setActiveId] = useState<(typeof AREAS)[number]['id']>('gallinas');
  const activeArea = AREAS.find((a) => a.id === activeId) ?? AREAS[0];
  const MainIcon = activeArea.icon;

  return (
    <div className="max-w-3xl mx-auto space-y-6 text-center">
      {/* Pestañas interactivas */}
      <div className="inline-flex flex-wrap justify-center bg-white p-1.5 rounded-2xl border border-stone-200 gap-1.5 shadow-xs">
        {AREAS.map((area) => {
          const active = area.id === activeId;
          return (
            <button
              key={area.id}
              type="button"
              onClick={() => setActiveId(area.id)}
              className={`px-4 sm:px-5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all duration-200 cursor-pointer ${
                active
                  ? 'bg-forest-900 text-white shadow-sm'
                  : 'text-stone-600 hover:text-forest-900 hover:bg-stone-50'
              }`}
            >
              {area.tab}
            </button>
          );
        })}
      </div>

      {/* Tarjeta animada */}
      <div
        key={activeArea.id}
        className="bg-white rounded-3xl border border-stone-200/90 shadow-soft p-6 sm:p-10 space-y-6 animate-tab-in"
      >
        <div className="w-16 h-16 mx-auto rounded-2xl bg-forest-900 text-yolk-500 flex items-center justify-center shadow-md animate-float-slow">
          <MainIcon size={30} strokeWidth={1.7} />
        </div>

        <div className="space-y-2 max-w-xl mx-auto">
          <h3 className="text-xl sm:text-2xl font-serif text-forest-900">
            {activeArea.titulo}
          </h3>
          <p className="text-sm sm:text-base text-stone-600 leading-relaxed">
            {activeArea.descripcion}
          </p>
        </div>

        <div className="flex flex-wrap justify-center gap-3 pt-1">
          {activeArea.destacados.map((item) => {
            const ChipIcon = item.icon;
            return (
              <span
                key={item.texto}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-cream-100 border border-stone-200/80 text-xs sm:text-sm font-medium text-forest-900"
              >
                <ChipIcon size={15} className="text-yolk-600 shrink-0" />
                <span>{item.texto}</span>
              </span>
            );
          })}
        </div>
      </div>
    </div>
  );
}
