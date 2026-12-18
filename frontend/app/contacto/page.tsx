import type { Metadata } from 'next';
import { MessageCircle, Mail, Clock, MapPin, Truck } from 'lucide-react';
import ContactoForm from '@/components/contacto/ContactoForm';
import Reveal from '@/components/ui/Reveal';
import WaveDivider from '@/components/ui/WaveDivider';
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

      {/* Modalidades de envío */}
      <section className="pt-10 sm:pt-14 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto space-y-6">
          <div className="text-center space-y-1">
            <p className="text-xs font-semibold uppercase tracking-widest text-yolk-600 inline-flex items-center gap-1.5">
              <Truck size={14} />
              <span>Entregas y envíos</span>
            </p>
            <h2 className="text-2xl sm:text-3xl font-serif text-forest-900">
              Amazonas y Lima
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5">
            {SITE_CONFIG.envios.map((item, idx) => (
              <Reveal key={item.id} delay={idx * 80} className="h-full">
                <div className="h-full bg-white rounded-2xl border border-stone-200/90 p-5 sm:p-6 text-center space-y-1.5">
                  <p className="text-xs font-semibold uppercase tracking-wider text-yolk-600">
                    {item.zona}
                  </p>
                  <h3 className="font-serif text-lg text-forest-900">
                    {item.modalidad}
                  </h3>
                  <p className="text-sm text-stone-600 leading-relaxed">
                    {item.detalle}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Contenido contacto */}
      <main className="py-10 sm:py-14 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8">
          <div className="lg:col-span-5">
            <div className="bg-forest-900 text-white p-6 sm:p-8 rounded-2xl space-y-6 h-full text-center flex flex-col items-center">
              <div className="space-y-1.5">
                <h2 className="text-2xl font-serif">Hablemos por WhatsApp</h2>
                <p className="text-sage-100/85 text-sm leading-relaxed">
                  Coordinamos pedidos, incubación y envíos de manera directa.
                </p>
              </div>

              <a
                href={whatsappDirecto}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-sheen w-full min-h-[46px] bg-[#25D366] hover:bg-[#20bd5a] text-white py-3 px-4 rounded-xl font-semibold text-sm flex items-center justify-center gap-2"
              >
                <MessageCircle size={18} />
                <span>{SITE_CONFIG.telefonoMostrar}</span>
              </a>

              <div className="w-full space-y-4 pt-4 border-t border-white/10 text-sm text-sage-100/90">
                <div className="space-y-1">
                  <p className="text-xs text-yolk-500 font-medium inline-flex items-center gap-1.5">
                    <Clock size={14} />
                    <span>Horario</span>
                  </p>
                  <p>{SITE_CONFIG.horario}</p>
                </div>

                <div className="space-y-1">
                  <p className="text-xs text-yolk-500 font-medium inline-flex items-center gap-1.5">
                    <MapPin size={14} />
                    <span>Ubicación</span>
                  </p>
                  <p>{SITE_CONFIG.ubicacion}</p>
                </div>

                <div className="space-y-1">
                  <p className="text-xs text-yolk-500 font-medium inline-flex items-center gap-1.5">
                    <Mail size={14} />
                    <span>Correo</span>
                  </p>
                  <p className="break-all">{SITE_CONFIG.email}</p>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            <ContactoForm productos={PRODUCTOS} />
          </div>
        </div>
      </main>
    </div>
  );
}
