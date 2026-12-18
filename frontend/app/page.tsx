import Link from 'next/link';
import { MessageCircle, Home as HomeIcon, ShieldCheck, Truck, ArrowRight } from 'lucide-react';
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

  const pilares = [
    {
      icon: HomeIcon,
      title: 'Espacios separados',
      desc: 'Un ambiente para nuestras gallinas y otro aparte para la incubadora.',
    },
    {
      icon: ShieldCheck,
      title: 'Alimento especial y vacunas',
      desc: 'Comida formulada para aves y aplicación de sus vacunas correspondientes.',
    },
    {
      icon: Truck,
      title: 'Envíos Amazonas y Lima',
      desc: 'En Amazonas en el establecimiento y por ETSA; a Lima por empresa Framel.',
    },
  ];

  return (
    <div className="bg-cream-100 min-h-screen">
      {/* 1. HERO CON FOTO DE FONDO, VELO VERDE Y SEPARADOR ORGÁNICO */}
      <HeroCarrusel />

      {/* 2. PRODUCTOS Y SERVICIOS DESTACADOS */}
      <section className="py-12 sm:py-16 lg:py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto space-y-10">
          <Reveal>
            <SectionHeading eyebrow="Catálogo" title="Qué" accent="ofrecemos" watermark />
          </Reveal>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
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
                className="group inline-flex items-center gap-1.5 text-sm font-semibold text-forest-900 hover:text-yolk-600 transition-colors border-b-2 border-yolk-500 pb-0.5"
              >
                <span>Ver todas las razas y productos</span>
                <ArrowRight size={15} className="transition-transform duration-200 group-hover:translate-x-1" />
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 3. TARJETAS EN FORMA DE HUEVO (CIFRAS REALES) + CÓMO TRABAJAMOS */}
      <section className="py-12 sm:py-16 lg:py-20 px-4 sm:px-6 lg:px-8 bg-white border-y border-stone-200/70">
        <div className="max-w-7xl mx-auto space-y-12">
          <Reveal>
            <SectionHeading eyebrow="Nuestra granja" title="Cómo" accent="trabajamos" watermark />
          </Reveal>

          <EggStats />

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {pilares.map((item, idx) => {
              const Icon = item.icon;
              return (
                <Reveal key={item.title} delay={idx * 90} className="h-full">
                  <div className="group h-full p-6 sm:p-7 rounded-2xl bg-cream-100 border border-stone-200/80 hover:border-forest-300 hover:shadow-soft hover:-translate-y-1 transition-all duration-300 flex flex-col items-center text-center space-y-3">
                    <div className="w-12 h-12 rounded-xl bg-white border border-stone-200 group-hover:bg-yolk-500 group-hover:border-yolk-500 flex items-center justify-center text-forest-900 transition-colors duration-300">
                      <Icon size={22} strokeWidth={1.8} />
                    </div>
                    <h3 className="text-lg lg:text-xl font-serif font-bold text-forest-900">
                      {item.title}
                    </h3>
                    <p className="text-sm lg:text-base text-stone-600 leading-relaxed max-w-sm">
                      {item.desc}
                    </p>
                  </div>
                </Reveal>
              );
            })}
          </div>

          <Reveal delay={120}>
            <div className="text-center">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex items-center gap-1.5 text-sm font-semibold text-forest-900 hover:text-yolk-600 transition-colors border-b-2 border-yolk-500 pb-0.5"
              >
                <MessageCircle size={15} />
                <span>Consultar directamente por WhatsApp</span>
              </a>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 4. FRANJA FOTOGRÁFICA DE BORDE A BORDE */}
      <FranjaFotos />

      {/* 5. ARMADOR RÁPIDO DE CONSULTA (ancho completo de la grilla max-w-6xl) */}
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
