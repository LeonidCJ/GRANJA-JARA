'use client';

import { useState, useId } from 'react';
import { Send, MessageCircle } from 'lucide-react';
import CopyButton from '@/components/contacto/CopyButton';
import { SITE_CONFIG, getWhatsAppUrl } from '@/data/site';
import type { Producto } from '@/data/productos';

interface ContactoFormProps {
  productos: Producto[];
}

export default function ContactoForm({ productos }: ContactoFormProps) {
  const baseId = useId();
  const [form, setForm] = useState({
    nombre: '',
    producto: 'Consulta general',
    entrega: `${SITE_CONFIG.envios[0].modalidad} (${SITE_CONFIG.envios[0].zona})`,
    cantidad: '',
    mensaje: '',
  });

  const previewTexto = [
    `Hola Granja Jara, soy ${form.nombre.trim() || '...'}.`,
    `Motivo: ${form.producto}.`,
    `Entrega: ${form.entrega}.`,
    form.cantidad.trim() ? `Cantidad aproximada: ${form.cantidad.trim()}.` : '',
    form.mensaje.trim() ? `Consulta: ${form.mensaje.trim()}` : '',
  ]
    .filter(Boolean)
    .join(' ');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const url = getWhatsAppUrl(previewTexto);
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const inputClass =
    'w-full min-h-[44px] bg-cream-100 border border-stone-200 px-3.5 py-2.5 rounded-xl focus:border-forest-900 focus:bg-white focus-visible:ring-2 focus-visible:ring-yolk-500/60 outline-none transition-[border-color,background-color,box-shadow] text-stone-800 text-sm sm:text-base';

  return (
    <div className="bg-white p-6 sm:p-8 lg:p-10 rounded-3xl border border-stone-200/90 shadow-soft h-full flex flex-col">
      <div className="space-y-1.5 mb-6 text-center">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-forest-50 border border-forest-100 text-forest-800 text-xs font-semibold uppercase tracking-widest">
          <MessageCircle size={12} className="text-[#189e4b]" aria-hidden="true" />
          <span>Mensaje rápido</span>
        </span>
        <h2 className="text-2xl sm:text-3xl font-serif font-bold text-forest-900">
          Prepara tu consulta
        </h2>
        <p className="text-stone-600 text-sm">
          Completa los datos y se abrirá WhatsApp con tu mensaje listo.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4 flex-1 flex flex-col">
        <div className="space-y-1.5">
          <label htmlFor={`${baseId}-nombre`} className="block text-xs font-semibold text-forest-900">
            Tu nombre <span className="text-yolk-700" aria-hidden="true">*</span>
          </label>
          <input
            id={`${baseId}-nombre`}
            name="nombre"
            type="text"
            autoComplete="name"
            required
            placeholder="Ej: María Pérez"
            value={form.nombre}
            onChange={(e) => setForm({ ...form, nombre: e.target.value })}
            className={inputClass}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label htmlFor={`${baseId}-producto`} className="block text-xs font-semibold text-forest-900">
              Producto o servicio
            </label>
            <select
              id={`${baseId}-producto`}
              name="producto"
              value={form.producto}
              onChange={(e) => setForm({ ...form, producto: e.target.value })}
              className={inputClass}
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
            <label htmlFor={`${baseId}-entrega`} className="block text-xs font-semibold text-forest-900">
              Entrega / envío
            </label>
            <select
              id={`${baseId}-entrega`}
              name="entrega"
              value={form.entrega}
              onChange={(e) => setForm({ ...form, entrega: e.target.value })}
              className={inputClass}
            >
              {SITE_CONFIG.envios.map((e) => {
                const label = `${e.modalidad} (${e.zona})`;
                return (
                  <option key={e.id} value={label}>
                    {label}
                  </option>
                );
              })}
            </select>
          </div>
        </div>

        <div className="space-y-1.5">
          <label htmlFor={`${baseId}-cantidad`} className="block text-xs font-semibold text-forest-900">
            Raza o cantidad (opcional)
          </label>
          <input
            id={`${baseId}-cantidad`}
            name="cantidad"
            type="text"
            placeholder="Ej: Brahma buff, 12 huevos"
            value={form.cantidad}
            onChange={(e) => setForm({ ...form, cantidad: e.target.value })}
            className={inputClass}
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor={`${baseId}-mensaje`} className="block text-xs font-semibold text-forest-900">
            Mensaje adicional
          </label>
          <textarea
            id={`${baseId}-mensaje`}
            name="mensaje"
            rows={3}
            placeholder="Cuéntanos qué necesitas..."
            value={form.mensaje}
            onChange={(e) => setForm({ ...form, mensaje: e.target.value })}
            className={inputClass}
          />
        </div>

        {/* Vista previa tipo burbuja de WhatsApp con botón copiar */}
        <div
          aria-live="polite"
          className="rounded-2xl bg-[#EEF7F0] border border-[#25D366]/25 p-4 text-left space-y-2 mt-auto"
        >
          <div className="flex items-center justify-between gap-2">
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#147a3a]">
              Vista previa de tu mensaje
            </p>
            <CopyButton value={previewTexto} label="Copiar" />
          </div>
          <p className="text-xs sm:text-sm text-stone-700 leading-relaxed break-words">
            {previewTexto}
          </p>
        </div>

        <button
          type="submit"
          className="btn-sheen group w-full min-h-[48px] bg-forest-900 hover:bg-forest-800 text-white font-semibold py-3 px-5 rounded-xl text-sm sm:text-base flex items-center justify-center gap-2 cursor-pointer shadow-soft"
        >
          <Send size={15} aria-hidden="true" className="text-yolk-500 transition-transform duration-200 group-hover:translate-x-0.5" />
          <span>Enviar consulta por WhatsApp</span>
        </button>
      </form>
    </div>
  );
}
