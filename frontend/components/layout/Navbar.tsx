'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState, useEffect } from 'react';
import { Menu, X, MessageCircle, Sprout } from 'lucide-react';
import { SITE_CONFIG, getWhatsAppUrl } from '@/data/site';

const NAV_LINKS = [
  { label: 'Inicio', href: '/' },
  { label: 'Productos', href: '/catalogo' },
  { label: 'Nuestras Aves', href: '/aves' },
  { label: 'Nosotros', href: '/nosotros' },
  { label: 'Contacto', href: '/contacto' },
];

export default function Navbar() {
  const pathname = usePathname();
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 16);
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [pathname]);

  const isActive = (path: string) =>
    pathname === path || (path !== '/' && pathname.startsWith(path));

  const whatsappUrl = getWhatsAppUrl(
    'Hola Granja Jara, quisiera información sobre sus huevos y aves disponibles.'
  );

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isScrolled || isMobileMenuOpen
          ? 'bg-forest-900/95 backdrop-blur-md shadow-lg py-2.5 sm:py-3 border-b border-white/10'
          : 'bg-forest-900/85 backdrop-blur-sm py-3 sm:py-4'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 flex justify-between items-center gap-3">
        {/* Logo */}
        <Link
          href="/"
          className="flex items-center gap-2.5 sm:gap-3 group text-white min-w-0"
          onClick={() => setIsMobileMenuOpen(false)}
        >
          <div className="bg-yolk-500 p-2 sm:p-2.5 rounded-xl group-hover:rotate-6 transition-transform shadow-sm flex items-center justify-center shrink-0">
            <Sprout size={20} strokeWidth={2.2} className="text-forest-900 sm:w-[22px] sm:h-[22px]" />
          </div>
          <div className="flex flex-col leading-tight min-w-0">
            <span className="font-serif text-lg sm:text-xl font-bold tracking-tight text-white truncate">
              {SITE_CONFIG.nombre}
            </span>
            <span className="text-[10px] sm:text-[11px] font-medium tracking-wider uppercase text-sage-200 truncate">
              {SITE_CONFIG.eslogan}
            </span>
          </div>
        </Link>

        {/* Desktop Menu */}
        <div className="hidden lg:flex items-center gap-7">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`text-sm font-semibold tracking-wide transition-colors py-1 ${
                isActive(link.href)
                  ? 'text-yolk-500 border-b-2 border-yolk-500'
                  : 'text-white/90 hover:text-yolk-500'
              }`}
            >
              {link.label}
            </Link>
          ))}
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2.5 shrink-0">
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden sm:inline-flex items-center gap-2 bg-yolk-500 hover:bg-yolk-600 text-forest-900 px-5 py-2.5 rounded-xl font-semibold text-xs tracking-wide uppercase shadow-sm transition-all active:scale-95"
          >
            <MessageCircle size={16} />
            <span>WhatsApp</span>
          </a>

          {/* Mobile Menu Toggle (44x44 touch target) */}
          <button
            type="button"
            aria-label={isMobileMenuOpen ? 'Cerrar menú' : 'Abrir menú'}
            aria-expanded={isMobileMenuOpen}
            onClick={() => setIsMobileMenuOpen((prev) => !prev)}
            className="lg:hidden w-11 h-11 rounded-xl bg-white/10 text-white flex items-center justify-center hover:bg-white/20 active:scale-95 transition-all"
          >
            {isMobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown */}
      {isMobileMenuOpen && (
        <div className="lg:hidden bg-forest-900 border-t border-white/10 px-4 pt-3 pb-6 space-y-1 shadow-xl">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setIsMobileMenuOpen(false)}
              className={`block px-4 py-3 rounded-xl text-base font-semibold transition-colors ${
                isActive(link.href)
                  ? 'bg-white/10 text-yolk-500'
                  : 'text-white/90 hover:bg-white/5 hover:text-yolk-500'
              }`}
            >
              {link.label}
            </Link>
          ))}
          <div className="pt-3 px-1">
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setIsMobileMenuOpen(false)}
              className="w-full min-h-[48px] inline-flex items-center justify-center gap-2 bg-yolk-500 text-forest-900 px-5 py-3 rounded-xl font-bold text-sm shadow-sm"
            >
              <MessageCircle size={18} />
              <span>Consultar por WhatsApp</span>
            </a>
          </div>
        </div>
      )}
    </nav>
  );
}
