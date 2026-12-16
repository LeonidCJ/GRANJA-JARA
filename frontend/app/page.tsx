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
      {/* 1. HERO SECTION */}
      <section className="relative min-h-screen flex items-center pt-28 pb-24 px-6 sm:px-12 overflow-hidden bg-forest-900">
        <div className="absolute inset-0 z-0 opacity-40">
          <div className="absolute inset-0 bg-gradient-to-r from-forest-900 via-forest-900/60 to-transparent"></div>
        </div>

        <div className="max-w-7xl mx-auto w-full grid grid-cols-1 lg:grid-cols-2 gap-16 items-center relative z-10">
          <div className="space-y-8 animate-slide-up">
            <div className="space-y-4">
              <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-yolk-500/20 text-yolk-500 text-xs font-bold uppercase tracking-widest border border-yolk-500/30">
                <span className="w-2 h-2 bg-yolk-500 rounded-full animate-pulse"></span>
                CRIANZA AVÍCOLA FAMILIAR
              </span>
              <h1 className="text-5xl sm:text-8xl font-serif text-white leading-tight tracking-tighter">
                Aves de raza y huevos de nuestra <span className="text-yolk-500 italic">granja</span>.
              </h1>
              <p className="text-xl text-sage-100 font-light max-w-xl leading-relaxed">
                Criamos aves de raza Brahma en un pueblo tranquilo con poca contaminación. Contamos con espacio propio para nuestras gallinas, área de incubación, comida especial y vacunación.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-5 pt-4 text-white">
              <Link
                href="/catalogo"
                className="bg-yolk-500 hover:bg-yolk-600 text-forest-900 px-10 py-5 rounded-full font-bold shadow-vibrant transform hover:-translate-y-1 transition-all text-center text-base tracking-widest uppercase"
              >
                Ver Productos
              </Link>
              <Link
                href="/nosotros"
                className="border-2 border-white/25 hover:border-yolk-500 px-10 py-5 rounded-full font-bold transition-all text-center text-base tracking-widest uppercase backdrop-blur-sm"
              >
                Cómo Trabajamos
              </Link>
            </div>
          </div>

          <div className="hidden lg:block relative group animate-slide-up">
            <div className="relative z-10 w-full aspect-square rounded-[4rem] border-8 border-white/10 overflow-hidden shadow-2xl bg-forest-800">
              <HeroFarmEmblem />
            </div>
            <div className="absolute -bottom-6 -right-6 w-40 h-40 bg-yolk-500 rounded-full -z-10 opacity-80 shadow-vibrant"></div>
          </div>
        </div>
      </section>

      {/* 2. ICON BOXES - Cómo trabajamos */}
      <section className="relative z-20 -mt-16 max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-3 gap-8">
        {pilares.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.title}
              className="bg-white p-10 rounded-farm shadow-soft border-b-4 border-yolk-500 flex flex-col items-center text-center space-y-5 hover:-translate-y-2 transition-all group"
            >
              <div className="w-16 h-16 rounded-2xl bg-forest-50 border border-forest-100 flex items-center justify-center text-forest-900 group-hover:bg-yolk-500 group-hover:border-yolk-500 transition-colors">
                <Icon size={30} strokeWidth={1.8} />
              </div>
              <h3 className="text-2xl font-serif text-forest-900 uppercase">{item.title}</h3>
              <p className="text-stone-500 font-light text-sm italic">
                &ldquo;{item.desc}&rdquo;
              </p>
            </div>
          );
        })}
      </section>

      {/* 3. PRODUCTOS DESTACADOS */}
      <section className="py-32 px-6 sm:px-12 bg-cream-100">
        <div className="max-w-7xl mx-auto space-y-16">
          <div className="flex flex-col md:flex-row justify-between items-center md:items-end gap-6 text-center md:text-left">
            <div className="space-y-3">
              <span className="text-yolk-600 font-bold uppercase tracking-[0.4em] text-xs">
                Directo de la Granja
              </span>
              <h2 className="text-4xl sm:text-6xl font-serif text-forest-900 italic">
                Lo que vendemos
              </h2>
            </div>
            <Link
              href="/catalogo"
              className="text-forest-900 text-xs font-black uppercase tracking-[0.25em] border-b-2 border-yolk-500 pb-1 hover:text-yolk-600 transition-colors"
            >
              Ver catálogo completo →
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-10">
            {destacados.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* 4. ABOUT SECTION */}
      <section className="py-32 px-6 sm:px-12 bg-white overflow-hidden">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-24 items-center">
          <div className="relative order-2 lg:order-1">
            <div className="w-full aspect-[4/5] bg-forest-900 rounded-[5rem] overflow-hidden shadow-2xl rotate-2 group">
              <BrahmaBirdEmblem dark />
            </div>
            <div className="absolute -bottom-8 -right-4 sm:-right-8 bg-yolk-500 p-8 rounded-farm shadow-xl z-20">
              <p className="text-forest-900 font-bold text-center leading-tight">
                <span className="text-2xl block italic">CRIANZA</span>
                FAMILIAR
              </p>
            </div>
          </div>

          <div className="space-y-10 order-1 lg:order-2">
            <div className="space-y-4">
              <span className="text-yolk-600 font-bold uppercase tracking-[0.4em] text-xs">
                Conozca nuestra labor
              </span>
              <h2 className="text-5xl sm:text-7xl font-serif text-forest-900 leading-tight">
                Trabajo familiar y crianza <span className="text-yolk-500 italic">transparente</span>.
              </h2>
              <div className="w-24 h-1.5 bg-yolk-500 rounded-full"></div>
            </div>
            <p className="text-lg text-stone-600 font-light leading-relaxed">
              En Granja Jara somos un emprendimiento familiar ubicado en un pueblo tranquilo con poca contaminación. Mantenemos un espacio separado para nuestras gallinas y otra área dedicada a la incubación, brindándoles comida especial y sus vacunas correspondientes.
            </p>
            <ul className="space-y-4">
              {[
                'Espacio para gallinas y área aparte para incubadora',
                'Alimentación con comida especial para aves',
                'Vacunación aplicada a nuestros ejemplares',
              ].map((item) => (
                <li key={item} className="flex items-center gap-4 text-forest-900 font-bold tracking-tight">
                  <span className="w-8 h-8 bg-yolk-500 rounded-full flex items-center justify-center text-forest-900 shrink-0">
                    <Check size={16} strokeWidth={3} />
                  </span>
                  {item}
                </li>
              ))}
            </ul>
            <div className="flex flex-wrap gap-4">
              <Link
                href="/nosotros"
                className="inline-block bg-forest-900 text-white px-10 py-5 rounded-full font-bold hover:bg-forest-800 transition-all uppercase tracking-widest text-xs"
              >
                Saber más de nosotros
              </Link>
              <Link
                href="/aves"
                className="inline-block border-2 border-forest-900 text-forest-900 px-10 py-5 rounded-full font-bold hover:bg-forest-900 hover:text-white transition-all uppercase tracking-widest text-xs"
              >
                Conocer la Raza Brahma
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 5. BANNER TRANSPARENCIA */}
      <section className="bg-forest-900 py-28 px-6 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-yolk-500 rounded-full blur-[100px] opacity-10"></div>
        <div className="max-w-5xl mx-auto text-center space-y-10 relative z-10">
          <h2 className="text-4xl sm:text-6xl font-serif text-white leading-tight italic">
            Crianza avícola familiar en un entorno tranquilo, con trato directo y transparente.
          </h2>
          <div className="flex flex-wrap justify-center gap-10 pt-4 opacity-75">
            <span className="text-white font-bold tracking-[0.3em] uppercase text-xs">
              Crianza Familiar
            </span>
            <span className="text-white font-bold tracking-[0.3em] uppercase text-xs">
              Alimento Especial
            </span>
            <span className="text-white font-bold tracking-[0.3em] uppercase text-xs">
              Incubación Propia
            </span>
          </div>
        </div>
      </section>

      {/* 6. CTA CONTACTO DIRECTO */}
      <section className="py-32 bg-cream-100 px-6 text-center">
        <div className="max-w-3xl mx-auto space-y-10">
          <div className="w-20 h-20 mx-auto rounded-3xl bg-yolk-500/20 border-2 border-yolk-500/40 flex items-center justify-center text-forest-900">
            <MessageCircle size={36} strokeWidth={1.8} />
          </div>
          <div className="space-y-4">
            <h2 className="text-4xl sm:text-5xl font-serif text-forest-900">
              ¿Desea consultar precios o disponibilidad?
            </h2>
            <p className="text-stone-500 font-light italic text-lg">
              Escríbanos directamente por WhatsApp y coordinamos su pedido o entrega.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row justify-center gap-4">
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-3 bg-yolk-500 hover:bg-forest-900 text-forest-900 hover:text-white px-10 py-5 rounded-full font-bold transition-all shadow-vibrant uppercase tracking-widest text-xs"
            >
              <MessageCircle size={18} />
              <span>Chatear por WhatsApp</span>
            </a>
            <Link
              href="/contacto"
              className="inline-flex items-center justify-center bg-white border-2 border-stone-200 hover:border-forest-900 text-forest-900 px-10 py-5 rounded-full font-bold transition-all uppercase tracking-widest text-xs"
            >
              Ver datos de contacto
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
