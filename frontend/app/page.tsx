import Link from 'next/link';
import { MessageCircle, Home as HomeIcon, ShieldCheck, Wind, Check } from 'lucide-react';
import ProductCard from '@/components/tienda/ProductCard';
import { HeroFarmEmblem, BrahmaBirdEmblem } from '@/components/ui/FarmIcons';
import { PRODUCTOS } from '@/data/productos';
import { getWhatsAppUrl } from '@/data/site';

export default function Home() {
  const destacados = PRODUCTOS.filter((p) => p.destacado);
  const whatsappUrl = getWhatsAppUrl(
    'Hola Granja Jara, quisiera recibir información sobre los productos disponibles esta semana.'
  );

  const pilares = [
    {
      icon: HomeIcon,
      title: 'Espacios Diferenciados',
      desc: 'Contamos con un espacio dedicado para nuestras gallinas y un ambiente aparte para la incubadora.',
    },
    {
      icon: ShieldCheck,
      title: 'Alimento y Vacunas',
      desc: 'Nuestras aves reciben comida especial para su crianza y cuentan con sus vacunas aplicadas.',
    },
    {
      icon: Wind,
      title: 'Entorno Tranquilo',
      desc: 'Ubicados en un pueblo con poca contaminación, lejos del ruido y el movimiento de la ciudad.',
    },
  ];

  return (
    <div className="bg-cream-100 min-h-screen">
      {/* 1. HERO SECTION - Mobile First */}
      <section className="relative pt-24 pb-16 sm:pt-32 sm:pb-24 lg:min-h-[88vh] lg:flex lg:items-center px-4 sm:px-6 lg:px-10 overflow-hidden bg-forest-900">
        <div className="max-w-7xl mx-auto w-full grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16 items-center relative z-10">
          <div className="space-y-6 sm:space-y-7 animate-slide-up">
            <div className="space-y-4">
              <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-yolk-500/15 text-yolk-500 text-xs font-semibold uppercase tracking-wider border border-yolk-500/30">
                <span className="w-2 h-2 bg-yolk-500 rounded-full animate-pulse"></span>
                Crianza Avícola Familiar
              </span>
              <h1 className="text-4xl sm:text-6xl lg:text-7xl font-serif text-white leading-[1.12]">
                Aves de raza y huevos de nuestra{' '}
                <span className="text-yolk-500 italic">granja</span>.
              </h1>
              <p className="text-base sm:text-lg lg:text-xl text-sage-100/95 max-w-xl leading-relaxed">
                Criamos aves de raza Brahma en un pueblo tranquilo con poca contaminación. Contamos con espacio propio para nuestras gallinas, área de incubación, comida especial y vacunación.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-3.5 sm:gap-4 pt-2">
              <Link
                href="/catalogo"
                className="min-h-[48px] bg-yolk-500 hover:bg-yolk-600 text-forest-900 px-8 py-3.5 rounded-full font-bold shadow-vibrant transition-all text-center text-sm sm:text-base tracking-wide flex items-center justify-center"
              >
                Ver Productos
              </Link>
              <Link
                href="/nosotros"
                className="min-h-[48px] border-2 border-white/25 hover:border-yolk-500 text-white px-8 py-3.5 rounded-full font-semibold transition-all text-center text-sm sm:text-base tracking-wide flex items-center justify-center"
              >
                Cómo Trabajamos
              </Link>
            </div>
          </div>

          <div className="hidden lg:block relative animate-slide-up">
            <div className="relative z-10 w-full max-w-lg mx-auto aspect-square rounded-[3rem] border-8 border-white/10 overflow-hidden shadow-2xl bg-forest-800">
              <HeroFarmEmblem />
            </div>
            <div className="absolute -bottom-5 -right-2 w-36 h-36 bg-yolk-500 rounded-full -z-10 opacity-80 shadow-vibrant"></div>
          </div>
        </div>
      </section>

      {/* 2. PILARES - Mobile First */}
      <section className="relative z-20 -mt-8 sm:-mt-12 lg:-mt-14 max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6 lg:gap-8">
        {pilares.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.title}
              className="bg-white p-6 sm:p-8 rounded-farm shadow-soft border-b-4 border-yolk-500 flex flex-col items-start sm:items-center sm:text-center space-y-3 sm:space-y-4 hover:-translate-y-1 transition-all group"
            >
              <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-forest-50 border border-forest-100 flex items-center justify-center text-forest-900 group-hover:bg-yolk-500 group-hover:border-yolk-500 transition-colors">
                <Icon size={24} strokeWidth={1.8} />
              </div>
              <h2 className="text-lg sm:text-xl font-serif text-forest-900">
                {item.title}
              </h2>
              <p className="text-stone-600 text-sm leading-relaxed">
                {item.desc}
              </p>
            </div>
          );
        })}
      </section>

      {/* 3. PRODUCTOS DESTACADOS */}
      <section className="py-14 sm:py-20 lg:py-28 px-4 sm:px-6 lg:px-10 bg-cream-100">
        <div className="max-w-7xl mx-auto space-y-8 sm:space-y-12">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4">
            <div className="space-y-2">
              <span className="text-yolk-600 font-bold uppercase tracking-widest text-xs">
                Directo de la Granja
              </span>
              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-serif text-forest-900">
                Lo que vendemos
              </h2>
            </div>
            <Link
              href="/catalogo"
              className="text-forest-900 text-xs sm:text-sm font-bold uppercase tracking-wider border-b-2 border-yolk-500 pb-1 hover:text-yolk-600 transition-colors"
            >
              Ver catálogo completo →
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            {destacados.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* 4. ABOUT SECTION */}
      <section className="py-14 sm:py-20 lg:py-28 px-4 sm:px-6 lg:px-10 bg-white">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16 items-center">
          <div className="relative order-2 lg:order-1">
            <div className="w-full max-w-md mx-auto aspect-[4/3] sm:aspect-[4/4] bg-forest-900 rounded-3xl sm:rounded-[3rem] overflow-hidden shadow-xl">
              <BrahmaBirdEmblem dark />
            </div>
            <div className="absolute bottom-4 right-4 sm:-bottom-5 sm:right-4 bg-yolk-500 px-5 py-3.5 sm:px-6 sm:py-4 rounded-2xl shadow-lg z-20">
              <p className="text-forest-900 font-bold text-center leading-tight text-xs sm:text-sm uppercase tracking-wider">
                <span className="block font-serif text-base sm:text-lg normal-case">Crianza</span>
                Familiar
              </p>
            </div>
          </div>

          <div className="space-y-6 sm:space-y-8 order-1 lg:order-2">
            <div className="space-y-3">
              <span className="text-yolk-600 font-bold uppercase tracking-widest text-xs">
                Conozca nuestra labor
              </span>
              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-serif text-forest-900 leading-tight">
                Trabajo familiar y crianza{' '}
                <span className="text-yolk-600 italic">transparente</span>.
              </h2>
              <div className="w-16 h-1 bg-yolk-500 rounded-full"></div>
            </div>
            <p className="text-base sm:text-lg text-stone-600 leading-relaxed">
              En Granja Jara somos un emprendimiento familiar ubicado en un pueblo tranquilo con poca contaminación. Mantenemos un espacio separado para nuestras gallinas y otra área dedicada a la incubación, brindándoles comida especial y sus vacunas correspondientes.
            </p>
            <ul className="space-y-3.5">
              {[
                'Espacio para gallinas y área aparte para incubadora',
                'Alimentación con comida especial para aves',
                'Vacunación aplicada a nuestros ejemplares',
              ].map((item) => (
                <li key={item} className="flex items-start gap-3 text-forest-900 font-medium text-sm sm:text-base">
                  <span className="w-6 h-6 mt-0.5 bg-yolk-500 rounded-full flex items-center justify-center text-forest-900 shrink-0">
                    <Check size={14} strokeWidth={3} />
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <Link
                href="/nosotros"
                className="min-h-[48px] inline-flex items-center justify-center bg-forest-900 text-white px-7 py-3 rounded-full font-semibold hover:bg-forest-800 transition-all text-sm tracking-wide"
              >
                Saber más de nosotros
              </Link>
              <Link
                href="/aves"
                className="min-h-[48px] inline-flex items-center justify-center border-2 border-forest-900 text-forest-900 px-7 py-3 rounded-full font-semibold hover:bg-forest-900 hover:text-white transition-all text-sm tracking-wide"
              >
                Conocer la Raza Brahma
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 5. BANNER TRANSPARENCIA */}
      <section className="bg-forest-900 py-14 sm:py-20 lg:py-24 px-4 sm:px-6 lg:px-10 relative overflow-hidden">
        <div className="max-w-4xl mx-auto text-center space-y-6 sm:space-y-8 relative z-10">
          <h2 className="text-2xl sm:text-4xl lg:text-5xl font-serif text-white leading-snug">
            Crianza avícola familiar en un entorno tranquilo, con trato directo y transparente.
          </h2>
          <div className="flex flex-wrap justify-center gap-x-8 gap-y-3 pt-2 text-sage-200">
            <span className="font-semibold tracking-widest uppercase text-xs">
              Crianza Familiar
            </span>
            <span className="font-semibold tracking-widest uppercase text-xs">
              Alimento Especial
            </span>
            <span className="font-semibold tracking-widest uppercase text-xs">
              Incubación Propia
            </span>
          </div>
        </div>
      </section>

      {/* 6. CTA CONTACTO DIRECTO */}
      <section className="py-14 sm:py-20 lg:py-28 bg-cream-100 px-4 sm:px-6 lg:px-10 text-center">
        <div className="max-w-2xl mx-auto space-y-6 sm:space-y-8">
          <div className="w-16 h-16 mx-auto rounded-2xl bg-yolk-500/20 border border-yolk-500/40 flex items-center justify-center text-forest-900">
            <MessageCircle size={30} strokeWidth={1.8} />
          </div>
          <div className="space-y-3">
            <h2 className="text-2xl sm:text-4xl font-serif text-forest-900">
              ¿Desea consultar precios o disponibilidad?
            </h2>
            <p className="text-stone-600 text-base sm:text-lg">
              Escríbanos directamente por WhatsApp y coordinamos su pedido o entrega.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row justify-center gap-3.5 pt-2">
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[48px] inline-flex items-center justify-center gap-2.5 bg-yolk-500 hover:bg-forest-900 text-forest-900 hover:text-white px-8 py-3.5 rounded-full font-bold transition-all shadow-vibrant text-sm tracking-wide"
            >
              <MessageCircle size={18} />
              <span>Chatear por WhatsApp</span>
            </a>
            <Link
              href="/contacto"
              className="min-h-[48px] inline-flex items-center justify-center bg-white border-2 border-stone-200 hover:border-forest-900 text-forest-900 px-8 py-3.5 rounded-full font-semibold transition-all text-sm tracking-wide"
            >
              Ver datos de contacto
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
