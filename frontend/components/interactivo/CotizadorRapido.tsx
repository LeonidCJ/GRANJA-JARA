'use client';

import { useState } from 'react';
import { Minus, Plus, MessageCircle, Calculator } from 'lucide-react';
import type { Producto } from '@/data/productos';
import { getWhatsAppUrl } from '@/data/site';

interface CotizadorRapidoProps {
  productos: Producto[];
}

export default function CotizadorRapido({ productos }: CotizadorRapidoProps) {
  const [selectedId, setSelectedId] = useState(productos[0]?.id ?? '');
  const [cantidad, setCantidad] = useState(12);

  const producto = productos.find((p) => p.id === selectedId) ?? productos[0];
  const isAve = producto.categoria === 'AVES';
  const presets = isAve ? [1, 5, 10] : [6, 12, 30];

  const handleSelectProduct = (item: Producto) => {
    setSelectedId(item.id);
    setCantidad(item.categoria === 'AVES' ? 1 : 12);
  };

  const totalReferencial = producto.precioReferencial * cantidad;

  const whatsappUrl = getWhatsAppUrl(
    `Hola Granja Jara, quisiera consultar disponibilidad para ${cantidad} ${producto.unidadMedida}${cantidad > 1 ? 'es' : ''} de ${producto.nombre} (ref. aprox. S/ ${totalReferencial.toFixed(2)}).`
  );

  return (
    <div className="bg-white rounded-3xl border border-stone-200/90 shadow-soft p-6 sm:p-10 max-w-3xl mx-auto text-center space-y-7">
      <div className="space-y-2">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-forest-50 border border-forest-100 text-forest-800 text-xs font-semibold">
          <Calculator size={14} />
          <span>Estimador referencial</span>
        </div>
        <h2 className="text-2xl sm:text-3xl font-serif text-forest-900">
          Calcula tu consulta
        </h2>
        <p className="text-sm text-stone-600 max-w-md mx-auto">
          Elige un producto y la cantidad aproximada para preparar tu mensaje directo.
        </p>
      </div>

      {/* Selector de producto */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        {productos.map((item) => {
          const active = item.id === producto.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleSelectProduct(item)}
              className={`px-4 py-3 rounded-xl border text-center transition-all duration-200 cursor-pointer ${
                active
                  ? 'bg-forest-900 text-white border-forest-900 shadow-sm scale-[1.01]'
                  : 'bg-cream-100 text-forest-900 border-stone-200 hover:border-forest-400'
              }`}
            >
              <span className="block text-sm font-semibold">{item.nombre}</span>
              <span
                className={`block text-xs mt-0.5 ${
                  active ? 'text-yolk-500' : 'text-stone-500'
                }`}
              >
                Ref. S/ {item.precioReferencial.toFixed(2)} / {item.unidadMedida}
              </span>
            </button>
          );
        })}
      </div>

      {/* Selector de cantidad */}
      <div className="bg-cream-100 rounded-2xl p-5 sm:p-6 border border-stone-200/70 space-y-4">
        <p className="text-xs font-semibold uppercase tracking-wider text-stone-500">
          Cantidad aproximada
        </p>

        <div className="flex items-center justify-center gap-4">
          <button
            type="button"
            aria-label="Disminuir cantidad"
            onClick={() => setCantidad((prev) => Math.max(1, prev - 1))}
            className="w-11 h-11 rounded-xl bg-white border border-stone-200 text-forest-900 flex items-center justify-center hover:border-forest-900 active:scale-95 transition-all cursor-pointer"
          >
            <Minus size={18} />
          </button>

          <div className="min-w-[96px]">
            <span
              key={cantidad}
              className="block font-serif text-3xl sm:text-4xl font-bold text-forest-900 animate-tab-in"
            >
              {cantidad}
            </span>
            <span className="text-xs text-stone-500">
              {cantidad === 1 ? producto.unidadMedida : `${producto.unidadMedida}es`}
            </span>
          </div>

          <button
            type="button"
            aria-label="Aumentar cantidad"
            onClick={() => setCantidad((prev) => Math.min(200, prev + 1))}
            className="w-11 h-11 rounded-xl bg-white border border-stone-200 text-forest-900 flex items-center justify-center hover:border-forest-900 active:scale-95 transition-all cursor-pointer"
          >
            <Plus size={18} />
          </button>
        </div>

        {/* Atajos rápidos */}
        <div className="flex justify-center gap-2 pt-1">
          {presets.map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => setCantidad(preset)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                cantidad === preset
                  ? 'bg-yolk-500 text-forest-900 shadow-xs'
                  : 'bg-white text-stone-600 border border-stone-200 hover:border-forest-400'
              }`}
            >
              {preset} {preset === 1 ? 'unid.' : 'unids.'}
            </button>
          ))}
        </div>
      </div>

      {/* Resultado en vivo y CTA */}
      <div className="space-y-4 pt-1">
        <div>
          <p className="text-xs uppercase tracking-wider text-stone-500">
            Total estimado referencial
          </p>
          <p
            key={`${producto.id}-${cantidad}`}
            className="text-3xl sm:text-4xl font-serif font-bold text-forest-900 animate-tab-in"
          >
            S/ {totalReferencial.toFixed(2)}
          </p>
        </div>

        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-sheen w-full sm:w-auto min-h-[48px] inline-flex items-center justify-center gap-2.5 bg-forest-900 hover:bg-forest-800 text-white px-8 py-3 rounded-xl font-semibold text-sm shadow-soft"
        >
          <MessageCircle size={18} />
          <span>Consultar este pedido por WhatsApp</span>
        </a>
      </div>
    </div>
  );
}
