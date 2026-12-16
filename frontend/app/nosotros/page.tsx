import type { Metadata } from 'next';
import Link from 'next/link';
import { HeartHandshake, Stethoscope, ShieldCheck } from 'lucide-react';
import { FarmHouseEmblem } from '@/components/ui/FarmIcons';

export const metadata: Metadata = {
  title: 'Nosotros',
  description:
    'Historia familiar y forma de trabajo transparente en Granja Jara.',
};

export default function NosotrosPage() {
  const valores = [
    {
      title: 'Transparencia',
      icon: ShieldCheck,
      desc: 'Contamos con claridad cómo trabajamos y qué ofrecemos, sin promesas exageradas.',
    },
    {
      title: 'Trato Familiar',
      icon: HeartHandshake,
      desc: 'Atendemos directamente cada consulta por WhatsApp para orientarlo antes de su compra.',
    },
    {
      title: 'Cuidado Práctico',
      icon: Stethoscope,
      desc: 'Alimento especial, vacunación y ambientes separados para gallinas e incubación.',
    },
  ];

  return (
    <div className="bg-cream-100 min-h-screen">
      {/* 1. Hero Section - Nuestra Historia */}
      <section className="relative pt-44 pb-32 px-6 sm:px-12 bg-forest-900 overflow-hidden">
        <div className="max-w-4xl mx-auto text-center relative z-10 space-y-6">
          <span className="text-yolk-500 text-xs font-bold uppercase tracking-[0.5em] animate-slide-up">
            Quiénes Somos
          </span>
          <h1 className="text-5xl sm:text-8xl font-serif text-white leading-tight italic animate-slide-up">
            Nuestra Historia
          </h1>
          <div className="w-24 h-1.5 bg-yolk-500 mx-auto rounded-full shadow-lg"></div>
          <p className="text-xl text-forest-100 font-light leading-relaxed">
            Granja Jara es un proyecto familiar dedicado a la crianza de aves de raza Brahma y la venta directa de huevos.
          </p>
        </div>
      </section>

      {/* 2. El Inicio - Relato Editorial */}
      <section className="py-32 px-6 sm:px-12 bg-white">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-24 items-center">
          <div className="space-y-8 animate-slide-up">
            <h2 className="text-4xl sm:text-6xl font-serif text-forest-900 leading-tight italic">
              Un proyecto familiar en un entorno <span className="text-yolk-600">tranquilo</span>
            </h2>
            <div className="space-y-6 text-stone-600 text-lg leading-relaxed font-light">
              <p>
                Ubicados en un pueblo tranquilo con poca contaminación, en Granja Jara iniciamos esta crianza avícola como un emprendimiento familiar con el objetivo de ofrecer huevos frescos, huevos fértiles y ejemplares de raza Brahma.
              </p>
              <p>
                Organizamos nuestro trabajo en dos ambientes: un espacio para el cuidado y postura de nuestras gallinas y un área aparte destinada a la incubadora. Alimentamos a nuestras aves con comida especial y aplicamos sus vacunas correspondientes.
              </p>
              <p className="font-serif text-forest-900 font-bold italic">
                &ldquo;Preferimos hablar siempre con sinceridad sobre cómo criamos a nuestras aves y atender cada pedido de manera directa.&rdquo;
              </p>
            </div>
          </div>

          <div className="relative group">
            <div className="w-full aspect-[4/5] rounded-[4rem] overflow-hidden shadow-2xl relative z-10">
              <FarmHouseEmblem />
            </div>
            <div className="absolute top-10 left-10 w-full h-full border-2 border-forest-100 rounded-[4rem] -z-10 translate-x-4 translate-y-4"></div>
          </div>
        </div>
      </section>

      {/* 3. Valores de la Familia Jara */}
      <section className="py-32 px-6 sm:px-12 bg-cream-100">
        <div className="max-w-7xl mx-auto space-y-20">
          <div className="text-center space-y-4">
            <span className="text-yolk-600 font-bold uppercase tracking-widest text-xs">
              Nuestra Forma de Trabajar
            </span>
            <h2 className="text-5xl font-serif text-forest-900 italic">Lo que nos caracteriza</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-12 sm:gap-20">
            {valores.map((valor) => {
              const Icon = valor.icon;
              return (
                <div
                  key={valor.title}
                  className="bg-white p-12 rounded-farm shadow-soft border-b-8 border-yolk-500 hover:-translate-y-2 transition-all duration-500 group"
                >
                  <div className="w-16 h-16 mb-8 rounded-2xl bg-forest-50 border border-forest-100 flex items-center justify-center text-forest-900 group-hover:bg-yolk-500 group-hover:border-yolk-500 transition-colors">
                    <Icon size={30} strokeWidth={1.8} />
                  </div>
                  <h3 className="text-2xl font-serif text-forest-900 uppercase mb-4 tracking-tight">
                    {valor.title}
                  </h3>
                  <p className="text-stone-500 font-light leading-relaxed italic">
                    {valor.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. CTA Final */}
      <section className="py-36 bg-forest-900 text-center px-6">
        <div className="max-w-3xl mx-auto space-y-12">
          <h2 className="text-4xl sm:text-7xl font-serif text-white leading-tight italic">
            ¿Tiene alguna consulta sobre nuestra <span className="text-yolk-500">granja</span>?
          </h2>
          <div className="flex flex-col sm:flex-row justify-center gap-6">
            <Link
              href="/catalogo"
              className="bg-yolk-500 hover:bg-yolk-600 text-forest-900 px-12 py-5 rounded-full font-bold shadow-vibrant transition-all uppercase tracking-widest text-sm"
            >
              Ver Productos
            </Link>
            <Link
              href="/contacto"
              className="border-2 border-white/25 hover:border-yolk-500 text-white px-12 py-5 rounded-full font-bold transition-all uppercase tracking-widest text-sm"
            >
              Contactar con Nosotros
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
