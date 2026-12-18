import type { Metadata } from 'next';
import Link from 'next/link';
import {
  MessageCircle,
  Camera,
  Truck,
  Sprout,
  MapPin,
  Thermometer,
  Wind,
  ExternalLink,
  ArrowRight,
} from 'lucide-react';
import { FarmHouseEmblem } from '@/components/ui/FarmIcons';
import Reveal from '@/components/ui/Reveal';
import RecorridoGranja from '@/components/interactivo/RecorridoGranja';
import FaqAcordeon from '@/components/interactivo/FaqAcordeon';
import PageHeader from '@/components/ui/PageHeader';
import WaveDivider from '@/components/ui/WaveDivider';
import SectionHeading, { BurstStrokes } from '@/components/ui/SectionHeading';
import StampBadge from '@/components/ui/StampBadge';
import { SITE_CONFIG, getWhatsAppUrl } from '@/data/site';

export const metadata: Metadata = {
  title: 'Nosotros',
  description:
    'Historia familiar y forma de trabajo transparente en Granja Jara, ubicada en Jumbilla, Bongará, Amazonas, Perú.',
};

export default function NosotrosPage() {
  const whatsappUrl = getWhatsAppUrl(
    'Hola Granja Jara, tengo una consulta sobre sus aves o el servicio de incubación.'
  );

  const pasosPedido = [
    {
      num: '01',
      icon: MessageCircle,
      titulo: 'Escríbenos',
      desc: 'Cuéntanos qué buscas (huevos, pollos o incubación), la raza y la cantidad aproximada.',
    },
    {
      num: '02',
      icon: Camera,
      titulo: 'Confirmamos stock',
      desc: 'Te indicamos precios actualizados, disponibilidad semanal y te enviamos fotos reales de nuestros ejemplares.',
    },
    {
      num: '03',
      icon: Truck,
      titulo: 'Coordinamos la entrega',
      desc: 'Acordamos el retiro en Jumbilla o el envío hacia Amazonas y Lima en la fecha que mejor te convenga.',
    },
  ];

  return (
    <div className="bg-cream-100 min-h-screen">
      <PageHeader
        eyebrow="Quiénes somos · Jumbilla, Amazonas"
        icon={<Sprout size={14} aria-hidden="true" />}
        title="Nosotros"
        description={`Un proyecto familiar en ${SITE_CONFIG.ubicacion} dedicado a la crianza de aves ornamentales, venta de huevos y servicio de incubación.`}
        waveFillClass="fill-white"
      >
        <div className="flex flex-wrap justify-center gap-2.5 pt-2">
          <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/10 border border-white/15 text-xs sm:text-sm text-sage-100">
            <Sprout size={13} className="text-yolk-500" aria-hidden="true" />
            <span>6 razas · 5 líneas Brahma</span>
          </span>
          <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/10 border border-white/15 text-xs sm:text-sm text-sage-100">
            <Thermometer size={13} className="text-yolk-500" aria-hidden="true" />
            <span>Incubadora aparte</span>
          </span>
          <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/10 border border-white/15 text-xs sm:text-sm text-sage-100">
            <MapPin size={13} className="text-yolk-500" aria-hidden="true" />
            <span>Jumbilla, Bongará</span>
          </span>
        </div>
      </PageHeader>

      {/* 1. Historia breve + foto real enmarcada de Jumbilla */}
      <section className="py-14 sm:py-18 lg:py-22 px-4 sm:px-6 lg:px-8 bg-white overflow-x-clip">
        <div className="max-w-7xl mx-auto text-center space-y-14">
          <div className="space-y-8">
            <Reveal>
              <div className="relative w-56 sm:w-68 mx-auto">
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
                  Crianza familiar,{' '}
                  <span className="font-medium italic text-forest-700">trato directo</span>
                </h2>
                <p className="text-base lg:text-lg text-stone-600 leading-relaxed text-balance">
                  En Granja Jara criamos aves ornamentales Brahma (en 5 líneas de color), Colombiano Gigante, Orpington, Plymouth Rock, Cochinchino y Silkie. Preferimos explicar con transparencia cómo trabajamos, sin exageraciones, y atender cada pedido de manera cercana.
                </p>
              </div>
            </Reveal>
          </div>

          {/* Tarjeta protagonista oscura con la fotografía REAL enmarcada de Jumbilla */}
          <Reveal delay={80}>
            <div className="relative bg-gradient-to-br from-forest-900 via-forest-900 to-[#1c3a25] text-white rounded-[2rem] shadow-xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-center">
              <div aria-hidden="true" className="pointer-events-none absolute inset-0">
                <div className="absolute -top-24 -right-24 w-72 h-72 rounded-full bg-yolk-500/12 blur-3xl" />
                <div className="absolute -bottom-24 -left-24 w-64 h-64 rounded-full bg-forest-700/30 blur-3xl" />
                <div className="hidden lg:block absolute top-6 right-6 w-28 h-28 rounded-full border border-yolk-500/15" />
              </div>

              <div className="relative z-10 lg:col-span-6 p-5 sm:p-8 lg:p-10 lg:pr-6">
                <div className="relative rounded-2xl overflow-hidden border-2 border-yolk-500/60 shadow-2xl aspect-[16/10] bg-forest-800 group">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/images/jumbilla-amazonas.jpg"
                    alt="Vista panorámica real de Jumbilla, Bongará, Amazonas, Perú"
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover object-center transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-forest-900/65 via-transparent to-transparent" />
                  <span className="absolute top-3.5 left-3.5 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-forest-900/85 backdrop-blur-xs border border-yolk-500/50 text-yolk-500 text-[11px] font-bold uppercase tracking-wider shadow-sm">
                    <MapPin size={12} aria-hidden="true" />
                    <span>Foto real · Jumbilla</span>
                  </span>
                  <div className="absolute bottom-3.5 inset-x-4 flex items-center justify-between text-[11px] text-white/90 font-medium">
                    <span>Capital de Bongará</span>
                    <span className="text-yolk-500 font-semibold">Amazonas, Perú</span>
                  </div>
                </div>
              </div>

              <div className="relative z-10 lg:col-span-6 p-7 pt-2 sm:p-10 sm:pt-2 lg:p-12 lg:pl-8 flex flex-col items-center justify-center text-center space-y-6">
                <div className="space-y-2.5 max-w-lg mx-auto">
                  <div className="inline-flex items-center justify-center gap-2.5">
                    <span aria-hidden="true" className="w-6 h-px bg-yolk-500/70" />
                    <p className="text-xs font-semibold uppercase tracking-widest text-yolk-500">
                      Nuestra ubicación
                    </p>
                    <span aria-hidden="true" className="w-6 h-px bg-yolk-500/70" />
                  </div>
                  <h3 className="text-2xl sm:text-3xl lg:text-4xl font-serif font-bold text-white leading-tight">
                    Jumbilla,{' '}
                    <span className="font-medium italic text-yolk-500">Bongará</span>
                  </h3>
                  <p className="text-sm sm:text-base text-sage-100/90 leading-relaxed text-balance">
                    Estamos en la capital de la provincia de Bongará, rodeados de un pueblo tranquilo y con poca contaminación. Desde aquí atendemos retiros locales y coordinamos despachos hacia la región y Lima.
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-3 w-full max-w-md">
                  <div className="rounded-2xl bg-white/8 border border-white/15 p-3.5 space-y-1">
                    <Wind size={17} className="text-yolk-500 mx-auto" aria-hidden="true" />
                    <p className="text-xs sm:text-sm font-semibold text-white">Entorno rural</p>
                    <p className="text-[11px] text-sage-200/80">Lejos del ruido urbano</p>
                  </div>
                  <div className="rounded-2xl bg-white/8 border border-white/15 p-3.5 space-y-1">
                    <Truck size={17} className="text-yolk-500 mx-auto" aria-hidden="true" />
                    <p className="text-xs sm:text-sm font-semibold text-white">Retiro y envíos</p>
                    <p className="text-[11px] text-sage-200/80">Local, ETSA y Framel</p>
                  </div>
                </div>

                <a
                  href={SITE_CONFIG.mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-sheen min-h-[46px] inline-flex items-center justify-center gap-2 bg-yolk-500 hover:bg-yolk-600 text-forest-900 px-6 py-3 rounded-xl font-bold text-sm shadow-vibrant"
                >
                  <MapPin size={16} aria-hidden="true" />
                  <span>Ver Jumbilla en Google Maps</span>
                  <ExternalLink size={14} aria-hidden="true" />
                </a>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 2. Recorrido interactivo de áreas */}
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

      {/* 3. Cómo funciona un pedido (3 pasos conectados) */}
      <section className="py-14 sm:py-18 lg:py-22 px-4 sm:px-6 lg:px-8 bg-white border-b border-stone-200/70">
        <div className="max-w-7xl mx-auto space-y-12">
          <Reveal>
            <SectionHeading eyebrow="Paso a paso" title="Cómo hacer" accent="un pedido" />
          </Reveal>

          <div className="relative">
            <div
              aria-hidden="true"
              className="hidden md:block absolute top-14 left-[18%] right-[18%] border-t-2 border-dashed border-yolk-500/45 z-0"
            />

            <div className="relative z-10 grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
              {pasosPedido.map((paso, idx) => {
                const Icon = paso.icon;
                return (
                  <Reveal key={paso.num} delay={idx * 80} className="h-full">
                    <div className="group relative h-full bg-cream-100 rounded-3xl border border-stone-200/80 hover:border-yolk-500/60 hover:shadow-soft hover:-translate-y-1 transition-[transform,box-shadow,border-color] duration-300 p-7 sm:p-8 flex flex-col items-center text-center space-y-4 overflow-hidden">
                      <span
                        aria-hidden="true"
                        className="absolute top-2 right-5 font-serif text-6xl lg:text-7xl font-bold text-forest-900/[0.05] select-none pointer-events-none"
                      >
                        {paso.num}
                      </span>

                      <div className="relative w-15 h-15 rounded-2xl bg-forest-900 text-yolk-500 flex items-center justify-center shadow-md ring-4 ring-white group-hover:scale-105 transition-transform">
                        <Icon size={24} strokeWidth={1.8} aria-hidden="true" />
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

      {/* 4. Preguntas frecuentes + cierre compacto */}
      <section className="py-14 sm:py-18 lg:py-22 px-4 sm:px-6 lg:px-8 bg-cream-100">
        <div className="max-w-7xl mx-auto space-y-10">
          <Reveal>
            <SectionHeading eyebrow="Dudas comunes" title="Preguntas" accent="frecuentes" />
          </Reveal>

          <Reveal delay={60}>
            <FaqAcordeon />
          </Reveal>

          <Reveal delay={100}>
            <div className="max-w-6xl mx-auto mt-2 bg-white rounded-3xl border border-stone-200/90 shadow-soft p-6 sm:p-8 flex flex-col lg:flex-row items-center justify-between gap-6 text-center lg:text-left">
              <div className="flex flex-col sm:flex-row items-center gap-4">
                <span className="w-12 h-12 rounded-2xl bg-yolk-500/15 border border-yolk-500/35 text-forest-900 flex items-center justify-center shrink-0">
                  <MessageCircle size={22} aria-hidden="true" />
                </span>
                <div className="space-y-0.5">
                  <h3 className="font-serif text-xl sm:text-2xl font-bold text-forest-900">
                    ¿No encontraste tu respuesta?
                  </h3>
                  <p className="text-sm text-stone-600">
                    Consúltanos directamente o revisa las opciones disponibles.
                  </p>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row items-center gap-3 w-full lg:w-auto shrink-0">
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-sheen w-full sm:w-auto min-h-[46px] inline-flex items-center justify-center gap-2 bg-forest-900 hover:bg-forest-800 text-white px-6 py-3 rounded-xl font-semibold text-sm shadow-xs"
                >
                  <MessageCircle size={16} className="text-yolk-500" aria-hidden="true" />
                  <span>Escríbenos</span>
                </a>
                <Link
                  href="/catalogo"
                  className="btn-sheen group w-full sm:w-auto min-h-[46px] inline-flex items-center justify-center gap-2 bg-cream-100 hover:bg-cream-200 border border-stone-300 text-forest-900 px-6 py-3 rounded-xl font-semibold text-sm"
                >
                  <span>Ver catálogo</span>
                  <ArrowRight size={15} aria-hidden="true" className="transition-transform group-hover:translate-x-0.5" />
                </Link>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      <WaveDivider fillClass="fill-forest-900" className="bg-cream-100 -mb-px" />
    </div>
  );
}
