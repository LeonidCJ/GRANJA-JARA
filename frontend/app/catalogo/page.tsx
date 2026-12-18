import type { Metadata } from 'next';
import { ShoppingBag } from 'lucide-react';
import CatalogoGrid from '@/components/tienda/CatalogoGrid';
import BannerConsulta from '@/components/ui/BannerConsulta';
import WaveDivider from '@/components/ui/WaveDivider';
import { PRODUCTOS } from '@/data/productos';

export const metadata: Metadata = {
  title: 'Productos y Servicios',
  description:
    'Venta de huevos, pollos de raza y servicio de incubación en Granja Jara. Envíos en Amazonas (establecimiento y ETSA) y Lima (Framel).',
};

export default function CatalogoPage() {
  return (
    <div className="min-h-screen bg-cream-100">
      {/* Encabezado editorial limpio (sin repetir fotos del catálogo) */}
      <section className="relative bg-gradient-to-b from-forest-900 via-forest-900 to-[#1f3f29] pt-28 pb-20 sm:pt-32 sm:pb-24 lg:pt-36 lg:pb-28 px-4 sm:px-6 lg:px-8 text-center overflow-hidden">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[38rem] h-[20rem] rounded-full bg-yolk-500/10 blur-3xl" />
          <div className="hidden md:block absolute -left-24 top-1/2 -translate-y-1/2 w-72 h-72 rounded-full border border-yolk-500/12" />
          <div className="hidden md:block absolute -right-24 top-1/2 -translate-y-1/2 w-72 h-72 rounded-full border border-yolk-500/12" />
        </div>
        <div className="max-w-3xl mx-auto space-y-3.5 animate-slide-up relative z-10">
          <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/8 border border-yolk-500/35 text-yolk-500 text-xs sm:text-sm font-semibold uppercase tracking-widest">
            <ShoppingBag size={14} />
            <span>Catálogo</span>
          </div>
          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-serif text-white">
            Productos y servicios
          </h1>
          <p className="text-sm sm:text-base lg:text-lg text-sage-100/90 text-balance max-w-2xl mx-auto">
            Pollos de 6 razas, huevos fértiles, huevos de consumo y servicio de incubación. Consulta disponibilidad y precios por WhatsApp.
          </p>
        </div>
        <WaveDivider fillClass="fill-cream-100" className="absolute bottom-0 left-0 right-0 -mb-px z-10" />
      </section>

      {/* Catálogo */}
      <main className="py-12 sm:py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <CatalogoGrid productos={PRODUCTOS} />
        </div>
      </main>

      {/* Banner de cierre continuo a pantalla completa (se une al Footer sin cortes bruscos) */}
      <BannerConsulta
        topBgClass="bg-cream-100"
        titulo={
          <>
            ¿Buscas una raza específica o servicio de{' '}
            <span className="text-forest-700 font-medium italic">incubación</span>?
          </>
        }
        subtitulo="Escríbenos y te enviamos disponibilidad actualizada, fotos reales de nuestros ejemplares y precios según raza y cantidad."
        mensajeWhatsApp="Hola Granja Jara, quisiera consultar precios y disponibilidad de razas o del servicio de incubación."
      />
    </div>
  );
}
