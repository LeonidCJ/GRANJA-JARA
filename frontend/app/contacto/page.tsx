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
      <section className="relative pt-44 pb-28 px-6 sm:px-12 bg-forest-900 overflow-hidden">
        <div className="max-w-4xl mx-auto text-center relative z-10 space-y-6">
          <span className="text-yolk-500 text-xs font-bold uppercase tracking-[0.5em]">
            Atención Directa
          </span>
          <h1 className="text-5xl sm:text-8xl font-serif text-white leading-tight italic">
            Contáctenos
          </h1>
          <div className="w-24 h-1.5 bg-yolk-500 mx-auto rounded-full shadow-lg"></div>
          <p className="text-xl text-forest-100 font-light leading-relaxed max-w-2xl mx-auto">
            Escríbanos para consultar disponibilidad semanal de huevos frescos, huevos fértiles o reservas de aves Brahma.
          </p>
        </div>
      </section>

      {/* 2. Contenido */}
      <main className="max-w-7xl mx-auto py-24 px-6 sm:px-12 grid grid-cols-1 lg:grid-cols-5 gap-12">
        {/* Información Directa */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-forest-900 text-white p-10 rounded-[2.5rem] shadow-soft space-y-8">
            <div className="space-y-2">
              <span className="text-yolk-500 text-[10px] font-black uppercase tracking-[0.3em]">
                Canal Principal
              </span>
              <h2 className="text-3xl font-serif italic">Hablemos por WhatsApp</h2>
              <p className="text-sage-200 text-sm font-light leading-relaxed">
                Coordinamos pedidos, entregas locales y envíos especiales de forma personalizada.
              </p>
            </div>

            <a
              href={whatsappDirecto}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full bg-[#25D366] hover:bg-[#20bd5a] text-white py-4 px-6 rounded-2xl font-black uppercase tracking-widest text-xs flex items-center justify-center gap-3 transition-all shadow-lg"
            >
              <MessageCircle size={20} />
              <span>{SITE_CONFIG.telefonoMostrar}</span>
            </a>

            <div className="space-y-5 pt-4 border-t border-white/10 text-sm text-sage-100">
              <div className="flex items-start gap-4">
                <Clock size={18} className="text-yolk-500 shrink-0 mt-1" />
                <div>
                  <p className="text-[10px] uppercase tracking-widest text-sage-400 font-bold">
                    Horario de Atención
                  </p>
                  <p>{SITE_CONFIG.horario}</p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <MapPin size={18} className="text-yolk-500 shrink-0 mt-1" />
                <div>
                  <p className="text-[10px] uppercase tracking-widest text-sage-400 font-bold">
                    Ubicación y Envíos
                  </p>
                  <p>{SITE_CONFIG.ubicacion}</p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <Mail size={18} className="text-yolk-500 shrink-0 mt-1" />
                <div>
                  <p className="text-[10px] uppercase tracking-widest text-sage-400 font-bold">
                    Correo
                  </p>
                  <p>{SITE_CONFIG.email}</p>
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
