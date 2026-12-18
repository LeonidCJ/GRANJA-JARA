import type { Metadata } from 'next';
import { ShoppingBag } from 'lucide-react';
import CatalogoGrid from '@/components/tienda/CatalogoGrid';
import BannerConsulta from '@/components/ui/BannerConsulta';
import PageHeader from '@/components/ui/PageHeader';
import { PRODUCTOS } from '@/data/productos';

export const metadata: Metadata = {
  title: 'Productos y Servicios',
  description:
    'Venta de huevos, pollos ornamentales y servicio de incubación en Granja Jara. Envíos en Amazonas (establecimiento y ETSA) y Lima (Framel).',
};

export default function CatalogoPage() {
  return (
    <div className="min-h-screen bg-cream-100">
      <PageHeader
        eyebrow="Catálogo"
        icon={<ShoppingBag size={14} aria-hidden="true" />}
        title="Productos y servicios"
        description="Pollos de 6 razas, huevos fértiles, huevos de consumo y servicio de incubación. Consulta disponibilidad y precios por WhatsApp."
        waveFillClass="fill-cream-100"
      />

      {/* Catálogo */}
      <section className="py-12 sm:py-16 px-4 sm:px-6 lg:px-8" aria-label="Listado de productos y servicios">
        <div className="max-w-7xl mx-auto">
          <CatalogoGrid productos={PRODUCTOS} />
        </div>
      </section>

      {/* Banner de cierre continuo a pantalla completa */}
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
