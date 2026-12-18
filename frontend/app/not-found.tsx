import Link from 'next/link';
import { ArrowLeft, ShoppingBag } from 'lucide-react';
import { FarmHouseEmblem } from '@/components/ui/FarmIcons';
import WaveDivider from '@/components/ui/WaveDivider';

export default function NotFound() {
  return (
    <div className="bg-cream-100 min-h-[75vh] flex flex-col justify-between pt-24">
      <section className="flex-1 flex items-center justify-center px-4 sm:px-6 lg:px-8 py-16 text-center">
        <div className="max-w-xl mx-auto space-y-6">
          <div className="w-40 h-40 mx-auto rounded-full overflow-hidden border-4 border-yolk-500/70 shadow-soft">
            <FarmHouseEmblem />
          </div>

          <div className="space-y-2.5">
            <p className="text-xs sm:text-sm font-semibold uppercase tracking-widest text-yolk-700">
              Error 404
            </p>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-serif font-bold text-forest-900">
              Página no encontrada
            </h1>
            <p className="text-sm sm:text-base text-stone-600 leading-relaxed text-balance">
              La dirección que buscaste no existe o fue movida. Puedes volver al inicio o revisar nuestros productos disponibles.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row justify-center gap-3 pt-2">
            <Link
              href="/"
              className="btn-sheen min-h-[46px] inline-flex items-center justify-center gap-2 bg-forest-900 hover:bg-forest-800 text-white px-6 py-3 rounded-xl font-semibold text-sm shadow-soft"
            >
              <ArrowLeft size={16} />
              <span>Volver al inicio</span>
            </Link>
            <Link
              href="/catalogo"
              className="btn-sheen min-h-[46px] inline-flex items-center justify-center gap-2 bg-white hover:bg-cream-200 border border-stone-300 text-forest-900 px-6 py-3 rounded-xl font-semibold text-sm"
            >
              <ShoppingBag size={16} className="text-yolk-700" />
              <span>Ver productos</span>
            </Link>
          </div>
        </div>
      </section>
      <WaveDivider fillClass="fill-forest-900" className="bg-cream-100 -mb-px" />
    </div>
  );
}
