import Link from 'next/link';
import { MessageCircle } from 'lucide-react';
import ProductCard from '@/components/tienda/ProductCard';
import { PRODUCTOS } from '@/data/productos';
import { getWhatsAppUrl } from '@/data/site';

export default function Home() {
  const destacados = PRODUCTOS.filter((p) => p.destacado);
  const whatsappUrl = getWhatsAppUrl(
    'Hola Granja Jara, quisiera recibir información sobre los productos disponibles esta semana.'
  );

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
                PRODUCTOS 100% NATURALES
              </span>
              <h1 className="text-5xl sm:text-8xl font-serif text-white leading-tight tracking-tighter">
                Calidad que nace del <span className="text-yolk-500 italic">campo</span>.
              </h1>
              <p className="text-xl text-sage-100 font-light max-w-xl leading-relaxed">
                Nuestras gallinas crecen en total libertad, garantizando huevos frescos de alta calidad, huevos fértiles y aves de raza Brahma puras.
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
                Nuestra Historia
              </Link>
            </div>
          </div>

          <div className="hidden lg:block relative group animate-slide-up">
            <div className="relative z-10 w-full aspect-square rounded-[4rem] border-8 border-white/10 overflow-hidden shadow-2xl flex items-center justify-center bg-forest-800">
              <span className="text-[15rem] filter drop-shadow-2xl transform group-hover:scale-105 transition-transform duration-1000 select-none">
                🥚
              </span>
            </div>
            <div className="absolute -bottom-6 -right-6 w-40 h-40 bg-yolk-500 rounded-full -z-10 opacity-80 shadow-vibrant"></div>
          </div>
        </div>
      </section>

      {/* 2. ICON BOXES - Beneficios */}
      <section className="relative z-20 -mt-16 max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="bg-white p-10 rounded-farm shadow-soft border-b-4 border-yolk-500 flex flex-col items-center text-center space-y-4 hover:-translate-y-2 transition-all">
          <div className="text-5xl mb-2">🌿</div>
          <h3 className="text-2xl font-serif text-forest-900 uppercase">Crianza Libre</h3>
          <p className="text-stone-500 font-light text-sm italic">
            &ldquo;Respetamos el ciclo natural de vida de nuestras aves en pastoreo.&rdquo;
          </p>
        </div>
        <div className="bg-white p-10 rounded-farm shadow-soft border-b-4 border-yolk-500 flex flex-col items-center text-center space-y-4 hover:-translate-y-2 transition-all">
          <div className="text-5xl mb-2">🛡️</div>
          <h3 className="text-2xl font-serif text-forest-900 uppercase">Garantía Pura</h3>
          <p className="text-stone-500 font-light text-sm italic">
            &ldquo;Sin hormonas ni químicos, solo alimentación orgánica y control sanitario.&rdquo;
          </p>
        </div>
        <div className="bg-white p-10 rounded-farm shadow-soft border-b-4 border-yolk-500 flex flex-col items-center text-center space-y-4 hover:-translate-y-2 transition-all">
          <div className="text-5xl mb-2">🚛</div>
          <h3 className="text-2xl font-serif text-forest-900 uppercase">Envío Cuidado</h3>
          <p className="text-stone-500 font-light text-sm italic">
            &ldquo;Embalaje técnico para preservar la frescura y el bienestar en cada entrega.&rdquo;
          </p>
        </div>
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
            <div className="w-full aspect-[4/5] bg-stone-200 rounded-[5rem] overflow-hidden shadow-2xl rotate-2 group">
              <div className="w-full h-full bg-forest-900 flex items-center justify-center text-[10rem] opacity-85 transition-transform duration-1000 group-hover:scale-105 select-none">
                🐔
              </div>
            </div>
            <div className="absolute -bottom-8 -right-4 sm:-right-8 bg-yolk-500 p-8 rounded-farm shadow-xl z-20">
              <p className="text-forest-900 font-bold text-center leading-tight">
                <span className="text-3xl block italic">100%</span>
                ORGÁNICO
              </p>
            </div>
          </div>

          <div className="space-y-10 order-1 lg:order-2">
            <div className="space-y-4">
              <span className="text-yolk-600 font-bold uppercase tracking-[0.4em] text-xs">
                Conozca nuestra labor
              </span>
              <h2 className="text-5xl sm:text-7xl font-serif text-forest-900 leading-tight">
                Pasión por la <span className="text-yolk-500 italic">excelencia</span> avícola.
              </h2>
              <div className="w-24 h-1.5 bg-yolk-500 rounded-full"></div>
            </div>
            <p className="text-lg text-stone-600 font-light leading-relaxed">
              En Granja Jara no solo criamos aves, cultivamos confianza. Nuestra misión es rescatar el sabor auténtico del campo a través de una crianza ética y responsable, con el sello de calidad de una tradición familiar.
            </p>
            <ul className="space-y-4">
              {[
                'Aves criadas en libertad total',
                'Alimentación natural seleccionada',
                'Plan sanitario y trazabilidad familiar',
              ].map((item) => (
                <li key={item} className="flex items-center gap-4 text-forest-900 font-bold tracking-tight">
                  <span className="w-8 h-8 bg-yolk-500 rounded-full flex items-center justify-center text-xs shrink-0">
                    ✔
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

      {/* 5. QUALITY BANNER */}
      <section className="bg-forest-900 py-28 px-6 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-yolk-500 rounded-full blur-[100px] opacity-10"></div>
        <div className="max-w-5xl mx-auto text-center space-y-10 relative z-10">
          <h2 className="text-4xl sm:text-6xl font-serif text-white leading-tight italic">
            Comprometidos con el bienestar animal y la salud de su familia.
          </h2>
          <div className="flex flex-wrap justify-center gap-10 pt-4 opacity-70">
            <span className="text-white font-bold tracking-[0.3em] uppercase text-xs">
              Libre Pastoreo
            </span>
            <span className="text-white font-bold tracking-[0.3em] uppercase text-xs">
              Libre de Químicos
            </span>
            <span className="text-white font-bold tracking-[0.3em] uppercase text-xs">
              Producción Local
            </span>
          </div>
        </div>
      </section>

      {/* 6. CTA CONTACTO DIRECTO */}
      <section className="py-32 bg-cream-100 px-6 text-center">
        <div className="max-w-3xl mx-auto space-y-10">
          <div className="text-6xl">💬</div>
          <div className="space-y-4">
            <h2 className="text-4xl sm:text-5xl font-serif text-forest-900">
              ¿Desea consultar precios o disponibilidad?
            </h2>
            <p className="text-stone-500 font-light italic text-lg">
              Escríbanos directamente por WhatsApp y coordinamos su entrega o visita.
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
