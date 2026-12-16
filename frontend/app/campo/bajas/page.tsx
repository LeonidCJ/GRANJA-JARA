'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import Link from 'next/link';

export default function ReportarBajas() {
  const { token } = useAuth();
  const [lotes, setLotes] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({
    loteId: '',
    cantidad: 1,
  });

  useEffect(() => {
    fetch(`${process.env.NEXT_PUBLIC_API_URL}/lotes`)
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) setLotes(data);
        setLoading(false);
      });
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;

    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/lotes/${form.loteId}/baja`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ cantidad: form.cantidad }),
      });

      if (res.ok) {
        alert('Baja registrada. El stock del lote ha sido actualizado.');
        setForm({ loteId: '', cantidad: 1 });
      }
    } catch (error) {
      alert('Error al registrar la baja.');
    }
  };

  if (loading) return <div className="p-20 text-center font-serif italic">Cargando lotes...</div>;

  return (
    <div className="min-h-screen bg-stone-50 p-6">
      <div className="max-w-md mx-auto space-y-8">
        <header className="flex items-center gap-4">
           <Link href="/campo" className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center shadow-sm text-2xl">←</Link>
           <div>
             <h1 className="text-2xl font-serif text-sage-950 font-bold">Reportar Bajas</h1>
             <p className="text-stone-400 text-xs uppercase tracking-widest font-bold">Mortalidad / Retiros</p>
           </div>
        </header>

        <div className="bg-white p-8 rounded-[2.5rem] shadow-organic border border-stone-100">
          <form onSubmit={handleSubmit} className="space-y-8">
            <div className="space-y-4">
              <label className="text-[10px] font-black text-stone-400 uppercase tracking-widest ml-1">Lote / Galpón</label>
              <select
                className="w-full bg-stone-50 border-0 border-b-2 border-stone-200 p-5 rounded-2xl focus:border-terracotta outline-none transition-all text-stone-800 font-bold text-lg"
                value={form.loteId}
                onChange={e => setForm({...form, loteId: e.target.value})}
                required
              >
                <option value="">Seleccionar lote...</option>
                {lotes.map(l => <option key={l.id} value={l.id}>{l.codigo} ({l.raza?.nombre})</option>)}
              </select>
            </div>

            <div className="space-y-4">
              <label className="text-[10px] font-black text-stone-400 uppercase tracking-widest ml-1 text-center block">Cantidad de Bajas</label>
              <div className="flex items-center justify-center gap-6">
                <button
                  type="button"
                  onClick={() => setForm({...form, cantidad: Math.max(1, form.cantidad - 1)})}
                  className="w-16 h-16 bg-stone-100 rounded-2xl text-2xl font-bold active:bg-stone-200 transition-colors"
                >-</button>
                <span className="text-5xl font-serif font-black text-terracotta italic">{form.cantidad}</span>
                <button
                  type="button"
                  onClick={() => setForm({...form, cantidad: form.cantidad + 1})}
                  className="w-16 h-16 bg-terracotta text-white rounded-2xl text-2xl font-bold active:bg-[#C15D49] transition-colors shadow-lg shadow-terracotta/20"
                >+</button>
              </div>
            </div>

            <button
              type="submit"
              className="w-full bg-sage-900 text-white font-black py-6 rounded-2xl shadow-xl transition-all transform active:scale-95 text-sm tracking-widest uppercase"
            >
              REGISTRAR BAJA
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
