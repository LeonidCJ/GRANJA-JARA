'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState, useEffect, useRef } from 'react';
import { Menu, X, MessageCircle, Sprout, ShoppingBag } from 'lucide-react';
import { NAV_LINKS, SITE_CONFIG, getWhatsAppUrl } from '@/data/site';
import { useCart } from '@/lib/cart-context';

export default function Navbar() {
  const pathname = usePathname();
  const { totalItems, openCart, recentOrders } = useCart();
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const progressRef = useRef<HTMLDivElement>(null);

  // Actualiza barra de progreso en GPU sin provocar re-renders en cada píxel de scroll
  useEffect(() => {
    let rafId = 0;

    const updateScroll = () => {
      rafId = 0;
      const scrollTop = window.scrollY;
      setIsScrolled((prev) => {
        const next = scrollTop > 12;
        return prev === next ? prev : next;
      });
      if (progressRef.current) {
        const docHeight = document.documentElement.scrollHeight - window.innerHeight;
        const ratio = docHeight > 0 ? Math.min(1, Math.max(0, scrollTop / docHeight)) : 0;
        progressRef.current.style.transform = `scaleX(${ratio})`;
      }
    };

    const onScroll = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(updateScroll);
      }
    };

    updateScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [pathname]);

  // Cierra el menú móvil con la tecla Escape
  useEffect(() => {
    if (!isMobileMenuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsMobileMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isMobileMenuOpen]);

  const isActive = (path: string) =>
    pathname === path || (path !== '/' && pathname.startsWith(path));

  const whatsappUrl = getWhatsAppUrl(
    'Hola Granja Jara, quisiera información sobre sus huevos y aves disponibles.'
  );

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-50 px-4 sm:px-6 lg:px-8 transition-[background-color,box-shadow,border-color] duration-200 ${
          isScrolled || isMobileMenuOpen
            ? 'bg-forest-900/95 backdrop-blur-md shadow-md border-b border-white/10'
            : 'bg-forest-900 border-b border-white/5'
        }`}
      >
        <div className="max-w-7xl mx-auto h-16 lg:h-18 flex justify-between items-center gap-4">
          {/* Logo */}
          <Link
            href="/"
            className="flex items-center gap-2.5 text-white shrink-0 group rounded-lg"
            onClick={() => setIsMobileMenuOpen(false)}
          >
            <span className="bg-yolk-500 w-9 h-9 rounded-lg flex items-center justify-center shrink-0 transition-transform duration-300 group-hover:rotate-12 group-hover:scale-105">
              <Sprout size={19} strokeWidth={2.2} className="text-forest-900" aria-hidden="true" />
            </span>
            <span className="font-serif text-lg sm:text-xl font-bold tracking-tight">
              {SITE_CONFIG.nombre}
            </span>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-7" aria-label="Navegación principal">
            {NAV_LINKS.map((link) => {
              const active = isActive(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={active ? 'page' : undefined}
                  className={`relative text-sm font-medium transition-colors py-1.5 rounded-sm group ${
                    active ? 'text-yolk-500' : 'text-white/85 hover:text-white'
                  }`}
                >
                  <span>{link.label}</span>
                  <span
                    aria-hidden="true"
                    className={`absolute left-0 right-0 -bottom-0.5 h-0.5 rounded-full bg-yolk-500 transition-transform duration-300 origin-center ${
                      active ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100'
                    }`}
                  />
                </Link>
              );
            })}
          </nav>

          {/* Actions */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={openCart}
              aria-label={`Abrir carrito (${totalItems} productos)`}
              className="relative min-h-[40px] min-w-[40px] px-3 py-2 rounded-lg bg-white/10 hover:bg-white/18 border border-white/15 text-white inline-flex items-center justify-center gap-2 text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
            >
              <ShoppingBag size={17} aria-hidden="true" className="text-yolk-500" />
              <span className="hidden lg:inline">Carrito</span>
              {totalItems > 0 ? (
                <span className="min-w-[20px] h-5 px-1.5 rounded-full bg-yolk-500 text-forest-900 text-[11px] font-extrabold inline-flex items-center justify-center tabular-nums">
                  {totalItems}
                </span>
              ) : recentOrders.length > 0 ? (
                <span
                  aria-hidden="true"
                  className="w-2 h-2 rounded-full bg-yolk-500"
                  title="Tienes pedidos recientes"
                />
              ) : null}
            </button>

            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-sheen hidden sm:inline-flex items-center gap-2 bg-yolk-500 hover:bg-yolk-600 text-forest-900 px-4 py-2 rounded-lg font-semibold text-xs sm:text-sm"
            >
              <MessageCircle size={16} aria-hidden="true" />
              <span>WhatsApp</span>
            </a>

            <button
              type="button"
              aria-label={isMobileMenuOpen ? 'Cerrar menú' : 'Abrir menú'}
              aria-expanded={isMobileMenuOpen}
              aria-controls="menu-movil"
              onClick={() => setIsMobileMenuOpen((prev) => !prev)}
              className="md:hidden w-11 h-11 rounded-lg bg-white/10 text-white flex items-center justify-center hover:bg-white/15 active:scale-95 transition-[background-color,transform] cursor-pointer"
            >
              {isMobileMenuOpen ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}
            </button>
          </div>
        </div>

        {/* Barra sutil de progreso de lectura (GPU-composited) */}
        <div aria-hidden="true" className="absolute bottom-0 left-0 right-0 h-[2px] bg-transparent pointer-events-none">
          <div
            ref={progressRef}
            className="h-full w-full bg-yolk-500 origin-left"
            style={{ transform: 'scaleX(0)' }}
          />
        </div>

        {/* Mobile Drawer */}
        {isMobileMenuOpen && (
          <nav
            id="menu-movil"
            aria-label="Menú móvil"
            className="md:hidden -mx-4 sm:-mx-6 bg-forest-900 border-t border-white/10 px-4 sm:px-6 py-4 space-y-1 shadow-xl animate-tab-in"
          >
            {NAV_LINKS.map((link) => {
              const active = isActive(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={active ? 'page' : undefined}
                  onClick={() => setIsMobileMenuOpen(false)}
                  className={`block min-h-[44px] leading-6 px-3.5 py-2.5 rounded-lg text-sm font-medium text-center transition-colors ${
                    active
                      ? 'bg-white/10 text-yolk-500'
                      : 'text-white/90 hover:bg-white/5'
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
            <div className="pt-2">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setIsMobileMenuOpen(false)}
                className="btn-sheen w-full min-h-[44px] inline-flex items-center justify-center gap-2 bg-yolk-500 text-forest-900 px-4 py-2.5 rounded-lg font-semibold text-sm"
              >
                <MessageCircle size={17} aria-hidden="true" />
                <span>Consultar por WhatsApp</span>
              </a>
            </div>
          </nav>
        )}
      </header>

      {/* Fondo atenuado al abrir menú móvil */}
      {isMobileMenuOpen && (
        <div
          aria-hidden="true"
          onClick={() => setIsMobileMenuOpen(false)}
          className="fixed inset-0 z-40 bg-black/45 backdrop-blur-[1px] md:hidden"
        />
      )}
    </>
  );
}
