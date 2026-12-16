'use client';

import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '@/context/AuthContext';
import AdminSidebar from '@/components/admin/AdminSidebar';
import { UserCog, Shield, Tractor, User, RefreshCw, Search } from 'lucide-react';

interface Usuario {
  id: number;
  email: string;
  nombre: string;
  role: 'CLIENTE' | 'OPERARIO' | 'ADMINISTRADOR';
  createdAt: string;
}

export default function EquipoPage() {
  const { token } = useAuth();
  const [usuarios, setUsuarios] = useState<Usuario[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [updating, setUpdating] = useState<number | null>(null);

  const fetchUsuarios = useCallback(async () => {
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/usuarios`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      setUsuarios(data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    if (token) fetchUsuarios();
  }, [token, fetchUsuarios]);

  const changeRole = async (userId: number, newRole: string) => {
    setUpdating(userId);
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/usuarios/${userId}/role`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ role: newRole }),
      });
      if (res.ok) {
        setUsuarios(prev => prev.map(u => u.id === userId ? { ...u, role: newRole as any } : u));
      }
    } catch {
      alert('Error al cambiar rol');
    } finally {
      setUpdating(null);
    }
  };

  const filtered = usuarios.filter(u =>
    u.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
    u.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) return <div className="min-h-screen bg-stone-100 flex items-center justify-center font-serif italic">Cargando equipo...</div>;

  return (
    <div className="min-h-screen bg-stone-100 flex">
      <AdminSidebar />
      <main className="flex-1 p-8 sm:p-12 overflow-y-auto">
        <div className="max-w-6xl mx-auto space-y-10">
          <header className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 bg-white p-10 rounded-[3rem] shadow-sm border border-stone-200">
            <div className="space-y-1">
              <span className="text-sage-400 font-bold uppercase tracking-[0.3em] text-[10px]">Gestión de Personal</span>
              <h1 className="text-4xl font-serif text-forest-900 italic tracking-tighter">Equipo Granja Jara</h1>
              <p className="text-stone-400 font-light text-sm italic">Defina roles y accesos para el equipo</p>
            </div>
            <div className="relative w-full md:w-80">
               <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-300" size={18} />
               <input
                  type="text"
                  placeholder="Buscar usuario..."
                  className="w-full bg-stone-50 border-2 border-stone-100 pl-12 p-3 rounded-2xl focus:border-yolk-500 outline-none transition-all text-sm font-medium"
                  value={searchTerm}
                  onChange={e => setSearchTerm(e.target.value)}
               />
            </div>
          </header>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map(u => (
              <div key={u.id} className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-stone-200 flex flex-col gap-6 relative overflow-hidden group hover:border-forest-900 transition-all">
                <div className={`absolute top-0 right-0 p-6 opacity-5 transition-opacity group-hover:opacity-10`}>
                   <UserCog size={80} />
                </div>

                <div className="flex items-center gap-4">
                   <div className="w-14 h-14 bg-cream-100 rounded-2xl flex items-center justify-center text-2xl">
                     {u.role === 'ADMINISTRADOR' ? '👑' : u.role === 'OPERARIO' ? '🚜' : '👤'}
                   </div>
                   <div className="flex-1 overflow-hidden">
                      <h3 className="font-serif text-forest-900 font-bold text-lg truncate">{u.nombre}</h3>
                      <p className="text-xs text-stone-400 truncate">{u.email}</p>
                   </div>
                </div>

                <div className="space-y-4">
                   <p className="text-[9px] font-black text-stone-300 uppercase tracking-widest ml-1">Cambiar Rol</p>
                   <div className="grid grid-cols-3 gap-2">
                      {[
                        { id: 'CLIENTE', icon: User, color: 'hover:bg-stone-100 text-stone-500' },
                        { id: 'OPERARIO', icon: Tractor, color: 'hover:bg-blue-50 text-blue-600' },
                        { id: 'ADMINISTRADOR', icon: Shield, color: 'hover:bg-yolk-50 text-yolk-600' }
                      ].map(role => (
                        <button
                          key={role.id}
                          disabled={updating === u.id}
                          onClick={() => changeRole(u.id, role.id)}
                          className={`p-3 rounded-xl border transition-all flex flex-col items-center gap-1 ${
                            u.role === role.id
                              ? 'bg-forest-900 border-forest-900 text-white shadow-md'
                              : `bg-stone-50 border-stone-100 ${role.color}`
                          }`}
                        >
                          <role.icon size={16} />
                          <span className="text-[8px] font-black uppercase tracking-tighter">{role.id.slice(0, 5)}</span>
                        </button>
                      ))}
                   </div>
                </div>

                <div className="pt-4 border-t border-stone-50 flex justify-between items-center text-[10px] text-stone-300 font-bold uppercase tracking-widest">
                   <span>Registrado:</span>
                   <span>{new Date(u.createdAt).toLocaleDateString()}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
