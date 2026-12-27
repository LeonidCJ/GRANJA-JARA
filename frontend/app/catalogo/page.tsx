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
        description="Agrega huevos e incubación con precio fijo al carrito o solicita cotización directa para nuestras 6 razas de pollos ornamentales."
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
        titulo="¿Buscas una edad o color específico?"
        subtitulo="Escríbenos y te compartimos disponibilidad actual y fotos recientes de nuestros ejemplares en Jumbilla."
        mensajeWhatsApp="Hola Granja Jara, quisiera consultar disponibilidad y fotos recientes de sus aves ornamentales o del servicio de incubación."
      />
    </div>
  );
}
