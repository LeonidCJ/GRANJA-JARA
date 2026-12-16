'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { LayoutDashboard, ShoppingBag, Box, Users, LogOut, ChevronRight } from 'lucide-react';

export default function AdminSidebar() {
  const pathname = usePathname();
  const { user, logout } = useAuth();

  const menuItems = [
    { label: 'Dashboard', href: '/admin/dashboard', icon: LayoutDashboard },
    { label: 'Pedidos', href: '/admin/pedidos', icon: ShoppingBag },
    { label: 'Inventario', href: '/admin/inventario', icon: Box },
    { label: 'Clientes', href: '/admin/clientes', icon: Users },
    { label: 'Equipo', href: '/admin/equipo', icon: Users },
  ];

  return (
    <aside className="w-72 bg-forest-900 min-h-screen text-white flex flex-col sticky top-0">
      {/* Brand */}
      <div className="p-10 border-b border-white/5">
        <Link href="/admin/dashboard" className="flex items-center gap-3 group">
          <div className="bg-yolk-500 p-2 rounded-xl">
            <span className="text-xl text-forest-900">🌿</span>
          </div>
          <div className="flex flex-col -space-y-1">
            <span className="font-serif text-xl font-bold tracking-tighter uppercase leading-none">
              Gestión Jara
            </span>
            <span className="text-[9px] uppercase tracking-[0.3em] font-bold text-sage-400">
              Admin Panel
            </span>
          </div>
        </Link>
      </div>

      {/* User Mini Profile */}
      <div className="p-8 bg-forest-800/30 flex items-center gap-4">
        <div className="w-12 h-12 bg-white/10 rounded-2xl flex items-center justify-center text-xl shadow-inner border border-white/5">
          👤
        </div>
        <div className="flex-1 overflow-hidden">
          <p className="text-sm font-bold text-sage-100 truncate">{user?.nombre}</p>
          <p className="text-[10px] text-sage-400 uppercase tracking-widest font-black">Administrador</p>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-6 space-y-2 mt-4">
        {menuItems.map((item: any) => (
          <Link
            key={item.label}
            href={item.disabled ? '#' : item.href}
            className={`flex items-center justify-between p-4 rounded-2xl transition-all group ${
              pathname === item.href
                ? 'bg-yolk-500 text-forest-900 shadow-xl scale-[1.02]'
                : item.disabled
                  ? 'opacity-40 cursor-not-allowed'
                  : 'text-sage-200 hover:bg-white/5 hover:text-white'
            }`}
          >
            <div className="flex items-center gap-4">
              <item.icon size={20} className={pathname === item.href ? 'text-forest-900' : 'text-sage-400 group-hover:text-yolk-500 transition-colors'} />
              <span className="text-sm font-bold uppercase tracking-widest">{item.label}</span>
            </div>
            {!item.disabled && pathname !== item.href && <ChevronRight size={14} className="opacity-0 group-hover:opacity-100 transition-all translate-x-[-10px] group-hover:translate-x-0" />}
          </Link>
        ))}
      </nav>

      {/* Logout Action */}
      <div className="p-6">
        <button
          onClick={logout}
          className="w-full bg-red-500/10 hover:bg-red-500 text-red-500 hover:text-white p-4 rounded-2xl transition-all flex items-center justify-center gap-3 group border border-red-500/20"
        >
          <LogOut size={18} className="group-hover:rotate-12 transition-transform" />
          <span className="text-sm font-bold uppercase tracking-widest">Cerrar Sesión</span>
        </button>
      </div>

      {/* Footer Branding */}
      <div className="p-8 text-center border-t border-white/5">
         <p className="text-[9px] text-sage-600 uppercase tracking-[0.5em] font-bold">
            Granja Jara · 2026
         </p>
      </div>
    </aside>
  );
}
