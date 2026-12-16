import type { Metadata } from 'next';
import { MessageCircle, Mail, Clock, MapPin } from 'lucide-react';
import ContactoForm from '@/components/contacto/ContactoForm';
import { SITE_CONFIG, getWhatsAppUrl } from '@/data/site';
import { PRODUCTOS } from '@/data/productos';

export const metadata: Metadata = {
  title: 'Contacto',
  description:
    'Comuníquese con Granja Jara por WhatsApp o correo para consultar disponibilidad semanal de huevos y aves Brahma.',
};

export default function ContactoPage() {
  const whatsappDirecto = getWhatsAppUrl(
    'Hola Granja Jara, quisiera recibir información sobre precios y entregas.'
  );

  return (
    <div className="bg-cream-100 min-h-screen">
      {/* Encabezado compacto alineado */}
      <section className="bg-forest-900 pt-24 pb-10 sm:pt-28 sm:pb-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto space-y-2">
          <p className="text-xs font-semibold uppercase tracking-widest text-yolk-500">
            Atención directa
          </p>
          <h1 className="text-3xl sm:text-5xl font-serif text-white">
            Contacto
          </h1>
          <p className="text-sm sm:text-base text-sage-100/90 max-w-xl">
            Escríbenos para consultar disponibilidad de huevos o reservas de aves Brahma.
          </p>
        </div>
      </section>

      {/* Contenido alineado */}
      <main className="py-10 sm:py-14 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8">
        <div className="lg:col-span-5">
          <div className="bg-forest-900 text-white p-6 sm:p-8 rounded-2xl space-y-6 h-full">
            <div className="space-y-1.5">
              <h2 className="text-2xl font-serif">Hablemos por WhatsApp</h2>
              <p className="text-sage-100/85 text-sm leading-relaxed">
                Coordinamos pedidos y entregas de manera directa.
              </p>
            </div>

            <a
              href={whatsappDirecto}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full min-h-[46px] bg-[#25D366] hover:bg-[#20bd5a] text-white py-3 px-4 rounded-xl font-semibold text-sm flex items-center justify-center gap-2 transition-colors"
            >
              <MessageCircle size={18} />
              <span>{SITE_CONFIG.telefonoMostrar}</span>
            </a>

            <div className="space-y-4 pt-4 border-t border-white/10 text-sm text-sage-100/90">
              <div className="flex items-start gap-3">
                <Clock size={16} className="text-yolk-500 shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs text-sage-300 font-medium">Horario</p>
                  <p>{SITE_CONFIG.horario}</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <MapPin size={16} className="text-yolk-500 shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs text-sage-300 font-medium">Ubicación</p>
                  <p>{SITE_CONFIG.ubicacion}</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Mail size={16} className="text-yolk-500 shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs text-sage-300 font-medium">Correo</p>
                  <p className="break-all">{SITE_CONFIG.email}</p>
                </div>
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
