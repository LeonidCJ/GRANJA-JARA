import Reveal from '@/components/ui/Reveal';
import { BurstStrokes } from '@/components/ui/SectionHeading';

const CIFRAS = [
  {
    numero: '6',
    etiqueta: 'Razas de aves',
    detalle: 'Brahma y 5 razas más',
  },
  {
    numero: '5',
    etiqueta: 'Líneas de Brahma',
    detalle: 'Colores diferenciados',
  },
  {
    numero: '2',
    etiqueta: 'Áreas separadas',
    detalle: 'Gallinas e incubadora',
  },
  {
    numero: '2',
    etiqueta: 'Destinos de envío',
    detalle: 'Amazonas y Lima',
  },
];

export default function EggStats() {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-8 max-w-4xl mx-auto">
      {CIFRAS.map((item, idx) => (
        <Reveal key={item.etiqueta} delay={idx * 80} className="flex justify-center">
          <div className="relative group w-full max-w-[190px]">
            {/* 3 trazos diagonales artesanales en amarillo yema */}
            <BurstStrokes className="absolute -top-3 -left-2 z-10 transition-transform duration-300 group-hover:-translate-x-0.5 group-hover:-translate-y-0.5" />

            {/* Silueta orgánica de huevo */}
            <div
              className="w-full aspect-[4/4.8] bg-cream-100 border-2 border-forest-200 border-b-[6px] border-b-yolk-500 shadow-soft group-hover:-translate-y-1.5 group-hover:shadow-lg transition-all duration-300 flex flex-col items-center justify-center text-center px-4 pt-5 pb-4 gap-1"
              style={{ borderRadius: '50% 50% 46% 46% / 60% 60% 40% 40%' }}
            >
              <span className="font-serif text-4xl sm:text-5xl font-bold text-forest-900 leading-none">
                {item.numero}
              </span>
              <span className="text-xs sm:text-sm font-bold text-forest-900 leading-tight mt-1.5">
                {item.etiqueta}
              </span>
              <span className="text-[11px] text-stone-500 leading-tight">
                {item.detalle}
              </span>
            </div>
          </div>
        </Reveal>
      ))}
    </div>
  );
}
