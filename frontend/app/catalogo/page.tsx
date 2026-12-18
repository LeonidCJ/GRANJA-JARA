import type { Metadata } from 'next';
import Link from 'next/link';
import { MessageCircle } from 'lucide-react';
import CatalogoGrid from '@/components/tienda/CatalogoGrid';
import Reveal from '@/components/ui/Reveal';
import { PRODUCTOS } from '@/data/productos';
import { getWhatsAppUrl } from '@/data/site';

export const metadata: Metadata = {
  title: 'Productos y Servicios',
  description:
    'Venta de huevos, pollos de raza y servicio de incubación en Granja Jara. Envíos en Amazonas (establecimiento y ETSA) y Lima (Framel).',
};

export default function CatalogoPage() {
  const whatsappMayoristaUrl = getWhatsAppUrl(
    'Hola Granja Jara, quisiera consultar por pedidos por cantidad o servicio de incubación.'
  );

  return (
    <div className="min-h-screen bg-cream-100">
      {/* Encabezado centrado */}
      <section className="relative bg-forest-900 pt-24 pb-10 sm:pt-28 sm:pb-12 px-4 sm:px-6 lg:px-8 text-center overflow-hidden">
        <div className="max-w-2xl mx-auto space-y-2 animate-slide-up">
          <p className="text-xs font-semibold uppercase tracking-widest text-yolk-500">
            Catálogo
          </p>
          <h1 className="text-3xl sm:text-5xl font-serif text-white">
            Productos y servicios
          </h1>
          <p className="text-sm sm:text-base text-sage-100/90">
            Huevos, pollos de raza y servicio de incubación. Consulta disponibilidad y precios por WhatsApp.
          </p>
        </div>
      </section>

      {/* Catálogo */}
      <main className="py-10 sm:py-14 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto">
          <CatalogoGrid productos={PRODUCTOS} />
        </div>
      </main>

      {/* Banner centrado para pedidos especiales */}
      <section className="pb-14 sm:pb-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto">
          <Reveal>
            <div className="bg-white rounded-2xl border border-stone-200 p-7 sm:p-10 text-center space-y-5 shadow-xs">
              <div className="space-y-1.5 max-w-xl mx-auto">
                <h2 className="font-serif text-xl sm:text-2xl text-forest-900">
                  ¿Buscas una raza específica o servicio de incubación?
                </h2>
                <p className="text-sm text-stone-600">
                  Escríbenos para consultar precios según raza y cantidad. Envíos en Amazonas (establecimiento y ETSA) y a Lima por Framel.
                </p>
              </div>
              <div className="flex flex-col sm:flex-row justify-center gap-3">
                <a
                  href={whatsappMayoristaUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-sheen min-h-[44px] inline-flex items-center justify-center gap-2 bg-forest-900 hover:bg-forest-800 text-white px-6 py-2.5 rounded-xl font-semibold text-sm"
                >
                  <MessageCircle size={16} />
                  <span>Consultar por WhatsApp</span>
                </a>
                <Link
                  href="/contacto"
                  className="btn-sheen min-h-[44px] inline-flex items-center justify-center border border-stone-300 hover:border-forest-900 text-forest-900 px-6 py-2.5 rounded-xl font-medium text-sm"
                >
                  Ver envíos y contacto
                </Link>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
