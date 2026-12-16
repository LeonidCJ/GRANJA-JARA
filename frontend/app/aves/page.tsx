import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { BrahmaBirdEmblem } from '@/components/ui/FarmIcons';
import Reveal from '@/components/ui/Reveal';
import RecorridoGranja from '@/components/interactivo/RecorridoGranja';

export const metadata: Metadata = {
  title: 'Nuestras Aves',
  description:
    'Conozca la raza Brahma, nuestras áreas separadas para gallinas e incubadora, el alimento especial y la vacunación en Granja Jara.',
};

export default function AvesInformativaPage() {
  return (
    <div className="bg-cream-100 min-h-screen">
      {/* Encabezado centrado */}
      <section className="bg-forest-900 pt-24 pb-10 sm:pt-28 sm:pb-12 px-4 sm:px-6 lg:px-8 text-center">
        <div className="max-w-2xl mx-auto space-y-2 animate-slide-up">
          <p className="text-xs font-semibold uppercase tracking-widest text-yolk-500">
            Crianza familiar
          </p>
          <h1 className="text-3xl sm:text-5xl font-serif text-white">
            Nuestras aves
          </h1>
          <p className="text-sm sm:text-base text-sage-100/90">
            Conoce la raza Brahma que criamos y cómo organizamos nuestras áreas de crianza e incubación.
          </p>
        </div>
      </section>

      {/* Ficha Raza Brahma centrada */}
      <section className="py-12 sm:py-16 px-4 sm:px-6 lg:px-8 bg-white border-b border-stone-200/70">
        <div className="max-w-3xl mx-auto text-center space-y-8">
          <Reveal>
            <div className="w-64 sm:w-72 mx-auto aspect-square bg-cream-100 rounded-2xl border border-stone-200 overflow-hidden shadow-xs">
              <BrahmaBirdEmblem dark={false} />
            </div>
          </Reveal>

          <Reveal delay={80}>
            <div className="space-y-3">
              <p className="text-xs font-semibold uppercase tracking-widest text-yolk-600">
                Especialidad
              </p>
              <h2 className="text-2xl sm:text-4xl font-serif text-forest-900">
                Raza Brahma
              </h2>
              <p className="text-base text-stone-600 leading-relaxed max-w-2xl mx-auto">
                Reconocida por su buen porte, plumaje abundante y temperamento dócil. Trabajamos con esta raza tanto para la venta de huevos como para la crianza de pollitos y ejemplares jóvenes.
              </p>
            </div>
          </Reveal>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Reveal delay={120}>
              <div className="p-5 rounded-xl bg-cream-100 border border-stone-200/80 hover:border-forest-300 transition-colors space-y-1 text-center h-full">
                <h3 className="font-serif text-base text-forest-900">Doble propósito</h3>
                <p className="text-sm text-stone-600">
                  Valorada por su tamaño y su producción de huevos.
                </p>
              </div>
            </Reveal>
            <Reveal delay={180}>
              <div className="p-5 rounded-xl bg-cream-100 border border-stone-200/80 hover:border-forest-300 transition-colors space-y-1 text-center h-full">
                <h3 className="font-serif text-base text-forest-900">Carácter dócil</h3>
                <p className="text-sm text-stone-600">
                  De manejo tranquilo y fácil adaptación a distintos corrales.
                </p>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Recorrido interactivo de áreas */}
      <section className="py-12 sm:py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto space-y-8">
          <Reveal>
            <div className="text-center max-w-xl mx-auto space-y-1.5">
              <p className="text-xs font-semibold uppercase tracking-widest text-yolk-600">
                Recorrido interactivo
              </p>
              <h2 className="text-2xl sm:text-3xl font-serif text-forest-900">
                Conoce nuestras áreas
              </h2>
            </div>
          </Reveal>

          <Reveal delay={80}>
            <RecorridoGranja />
          </Reveal>
        </div>
      </section>

      {/* CTA centrado */}
      <section className="pb-14 sm:pb-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto">
          <Reveal>
            <div className="bg-forest-900 rounded-2xl p-8 sm:p-10 text-center space-y-5">
              <div className="space-y-1.5 max-w-xl mx-auto">
                <h2 className="text-xl sm:text-2xl font-serif text-white">
                  ¿Quieres ver qué tenemos disponible?
                </h2>
                <p className="text-sm text-sage-100/85">
                  Revisa los huevos y ejemplares disponibles en nuestro catálogo.
                </p>
              </div>
              <Link
                href="/catalogo"
                className="btn-sheen group min-h-[44px] inline-flex items-center justify-center gap-2 bg-yolk-500 hover:bg-yolk-600 text-forest-900 px-6 py-2.5 rounded-xl font-semibold text-sm"
              >
                <span>Ver catálogo</span>
                <ArrowRight size={16} className="transition-transform duration-200 group-hover:translate-x-1" />
              </Link>
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
