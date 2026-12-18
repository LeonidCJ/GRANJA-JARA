import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, MessageCircle, Info } from 'lucide-react';
import Reveal from '@/components/ui/Reveal';
import SelectorBrahma from '@/components/interactivo/SelectorBrahma';
import RecorridoGranja from '@/components/interactivo/RecorridoGranja';
import { OTRAS_RAZAS } from '@/data/productos';
import { getWhatsAppUrl } from '@/data/site';

export const metadata: Metadata = {
  title: 'Nuestras Aves',
  description:
    'Raza Brahma (armiñado negro, perdiz dorado, buff, moteado, salmón), Colombiano Gigante, Orpington, Plymouth Rock, Cochinchino y Silkie en Granja Jara.',
};

export default function AvesInformativaPage() {
  return (
    <div className="bg-cream-100 min-h-screen">
      {/* Encabezado centrado */}
      <section className="relative bg-forest-900 pt-24 pb-10 sm:pt-28 sm:pb-12 px-4 sm:px-6 lg:px-8 text-center overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-80 rounded-full bg-yolk-500/10 blur-3xl"
        />
        <div className="max-w-2xl mx-auto space-y-2 relative z-10 animate-slide-up">
          <p className="text-xs font-semibold uppercase tracking-widest text-yolk-500">
            Crianza familiar · Amazonas
          </p>
          <h1 className="text-3xl sm:text-5xl font-serif text-white">
            Nuestras aves
          </h1>
          <p className="text-sm sm:text-base text-sage-100/90">
            Explora nuestras 5 líneas de Brahma y las demás razas que criamos con alimento especial y vacunación.
          </p>
        </div>
      </section>

      {/* 1. Explorador interactivo de Raza Brahma */}
      <section className="py-12 sm:py-16 px-4 sm:px-6 lg:px-8 bg-white border-b border-stone-200/70">
        <div className="max-w-6xl mx-auto space-y-8">
          <Reveal>
            <div className="text-center max-w-xl mx-auto space-y-2">
              <p className="text-xs font-semibold uppercase tracking-widest text-yolk-600">
                Raza principal
              </p>
              <h2 className="text-2xl sm:text-4xl font-serif text-forest-900">
                Raza Brahma
              </h2>
              <p className="text-sm sm:text-base text-stone-600">
                Selecciona una línea de color para ver su referencia y consultar disponibilidad.
              </p>
            </div>
          </Reveal>

          <Reveal delay={80}>
            <SelectorBrahma />
          </Reveal>
        </div>
      </section>

      {/* 2. Galería visual centrada de otras razas */}
      <section className="py-12 sm:py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto space-y-10">
          <Reveal>
            <div className="text-center max-w-xl mx-auto space-y-1.5">
              <p className="text-xs font-semibold uppercase tracking-widest text-yolk-600">
                Variedad en granja
              </p>
              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-serif text-forest-900">
                Otras razas que criamos
              </h2>
            </div>
          </Reveal>

          {/* Flex centrado para que las 2 últimas tarjetas queden perfectamente centradas */}
          <div className="flex flex-wrap justify-center gap-6">
            {OTRAS_RAZAS.map((raza, idx) => {
              const whatsappUrl = getWhatsAppUrl(
                `Hola Granja Jara, quisiera consultar disponibilidad de la raza ${raza.nombre} (huevos o pollos).`
              );
              return (
                <Reveal
                  key={raza.id}
                  delay={idx * 70}
                  className="w-full sm:w-[calc(50%-0.75rem)] lg:w-[calc(33.333%-1rem)] flex"
                >
                  <article className="group bg-white rounded-2xl border border-stone-200/90 hover:border-forest-300 hover:shadow-soft hover:-translate-y-1.5 transition-all duration-300 overflow-hidden flex flex-col w-full text-center">
                    <div className="relative aspect-[4/3] bg-stone-200 overflow-hidden shrink-0">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={raza.imagen}
                        alt={`Ave raza ${raza.nombre} (imagen referencial)`}
                        className={`w-full h-full object-cover ${raza.objectPosition ?? 'object-center'} transition-transform duration-500 group-hover:scale-105`}
                      />
                    </div>

                    <div className="p-5 sm:p-6 flex flex-col items-center flex-1 gap-3.5">
                      <div className="space-y-1.5">
                        <h3 className="font-serif text-xl text-forest-900">
                          {raza.nombre}
                        </h3>
                        <p className="text-sm text-stone-600 leading-relaxed max-w-xs mx-auto">
                          {raza.resumen}
                        </p>
                      </div>

                      <div className="flex flex-wrap justify-center gap-1.5 text-[11px] font-medium text-forest-800">
                        <span className="px-2.5 py-1 rounded-md bg-forest-50 border border-forest-100">
                          Porte: {raza.porte}
                        </span>
                        <span className="px-2.5 py-1 rounded-md bg-forest-50 border border-forest-100">
                          {raza.temperamento}
                        </span>
                      </div>

                      <div className="mt-auto pt-3 w-full border-t border-stone-100">
                        <a
                          href={whatsappUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center justify-center gap-1.5 text-sm font-semibold text-forest-900 hover:text-yolk-600 transition-colors"
                        >
                          <MessageCircle size={15} />
                          <span>Consultar por WhatsApp</span>
                        </a>
                      </div>
                    </div>
                  </article>
                </Reveal>
              );
            })}
          </div>

          {/* Nota de transparencia */}
          <p className="max-w-xl mx-auto text-center text-xs text-stone-500 inline-flex items-center justify-center gap-1.5 w-full">
            <Info size={14} className="shrink-0 text-stone-400" />
            <span>
              Las fotografías son referenciales de cada raza. Escríbenos por WhatsApp para pedir fotos actuales de nuestros ejemplares.
            </span>
          </p>
        </div>
      </section>

      {/* 3. Recorrido interactivo de áreas */}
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

      {/* 4. CTA centrado */}
      <section className="py-12 sm:py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto">
          <Reveal>
            <div className="bg-forest-900 rounded-2xl p-8 sm:p-10 text-center space-y-5">
              <div className="space-y-1.5 max-w-xl mx-auto">
                <h2 className="text-xl sm:text-2xl font-serif text-white">
                  ¿Buscas huevos, pollos o servicio de incubación?
                </h2>
                <p className="text-sm text-sage-100/85">
                  Revisa nuestro catálogo o arma tu consulta indicando la raza y entrega.
                </p>
              </div>
              <div className="flex flex-col sm:flex-row justify-center gap-3">
                <Link
                  href="/catalogo"
                  className="btn-sheen group min-h-[44px] inline-flex items-center justify-center gap-2 bg-yolk-500 hover:bg-yolk-600 text-forest-900 px-6 py-2.5 rounded-xl font-semibold text-sm"
                >
                  <span>Ver catálogo</span>
                  <ArrowRight size={16} className="transition-transform duration-200 group-hover:translate-x-1" />
                </Link>
                <Link
                  href="/contacto"
                  className="btn-sheen min-h-[44px] inline-flex items-center justify-center border border-white/25 hover:border-yolk-500 text-white px-6 py-2.5 rounded-xl font-medium text-sm"
                >
                  Envíos y contacto
                </Link>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
