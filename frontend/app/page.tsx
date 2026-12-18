import Link from 'next/link';
import {
  MessageCircle,
  Home as HomeIcon,
  ShieldCheck,
  Truck,
  ArrowRight,
  Thermometer,
  Check,
  MapPin,
} from 'lucide-react';
import ProductCard from '@/components/tienda/ProductCard';
import Reveal from '@/components/ui/Reveal';
import SectionHeading from '@/components/ui/SectionHeading';
import HeroCarrusel from '@/components/interactivo/HeroCarrusel';
import EggStats from '@/components/interactivo/EggStats';
import FranjaFotos from '@/components/interactivo/FranjaFotos';
import CotizadorRapido from '@/components/interactivo/CotizadorRapido';
import WaveDivider from '@/components/ui/WaveDivider';
import { PRODUCTOS } from '@/data/productos';
import { getWhatsAppUrl } from '@/data/site';

export default function Home() {
  const destacados = PRODUCTOS.filter((p) => p.destacado);
  const whatsappUrl = getWhatsAppUrl(
    'Hola Granja Jara, quisiera consultar por huevos, pollos o el servicio de incubación.'
  );

  return (
    <div className="bg-cream-100 min-h-screen">
      {/* 1. HERO CON FOTO DE FONDO, VELO VERDE Y SEPARADOR ORGÁNICO */}
      <HeroCarrusel />

      {/* 2. PRODUCTOS Y SERVICIOS DESTACADOS */}
      <section className="py-12 sm:py-16 lg:py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto space-y-10">
          <Reveal>
            <SectionHeading eyebrow="Catálogo" title="Qué" accent="ofrecemos" />
          </Reveal>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-7">
            {destacados.map((product, idx) => (
              <Reveal key={product.id} delay={idx * 90} className="h-full">
                <ProductCard product={product} />
              </Reveal>
            ))}
          </div>

          <Reveal delay={120}>
            <div className="text-center">
              <Link
                href="/catalogo"
                className="group inline-flex items-center gap-1.5 text-sm sm:text-base font-semibold text-forest-900 hover:text-yolk-700 transition-colors border-b-2 border-yolk-500 pb-0.5"
              >
                <span>Ver todas las razas y productos</span>
                <ArrowRight size={15} aria-hidden="true" className="transition-transform duration-200 group-hover:translate-x-1" />
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 3. CIFRAS REALES (HUEVOS) + BENTO GRID "CÓMO TRABAJAMOS" */}
      <section className="py-12 sm:py-16 lg:py-20 px-4 sm:px-6 lg:px-8 bg-white border-y border-stone-200/70">
        <div className="max-w-7xl mx-auto space-y-12 lg:space-y-14">
          <Reveal>
            <SectionHeading eyebrow="Nuestra granja" title="Cómo" accent="trabajamos" />
          </Reveal>

          <EggStats />

          {/* Bento Grid asimétrico en escritorio (sin repetir fotos) */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-5 lg:gap-6 items-stretch">
            {/* Tarjeta protagonista oscura: Espacios separados */}
            <Reveal delay={0} className="md:col-span-2 lg:col-span-5 h-full">
              <div className="relative h-full p-7 sm:p-8 lg:p-9 rounded-3xl bg-forest-900 text-white shadow-soft overflow-hidden flex flex-col items-center justify-between text-center gap-6 hover:-translate-y-1 transition-transform duration-300">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-16 -right-16 w-48 h-48 rounded-full bg-yolk-500/12 blur-2xl"
                />
                <div className="relative z-10 space-y-3 flex flex-col items-center">
                  <div className="w-13 h-13 rounded-2xl bg-yolk-500 text-forest-900 flex items-center justify-center shadow-sm">
                    <HomeIcon size={24} strokeWidth={1.9} aria-hidden="true" />
                  </div>
                  <p className="text-xs font-semibold uppercase tracking-widest text-yolk-500">
                    Organización interna
                  </p>
                  <h3 className="text-2xl lg:text-3xl font-serif font-bold text-white">
                    Espacios separados
                  </h3>
                  <p className="text-sm lg:text-base text-sage-100/90 leading-relaxed max-w-sm text-balance">
                    Un ambiente dedicado exclusivamente para nuestras gallinas y otro aparte para la incubadora.
                  </p>
                </div>

                <div className="relative z-10 grid grid-cols-2 gap-3 w-full max-w-sm">
                  <div className="rounded-2xl bg-white/8 border border-white/12 p-3.5 space-y-1">
                    <HomeIcon size={16} className="text-yolk-500 mx-auto" aria-hidden="true" />
                    <p className="text-xs font-semibold text-white">Área de gallinas</p>
                    <p className="text-[11px] text-sage-200/85">Crianza y postura</p>
                  </div>
                  <div className="rounded-2xl bg-white/8 border border-white/12 p-3.5 space-y-1">
                    <Thermometer size={16} className="text-yolk-500 mx-auto" aria-hidden="true" />
                    <p className="text-xs font-semibold text-white">Incubadora</p>
                    <p className="text-[11px] text-sage-200/85">Ambiente aparte</p>
                  </div>
                </div>
              </div>
            </Reveal>

            {/* Tarjeta central crema: Alimento y vacunas */}
            <Reveal delay={80} className="lg:col-span-4 h-full">
              <div className="group h-full p-7 sm:p-8 rounded-3xl bg-cream-100 border border-stone-200/90 hover:border-forest-300 hover:shadow-soft hover:-translate-y-1 transition-[transform,box-shadow,border-color] duration-300 flex flex-col items-center justify-between text-center gap-6">
                <div className="space-y-3 flex flex-col items-center">
                  <div className="w-13 h-13 rounded-2xl bg-white border border-stone-200 group-hover:bg-yolk-500 group-hover:border-yolk-500 flex items-center justify-center text-forest-900 transition-colors duration-300">
                    <ShieldCheck size={24} strokeWidth={1.8} aria-hidden="true" />
                  </div>
                  <p className="text-xs font-semibold uppercase tracking-widest text-yolk-700">
                    Cuidado diario
                  </p>
                  <h3 className="text-2xl font-serif font-bold text-forest-900">
                    Alimento especial y vacunas
                  </h3>
                  <p className="text-sm lg:text-base text-stone-600 leading-relaxed max-w-xs text-balance">
                    Comida formulada para aves y aplicación de sus vacunas preventivas correspondientes.
                  </p>
                </div>

                <ul className="w-full max-w-xs space-y-2 text-xs sm:text-sm font-medium text-forest-900">
                  <li className="flex items-center justify-center gap-2 bg-white border border-stone-200/80 rounded-xl px-3.5 py-2.5">
                    <Check size={14} className="text-yolk-700 shrink-0" aria-hidden="true" />
                    <span>Comida especial para aves</span>
                  </li>
                  <li className="flex items-center justify-center gap-2 bg-white border border-stone-200/80 rounded-xl px-3.5 py-2.5">
                    <Check size={14} className="text-yolk-700 shrink-0" aria-hidden="true" />
                    <span>Vacunación aplicada</span>
                  </li>
                </ul>
              </div>
            </Reveal>

            {/* Tarjeta derecha arena cálida: Envíos Amazonas y Lima */}
            <Reveal delay={160} className="lg:col-span-3 h-full">
              <div className="group h-full p-7 sm:p-8 rounded-3xl bg-cream-200 border border-stone-200/90 hover:border-yolk-500/70 hover:shadow-soft hover:-translate-y-1 transition-[transform,box-shadow,border-color] duration-300 flex flex-col items-center justify-between text-center gap-5">
                <div className="space-y-3 flex flex-col items-center">
                  <div className="w-13 h-13 rounded-2xl bg-forest-900 text-yolk-500 flex items-center justify-center shadow-xs">
                    <Truck size={23} strokeWidth={1.8} aria-hidden="true" />
                  </div>
                  <p className="text-xs font-semibold uppercase tracking-widest text-yolk-700">
                    Cobertura
                  </p>
                  <h3 className="text-xl lg:text-2xl font-serif font-bold text-forest-900">
                    Envíos seguros
                  </h3>
                </div>

                <ul className="w-full space-y-2 text-xs font-semibold text-forest-900">
                  <li className="flex items-center justify-center gap-1.5 bg-white/90 border border-stone-200/80 rounded-xl px-3 py-2">
                    <MapPin size={13} className="text-yolk-700 shrink-0" aria-hidden="true" />
                    <span>Jumbilla · Local</span>
                  </li>
                  <li className="flex items-center justify-center gap-1.5 bg-white/90 border border-stone-200/80 rounded-xl px-3 py-2">
                    <Truck size={13} className="text-yolk-700 shrink-0" aria-hidden="true" />
                    <span>Amazonas · ETSA</span>
                  </li>
                  <li className="flex items-center justify-center gap-1.5 bg-white/90 border border-stone-200/80 rounded-xl px-3 py-2">
                    <Truck size={13} className="text-yolk-700 shrink-0" aria-hidden="true" />
                    <span>Lima · Framel</span>
                  </li>
                </ul>

                <Link
                  href="/contacto"
                  className="inline-flex items-center gap-1 text-xs font-bold text-forest-900 hover:text-yolk-700 transition-colors"
                >
                  <span>Ver detalles</span>
                  <ArrowRight size={13} aria-hidden="true" className="transition-transform group-hover:translate-x-0.5" />
                </Link>
              </div>
            </Reveal>
          </div>

          <Reveal delay={120}>
            <div className="text-center">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex items-center gap-1.5 text-sm sm:text-base font-semibold text-forest-900 hover:text-yolk-700 transition-colors border-b-2 border-yolk-500 pb-0.5"
              >
                <MessageCircle size={16} aria-hidden="true" />
                <span>Consultar directamente por WhatsApp</span>
              </a>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 4. FRANJA FOTOGRÁFICA DE BORDE A BORDE */}
      <FranjaFotos />

      {/* 5. ARMADOR RÁPIDO DE CONSULTA (ancho completo de la grilla max-w-7xl) */}
      <section className="py-12 sm:py-16 lg:py-20 px-4 sm:px-6 lg:px-8 bg-cream-100">
        <div className="max-w-7xl mx-auto">
          <Reveal>
            <CotizadorRapido />
          </Reveal>
        </div>
      </section>

      <WaveDivider fillClass="fill-forest-900" className="bg-cream-100 -mb-px" />
    </div>
  );
}
