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
      {/* 1. HERO SECTION */}
      <section className="relative pt-28 pb-14 sm:pt-36 sm:pb-20 px-4 sm:px-6 bg-forest-900 overflow-hidden">
        <div className="max-w-3xl mx-auto text-center relative z-10 space-y-4 sm:space-y-5">
          <span className="text-yolk-500 text-xs font-bold uppercase tracking-widest">
            Crianza Familiar
          </span>
          <h1 className="text-4xl sm:text-6xl font-serif text-white leading-tight">
            Nuestras Aves
          </h1>
          <div className="w-16 h-1 bg-yolk-500 mx-auto rounded-full"></div>
          <p className="text-base sm:text-lg text-sage-100 leading-relaxed">
            Conozca la raza Brahma que criamos en Granja Jara, cómo organizamos nuestras áreas de crianza e incubación y los cuidados que aplicamos.
          </p>
        </div>
      </section>

      {/* 2. RAZAS - Ficha de la Brahma */}
      <section className="py-14 sm:py-20 lg:py-28 px-4 sm:px-6 lg:px-10 bg-white">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16 items-center">
          <div className="relative">
            <div className="w-full max-w-md mx-auto aspect-[4/3] sm:aspect-[4/4] bg-cream-100 rounded-3xl sm:rounded-[3rem] overflow-hidden shadow-xl border border-stone-200/80">
              <BrahmaBirdEmblem dark={false} />
            </div>
            <div className="absolute bottom-4 left-4 sm:-bottom-5 sm:left-4 bg-yolk-500 px-5 py-3.5 sm:px-6 sm:py-4 rounded-2xl shadow-lg z-20">
              <p className="text-forest-900 font-bold text-center leading-tight text-xs uppercase tracking-wider">
                <span className="block font-serif text-lg normal-case">Reina</span>
                de la Granja
              </p>
            </div>
          </div>

          <div className="space-y-6">
            <div className="space-y-2.5">
              <span className="text-yolk-600 font-bold uppercase tracking-widest text-xs">
                Nuestra Especialidad
              </span>
              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-serif text-forest-900 leading-tight">
                Raza Brahma
              </h2>
            </div>
            <div className="space-y-5 text-stone-600 text-base sm:text-lg leading-relaxed">
              <p>
                La raza Brahma es reconocida por su gran tamaño, plumaje abundante y temperamento dócil. En Granja Jara trabajamos con esta raza tanto para la obtención de huevos como para la crianza de nuevos ejemplares.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 py-5 border-y border-stone-200/80">
                <div className="space-y-1">
                  <h3 className="font-serif text-forest-900 text-lg">Doble Propósito</h3>
                  <p className="text-sm text-stone-600">
                    Aves valoradas por su porte y su producción de huevos de buen tamaño.
                  </p>
                </div>
                <div className="space-y-1">
                  <h3 className="font-serif text-forest-900 text-lg">Carácter Dócil</h3>
                  <p className="text-sm text-stone-600">
                    De manejo tranquilo y fácil adaptación a distintos corrales.
                  </p>
                </div>
              </div>
              <p className="text-sm sm:text-base">
                Si busca huevos fértiles, pollitos o ejemplares jóvenes, puede consultarnos por WhatsApp para conocer la disponibilidad actual y resolver sus dudas antes de coordinar.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 3. ÁREAS DE CRIANZA E INCUBACIÓN */}
      <section className="py-14 sm:py-20 lg:py-28 px-4 sm:px-6 lg:px-10 bg-cream-100">
        <div className="max-w-7xl mx-auto space-y-10 sm:space-y-14">
          <div className="text-left sm:text-center space-y-2.5">
            <span className="text-yolk-600 font-bold uppercase tracking-widest text-xs">
              Cómo nos organizamos
            </span>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-serif text-forest-900">
              Crianza e Incubación Separadas
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12 items-center">
            <div className="space-y-5">
              <p className="text-base sm:text-lg text-stone-600 leading-relaxed">
                Nuestra granja funciona en un pueblo tranquilo con baja contaminación. Para mantener el orden en el trabajo diario, contamos con un lugar destinado para las gallinas y otro ambiente aparte para la incubadora donde nacen los pollitos.
              </p>
              <ul className="space-y-3.5">
                {[
                  'Área dedicada para la crianza y postura de nuestras gallinas',
                  'Ambiente separado exclusivamente para la incubadora',
                  'Ubicación en un pueblo tranquilo con poca contaminación',
                  'Atención familiar y seguimiento directo',
                ].map((item) => (
                  <li key={item} className="flex items-start gap-3 text-forest-900 font-medium text-sm sm:text-base">
                    <span className="w-6 h-6 mt-0.5 bg-yolk-500 rounded-full flex items-center justify-center text-forest-900 shrink-0">
                      <Check size={14} strokeWidth={3} />
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="bg-forest-900 py-12 px-6 sm:h-80 rounded-3xl flex flex-col items-center justify-center gap-4 shadow-soft relative overflow-hidden text-center">
              <div className="absolute w-52 h-52 rounded-full bg-yolk-500/15 blur-2xl"></div>
              <div className="relative z-10 w-24 h-24 sm:w-28 sm:h-28 rounded-full bg-yolk-500/15 border border-yolk-500/35 flex items-center justify-center">
                <Home size={48} strokeWidth={1.5} className="text-yolk-500" />
              </div>
              <div className="relative z-10 space-y-1">
                <p className="text-yolk-500 text-xs font-bold uppercase tracking-widest">
                  Dos Espacios
                </p>
                <p className="font-serif text-white text-xl sm:text-2xl">
                  Área de gallinas e incubadora
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. ALIMENTACIÓN, VACUNAS Y ENTORNO */}
      <section className="py-14 sm:py-20 lg:py-24 px-4 sm:px-6 lg:px-10 bg-white">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
          <div className="bg-forest-50 p-6 sm:p-8 rounded-farm space-y-4">
            <div className="w-12 h-12 rounded-xl bg-forest-900 text-yolk-500 flex items-center justify-center">
              <Wheat size={24} strokeWidth={1.8} />
            </div>
            <h3 className="text-xl sm:text-2xl font-serif text-forest-900">Alimento Especial</h3>
            <p className="text-stone-600 text-sm sm:text-base leading-relaxed">
              Alimentamos a nuestras gallinas con comida especial formulada para acompañar su desarrollo y etapa de postura.
            </p>
          </div>
          <div className="bg-yolk-500/10 p-6 sm:p-8 rounded-farm space-y-4 border border-yolk-500/30">
            <div className="w-12 h-12 rounded-xl bg-yolk-500 text-forest-900 flex items-center justify-center">
              <Stethoscope size={24} strokeWidth={1.8} />
            </div>
            <h3 className="text-xl sm:text-2xl font-serif text-forest-900">Vacunación</h3>
            <p className="text-stone-600 text-sm sm:text-base leading-relaxed">
              Nuestras aves reciben sus vacunas preventivas correspondientes para cuidar su salud durante el crecimiento.
            </p>
          </div>
          <div className="bg-forest-50 p-6 sm:p-8 rounded-farm space-y-4">
            <div className="w-12 h-12 rounded-xl bg-forest-900 text-yolk-500 flex items-center justify-center">
              <Wind size={24} strokeWidth={1.8} />
            </div>
            <h3 className="text-xl sm:text-2xl font-serif text-forest-900">Entorno de Pueblo</h3>
            <p className="text-stone-600 text-sm sm:text-base leading-relaxed">
              Estamos ubicados en un pueblo tranquilo con poca contaminación, lejos del bullicio urbano.
            </p>
          </div>
        </div>
      </section>

      {/* 5. CTA */}
      <section className="py-16 sm:py-24 bg-forest-900 text-center px-4 sm:px-6">
        <div className="max-w-2xl mx-auto space-y-8">
          <h2 className="text-3xl sm:text-5xl font-serif text-white leading-tight">
            ¿Desea consultar nuestros <span className="text-yolk-500 italic">productos</span>?
          </h2>
          <div className="flex flex-col sm:flex-row justify-center gap-3.5">
            <Link
              href="/catalogo"
              className="min-h-[48px] inline-flex items-center justify-center bg-yolk-500 hover:bg-yolk-600 text-forest-900 px-8 py-3.5 rounded-full font-bold shadow-vibrant transition-all text-sm tracking-wide"
            >
              Ver Catálogo
            </Link>
            <Link
              href="/contacto"
              className="min-h-[48px] inline-flex items-center justify-center border-2 border-white/25 hover:border-yolk-500 text-white px-8 py-3.5 rounded-full font-semibold transition-all text-sm tracking-wide"
            >
              Consultar Disponibilidad
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
