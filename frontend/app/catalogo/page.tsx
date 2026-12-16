import type { Metadata } from 'next';
import Link from 'next/link';
import { MessageCircle } from 'lucide-react';
import CatalogoGrid from '@/components/tienda/CatalogoGrid';
import { PRODUCTOS } from '@/data/productos';
import { getWhatsAppUrl } from '@/data/site';

export const metadata: Metadata = {
  title: 'Productos',
  description:
    'Catálogo de huevos fértiles Brahma, huevos de consumo y aves de raza de nuestra granja familiar.',
};

export default function CatalogoPage() {
  const whatsappMayoristaUrl = getWhatsAppUrl(
    'Hola Granja Jara, quisiera consultar por pedidos por cantidad o reservas.'
  );

  return (
    <div className="min-h-screen bg-cream-100">
      {/* Encabezado compacto alineado a la grilla */}
      <section className="bg-forest-900 pt-24 pb-10 sm:pt-28 sm:pb-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto space-y-2">
          <p className="text-xs font-semibold uppercase tracking-widest text-yolk-500">
            Catálogo
          </p>
          <h1 className="text-3xl sm:text-5xl font-serif text-white">
            Nuestros productos
          </h1>
          <p className="text-sm sm:text-base text-sage-100/90 max-w-xl">
            Consulta precios referenciales y coordina disponibilidad directamente por WhatsApp.
          </p>
        </div>
      </section>

      {/* Catálogo */}
      <main className="py-10 sm:py-14 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto">
          <CatalogoGrid productos={PRODUCTOS} />
        </div>
      </main>

      {/* Banner compacto para pedidos especiales */}
      <section className="pb-14 sm:pb-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto bg-white rounded-2xl border border-stone-200 p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div className="space-y-1 max-w-xl">
            <h2 className="font-serif text-xl sm:text-2xl text-forest-900">
              ¿Buscas pedidos por cantidad o reservas?
            </h2>
            <p className="text-sm text-stone-600">
              Consúltanos para reservar huevos fértiles para incubación o ejemplares Brahma.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3 shrink-0">
            <a
              href={whatsappMayoristaUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[44px] inline-flex items-center justify-center gap-2 bg-forest-900 hover:bg-forest-800 text-white px-5 py-2.5 rounded-xl font-semibold text-sm transition-colors"
            >
              <MessageCircle size={16} />
              <span>Consultar por WhatsApp</span>
            </a>
            <Link
              href="/contacto"
              className="min-h-[44px] inline-flex items-center justify-center border border-stone-300 hover:border-forest-900 text-forest-900 px-5 py-2.5 rounded-xl font-medium text-sm transition-colors"
            >
              Ir a contacto
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
