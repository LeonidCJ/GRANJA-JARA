import type { Metadata } from 'next';
import Link from 'next/link';
import { Check, Home, Wheat, Stethoscope, Wind } from 'lucide-react';
import { BrahmaBirdEmblem } from '@/components/ui/FarmIcons';

export const metadata: Metadata = {
  title: 'Nuestras Aves',
  description:
    'Conozca la raza Brahma, nuestras áreas separadas para gallinas e incubadora, el alimento especial y la vacunación en Granja Jara.',
};

export default function AvesInformativaPage() {
  return (
    <div className="bg-cream-100 min-h-screen">
      {/* 1. HERO SECTION - Nuestras Aves */}
      <section className="relative pt-44 pb-32 px-6 sm:px-12 bg-forest-900 overflow-hidden">
        <div className="max-w-4xl mx-auto text-center relative z-10 space-y-6">
          <span className="text-yolk-500 text-xs font-bold uppercase tracking-[0.5em] animate-slide-up">
            Crianza Familiar
          </span>
          <h1 className="text-5xl sm:text-8xl font-serif text-white leading-tight italic animate-slide-up">
            Nuestras Aves
          </h1>
          <div className="w-24 h-1.5 bg-yolk-500 mx-auto rounded-full shadow-lg"></div>
          <p className="text-xl text-forest-100 font-light leading-relaxed">
            Conozca la raza Brahma que criamos en Granja Jara, cómo organizamos nuestras áreas de crianza e incubación y los cuidados que aplicamos.
          </p>
        </div>
      </section>

      {/* 2. RAZAS - Ficha de la Brahma */}
      <section className="py-32 px-6 sm:px-12 bg-white">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-24 items-center">
          <div className="relative group">
            <div className="w-full aspect-[4/5] bg-cream-100 rounded-[4rem] overflow-hidden shadow-2xl relative z-10 border border-stone-100">
              <BrahmaBirdEmblem dark={false} />
            </div>
            <div className="absolute -bottom-8 -left-4 sm:-left-8 bg-yolk-500 p-8 rounded-farm shadow-xl z-20">
              <p className="text-forest-900 font-bold text-center leading-tight">
                <span className="text-3xl block italic">Reina</span>
                DE LA GRANJA
              </p>
            </div>
          </div>

          <div className="space-y-8 animate-slide-up">
            <div className="space-y-4">
              <span className="text-yolk-600 font-bold uppercase tracking-widest text-xs">
                Nuestra Especialidad
              </span>
              <h2 className="text-5xl sm:text-7xl font-serif text-forest-900 leading-tight italic">
                Raza Brahma
              </h2>
            </div>
            <div className="space-y-6 text-stone-600 text-lg leading-relaxed font-light text-balance">
              <p>
                La raza Brahma es reconocida por su gran tamaño, plumaje abundante y temperamento dócil. En Granja Jara trabajamos con esta raza tanto para la obtención de huevos como para la crianza de nuevos ejemplares.
              </p>
              <div className="grid grid-cols-2 gap-8 py-8 border-y border-stone-100">
                <div className="space-y-2">
                  <h4 className="font-serif text-forest-900 text-xl font-bold">Doble Propósito</h4>
                  <p className="text-sm">Aves valoradas por su porte y su producción de huevos de buen tamaño.</p>
                </div>
                <div className="space-y-2">
                  <h4 className="font-serif text-forest-900 text-xl font-bold">Carácter Dócil</h4>
                  <p className="text-sm">De manejo tranquilo y fácil adaptación a distintos corrales.</p>
                </div>
              </div>
              <p>
                Si busca huevos fértiles, pollitos o ejemplares jóvenes, puede consultarnos por WhatsApp para conocer la disponibilidad actual y resolver sus dudas antes de coordinar.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 3. ÁREAS DE CRIANZA E INCUBACIÓN */}
      <section className="py-32 px-6 sm:px-12 bg-cream-100">
        <div className="max-w-7xl mx-auto space-y-20">
          <div className="text-center space-y-4">
            <span className="text-yolk-600 font-bold uppercase tracking-widest text-xs">
              Cómo nos organizamos
            </span>
            <h2 className="text-5xl font-serif text-forest-900 italic">
              Crianza e Incubación Separadas
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
            <div className="space-y-6">
              <p className="text-lg text-stone-600 font-light leading-relaxed">
                Nuestra granja funciona en un pueblo tranquilo con baja contaminación. Para mantener el orden en el trabajo diario, contamos con un lugar destinado para las gallinas y otro ambiente aparte para la incubadora donde nacen los pollitos.
              </p>
              <ul className="space-y-4">
                {[
                  'Área dedicada para la crianza y postura de nuestras gallinas',
                  'Ambiente separado exclusivamente para la incubadora',
                  'Ubicación en un pueblo tranquilo con poca contaminación',
                  'Atención familiar y seguimiento directo',
                ].map((item) => (
                  <li key={item} className="flex items-center gap-4 text-forest-900 font-bold tracking-tight">
                    <span className="w-8 h-8 bg-yolk-500 rounded-full flex items-center justify-center text-forest-900 shrink-0">
                      <Check size={16} strokeWidth={3} />
                    </span>
                    {item}
                  </li>
                ))}
              </ul>
            </div>
            <div className="bg-forest-900 h-96 rounded-[3rem] flex flex-col items-center justify-center gap-5 shadow-organic relative overflow-hidden p-8 text-center">
              <div className="absolute w-64 h-64 rounded-full bg-yolk-500/15 blur-2xl"></div>
              <div className="relative z-10 w-32 h-32 rounded-full bg-yolk-500/15 border border-yolk-500/35 flex items-center justify-center">
                <Home size={60} strokeWidth={1.5} className="text-yolk-500" />
              </div>
              <div className="relative z-10 space-y-1">
                <p className="text-yolk-500 text-[10px] font-black uppercase tracking-[0.4em]">
                  Dos Espacios
                </p>
                <p className="font-serif text-white text-2xl italic">
                  Área de gallinas e incubadora
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. ALIMENTACIÓN, VACUNAS Y ENTORNO */}
      <section className="py-32 px-6 sm:px-12 bg-white">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-12">
          <div className="bg-forest-50 p-12 rounded-farm space-y-6">
            <div className="w-14 h-14 rounded-2xl bg-forest-900 text-yolk-500 flex items-center justify-center">
              <Wheat size={28} strokeWidth={1.8} />
            </div>
            <h3 className="text-3xl font-serif text-forest-900 italic">Alimento Especial</h3>
            <p className="text-stone-500 font-light leading-relaxed">
              Alimentamos a nuestras gallinas con comida especial formulada para acompañar su desarrollo y etapa de postura.
            </p>
          </div>
          <div className="bg-yolk-500/10 p-12 rounded-farm space-y-6 border-2 border-yolk-500/20">
            <div className="w-14 h-14 rounded-2xl bg-yolk-500 text-forest-900 flex items-center justify-center">
              <Stethoscope size={28} strokeWidth={1.8} />
            </div>
            <h3 className="text-3xl font-serif text-forest-900 italic">Vacunación</h3>
            <p className="text-stone-500 font-light leading-relaxed">
              Nuestras aves reciben sus vacunas preventivas correspondientes para cuidar su salud durante el crecimiento.
            </p>
          </div>
          <div className="bg-forest-50 p-12 rounded-farm space-y-6">
            <div className="w-14 h-14 rounded-2xl bg-forest-900 text-yolk-500 flex items-center justify-center">
              <Wind size={28} strokeWidth={1.8} />
            </div>
            <h3 className="text-3xl font-serif text-forest-900 italic">Entorno de Pueblo</h3>
            <p className="text-stone-500 font-light leading-relaxed">
              Estamos ubicados en un pueblo tranquilo con poca contaminación, lejos del bullicio urbano.
            </p>
          </div>
        </div>
      </section>

      {/* 5. CTA - Visitar Catálogo */}
      <section className="py-36 bg-forest-900 text-center px-6">
        <div className="max-w-3xl mx-auto space-y-12">
          <h2 className="text-4xl sm:text-7xl font-serif text-white leading-tight italic">
            ¿Desea consultar nuestros <span className="text-yolk-500">productos</span>?
          </h2>
          <div className="flex flex-col sm:flex-row justify-center gap-6">
            <Link
              href="/catalogo"
              className="bg-yolk-500 hover:bg-yolk-600 text-forest-900 px-12 py-5 rounded-full font-bold shadow-vibrant transition-all uppercase tracking-widest text-sm"
            >
              Ver Catálogo
            </Link>
            <Link
              href="/contacto"
              className="border-2 border-white/25 hover:border-yolk-500 text-white px-12 py-5 rounded-full font-bold transition-all uppercase tracking-widest text-sm"
            >
              Consultar Disponibilidad
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
