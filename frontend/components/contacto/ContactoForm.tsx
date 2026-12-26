'use client';

import { useState, useId } from 'react';
import { Send } from 'lucide-react';
import CopyButton from '@/components/contacto/CopyButton';
import { getWhatsAppUrl } from '@/data/site';
import { validateFullName } from '@/lib/form-validation';
import type { Producto } from '@/data/productos';

interface ContactoFormProps {
  productos: Producto[];
}

const OPCIONES_ENTREGA = [
  { id: 'establecimiento', label: 'Retiro en Jumbilla', detalle: 'Retiro en el establecimiento (Jumbilla, Amazonas)' },
  { id: 'etsa', label: 'Envío por ETSA (Amazonas)', detalle: 'Envío por ETSA (Amazonas)' },
  { id: 'framel', label: 'Envío por Framel (Lima)', detalle: 'Envío por empresa Framel (Lima)' },
] as const;

export default function ContactoForm({ productos }: ContactoFormProps) {
  const baseId = useId();
  const [form, setForm] = useState({
    nombre: '',
    producto: 'Consulta general',
    entrega: OPCIONES_ENTREGA[0].detalle as string,
    cantidad: '',
    mensaje: '',
  });
  const [nameTouched, setNameTouched] = useState(false);

  const nameError = validateFullName(form.nombre);
  const canSend = !nameError;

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
    setNameTouched(true);
    if (nameError) return;
    const url = getWhatsAppUrl(previewTexto);
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const inputClass =
    'w-full min-h-[44px] bg-cream-100 border border-stone-200 px-3.5 py-2.5 rounded-xl focus:border-forest-900 focus:bg-white focus-visible:ring-2 focus-visible:ring-yolk-500/60 outline-none transition-[border-color,background-color,box-shadow] text-stone-800 text-sm';

  return (
    <div className="bg-white p-6 sm:p-8 lg:p-10 rounded-3xl border border-stone-200/90 shadow-soft h-full flex flex-col">
      <div className="space-y-1.5 mb-6 text-left">
        <h2 className="text-2xl sm:text-3xl font-serif font-bold text-forest-900">
          Prepara tu consulta
        </h2>
        <p className="text-stone-600 text-sm">
          Completa los datos y se abrirá WhatsApp con tu mensaje redactado.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4 flex-1 flex flex-col">
        <div className="space-y-1.5">
          <label htmlFor={`${baseId}-nombre`} className="block text-xs font-bold text-forest-900">
            Tu nombre <span className="text-yolk-700" aria-hidden="true">*</span>
          </label>
          <input
            id={`${baseId}-nombre`}
            name="nombre"
            type="text"
            autoComplete="name"
            enterKeyHint="next"
            required
            aria-invalid={Boolean(nameTouched && nameError)}
            aria-describedby={`${baseId}-nombre-hint`}
            placeholder="Ej: María Pérez"
            value={form.nombre}
            onBlur={() => setNameTouched(true)}
            onChange={(e) => setForm({ ...form, nombre: e.target.value })}
            className={`${inputClass} ${
              nameTouched && nameError ? 'border-red-400 bg-red-50/40' : ''
            }`}
          />
          <p
            id={`${baseId}-nombre-hint`}
            className={`text-[11px] ${
              nameTouched && nameError ? 'text-red-700 font-semibold' : 'text-stone-500'
            }`}
          >
            {nameTouched && nameError
              ? nameError
              : 'Obligatorio para armar tu saludo personalizado en WhatsApp.'}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label htmlFor={`${baseId}-producto`} className="block text-xs font-bold text-forest-900">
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
            <label htmlFor={`${baseId}-entrega`} className="block text-xs font-bold text-forest-900">
              Entrega o envío
            </label>
            <select
              id={`${baseId}-entrega`}
              name="entrega"
              value={form.entrega}
              onChange={(e) => setForm({ ...form, entrega: e.target.value })}
              className={inputClass}
            >
              {OPCIONES_ENTREGA.map((e) => (
                <option key={e.id} value={e.detalle}>
                  {e.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="space-y-1.5">
          <label htmlFor={`${baseId}-cantidad`} className="block text-xs font-bold text-forest-900">
            Raza o cantidad (opcional)
          </label>
          <input
            id={`${baseId}-cantidad`}
            name="cantidad"
            type="text"
            enterKeyHint="next"
            placeholder="Ej: Brahma buff, 12 huevos"
            value={form.cantidad}
            onChange={(e) => setForm({ ...form, cantidad: e.target.value })}
            className={inputClass}
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor={`${baseId}-mensaje`} className="block text-xs font-bold text-forest-900">
            Mensaje adicional
          </label>
          <textarea
            id={`${baseId}-mensaje`}
            name="mensaje"
            rows={3}
            enterKeyHint="done"
            placeholder="Cuéntanos qué necesitas..."
            value={form.mensaje}
            onChange={(e) => setForm({ ...form, mensaje: e.target.value })}
            className={inputClass}
          />
        </div>

        {/* Vista previa limpia */}
        <div
          aria-live="polite"
          className="rounded-2xl bg-forest-50 border border-forest-100 p-4 text-left space-y-2 mt-auto"
        >
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-bold text-forest-800">Vista previa del mensaje</p>
            <CopyButton value={previewTexto} label="Copiar" />
          </div>
          <p className="text-xs sm:text-sm text-stone-700 leading-relaxed break-words text-justify">
            {previewTexto}
          </p>
        </div>

        {!canSend && (
          <p className="text-[11px] font-semibold text-amber-800 bg-amber-50 border border-amber-200/80 rounded-xl px-3 py-2">
            Para continuar, escribe tu nombre arriba.
          </p>
        )}

        <button
          type="submit"
          disabled={!canSend}
          className="btn-sheen w-full min-h-[48px] bg-forest-900 hover:bg-forest-800 disabled:opacity-55 disabled:cursor-not-allowed text-white font-semibold py-3 px-5 rounded-xl text-sm sm:text-base flex items-center justify-center gap-2 cursor-pointer shadow-soft"
        >
          <Send size={15} aria-hidden="true" className="text-yolk-500" />
          <span>Enviar consulta por WhatsApp</span>
        </button>
      </form>
    </div>
  );
}
