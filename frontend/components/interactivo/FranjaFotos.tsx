import Link from 'next/link';
import { ArrowRight } from 'lucide-react';

const PANELES = [
  {
    src: '/images/razas/brahma-arminado-negro.jpg',
    nombre: 'Brahma armiñado negro',
    pos: 'object-[center_12%]',
  },
  {
    src: '/images/razas/brahma-perdiz-dorado.jpg',
    nombre: 'Brahma perdiz dorado',
    pos: 'object-[center_20%]',
  },
  {
    src: '/images/razas/plymouth-rock.jpg',
    nombre: 'Plymouth Rock',
    pos: 'object-[center_22%]',
  },
  {
    src: '/images/razas/silkie.jpg',
    nombre: 'Silkie',
    pos: 'object-[center_25%]',
  },
];

export default function FranjaFotos() {
  return (
    <section aria-label="Galería referencial de razas" className="w-full overflow-hidden">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-0">
        {PANELES.map((panel) => (
          <Link
            key={panel.nombre}
            href="/catalogo"
            className="group relative aspect-[4/3] sm:aspect-square overflow-hidden bg-forest-900 block"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={panel.src}
              alt={`${panel.nombre} (foto referencial)`}
              className={`w-full h-full object-cover ${panel.pos} transition-transform duration-700 ease-out group-hover:scale-110`}
            />

            {/* Tarjetita flotante estilo Zoom Caption Reveal */}
            <div className="absolute inset-x-3 bottom-3 sm:inset-x-4 sm:bottom-4 flex justify-center">
              <div className="w-full max-w-[230px] bg-white/95 backdrop-blur-xs border border-stone-200/80 rounded-xl px-3 py-2.5 sm:px-4 sm:py-3 shadow-lg text-center transition-all duration-300 group-hover:-translate-y-1 group-hover:border-yolk-500">
                <span className="block font-serif text-xs sm:text-sm font-bold text-forest-900 leading-tight">
                  {panel.nombre}
                </span>
                <div className="grid grid-rows-[0fr] group-hover:grid-rows-[1fr] transition-[grid-template-rows] duration-300 ease-out">
                  <div className="overflow-hidden">
                    <span className="inline-flex items-center justify-center gap-1 text-[11px] font-semibold text-yolk-600 pt-1">
                      <span>Ver en catálogo</span>
                      <ArrowRight size={12} />
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
