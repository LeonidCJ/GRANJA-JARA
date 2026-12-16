'use client';

import Link from 'next/link';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';
import { usePathname } from 'next/navigation';
import { useState, useEffect } from 'react';

export default function Navbar() {
  const { totalItems } = useCart();
  const { user, logout } = useAuth();
  const pathname = usePathname();
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // No mostrar navbar en áreas de GESTIÓN (Campo o Admin)
  if (pathname.startsWith('/campo') || pathname.startsWith('/admin')) return null;

  // Rutas con fondo claro donde la barra DEBE ser verde sólido para ser legible
  const isLightPage = pathname === '/login' ||
                      pathname === '/register' ||
                      pathname === '/perfil' ||
                      pathname.includes('/checkout');

  const showSolidGreen = isScrolled || isLightPage;

  const navLinkClass = (path: string) => `
    text-sm font-bold uppercase tracking-widest transition-all duration-300
    ${pathname === path || (path !== '/' && pathname.startsWith(path))
      ? 'text-yolk-500 border-b-2 border-yolk-500'
      : 'text-white/80 hover:text-yolk-500'}
  `;

  return (
    <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
      showSolidGreen ? 'bg-forest-900 shadow-xl py-3' : 'bg-transparent py-5'
    }`}>
      <div className="max-w-7xl mx-auto px-6 sm:px-12 flex justify-between items-center">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-3 group text-white">
          <div className="bg-yolk-500 p-2 rounded-xl group-hover:rotate-12 transition-transform shadow-md">
            <span className="text-2xl">🌿</span>
          </div>
          <div className="flex flex-col -space-y-1">
            <span className="font-serif text-2xl font-bold tracking-tighter uppercase leading-none">
              Granja Jara
            </span>
            <span className="text-[10px] uppercase tracking-[0.3em] font-bold ml-0.5 text-sage-200">
              Crianza Familiar
            </span>
          </div>
        </Link>

        {/* Desktop Menu */}
        <div className="hidden lg:flex items-center gap-10">
          <Link href="/" className={navLinkClass('/')}>Inicio</Link>
          <Link href="/catalogo" className={navLinkClass('/catalogo')}>Tienda</Link>
          <Link href="/aves" className={navLinkClass('/aves')}>Nuestras Aves</Link>
          <Link href="/nosotros" className={navLinkClass('/nosotros')}>Nosotros</Link>
        </div>

        {/* User Actions */}
        <div className="flex items-center gap-6 text-white">
          <div className="relative">
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="flex items-center gap-2 group transition-colors"
            >
              <div className="w-10 h-10 border-2 border-white/20 rounded-full flex items-center justify-center group-hover:border-yolk-500 transition-colors">
                <span className="text-lg">👤</span>
              </div>
              <span className="hidden sm:inline text-xs font-bold uppercase tracking-widest group-hover:text-yolk-500">
                {user ? user.nombre.split(' ')[0] : 'Ingresar'}
              </span>
            </button>

            {/* Dropdown Menu */}
            {isMenuOpen && (
              <div className="absolute right-0 mt-4 w-52 bg-white rounded-2xl shadow-xl border border-stone-100 py-3 overflow-hidden animate-in fade-in zoom-in-95 duration-200">
                {!user ? (
                  <>
                    <Link href="/login" className="block px-6 py-3 text-sm text-sage-600 hover:bg-sage-50 font-medium" onClick={() => setIsMenuOpen(false)}>Iniciar Sesión</Link>
                    <Link href="/register" className="block px-6 py-3 text-sm text-sage-900 hover:bg-sage-50 font-bold" onClick={() => setIsMenuOpen(false)}>Crear Cuenta</Link>
                  </>
                ) : (
                  <>
                    <p className="px-6 py-2 text-[10px] text-stone-400 uppercase font-black tracking-[0.2em]">Hola, {user.nombre}</p>
                    {user.role === 'CLIENTE' && <Link href="/perfil" className="block px-6 py-3 text-sm text-sage-700 hover:bg-sage-50 font-medium" onClick={() => setIsMenuOpen(false)}>Mis Pedidos</Link>}
                    <div className="border-t border-stone-100 my-3"></div>
                    <button onClick={() => { logout(); setIsMenuOpen(false); }} className="w-full text-left px-6 py-3 text-sm text-terracotta hover:bg-red-50 font-black transition-colors">
                      Cerrar Sesión
                    </button>
                  </>
                )}
              </div>
            )}
          </div>

          <Link href="/catalogo" className="relative group bg-yolk-500 p-3 rounded-2xl shadow-soft hover:bg-yolk-600 transition-all transform hover:-translate-y-0.5 active:scale-95">
            <span className="text-xl block text-forest-900">🛒</span>
            {totalItems > 0 && (
              <span className="absolute -top-2 -right-2 bg-forest-900 text-white text-[10px] font-bold h-6 w-6 flex items-center justify-center rounded-full border-2 border-white shadow-md">
                {totalItems}
              </span>
            )}
          </Link>
        </div>
      </div>
    </nav>
  );
}
