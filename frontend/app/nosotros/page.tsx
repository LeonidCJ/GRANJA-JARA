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
      {/* 1. Hero Section */}
      <section className="relative pt-28 pb-14 sm:pt-36 sm:pb-20 px-4 sm:px-6 bg-forest-900 overflow-hidden">
        <div className="max-w-3xl mx-auto text-center relative z-10 space-y-4 sm:space-y-5">
          <span className="text-yolk-500 text-xs font-bold uppercase tracking-widest">
            Quiénes Somos
          </span>
          <h1 className="text-4xl sm:text-6xl font-serif text-white leading-tight">
            Nuestra Historia
          </h1>
          <div className="w-16 h-1 bg-yolk-500 mx-auto rounded-full"></div>
          <p className="text-base sm:text-lg text-sage-100 leading-relaxed">
            Granja Jara es un proyecto familiar dedicado a la crianza de aves de raza Brahma y la venta directa de huevos.
          </p>
        </div>
      </section>

      {/* 2. Relato Editorial */}
      <section className="py-14 sm:py-20 lg:py-28 px-4 sm:px-6 lg:px-10 bg-white">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16 items-center">
          <div className="space-y-6">
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-serif text-forest-900 leading-tight">
              Un proyecto familiar en un entorno{' '}
              <span className="text-yolk-600 italic">tranquilo</span>
            </h2>
            <div className="space-y-4 text-stone-600 text-base sm:text-lg leading-relaxed">
              <p>
                Ubicados en un pueblo tranquilo con poca contaminación, en Granja Jara iniciamos esta crianza avícola como un emprendimiento familiar con el objetivo de ofrecer huevos frescos, huevos fértiles y ejemplares de raza Brahma.
              </p>
              <p>
                Organizamos nuestro trabajo en dos ambientes: un espacio para el cuidado y postura de nuestras gallinas y un área aparte destinada a la incubadora. Alimentamos a nuestras aves con comida especial y aplicamos sus vacunas correspondientes.
              </p>
              <blockquote className="font-serif text-forest-900 text-base sm:text-lg italic border-l-4 border-yolk-500 pl-4 py-1">
                &ldquo;Preferimos hablar siempre con sinceridad sobre cómo criamos a nuestras aves y atender cada pedido de manera directa.&rdquo;
              </blockquote>
            </div>
          </div>

          <div className="relative">
            <div className="w-full max-w-md mx-auto aspect-[4/3] sm:aspect-[4/4] rounded-3xl sm:rounded-[3rem] overflow-hidden shadow-xl">
              <FarmHouseEmblem />
            </div>
          </div>
        </div>
      </section>

      {/* 3. Valores */}
      <section className="py-14 sm:py-20 lg:py-28 px-4 sm:px-6 lg:px-10 bg-cream-100">
        <div className="max-w-7xl mx-auto space-y-10 sm:space-y-14">
          <div className="text-left sm:text-center space-y-2.5">
            <span className="text-yolk-600 font-bold uppercase tracking-widest text-xs">
              Nuestra Forma de Trabajar
            </span>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-serif text-forest-900">
              Lo que nos caracteriza
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
            {valores.map((valor) => {
              const Icon = valor.icon;
              return (
                <div
                  key={valor.title}
                  className="bg-white p-6 sm:p-8 rounded-farm shadow-soft border-b-4 border-yolk-500 hover:-translate-y-1 transition-all group space-y-4"
                >
                  <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-forest-50 border border-forest-100 flex items-center justify-center text-forest-900 group-hover:bg-yolk-500 group-hover:border-yolk-500 transition-colors">
                    <Icon size={24} strokeWidth={1.8} />
                  </div>
                  <h3 className="text-xl sm:text-2xl font-serif text-forest-900">
                    {valor.title}
                  </h3>
                  <p className="text-stone-600 text-sm sm:text-base leading-relaxed">
                    {valor.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. CTA Final */}
      <section className="py-16 sm:py-24 bg-forest-900 text-center px-4 sm:px-6">
        <div className="max-w-2xl mx-auto space-y-8">
          <h2 className="text-3xl sm:text-5xl font-serif text-white leading-tight">
            ¿Tiene alguna consulta sobre nuestra{' '}
            <span className="text-yolk-500 italic">granja</span>?
          </h2>
          <div className="flex flex-col sm:flex-row justify-center gap-3.5">
            <Link
              href="/catalogo"
              className="min-h-[48px] inline-flex items-center justify-center bg-yolk-500 hover:bg-yolk-600 text-forest-900 px-8 py-3.5 rounded-full font-bold shadow-vibrant transition-all text-sm tracking-wide"
            >
              Ver Productos
            </Link>
            <Link
              href="/contacto"
              className="min-h-[48px] inline-flex items-center justify-center border-2 border-white/25 hover:border-yolk-500 text-white px-8 py-3.5 rounded-full font-semibold transition-all text-sm tracking-wide"
            >
              Contactar con Nosotros
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
