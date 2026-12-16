import Link from 'next/link';
import { MessageCircle, Home as HomeIcon, ShieldCheck, Wind, ArrowRight, Sprout } from 'lucide-react';
import ProductCard from '@/components/tienda/ProductCard';
import { PRODUCTOS } from '@/data/productos';
import { getWhatsAppUrl } from '@/data/site';

export default function Home() {
  const destacados = PRODUCTOS.filter((p) => p.destacado);
  const whatsappUrl = getWhatsAppUrl(
    'Hola Granja Jara, quisiera consultar por los productos disponibles esta semana.'
  );

  const pilares = [
    {
      icon: HomeIcon,
      title: 'Espacios separados',
      desc: 'Un ambiente dedicado para nuestras gallinas y otro aparte para la incubadora.',
    },
    {
      icon: ShieldCheck,
      title: 'Alimento especial y vacunas',
      desc: 'Comida formulada para aves y aplicación de sus vacunas correspondientes.',
    },
    {
      icon: Wind,
      title: 'Entorno tranquilo',
      desc: 'Ubicados en un pueblo con poca contaminación y atención familiar directa.',
    },
  ];

  return (
    <div className="bg-cream-100 min-h-screen">
      {/* 1. HERO CENTRADO Y LIMPIO */}
      <section className="bg-forest-900 pt-28 pb-16 sm:pt-36 sm:pb-24 px-4 sm:px-6 lg:px-8 text-center">
        <div className="max-w-3xl mx-auto space-y-6">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 border border-white/15 text-yolk-500 text-xs font-semibold uppercase tracking-widest">
            <Sprout size={14} />
            <span>Crianza avícola familiar</span>
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-serif text-white leading-[1.12]">
            Aves Brahma y huevos frescos de nuestra{' '}
            <span className="text-yolk-500 italic">granja</span>.
          </h1>

          <p className="text-base sm:text-lg text-sage-100/90 max-w-xl mx-auto leading-relaxed">
            Huevos fértiles, huevos de consumo y ejemplares criados con alimento especial, vacunación y trato directo.
          </p>

          <div className="flex flex-col sm:flex-row justify-center gap-3 pt-2">
            <Link
              href="/catalogo"
              className="min-h-[46px] inline-flex items-center justify-center gap-2 bg-yolk-500 hover:bg-yolk-600 text-forest-900 px-7 py-3 rounded-xl font-semibold text-sm transition-colors"
            >
              <span>Ver productos</span>
              <ArrowRight size={16} />
            </Link>
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[46px] inline-flex items-center justify-center gap-2 border border-white/25 hover:border-yolk-500 text-white px-7 py-3 rounded-xl font-medium text-sm transition-colors"
            >
              <MessageCircle size={16} />
              <span>Consultar por WhatsApp</span>
            </a>
          </div>
        </div>
      </section>

      {/* 2. PRODUCTOS DESTACADOS */}
      <section className="py-12 sm:py-16 lg:py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto space-y-10">
          <div className="text-center max-w-xl mx-auto space-y-2">
            <p className="text-xs font-semibold uppercase tracking-widest text-yolk-600">
              Catálogo
            </p>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-serif text-forest-900">
              Lo que vendemos
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {destacados.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>

          <div className="text-center">
            <Link
              href="/catalogo"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-forest-900 hover:text-yolk-600 transition-colors border-b-2 border-yolk-500 pb-0.5"
            >
              <span>Ver todos los productos ({PRODUCTOS.length})</span>
              <ArrowRight size={15} />
            </Link>
          </div>
        </div>
      </section>

      {/* 3. CÓMO TRABAJAMOS */}
      <section className="py-12 sm:py-16 lg:py-20 px-4 sm:px-6 lg:px-8 bg-white border-y border-stone-200/70">
        <div className="max-w-6xl mx-auto space-y-10">
          <div className="text-center max-w-xl mx-auto space-y-2">
            <p className="text-xs font-semibold uppercase tracking-widest text-yolk-600">
              Nuestra granja
            </p>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-serif text-forest-900">
              Cómo trabajamos
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {pilares.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="p-6 sm:p-7 rounded-2xl bg-cream-100 border border-stone-200/80 flex flex-col items-center text-center space-y-3"
                >
                  <div className="w-12 h-12 rounded-xl bg-white border border-stone-200 flex items-center justify-center text-forest-900">
                    <Icon size={22} strokeWidth={1.8} />
                  </div>
                  <h3 className="text-lg font-serif text-forest-900">
                    {item.title}
                  </h3>
                  <p className="text-sm text-stone-600 leading-relaxed max-w-xs">
                    {item.desc}
                  </p>
                </div>
              );
            })}
          </div>

          <div className="text-center">
            <Link
              href="/aves"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-forest-900 hover:text-yolk-600 transition-colors border-b-2 border-yolk-500 pb-0.5"
            >
              <span>Conoce nuestras aves</span>
              <ArrowRight size={15} />
            </Link>
          </div>
        </div>
      </section>

      {/* 4. CTA FINAL CENTRADO */}
      <section className="py-12 sm:py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto bg-forest-900 rounded-2xl sm:rounded-3xl p-8 sm:p-12 text-center space-y-6">
          <div className="space-y-2 max-w-xl mx-auto">
            <h2 className="text-2xl sm:text-3xl font-serif text-white">
              ¿Quieres consultar disponibilidad o precios?
            </h2>
            <p className="text-sm sm:text-base text-sage-100/85">
              Escríbenos por WhatsApp y coordinamos tu pedido o entrega directamente.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row justify-center gap-3">
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[44px] inline-flex items-center justify-center gap-2 bg-yolk-500 hover:bg-yolk-600 text-forest-900 px-6 py-2.5 rounded-xl font-semibold text-sm transition-colors"
            >
              <MessageCircle size={17} />
              <span>Escribir por WhatsApp</span>
            </a>
            <Link
              href="/contacto"
              className="min-h-[44px] inline-flex items-center justify-center border border-white/25 hover:border-yolk-500 text-white px-6 py-2.5 rounded-xl font-medium text-sm transition-colors"
            >
              Contacto
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
