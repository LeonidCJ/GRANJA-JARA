'use client';

import { useEffect, useRef, useState } from 'react';

interface RevealProps {
  children: React.ReactNode;
  delay?: number;
  className?: string;
}

export default function Reveal({ children, delay = 0, className = '' }: RevealProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      const frame = requestAnimationFrame(() => setVisible(true));
      return () => cancelAnimationFrame(frame);
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.unobserve(el);
        }
      },
      { threshold: 0.02, rootMargin: '0px 0px 90px 0px' }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Limita el stagger para mantener una sensación ágil al desplazarse
  const clampedDelay = Math.min(delay, 180);

  return (
    <div
      ref={ref}
      style={{
        transitionDelay: `${clampedDelay}ms`,
        transitionTimingFunction: 'var(--ease-out)',
      }}
      className={`transition-[opacity,transform] duration-[460ms] ${
        visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-3'
      } ${className}`}
    >
      {children}
    </div>
  );
}
