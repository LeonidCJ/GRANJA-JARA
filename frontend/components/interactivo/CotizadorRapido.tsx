'use client';

import { useState } from 'react';
import { Minus, Plus, MessageCircle, ClipboardList, Truck } from 'lucide-react';
import { LINEAS_BRAHMA, TODAS_LAS_RAZAS_CONSULTA } from '@/data/productos';
import { SITE_CONFIG, getWhatsAppUrl } from '@/data/site';

const OPCIONES_INTERES = [
  { id: 'Huevos fértiles', label: 'Huevos fértiles', unidad: 'huevo', plural: 'huevos', defaultQty: 12, presets: [6, 12, 30], eligeRaza: true },
  { id: 'Huevos de consumo', label: 'Huevos de consumo', unidad: 'huevo', plural: 'huevos', defaultQty: 12, presets: [6, 12, 30], eligeRaza: false },
  { id: 'Pollos de raza', label: 'Pollos de raza', unidad: 'pollo', plural: 'pollos', defaultQty: 2, presets: [1, 5, 10], eligeRaza: true },
  { id: 'Servicio de incubación', label: 'Servicio de incubación', unidad: 'huevo', plural: 'huevos', defaultQty: 20, presets: [12, 24, 50], eligeRaza: false },
] as const;

export default function CotizadorRapido() {
  const [interesId, setInteresId] = useState<(typeof OPCIONES_INTERES)[number]['id']>('Huevos fértiles');
  const [raza, setRaza] = useState<string>('Brahma');
  const [lineaBrahma, setLineaBrahma] = useState<string>('Armiñado negro');
  const [cantidad, setCantidad] = useState<number>(12);
  const [envioId, setEnvioId] = useState<string>(SITE_CONFIG.envios[0].id);

  const opcion = OPCIONES_INTERES.find((o) => o.id === interesId) ?? OPCIONES_INTERES[0];
  const envio = SITE_CONFIG.envios.find((e) => e.id === envioId) ?? SITE_CONFIG.envios[0];

  const handleSelectInteres = (item: (typeof OPCIONES_INTERES)[number]) => {
    setInteresId(item.id);
    setCantidad(item.defaultQty);
  };

  const detalleRaza =
    opcion.eligeRaza
      ? raza === 'Brahma'
        ? ` de raza Brahma (línea ${lineaBrahma})`
        : ` de raza ${raza}`
      : '';

  const unidadTexto = cantidad === 1 ? opcion.unidad : opcion.plural;

  const mensajeWhatsApp = [
    `Hola Granja Jara, quisiera consultar precio y disponibilidad para:`,
    `${opcion.label}${detalleRaza} (${cantidad} ${unidadTexto}).`,
    `Entrega preferida: ${envio.modalidad} (${envio.zona}).`,
  ].join(' ');

  const whatsappUrl = getWhatsAppUrl(mensajeWhatsApp);

  return (
    <div className="bg-white rounded-3xl border border-stone-200/90 shadow-soft p-6 sm:p-10 max-w-3xl mx-auto text-center space-y-7">
      <div className="space-y-2">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-forest-50 border border-forest-100 text-forest-800 text-xs font-semibold">
          <ClipboardList size={14} />
          <span>Consulta rápida</span>
        </div>
        <h2 className="text-2xl sm:text-3xl font-serif text-forest-900">
          Arma tu consulta
        </h2>
        <p className="text-sm text-stone-600 max-w-md mx-auto">
          Elige qué buscas, la raza, cantidad y modalidad de entrega para abrir WhatsApp con tu mensaje listo.
        </p>
      </div>

      {/* 1. Qué buscas */}
      <div className="space-y-2.5">
        <p className="text-xs font-semibold uppercase tracking-wider text-stone-500">
          1. ¿Qué necesitas?
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {OPCIONES_INTERES.map((item) => {
            const active = item.id === opcion.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelectInteres(item)}
                className={`px-4 py-3 rounded-xl border text-center text-sm font-semibold transition-all duration-200 cursor-pointer ${
                  active
                    ? 'bg-forest-900 text-white border-forest-900 shadow-sm'
                    : 'bg-cream-100 text-forest-900 border-stone-200 hover:border-forest-400'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* 2. Raza (solo cuando aplica) */}
      {opcion.eligeRaza && (
        <div className="space-y-3 animate-tab-in">
          <p className="text-xs font-semibold uppercase tracking-wider text-stone-500">
            2. Elige la raza
          </p>
          <div className="flex flex-wrap justify-center gap-2">
            {TODAS_LAS_RAZAS_CONSULTA.map((r) => {
              const active = raza === r;
              return (
                <button
                  key={r}
                  type="button"
                  onClick={() => setRaza(r)}
                  className={`px-3.5 py-2 rounded-lg text-xs sm:text-sm font-medium border transition-colors cursor-pointer ${
                    active
                      ? 'bg-yolk-500 text-forest-900 border-yolk-500 font-semibold'
                      : 'bg-white text-stone-700 border-stone-200 hover:border-forest-400'
                  }`}
                >
                  {r}
                </button>
              );
            })}
          </div>

          {raza === 'Brahma' && (
            <div className="pt-2 space-y-2 animate-tab-in">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-yolk-600">
                Línea de Brahma
              </p>
              <div className="flex flex-wrap justify-center gap-1.5">
                {LINEAS_BRAHMA.map((linea) => (
                  <button
                    key={linea}
                    type="button"
                    onClick={() => setLineaBrahma(linea)}
                    className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-colors cursor-pointer ${
                      lineaBrahma === linea
                        ? 'bg-forest-900 text-white border-forest-900'
                        : 'bg-cream-100 text-stone-700 border-stone-200 hover:border-forest-400'
                    }`}
                  >
                    {linea}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* 3. Cantidad */}
      <div className="bg-cream-100 rounded-2xl p-5 border border-stone-200/70 space-y-3.5">
        <p className="text-xs font-semibold uppercase tracking-wider text-stone-500">
          {opcion.eligeRaza ? '3.' : '2.'} Cantidad aproximada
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
            <span className="text-xs text-stone-500">{unidadTexto}</span>
          </div>

          <button
            type="button"
            aria-label="Aumentar cantidad"
            onClick={() => setCantidad((prev) => Math.min(300, prev + 1))}
            className="w-11 h-11 rounded-xl bg-white border border-stone-200 text-forest-900 flex items-center justify-center hover:border-forest-900 active:scale-95 transition-all cursor-pointer"
          >
            <Plus size={18} />
          </button>
        </div>

        <div className="flex justify-center gap-2">
          {opcion.presets.map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => setCantidad(preset)}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                cantidad === preset
                  ? 'bg-yolk-500 text-forest-900'
                  : 'bg-white text-stone-600 border border-stone-200 hover:border-forest-400'
              }`}
            >
              {preset} {preset === 1 ? opcion.unidad : opcion.plural}
            </button>
          ))}
        </div>
      </div>

      {/* 4. Entrega / Envío */}
      <div className="space-y-2.5">
        <p className="text-xs font-semibold uppercase tracking-wider text-stone-500 inline-flex items-center gap-1.5">
          <Truck size={14} />
          <span>{opcion.eligeRaza ? '4.' : '3.'} Modalidad de entrega</span>
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          {SITE_CONFIG.envios.map((item) => {
            const active = item.id === envio.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setEnvioId(item.id)}
                className={`p-3 rounded-xl border text-center transition-colors cursor-pointer ${
                  active
                    ? 'bg-forest-900 text-white border-forest-900'
                    : 'bg-cream-100 text-forest-900 border-stone-200 hover:border-forest-400'
                }`}
              >
                <span className={`block text-[11px] font-semibold uppercase tracking-wider ${active ? 'text-yolk-500' : 'text-stone-500'}`}>
                  {item.zona}
                </span>
                <span className="block text-xs sm:text-sm font-medium mt-0.5">
                  {item.modalidad}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Botón final */}
      <div className="pt-1">
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-sheen w-full sm:w-auto min-h-[48px] inline-flex items-center justify-center gap-2.5 bg-forest-900 hover:bg-forest-800 text-white px-8 py-3 rounded-xl font-semibold text-sm shadow-soft"
        >
          <MessageCircle size={18} />
          <span>Consultar por WhatsApp</span>
        </a>
      </div>
    </div>
  );
}
