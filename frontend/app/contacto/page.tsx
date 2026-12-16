'use client';

import { useState } from 'react';
import { MessageCircle, Mail, Clock, MapPin, Send } from 'lucide-react';
import { SITE_CONFIG, getWhatsAppUrl } from '@/data/site';
import { PRODUCTOS } from '@/data/productos';

export default function ContactoPage() {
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

  const whatsappDirecto = getWhatsAppUrl(
    'Hola Granja Jara, quisiera recibir información sobre precios y entregas.'
  );

  return (
    <div className="bg-cream-100 min-h-screen">
      {/* 1. Hero Section */}
      <section className="relative pt-44 pb-28 px-6 sm:px-12 bg-forest-900 overflow-hidden">
        <div className="max-w-4xl mx-auto text-center relative z-10 space-y-6">
          <span className="text-yolk-500 text-xs font-bold uppercase tracking-[0.5em]">
            Atención Directa
          </span>
          <h1 className="text-5xl sm:text-8xl font-serif text-white leading-tight italic">
            Contáctenos
          </h1>
          <div className="w-24 h-1.5 bg-yolk-500 mx-auto rounded-full shadow-lg"></div>
          <p className="text-xl text-forest-100 font-light leading-relaxed max-w-2xl mx-auto">
            Escríbanos para consultar disponibilidad semanal de huevos frescos, huevos fértiles o reservas de aves Brahma.
          </p>
        </div>
      </section>

      {/* 2. Contenido */}
      <main className="max-w-7xl mx-auto py-24 px-6 sm:px-12 grid grid-cols-1 lg:grid-cols-5 gap-12">
        {/* Información Directa */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-forest-900 text-white p-10 rounded-[2.5rem] shadow-soft space-y-8">
            <div className="space-y-2">
              <span className="text-yolk-500 text-[10px] font-black uppercase tracking-[0.3em]">
                Canal Principal
              </span>
              <h2 className="text-3xl font-serif italic">Hablemos por WhatsApp</h2>
              <p className="text-sage-200 text-sm font-light leading-relaxed">
                Coordinamos pedidos, entregas locales y envíos especiales de forma personalizada.
              </p>
            </div>

            <a
              href={whatsappDirecto}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full bg-[#25D366] hover:bg-[#20bd5a] text-white py-4 px-6 rounded-2xl font-black uppercase tracking-widest text-xs flex items-center justify-center gap-3 transition-all shadow-lg"
            >
              <MessageCircle size={20} />
              <span>{SITE_CONFIG.telefonoMostrar}</span>
            </a>

            <div className="space-y-5 pt-4 border-t border-white/10 text-sm text-sage-100">
              <div className="flex items-start gap-4">
                <Clock size={18} className="text-yolk-500 shrink-0 mt-1" />
                <div>
                  <p className="text-[10px] uppercase tracking-widest text-sage-400 font-bold">
                    Horario de Atención
                  </p>
                  <p>{SITE_CONFIG.horario}</p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <MapPin size={18} className="text-yolk-500 shrink-0 mt-1" />
                <div>
                  <p className="text-[10px] uppercase tracking-widest text-sage-400 font-bold">
                    Ubicación y Envíos
                  </p>
                  <p>{SITE_CONFIG.ubicacion}</p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <Mail size={18} className="text-yolk-500 shrink-0 mt-1" />
                <div>
                  <p className="text-[10px] uppercase tracking-widest text-sage-400 font-bold">
                    Correo
                  </p>
                  <p>{SITE_CONFIG.email}</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Formulario de Consulta Rápida (abre WhatsApp con mensaje estructurado) */}
        <div className="lg:col-span-3">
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
                    {PRODUCTOS.map((p) => (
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
        </div>
      </main>
    </div>
  );
}
