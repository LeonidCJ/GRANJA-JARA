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
} from 'lucide-react';
import ContactoForm from '@/components/contacto/ContactoForm';
import CopyButton from '@/components/contacto/CopyButton';
import Reveal from '@/components/ui/Reveal';
import WaveDivider from '@/components/ui/WaveDivider';
import SectionHeading from '@/components/ui/SectionHeading';
import { SITE_CONFIG, getWhatsAppUrl } from '@/data/site';
import { PRODUCTOS } from '@/data/productos';

export const metadata: Metadata = {
  title: 'Contacto y Envíos',
  description:
    'Comuníquese con Granja Jara por WhatsApp. Entregas en Amazonas (establecimiento y ETSA) y envíos a Lima por empresa Framel.',
};

const AVATARES_CONTACTO = [
  '/images/razas/brahma-arminado-negro.jpg',
  '/images/razas/brahma-perdiz-dorado.jpg',
  '/images/razas/brahma-buff.jpg',
  '/images/razas/silkie.jpg',
];

export default function ContactoPage() {
  const whatsappDirecto = getWhatsAppUrl(
    'Hola Granja Jara, quisiera recibir información sobre precios, disponibilidad y envíos.'
  );

  const enviosDetallados = [
    {
      icon: Store,
      zona: 'Amazonas',
      ruta: ['Amazonas', 'Granja'],
      titulo: 'En el establecimiento',
      desc: 'Entrega directa en nuestra granja previa coordinación.',
      puntos: ['Te compartimos la ubicación por WhatsApp', 'Horario de atención coordinado'],
      destacado: false,
    },
    {
      icon: Truck,
      zona: 'Amazonas',
      ruta: ['Granja', 'ETSA'],
      titulo: 'Envíos por ETSA',
      desc: 'Despachos dentro de Amazonas a través de ETSA.',
      puntos: ['Coordinación previa de fecha', 'Te avisamos al realizar el envío'],
      destacado: false,
    },
    {
      icon: Truck,
      zona: 'Lima',
      ruta: ['Amazonas', 'Lima · Framel'],
      titulo: 'Envíos por Framel',
      desc: 'Realizamos envíos hacia Lima mediante la empresa Framel.',
      puntos: ['Empaque cuidadoso para el traslado', 'Confirmación directa por WhatsApp'],
      destacado: true,
    },
  ];

  const tipsConsulta = [
    'Si buscas huevos, pollos o servicio de incubación',
    'La raza o línea de Brahma de tu interés',
    'Cantidad aproximada que necesitas',
    'Tu ciudad o modalidad de entrega preferida',
  ];

  return (
    <div className="bg-cream-100 min-h-screen">
      {/* Encabezado fotográfico con espacio para superponer tarjetas */}
      <section className="relative bg-forest-900 pt-28 pb-28 sm:pt-32 sm:pb-32 px-4 sm:px-6 lg:px-8 text-center overflow-hidden">
        <div aria-hidden="true" className="absolute inset-0">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/hero/hero-huevos.jpg"
            alt=""
            className="w-full h-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-forest-900/88 via-forest-900/78 to-forest-900/95" />
        </div>

        <div className="max-w-2xl mx-auto space-y-3 animate-slide-up relative z-10">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-forest-900/60 backdrop-blur-xs border border-yolk-500/35 text-yolk-500 text-xs font-semibold uppercase tracking-widest">
            <PhoneCall size={13} />
            <span>Atención directa</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-serif text-white">
            Contacto y envíos
          </h1>
          <p className="text-sm sm:text-base text-sage-100/95 text-balance">
            Escríbenos para consultar disponibilidad de huevos, pollos o el servicio de incubación.
          </p>
        </div>
        <WaveDivider fillClass="fill-cream-100" className="absolute bottom-0 left-0 right-0 -mb-px z-10" />
      </section>

      {/* 1. Canales rápidos flotantes (superpuestos al encabezado) */}
      <section className="-mt-14 sm:-mt-16 relative z-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5">
          {/* WhatsApp */}
          <div className="group bg-white rounded-3xl border border-stone-200/90 hover:border-[#25D366]/60 shadow-soft p-6 flex flex-col items-center text-center gap-2.5 transition-all hover:-translate-y-1">
            <span className="w-12 h-12 rounded-2xl bg-[#25D366]/15 text-[#189e4b] flex items-center justify-center group-hover:scale-105 transition-transform">
              <MessageCircle size={23} />
            </span>
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-stone-500">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#25D366] opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-[#189e4b]" />
              </span>
              <span>WhatsApp principal</span>
            </p>
            <p className="font-serif text-xl font-bold text-forest-900">{SITE_CONFIG.telefonoMostrar}</p>
            <div className="flex items-center justify-center gap-2 pt-1">
              <a
                href={whatsappDirecto}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-forest-900 hover:bg-forest-800 text-white text-[11px] font-semibold transition-colors"
              >
                <span>Abrir chat</span>
                <ArrowRight size={11} />
              </a>
              <CopyButton value={SITE_CONFIG.telefonoMostrar} label="Copiar" />
            </div>
          </div>

          {/* Horario */}
          <div className="bg-white rounded-3xl border border-stone-200/90 shadow-soft p-6 flex flex-col items-center text-center gap-2.5 hover:-translate-y-1 transition-all">
            <span className="w-12 h-12 rounded-2xl bg-yolk-500/15 text-yolk-600 flex items-center justify-center">
              <Clock size={23} />
            </span>
            <p className="text-xs font-semibold uppercase tracking-wider text-stone-500">Horario</p>
            <p className="font-serif text-lg font-bold text-forest-900 leading-snug text-balance">
              {SITE_CONFIG.horario}
            </p>
            <span className="inline-flex items-center px-3 py-1 rounded-full bg-cream-100 border border-stone-200 text-[11px] font-medium text-stone-600">
              Atención familiar directa
            </span>
          </div>

          {/* Correo */}
          <div className="group bg-white rounded-3xl border border-stone-200/90 hover:border-forest-300 shadow-soft p-6 flex flex-col items-center text-center gap-2.5 transition-all hover:-translate-y-1">
            <span className="w-12 h-12 rounded-2xl bg-forest-50 text-forest-900 flex items-center justify-center group-hover:scale-105 transition-transform">
              <Mail size={23} />
            </span>
            <p className="text-xs font-semibold uppercase tracking-wider text-stone-500">Correo</p>
            <p className="font-serif text-lg font-bold text-forest-900 break-all">{SITE_CONFIG.email}</p>
            <div className="flex items-center justify-center gap-2 pt-1">
              <a
                href={`mailto:${SITE_CONFIG.email}`}
                className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-forest-900 hover:bg-forest-800 text-white text-[11px] font-semibold transition-colors"
              >
                <span>Escribir</span>
                <ArrowRight size={11} />
              </a>
              <CopyButton value={SITE_CONFIG.email} label="Copiar" />
            </div>
          </div>
        </div>
      </section>

      {/* 2. Tarjeta visual de guía + Formulario */}
      <main className="py-12 sm:py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-stretch">
          <div className="lg:col-span-5 flex flex-col">
            <div className="bg-forest-900 text-white rounded-3xl overflow-hidden shadow-soft flex-1 flex flex-col">
              {/* Cabecera fotográfica de la tarjeta */}
              <div className="relative h-44 sm:h-48 w-full overflow-hidden">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/hero/hero-amazonas.jpg"
                  alt="Amazonas, Perú"
                  className="w-full h-full object-cover object-center"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-forest-900 via-forest-900/35 to-transparent" />
                <span className="absolute top-4 left-4 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-forest-900/80 backdrop-blur-xs border border-yolk-500/40 text-yolk-500 text-[11px] font-semibold uppercase tracking-wider">
                  <MapPin size={12} />
                  <span>{SITE_CONFIG.ubicacion}</span>
                </span>
              </div>

              {/* Contenido */}
              <div className="p-6 sm:p-8 pt-2 space-y-6 flex-1 flex flex-col justify-between">
                <div className="space-y-4">
                  <div className="space-y-1 text-center">
                    <p className="text-xs font-semibold uppercase tracking-widest text-yolk-500">
                      Para responderte más rápido
                    </p>
                    <h2 className="text-2xl font-serif font-bold">¿Qué incluir en tu mensaje?</h2>
                  </div>

                  <ul className="space-y-2.5 text-sm text-sage-100">
                    {tipsConsulta.map((tip) => (
                      <li
                        key={tip}
                        className="flex items-start gap-2.5 bg-white/6 border border-white/10 rounded-xl px-3.5 py-2.5"
                      >
                        <span className="w-5 h-5 mt-0.5 rounded-full bg-yolk-500 text-forest-900 flex items-center justify-center shrink-0">
                          <Check size={12} strokeWidth={3} />
                        </span>
                        <span>{tip}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Pie con avatares y nota de ubicación */}
                <div className="pt-5 border-t border-white/10 text-center space-y-3">
                  <div className="flex justify-center -space-x-2.5">
                    {AVATARES_CONTACTO.map((src) => (
                      <div
                        key={src}
                        className="w-9 h-9 rounded-full overflow-hidden ring-2 ring-forest-900 border border-yolk-500/80"
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={src} alt="" className="w-full h-full object-cover object-[center_18%]" />
                      </div>
                    ))}
                  </div>
                  <p className="text-xs text-sage-200/90 leading-relaxed text-balance">
                    Te enviamos fotos reales de nuestros ejemplares y, al coordinar tu retiro, la ubicación exacta del establecimiento.
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            <ContactoForm productos={PRODUCTOS} />
          </div>
        </div>
      </main>

      {/* 3. Modalidades de entrega y envíos */}
      <section className="py-14 sm:py-18 px-4 sm:px-6 lg:px-8 bg-[#F2ECE0] border-t border-stone-200/70">
        <div className="max-w-6xl mx-auto space-y-10">
          <Reveal>
            <SectionHeading
              eyebrow="Entregas y envíos"
              title="Amazonas y"
              accent="Lima"
              subtitle="Coordinamos cada entrega directamente por WhatsApp para confirmar fecha y modalidad."
            />
          </Reveal>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {enviosDetallados.map((item, idx) => {
              const Icon = item.icon;
              return (
                <Reveal key={item.titulo} delay={idx * 80} className="h-full">
                  <div className="h-full bg-white rounded-3xl border border-stone-200/90 hover:border-forest-300 hover:shadow-soft hover:-translate-y-1 transition-all duration-300 overflow-hidden flex flex-col text-center">
                    <div
                      className={`h-1.5 w-full ${
                        item.destacado ? 'bg-yolk-500' : 'bg-forest-900'
                      }`}
                    />
                    <div className="p-6 sm:p-7 flex flex-col items-center flex-1 space-y-3.5">
                      <span
                        className={`w-12 h-12 rounded-2xl flex items-center justify-center shadow-xs ${
                          item.destacado
                            ? 'bg-yolk-500 text-forest-900'
                            : 'bg-forest-900 text-yolk-500'
                        }`}
                      >
                        <Icon size={21} strokeWidth={1.8} />
                      </span>

                      {/* Ruta visual */}
                      <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-cream-100 border border-stone-200 text-[11px] font-semibold text-forest-900">
                        <span>{item.ruta[0]}</span>
                        <ArrowRight size={11} className="text-yolk-600" />
                        <span>{item.ruta[1]}</span>
                      </div>

                      <h3 className="font-serif text-xl font-bold text-forest-900">{item.titulo}</h3>
                      <p className="text-sm text-stone-600 leading-relaxed text-balance">{item.desc}</p>

                      <ul className="pt-3 mt-auto w-full border-t border-stone-100 space-y-2 text-xs text-forest-800 font-medium">
                        {item.puntos.map((p) => (
                          <li key={p} className="flex items-center justify-center gap-1.5">
                            <Check size={13} className="text-yolk-600 shrink-0" />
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
      <WaveDivider fillClass="fill-forest-900" className="bg-[#F2ECE0] -mb-px" />
    </div>
  );
}
