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
    <div className="bg-white p-6 sm:p-8 lg:p-10 rounded-farm shadow-soft border border-stone-200/80">
      <div className="space-y-1.5 mb-6 sm:mb-8">
        <span className="text-yolk-600 text-xs font-bold uppercase tracking-widest">
          Consulta Rápida
        </span>
        <h2 className="text-2xl sm:text-3xl font-serif text-forest-900">
          Prepare su mensaje
        </h2>
        <p className="text-stone-600 text-sm sm:text-base">
          Complete estos datos y le abriremos WhatsApp con su consulta lista para enviar.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-forest-900 uppercase tracking-wider">
            Su Nombre
          </label>
          <input
            type="text"
            required
            placeholder="Ej: María Pérez"
            value={form.nombre}
            onChange={(e) => setForm({ ...form, nombre: e.target.value })}
            className="w-full min-h-[48px] bg-cream-100 border border-stone-200 px-4 py-3 rounded-xl focus:border-yolk-500 focus:ring-2 focus:ring-yolk-500/20 outline-none transition-all text-stone-800 text-base"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-forest-900 uppercase tracking-wider">
              Producto de Interés
            </label>
            <select
              value={form.producto}
              onChange={(e) => setForm({ ...form, producto: e.target.value })}
              className="w-full min-h-[48px] bg-cream-100 border border-stone-200 px-4 py-3 rounded-xl focus:border-yolk-500 focus:ring-2 focus:ring-yolk-500/20 outline-none transition-all text-stone-800 text-base"
            >
              <option value="Consulta general">Consulta general</option>
              {productos.map((p) => (
                <option key={p.id} value={p.nombre}>
                  {p.nombre}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-forest-900 uppercase tracking-wider">
              Cantidad Aprox. (Opcional)
            </label>
            <input
              type="text"
              placeholder="Ej: 1 docena, 20 unidades..."
              value={form.cantidad}
              onChange={(e) => setForm({ ...form, cantidad: e.target.value })}
              className="w-full min-h-[48px] bg-cream-100 border border-stone-200 px-4 py-3 rounded-xl focus:border-yolk-500 focus:ring-2 focus:ring-yolk-500/20 outline-none transition-all text-stone-800 text-base"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-forest-900 uppercase tracking-wider">
            Mensaje o Ciudad de Entrega
          </label>
          <textarea
            rows={4}
            placeholder="Cuéntenos qué necesita o en qué zona se encuentra..."
            value={form.mensaje}
            onChange={(e) => setForm({ ...form, mensaje: e.target.value })}
            className="w-full bg-cream-100 border border-stone-200 px-4 py-3 rounded-xl focus:border-yolk-500 focus:ring-2 focus:ring-yolk-500/20 outline-none transition-all text-stone-800 text-base"
          />
        </div>

        <button
          type="submit"
          className="w-full min-h-[50px] bg-yolk-500 hover:bg-forest-900 text-forest-900 hover:text-white font-bold py-3.5 px-6 rounded-xl shadow-vibrant transition-all active:scale-98 text-sm tracking-wide flex items-center justify-center gap-2.5"
        >
          <Send size={16} />
          <span>Enviar Consulta por WhatsApp</span>
        </button>
      </form>
    </div>
  );
}
