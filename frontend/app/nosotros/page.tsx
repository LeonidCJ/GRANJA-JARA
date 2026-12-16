import type { Metadata } from 'next';
import Link from 'next/link';
import { HeartHandshake, Stethoscope, ShieldCheck, ArrowRight } from 'lucide-react';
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
      {/* Encabezado compacto alineado */}
      <section className="bg-forest-900 pt-24 pb-10 sm:pt-28 sm:pb-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto space-y-2">
          <p className="text-xs font-semibold uppercase tracking-widest text-yolk-500">
            Quiénes somos
          </p>
          <h1 className="text-3xl sm:text-5xl font-serif text-white">
            Nosotros
          </h1>
          <p className="text-sm sm:text-base text-sage-100/90 max-w-xl">
            Un proyecto familiar dedicado a la crianza de aves Brahma y venta directa de huevos.
          </p>
        </div>
      </section>

      {/* Historia concisa */}
      <section className="py-12 sm:py-16 px-4 sm:px-6 lg:px-8 bg-white border-b border-stone-200/70">
        <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          <div className="lg:col-span-7 space-y-4">
            <h2 className="text-2xl sm:text-4xl font-serif text-forest-900 leading-tight">
              Crianza familiar en un pueblo tranquilo
            </h2>
            <p className="text-base text-stone-600 leading-relaxed">
              Granja Jara funciona en un pueblo con poca contaminación. Iniciamos este proyecto en familia para ofrecer huevos frescos, huevos fértiles y ejemplares de raza Brahma.
            </p>
            <p className="text-base text-stone-600 leading-relaxed">
              Contamos con un espacio dedicado para nuestras gallinas y otro ambiente aparte para la incubadora. Alimentamos a las aves con comida especial y les aplicamos sus vacunas correspondientes.
            </p>
          </div>

          <div className="lg:col-span-5">
            <div className="w-full max-w-sm lg:ml-auto aspect-[4/3] sm:aspect-square rounded-2xl overflow-hidden shadow-soft">
              <FarmHouseEmblem />
            </div>
          </div>
        </div>
      </section>

      {/* Valores */}
      <section className="py-12 sm:py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto space-y-8">
          <div className="space-y-1">
            <p className="text-xs font-semibold uppercase tracking-widest text-yolk-600">
              Forma de trabajo
            </p>
            <h2 className="text-2xl sm:text-3xl font-serif text-forest-900">
              Lo que priorizamos
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {valores.map((valor) => {
              const Icon = valor.icon;
              return (
                <div
                  key={valor.title}
                  className="bg-white p-6 rounded-2xl border border-stone-200/90 space-y-3"
                >
                  <div className="w-11 h-11 rounded-xl bg-forest-50 border border-forest-100 flex items-center justify-center text-forest-900">
                    <Icon size={20} strokeWidth={1.8} />
                  </div>
                  <h3 className="text-lg font-serif text-forest-900">{valor.title}</h3>
                  <p className="text-sm text-stone-600 leading-relaxed">{valor.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* CTA compacto */}
      <section className="pb-14 sm:pb-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto bg-forest-900 rounded-2xl p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
          <div className="space-y-1">
            <h2 className="text-xl sm:text-2xl font-serif text-white">
              ¿Tienes alguna duda sobre nuestros productos?
            </h2>
            <p className="text-sm text-sage-100/85">
              Escríbenos y te respondemos directamente.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3 shrink-0">
            <Link
              href="/catalogo"
              className="min-h-[44px] inline-flex items-center justify-center gap-2 bg-yolk-500 hover:bg-yolk-600 text-forest-900 px-5 py-2.5 rounded-xl font-semibold text-sm transition-colors"
            >
              <span>Ver productos</span>
              <ArrowRight size={16} />
            </Link>
            <Link
              href="/contacto"
              className="min-h-[44px] inline-flex items-center justify-center border border-white/25 hover:border-yolk-500 text-white px-5 py-2.5 rounded-xl font-medium text-sm transition-colors"
            >
              Contacto
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
