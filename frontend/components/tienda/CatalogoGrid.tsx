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
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div className="grid grid-cols-2 sm:inline-flex bg-white p-1 rounded-xl border border-stone-200 gap-1 w-full md:w-auto">
          {CATEGORIAS_FILTRO.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setFilter(cat.id)}
              className={`px-3.5 py-2 rounded-lg text-xs sm:text-sm font-medium text-center transition-colors ${
                filter === cat.id
                  ? 'bg-forest-900 text-white'
                  : 'text-stone-600 hover:text-forest-900 hover:bg-stone-50'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        <p className="text-sm text-stone-500">
          {filteredProducts.length}{' '}
          {filteredProducts.length === 1 ? 'producto' : 'productos'}
        </p>
      </div>

      {filteredProducts.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      ) : (
        <div className="text-center py-16 px-6 bg-white rounded-2xl border border-stone-200 flex flex-col items-center gap-3">
          <PackageOpen size={32} strokeWidth={1.6} className="text-stone-400" />
          <p className="text-base text-stone-600">
            No hay productos en esta categoría por el momento.
          </p>
        </div>
      )}
    </div>
  );
}
