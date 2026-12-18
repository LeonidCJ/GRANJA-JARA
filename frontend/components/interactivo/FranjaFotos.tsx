import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';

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
            <div className="absolute inset-0 bg-gradient-to-t from-forest-900/85 via-forest-900/20 to-transparent opacity-80 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity duration-300 flex flex-col items-center justify-end p-4 text-center">
              <span className="font-serif text-sm sm:text-base text-white font-semibold inline-flex items-center gap-1">
                <span>{panel.nombre}</span>
                <ArrowUpRight size={15} className="text-yolk-500" />
              </span>
              <span className="text-[11px] text-yolk-500 font-medium">
                Ver en catálogo
              </span>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
