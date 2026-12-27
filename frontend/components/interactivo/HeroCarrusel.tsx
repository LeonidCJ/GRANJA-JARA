'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Pause, Play } from 'lucide-react';
import WaveDivider from '@/components/ui/WaveDivider';
import { CornerBotanicalLeaves } from '@/components/ui/FarmDecorations';

const SLIDES = [
  {
    src: '/images/hero/hero-amazonas.jpg',
    alt: 'Ambiente de granja con aves ornamentales Brahma',
    pos: 'object-[center_62%]',
  },
  {
    src: '/images/hero/hero-huevos.jpg',
    alt: 'Huevos frescos de granja en tonos naturales',
    pos: 'object-center',
  },
  {
    src: '/images/hero/hero-granja.jpg',
    alt: 'Paisaje de montañas de Amazonas, Perú',
    pos: 'object-center',
  },
];

export default function HeroCarrusel() {
  const [activeSlide, setActiveSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [isInteracting, setIsInteracting] = useState(false);

  const effectivelyPaused = isPaused || isInteracting;

  useEffect(() => {
    if (effectivelyPaused) return;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const timer = window.setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % SLIDES.length);
    }, 6500);

    return () => window.clearInterval(timer);
  }, [effectivelyPaused]);

  return (
    <section
      role="region"
      aria-roledescription="carousel"
      aria-label="Presentación de Granja Jara"
      onMouseEnter={() => setIsInteracting(true)}
      onMouseLeave={() => setIsInteracting(false)}
      onFocus={() => setIsInteracting(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
          setIsInteracting(false);
        }
      }}
      className="relative bg-forest-900 min-h-[78svh] sm:min-h-[82svh] flex flex-col justify-between pt-28 pb-16 sm:pt-36 sm:pb-20 lg:pt-40 lg:pb-24 px-4 sm:px-6 lg:px-10 overflow-hidden"
    >
      {/* Fotografías de fondo con una sola transición sutil */}
      <div aria-hidden="true" className="absolute inset-0">
        {SLIDES.map((slide, idx) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            key={slide.src}
            src={slide.src}
            alt=""
            loading={idx === 0 ? 'eager' : 'lazy'}
            decoding={idx === 0 ? 'sync' : 'async'}
            fetchPriority={idx === 0 ? 'high' : 'low'}
            className={`absolute inset-0 w-full h-full object-cover ${slide.pos} transition-opacity duration-1000 ease-out ${
              idx === activeSlide ? 'opacity-100' : 'opacity-0'
            }`}
          />
        ))}
        {/* Velo verde bosque limpio con luz natural superior */}
        <div className="absolute inset-0 bg-gradient-to-b from-forest-900/76 via-forest-900/60 to-forest-900/88" />
      </div>

      {/* Ramas botánicas sutiles integradas en esquinas superiores en escritorio */}
      <CornerBotanicalLeaves
        side="left"
        className="hidden sm:block absolute top-14 -left-4 w-36 lg:w-48 z-[5] opacity-75"
      />
      <CornerBotanicalLeaves
        side="right"
        className="hidden sm:block absolute top-14 -right-4 w-36 lg:w-48 z-[5] opacity-75"
      />

      {/* Bloque protagonista centrado con aire generoso */}
      <div className="relative z-10 flex-1 flex flex-col items-center justify-center text-center max-w-5xl mx-auto py-8 sm:py-12 space-y-6 lg:space-y-8">
        <h1 className="text-4xl sm:text-6xl lg:text-7xl xl:text-[5rem] font-serif font-bold text-white leading-[1.04] tracking-[-0.03em] text-balance">
          Aves ornamentales, huevos y servicio de{' '}
          <span className="text-yolk-500">incubación</span>.
        </h1>

        <p className="text-base sm:text-lg lg:text-xl text-sage-100/90 max-w-xl mx-auto leading-relaxed text-balance">
          Huevos fértiles, incubación en equipo Brinsea y seis razas ornamentales con pedido en línea y envío seguro.
        </p>

        <div className="flex flex-col sm:flex-row justify-center gap-3 pt-2 w-full sm:w-auto">
          <Link
            href="/catalogo"
            className="btn-sheen min-h-[50px] inline-flex items-center justify-center bg-yolk-500 hover:bg-yolk-600 text-forest-900 px-9 py-3.5 rounded-xl font-bold text-sm sm:text-base shadow-vibrant"
          >
            Explorar y pedir
          </Link>
          <Link
            href="/nosotros"
            className="btn-sheen min-h-[50px] inline-flex items-center justify-center bg-white/10 backdrop-blur-sm border border-white/25 hover:border-yolk-500 hover:bg-white/15 text-white px-8 py-3.5 rounded-xl font-semibold text-sm sm:text-base"
          >
            Cómo trabajamos
          </Link>
        </div>
      </div>

      {/* Franja inferior editorial: datos reales en las esquinas y controles discretos al centro */}
      <div className="relative z-10 max-w-7xl w-full mx-auto pt-6 pb-4 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-sage-200/85">
        <p className="font-medium tracking-wide text-center sm:text-left">
          Jumbilla, Bongará, Amazonas
        </p>

        {/* Controles discretos del fondo */}
        <div
          className="flex items-center justify-center gap-1"
          role="group"
          aria-label="Controles de imagen de fondo"
        >
          {SLIDES.map((slide, idx) => {
            const active = idx === activeSlide;
            return (
              <button
                key={slide.src}
                type="button"
                aria-label={`Ver fondo ${idx + 1} de ${SLIDES.length}: ${slide.alt}`}
                aria-current={active ? 'true' : undefined}
                onClick={() => setActiveSlide(idx)}
                className="p-2 flex items-center justify-center cursor-pointer rounded-full"
              >
                <span
                  className={`block h-1.5 rounded-full overflow-hidden transition-[width,background-color] duration-200 ${
                    active ? 'w-9 bg-white/30' : 'w-2 bg-white/40 hover:bg-white/70'
                  }`}
                >
                  {active && (
                    <span
                      key={`${activeSlide}-${effectivelyPaused}`}
                      className={`block h-full w-full bg-yolk-500 rounded-full ${
                        effectivelyPaused ? '' : 'animate-hero-progress'
                      }`}
                    />
                  )}
                </span>
              </button>
            );
          })}

          <button
            type="button"
            onClick={() => setIsPaused((prev) => !prev)}
            aria-label={isPaused ? 'Reanudar cambio automático de fondo' : 'Pausar cambio automático de fondo'}
            aria-pressed={isPaused}
            className="ml-1 w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 border border-white/20 text-white flex items-center justify-center transition-colors cursor-pointer"
          >
            {isPaused ? <Play size={12} aria-hidden="true" /> : <Pause size={12} aria-hidden="true" />}
          </button>
        </div>

        <p className="font-medium tracking-wide text-center sm:text-right">
          Retiro local, ETSA y Framel
        </p>
      </div>

      {/* Separador orgánico inferior hacia el fondo crema */}
      <WaveDivider
        fillClass="fill-cream-100"
        className="absolute bottom-0 left-0 right-0 z-10 -mb-px"
      />
    </section>
  );
}
