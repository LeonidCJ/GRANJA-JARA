'use client';

import { useState, useEffect } from 'react';
import { PackageOpen, Camera } from 'lucide-react';
import ProductCard from '@/components/tienda/ProductCard';
import SelectorBrahma from '@/components/interactivo/SelectorBrahma';
import {
  CATEGORIAS_FILTRO,
  CategoriaProducto,
  Producto,
} from '@/data/productos';
import { fetchProducts, isSupabaseConfigured } from '@/lib/supabase';

interface CatalogoGridProps {
  productos: Producto[];
}

export default function CatalogoGrid({ productos: initialProductos }: CatalogoGridProps) {
  const [productos, setProductos] = useState<Producto[]>(initialProductos);
  const [filter, setFilter] = useState<'TODOS' | CategoriaProducto>('TODOS');

  // Sincroniza precios y disponibilidad en vivo desde Supabase (si está configurado)
  useEffect(() => {
    if (!isSupabaseConfigured()) return;
    let mounted = true;
    fetchProducts()
      .then((dbRows) => {
        if (!mounted || dbRows.length === 0) return;
        const dbMap = new Map(dbRows.map((row) => [row.id, row]));
        setProductos((prev) =>
          prev.map((item) => {
            const live = dbMap.get(item.id);
            if (!live) return item;
            return {
              ...item,
              precioReferencial:
                live.precio_referencial !== null ? Number(live.precio_referencial) : undefined,
              disponibilidad: live.disponibilidad,
            };
          })
        );
      })
      .catch(() => {});
    return () => {
      mounted = false;
    };
  }, []);

  const brahmaRecord = productos.find((p) => p.id === 'pollos-brahma');

  const showBrahmaShowcase = filter === 'TODOS' || filter === 'POLLOS';

  const filteredProducts = productos.filter((product) => {
    if (product.soloDestacado) return false;
    return filter === 'TODOS' ? true : product.categoria === filter;
  });

  const getCategoryCount = (id: 'TODOS' | CategoriaProducto) => {
    if (id === 'POLLOS') return 6; // Brahma (5 líneas) + 5 razas individuales
    const base = productos.filter((p) => !p.soloDestacado && (id === 'TODOS' ? true : p.categoria === id)).length;
    return id === 'TODOS' ? base + 1 : base;
  };

  const totalCount = filteredProducts.length + (showBrahmaShowcase ? 1 : 0);

  return (
    <div className="space-y-10 sm:space-y-12">
      {/* Filtros con contador */}
      <div className="flex flex-col items-center gap-3 text-center">
        <div
          role="group"
          aria-label="Filtrar por categoría"
          className="grid grid-cols-2 sm:inline-flex bg-white p-1.5 rounded-2xl border border-stone-200 gap-1.5 w-full sm:w-auto shadow-xs"
        >
          {CATEGORIAS_FILTRO.map((cat) => {
            const active = filter === cat.id;
            const count = getCategoryCount(cat.id);
            return (
              <button
                key={cat.id}
                type="button"
                aria-pressed={active}
                onClick={() => setFilter(cat.id)}
                className={`inline-flex items-center justify-center gap-2 min-h-[42px] px-4 sm:px-5 py-2 rounded-xl text-xs sm:text-sm font-semibold text-center transition-[background-color,color,transform,box-shadow] duration-200 cursor-pointer active:scale-95 ${
                  active
                    ? 'bg-forest-900 text-white shadow-xs'
                    : 'text-stone-600 hover:text-forest-900 hover:bg-stone-50'
                }`}
              >
                <span>{cat.label}</span>
                <span
                  className={`px-1.5 py-0.5 rounded-md text-[11px] font-bold tabular-nums ${
                    active ? 'bg-yolk-500 text-forest-900' : 'bg-cream-100 text-stone-600'
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        <p aria-live="polite" className="text-sm text-stone-600">
          {filter === 'POLLOS'
            ? `6 razas disponibles (Brahma en 5 líneas + 5 razas más)`
            : `${totalCount} ${totalCount === 1 ? 'opción' : 'opciones'} disponibles`}
        </p>
      </div>

      {/* Explorador interactivo de Brahma (solo en Todos y Pollos) */}
      {showBrahmaShowcase && (
        <div className="space-y-6 animate-tab-in">
          <div className="text-center space-y-1">
            <p className="text-xs sm:text-sm font-semibold uppercase tracking-widest text-yolk-700">
              Raza principal con 5 líneas de color
            </p>
            <h2 className="text-2xl sm:text-3xl font-serif text-forest-900">
              Pollos Brahma
            </h2>
          </div>
          <SelectorBrahma
            brahmaPrice={brahmaRecord?.precioReferencial ?? null}
            brahmaDisponibilidad={brahmaRecord?.disponibilidad ?? 'BAJO_PEDIDO'}
          />
        </div>
      )}

      {/* Grilla centrada de productos y razas individuales */}
      {filteredProducts.length > 0 ? (
        <div key={filter} className="space-y-6 animate-tab-in">
          {showBrahmaShowcase && (
            <div className="text-center space-y-1 pt-2">
              <p className="text-xs sm:text-sm font-semibold uppercase tracking-widest text-yolk-700">
                {filter === 'POLLOS' ? 'Más razas' : 'Más razas, huevos y servicio'}
              </p>
              <h2 className="text-2xl sm:text-3xl font-serif text-forest-900">
                {filter === 'POLLOS' ? 'Otras razas disponibles' : 'Explora el resto del catálogo'}
              </h2>
            </div>
          )}

          <div className="flex flex-wrap justify-center gap-6">
            {filteredProducts.map((product) => (
              <div
                key={product.id}
                className="w-full sm:w-[calc(50%-0.75rem)] lg:w-[calc(33.333%-1rem)] flex"
              >
                <div className="w-full">
                  <ProductCard product={product} />
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        !showBrahmaShowcase && (
          <div className="text-center py-16 px-6 bg-white rounded-2xl border border-stone-200 flex flex-col items-center gap-3">
            <PackageOpen size={32} strokeWidth={1.6} className="text-stone-400" />
            <p className="text-base text-stone-600">
              No hay productos en esta categoría por el momento.
            </p>
          </div>
        )
      )}

      {/* Nota de transparencia en cápsula limpia */}
      {totalCount > 0 && (
        <div className="flex justify-center pt-2">
          <p className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-2xl sm:rounded-full bg-white border border-stone-200/90 shadow-2xs text-xs text-stone-600 text-center max-w-md sm:max-w-3xl text-balance">
            <Camera size={14} className="shrink-0 text-yolk-700" aria-hidden="true" />
            <span>
              Fotos referenciales de productos y razas. Solicita fotos actuales por WhatsApp.
            </span>
          </p>
        </div>
      )}
    </div>
  );
}
