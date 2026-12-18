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
      {/* Encabezado fotográfico centrado con separador orgánico */}
      <section className="relative bg-forest-900 pt-28 pb-20 sm:pt-32 sm:pb-24 px-4 sm:px-6 lg:px-8 text-center overflow-hidden">
        <div aria-hidden="true" className="absolute inset-0">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/hero/hero-granja.jpg"
            alt=""
            className="w-full h-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-forest-900/88 via-forest-900/78 to-forest-900/94" />
        </div>
        <div className="max-w-2xl mx-auto space-y-3 animate-slide-up relative z-10">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-forest-900/60 backdrop-blur-xs border border-yolk-500/35 text-yolk-500 text-xs font-semibold uppercase tracking-widest">
            <ShoppingBag size={13} />
            <span>Catálogo</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-serif text-white">
            Productos y servicios
          </h1>
          <p className="text-sm sm:text-base text-sage-100/95 text-balance">
            Pollos de 6 razas, huevos fértiles, huevos de consumo y servicio de incubación. Consulta disponibilidad y precios por WhatsApp.
          </p>
        </div>
        <WaveDivider fillClass="fill-cream-100" className="absolute bottom-0 left-0 right-0 -mb-px z-10" />
      </section>

      {/* Catálogo */}
      <main className="py-10 sm:py-14 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto">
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
