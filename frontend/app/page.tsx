import Link from 'next/link';
import ProductosDestacadosLive from '@/components/tienda/ProductosDestacadosLive';
import SectionHeading from '@/components/ui/SectionHeading';
import HeroCarrusel from '@/components/interactivo/HeroCarrusel';
import EggStats from '@/components/interactivo/EggStats';
import ComoTrabajamosInteractivo from '@/components/interactivo/ComoTrabajamosInteractivo';
import FranjaFotos from '@/components/interactivo/FranjaFotos';
import CotizadorRapido from '@/components/interactivo/CotizadorRapido';
import WaveDivider from '@/components/ui/WaveDivider';

export default function Home() {
  return (
    <div className="bg-cream-100 min-h-screen">
      {/* 1. HERO CON FOTO DE FONDO Y VELO VERDE */}
      <HeroCarrusel />

      {/* 2. PRODUCTOS Y SERVICIOS DESTACADOS */}
      <section className="py-12 sm:py-16 lg:py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto space-y-10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <SectionHeading
              align="left"
              title="Qué ofrecemos"
              subtitle="Huevos fértiles y de consumo, aves ornamentales y servicio de incubación desde Jumbilla."
            />
            <Link
              href="/catalogo"
              className="link-editorial text-sm sm:text-base font-semibold text-forest-900 hover:text-yolk-700 shrink-0 w-fit"
            >
              Ver todas las razas y productos
            </Link>
          </div>

          <ProductosDestacadosLive />
        </div>
      </section>

      {/* 3. CIFRAS REALES + VITRINA INTERACTIVA "CÓMO TRABAJAMOS" */}
      <section className="py-12 sm:py-16 lg:py-20 px-4 sm:px-6 lg:px-8 bg-white border-y border-stone-200/70">
        <div className="max-w-7xl mx-auto space-y-12 lg:space-y-14">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <SectionHeading
              align="left"
              title="Cómo trabajamos"
              subtitle="Selecciona cada área para conocer nuestras instalaciones, alimentación y modalidad de entregas."
            />
            <Link
              href="/nosotros"
              className="link-editorial text-sm sm:text-base font-semibold text-forest-900 hover:text-yolk-700 shrink-0 w-fit"
            >
              Conoce nuestra historia y ubicación
            </Link>
          </div>

          <EggStats />

          <ComoTrabajamosInteractivo />
        </div>
      </section>

      {/* 4. FRANJA FOTOGRÁFICA DE BORDE A BORDE */}
      <FranjaFotos />

      {/* 5. ARMADOR RÁPIDO DE PEDIDO */}
      <section className="py-12 sm:py-16 lg:py-20 px-4 sm:px-6 lg:px-8 bg-cream-100">
        <div className="max-w-7xl mx-auto">
          <CotizadorRapido />
        </div>
      </section>

      <WaveDivider fillClass="fill-forest-900" className="bg-cream-100 -mb-px" />
    </div>
  );
}
