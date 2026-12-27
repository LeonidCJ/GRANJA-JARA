'use client';

import { useEffect, useRef, useState } from 'react';
import { BurstStrokes } from '@/components/ui/SectionHeading';

const CIFRAS = [
  {
    valor: 6,
    etiqueta: 'Razas ornamentales',
    detalle: 'Brahma, Silkie, Orpington y más',
  },
  {
    valor: 5,
    etiqueta: 'Líneas de Brahma',
    detalle: 'Colores diferenciados',
  },
  {
    valor: 2,
    etiqueta: 'Áreas separadas',
    detalle: 'Gallinas e incubadora',
  },
  {
    valor: 2,
    etiqueta: 'Destinos de envío',
    detalle: 'Amazonas y Lima',
  },
];

export default function EggStats() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [counts, setCounts] = useState<number[]>(() => CIFRAS.map((c) => c.valor));
  const hasAnimated = useRef(false);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || hasAnimated.current) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting || hasAnimated.current) return;
        hasAnimated.current = true;
        observer.disconnect();

        const duration = 700;
        const start = performance.now();

        const tick = (now: number) => {
          const progress = Math.min(1, (now - start) / duration);
          const eased = 1 - Math.pow(1 - progress, 3);
          setCounts(CIFRAS.map((c) => Math.max(1, Math.round(c.valor * eased))));
          if (progress < 1) {
            requestAnimationFrame(tick);
          } else {
            setCounts(CIFRAS.map((c) => c.valor));
          }
        };

        setCounts(CIFRAS.map(() => 0));
        requestAnimationFrame(tick);
      },
      { threshold: 0.2 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={containerRef}
      className="grid grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-8 lg:gap-10 max-w-6xl mx-auto"
    >
      {CIFRAS.map((item, idx) => (
        <div key={item.etiqueta} className="flex justify-center">
          <div className="relative group w-full max-w-[200px] sm:max-w-[225px] lg:max-w-[245px]">
            {/* 3 trazos diagonales artesanales en amarillo yema */}
            <BurstStrokes className="absolute -top-3 -left-2 z-10 transition-transform duration-300 group-hover:-translate-x-0.5 group-hover:-translate-y-0.5" />

            {/* Silueta orgánica de huevo */}
            <div
              className="w-full aspect-[4/4.8] bg-cream-100 border-2 border-forest-200 border-b-[6px] border-b-yolk-500 shadow-soft group-hover:-translate-y-1.5 group-hover:shadow-lg group-hover:border-forest-300 transition-[transform,box-shadow,border-color] duration-250 ease-out flex flex-col items-center justify-center text-center px-4 pt-5 pb-4 gap-1"
              style={{ borderRadius: '50% 50% 46% 46% / 60% 60% 40% 40%' }}
            >
              <span className="font-serif text-4xl sm:text-5xl lg:text-6xl font-bold text-forest-900 leading-none tabular-nums">
                {counts[idx]}
              </span>
              <span className="text-xs sm:text-sm lg:text-base font-bold text-forest-900 leading-tight mt-2">
                {item.etiqueta}
              </span>
              <span className="text-[11px] sm:text-xs text-stone-500 leading-tight">
                {item.detalle}
              </span>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
