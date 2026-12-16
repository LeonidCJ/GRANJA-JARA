import type { Metadata } from 'next';
import Link from 'next/link';
import { MessageCircle, Leaf, Wheat, Sprout } from 'lucide-react';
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
    'Hola Granja Jara, quisiera consultar por pedidos al por mayor o asesoría para incubación.'
  );

  return (
    <div className="min-h-screen bg-stone-50">
      {/* 1. Header Section */}
      <section className="bg-forest-900 pt-28 pb-14 sm:pt-36 sm:pb-20 px-4 sm:px-6 text-center relative overflow-hidden">
        <div className="hidden sm:block absolute top-0 left-0 w-full h-full pointer-events-none">
          <Leaf
            size={96}
            strokeWidth={1.2}
            className="absolute top-20 left-10 text-yolk-500/10 rotate-12"
          />
          <Wheat
            size={96}
            strokeWidth={1.2}
            className="absolute bottom-8 right-14 text-yolk-500/10 -rotate-12"
          />
        </div>

        <div className="relative z-10 max-w-3xl mx-auto space-y-4 sm:space-y-5">
          <span className="text-yolk-500 text-xs font-bold uppercase tracking-widest">
            Catálogo Oficial
          </span>
          <h1 className="text-4xl sm:text-6xl font-serif text-white leading-tight">
            Nuestros Productos
          </h1>
          <div className="w-16 h-1 bg-yolk-500 mx-auto rounded-full"></div>
          <p className="text-sage-100 text-base sm:text-lg leading-relaxed max-w-xl mx-auto">
            Huevos frescos, huevos fértiles y aves de raza Brahma de nuestra granja familiar. Consulte disponibilidad y coordine su pedido directo por WhatsApp.
          </p>
        </div>
      </section>

      {/* 2. Filtros y Catálogo */}
      <main className="max-w-7xl mx-auto py-12 sm:py-16 lg:py-20 px-4 sm:px-6 lg:px-10 min-h-[55vh]">
        <CatalogoGrid productos={PRODUCTOS} />
      </main>

      {/* 3. Banner Pedidos Especiales */}
      <section className="bg-white py-14 sm:py-20 px-4 sm:px-6 text-center border-t border-stone-200/70">
        <div className="max-w-2xl mx-auto space-y-5 sm:space-y-6">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-forest-50 border border-forest-100 flex items-center justify-center text-forest-900">
            <Sprout size={26} strokeWidth={1.8} />
          </div>
          <h3 className="font-serif text-2xl sm:text-4xl text-forest-900">
            ¿Busca pedidos por cantidad o reservas?
          </h3>
          <p className="text-stone-600 leading-relaxed text-base sm:text-lg">
            Si necesita cantidades especiales de huevos fértiles para incubación o reservar ejemplares Brahma, le brindamos atención directa.
          </p>
          <div className="pt-2 flex flex-col sm:flex-row justify-center gap-3.5">
            <a
              href={whatsappMayoristaUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[48px] inline-flex items-center justify-center gap-2.5 bg-yolk-500 hover:bg-forest-900 text-forest-900 hover:text-white px-8 py-3.5 rounded-full font-bold text-sm tracking-wide transition-all shadow-vibrant"
            >
              <MessageCircle size={18} />
              <span>Escribir por WhatsApp</span>
            </a>
            <Link
              href="/contacto"
              className="min-h-[48px] inline-flex items-center justify-center bg-forest-50 text-forest-800 hover:bg-forest-900 hover:text-white px-8 py-3.5 rounded-full font-semibold text-sm tracking-wide transition-all border border-forest-200"
            >
              Ir a Contacto
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
