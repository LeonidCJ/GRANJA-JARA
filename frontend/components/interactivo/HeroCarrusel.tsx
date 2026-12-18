'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Sprout } from 'lucide-react';
import WaveDivider from '@/components/ui/WaveDivider';

const SLIDES = [
  {
    src: '/images/hero/hero-amazonas.jpg',
    alt: 'Amanecer en pueblo tranquilo de Amazonas, Perú',
    pos: 'object-center',
  },
  {
    src: '/images/hero/hero-huevos.jpg',
    alt: 'Canasta con huevos frescos de granja',
    pos: 'object-center',
  },
  {
    src: '/images/hero/hero-granja.jpg',
    alt: 'Interior del ambiente destinado a las aves',
    pos: 'object-center',
  },
];

export default function HeroCarrusel() {
  const [activeSlide, setActiveSlide] = useState(0);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const timer = window.setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % SLIDES.length);
    }, 6000);

    return () => window.clearInterval(timer);
  }, []);

  return (
    <section className="relative bg-forest-900 pt-28 pb-20 sm:pt-36 sm:pb-28 lg:pt-44 lg:pb-36 px-4 sm:px-6 lg:px-8 text-center overflow-hidden">
      {/* Fotografías de fondo con transición suave */}
      <div aria-hidden="true" className="absolute inset-0">
        {SLIDES.map((slide, idx) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            key={slide.src}
            src={slide.src}
            alt=""
            className={`absolute inset-0 w-full h-full object-cover ${slide.pos} transition-opacity duration-1000 ease-in-out ${
              idx === activeSlide ? 'opacity-100 scale-105' : 'opacity-0 scale-100'
            }`}
            style={{ transitionProperty: 'opacity, transform', transitionDuration: '1200ms, 6500ms' }}
          />
        ))}
        {/* Velo verde bosque profundo para mantener legibilidad e identidad */}
        <div className="absolute inset-0 bg-gradient-to-b from-forest-900/85 via-forest-900/72 to-forest-900/92" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[30rem] h-[30rem] rounded-full bg-yolk-500/12 blur-3xl" />
      </div>

      {/* Contenido centrado */}
      <div className="max-w-4xl mx-auto space-y-6 lg:space-y-7 relative z-10 animate-slide-up">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-forest-900/60 backdrop-blur-xs border border-yolk-500/35 text-yolk-500 text-xs sm:text-sm font-semibold uppercase tracking-widest">
          <Sprout size={14} />
          <span>Crianza avícola familiar · Jumbilla, Amazonas</span>
        </div>

        <h1 className="text-4xl sm:text-5xl lg:text-6xl xl:text-7xl font-serif text-white leading-[1.1] drop-shadow-xs">
          Aves de raza, huevos y servicio de{' '}
          <span className="text-yolk-500 italic">incubación</span>.
        </h1>

        <p className="text-base sm:text-lg lg:text-xl text-sage-100 max-w-2xl mx-auto leading-relaxed">
          Criamos Brahma en 5 líneas y otras razas selectas. Venta de huevos y pollos con atención directa y envíos a Amazonas y Lima.
        </p>

        <div className="flex flex-col sm:flex-row justify-center gap-3 pt-2">
          <Link
            href="/catalogo"
            className="btn-sheen group min-h-[46px] inline-flex items-center justify-center gap-2 bg-yolk-500 hover:bg-yolk-600 text-forest-900 px-7 py-3 rounded-xl font-semibold text-sm shadow-vibrant"
          >
            <span>Ver productos y servicios</span>
            <ArrowRight size={16} className="transition-transform duration-200 group-hover:translate-x-1" />
          </Link>
          <Link
            href="/nosotros"
            className="btn-sheen min-h-[46px] inline-flex items-center justify-center gap-2 bg-forest-900/40 backdrop-blur-xs border border-white/30 hover:border-yolk-500 hover:bg-forest-900/70 text-white px-7 py-3 rounded-xl font-medium text-sm"
          >
            <span>Cómo trabajamos</span>
          </Link>
        </div>

        {/* Indicadores discretos del carrusel */}
        <div className="flex items-center justify-center gap-2 pt-3" aria-label="Selector de imagen de fondo">
          {SLIDES.map((slide, idx) => (
            <button
              key={slide.src}
              type="button"
              aria-label={`Ver fondo ${idx + 1}: ${slide.alt}`}
              aria-current={idx === activeSlide ? 'true' : undefined}
              onClick={() => setActiveSlide(idx)}
              className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                idx === activeSlide
                  ? 'w-7 bg-yolk-500'
                  : 'w-2 bg-white/35 hover:bg-white/60'
              }`}
            />
          ))}
        </div>
      </div>

      {/* Separador orgánico inferior hacia el fondo crema */}
      <WaveDivider
        fillClass="fill-cream-100"
        className="absolute bottom-0 left-0 right-0 z-10 -mb-px"
      />
    </section>
  );
}
