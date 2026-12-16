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
      {/* 1. Hero Section */}
      <section className="relative pt-28 pb-14 sm:pt-36 sm:pb-20 px-4 sm:px-6 bg-forest-900 overflow-hidden">
        <div className="max-w-3xl mx-auto text-center relative z-10 space-y-4 sm:space-y-5">
          <span className="text-yolk-500 text-xs font-bold uppercase tracking-widest">
            Atención Directa
          </span>
          <h1 className="text-4xl sm:text-6xl font-serif text-white leading-tight">
            Contáctenos
          </h1>
          <div className="w-16 h-1 bg-yolk-500 mx-auto rounded-full"></div>
          <p className="text-base sm:text-lg text-sage-100 leading-relaxed max-w-2xl mx-auto">
            Escríbanos para consultar disponibilidad semanal de huevos frescos, huevos fértiles o reservas de aves Brahma.
          </p>
        </div>
      </section>

      {/* 2. Contenido */}
      <main className="max-w-7xl mx-auto py-12 sm:py-16 lg:py-20 px-4 sm:px-6 lg:px-10 grid grid-cols-1 lg:grid-cols-5 gap-6 sm:gap-10">
        {/* Información Directa */}
        <div className="lg:col-span-2">
          <div className="bg-forest-900 text-white p-6 sm:p-8 lg:p-10 rounded-farm shadow-soft space-y-6">
            <div className="space-y-2">
              <span className="text-yolk-500 text-xs font-bold uppercase tracking-widest">
                Canal Principal
              </span>
              <h2 className="text-2xl sm:text-3xl font-serif">Hablemos por WhatsApp</h2>
              <p className="text-sage-100/90 text-sm sm:text-base leading-relaxed">
                Coordinamos pedidos, entregas locales y envíos de forma personalizada.
              </p>
            </div>

            <a
              href={whatsappDirecto}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full min-h-[48px] bg-[#25D366] hover:bg-[#20bd5a] text-white py-3.5 px-5 rounded-xl font-bold text-sm flex items-center justify-center gap-2.5 transition-all shadow-md"
            >
              <MessageCircle size={20} />
              <span>{SITE_CONFIG.telefonoMostrar}</span>
            </a>

            <div className="space-y-4 pt-4 border-t border-white/10 text-sm text-sage-100">
              <div className="flex items-start gap-3">
                <Clock size={18} className="text-yolk-500 shrink-0 mt-0.5" />
                <div>
                  <p className="text-[11px] uppercase tracking-wider text-sage-300 font-semibold">
                    Horario de Atención
                  </p>
                  <p>{SITE_CONFIG.horario}</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <MapPin size={18} className="text-yolk-500 shrink-0 mt-0.5" />
                <div>
                  <p className="text-[11px] uppercase tracking-wider text-sage-300 font-semibold">
                    Ubicación y Envíos
                  </p>
                  <p>{SITE_CONFIG.ubicacion}</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Mail size={18} className="text-yolk-500 shrink-0 mt-0.5" />
                <div>
                  <p className="text-[11px] uppercase tracking-wider text-sage-300 font-semibold">
                    Correo
                  </p>
                  <p className="break-all">{SITE_CONFIG.email}</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Formulario de Consulta Rápida */}
        <div className="lg:col-span-3">
          <ContactoForm productos={PRODUCTOS} />
        </div>
      </main>
    </div>
  );
}
