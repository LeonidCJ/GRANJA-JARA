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
      setIsScrolled(window.scrollY > 12);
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
    <header
      className={`fixed top-0 left-0 right-0 z-50 px-4 sm:px-6 lg:px-8 transition-all duration-200 ${
        isScrolled || isMobileMenuOpen
          ? 'bg-forest-900/95 backdrop-blur-md shadow-md border-b border-white/10'
          : 'bg-forest-900 border-b border-white/5'
      }`}
    >
      <div className="max-w-6xl mx-auto h-16 flex justify-between items-center gap-4">
        {/* Logo */}
        <Link
          href="/"
          className="flex items-center gap-2.5 text-white shrink-0"
          onClick={() => setIsMobileMenuOpen(false)}
        >
          <span className="bg-yolk-500 w-9 h-9 rounded-lg flex items-center justify-center shrink-0">
            <Sprout size={19} strokeWidth={2.2} className="text-forest-900" />
          </span>
          <span className="font-serif text-lg sm:text-xl font-bold tracking-tight">
            {SITE_CONFIG.nombre}
          </span>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-6" aria-label="Navegación principal">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`text-sm font-medium transition-colors py-1 ${
                isActive(link.href)
                  ? 'text-yolk-500'
                  : 'text-white/85 hover:text-white'
              }`}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-2">
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden sm:inline-flex items-center gap-2 bg-yolk-500 hover:bg-yolk-600 text-forest-900 px-4 py-2 rounded-lg font-semibold text-xs sm:text-sm transition-colors"
          >
            <MessageCircle size={16} />
            <span>WhatsApp</span>
          </a>

          <button
            type="button"
            aria-label={isMobileMenuOpen ? 'Cerrar menú' : 'Abrir menú'}
            aria-expanded={isMobileMenuOpen}
            onClick={() => setIsMobileMenuOpen((prev) => !prev)}
            className="md:hidden w-10 h-10 rounded-lg bg-white/10 text-white flex items-center justify-center hover:bg-white/15 transition-colors"
          >
            {isMobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {isMobileMenuOpen && (
        <nav
          aria-label="Menú móvil"
          className="md:hidden -mx-4 sm:-mx-6 bg-forest-900 border-t border-white/10 px-4 sm:px-6 py-4 space-y-1 shadow-xl"
        >
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setIsMobileMenuOpen(false)}
              className={`block px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                isActive(link.href)
                  ? 'bg-white/10 text-yolk-500'
                  : 'text-white/90 hover:bg-white/5'
              }`}
            >
              {link.label}
            </Link>
          ))}
          <div className="pt-2">
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setIsMobileMenuOpen(false)}
              className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 bg-yolk-500 text-forest-900 px-4 py-2.5 rounded-lg font-semibold text-sm"
            >
              <MessageCircle size={17} />
              <span>Consultar por WhatsApp</span>
            </a>
          </div>
        </nav>
      )}
    </header>
  );
}
