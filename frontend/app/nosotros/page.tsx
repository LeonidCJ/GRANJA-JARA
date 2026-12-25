import type { Metadata } from 'next';
import Link from 'next/link';
import {
  MessageCircle,
  ShoppingBag,
  Wallet,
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
      icon: ShoppingBag,
      titulo: 'Elige en el catálogo o escríbenos',
      desc: 'Agrega huevos, pollos ornamentales o servicio de incubación al carrito, o consúltanos directo por WhatsApp.',
    },
    {
      icon: Wallet,
      titulo: 'Confirma y paga por Yape o transferencia',
      desc: 'Confirmamos disponibilidad y precios actuales. Al subir tu comprobante en tu cuenta, validamos el pago y te avisamos.',
    },
    {
      icon: Truck,
      titulo: 'Retira en Jumbilla o recibe por agencia',
      desc: 'Coordinamos el retiro directo en el establecimiento, el envío dentro de Amazonas por ETSA o hacia Lima por Framel.',
    },
  ];

  return (
    <div className="bg-cream-100 min-h-screen">
      <PageHeader
        title="Nosotros"
        description={`Un proyecto familiar en ${SITE_CONFIG.ubicacion} dedicado a la crianza de aves ornamentales, venta de huevos y servicio de incubación.`}
        waveFillClass="fill-white"
      >
        <div className="flex flex-wrap justify-center gap-2.5 pt-2">
          <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/10 border border-white/15 text-xs sm:text-sm text-sage-100">
            <Sprout size={13} className="text-yolk-500" aria-hidden="true" />
            <span>6 razas y 5 líneas Brahma</span>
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
                  Crianza familiar y trato directo
                </h2>
                <p className="text-base lg:text-lg text-stone-600 leading-relaxed text-balance">
                  En Granja Jara criamos aves ornamentales Brahma (en 5 líneas de color), Colombiano Gigante, Orpington, Plymouth Rock, Cochinchino y Silkie. Preferimos explicar con transparencia cómo trabajamos, sin exageraciones, y atender cada pedido de manera cercana.
                </p>
              </div>
            </Reveal>
          </div>

          {/* Tarjeta protagonista oscura con la fotografía REAL enmarcada de Jumbilla */}
          <Reveal delay={80}>
            <div className="relative bg-forest-900 text-white rounded-[2rem] shadow-xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-center">
              <div className="relative z-10 lg:col-span-6 p-5 sm:p-8 lg:p-10 lg:pr-6">
                <div className="relative rounded-2xl overflow-hidden border-2 border-yolk-500/60 shadow-2xl aspect-[16/10] bg-forest-800 group">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/images/jumbilla-amazonas.jpg"
                    alt="Vista panorámica real de Jumbilla, Bongará, Amazonas, Perú"
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-forest-900/65 via-transparent to-transparent" />
                  <span className="absolute top-3.5 left-3.5 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-forest-900/85 border border-yolk-500/50 text-yolk-500 text-[11px] font-bold uppercase tracking-wider shadow-sm">
                    <MapPin size={12} aria-hidden="true" />
                    <span>Foto real de Jumbilla</span>
                  </span>
                  <div className="absolute bottom-3.5 inset-x-4 flex items-center justify-between text-[11px] text-white/90 font-medium">
                    <span>Capital de Bongará</span>
                    <span className="text-yolk-500 font-semibold">Amazonas, Perú</span>
                  </div>
                </div>
              </div>

              <div className="relative z-10 lg:col-span-6 p-7 pt-2 sm:p-10 sm:pt-2 lg:p-12 lg:pl-8 flex flex-col items-center justify-center text-center space-y-6">
                <div className="space-y-2.5 max-w-lg mx-auto">
                  <h3 className="text-2xl sm:text-3xl lg:text-4xl font-serif font-bold text-white leading-tight">
                    Jumbilla, Bongará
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

      {/* 3. Cómo hacer un pedido (flujo editorial abierto sin cajas repetitivas ni 01/02/03) */}
      <section className="py-14 sm:py-18 lg:py-22 px-4 sm:px-6 lg:px-8 bg-white border-b border-stone-200/70">
        <div className="max-w-7xl mx-auto space-y-12">
          <SectionHeading
            title="Cómo hacer un pedido"
            subtitle="Puedes comprar directo desde la web con tu cuenta o coordinar por WhatsApp."
          />

          <div className="grid grid-cols-1 md:grid-cols-3 gap-10 lg:gap-12 border-t border-stone-200 pt-10">
            {pasosPedido.map((paso) => {
              const Icon = paso.icon;
              return (
                <div key={paso.titulo} className="space-y-4 text-left">
                  <span className="w-11 h-11 rounded-2xl bg-forest-50 text-forest-900 flex items-center justify-center">
                    <Icon size={21} strokeWidth={1.9} aria-hidden="true" />
                  </span>
                  <h3 className="font-serif text-xl lg:text-2xl font-bold text-forest-900 leading-snug">
                    {paso.titulo}
                  </h3>
                  <p className="text-sm lg:text-base text-stone-600 leading-relaxed">
                    {paso.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. Preguntas frecuentes + cierre proporcionado */}
      <section className="py-14 sm:py-18 lg:py-22 px-4 sm:px-6 lg:px-8 bg-cream-100">
        <div className="max-w-7xl mx-auto space-y-10">
          <SectionHeading title="Preguntas frecuentes" />

          <FaqAcordeon />

          <div className="max-w-4xl mx-auto bg-forest-900 text-white rounded-3xl p-7 sm:p-9 shadow-soft flex flex-col md:flex-row items-center justify-between gap-6 text-center md:text-left">
            <div className="space-y-1.5 max-w-lg">
              <h3 className="font-serif text-2xl sm:text-3xl font-bold text-white">
                ¿Tienes otra consulta?
              </h3>
              <p className="text-sm sm:text-base text-sage-200/90 leading-relaxed">
                Escríbenos directamente por WhatsApp o explora los productos y razas disponibles en el catálogo.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-center gap-3 w-full md:w-auto shrink-0">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-sheen w-full sm:w-auto min-h-[46px] inline-flex items-center justify-center gap-2 bg-yolk-500 hover:bg-yolk-600 text-forest-900 px-6 py-3 rounded-xl font-bold text-sm shadow-vibrant"
              >
                <MessageCircle size={16} aria-hidden="true" />
                <span>Escríbenos</span>
              </a>
              <Link
                href="/catalogo"
                className="btn-sheen w-full sm:w-auto min-h-[46px] inline-flex items-center justify-center bg-white/10 hover:bg-white/18 border border-white/25 text-white px-6 py-3 rounded-xl font-semibold text-sm"
              >
                Ver catálogo
              </Link>
            </div>
          </div>
        </div>
      </section>

      <WaveDivider fillClass="fill-forest-900" className="bg-cream-100 -mb-px" />
    </div>
  );
}
