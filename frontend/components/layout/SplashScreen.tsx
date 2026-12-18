'use client';

import { useEffect, useState } from 'react';
import { Sprout } from 'lucide-react';
import { SITE_CONFIG } from '@/data/site';

export default function SplashScreen() {
  const [phase, setPhase] = useState<'visible' | 'fading' | 'gone'>('visible');

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      const frame = requestAnimationFrame(() => setPhase('gone'));
      return () => cancelAnimationFrame(frame);
    }

    let fadeTimer = 0;
    let goneTimer = 0;
    const minDelay = 550;
    const startTime = performance.now();

    const finish = () => {
      if (fadeTimer) return;
      const elapsed = performance.now() - startTime;
      const remaining = Math.max(0, minDelay - elapsed);
      fadeTimer = window.setTimeout(() => {
        setPhase('fading');
        goneTimer = window.setTimeout(() => setPhase('gone'), 420);
      }, remaining);
    };

    // Límite de seguridad para no retener la pantalla si una conexión es lenta
    const safetyTimer = window.setTimeout(finish, 1400);

    if (document.readyState === 'complete') {
      finish();
    } else {
      window.addEventListener('load', finish, { once: true });
    }

    return () => {
      window.clearTimeout(safetyTimer);
      window.clearTimeout(fadeTimer);
      window.clearTimeout(goneTimer);
      window.removeEventListener('load', finish);
    };
  }, []);

  if (phase === 'gone') return null;

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Cargando Granja Jara"
      className={`fixed inset-0 z-[120] bg-forest-900 flex flex-col items-center justify-center px-6 text-center transition-opacity duration-400 ease-out ${
        phase === 'fading' ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute w-80 h-80 rounded-full bg-yolk-500/12 blur-3xl"
      />

      <div className="relative z-10 flex flex-col items-center gap-5">
        <div className="relative flex items-center justify-center">
          <span
            aria-hidden="true"
            className="absolute inset-0 rounded-2xl bg-yolk-500/40 animate-pulse-soft"
          />
          <span className="relative w-18 h-18 rounded-2xl bg-yolk-500 text-forest-900 flex items-center justify-center shadow-vibrant">
            <Sprout size={36} strokeWidth={2.2} aria-hidden="true" />
          </span>
        </div>

        <div className="space-y-1">
          <p className="font-serif text-3xl sm:text-4xl font-bold text-white tracking-tight">
            {SITE_CONFIG.nombre}
          </p>
          <p className="text-[11px] sm:text-xs font-semibold uppercase tracking-[0.22em] text-yolk-500">
            Jumbilla · Amazonas
          </p>
        </div>

        <div
          aria-hidden="true"
          className="w-40 h-1 rounded-full bg-white/15 overflow-hidden mt-1"
        >
          <div className="h-full w-full bg-yolk-500 rounded-full animate-splash-bar" />
        </div>
      </div>
    </div>
  );
}
