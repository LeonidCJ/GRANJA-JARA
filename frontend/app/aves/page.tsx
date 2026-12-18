import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, Bird } from 'lucide-react';
import { BrahmaBirdEmblem } from '@/components/ui/FarmIcons';
import Reveal from '@/components/ui/Reveal';
import RecorridoGranja from '@/components/interactivo/RecorridoGranja';
import { LINEAS_BRAHMA, OTRAS_RAZAS } from '@/data/productos';

export const metadata: Metadata = {
  title: 'Nuestras Aves',
  description:
    'Raza Brahma (armiñado negro, perdiz dorado, buff, moteado, salmón), Colombiano Gigante, Orpington, Plymouth Rock, Cochinchino y Silkie en Granja Jara.',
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
            Conoce las razas que criamos en Granja Jara y cómo organizamos nuestras áreas de crianza e incubación.
          </p>
        </div>
      </section>

      {/* Ficha Raza Brahma y sus 5 líneas */}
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
                Raza principal
              </p>
              <h2 className="text-2xl sm:text-4xl font-serif text-forest-900">
                Raza Brahma
              </h2>
              <p className="text-base text-stone-600 leading-relaxed max-w-2xl mx-auto">
                Reconocida por su buen porte, plumaje abundante y temperamento dócil. Contamos con cinco líneas de color:
              </p>
            </div>
          </Reveal>

          <Reveal delay={120}>
            <div className="flex flex-wrap justify-center gap-2.5">
              {LINEAS_BRAHMA.map((linea) => (
                <span
                  key={linea}
                  className="px-4 py-2 rounded-full bg-cream-100 border border-stone-200 text-sm font-medium text-forest-900 hover:border-yolk-500 transition-colors"
                >
                  {linea}
                </span>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      {/* Otras razas */}
      <section className="py-12 sm:py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto space-y-8">
          <Reveal>
            <div className="text-center max-w-xl mx-auto space-y-1.5">
              <p className="text-xs font-semibold uppercase tracking-widest text-yolk-600">
                Variedad en granja
              </p>
              <h2 className="text-2xl sm:text-3xl font-serif text-forest-900">
                Otras razas que criamos
              </h2>
            </div>
          </Reveal>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {OTRAS_RAZAS.map((raza, idx) => (
              <Reveal key={raza.nombre} delay={idx * 70} className="h-full">
                <div className="h-full bg-white p-6 rounded-2xl border border-stone-200/90 hover:border-forest-300 hover:shadow-soft transition-all duration-300 flex flex-col items-center text-center space-y-2.5">
                  <div className="w-10 h-10 rounded-xl bg-forest-50 border border-forest-100 flex items-center justify-center text-forest-900">
                    <Bird size={20} strokeWidth={1.8} />
                  </div>
                  <h3 className="font-serif text-lg text-forest-900">{raza.nombre}</h3>
                  <p className="text-sm text-stone-600 leading-relaxed max-w-xs">{raza.resumen}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Recorrido interactivo de áreas */}
      <section className="py-12 sm:py-16 px-4 sm:px-6 lg:px-8 bg-white border-y border-stone-200/70">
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
      <section className="py-12 sm:py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto">
          <Reveal>
            <div className="bg-forest-900 rounded-2xl p-8 sm:p-10 text-center space-y-5">
              <div className="space-y-1.5 max-w-xl mx-auto">
                <h2 className="text-xl sm:text-2xl font-serif text-white">
                  ¿Buscas huevos o pollos de alguna de estas razas?
                </h2>
                <p className="text-sm text-sage-100/85">
                  Revisa nuestro catálogo o consúltanos disponibilidad directamente.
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
