'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState, useEffect, useRef } from 'react';
import {
  Menu,
  X,
  MessageCircle,
  ShoppingBag,
  User,
  Bell,
  CheckCheck,
  ChevronDown,
  LayoutDashboard,
} from 'lucide-react';
import BrandLogo from '@/components/ui/BrandLogo';
import { NAV_LINKS, SITE_CONFIG, getWhatsAppUrl } from '@/data/site';
import { useCart } from '@/lib/cart-context';
import { useCustomerAuth } from '@/lib/customer-auth-context';
import { formatRelativeTime, getShortDisplayName } from '@/lib/types';

export default function Navbar() {
  const pathname = usePathname();
  const { totalItems, openCart } = useCart();
  const {
    session,
    isAdmin,
    profile,
    notifications,
    unreadCount,
    markNotificationRead,
    markAllNotificationsRead,
  } = useCustomerAuth();

  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const progressRef = useRef<HTMLDivElement>(null);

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

  useEffect(() => {
    if (!isMobileMenuOpen && !notifOpen && !accountMenuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsMobileMenuOpen(false);
        setNotifOpen(false);
        setAccountMenuOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isMobileMenuOpen, notifOpen, accountMenuOpen]);

  const isActive = (path: string) =>
    pathname === path || (path !== '/' && pathname.startsWith(path));

  const whatsappUrl = getWhatsAppUrl(
    'Hola Granja Jara, quisiera información sobre sus huevos y aves disponibles.'
  );

  const firstName = getShortDisplayName(profile, session?.user.email);

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-50 px-4 sm:px-6 lg:px-8 transition-[background-color,box-shadow,border-color] duration-200 ${
          isScrolled || isMobileMenuOpen
            ? 'bg-forest-900/95 backdrop-blur-md shadow-md border-b border-white/10'
            : 'bg-forest-900 border-b border-white/5'
        }`}
      >
        <div className="max-w-7xl mx-auto h-16 lg:h-18 flex justify-between items-center gap-3">
          {/* Logo */}
          <Link
            href="/"
            className="flex items-center gap-2.5 text-white shrink-0 group rounded-lg"
            onClick={() => {
              setIsMobileMenuOpen(false);
              setNotifOpen(false);
            }}
          >
            <span className="transition-transform duration-300 group-hover:scale-105 group-hover:-rotate-3 flex items-center justify-center shrink-0">
              <BrandLogo size={40} priority alt="" />
            </span>
            <span className="font-serif text-lg sm:text-xl font-bold tracking-tight">
              {SITE_CONFIG.nombre}
            </span>
          </Link>

          {/* Desktop Nav (desde lg para evitar colisiones y recortes en tablet 768px) */}
          <nav className="hidden lg:flex items-center gap-6 xl:gap-7" aria-label="Navegación principal">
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

          {/* Actions: Notificaciones + Mi cuenta (con acceso a Admin dentro del menú de cuenta) + Carrito */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {/* Campanita de notificaciones (visible cuando el cliente inició sesión) */}
            {session && (
              <div className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setAccountMenuOpen(false);
                    setNotifOpen((prev) => !prev);
                  }}
                  aria-label={`Notificaciones (${unreadCount} sin leer)`}
                  aria-expanded={notifOpen}
                  title="Notificaciones"
                  className="relative w-9 h-9 sm:w-10 sm:h-10 rounded-xl text-white/90 hover:text-white hover:bg-white/12 flex items-center justify-center transition-[transform,background-color,color] duration-150 active:scale-95 cursor-pointer"
                >
                  <Bell size={17} aria-hidden="true" />
                  {unreadCount > 0 && (
                    <span className="absolute top-0.5 right-0.5 min-w-[17px] h-[17px] px-1 rounded-full bg-red-500 text-white text-[10px] font-extrabold flex items-center justify-center ring-2 ring-forest-900">
                      {unreadCount}
                    </span>
                  )}
                </button>

                {notifOpen && (
                  <div
                    role="dialog"
                    aria-label="Notificaciones recientes"
                    className="fixed left-3 right-3 top-[72px] sm:absolute sm:left-auto sm:right-0 sm:top-full sm:mt-2 sm:w-80 bg-white text-forest-900 rounded-2xl border border-stone-200 shadow-2xl overflow-hidden z-50 origin-top sm:origin-top-right animate-popover"
                  >
                    <div className="px-4 py-3 bg-cream-100 border-b border-stone-200 flex items-center justify-between gap-2">
                      <span className="text-xs font-bold uppercase tracking-wider text-forest-900">
                        Notificaciones
                      </span>
                      {unreadCount > 0 && (
                        <button
                          type="button"
                          onClick={() => void markAllNotificationsRead()}
                          className="inline-flex items-center gap-1 text-[11px] font-bold text-forest-800 hover:underline cursor-pointer"
                        >
                          <CheckCheck size={13} />
                          <span>Leer todas</span>
                        </button>
                      )}
                    </div>

                    {notifications.length === 0 ? (
                      <p className="p-5 text-xs text-stone-500 text-center">
                        Aún no tienes notificaciones.
                      </p>
                    ) : (
                      <div className="divide-y divide-stone-100 max-h-72 overflow-y-auto">
                        {notifications.slice(0, 5).map((n) => (
                          <Link
                            key={n.id}
                            href="/cuenta?tab=notificaciones"
                            onClick={() => {
                              if (!n.is_read) void markNotificationRead(n.id);
                              setNotifOpen(false);
                            }}
                            className={`block px-4 py-3 hover:bg-cream-100/80 transition-colors ${
                              n.is_read ? 'bg-white' : 'bg-forest-50/70'
                            }`}
                          >
                            <p className="text-xs font-bold text-forest-900">{n.title}</p>
                            <p className="text-[11px] text-stone-600 line-clamp-2 mt-0.5">
                              {n.body}
                            </p>
                            <p className="text-[10px] text-stone-400 mt-1">
                              {formatRelativeTime(n.created_at)}
                            </p>
                          </Link>
                        ))}
                      </div>
                    )}

                    <Link
                      href="/cuenta?tab=notificaciones"
                      onClick={() => setNotifOpen(false)}
                      className="block px-4 py-2.5 text-center text-xs font-bold text-forest-900 bg-cream-100 hover:bg-cream-200 border-t border-stone-200 transition-colors"
                    >
                      Ver todo en Mi cuenta
                    </Link>
                  </div>
                )}
              </div>
            )}

            {/* Mi cuenta (si es admin abre menú limpio con Mi cuenta + Panel Admin) */}
            {session && isAdmin ? (
              <div className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setNotifOpen(false);
                    setIsMobileMenuOpen(false);
                    setAccountMenuOpen((prev) => !prev);
                  }}
                  aria-expanded={accountMenuOpen}
                  aria-label="Menú de cuenta y administración"
                  className={`min-h-[38px] sm:min-h-[40px] px-2.5 sm:px-3.5 py-1.5 rounded-xl border inline-flex items-center justify-center gap-1.5 text-xs sm:text-sm font-semibold cursor-pointer transition-[transform,background-color,border-color,color] duration-150 active:scale-95 ${
                    isActive('/cuenta') || accountMenuOpen
                      ? 'bg-yolk-500 text-forest-900 border-yolk-500'
                      : 'bg-white/10 hover:bg-white/18 border-white/15 text-white'
                  }`}
                >
                  <User size={16} aria-hidden="true" />
                  <span className="hidden sm:inline max-w-[100px] truncate">
                    {firstName}
                  </span>
                  <ChevronDown
                    size={14}
                    aria-hidden="true"
                    className={`hidden sm:inline transition-transform duration-150 ${
                      accountMenuOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {accountMenuOpen && (
                  <div
                    role="menu"
                    aria-label="Opciones de cuenta"
                    className="absolute right-0 top-full mt-2 w-56 bg-white text-forest-900 rounded-2xl border border-stone-200 shadow-2xl overflow-hidden z-50 origin-top-right animate-popover p-1.5 space-y-1"
                  >
                    <div className="px-3 py-2 border-b border-stone-100">
                      <p className="text-xs font-bold text-forest-900 truncate">{firstName}</p>
                      <p className="text-[11px] text-stone-400 truncate">
                        {session.user.email}
                      </p>
                    </div>
                    <Link
                      href="/cuenta"
                      role="menuitem"
                      onClick={() => setAccountMenuOpen(false)}
                      className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-semibold text-forest-900 hover:bg-cream-100 transition-colors"
                    >
                      <User size={15} className="text-forest-800 shrink-0" />
                      <span>Mi cuenta y pedidos</span>
                    </Link>
                    <Link
                      href="/admin"
                      role="menuitem"
                      onClick={() => setAccountMenuOpen(false)}
                      className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-bold text-forest-900 bg-forest-50 hover:bg-forest-900 hover:text-white transition-colors"
                    >
                      <LayoutDashboard size={15} className="shrink-0" />
                      <span>Panel Administrativo</span>
                    </Link>
                  </div>
                )}
              </div>
            ) : (
              <Link
                href="/cuenta"
                onClick={() => {
                  setIsMobileMenuOpen(false);
                  setNotifOpen(false);
                  setAccountMenuOpen(false);
                }}
                aria-current={isActive('/cuenta') ? 'page' : undefined}
                className={`min-h-[38px] sm:min-h-[40px] px-2.5 sm:px-3.5 py-1.5 rounded-xl border inline-flex items-center justify-center gap-1.5 text-xs sm:text-sm font-semibold transition-[transform,background-color,border-color,color] duration-150 active:scale-95 ${
                  isActive('/cuenta')
                    ? 'bg-yolk-500 text-forest-900 border-yolk-500'
                    : 'bg-white/10 hover:bg-white/18 border-white/15 text-white'
                }`}
              >
                <User size={16} aria-hidden="true" />
                <span className="hidden sm:inline max-w-[100px] truncate">
                  {session ? firstName : 'Mi cuenta'}
                </span>
              </Link>
            )}

            {/* Carrito (solo ícono limpio con contador flotante fuera del overflow-hidden) */}
            <div className="relative inline-flex shrink-0">
              <button
                type="button"
                onClick={() => {
                  setNotifOpen(false);
                  openCart();
                }}
                title="Carrito"
                aria-label={`Abrir carrito (${totalItems} productos)`}
                className="btn-sheen w-10 h-10 rounded-lg bg-yolk-500 hover:bg-yolk-600 text-forest-900 inline-flex items-center justify-center transition-colors cursor-pointer"
              >
                <ShoppingBag size={18} strokeWidth={2.1} aria-hidden="true" />
              </button>
              {totalItems > 0 && (
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-1.5 -right-1.5 min-w-[20px] h-5 px-1 rounded-full bg-white text-forest-900 text-[10px] font-extrabold inline-flex items-center justify-center leading-none tabular-nums ring-2 ring-forest-900 shadow-xs z-10"
                >
                  {totalItems > 99 ? '99+' : totalItems}
                </span>
              )}
            </div>

            <button
              type="button"
              aria-label={isMobileMenuOpen ? 'Cerrar menú' : 'Abrir menú'}
              aria-expanded={isMobileMenuOpen}
              aria-controls="menu-movil"
              onClick={() => {
                setNotifOpen(false);
                setIsMobileMenuOpen((prev) => !prev);
              }}
              className="lg:hidden w-10 h-10 rounded-lg bg-white/10 text-white flex items-center justify-center hover:bg-white/15 active:scale-95 transition-[background-color,transform] cursor-pointer"
            >
              {isMobileMenuOpen ? (
                <X size={20} aria-hidden="true" />
              ) : (
                <Menu size={20} aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {/* Barra sutil de progreso de lectura */}
        <div
          aria-hidden="true"
          className="absolute bottom-0 left-0 right-0 h-[2px] bg-transparent pointer-events-none"
        >
          <div
            ref={progressRef}
            className="h-full w-full bg-yolk-500 origin-left"
            style={{ transform: 'scaleX(0)' }}
          />
        </div>

        {/* Mobile / Tablet Drawer */}
        {isMobileMenuOpen && (
          <nav
            id="menu-movil"
            aria-label="Menú móvil"
            className="lg:hidden -mx-4 sm:-mx-6 bg-forest-900 border-t border-white/10 px-4 sm:px-6 py-4 space-y-1 shadow-xl animate-tab-in"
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
                    active ? 'bg-white/10 text-yolk-500' : 'text-white/90 hover:bg-white/5'
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
            {session && isAdmin && (
              <Link
                href="/admin"
                onClick={() => setIsMobileMenuOpen(false)}
                className="block min-h-[44px] leading-6 px-3.5 py-2.5 rounded-lg text-sm font-bold text-center bg-white text-forest-900 transition-colors"
              >
                Ir al Panel Administrativo (/admin)
              </Link>
            )}
            <Link
              href="/cuenta"
              onClick={() => setIsMobileMenuOpen(false)}
              className={`block min-h-[44px] leading-6 px-3.5 py-2.5 rounded-lg text-sm font-semibold text-center transition-colors ${
                isActive('/cuenta')
                  ? 'bg-white/10 text-yolk-500'
                  : 'text-white/90 hover:bg-white/5'
              }`}
            >
              {session ? `Mi cuenta (${firstName})` : 'Iniciar sesión / Crear cuenta'}
            </Link>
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

      {(isMobileMenuOpen || notifOpen || accountMenuOpen) && (
        <div
          aria-hidden="true"
          onClick={() => {
            setIsMobileMenuOpen(false);
            setNotifOpen(false);
            setAccountMenuOpen(false);
          }}
          className="fixed inset-0 z-40 bg-black/35 backdrop-blur-[1px]"
        />
      )}
    </>
  );
}
