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
      setIsScrolled(window.scrollY > 20);
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [pathname]);

  const isActive = (path: string) =>
    pathname === path || (path !== '/' && pathname.startsWith(path));

  const navLinkClass = (path: string) => `
    text-sm font-bold uppercase tracking-widest transition-all duration-300
    ${isActive(path)
      ? 'text-yolk-500 border-b-2 border-yolk-500 pb-1'
      : 'text-white/90 hover:text-yolk-500'}
  `;

  const whatsappUrl = getWhatsAppUrl(
    'Hola Granja Jara, quisiera información sobre sus huevos y aves disponibles.'
  );

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isScrolled || isMobileMenuOpen
          ? 'bg-forest-900/95 backdrop-blur-md shadow-xl py-3 border-b border-white/10'
          : 'bg-forest-900/80 backdrop-blur-sm py-4'
      }`}
    >
      <div className="max-w-7xl mx-auto px-6 sm:px-12 flex justify-between items-center">
        {/* Logo */}
        <Link
          href="/"
          className="flex items-center gap-3 group text-white"
          onClick={() => setIsMobileMenuOpen(false)}
        >
          <div className="bg-yolk-500 p-2.5 rounded-xl group-hover:rotate-6 transition-transform shadow-md flex items-center justify-center">
            <Sprout size={22} strokeWidth={2.2} className="text-forest-900" />
          </div>
          <div className="flex flex-col -space-y-1">
            <span className="font-serif text-2xl font-bold tracking-tighter uppercase leading-none">
              {SITE_CONFIG.nombre}
            </span>
            <span className="text-[10px] uppercase tracking-[0.3em] font-bold ml-0.5 text-sage-200">
              {SITE_CONFIG.eslogan}
            </span>
          </div>
        </Link>

        {/* Desktop Menu */}
        <div className="hidden lg:flex items-center gap-9">
          {NAV_LINKS.map((link) => (
            <Link key={link.href} href={link.href} className={navLinkClass(link.href)}>
              {link.label}
            </Link>
          ))}
        </div>

        {/* Actions */}
        <div className="flex items-center gap-4">
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden sm:inline-flex items-center gap-2 bg-yolk-500 hover:bg-yolk-600 text-forest-900 px-6 py-3 rounded-2xl font-bold uppercase tracking-widest text-xs shadow-soft transition-all transform hover:-translate-y-0.5 active:scale-95"
          >
            <MessageCircle size={16} />
            <span>WhatsApp</span>
          </a>

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            aria-label={isMobileMenuOpen ? 'Cerrar menú' : 'Abrir menú'}
            onClick={() => setIsMobileMenuOpen((prev) => !prev)}
            className="lg:hidden w-11 h-11 rounded-2xl bg-white/10 text-white flex items-center justify-center hover:bg-white/20 transition-colors"
          >
            {isMobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown */}
      {isMobileMenuOpen && (
        <div className="lg:hidden bg-forest-900 border-t border-white/10 px-6 py-6 space-y-4">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setIsMobileMenuOpen(false)}
              className={`block py-2 text-sm font-bold uppercase tracking-widest ${
                isActive(link.href) ? 'text-yolk-500' : 'text-white/90 hover:text-yolk-500'
              }`}
            >
              {link.label}
            </Link>
          ))}
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => setIsMobileMenuOpen(false)}
            className="mt-4 w-full inline-flex items-center justify-center gap-2 bg-yolk-500 text-forest-900 px-6 py-4 rounded-2xl font-bold uppercase tracking-widest text-xs shadow-soft"
          >
            <MessageCircle size={16} />
            <span>Consultar por WhatsApp</span>
          </a>
        </div>
      )}
    </nav>
  );
}
