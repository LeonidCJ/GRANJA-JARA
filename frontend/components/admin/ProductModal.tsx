'use client';

import { useState, useEffect } from 'react';
import { X, Plus, Save } from 'lucide-react';

interface ProductModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: any) => Promise<void>;
  token: string | null;
}

export default function ProductModal({ isOpen, onClose, onSave, token }: ProductModalProps) {
  const [metaData, setMetaData] = useState<any>(null);
  const [form, setForm] = useState({
    nombre: '',
    descripcion: '',
    precio: '',
    stockTotal: '',
    unidadMedida: 'UNIDAD',
    categoriaId: '',
    razaId: '',
    edad: '',
    detallesTecnicos: '',
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isOpen && token) {
      fetch(`${process.env.NEXT_PUBLIC_API_URL}/productos/meta-data`, {
        headers: { 'Authorization': `Bearer ${token}` }
      })
      .then(res => res.json())
      .then(data => setMetaData(data))
      .catch(err => console.error(err));
    }
  }, [isOpen, token]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await onSave(form);
      setForm({
        nombre: '', descripcion: '', precio: '', stockTotal: '',
        unidadMedida: 'UNIDAD', categoriaId: '', razaId: '',
        edad: '', detallesTecnicos: ''
      });
      onClose();
    } catch (error) {
      alert('Error al guardar producto');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 sm:p-6">
      <div className="absolute inset-0 bg-forest-950/40 backdrop-blur-sm" onClick={onClose}></div>

      <div className="relative w-full max-w-2xl bg-white rounded-[3rem] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300">
        <header className="bg-forest-900 p-8 text-white flex justify-between items-center">
           <div>
             <h2 className="text-2xl font-serif italic">Nuevo Producto</h2>
             <p className="text-sage-400 text-[10px] uppercase tracking-widest font-bold">Registrar en Catálogo</p>
           </div>
           <button onClick={onClose} className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center hover:bg-white/20 transition-all">
             <X size={20} />
           </button>
        </header>

        <form onSubmit={handleSubmit} className="p-10 space-y-8 max-h-[70vh] overflow-y-auto custom-scrollbar">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
             <div className="space-y-2">
                <label className="text-[10px] font-black text-stone-400 uppercase tracking-widest ml-1">Nombre Comercial</label>
                <input
                  required
                  className="w-full bg-stone-50 border-2 border-stone-100 p-4 rounded-2xl focus:border-yolk-500 outline-none transition-all text-sm font-bold"
                  placeholder="Ej: Pollito Brahma Gigante"
                  value={form.nombre}
                  onChange={e => setForm({...form, nombre: e.target.value})}
                />
             </div>
             <div className="space-y-2">
                <label className="text-[10px] font-black text-stone-400 uppercase tracking-widest ml-1">Precio (S/)</label>
                <input
                  type="number" step="0.01" required
                  className="w-full bg-stone-50 border-2 border-stone-100 p-4 rounded-2xl focus:border-yolk-500 outline-none transition-all text-sm font-bold"
                  placeholder="0.00"
                  value={form.precio}
                  onChange={e => setForm({...form, precio: e.target.value})}
                />
             </div>

             <div className="space-y-2">
                <label className="text-[10px] font-black text-stone-400 uppercase tracking-widest ml-1">Categoría</label>
                <select
                  required
                  className="w-full bg-stone-50 border-2 border-stone-100 p-4 rounded-2xl focus:border-yolk-500 outline-none transition-all text-sm font-bold"
                  value={form.categoriaId}
                  onChange={e => setForm({...form, categoriaId: e.target.value})}
                >
                  <option value="">Seleccionar...</option>
                  {metaData?.categorias.map((c: any) => <option key={c.id} value={c.id}>{c.nombre}</option>)}
                </select>
             </div>

             <div className="space-y-2">
                <label className="text-[10px] font-black text-stone-400 uppercase tracking-widest ml-1">Raza (Opcional)</label>
                <select
                  className="w-full bg-stone-50 border-2 border-stone-100 p-4 rounded-2xl focus:border-yolk-500 outline-none transition-all text-sm font-bold"
                  value={form.razaId}
                  onChange={e => setForm({...form, razaId: e.target.value})}
                >
                  <option value="">Ninguna / General</option>
                  {metaData?.razas.map((r: any) => <option key={r.id} value={r.id}>{r.nombre}</option>)}
                </select>
             </div>

             <div className="space-y-2">
                <label className="text-[10px] font-black text-stone-400 uppercase tracking-widest ml-1">Stock Inicial</label>
                <input
                  type="number" required
                  className="w-full bg-stone-50 border-2 border-stone-100 p-4 rounded-2xl focus:border-yolk-500 outline-none transition-all text-sm font-bold"
                  placeholder="0"
                  value={form.stockTotal}
                  onChange={e => setForm({...form, stockTotal: e.target.value})}
                />
             </div>

             <div className="space-y-2">
                <label className="text-[10px] font-black text-stone-400 uppercase tracking-widest ml-1">Unidad</label>
                <select
                  className="w-full bg-stone-50 border-2 border-stone-100 p-4 rounded-2xl focus:border-yolk-500 outline-none transition-all text-sm font-bold"
                  value={form.unidadMedida}
                  onChange={e => setForm({...form, unidadMedida: e.target.value})}
                >
                  <option value="UNIDAD">UNIDAD</option>
                  <option value="DOCENA">DOCENA</option>
                  <option value="KG">KILOGRAMO</option>
                </select>
             </div>

             <div className="md:col-span-2 space-y-2">
                <label className="text-[10px] font-black text-stone-400 uppercase tracking-widest ml-1">Descripción Corta</label>
                <textarea
                  className="w-full bg-stone-50 border-2 border-stone-100 p-4 rounded-2xl focus:border-yolk-500 outline-none transition-all text-sm font-medium italic"
                  rows={2}
                  placeholder="Resumen para el cliente..."
                  value={form.descripcion}
                  onChange={e => setForm({...form, descripcion: e.target.value})}
                />
             </div>

             <div className="space-y-2">
                <label className="text-[10px] font-black text-stone-400 uppercase tracking-widest ml-1">Edad (Ej: 4 semanas)</label>
                <input
                  className="w-full bg-stone-50 border-2 border-stone-100 p-4 rounded-2xl focus:border-yolk-500 outline-none transition-all text-sm font-bold"
                  value={form.edad}
                  onChange={e => setForm({...form, edad: e.target.value})}
                />
             </div>

             <div className="space-y-2">
                <label className="text-[10px] font-black text-stone-400 uppercase tracking-widest ml-1">Ficha Técnica (Salud)</label>
                <input
                  className="w-full bg-stone-50 border-2 border-stone-100 p-4 rounded-2xl focus:border-yolk-500 outline-none transition-all text-sm font-bold"
                  placeholder="Vacunación, eclosión..."
                  value={form.detallesTecnicos}
                  onChange={e => setForm({...form, detallesTecnicos: e.target.value})}
                />
             </div>
          </div>

          <div className="pt-4">
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-yolk-500 text-forest-900 font-black py-5 rounded-2xl shadow-vibrant hover:bg-forest-900 hover:text-white transition-all transform active:scale-95 flex items-center justify-center gap-3 uppercase tracking-widest text-xs"
            >
              {loading ? 'Guardando...' : (
                <>
                  <Save size={18} /> Registrar Producto
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
