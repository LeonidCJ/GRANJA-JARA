'use client';

import { useEffect, useState } from 'react';
import { ArrowUp } from 'lucide-react';

export default function ScrollToTop() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setVisible(window.scrollY > 380);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleClick = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      tabIndex={visible ? 0 : -1}
      aria-hidden={!visible}
      aria-label="Volver arriba"
      title="Volver arriba"
      className={`fixed bottom-[4.75rem] right-4 sm:bottom-[5.25rem] sm:right-6 z-40 w-12 h-12 rounded-full bg-forest-900 hover:bg-forest-800 text-yolk-500 border border-yolk-500/40 shadow-lg flex items-center justify-center transition-[opacity,transform,background-color] duration-300 cursor-pointer active:scale-95 ${
        visible
          ? 'opacity-100 translate-y-0'
          : 'opacity-0 translate-y-3 pointer-events-none'
      }`}
    >
      <ArrowUp size={20} strokeWidth={2.2} />
    </button>
  );
}
