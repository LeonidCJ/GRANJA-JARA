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
  Wind,
  ExternalLink,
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
import { SITE_CONFIG } from '@/data/site';

export const metadata: Metadata = {
  title: 'Nosotros',
  description:
    'Historia familiar y forma de trabajo transparente en Granja Jara, ubicada en Jumbilla, Bongará, Amazonas, Perú.',
};

const MAPS_JUMBILLA_URL =
  'https://www.google.com/maps/search/?api=1&query=Jumbilla%2C+Bongara%2C+Amazonas%2C+Peru';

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
      desc: 'Acordamos el retiro en el establecimiento (Jumbilla), envío por ETSA o envío a Lima por Framel.',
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
      {/* Encabezado editorial limpio (sin repetir fotos del cuerpo) */}
      <section className="relative bg-gradient-to-b from-forest-900 via-forest-900 to-[#1f3f29] pt-28 pb-20 sm:pt-32 sm:pb-24 lg:pt-36 lg:pb-28 px-4 sm:px-6 lg:px-8 text-center overflow-hidden">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[38rem] h-[20rem] rounded-full bg-yolk-500/10 blur-3xl" />
          <div className="hidden md:block absolute -left-24 top-1/2 -translate-y-1/2 w-72 h-72 rounded-full border border-yolk-500/12" />
          <div className="hidden md:block absolute -right-24 top-1/2 -translate-y-1/2 w-72 h-72 rounded-full border border-yolk-500/12" />
        </div>

        <div className="max-w-3xl mx-auto space-y-4 animate-slide-up relative z-10">
          <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/8 border border-yolk-500/35 text-yolk-500 text-xs sm:text-sm font-semibold uppercase tracking-widest">
            <Sprout size={14} />
            <span>Quiénes somos · Jumbilla, Amazonas</span>
          </div>
          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-serif text-white">
            Nosotros
          </h1>
          <p className="text-sm sm:text-base lg:text-lg text-sage-100/90 text-balance max-w-2xl mx-auto">
            Un proyecto familiar en {SITE_CONFIG.ubicacion} dedicado a la crianza de aves de raza, venta de huevos y servicio de incubación.
          </p>

          <div className="flex flex-wrap justify-center gap-2.5 pt-2">
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/10 border border-white/15 text-xs sm:text-sm text-sage-100">
              <Sprout size={13} className="text-yolk-500" />
              <span>6 razas · 5 líneas Brahma</span>
            </span>
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/10 border border-white/15 text-xs sm:text-sm text-sage-100">
              <Thermometer size={13} className="text-yolk-500" />
              <span>Incubadora aparte</span>
            </span>
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/10 border border-white/15 text-xs sm:text-sm text-sage-100">
              <MapPin size={13} className="text-yolk-500" />
              <span>Jumbilla, Bongará</span>
            </span>
          </div>
        </div>
        <WaveDivider fillClass="fill-white" className="absolute bottom-0 left-0 right-0 -mb-px z-10" />
      </section>

      {/* Historia centrada + foto real de Jumbilla + cifras reales */}
      <section className="py-14 sm:py-18 lg:py-22 px-4 sm:px-6 lg:px-8 bg-white overflow-x-clip">
        <div className="max-w-7xl mx-auto text-center space-y-14 lg:space-y-16">
          <div className="space-y-8">
            <Reveal>
              <div className="relative w-60 sm:w-72 mx-auto">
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
              <div className="max-w-3xl mx-auto space-y-4">
                <h2 className="text-3xl sm:text-4xl lg:text-5xl font-serif font-bold text-forest-900 leading-tight text-balance">
                  Crianza familiar en{' '}
                  <span className="font-medium italic text-forest-700">Jumbilla, Bongará</span>
                </h2>
                <p className="text-base lg:text-lg text-stone-600 leading-relaxed text-balance">
                  Granja Jara funciona en un pueblo tranquilo de Amazonas con poca contaminación. Criamos aves de raza Brahma (en 5 líneas de color), Colombiano Gigante, Orpington, Plymouth Rock, Cochinchino y Silkie.
                </p>
                <p className="text-base lg:text-lg text-stone-600 leading-relaxed text-balance">
                  Contamos con un espacio dedicado para nuestras gallinas y otro ambiente aparte para la incubadora, donde también brindamos el servicio de incubación. Alimentamos a las aves con comida especial y aplicamos sus vacunas correspondientes.
                </p>
              </div>
            </Reveal>
          </div>

          {/* Tarjeta destacada con la fotografía REAL de Jumbilla */}
          <Reveal delay={80}>
            <div className="bg-cream-100 rounded-3xl border border-stone-200/90 shadow-soft overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
              <div className="lg:col-span-6 relative aspect-[16/9] lg:aspect-auto lg:min-h-[380px] bg-forest-900 overflow-hidden">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/jumbilla-amazonas.jpg"
                  alt="Vista panorámica real de Jumbilla, Bongará, Amazonas, Perú"
                  className="w-full h-full object-cover object-center"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-forest-900/55 via-transparent to-transparent" />
                <span className="absolute top-4 left-4 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-forest-900/85 backdrop-blur-xs border border-yolk-500/45 text-yolk-500 text-xs font-semibold uppercase tracking-wider shadow-sm">
                  <MapPin size={13} />
                  <span>Foto real · Jumbilla</span>
                </span>
              </div>

              <div className="lg:col-span-6 p-7 sm:p-10 lg:p-14 flex flex-col items-center justify-center text-center space-y-5">
                <div className="space-y-2 max-w-lg mx-auto">
                  <p className="text-xs sm:text-sm font-semibold uppercase tracking-widest text-yolk-600">
                    Nuestra ubicación
                  </p>
                  <h3 className="text-2xl sm:text-3xl font-serif font-bold text-forest-900">
                    Jumbilla, Bongará, Amazonas
                  </h3>
                  <p className="text-sm sm:text-base text-stone-600 leading-relaxed text-balance">
                    Estamos ubicados en la capital de la provincia de Bongará, en un entorno tranquilo y con poca contaminación. Desde aquí atendemos retiros en el establecimiento y coordinamos envíos hacia todo Amazonas y Lima.
                  </p>
                </div>

                <div className="flex flex-wrap justify-center gap-2.5">
                  <span className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-stone-200 text-xs sm:text-sm font-medium text-forest-900">
                    <Wind size={15} className="text-yolk-600" />
                    <span>Poca contaminación</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-stone-200 text-xs sm:text-sm font-medium text-forest-900">
                    <Truck size={15} className="text-yolk-600" />
                    <span>Salidas por ETSA y Framel</span>
                  </span>
                </div>

                <a
                  href={MAPS_JUMBILLA_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-forest-900 hover:text-yolk-600 transition-colors border-b-2 border-yolk-500 pb-0.5 pt-1"
                >
                  <span>Ver Jumbilla en Google Maps</span>
                  <ExternalLink size={14} />
                </a>
              </div>
            </div>
          </Reveal>

          <div className="pt-2">
            <EggStats />
          </div>
        </div>
      </section>

      {/* Recorrido interactivo de áreas (3 fotos editoriales únicas) */}
      <section className="py-14 sm:py-18 lg:py-22 px-4 sm:px-6 lg:px-8 bg-cream-100 border-y border-stone-200/70">
        <div className="max-w-7xl mx-auto space-y-10">
          <Reveal>
            <SectionHeading eyebrow="Recorrido interactivo" title="Conoce" accent="nuestras áreas" />
          </Reveal>

          <Reveal delay={60}>
            <RecorridoGranja />
          </Reveal>
        </div>
      </section>

      {/* Cómo funciona un pedido (3 pasos conectados) */}
      <section className="py-14 sm:py-18 lg:py-22 px-4 sm:px-6 lg:px-8 bg-white border-b border-stone-200/70">
        <div className="max-w-7xl mx-auto space-y-12">
          <Reveal>
            <SectionHeading eyebrow="Paso a paso" title="Cómo hacer" accent="un pedido" />
          </Reveal>

          <div className="relative">
            {/* Línea conectora punteada solo en escritorio */}
            <div
              aria-hidden="true"
              className="hidden md:block absolute top-14 left-[18%] right-[18%] border-t-2 border-dashed border-yolk-500/45 z-0"
            />

            <div className="relative z-10 grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
              {pasosPedido.map((paso, idx) => {
                const Icon = paso.icon;
                return (
                  <Reveal key={paso.num} delay={idx * 80} className="h-full">
                    <div className="group relative h-full bg-cream-100 rounded-3xl border border-stone-200/80 hover:border-yolk-500/60 hover:shadow-soft hover:-translate-y-1 transition-all duration-300 p-7 sm:p-8 flex flex-col items-center text-center space-y-4 overflow-hidden">
                      <span
                        aria-hidden="true"
                        className="absolute top-2 right-5 font-serif text-6xl lg:text-7xl font-bold text-forest-900/[0.05] select-none pointer-events-none"
                      >
                        {paso.num}
                      </span>

                      <div className="relative w-15 h-15 rounded-2xl bg-forest-900 text-yolk-500 flex items-center justify-center shadow-md ring-4 ring-white group-hover:scale-105 transition-transform">
                        <Icon size={24} strokeWidth={1.8} />
                        <span className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-yolk-500 text-forest-900 text-xs font-extrabold flex items-center justify-center shadow-xs">
                          {idx + 1}
                        </span>
                      </div>

                      <h3 className="font-serif text-xl lg:text-2xl font-bold text-forest-900 pt-1">
                        {paso.titulo}
                      </h3>
                      <p className="text-sm lg:text-base text-stone-600 leading-relaxed max-w-sm text-balance">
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
      <section className="py-14 sm:py-18 px-4 sm:px-6 lg:px-8 bg-cream-100 border-b border-stone-200/70">
        <div className="max-w-7xl mx-auto space-y-10">
          <Reveal>
            <SectionHeading eyebrow="Forma de trabajo" title="Lo que" accent="priorizamos" />
          </Reveal>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
            {valores.map((valor, idx) => {
              const Icon = valor.icon;
              return (
                <Reveal key={valor.title} delay={idx * 80} className="h-full">
                  <div className="group h-full bg-white p-7 sm:p-8 rounded-3xl border border-stone-200/90 hover:border-forest-300 hover:shadow-soft hover:-translate-y-1 transition-all duration-300 flex flex-col items-center text-center space-y-3.5">
                    <div className="w-13 h-13 rounded-2xl bg-forest-50 border border-forest-100 group-hover:bg-yolk-500 group-hover:border-yolk-500 flex items-center justify-center text-forest-900 transition-colors duration-300">
                      <Icon size={22} strokeWidth={1.8} />
                    </div>
                    <h3 className="text-xl lg:text-2xl font-serif font-bold text-forest-900">{valor.title}</h3>
                    <p className="text-sm lg:text-base text-stone-600 leading-relaxed max-w-sm text-balance">{valor.desc}</p>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* Preguntas Frecuentes Interactivas (2 columnas en escritorio) */}
      <section className="py-14 sm:py-18 lg:py-22 px-4 sm:px-6 lg:px-8 bg-white">
        <div className="max-w-7xl mx-auto space-y-10">
          <Reveal>
            <SectionHeading eyebrow="Dudas comunes" title="Preguntas" accent="frecuentes" />
          </Reveal>

          <Reveal delay={60}>
            <FaqAcordeon />
          </Reveal>
        </div>
      </section>

      {/* Banner cálido editorial (sin repetir fotos) */}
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
