import Link from 'next/link';
import {
  Home as HomeIcon,
  ShieldCheck,
  Truck,
  Thermometer,
  MapPin,
} from 'lucide-react';
import ProductosDestacadosLive from '@/components/tienda/ProductosDestacadosLive';
import SectionHeading from '@/components/ui/SectionHeading';
import HeroCarrusel from '@/components/interactivo/HeroCarrusel';
import EggStats from '@/components/interactivo/EggStats';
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
          <SectionHeading title="Qué ofrecemos" />

          <ProductosDestacadosLive />

          <div className="text-center">
            <Link
              href="/catalogo"
              className="inline-flex items-center text-sm sm:text-base font-semibold text-forest-900 hover:text-yolk-700 transition-colors border-b-2 border-yolk-500 pb-0.5"
            >
              Ver todas las razas y productos
            </Link>
          </div>
        </div>
      </section>

      {/* 3. CIFRAS REALES + COMPOSICIÓN EDITORIAL ABIERTA "CÓMO TRABAJAMOS" */}
      <section className="py-12 sm:py-16 lg:py-20 px-4 sm:px-6 lg:px-8 bg-white border-y border-stone-200/70">
        <div className="max-w-7xl mx-auto space-y-12 lg:space-y-14">
          <SectionHeading title="Cómo trabajamos" />

          <EggStats />

          {/* Composición abierta 2 columnas niveladas de principio a fin */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
            {/* Bloque protagonista izquierdo con altura igualada */}
            <div className="lg:col-span-5 p-7 sm:p-9 rounded-3xl bg-forest-900 text-white shadow-soft flex flex-col justify-between gap-8 h-full">
              <div className="space-y-5">
                <div className="w-12 h-12 rounded-2xl bg-yolk-500 text-forest-900 flex items-center justify-center">
                  <HomeIcon size={23} strokeWidth={2} aria-hidden="true" />
                </div>

                <div className="space-y-3">
                  <h3 className="text-2xl lg:text-3xl font-serif font-bold text-white leading-tight">
                    Espacios separados para aves e incubación
                  </h3>
                  <p className="text-sm lg:text-base text-sage-100/90 leading-relaxed">
                    Mantenemos un ambiente dedicado exclusivamente para nuestras gallinas y otro espacio aparte para la incubadora Brinsea Ova-Easy.
                  </p>
                </div>
              </div>

              <div className="pt-6 border-t border-white/15 grid grid-cols-2 gap-5 text-xs sm:text-sm">
                <div className="space-y-1.5">
                  <p className="font-bold text-yolk-500 flex items-center gap-1.5">
                    <HomeIcon size={15} aria-hidden="true" />
                    <span>Área de gallinas</span>
                  </p>
                  <p className="text-sage-200/85 leading-relaxed">
                    Espacio propio para crianza y postura diaria.
                  </p>
                </div>
                <div className="space-y-1.5">
                  <p className="font-bold text-yolk-500 flex items-center gap-1.5">
                    <Thermometer size={15} aria-hidden="true" />
                    <span>Incubadora aparte</span>
                  </p>
                  <p className="text-sage-200/85 leading-relaxed">
                    Ambiente independiente con control de tandas.
                  </p>
                </div>
              </div>
            </div>

            {/* Filas editoriales limpias sin cajas encerradas */}
            <div className="lg:col-span-7 divide-y divide-stone-200">
              <div className="pb-7 flex items-start gap-4 sm:gap-5">
                <span className="w-11 h-11 rounded-2xl bg-forest-50 text-forest-900 flex items-center justify-center shrink-0 mt-0.5">
                  <ShieldCheck size={22} strokeWidth={1.9} aria-hidden="true" />
                </span>
                <div className="space-y-1.5">
                  <h3 className="text-xl sm:text-2xl font-serif font-bold text-forest-900">
                    Alimento especial y vacunas al día
                  </h3>
                  <p className="text-sm sm:text-base text-stone-600 leading-relaxed max-w-xl">
                    Alimentamos a nuestras aves con comida especial formulada para su etapa y aplicamos las vacunas preventivas correspondientes, siempre con transparencia sobre nuestro manejo familiar.
                  </p>
                </div>
              </div>

              <div className="py-7 flex items-start gap-4 sm:gap-5">
                <span className="w-11 h-11 rounded-2xl bg-yolk-500/20 text-forest-900 flex items-center justify-center shrink-0 mt-0.5">
                  <Truck size={22} strokeWidth={1.9} aria-hidden="true" />
                </span>
                <div className="space-y-2">
                  <h3 className="text-xl sm:text-2xl font-serif font-bold text-forest-900">
                    Retiro local y envíos a Amazonas y Lima
                  </h3>
                  <p className="text-sm sm:text-base text-stone-600 leading-relaxed max-w-xl">
                    Atendemos retiros directos en nuestro establecimiento en Jumbilla, despachos dentro de Amazonas por ETSA y envíos hacia Lima mediante la empresa Framel.
                  </p>
                  <Link
                    href="/contacto"
                    className="inline-block text-sm font-semibold text-forest-900 hover:text-yolk-700 border-b border-yolk-500 pb-0.5 transition-colors"
                  >
                    Ver modalidades de envío y contacto
                  </Link>
                </div>
              </div>

              <div className="pt-7 flex items-start gap-4 sm:gap-5">
                <span className="w-11 h-11 rounded-2xl bg-cream-200 text-forest-900 flex items-center justify-center shrink-0 mt-0.5">
                  <MapPin size={22} strokeWidth={1.9} aria-hidden="true" />
                </span>
                <div className="space-y-1.5">
                  <h3 className="text-xl sm:text-2xl font-serif font-bold text-forest-900">
                    Ubicados en Jumbilla, Bongará, Amazonas
                  </h3>
                  <p className="text-sm sm:text-base text-stone-600 leading-relaxed max-w-xl">
                    Trabajamos desde un pueblo tranquilo con poca contaminación y atención directa de domingo a viernes, de 8:00 a.m. a 8:00 p.m.
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="text-center">
            <Link
              href="/nosotros"
              className="inline-flex items-center text-sm sm:text-base font-semibold text-forest-900 hover:text-yolk-700 transition-colors border-b-2 border-yolk-500 pb-0.5"
            >
              Conoce nuestra historia y ubicación
            </Link>
          </div>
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
