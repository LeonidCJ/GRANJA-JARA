import Link from 'next/link';
import {
  ShoppingBag,
  ShieldCheck,
  MessagesSquare,
  UserRound,
} from 'lucide-react';
import ProductosDestacadosLive from '@/components/tienda/ProductosDestacadosLive';
import SectionHeading from '@/components/ui/SectionHeading';
import HeroCarrusel from '@/components/interactivo/HeroCarrusel';
import EggStats from '@/components/interactivo/EggStats';
import ComoTrabajamosInteractivo from '@/components/interactivo/ComoTrabajamosInteractivo';
import FranjaFotos from '@/components/interactivo/FranjaFotos';
import AppInstallShowcase from '@/components/interactivo/AppInstallShowcase';
import WaveDivider from '@/components/ui/WaveDivider';
import {
  CornerBotanicalLeaves,
  SoftFarmHills,
} from '@/components/ui/FarmDecorations';

export default function Home() {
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
          <div className="flex flex-col items-center sm:flex-row sm:items-end justify-between gap-4">
            <SectionHeading
              align="left"
              title="Qué ofrecemos"
              subtitle="Precios fijos en huevos e incubación, y cotización rápida en pollos ornamentales."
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
          <div className="flex flex-col items-center sm:flex-row sm:items-end justify-between gap-4">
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

      {/* 5. APP WEB INSTALABLE (PWA) CON MOCKUP INTERACTIVO */}
      <section
        aria-label="Instalar aplicación web de Granja Jara"
        className="relative py-14 sm:py-18 lg:py-22 px-4 sm:px-6 lg:px-8 bg-white border-y border-stone-200/70 overflow-hidden"
      >
        <CornerBotanicalLeaves
          side="right"
          className="hidden lg:block absolute -top-2 -right-4 w-36 z-0 opacity-65"
        />
        <div className="relative z-10">
          <AppInstallShowcase />
        </div>
      </section>

      {/* 6. SECCIÓN PROPIA DE CUENTA, PAGOS Y MENSAJERÍA EN LÍNEA + PAISAJE DE GRANJA */}
      <section className="relative pt-14 sm:pt-18 lg:pt-20 pb-32 sm:pb-40 lg:pb-44 px-4 sm:px-6 lg:px-8 bg-cream-100 overflow-hidden">
        <CornerBotanicalLeaves
          side="left"
          className="hidden sm:block absolute -top-2 -left-4 w-32 lg:w-40 z-0 opacity-85"
        />
        <CornerBotanicalLeaves
          side="right"
          className="hidden sm:block absolute -top-2 -right-4 w-32 lg:w-40 z-0 opacity-85"
        />

        <div className="max-w-5xl mx-auto relative z-10 text-center space-y-8">
          <SectionHeading
            align="center"
            title="Tu cuenta y"
            accent="pedidos en línea"
            subtitle="Sigue tus envíos paso a paso, valida tu Yape en privado y conversa directo desde cada pedido."
          />

          <div className="bg-white/95 rounded-3xl border border-stone-200/90 shadow-soft grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-stone-200 text-center">
            <div className="px-6 py-5 flex flex-col items-center gap-1.5">
              <ShoppingBag size={20} className="text-forest-700" aria-hidden="true" />
              <p className="font-serif text-lg font-bold text-forest-900">Compra o cotiza</p>
              <p className="text-xs text-stone-600 leading-relaxed">
                Paga directo los productos con precio fijo o solicita cotización de aves sin pagar aún.
              </p>
            </div>

            <div className="px-6 py-5 flex flex-col items-center gap-1.5">
              <ShieldCheck size={20} className="text-forest-700" aria-hidden="true" />
              <p className="font-serif text-lg font-bold text-forest-900">Pago por Yape</p>
              <p className="text-xs text-stone-600 leading-relaxed">
                Adjunta la captura de tu Yape en un espacio privado y recibe confirmación en tu cuenta.
              </p>
            </div>

            <div className="px-6 py-5 flex flex-col items-center gap-1.5">
              <MessagesSquare size={20} className="text-yolk-700" aria-hidden="true" />
              <p className="font-serif text-lg font-bold text-forest-900">Chat en tu pedido</p>
              <p className="text-xs text-stone-600 leading-relaxed">
                Coordina edad, plumaje o agencia de recojo sin salir de tu solicitud.
              </p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-1">
            <Link
              href="/cuenta"
              className="btn-sheen w-full sm:w-auto min-h-[48px] inline-flex items-center justify-center gap-2 bg-forest-900 hover:bg-forest-800 text-white px-7 py-3 rounded-xl font-bold text-sm shadow-soft"
            >
              <UserRound size={17} className="text-yolk-500" aria-hidden="true" />
              <span>Abrir o crear mi cuenta</span>
            </Link>
            <Link
              href="/catalogo"
              className="btn-sheen w-full sm:w-auto min-h-[48px] inline-flex items-center justify-center gap-2 bg-yolk-500 hover:bg-yolk-600 text-forest-900 px-7 py-3 rounded-xl font-bold text-sm shadow-vibrant"
            >
              <ShoppingBag size={17} aria-hidden="true" />
              <span>Explorar catálogo</span>
            </Link>
          </div>
        </div>

        {/* Paisaje ilustrado reconocible: cerco, gallina y montañas verdes sin rendija */}
        <SoftFarmHills className="absolute bottom-0 inset-x-0 z-0" />

        {/* Ola verde bosque superpuesta sin cortes hacia el Footer */}
        <WaveDivider fillClass="fill-forest-900" className="absolute bottom-0 inset-x-0 z-10 -mb-px" />
      </section>
    </div>
  );
}
