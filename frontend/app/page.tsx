'use client';

import Link from 'next/link';

export default function Home() {
  return (
    <div className="bg-cream-100 min-h-screen">

      {/* 1. HERO SECTION - Estilo CluckFarm */}
      <section className="relative min-h-screen flex items-center pt-20 px-6 sm:px-12 overflow-hidden bg-forest-900">
        {/* Background Image / Texture Placeholder */}
        <div className="absolute inset-0 z-0 opacity-40">
           <div className="absolute inset-0 bg-gradient-to-r from-forest-900 via-forest-900/60 to-transparent"></div>
           <div className="w-full h-full bg-[url('https://www.transparenttextures.com/patterns/natural-paper.png')] opacity-10"></div>
        </div>

        <div className="max-w-7xl mx-auto w-full grid grid-cols-1 lg:grid-cols-2 gap-16 items-center relative z-10">
          <div className="space-y-8 animate-slide-up">
            <div className="space-y-4">
              <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-yolk-500/20 text-yolk-500 text-xs font-bold uppercase tracking-widest border border-yolk-500/30">
                <span className="w-2 h-2 bg-yolk-500 rounded-full animate-pulse"></span>
                PRODUCTOS 100% NATURALES
              </span>
              <h1 className="text-6xl sm:text-9xl font-serif text-white leading-tight tracking-tighter">
                Calidad que nace del <span className="text-yolk-500 italic">campo</span>.
              </h1>
              <p className="text-xl text-sage-100 font-light max-w-xl leading-relaxed">
                Nuestras gallinas crecen en total libertad, garantizando huevos frescos de alta calidad y aves de raza puras. Descubra la excelencia de Granja Jara.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-6 pt-4 text-white">
              <Link href="/catalogo" className="bg-yolk-500 hover:bg-yolk-600 text-forest-900 px-12 py-5 rounded-full font-bold shadow-vibrant transform hover:-translate-y-1 transition-all text-center text-lg tracking-widest uppercase">
                Comprar Ahora
              </Link>
              <Link href="/nosotros" className="border-2 border-white/20 hover:border-yolk-500 px-12 py-5 rounded-full font-bold transition-all text-center text-lg tracking-widest uppercase backdrop-blur-sm">
                Nuestra Historia
              </Link>
            </div>
          </div>

          <div className="hidden lg:block relative group animate-slide-up delay-100">
             <div className="relative z-10 w-full aspect-square rounded-[4rem] border-8 border-white/10 overflow-hidden shadow-2xl flex items-center justify-center bg-forest-800">
                <span className="text-[15rem] filter drop-shadow-2xl transform group-hover:scale-105 transition-transform duration-1000">🥚</span>
             </div>
             {/* Decorative element - Adjusted position to be part of the composition */}
             <div className="absolute -bottom-6 -right-6 w-40 h-40 bg-yolk-500 rounded-full -z-10 opacity-80 shadow-vibrant"></div>
          </div>
        </div>
      </section>

      {/* 2. ICON BOXES - Beneficios */}
      <section className="relative z-20 -mt-16 max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-3 gap-8">
         <div className="bg-white p-10 rounded-farm shadow-soft border-b-4 border-yolk-500 flex flex-col items-center text-center space-y-4 hover:transform hover:-translate-y-2 transition-all">
            <div className="text-5xl mb-2">🌿</div>
            <h3 className="text-2xl font-serif text-forest-900 uppercase">Crianza Libre</h3>
            <p className="text-stone-500 font-light text-sm italic">"Respetamos el ciclo natural de vida de nuestras aves."</p>
         </div>
         <div className="bg-white p-10 rounded-farm shadow-soft border-b-4 border-yolk-500 flex flex-col items-center text-center space-y-4 hover:transform hover:-translate-y-2 transition-all">
            <div className="text-5xl mb-2">🛡️</div>
            <h3 className="text-2xl font-serif text-forest-900 uppercase">Garantía Pura</h3>
            <p className="text-stone-500 font-light text-sm italic">"Sin hormonas ni químicos, solo alimentación orgánica."</p>
         </div>
         <div className="bg-white p-10 rounded-farm shadow-soft border-b-4 border-yolk-500 flex flex-col items-center text-center space-y-4 hover:transform hover:-translate-y-2 transition-all">
            <div className="text-5xl mb-2">🚛</div>
            <h3 className="text-2xl font-serif text-forest-900 uppercase">Envío Especial</h3>
            <p className="text-stone-500 font-light text-sm italic">"Embalaje técnico para preservar la frescura total."</p>
         </div>
      </section>

      {/* 3. ABOUT SECTION - Estética CluckFarm */}
      <section className="py-40 px-6 sm:px-12 bg-cream-100 overflow-hidden">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-24 items-center">
          <div className="relative order-2 lg:order-1">
             <div className="w-full aspect-[4/5] bg-stone-200 rounded-[5rem] overflow-hidden shadow-2xl rotate-2 group">
                <div className="w-full h-full bg-forest-900 flex items-center justify-center text-[10rem] opacity-80 transition-transform duration-1000 group-hover:scale-105">🐔</div>
             </div>
             <div className="absolute -bottom-10 -right-10 bg-yolk-500 p-8 rounded-farm shadow-xl z-20 animate-bounce delay-500">
                <p className="text-forest-900 font-bold text-center leading-tight">
                  <span className="text-3xl block italic">100%</span>
                  ORGÁNICO
                </p>
             </div>
          </div>

          <div className="space-y-10 order-1 lg:order-2">
            <div className="space-y-4">
              <span className="text-yolk-600 font-bold uppercase tracking-[0.4em] text-xs">Conozca nuestra labor</span>
              <h2 className="text-5xl sm:text-7xl font-serif text-forest-900 leading-tight">
                Pasión por la <span className="text-yolk-500 italic">excelencia</span> avícola.
              </h2>
              <div className="w-24 h-1.5 bg-yolk-500 rounded-full"></div>
            </div>
            <p className="text-lg text-stone-600 font-light leading-relaxed">
              En Granja Jara, no solo criamos aves, cultivamos confianza. Nuestra misión es rescatar el sabor auténtico del campo a través de una crianza ética y responsable. Cada producto que sale de nuestras tierras lleva el sello de calidad de una tradición familiar dedicada a la excelencia.
            </p>
            <ul className="space-y-4">
               {['Aves criadas en libertad total', 'Alimentación natural premium', 'Trazabilidad biológica garantizada'].map(item => (
                 <li key={item} className="flex items-center gap-4 text-forest-900 font-bold tracking-tight">
                   <span className="w-8 h-8 bg-yolk-500 rounded-full flex items-center justify-center text-xs">✔</span>
                   {item}
                 </li>
               ))}
            </ul>
            <Link href="/nosotros" className="inline-block bg-forest-900 text-white px-12 py-5 rounded-full font-bold hover:bg-forest-800 transition-all uppercase tracking-widest text-sm">
              Saber más de nosotros
            </Link>
          </div>
        </div>
      </section>

      {/* 4. PRODUCT CATEGORIES (Circles) */}
      <section className="py-40 bg-white px-6">
        <div className="max-w-7xl mx-auto text-center space-y-20">
          <div className="space-y-6">
            <h2 className="text-5xl sm:text-7xl font-serif text-forest-900 italic">Especialidades de la Granja</h2>
            <p className="text-stone-500 max-w-2xl mx-auto text-lg italic">Explore nuestra selección cuidadosamente curada de productos del campo.</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-16">
            {[
              { label: 'Huevos Fértiles', emoji: '🐣', link: '/catalogo', desc: 'Razas puras para incubación' },
              { label: 'Huevos de Consumo', emoji: '🥚', link: '/catalogo', desc: 'Frescura diaria garantizada' },
              { label: 'Aves de Raza', emoji: '🐥', link: '/aves', desc: 'Conozca nuestras líneas genéticas' }
            ].map((cat) => (
              <Link key={cat.label} href={cat.link} className="group space-y-8">
                <div className="w-64 h-64 bg-cream-100 rounded-full mx-auto flex items-center justify-center text-8xl shadow-soft group-hover:bg-yolk-500 transition-all duration-700 relative overflow-hidden">
                   <div className="absolute inset-0 border-8 border-transparent group-hover:border-white/20 rounded-full transition-all"></div>
                   <span className="transform group-hover:scale-125 transition-transform duration-700">{cat.emoji}</span>
                </div>
                <div className="space-y-2">
                  <h3 className="text-2xl font-serif text-forest-900 uppercase tracking-tight">{cat.label}</h3>
                  <p className="text-stone-400 font-light italic text-sm uppercase tracking-widest">{cat.desc}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 5. QUALITY BANNER (Green) */}
      <section className="bg-forest-900 py-32 px-6 relative overflow-hidden">
         <div className="absolute top-0 right-0 w-64 h-64 bg-yolk-500 rounded-full blur-[100px] opacity-10"></div>
         <div className="max-w-5xl mx-auto text-center space-y-10 relative z-10">
            <h2 className="text-4xl sm:text-6xl font-serif text-white leading-tight italic">
              Comprometidos con el bienestar animal y la salud de su familia.
            </h2>
            <div className="flex flex-wrap justify-center gap-12 pt-6 grayscale opacity-50">
               <span className="text-white font-bold tracking-[0.3em] uppercase text-xs">Orgánico Certificado</span>
               <span className="text-white font-bold tracking-[0.3em] uppercase text-xs">Libre de Químicos</span>
               <span className="text-white font-bold tracking-[0.3em] uppercase text-xs">Producción Local</span>
            </div>
         </div>
      </section>

      {/* 6. NEWSLETTER / PRE-FOOTER */}
      <section className="py-40 bg-cream-100 px-6 text-center">
         <div className="max-w-3xl mx-auto space-y-12">
            <div className="text-6xl">📬</div>
            <div className="space-y-4">
              <h2 className="text-5xl font-serif text-forest-900">Únase a la Comunidad Jara</h2>
              <p className="text-stone-500 font-light italic">Reciba consejos de crianza y ofertas exclusivas de temporada.</p>
            </div>
            <div className="flex flex-col sm:flex-row gap-4 max-w-md mx-auto">
              <input type="email" placeholder="Su correo electrónico" className="flex-1 bg-white border-2 border-stone-200 rounded-full px-8 py-5 focus:border-forest-900 outline-none transition-all font-medium" />
              <button className="bg-yolk-500 hover:bg-yolk-600 text-forest-900 px-10 py-5 rounded-full font-bold transition-all shadow-md uppercase tracking-widest">
                Enviar
              </button>
            </div>
         </div>
      </section>
    </div>
  );
}
