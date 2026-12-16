'use client';

import { useState } from 'react';
import Link from 'next/link';
import { MessageCircle, Leaf, Wheat, PackageOpen, Sprout } from 'lucide-react';
import ProductCard from '@/components/tienda/ProductCard';
import { PRODUCTOS, CATEGORIAS_FILTRO, CategoriaProducto } from '@/data/productos';
import { getWhatsAppUrl } from '@/data/site';

export default function CatalogoPage() {
  const [filter, setFilter] = useState<'TODOS' | CategoriaProducto>('TODOS');

  const filteredProducts = PRODUCTOS.filter((product) =>
    filter === 'TODOS' ? true : product.categoria === filter
  );

  const whatsappMayoristaUrl = getWhatsAppUrl(
    'Hola Granja Jara, quisiera consultar por pedidos al por mayor o asesoría para incubación.'
  );

  return (
    <div className="min-h-screen bg-stone-50">
      {/* 1. Header Section - Verde Bosque Tradicional */}
      <section className="bg-forest-900 pt-44 pb-28 px-6 text-center relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-full pointer-events-none">
          <Leaf
            size={110}
            strokeWidth={1.2}
            className="absolute top-24 left-10 text-yolk-500/10 rotate-12"
          />
          <Wheat
            size={110}
            strokeWidth={1.2}
            className="absolute bottom-10 right-16 text-yolk-500/10 -rotate-12"
          />
        </div>

        <div className="relative z-10 max-w-3xl mx-auto space-y-6">
          <span className="text-yolk-500 text-[11px] font-black uppercase tracking-[0.5em] drop-shadow-sm">
            Catálogo Oficial
          </span>
          <h1 className="text-5xl sm:text-8xl font-serif text-white leading-tight italic drop-shadow-md">
            Nuestros Productos
          </h1>
          <div className="w-24 h-1 bg-yolk-500 mx-auto rounded-full shadow-sm"></div>
          <p className="text-white text-xl font-light leading-relaxed max-w-xl mx-auto drop-shadow-sm">
            Huevos frescos, huevos fértiles y aves de raza criados en libre pastoreo. Consulte disponibilidad y coordine su pedido directo por WhatsApp.
          </p>
        </div>
      </section>

      {/* 2. Filtros y Catálogo */}
      <main className="max-w-7xl mx-auto py-24 px-6 min-h-[60vh]">
        <div className="flex flex-col lg:flex-row justify-between items-center mb-16 gap-8 border-b border-stone-200 pb-12">
          <div className="space-y-2 text-center lg:text-left">
            <h2 className="text-4xl font-serif text-sage-900 italic">Lo que ofrecemos</h2>
            <p className="text-stone-500 font-light italic">
              Mostrando {filteredProducts.length}{' '}
              {filteredProducts.length === 1 ? 'producto' : 'productos'}
            </p>
          </div>

          <div className="flex flex-wrap justify-center bg-white p-2 rounded-3xl sm:rounded-full shadow-soft border border-sage-100 gap-1">
            {CATEGORIAS_FILTRO.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setFilter(cat.id)}
                className={`px-6 sm:px-8 py-3 rounded-full text-[11px] font-black uppercase tracking-widest transition-all duration-300 ${
                  filter === cat.id
                    ? 'bg-forest-900 text-white shadow-md'
                    : 'text-sage-600 hover:text-forest-900 hover:bg-sage-50'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>

        {filteredProducts.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-10">
            {filteredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : (
          <div className="text-center py-32 bg-white rounded-[3rem] shadow-organic border border-stone-100 flex flex-col items-center gap-6">
            <div className="w-20 h-20 rounded-3xl bg-forest-50 border border-forest-100 flex items-center justify-center text-sage-500">
              <PackageOpen size={38} strokeWidth={1.6} />
            </div>
            <p className="font-serif text-3xl text-stone-400 italic">
              No hay productos en esta categoría por el momento.
            </p>
          </div>
        )}
      </main>

      {/* 3. Banner Pedidos Especiales */}
      <section className="bg-white py-28 px-6 text-center border-t border-stone-100 relative overflow-hidden">
        <div className="max-w-2xl mx-auto space-y-8 relative z-10">
          <div className="w-16 h-16 mx-auto rounded-2xl bg-forest-50 border border-forest-100 flex items-center justify-center text-forest-900">
            <Sprout size={30} strokeWidth={1.8} />
          </div>
          <h3 className="font-serif text-4xl text-sage-900 italic">
            ¿Busca pedidos al por mayor o reservas?
          </h3>
          <p className="text-stone-500 font-light leading-relaxed italic text-xl">
            &ldquo;Si necesita cantidades especiales de huevos fértiles para incubación o reservar ejemplares Brahma, le brindamos atención personalizada.&rdquo;
          </p>
          <div className="pt-4 flex flex-col sm:flex-row justify-center gap-4">
            <a
              href={whatsappMayoristaUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-3 bg-yolk-500 hover:bg-forest-900 text-forest-900 hover:text-white px-10 py-4 rounded-full font-black uppercase tracking-widest text-xs transition-all shadow-vibrant"
            >
              <MessageCircle size={18} />
              <span>Escribir por WhatsApp</span>
            </a>
            <Link
              href="/contacto"
              className="bg-sage-50 text-sage-700 hover:bg-forest-900 hover:text-white px-10 py-4 rounded-full font-black uppercase tracking-widest text-xs transition-all border-2 border-sage-100"
            >
              Ir a Contacto
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
