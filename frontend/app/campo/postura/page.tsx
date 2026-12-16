'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import Link from 'next/link';

function QuantitySelector({ label, sublabel, value, onChange }: {
  label: string,
  sublabel: string,
  value: number,
  onChange: (val: number) => void
}) {
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-col">
        <span className="text-stone-700 font-medium">{label}</span>
        <span className="text-xs text-stone-400">{sublabel}</span>
      </div>
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => onChange(Math.max(0, value - 10))}
          className="w-12 h-12 flex items-center justify-center bg-stone-100 text-stone-500 rounded-xl font-bold active:bg-stone-200"
        >
          -10
        </button>
        <button
          type="button"
          onClick={() => onChange(Math.max(0, value - 1))}
          className="w-12 h-12 flex items-center justify-center bg-stone-100 text-stone-600 rounded-xl font-bold text-xl active:bg-stone-200"
        >
          -
        </button>
        <input
          type="number"
          min="0"
          className="w-20 text-center bg-white border-2 border-stone-100 p-3 rounded-2xl focus:border-sage-400 transition-all font-bold text-sage-800 text-lg"
          value={value}
          onChange={e => onChange(Number(e.target.value))}
        />
        <button
          type="button"
          onClick={() => onChange(value + 1)}
          className="w-12 h-12 flex items-center justify-center bg-sage-100 text-sage-600 rounded-xl font-bold text-xl active:bg-sage-200"
        >
          +
        </button>
        <button
          type="button"
          onClick={() => onChange(value + 10)}
          className="w-12 h-12 flex items-center justify-center bg-sage-100 text-sage-500 rounded-xl font-bold active:bg-sage-200"
        >
          +10
        </button>
      </div>
    </div>
  );
}

