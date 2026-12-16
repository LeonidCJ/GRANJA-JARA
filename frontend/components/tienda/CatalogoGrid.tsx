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
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-end mb-8 sm:mb-12 gap-5 border-b border-stone-200 pb-6 sm:pb-8">
        <div className="space-y-1">
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-serif text-forest-900">
            Lo que ofrecemos
          </h2>
          <p className="text-sm sm:text-base text-stone-600">
            Mostrando {filteredProducts.length}{' '}
            {filteredProducts.length === 1 ? 'producto' : 'productos'}
          </p>
        </div>

        {/* Barra de filtros mobile-first: grilla 2x2 visible en móvil, fila en pantallas mayores */}
        <div className="w-full lg:w-auto">
          <div className="grid grid-cols-2 sm:inline-flex sm:flex-wrap bg-white p-1.5 rounded-2xl shadow-soft border border-stone-200/80 gap-1.5 w-full lg:w-auto">
            {CATEGORIAS_FILTRO.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setFilter(cat.id)}
                className={`px-3 sm:px-5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold text-center transition-all ${
                  filter === cat.id
                    ? 'bg-forest-900 text-white shadow-sm'
                    : 'text-forest-800 hover:bg-forest-50'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {filteredProducts.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
          {filteredProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      ) : (
        <div className="text-center py-16 sm:py-24 px-6 bg-white rounded-3xl shadow-soft border border-stone-100 flex flex-col items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-forest-50 border border-forest-100 flex items-center justify-center text-sage-600">
            <PackageOpen size={32} strokeWidth={1.6} />
          </div>
          <p className="font-serif text-xl sm:text-2xl text-stone-500">
            No hay productos en esta categoría por el momento.
          </p>
        </div>
      )}
    </>
  );
}
