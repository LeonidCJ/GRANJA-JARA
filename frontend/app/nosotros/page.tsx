import type { Metadata } from 'next';
import {
  HeartHandshake,
  Stethoscope,
  ShieldCheck,
  MessageCircle,
  Camera,
  Truck,
  Sprout,
  MapPin,
  Thermometer,
} from 'lucide-react';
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

  const mosaico = [
    {
      src: '/images/hero/hero-amazonas.jpg',
      etiqueta: 'Ubicación',
      titulo: 'Pueblo tranquilo en Amazonas',
    },
    {
      src: '/images/hero/hero-granja.jpg',
      etiqueta: 'Área de aves',
      titulo: 'Espacio dedicado para las gallinas',
    },
    {
      src: '/images/productos/servicio-incubacion.jpg',
      etiqueta: 'Incubación',
      titulo: 'Ambiente aparte con incubadora',
    },
  ];

  return (
    <div className="bg-cream-100 min-h-screen">
      {/* Encabezado fotográfico centrado con separador orgánico */}
      <section className="relative bg-forest-900 pt-28 pb-20 sm:pt-32 sm:pb-24 px-4 sm:px-6 lg:px-8 text-center overflow-hidden">
        <div aria-hidden="true" className="absolute inset-0">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/hero/hero-amazonas.jpg"
            alt=""
            className="w-full h-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-forest-900/86 via-forest-900/76 to-forest-900/94" />
        </div>

        <div className="max-w-2xl mx-auto space-y-3.5 animate-slide-up relative z-10">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-forest-900/60 backdrop-blur-xs border border-yolk-500/35 text-yolk-500 text-xs font-semibold uppercase tracking-widest">
            <Sprout size={13} />
            <span>Quiénes somos · Amazonas</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-serif text-white">
            Nosotros
          </h1>
          <p className="text-sm sm:text-base text-sage-100/95 text-balance">
            Un proyecto familiar en Amazonas dedicado a la crianza de aves de raza, venta de huevos y servicio de incubación.
          </p>

          <div className="flex flex-wrap justify-center gap-2 pt-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 backdrop-blur-xs border border-white/15 text-xs text-sage-100">
              <Sprout size={12} className="text-yolk-500" />
              <span>6 razas · 5 líneas Brahma</span>
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 backdrop-blur-xs border border-white/15 text-xs text-sage-100">
              <Thermometer size={12} className="text-yolk-500" />
              <span>Incubadora aparte</span>
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 backdrop-blur-xs border border-white/15 text-xs text-sage-100">
              <MapPin size={12} className="text-yolk-500" />
              <span>Amazonas y Lima</span>
            </span>
          </div>
        </div>
        <WaveDivider fillClass="fill-white" className="absolute bottom-0 left-0 right-0 -mb-px z-10" />
      </section>

      {/* Historia centrada + mosaico editorial + cifras reales */}
      <section className="py-12 sm:py-16 lg:py-20 px-4 sm:px-6 lg:px-8 bg-white overflow-x-clip">
        <div className="max-w-5xl mx-auto text-center space-y-12">
          <div className="space-y-8">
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
          </div>

          {/* Mosaico visual de 3 columnas */}
          <div className="space-y-3">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {mosaico.map((item, idx) => (
                <Reveal key={item.etiqueta} delay={idx * 80}>
                  <div className="group relative aspect-[4/3] rounded-3xl overflow-hidden border border-stone-200/80 shadow-soft bg-forest-900">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={item.src}
                      alt={item.titulo}
                      className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-forest-900/85 via-forest-900/15 to-transparent" />
                    <div className="absolute bottom-0 inset-x-0 p-4 text-center space-y-0.5">
                      <p className="text-[11px] font-semibold uppercase tracking-widest text-yolk-500">
                        {item.etiqueta}
                      </p>
                      <p className="font-serif text-base text-white leading-snug">
                        {item.titulo}
                      </p>
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>
            <p className="text-xs text-stone-500">
              Fotografías ilustrativas referenciales. Puedes pedir fotos reales actuales por WhatsApp.
            </p>
          </div>

          <div className="pt-2">
            <EggStats />
          </div>
        </div>
      </section>

      {/* Recorrido interactivo de áreas */}
      <section className="py-14 sm:py-18 lg:py-20 px-4 sm:px-6 lg:px-8 bg-cream-100 border-y border-stone-200/70">
        <div className="max-w-6xl mx-auto space-y-8">
          <Reveal>
            <SectionHeading eyebrow="Recorrido interactivo" title="Conoce" accent="nuestras áreas" />
          </Reveal>

          <Reveal delay={60}>
            <RecorridoGranja />
          </Reveal>
        </div>
      </section>

      {/* Cómo funciona un pedido (3 pasos conectados) */}
      <section className="py-14 sm:py-18 lg:py-20 px-4 sm:px-6 lg:px-8 bg-white border-b border-stone-200/70">
        <div className="max-w-6xl mx-auto space-y-10">
          <Reveal>
            <SectionHeading eyebrow="Paso a paso" title="Cómo hacer" accent="un pedido" />
          </Reveal>

          <div className="relative">
            {/* Línea conectora punteada solo en escritorio */}
            <div
              aria-hidden="true"
              className="hidden md:block absolute top-14 left-[18%] right-[18%] border-t-2 border-dashed border-yolk-500/45 z-0"
            />

            <div className="relative z-10 grid grid-cols-1 md:grid-cols-3 gap-6">
              {pasosPedido.map((paso, idx) => {
                const Icon = paso.icon;
                return (
                  <Reveal key={paso.num} delay={idx * 80} className="h-full">
                    <div className="group relative h-full bg-cream-100 rounded-3xl border border-stone-200/80 hover:border-yolk-500/60 hover:shadow-soft hover:-translate-y-1 transition-all duration-300 p-7 flex flex-col items-center text-center space-y-3.5 overflow-hidden">
                      <span
                        aria-hidden="true"
                        className="absolute top-2 right-4 font-serif text-6xl font-bold text-forest-900/[0.05] select-none pointer-events-none"
                      >
                        {paso.num}
                      </span>

                      <div className="relative w-14 h-14 rounded-2xl bg-forest-900 text-yolk-500 flex items-center justify-center shadow-md ring-4 ring-white group-hover:scale-105 transition-transform">
                        <Icon size={23} strokeWidth={1.8} />
                        <span className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-yolk-500 text-forest-900 text-[11px] font-extrabold flex items-center justify-center shadow-xs">
                          {idx + 1}
                        </span>
                      </div>

                      <h3 className="font-serif text-xl font-bold text-forest-900 pt-1">
                        {paso.titulo}
                      </h3>
                      <p className="text-sm text-stone-600 leading-relaxed max-w-xs text-balance">
                        {paso.desc}
                      </p>
                    </div>
                  </Reveal>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Valores */}
      <section className="py-14 sm:py-16 px-4 sm:px-6 lg:px-8 bg-cream-100 border-b border-stone-200/70">
        <div className="max-w-6xl mx-auto space-y-8">
          <Reveal>
            <SectionHeading eyebrow="Forma de trabajo" title="Lo que" accent="priorizamos" />
          </Reveal>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {valores.map((valor, idx) => {
              const Icon = valor.icon;
              return (
                <Reveal key={valor.title} delay={idx * 80} className="h-full">
                  <div className="group h-full bg-white p-7 rounded-3xl border border-stone-200/90 hover:border-forest-300 hover:shadow-soft hover:-translate-y-1 transition-all duration-300 flex flex-col items-center text-center space-y-3">
                    <div className="w-12 h-12 rounded-2xl bg-forest-50 border border-forest-100 group-hover:bg-yolk-500 group-hover:border-yolk-500 flex items-center justify-center text-forest-900 transition-colors duration-300">
                      <Icon size={21} strokeWidth={1.8} />
                    </div>
                    <h3 className="text-xl font-serif font-bold text-forest-900">{valor.title}</h3>
                    <p className="text-sm text-stone-600 leading-relaxed max-w-xs text-balance">{valor.desc}</p>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* Preguntas Frecuentes Interactivas */}
      <section className="py-14 sm:py-18 lg:py-20 px-4 sm:px-6 lg:px-8 bg-white">
        <div className="max-w-6xl mx-auto space-y-8">
          <Reveal>
            <SectionHeading eyebrow="Dudas comunes" title="Preguntas" accent="frecuentes" />
          </Reveal>

          <Reveal delay={60}>
            <FaqAcordeon />
          </Reveal>
        </div>
      </section>

      {/* Banner cálido editorial con collage de fotos */}
      <BannerConsulta
        topBgClass="bg-white"
        titulo={
          <>
            ¿Tienes alguna duda sobre nuestra{' '}
            <span className="text-forest-700 font-medium italic">granja</span>?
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
