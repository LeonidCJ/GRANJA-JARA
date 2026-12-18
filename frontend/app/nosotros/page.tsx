import type { Metadata } from 'next';
import { HeartHandshake, Stethoscope, ShieldCheck, MessageCircle, Camera, Truck } from 'lucide-react';
import { FarmHouseEmblem } from '@/components/ui/FarmIcons';
import Reveal from '@/components/ui/Reveal';
import RecorridoGranja from '@/components/interactivo/RecorridoGranja';
import FaqAcordeon from '@/components/interactivo/FaqAcordeon';
import BannerConsulta from '@/components/ui/BannerConsulta';
import WaveDivider from '@/components/ui/WaveDivider';
import SectionHeading, { BurstStrokes } from '@/components/ui/SectionHeading';
import StampBadge from '@/components/ui/StampBadge';
import EggStats from '@/components/interactivo/EggStats';

export const metadata: Metadata = {
  title: 'Nosotros',
  description:
    'Historia familiar y forma de trabajo transparente en Granja Jara, Amazonas.',
};

export default function NosotrosPage() {
  const pasosPedido = [
    {
      num: '01',
      icon: MessageCircle,
      titulo: 'Escríbenos por WhatsApp',
      desc: 'Cuéntanos qué necesitas (huevos, pollos o servicio de incubación), la raza y la cantidad aproximada.',
    },
    {
      num: '02',
      icon: Camera,
      titulo: 'Confirmamos disponibilidad',
      desc: 'Te indicamos precios actualizados, disponibilidad semanal y te enviamos fotos reales de nuestros ejemplares.',
    },
    {
      num: '03',
      icon: Truck,
      titulo: 'Coordinamos la entrega',
      desc: 'Acordamos el retiro en el establecimiento (Amazonas), envío por ETSA o envío a Lima por Framel.',
    },
  ];

  const valores = [
    {
      title: 'Transparencia',
      icon: ShieldCheck,
      desc: 'Explicamos con claridad cómo criamos y qué vendemos, sin exageraciones ni promesas irreales.',
    },
    {
      title: 'Trato directo',
      icon: HeartHandshake,
      desc: 'Respondemos cada consulta directamente por WhatsApp para resolver tus dudas antes de coordinar.',
    },
    {
      title: 'Cuidado práctico',
      icon: Stethoscope,
      desc: 'Comida especial para aves, vacunación aplicada y espacios separados para gallinas e incubación.',
    },
  ];

  return (
    <div className="bg-cream-100 min-h-screen">
      {/* Encabezado centrado con separador orgánico */}
      <section className="relative bg-forest-900 pt-24 pb-16 sm:pt-28 sm:pb-20 px-4 sm:px-6 lg:px-8 text-center overflow-hidden">
        <div className="max-w-2xl mx-auto space-y-2 animate-slide-up relative z-10">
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
        <WaveDivider fillClass="fill-white" className="absolute bottom-0 left-0 right-0 -mb-px" />
      </section>

      {/* Historia centrada + cifras reales */}
      <section className="py-12 sm:py-16 lg:py-20 px-4 sm:px-6 lg:px-8 bg-white">
        <div className="max-w-4xl mx-auto text-center space-y-10">
          <Reveal>
            <div className="relative w-60 sm:w-68 mx-auto">
              <BurstStrokes className="absolute -top-3 -left-3 z-10 w-8 h-8" />
              <div className="w-full aspect-square rounded-full overflow-hidden shadow-soft border-4 border-yolk-500/70">
                <FarmHouseEmblem />
              </div>
              <StampBadge
                variant="light"
                className="absolute -bottom-3 -right-10 sm:-bottom-4 sm:-right-14 z-20"
              />
            </div>
          </Reveal>

          <Reveal delay={60}>
            <div className="max-w-2xl mx-auto space-y-4">
              <h2 className="text-2xl sm:text-4xl font-serif font-bold text-forest-900 leading-tight">
                Crianza familiar en un pueblo{' '}
                <span className="font-medium italic text-forest-700">tranquilo de Amazonas</span>
              </h2>
              <p className="text-base text-stone-600 leading-relaxed text-balance">
                Granja Jara funciona en un pueblo con poca contaminación. Criamos aves de raza Brahma (en 5 líneas de color), Colombiano Gigante, Orpington, Plymouth Rock, Cochinchino y Silkie.
              </p>
              <p className="text-base text-stone-600 leading-relaxed text-balance">
                Contamos con un espacio dedicado para nuestras gallinas y otro ambiente aparte para la incubadora, donde también brindamos el servicio de incubación. Alimentamos a las aves con comida especial y aplicamos sus vacunas correspondientes.
              </p>
            </div>
          </Reveal>

          <div className="pt-2">
            <EggStats />
          </div>
        </div>
      </section>

      {/* Recorrido interactivo de áreas */}
      <section className="py-12 sm:py-16 lg:py-20 px-4 sm:px-6 lg:px-8 bg-cream-100 border-y border-stone-200/70">
        <div className="max-w-6xl mx-auto space-y-8">
          <Reveal>
            <SectionHeading eyebrow="Recorrido interactivo" title="Conoce" accent="nuestras áreas" watermark />
          </Reveal>

          <Reveal delay={60}>
            <RecorridoGranja />
          </Reveal>
        </div>
      </section>

      {/* Cómo funciona un pedido (3 pasos) */}
      <section className="py-12 sm:py-16 lg:py-20 px-4 sm:px-6 lg:px-8 bg-white border-b border-stone-200/70">
        <div className="max-w-6xl mx-auto space-y-10">
          <Reveal>
            <SectionHeading eyebrow="Paso a paso" title="Cómo hacer" accent="un pedido" watermark />
          </Reveal>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {pasosPedido.map((paso, idx) => {
              const Icon = paso.icon;
              return (
                <Reveal key={paso.num} delay={idx * 80} className="h-full">
                  <div className="h-full bg-cream-100 rounded-2xl border border-stone-200/80 p-6 sm:p-7 flex flex-col items-center text-center space-y-3">
                    <span className="text-xs font-bold text-yolk-600 bg-yolk-500/15 border border-yolk-500/30 px-2.5 py-0.5 rounded-full">
                      Paso {paso.num}
                    </span>
                    <div className="w-12 h-12 rounded-xl bg-forest-900 text-yolk-500 flex items-center justify-center">
                      <Icon size={21} strokeWidth={1.8} />
                    </div>
                    <h3 className="font-serif text-lg text-forest-900">{paso.titulo}</h3>
                    <p className="text-sm text-stone-600 leading-relaxed max-w-xs">{paso.desc}</p>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* Valores */}
      <section className="py-12 sm:py-16 px-4 sm:px-6 lg:px-8 bg-cream-100 border-b border-stone-200/70">
        <div className="max-w-6xl mx-auto space-y-8">
          <Reveal>
            <SectionHeading eyebrow="Forma de trabajo" title="Lo que" accent="priorizamos" watermark />
          </Reveal>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {valores.map((valor, idx) => {
              const Icon = valor.icon;
              return (
                <Reveal key={valor.title} delay={idx * 80} className="h-full">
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
      <section className="py-12 sm:py-16 lg:py-20 px-4 sm:px-6 lg:px-8 bg-white">
        <div className="max-w-6xl mx-auto space-y-8">
          <Reveal>
            <SectionHeading eyebrow="Dudas comunes" title="Preguntas" accent="frecuentes" watermark />
          </Reveal>

          <Reveal delay={60}>
            <FaqAcordeon />
          </Reveal>
        </div>
      </section>

      {/* Banner continuo a pantalla completa */}
      <BannerConsulta
        topBgClass="bg-white"
        titulo={
          <>
            ¿Tienes alguna duda sobre nuestra{' '}
            <span className="text-yolk-500 italic">granja</span>?
          </>
        }
        subtitulo="Escríbenos por WhatsApp para coordinar pedidos, consultar por nuestras razas o agendar servicio de incubación."
        mensajeWhatsApp="Hola Granja Jara, quisiera hacer una consulta sobre sus productos y envíos."
        botonSecundarioTexto="Ver catálogo completo"
        botonSecundarioHref="/catalogo"
      />
    </div>
  );
}
