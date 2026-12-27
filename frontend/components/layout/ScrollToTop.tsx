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
      className={`hidden sm:flex fixed bottom-[9rem] right-6 z-40 w-11 h-11 rounded-full bg-white hover:bg-cream-100 text-forest-900 border border-stone-200 shadow-md items-center justify-center transition-[opacity,transform,background-color] duration-300 cursor-pointer active:scale-95 ${
        visible
          ? 'opacity-100 translate-y-0'
          : 'opacity-0 translate-y-3 pointer-events-none'
      }`}
    >
      <ArrowUp size={20} strokeWidth={2.2} />
    </button>
  );
}
