'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import ProductCard from '@/components/tienda/ProductCard';
import ShoppingCart from '@/components/tienda/ShoppingCart';

interface Product {
  id: number;
  nombre: string;
  precio: string;
  stockTotal: number;
  unidadMedida: string;
  categoria?: { nombre: string };
  raza?: { nombre: string };
}

export default function TiendaPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('TODOS');

  useEffect(() => {
    fetch(`${process.env.NEXT_PUBLIC_API_URL}/productos`)
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) {
          setProducts(data);
        }
        setLoading(false);
      })
      .catch(err => {
        console.error('Error cargando productos:', err);
        setLoading(false);
      });
  }, []);

  const filteredProducts = products.filter((p: Product) => {
    if (filter === 'TODOS') return true;
    if (filter === 'HUEVOS') return p.categoria?.nombre.includes('Huevo');
    if (filter === 'AVES') return p.categoria?.nombre.includes('Ave') || p.categoria?.nombre.includes('Pollito');
    return true;
  });

  return (
    <div className="min-h-screen bg-stone-50">
      {/* 1. Header Section - Verde Bosque Tradicional */}
      <section className="bg-forest-900 pt-44 pb-28 px-6 text-center relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-full opacity-10 pointer-events-none">
          <div className="absolute top-10 left-10 text-6xl rotate-12">🌿</div>
          <div className="absolute bottom-10 right-20 text-6xl -rotate-12">🌾</div>
        </div>

        <div className="relative z-10 max-w-3xl mx-auto space-y-6">
          <span className="text-yolk-500 text-[11px] font-black uppercase tracking-[0.5em] drop-shadow-sm">Temporada 2026</span>
          <h1 className="text-6xl sm:text-8xl font-serif text-white leading-tight italic drop-shadow-md">
            Nuestros Productos
          </h1>
          <div className="w-24 h-1 bg-yolk-500 mx-auto rounded-full shadow-sm"></div>
          <p className="text-white text-xl font-light leading-relaxed max-w-xl mx-auto drop-shadow-sm">
            Productos frescos recolectados artesanalmente, garantizando la pureza y el sabor natural que su familia merece.
          </p>
        </div>
      </section>

      {/* 2. Filtros y Catálogo */}
      <main className="max-w-7xl mx-auto py-24 px-6 min-h-[60vh]">
        <div className="flex flex-col md:flex-row justify-between items-center mb-16 gap-8 border-b border-stone-100 pb-12">
          <div className="space-y-2 text-center md:text-left">
            <h2 className="text-4xl font-serif text-sage-900 italic">Selección Premium</h2>
            <p className="text-stone-400 font-light italic">Mostrando {filteredProducts.length} especialidades disponibles</p>
          </div>

          <div className="flex bg-white p-2 rounded-full shadow-soft border border-sage-100">
            {['TODOS', 'HUEVOS', 'AVES'].map((cat) => (
              <button
                key={cat}
                onClick={() => setFilter(cat)}
                className={`px-10 py-3 rounded-full text-[11px] font-black uppercase tracking-widest transition-all duration-300 ${
                  filter === cat
                    ? 'bg-forest-900 text-white shadow-md scale-105'
                    : 'text-sage-400 hover:text-sage-600'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center py-32 space-y-4">
            <div className="w-12 h-12 border-4 border-sage-100 border-t-forest-900 rounded-full animate-spin"></div>
            <p className="text-sage-400 font-serif italic text-xl">Preparando el escaparate...</p>
          </div>
        ) : filteredProducts.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-12">
            {filteredProducts.map((product: Product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : (
          <div className="text-center py-32 bg-white rounded-[3rem] shadow-organic border border-stone-50">
            <div className="text-6xl mb-6">🧺</div>
            <p className="font-serif text-3xl text-stone-300 italic">
              No hay productos en esta categoría.
            </p>
          </div>
        )}
      </main>

      {/* 3. Footer Banner */}
      <section className="bg-white py-32 px-6 text-center border-t border-stone-100 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-full opacity-5 bg-[url('https://www.transparenttextures.com/patterns/natural-paper.png')] pointer-events-none"></div>
        <div className="max-w-2xl mx-auto space-y-8 relative z-10">
          <div className="text-4xl text-sage-200">🌿</div>
          <h3 className="font-serif text-4xl text-sage-900 italic">¿Busca algo especial?</h3>
          <p className="text-stone-500 font-light leading-relaxed italic text-xl">
            &quot;Si necesita pedidos al por mayor o tiene requerimientos técnicos para incubación, nuestro equipo le brindará atención personalizada.&quot;
          </p>
          <div className="pt-8">
            <Link href="/" className="bg-sage-50 text-sage-600 hover:bg-sage-600 hover:text-white px-12 py-4 rounded-full font-black uppercase tracking-widest text-xs transition-all border-2 border-sage-100">
              Volver al Inicio
            </Link>
          </div>
        </div>
      </section>

      <ShoppingCart />
    </div>
  );
}
