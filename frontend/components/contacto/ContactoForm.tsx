'use client';

import { useState } from 'react';
import { Send } from 'lucide-react';
import { getWhatsAppUrl } from '@/data/site';
import type { Producto } from '@/data/productos';

interface ContactoFormProps {
  productos: Producto[];
}

export default function ContactoForm({ productos }: ContactoFormProps) {
  const [form, setForm] = useState({
    nombre: '',
    producto: 'Consulta general',
    cantidad: '',
    mensaje: '',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const partes = [
      `Hola Granja Jara, soy ${form.nombre}.`,
      `Motivo: ${form.producto}.`,
      form.cantidad ? `Cantidad aproximada: ${form.cantidad}.` : '',
      form.mensaje ? `Consulta: ${form.mensaje}` : '',
    ].filter(Boolean);

    const url = getWhatsAppUrl(partes.join(' '));
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="bg-white p-10 sm:p-12 rounded-[2.5rem] shadow-soft border border-stone-100">
      <div className="space-y-2 mb-8">
        <span className="text-yolk-600 text-[10px] font-black uppercase tracking-[0.3em]">
          Consulta Rápida
        </span>
        <h2 className="text-3xl font-serif text-forest-900 italic">
          Prepare su mensaje
        </h2>
        <p className="text-stone-500 text-sm font-light">
          Complete estos datos y le abriremos WhatsApp con su consulta lista para enviar.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="space-y-2">
          <label className="text-[11px] font-bold text-forest-900 uppercase tracking-widest ml-1">
            Su Nombre
          </label>
          <input
            type="text"
            required
            placeholder="Ej: María Pérez"
            value={form.nombre}
            onChange={(e) => setForm({ ...form, nombre: e.target.value })}
            className="w-full bg-cream-100 border-2 border-stone-100 p-4 rounded-2xl focus:border-yolk-500 outline-none transition-colors text-stone-800"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label className="text-[11px] font-bold text-forest-900 uppercase tracking-widest ml-1">
              Producto de Interés
            </label>
            <select
              value={form.producto}
              onChange={(e) => setForm({ ...form, producto: e.target.value })}
              className="w-full bg-cream-100 border-2 border-stone-100 p-4 rounded-2xl focus:border-yolk-500 outline-none transition-colors text-stone-800"
            >
              <option value="Consulta general">Consulta general</option>
              {productos.map((p) => (
                <option key={p.id} value={p.nombre}>
                  {p.nombre}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <label className="text-[11px] font-bold text-forest-900 uppercase tracking-widest ml-1">
              Cantidad Aprox. (Opcional)
            </label>
            <input
              type="text"
              placeholder="Ej: 1 docena, 20 unidades..."
              value={form.cantidad}
              onChange={(e) => setForm({ ...form, cantidad: e.target.value })}
              className="w-full bg-cream-100 border-2 border-stone-100 p-4 rounded-2xl focus:border-yolk-500 outline-none transition-colors text-stone-800"
            />
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-[11px] font-bold text-forest-900 uppercase tracking-widest ml-1">
            Mensaje o Ciudad de Entrega
          </label>
          <textarea
            rows={4}
            placeholder="Cuéntenos qué necesita o en qué zona se encuentra..."
            value={form.mensaje}
            onChange={(e) => setForm({ ...form, mensaje: e.target.value })}
            className="w-full bg-cream-100 border-2 border-stone-100 p-4 rounded-2xl focus:border-yolk-500 outline-none transition-colors text-stone-800"
          />
        </div>

        <button
          type="submit"
          className="w-full bg-yolk-500 hover:bg-forest-900 text-forest-900 hover:text-white font-black py-5 rounded-2xl shadow-vibrant transition-all transform active:scale-95 text-xs tracking-[0.25em] uppercase flex items-center justify-center gap-3"
        >
          <Send size={16} />
          <span>Enviar Consulta por WhatsApp</span>
        </button>
      </form>
    </div>
  );
}
