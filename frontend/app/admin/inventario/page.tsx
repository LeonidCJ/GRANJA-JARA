'use client';

import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '@/context/AuthContext';
import AdminSidebar from '@/components/admin/AdminSidebar';
import ProductModal from '@/components/admin/ProductModal';
import { Save, RefreshCw, Eye, EyeOff, Package, Plus, Search } from 'lucide-react';

interface Product {
  id: number;
  nombre: string;
  precio: string;
  stockTotal: number;
  activo: boolean;
  categoria?: { nombre: string };
  raza?: { nombre: string };
  unidadMedida: string;
}

export default function InventarioPage() {
  const { token } = useAuth();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState<number | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsMenuOpen] = useState(false);

  const fetchProducts = useCallback(async () => {
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/productos/all`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      setProducts(data);
    } catch (error) {
      console.error('Error fetching products:', error);
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    if (token) fetchProducts();
  }, [token, fetchProducts]);

  const handleUpdate = async (id: number, field: string, value: any) => {
    setSaving(id);
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/productos/${id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ [field]: value }),
      });
      if (res.ok) {
        setProducts(prev => prev.map(p => p.id === id ? { ...p, [field]: value } : p));
      }
    } catch (error) {
      alert('Error al actualizar producto');
    } finally {
      setSaving(null);
    }
  };

  const handleCreate = async (data: any) => {
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/productos`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(data),
    });
    if (res.ok) {
      fetchProducts();
    } else {
      throw new Error('Falló la creación');
    }
  };

  const filteredProducts = products.filter(p =>
    p.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.categoria?.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.raza?.nombre?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) return (
    <div className="min-h-screen bg-stone-100 flex items-center justify-center font-serif italic text-forest-900">
      Consultando almacén...
    </div>
  );

  return (
    <div className="min-h-screen bg-stone-100 flex">
      <AdminSidebar />

      <main className="flex-1 p-8 sm:p-12 overflow-y-auto">
        <div className="max-w-6xl mx-auto space-y-10">
          <header className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 bg-white p-10 rounded-[3rem] shadow-sm border border-stone-200">
            <div className="space-y-1">
              <span className="text-sage-400 font-bold uppercase tracking-[0.3em] text-[10px]">Almacén & Precios</span>
              <h1 className="text-4xl font-serif text-forest-900 italic tracking-tighter">Control de Inventario</h1>
              <p className="text-stone-400 font-light text-sm italic">Gestione el stock y precios de venta al público</p>
            </div>
            <div className="flex items-center gap-4 w-full md:w-auto">
               <div className="relative flex-1 md:w-64">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-300" size={18} />
                  <input
                    type="text"
                    placeholder="Buscar producto..."
                    className="w-full bg-stone-50 border-2 border-stone-100 pl-12 p-3 rounded-2xl focus:border-yolk-500 outline-none transition-all text-sm font-medium"
                    value={searchTerm}
                    onChange={e => setSearchTerm(e.target.value)}
                  />
               </div>
               <button
                  onClick={() => setIsMenuOpen(true)}
                  className="bg-yolk-500 text-forest-900 px-6 py-3 rounded-2xl text-xs font-black tracking-widest flex items-center gap-2 hover:bg-forest-900 hover:text-white transition-all shadow-vibrant"
               >
                  <Plus size={18} /> NUEVO
               </button>
               <button
                  onClick={fetchProducts}
                  className="bg-stone-50 text-stone-500 p-3 rounded-2xl hover:bg-stone-100 transition-all border border-stone-200"
               >
                  <RefreshCw size={20} className={saving !== null ? 'animate-spin' : ''} />
               </button>
            </div>
          </header>

          <div className="bg-white rounded-[3rem] shadow-sm border border-stone-200 overflow-hidden">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-stone-50/50 border-b border-stone-100 text-[10px] font-black uppercase tracking-[0.2em] text-stone-400">
                  <th className="px-8 py-6">Producto</th>
                  <th className="px-8 py-6">Categoría / Raza</th>
                  <th className="px-8 py-6">Precio (S/)</th>
                  <th className="px-8 py-6">Stock Real</th>
                  <th className="px-8 py-6 text-center">Estado</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-50">
                {filteredProducts.map((p) => (
                  <tr key={p.id} className="group hover:bg-sage-50/20 transition-colors">
                    <td className="px-8 py-6">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 bg-cream-100 rounded-xl flex items-center justify-center text-xl">
                          {p.categoria?.nombre.includes('Ave') ? '🐥' : '🥚'}
                        </div>
                        <span className="font-bold text-forest-900 text-base">{p.nombre}</span>
                      </div>
                    </td>
                    <td className="px-8 py-6">
                      <div className="flex flex-col">
                         <span className="text-xs font-bold text-stone-500 uppercase">{p.categoria?.nombre}</span>
                         <span className="text-[10px] text-stone-400 italic">{p.raza?.nombre || 'General'}</span>
                      </div>
                    </td>
                    <td className="px-8 py-6">
                      <div className="relative max-w-[120px]">
                         <span className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400 text-xs font-bold">S/</span>
                         <input
                            type="number"
                            step="0.10"
                            className="w-full bg-stone-50 border-0 border-b-2 border-transparent focus:border-yolk-500 pl-8 p-2 rounded-lg text-sm font-black text-forest-900 outline-none transition-all"
                            value={p.precio}
                            onChange={(e) => setProducts(prev => prev.map(item => item.id === p.id ? { ...item, precio: e.target.value } : item))}
                            onBlur={(e) => handleUpdate(p.id, 'precio', e.target.value)}
                         />
                      </div>
                    </td>
                    <td className="px-8 py-6">
                       <div className="flex items-center gap-3">
                          <input
                            type="number"
                            className="w-20 bg-stone-50 border-0 border-b-2 border-transparent focus:border-sage-500 p-2 rounded-lg text-sm font-black text-forest-900 outline-none transition-all"
                            value={p.stockTotal}
                            onChange={(e) => setProducts(prev => prev.map(item => item.id === p.id ? { ...item, stockTotal: parseInt(e.target.value) || 0 } : item))}
                            onBlur={(e) => handleUpdate(p.id, 'stockTotal', parseInt(e.target.value))}
                          />
                          <span className="text-[10px] text-stone-300 font-bold uppercase">{p.unidadMedida}s</span>
                       </div>
                    </td>
                    <td className="px-8 py-6 text-center">
                       <button
                        onClick={() => handleUpdate(p.id, 'activo', !p.activo)}
                        className={`p-3 rounded-2xl transition-all ${
                          p.activo
                            ? 'bg-green-50 text-green-600 hover:bg-green-100'
                            : 'bg-stone-100 text-stone-400 hover:bg-stone-200'
                        }`}
                        title={p.activo ? 'Visible en tienda' : 'Oculto en tienda'}
                       >
                         {p.activo ? <Eye size={18} /> : <EyeOff size={18} />}
                       </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </main>

      <ProductModal
        isOpen={isModalOpen}
        onClose={() => setIsMenuOpen(false)}
        onSave={handleCreate}
        token={token}
      />
    </div>
  );
}
