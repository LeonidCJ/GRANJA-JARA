import type { Metadata } from 'next';
import CatalogoGrid from '@/components/tienda/CatalogoGrid';
import Reveal from '@/components/ui/Reveal';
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
      {/* Encabezado centrado con separador orgánico */}
      <section className="relative bg-forest-900 pt-24 pb-16 sm:pt-28 sm:pb-20 px-4 sm:px-6 lg:px-8 text-center overflow-hidden">
        <div className="max-w-2xl mx-auto space-y-2 animate-slide-up relative z-10">
          <p className="text-xs font-semibold uppercase tracking-widest text-yolk-500">
            Catálogo
          </p>
          <h1 className="text-3xl sm:text-5xl font-serif text-white">
            Productos y servicios
          </h1>
          <p className="text-sm sm:text-base text-sage-100/90">
            Pollos de 6 razas, huevos fértiles, huevos de consumo y servicio de incubación. Consulta disponibilidad y precios por WhatsApp.
          </p>
        </div>
        <WaveDivider fillClass="fill-cream-100" className="absolute bottom-0 left-0 right-0 -mb-px" />
      </section>

      {/* Catálogo */}
      <main className="py-10 sm:py-14 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto">
          <CatalogoGrid productos={PRODUCTOS} />
        </div>
      </main>

      {/* Banner de cierre estilo boutique */}
      <section className="pb-14 sm:pb-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto">
          <Reveal>
            <BannerConsulta
              titulo={
                <>
                  ¿Buscas una raza específica o servicio de{' '}
                  <span className="text-yolk-500 italic">incubación</span>?
                </>
              }
              subtitulo="Escríbenos y te enviamos disponibilidad actualizada, fotos reales de nuestros ejemplares y precios según raza y cantidad."
              mensajeWhatsApp="Hola Granja Jara, quisiera consultar precios y disponibilidad de razas o del servicio de incubación."
            />
          </Reveal>
        </div>
      </section>
    </div>
  );
}
