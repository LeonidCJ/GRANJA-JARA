import type { Metadata } from 'next';
import {
  MessageCircle,
  Mail,
  Clock,
  MapPin,
  Truck,
  Store,
  Check,
  ArrowRight,
  PhoneCall,
  ExternalLink,
} from 'lucide-react';
import ContactoForm from '@/components/contacto/ContactoForm';
import CopyButton from '@/components/contacto/CopyButton';
import Reveal from '@/components/ui/Reveal';
import WaveDivider from '@/components/ui/WaveDivider';
import PageHeader from '@/components/ui/PageHeader';
import SectionHeading from '@/components/ui/SectionHeading';
import StampBadge from '@/components/ui/StampBadge';
import { FacebookIcon, TikTokIcon } from '@/components/ui/SocialIcons';
import { SITE_CONFIG, getWhatsAppUrl } from '@/data/site';
import { PRODUCTOS } from '@/data/productos';

export const metadata: Metadata = {
  title: 'Contacto y Envíos',
  description:
    'Comuníquese con Granja Jara en Jumbilla, Bongará, Amazonas por WhatsApp. Entregas en establecimiento y ETSA, y envíos a Lima por empresa Framel.',
};

export default function ContactoPage() {
  const whatsappDirecto = getWhatsAppUrl(
    'Hola Granja Jara, quisiera recibir información sobre precios, disponibilidad y envíos.'
  );

  const enviosDetallados = [
    {
      icon: Store,
      ruta: ['Jumbilla', 'Establecimiento'],
      titulo: 'En el establecimiento',
      desc: 'Entrega directa en nuestra granja en Jumbilla previa coordinación.',
      puntos: ['Te compartimos la ubicación por WhatsApp', 'Horario de atención coordinado'],
      destacado: false,
    },
    {
      icon: Truck,
      ruta: ['Jumbilla', 'Amazonas · ETSA'],
      titulo: 'Envíos por ETSA',
      desc: 'Despachos dentro de la región Amazonas a través de ETSA.',
      puntos: ['Coordinación previa de fecha', 'Te avisamos al realizar el envío'],
      destacado: false,
    },
    {
      icon: Truck,
      ruta: ['Amazonas', 'Lima · Framel'],
      titulo: 'Envíos por Framel',
      desc: 'Realizamos envíos hacia Lima mediante la empresa Framel.',
      puntos: ['Empaque cuidadoso para el traslado', 'Confirmación directa por WhatsApp'],
      destacado: true,
    },
  ];

  const tipsConsulta = [
    'Respondemos directamente, sin intermediarios',
    'Atención de Domingo a Viernes (8:00 a.m. – 8:00 p.m.)',
    'Te compartimos fotos reales actuales antes de confirmar',
    'Acordamos fecha y hora de entrega antes de cada despacho',
  ];

  return (
    <div className="bg-cream-100 min-h-screen">
      <PageHeader
        eyebrow="Atención directa"
        icon={<PhoneCall size={14} aria-hidden="true" />}
        title="Contacto y envíos"
        description="Escríbenos desde cualquier parte de Amazonas o Lima para consultar disponibilidad de huevos, pollos o el servicio de incubación."
        waveFillClass="fill-cream-100"
        overlapBottom
      />

      {/* 1. Canales rápidos flotantes (superpuestos al encabezado) */}
      <section className="-mt-14 sm:-mt-18 relative z-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
          {/* WhatsApp */}
          <div className="group bg-white rounded-3xl border border-stone-200/90 hover:border-[#25D366]/60 shadow-soft p-6 sm:p-7 flex flex-col items-center text-center gap-2.5 transition-[transform,border-color,box-shadow] hover:-translate-y-1">
            <span className="w-13 h-13 rounded-2xl bg-[#25D366]/15 text-[#189e4b] flex items-center justify-center group-hover:scale-105 transition-transform">
              <MessageCircle size={24} />
            </span>
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-stone-500">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#25D366] opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-[#189e4b]" />
              </span>
              <span>WhatsApp principal</span>
            </p>
            <p className="font-serif text-xl lg:text-2xl font-bold text-forest-900">{SITE_CONFIG.telefonoMostrar}</p>
            <div className="flex items-center justify-center gap-2 pt-1">
              <a
                href={whatsappDirecto}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full bg-forest-900 hover:bg-forest-800 text-white text-xs font-semibold transition-colors"
              >
                <span>Abrir chat</span>
                <ArrowRight size={12} />
              </a>
              <CopyButton value={SITE_CONFIG.telefonoMostrar} label="Copiar" />
            </div>
          </div>

          {/* Horario */}
          <div className="bg-white rounded-3xl border border-stone-200/90 shadow-soft p-6 sm:p-7 flex flex-col items-center text-center gap-2.5 hover:-translate-y-1 transition-transform">
            <span className="w-13 h-13 rounded-2xl bg-yolk-500/15 text-yolk-600 flex items-center justify-center">
              <Clock size={24} />
            </span>
            <p className="text-xs font-semibold uppercase tracking-wider text-stone-500">Horario</p>
            <p className="font-serif text-lg lg:text-xl font-bold text-forest-900 leading-snug text-balance">
              {SITE_CONFIG.horario}
            </p>
            <span className="inline-flex items-center px-3.5 py-1 rounded-full bg-cream-100 border border-stone-200 text-xs font-medium text-stone-600">
              Atención familiar directa
            </span>
          </div>

          {/* Correo */}
          <div className="group bg-white rounded-3xl border border-stone-200/90 hover:border-forest-300 shadow-soft p-6 sm:p-7 flex flex-col items-center text-center gap-2.5 transition-[transform,border-color,box-shadow] hover:-translate-y-1">
            <span className="w-13 h-13 rounded-2xl bg-forest-50 text-forest-900 flex items-center justify-center group-hover:scale-105 transition-transform">
              <Mail size={24} />
            </span>
            <p className="text-xs font-semibold uppercase tracking-wider text-stone-500">Correo</p>
            <p className="font-serif text-lg lg:text-xl font-bold text-forest-900 break-all">{SITE_CONFIG.email}</p>
            <div className="flex items-center justify-center gap-2 pt-1">
              <a
                href={`mailto:${SITE_CONFIG.email}`}
                className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full bg-forest-900 hover:bg-forest-800 text-white text-xs font-semibold transition-colors"
              >
                <span>Escribir</span>
                <ArrowRight size={12} />
              </a>
              <CopyButton value={SITE_CONFIG.email} label="Copiar" />
            </div>
          </div>
        </div>
      </section>

      {/* 2. Tarjeta editorial de guía + Formulario */}
      <section className="py-14 sm:py-18 px-4 sm:px-6 lg:px-8" aria-label="Formulario de consulta">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-stretch">
          <div className="lg:col-span-5 flex flex-col">
            <div className="relative bg-forest-900 text-white rounded-3xl overflow-hidden shadow-soft flex-1 flex flex-col justify-between p-7 sm:p-9 lg:p-10 space-y-7">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-20 -right-20 w-56 h-56 rounded-full bg-yolk-500/12 blur-2xl"
              />

              <div className="relative z-10 space-y-6">
                <div className="flex justify-center">
                  <StampBadge variant="dark" />
                </div>

                <div className="space-y-1.5 text-center">
                  <p className="text-xs font-semibold uppercase tracking-widest text-yolk-500">
                    Cómo te atendemos
                  </p>
                  <h2 className="text-2xl sm:text-3xl font-serif font-bold">
                    Antes de escribirnos
                  </h2>
                </div>

                <ul className="space-y-3 text-sm sm:text-base text-sage-100">
                  {tipsConsulta.map((tip) => (
                    <li
                      key={tip}
                      className="flex items-start gap-3 bg-white/6 border border-white/10 rounded-xl px-4 py-3"
                    >
                      <span className="w-5 h-5 mt-0.5 rounded-full bg-yolk-500 text-forest-900 flex items-center justify-center shrink-0">
                        <Check size={12} strokeWidth={3} />
                      </span>
                      <span>{tip}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Ubicación + enlace directo a Google Maps */}
              <div className="relative z-10 pt-6 border-t border-white/12 text-center space-y-2.5">
                <p className="inline-flex items-center justify-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-yolk-500">
                  <MapPin size={14} />
                  <span>{SITE_CONFIG.ubicacion}</span>
                </p>
                <p className="text-xs sm:text-sm text-sage-200/90 leading-relaxed text-balance">
                  Al coordinar tu retiro o visita por WhatsApp te enviamos la dirección exacta del establecimiento y fotos reales de nuestros ejemplares.
                </p>
                <div className="pt-1">
                  <a
                    href={SITE_CONFIG.mapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-white hover:text-yolk-500 transition-colors border-b border-yolk-500/70 pb-0.5"
                  >
                    <span>Ver Jumbilla en Google Maps</span>
                    <ExternalLink size={13} aria-hidden="true" />
                  </a>
                </div>

                <div className="flex items-center justify-center gap-2.5 pt-3">
                  <a
                    href={SITE_CONFIG.redes.facebook}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Seguir a Granja Jara en Facebook"
                    className="inline-flex items-center gap-1.5 min-h-[36px] px-3.5 py-1.5 rounded-full bg-white/8 hover:bg-yolk-500 border border-white/12 hover:border-yolk-500 text-xs font-medium text-sage-100 hover:text-forest-900 transition-colors"
                  >
                    <FacebookIcon className="w-3.5 h-3.5 shrink-0" />
                    <span>Facebook</span>
                  </a>
                  <a
                    href={SITE_CONFIG.redes.tiktok}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Seguir a Granja Jara en TikTok"
                    className="inline-flex items-center gap-1.5 min-h-[36px] px-3.5 py-1.5 rounded-full bg-white/8 hover:bg-yolk-500 border border-white/12 hover:border-yolk-500 text-xs font-medium text-sage-100 hover:text-forest-900 transition-colors"
                  >
                    <TikTokIcon className="w-3.5 h-3.5 shrink-0" />
                    <span>TikTok</span>
                  </a>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            <ContactoForm productos={PRODUCTOS} />
          </div>
        </div>
      </section>

      {/* 3. Modalidades de entrega y envíos */}
      <section className="py-14 sm:py-18 lg:py-22 px-4 sm:px-6 lg:px-8 bg-cream-200 border-t border-stone-200/70">
        <div className="max-w-7xl mx-auto space-y-10">
          <Reveal>
            <SectionHeading
              eyebrow="Entregas y envíos"
              title="Amazonas y"
              accent="Lima"
              subtitle="Coordinamos cada entrega directamente por WhatsApp para confirmar fecha y modalidad."
            />
          </Reveal>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
            {enviosDetallados.map((item, idx) => {
              const Icon = item.icon;
              return (
                <Reveal key={item.titulo} delay={idx * 80} className="h-full">
                  <div className="h-full bg-white rounded-3xl border border-stone-200/90 hover:border-forest-300 hover:shadow-soft hover:-translate-y-1 transition-[transform,box-shadow,border-color] duration-300 overflow-hidden flex flex-col text-center">
                    <div
                      className={`h-1.5 w-full ${
                        item.destacado ? 'bg-yolk-500' : 'bg-forest-900'
                      }`}
                    />
                    <div className="p-7 sm:p-8 flex flex-col items-center flex-1 space-y-4">
                      <span
                        className={`w-13 h-13 rounded-2xl flex items-center justify-center shadow-xs ${
                          item.destacado
                            ? 'bg-yolk-500 text-forest-900'
                            : 'bg-forest-900 text-yolk-500'
                        }`}
                      >
                        <Icon size={22} strokeWidth={1.8} />
                      </span>

                      {/* Ruta visual */}
                      <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-cream-100 border border-stone-200 text-xs font-semibold text-forest-900">
                        <span>{item.ruta[0]}</span>
                        <ArrowRight size={12} className="text-yolk-600" />
                        <span>{item.ruta[1]}</span>
                      </div>

                      <h3 className="font-serif text-xl lg:text-2xl font-bold text-forest-900">{item.titulo}</h3>
                      <p className="text-sm lg:text-base text-stone-600 leading-relaxed text-balance">{item.desc}</p>

                      <ul className="pt-4 mt-auto w-full border-t border-stone-100 space-y-2 text-xs sm:text-sm text-forest-800 font-medium">
                        {item.puntos.map((p) => (
                          <li key={p} className="flex items-center justify-center gap-1.5">
                            <Check size={14} className="text-yolk-600 shrink-0" />
                            <span>{p}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* Continuidad suave hacia el Footer verde */}
      <WaveDivider fillClass="fill-forest-900" className="bg-cream-200 -mb-px" />
    </div>
  );
}
