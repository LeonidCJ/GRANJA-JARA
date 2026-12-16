'use client';

import { useState } from 'react';
import { PackageOpen } from 'lucide-react';
import ProductCard from '@/components/tienda/ProductCard';
import {
  CATEGORIAS_FILTRO,
  CategoriaProducto,
  Producto,
} from '@/data/productos';

interface CatalogoGridProps {
  productos: Producto[];
}

export default function CatalogoGrid({ productos }: CatalogoGridProps) {
  const [filter, setFilter] = useState<'TODOS' | CategoriaProducto>('TODOS');

  const filteredProducts = productos.filter((product) =>
    filter === 'TODOS' ? true : product.categoria === filter
  );

  return (
    <>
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
    </>
  );
}
