'use client';

import { useEffect, useState } from 'react';
import ProductCard from '@/components/tienda/ProductCard';
import Reveal from '@/components/ui/Reveal';
import { PRODUCTOS, type Producto } from '@/data/productos';
import { fetchProducts, isSupabaseConfigured } from '@/lib/supabase';

export default function ProductosDestacadosLive() {
  const baseDestacados = PRODUCTOS.filter((p) => p.destacado);
  const [products, setProducts] = useState<Producto[]>(baseDestacados);

  useEffect(() => {
    if (!isSupabaseConfigured()) return;
    let active = true;
    fetchProducts()
      .then((rows) => {
        if (!active || rows.length === 0) return;
        const map = new Map(rows.map((r) => [r.id, r]));
        setProducts(
          baseDestacados.map((item) => {
            const live = map.get(item.id);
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
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-7">
      {products.map((product, idx) => (
        <Reveal key={product.id} delay={idx * 90} className="h-full">
          <ProductCard product={product} />
        </Reveal>
      ))}
    </div>
  );
}
