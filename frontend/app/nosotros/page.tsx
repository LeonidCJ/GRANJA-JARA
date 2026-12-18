import type { Metadata } from 'next';
import Link from 'next/link';
import { HeartHandshake, Stethoscope, ShieldCheck, ArrowRight } from 'lucide-react';
import { FarmHouseEmblem } from '@/components/ui/FarmIcons';
import Reveal from '@/components/ui/Reveal';
import FaqAcordeon from '@/components/interactivo/FaqAcordeon';

export const metadata: Metadata = {
  title: 'Nosotros',
  description:
    'Historia familiar y forma de trabajo transparente en Granja Jara, Amazonas.',
};

export default function NosotrosPage() {
  const valores = [
    {
      title: 'Transparencia',
      icon: ShieldCheck,
      desc: 'Explicamos con claridad cómo criamos y qué vendemos, sin exageraciones.',
    },
    {
      title: 'Trato directo',
      icon: HeartHandshake,
      desc: 'Respondemos cada consulta directamente por WhatsApp antes de coordinar.',
    },
    {
      title: 'Cuidado práctico',
      icon: Stethoscope,
      desc: 'Comida especial, vacunas y espacios separados para gallinas e incubación.',
    },
  ];

  return (
    <div className="bg-cream-100 min-h-screen">
      {/* Encabezado centrado */}
      <section className="bg-forest-900 pt-24 pb-10 sm:pt-28 sm:pb-12 px-4 sm:px-6 lg:px-8 text-center">
        <div className="max-w-2xl mx-auto space-y-2 animate-slide-up">
          <p className="text-xs font-semibold uppercase tracking-widest text-yolk-500">
            Quiénes somos
          </p>
          <h1 className="text-3xl sm:text-5xl font-serif text-white">
            Nosotros
          </h1>
          <p className="text-sm sm:text-base text-sage-100/90">
            Un proyecto familiar en Amazonas dedicado a la crianza de aves de raza, venta de huevos y servicio de incubación.
          </p>
        </div>
      </section>

      {/* Historia centrada */}
      <section className="py-12 sm:py-16 px-4 sm:px-6 lg:px-8 bg-white border-b border-stone-200/70">
        <div className="max-w-3xl mx-auto text-center space-y-8">
          <Reveal>
            <div className="w-64 sm:w-72 mx-auto aspect-square rounded-2xl overflow-hidden shadow-soft">
              <FarmHouseEmblem />
            </div>
          </Reveal>

          <Reveal delay={80}>
            <div className="space-y-4">
              <h2 className="text-2xl sm:text-4xl font-serif text-forest-900 leading-tight">
                Crianza familiar en un pueblo tranquilo de Amazonas
              </h2>
              <p className="text-base text-stone-600 leading-relaxed">
                Granja Jara funciona en un pueblo con poca contaminación. Criamos aves de raza Brahma (en 5 líneas de color), Colombiano Gigante, Orpington, Plymouth Rock, Cochinchino y Silkie.
              </p>
              <p className="text-base text-stone-600 leading-relaxed">
                Contamos con un espacio dedicado para nuestras gallinas y otro ambiente aparte para la incubadora, donde también brindamos el servicio de incubación. Alimentamos a las aves con comida especial y aplicamos sus vacunas correspondientes.
              </p>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Valores */}
      <section className="py-12 sm:py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto space-y-8">
          <Reveal>
            <div className="text-center max-w-xl mx-auto space-y-1.5">
              <p className="text-xs font-semibold uppercase tracking-widest text-yolk-600">
                Forma de trabajo
              </p>
              <h2 className="text-2xl sm:text-3xl font-serif text-forest-900">
                Lo que priorizamos
              </h2>
            </div>
          </Reveal>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {valores.map((valor, idx) => {
              const Icon = valor.icon;
              return (
                <Reveal key={valor.title} delay={idx * 90} className="h-full">
                  <div className="group h-full bg-white p-6 rounded-2xl border border-stone-200/90 hover:border-forest-300 hover:shadow-soft hover:-translate-y-1 transition-all duration-300 flex flex-col items-center text-center space-y-3">
                    <div className="w-11 h-11 rounded-xl bg-forest-50 border border-forest-100 group-hover:bg-yolk-500 group-hover:border-yolk-500 flex items-center justify-center text-forest-900 transition-colors duration-300">
                      <Icon size={20} strokeWidth={1.8} />
                    </div>
                    <h3 className="text-lg font-serif text-forest-900">{valor.title}</h3>
                    <p className="text-sm text-stone-600 leading-relaxed max-w-xs">{valor.desc}</p>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* Preguntas Frecuentes Interactivas */}
      <section className="py-12 sm:py-16 px-4 sm:px-6 lg:px-8 bg-white border-y border-stone-200/70">
        <div className="max-w-6xl mx-auto space-y-8">
          <Reveal>
            <div className="text-center max-w-xl mx-auto space-y-1.5">
              <p className="text-xs font-semibold uppercase tracking-widest text-yolk-600">
                Dudas comunes
              </p>
              <h2 className="text-2xl sm:text-3xl font-serif text-forest-900">
                Preguntas frecuentes
              </h2>
            </div>
          </Reveal>

          <Reveal delay={80}>
            <FaqAcordeon />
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
                  ¿Tienes alguna duda sobre nuestros productos o envíos?
                </h2>
                <p className="text-sm text-sage-100/85">
                  Escríbenos y te respondemos directamente.
                </p>
              </div>
              <div className="flex flex-col sm:flex-row justify-center gap-3">
                <Link
                  href="/catalogo"
                  className="btn-sheen group min-h-[44px] inline-flex items-center justify-center gap-2 bg-yolk-500 hover:bg-yolk-600 text-forest-900 px-6 py-2.5 rounded-xl font-semibold text-sm"
                >
                  <span>Ver productos</span>
                  <ArrowRight size={16} className="transition-transform duration-200 group-hover:translate-x-1" />
                </Link>
                <Link
                  href="/contacto"
                  className="btn-sheen min-h-[44px] inline-flex items-center justify-center border border-white/25 hover:border-yolk-500 text-white px-6 py-2.5 rounded-xl font-medium text-sm"
                >
                  Contacto
                </Link>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