export default function RegistroPostura() {
  const { user, token, logout } = useAuth();
  const [lotes, setLotes] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({
    loteId: '',
    fechaPostura: '',
    cantidadFertil: 0,
    cantidadConsumo: 0,
    notas: '',
  });

  useEffect(() => {
    setForm(prev => ({ ...prev, fechaPostura: new Date().toISOString().split('T')[0] }));

    fetch(`${process.env.NEXT_PUBLIC_API_URL}/lotes`)
      .then(res => {
        if (!res.ok) throw new Error('Error al cargar lotes');
        return res.json();
      })
      .then(data => {
        if (Array.isArray(data)) {
          setLotes(data);
        } else {
          setLotes([]);
        }
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLotes([]);
        setLoading(false);
      });
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!token) return;

    try {
      if (form.cantidadFertil > 0) {
        await fetch(`${process.env.NEXT_PUBLIC_API_URL}/recoleccion`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify({
            loteId: Number(form.loteId),
            fechaPostura: form.fechaPostura,
            cantidadRecolectada: Number(form.cantidadFertil),
            tipoHuevo: 'FERTIL',
          }),
        });
      }

      if (form.cantidadConsumo > 0) {
        await fetch(`${process.env.NEXT_PUBLIC_API_URL}/recoleccion`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify({
            loteId: Number(form.loteId),
            fechaPostura: form.fechaPostura,
            cantidadRecolectada: Number(form.cantidadConsumo),
            tipoHuevo: 'CONSUMO',
          }),
        });
      }

      alert('Producción registrada con éxito');
      setForm({ ...form, cantidadFertil: 0, cantidadConsumo: 0, notas: '' });
    } catch (error) {
      alert('Error al registrar la producción');
    }
  };

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-stone-50 font-sans text-sage-800">
      <p className="animate-pulse font-serif text-xl italic">Cargando datos del campo...</p>
    </div>
  );

  return (
    <div className="min-h-screen bg-sage-50/30">
      {/* Barra de Sesión Superior */}
      <div className="bg-sage-900 text-white px-6 py-4 flex justify-between items-center sticky top-0 z-50 shadow-md">
        <div className="flex items-center gap-4">
           <Link href="/campo" className="text-xl opacity-70 hover:opacity-100">←</Link>
           <div className="flex flex-col">
             <span className="text-[10px] uppercase tracking-widest text-sage-400 font-bold">Operador Activo</span>
             <span className="font-serif text-sm font-bold">{user?.nombre || 'Cargando...'}</span>
           </div>
        </div>
        <button
          onClick={logout}
          className="bg-white/10 hover:bg-white/20 px-4 py-2 rounded-xl text-xs font-bold uppercase transition-all"
        >
          Cerrar Sesión
        </button>
      </div>

      <div className="py-8 px-4 pb-32">
        <div className="max-w-xl mx-auto bg-white shadow-organic rounded-[2.5rem] border border-stone-100 overflow-hidden">
          <div className="bg-sage-900/5 p-8 text-center border-b border-stone-100">
              <h1 className="text-2xl font-serif text-sage-900 mb-1">Registro de Postura</h1>
              <p className="text-stone-400 text-[10px] uppercase tracking-widest italic font-bold">Granja Jara · Control Biológico</p>
          </div>

          <form onSubmit={handleSubmit} className="p-8 space-y-8">
            {/* Info de Trazabilidad */}
            <div className="grid grid-cols-1 gap-6">
              <div className="group">
                <label className="block text-[10px] font-bold text-stone-400 uppercase tracking-widest mb-2 px-1">
                  Lote de Origen (Jaula/Corral)
                </label>
                <select
                  className="w-full bg-stone-50 border-0 border-b-2 border-stone-200 p-4 rounded-xl focus:ring-0 focus:border-sage-500 transition-colors text-stone-800 font-medium text-lg"
                  value={form.loteId}
                  onChange={e => setForm({...form, loteId: e.target.value})}
                  required
                >
                  <option value="">Seleccione el lote...</option>
                  {lotes.map((l: any) => (
                    <option key={l.id} value={l.id}>{l.codigo} — {l.raza?.nombre}</option>
                  ))}
                </select>
              </div>

              <div className="group">
                <label className="block text-[10px] font-bold text-stone-400 uppercase tracking-widest mb-2 px-1">
                  Fecha de Recolección
                </label>
                <input
                  type="date"
                  className="w-full bg-stone-50 border-0 border-b-2 border-stone-200 p-4 rounded-xl focus:ring-0 focus:border-sage-500 transition-colors text-stone-800 font-medium text-lg"
                  value={form.fechaPostura}
                  onChange={e => setForm({...form, fechaPostura: e.target.value})}
                  required
                />
              </div>
            </div>

            {/* Sección de Cantidades con Controles Táctiles */}
            <div className="bg-stone-50 p-6 rounded-[2rem] space-y-10 border border-stone-100">
              <h2 className="text-stone-800 font-serif text-lg border-b border-stone-200 pb-3 flex items-center gap-2">
                  <span>📊</span> Conteo de Producción
              </h2>

              <QuantitySelector
                  label="Huevos Fértiles"
                  sublabel="Aptos para incubadora"
                  value={form.cantidadFertil}
                  onChange={(val) => setForm({...form, cantidadFertil: val})}
              />

              <QuantitySelector
                  label="Huevos de Consumo"
                  sublabel="Para venta directa"
                  value={form.cantidadConsumo}
                  onChange={(val) => setForm({...form, cantidadConsumo: val})}
              />
            </div>

            {/* Notas del Día */}
            <div className="group">
                <label className="block text-[10px] font-bold text-stone-400 uppercase tracking-widest mb-2 px-1">
                  Observaciones del Día (Opcional)
                </label>
                <textarea
                  className="w-full bg-stone-50 border-0 border-b-2 border-stone-200 p-4 rounded-xl focus:ring-0 focus:border-sage-500 transition-colors text-stone-800 font-medium text-sm italic"
                  rows={2}
                  placeholder="Ej: Mucho calor, cambio de forraje..."
                  value={form.notas}
                  onChange={e => setForm({...form, notas: e.target.value})}
                />
            </div>

            <div className="pt-4">
              <button
                  type="submit"
                  className="w-full bg-sage-600 hover:bg-sage-700 text-white font-bold py-6 rounded-2xl shadow-xl shadow-sage-600/20 transition-all transform active:scale-95 text-xl"
              >
                  GUARDAR PRODUCCIÓN
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
