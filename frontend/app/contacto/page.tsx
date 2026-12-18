import type { Metadata } from 'next';
import { MessageCircle, Mail, Clock, MapPin, Truck, Store, Check } from 'lucide-react';
import ContactoForm from '@/components/contacto/ContactoForm';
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

export default function ContactoPage() {
  const whatsappDirecto = getWhatsAppUrl(
    'Hola Granja Jara, quisiera recibir información sobre precios, disponibilidad y envíos.'
  );

  const enviosDetallados = [
    {
      icon: Store,
      zona: 'Amazonas',
      titulo: 'En el establecimiento',
      desc: 'Entrega directa en nuestra granja previa coordinación.',
      puntos: ['Te compartimos la ubicación por WhatsApp', 'Horario de atención coordinado'],
    },
    {
      icon: Truck,
      zona: 'Amazonas',
      titulo: 'Envíos por ETSA',
      desc: 'Despachos dentro de Amazonas a través de ETSA.',
      puntos: ['Coordinación previa de fecha', 'Te avisamos al realizar el envío'],
    },
    {
      icon: Truck,
      zona: 'Lima',
      titulo: 'Envíos por Framel',
      desc: 'Realizamos envíos hacia Lima mediante la empresa Framel.',
      puntos: ['Empaque cuidadoso para el traslado', 'Confirmación directa por WhatsApp'],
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
      {/* Encabezado centrado con separador orgánico */}
      <section className="relative bg-forest-900 pt-24 pb-16 sm:pt-28 sm:pb-20 px-4 sm:px-6 lg:px-8 text-center overflow-hidden">
        <div className="max-w-2xl mx-auto space-y-2 animate-slide-up relative z-10">
          <p className="text-xs font-semibold uppercase tracking-widest text-yolk-500">
            Atención directa
          </p>
          <h1 className="text-3xl sm:text-5xl font-serif text-white">
            Contacto y envíos
          </h1>
          <p className="text-sm sm:text-base text-sage-100/90">
            Escríbenos para consultar disponibilidad de huevos, pollos o el servicio de incubación.
          </p>
        </div>
        <WaveDivider fillClass="fill-cream-100" className="absolute bottom-0 left-0 right-0 -mb-px" />
      </section>

      {/* 1. Canales rápidos */}
      <section className="pt-10 sm:pt-14 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-5">
          <a
            href={whatsappDirecto}
            target="_blank"
            rel="noopener noreferrer"
            className="group bg-white rounded-2xl border border-stone-200/90 hover:border-forest-400 hover:shadow-soft p-6 flex flex-col items-center text-center gap-2 transition-all"
          >
            <span className="w-11 h-11 rounded-xl bg-[#25D366]/15 text-[#189e4b] flex items-center justify-center group-hover:scale-105 transition-transform">
              <MessageCircle size={22} />
            </span>
            <p className="text-xs font-semibold uppercase tracking-wider text-stone-500">WhatsApp principal</p>
            <p className="font-serif text-lg font-bold text-forest-900">{SITE_CONFIG.telefonoMostrar}</p>
            <span className="text-xs text-yolk-600 font-semibold">Abrir chat →</span>
          </a>

          <div className="bg-white rounded-2xl border border-stone-200/90 p-6 flex flex-col items-center text-center gap-2">
            <span className="w-11 h-11 rounded-xl bg-forest-50 text-forest-900 flex items-center justify-center">
              <Clock size={22} />
            </span>
            <p className="text-xs font-semibold uppercase tracking-wider text-stone-500">Horario</p>
            <p className="font-serif text-base font-bold text-forest-900 leading-snug">{SITE_CONFIG.horario}</p>
            <span className="text-xs text-stone-500">Atención familiar directa</span>
          </div>

          <a
            href={`mailto:${SITE_CONFIG.email}`}
            className="group bg-white rounded-2xl border border-stone-200/90 hover:border-forest-400 hover:shadow-soft p-6 flex flex-col items-center text-center gap-2 transition-all"
          >
            <span className="w-11 h-11 rounded-xl bg-forest-50 text-forest-900 flex items-center justify-center group-hover:scale-105 transition-transform">
              <Mail size={22} />
            </span>
            <p className="text-xs font-semibold uppercase tracking-wider text-stone-500">Correo</p>
            <p className="font-serif text-base font-bold text-forest-900 break-all">{SITE_CONFIG.email}</p>
            <span className="text-xs text-yolk-600 font-semibold">Enviar correo →</span>
          </a>
        </div>
      </section>

      {/* 2. Formulario + guía de consulta */}
      <main className="py-12 sm:py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-stretch">
          <div className="lg:col-span-5 flex flex-col gap-6">
            <div className="bg-forest-900 text-white p-6 sm:p-8 rounded-2xl space-y-5 flex-1 flex flex-col justify-center">
              <div className="space-y-1.5 text-center">
                <p className="text-xs font-semibold uppercase tracking-widest text-yolk-500">
                  Para responderte más rápido
                </p>
                <h2 className="text-2xl font-serif">¿Qué incluir en tu mensaje?</h2>
              </div>

              <ul className="space-y-3 text-sm text-sage-100">
                {tipsConsulta.map((tip) => (
                  <li key={tip} className="flex items-start gap-2.5">
                    <span className="w-5 h-5 mt-0.5 rounded-full bg-yolk-500 text-forest-900 flex items-center justify-center shrink-0">
                      <Check size={12} strokeWidth={3} />
                    </span>
                    <span>{tip}</span>
                  </li>
                ))}
              </ul>

              <div className="pt-4 border-t border-white/10 text-center space-y-2">
                <p className="inline-flex items-center justify-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-yolk-500">
                  <MapPin size={14} />
                  <span>Ubicación · {SITE_CONFIG.ubicacion}</span>
                </p>
                <p className="text-xs sm:text-sm text-sage-200/90 leading-relaxed">
                  Al coordinar tu retiro o visita por WhatsApp te enviamos la dirección y ubicación exacta del establecimiento.
                </p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            <ContactoForm productos={PRODUCTOS} />
          </div>
        </div>
      </main>

      {/* 3. Modalidades de entrega y envíos */}
      <section className="py-12 sm:py-16 px-4 sm:px-6 lg:px-8 bg-white border-t border-stone-200/70">
        <div className="max-w-6xl mx-auto space-y-8">
          <Reveal>
            <SectionHeading
              eyebrow="Entregas y envíos"
              title="Amazonas y"
              accent="Lima"
              watermark
            />
          </Reveal>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {enviosDetallados.map((item, idx) => {
              const Icon = item.icon;
              return (
                <Reveal key={item.titulo} delay={idx * 80} className="h-full">
                  <div className="h-full bg-cream-100 rounded-2xl border border-stone-200/80 p-6 text-center flex flex-col items-center space-y-3">
                    <span className="w-11 h-11 rounded-xl bg-forest-900 text-yolk-500 flex items-center justify-center">
                      <Icon size={20} strokeWidth={1.8} />
                    </span>
                    <p className="text-xs font-semibold uppercase tracking-wider text-yolk-600">
                      {item.zona}
                    </p>
                    <h3 className="font-serif text-lg text-forest-900">{item.titulo}</h3>
                    <p className="text-sm text-stone-600 leading-relaxed">{item.desc}</p>
                    <ul className="pt-2 space-y-1.5 text-xs text-forest-800 font-medium">
                      {item.puntos.map((p) => (
                        <li key={p}>• {p}</li>
                      ))}
                    </ul>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* Continuidad suave hacia el Footer */}
      <WaveDivider fillClass="fill-forest-900" className="bg-white -mb-px" />
    </div>
  );
}
