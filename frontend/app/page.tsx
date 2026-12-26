import Link from 'next/link';
import { MapPin, Truck, MessageCircle, ShoppingBag } from 'lucide-react';
import ProductosDestacadosLive from '@/components/tienda/ProductosDestacadosLive';
import SectionHeading from '@/components/ui/SectionHeading';
import HeroCarrusel from '@/components/interactivo/HeroCarrusel';
import EggStats from '@/components/interactivo/EggStats';
import ComoTrabajamosInteractivo from '@/components/interactivo/ComoTrabajamosInteractivo';
import FranjaFotos from '@/components/interactivo/FranjaFotos';
import WaveDivider from '@/components/ui/WaveDivider';
import {
  CornerBotanicalLeaves,
  SoftFarmHills,
} from '@/components/ui/FarmDecorations';
import { getWhatsAppUrl } from '@/data/site';

export default function Home() {
  const whatsappUrl = getWhatsAppUrl(
    'Hola Granja Jara, quisiera consultar disponibilidad de huevos, pollos ornamentales o servicio de incubación.'
  );

  return (
    <div className="bg-cream-100 min-h-screen">
      {/* 1. HERO CON FOTO REAL EN PLANO ABIERTO Y RAMAS BOTÁNICAS */}
      <HeroCarrusel />

      {/* 2. PRODUCTOS Y SERVICIOS DESTACADOS */}
      <section className="relative py-12 sm:py-16 lg:py-20 px-4 sm:px-6 lg:px-8 overflow-hidden">
        <CornerBotanicalLeaves
          side="right"
          className="hidden lg:block absolute -top-2 -right-4 w-36 z-0 opacity-75"
        />

        <div className="max-w-7xl mx-auto relative z-10 space-y-10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <SectionHeading
              align="left"
              title="Qué ofrecemos"
              subtitle="Huevos, aves ornamentales y servicio de incubación."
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
      <section className="relative py-12 sm:py-16 lg:py-20 px-4 sm:px-6 lg:px-8 bg-white border-y border-stone-200/70 overflow-hidden">
        <CornerBotanicalLeaves
          side="left"
          className="hidden lg:block absolute -top-2 -left-4 w-36 z-0 opacity-70"
        />

        <div className="max-w-7xl mx-auto relative z-10 space-y-12 lg:space-y-14">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <SectionHeading
              align="left"
              title="Cómo trabajamos"
              subtitle="Explora nuestras instalaciones, alimentación y entregas."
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

      {/* 5. CIERRE COMPACTO DE ENVÍOS Y CONTACTO DIRECTO (sin repetir el catálogo) */}
      <section className="relative py-14 sm:py-18 lg:py-20 px-4 sm:px-6 lg:px-8 bg-cream-100 overflow-hidden">
        <CornerBotanicalLeaves
          side="left"
          className="hidden sm:block absolute -top-2 -left-4 w-32 lg:w-40 z-0 opacity-85"
        />
        <CornerBotanicalLeaves
          side="right"
          className="hidden sm:block absolute -top-2 -right-4 w-32 lg:w-40 z-0 opacity-85"
        />

        <div className="max-w-5xl mx-auto relative z-10 text-center space-y-8 pb-4">
          <SectionHeading
            align="center"
            title="Realizamos envíos a"
            accent="Amazonas y Lima"
            subtitle="Pide en línea con Yape o transferencia, o coordina directamente por WhatsApp."
          />

          <div className="bg-white/95 rounded-3xl border border-stone-200/90 shadow-soft grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-stone-200 text-center">
            <div className="px-6 py-5 flex flex-col items-center gap-1.5">
              <MapPin size={19} className="text-forest-700" aria-hidden="true" />
              <p className="font-serif text-lg font-bold text-forest-900">Jumbilla</p>
              <p className="text-xs text-stone-600">Retiro en el establecimiento</p>
            </div>

            <div className="px-6 py-5 flex flex-col items-center gap-1.5">
              <Truck size={19} className="text-forest-700" aria-hidden="true" />
              <p className="font-serif text-lg font-bold text-forest-900">ETSA</p>
              <p className="text-xs text-stone-600">Envíos dentro de Amazonas</p>
            </div>

            <div className="px-6 py-5 flex flex-col items-center gap-1.5">
              <Truck size={19} className="text-yolk-700" aria-hidden="true" />
              <p className="font-serif text-lg font-bold text-forest-900">Framel</p>
              <p className="text-xs text-stone-600">Envíos hacia Lima</p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-1">
            <Link
              href="/catalogo"
              className="btn-sheen w-full sm:w-auto min-h-[48px] inline-flex items-center justify-center gap-2 bg-forest-900 hover:bg-forest-800 text-white px-7 py-3 rounded-xl font-bold text-sm shadow-soft"
            >
              <ShoppingBag size={17} className="text-yolk-500" aria-hidden="true" />
              <span>Ir al catálogo y pedir</span>
            </Link>
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-sheen w-full sm:w-auto min-h-[48px] inline-flex items-center justify-center gap-2 bg-yolk-500 hover:bg-yolk-600 text-forest-900 px-7 py-3 rounded-xl font-bold text-sm shadow-vibrant"
            >
              <MessageCircle size={17} aria-hidden="true" />
              <span>Consultar por WhatsApp</span>
            </a>
          </div>
        </div>

        <SoftFarmHills className="absolute bottom-0 inset-x-0 z-0" />
      </section>

      <WaveDivider fillClass="fill-forest-900" className="bg-cream-100 -mb-px" />
    </div>
  );
}
