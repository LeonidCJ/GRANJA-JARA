'use client';

import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '@/context/AuthContext';
import AdminSidebar from '@/components/admin/AdminSidebar';
import { Search, MessageSquare, Phone, Mail, MapPin, ShoppingBag, FileDown } from 'lucide-react';

interface Cliente {
  id: number;
  nombres: string;
  apellidos: string;
  email: string;
  telefono: string;
  direccion: string | null;
  ciudad: string | null;
  _count: {
    pedidos: number;
  };
}

export default function ClientesPage() {
  const { token } = useAuth();
  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [isExporting, setIsExporting] = useState(false);

  const fetchClientes = useCallback(async () => {
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/clientes`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      setClientes(data);
    } catch (error) {
      console.error('Error fetching clientes:', error);
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    if (token) fetchClientes();
  }, [token, fetchClientes]);

  const handleExport = async () => {
    setIsExporting(true);
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/clientes/export`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'Directorio_Clientes_Jara.xlsx';
      document.body.appendChild(a);
      a.click();
      a.remove();
    } catch {
      alert('Error al exportar clientes');
    } finally {
      setIsExporting(false);
    }
  };

  const filteredClientes = clientes.filter(c =>
    `${c.nombres} ${c.apellidos}`.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) return (
    <div className="min-h-screen bg-stone-100 flex items-center justify-center font-serif italic text-forest-900">
      Consultando directorio...
    </div>
  );

  return (
    <div className="min-h-screen bg-stone-100 flex">
      <AdminSidebar />

      <main className="flex-1 p-8 sm:p-12 overflow-y-auto">
        <div className="max-w-6xl mx-auto space-y-10">
          <header className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 bg-white p-10 rounded-[3rem] shadow-sm border border-stone-200">
            <div className="space-y-1">
              <span className="text-sage-400 font-bold uppercase tracking-[0.3em] text-[10px]">Relaciones con Clientes</span>
              <h1 className="text-4xl font-serif text-forest-900 italic tracking-tighter">Directorio de Clientes</h1>
              <p className="text-stone-400 font-light text-sm italic">Base de datos de compradores y prospectos</p>
            </div>

            <div className="flex items-center gap-4 w-full md:w-auto">
               <div className="relative flex-1 md:w-80">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-300" size={18} />
                  <input
                    type="text"
                    placeholder="Buscar por nombre o email..."
                    className="w-full bg-stone-50 border-2 border-stone-100 pl-12 p-3 rounded-2xl focus:border-yolk-500 outline-none transition-all text-sm font-medium"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
               </div>
               <button
                  onClick={handleExport}
                  disabled={isExporting}
                  className="bg-forest-900 text-white px-6 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest flex items-center gap-2 hover:bg-forest-800 transition-all shadow-lg disabled:opacity-50"
               >
                  <FileDown size={18} />
                  {isExporting ? 'EXPORTANDO...' : 'EXCEL'}
               </button>
            </div>
          </header>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {filteredClientes.map((c) => (
              <div key={c.id} className="bg-white rounded-[2.5rem] p-8 shadow-sm border border-stone-200 group hover:border-forest-900 transition-all duration-500 flex flex-col justify-between">
                <div className="space-y-6">
                  <div className="flex justify-between items-start">
                    <div className="flex items-center gap-4">
                       <div className="w-16 h-16 bg-cream-100 rounded-2xl flex items-center justify-center text-2xl border border-stone-100">
                         👤
                       </div>
                       <div>
                          <h3 className="text-xl font-serif text-forest-900 font-bold">{c.nombres} {c.apellidos}</h3>
                          <span className="bg-sage-50 text-sage-600 px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest border border-sage-100">
                             Cliente Registrado
                          </span>
                       </div>
                    </div>
                    <div className="bg-forest-900 text-white h-12 w-12 rounded-2xl flex flex-col items-center justify-center shadow-lg">
                       <span className="text-[10px] font-black leading-none">{c._count.pedidos}</span>
                       <ShoppingBag size={12} className="mt-1" />
                    </div>
                  </div>

                  <div className="space-y-3">
                     <div className="flex items-center gap-3 text-stone-500 text-sm">
                        <Mail size={16} className="text-sage-300" />
                        <span>{c.email}</span>
                     </div>
                     <div className="flex items-center gap-3 text-stone-500 text-sm">
                        <Phone size={16} className="text-sage-300" />
                        <span>{c.telefono}</span>
                     </div>
                     <div className="flex items-center gap-3 text-stone-500 text-sm italic">
                        <MapPin size={16} className="text-sage-300" />
                        <span>{c.direccion || 'Sin dirección registrada'} · {c.ciudad || 'Ciudad no especificada'}</span>
                     </div>
                  </div>
                </div>

                <div className="flex gap-4 mt-8 pt-6 border-t border-stone-50">
                   <a
                    href={`https://wa.me/51${c.telefono}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 bg-green-50 text-green-600 py-3 rounded-xl font-black text-[10px] tracking-widest uppercase flex items-center justify-center gap-2 hover:bg-green-600 hover:text-white transition-all"
                   >
                     <MessageSquare size={16} /> WhatsApp
                   </a>
                   <a
                    href={`tel:${c.telefono}`}
                    className="px-6 bg-stone-50 text-stone-500 py-3 rounded-xl hover:bg-stone-100 transition-all border border-stone-200"
                   >
                     <Phone size={18} />
                   </a>
                </div>
              </div>
            ))}
          </div>

          {filteredClientes.length === 0 && (
            <div className="text-center py-32 bg-white rounded-[3rem] border-2 border-dashed border-stone-200 opacity-50">
               <p className="font-serif italic text-xl">No se encontraron clientes que coincidan</p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
