'use client';

import { useState } from 'react';
import { Minus, Plus, MessageCircle, ClipboardList, Truck, ShoppingBag, Check } from 'lucide-react';
import { LINEAS_BRAHMA, PRODUCTOS, TODAS_LAS_RAZAS_CONSULTA } from '@/data/productos';
import { SITE_CONFIG, getWhatsAppUrl } from '@/data/site';
import { useCart } from '@/lib/cart-context';

const OPCIONES_INTERES = [
  { id: 'Huevos fértiles', label: 'Huevos fértiles', unidad: 'huevo', plural: 'huevos', defaultQty: 12, presets: [6, 12, 30], eligeRaza: true },
  { id: 'Huevos de consumo', label: 'Huevos de consumo', unidad: 'huevo', plural: 'huevos', defaultQty: 12, presets: [6, 12, 30], eligeRaza: false },
  { id: 'Pollos ornamentales', label: 'Pollos ornamentales', unidad: 'pollo', plural: 'pollos', defaultQty: 2, presets: [1, 5, 10], eligeRaza: true },
  { id: 'Servicio de incubación', label: 'Servicio de incubación', unidad: 'huevo', plural: 'huevos', defaultQty: 20, presets: [12, 24, 50], eligeRaza: false },
] as const;

export default function CotizadorRapido() {
  const { addItem, openCart } = useCart();
  const [interesId, setInteresId] = useState<(typeof OPCIONES_INTERES)[number]['id']>('Huevos fértiles');
  const [raza, setRaza] = useState<string>('Brahma');
  const [lineaBrahma, setLineaBrahma] = useState<string>('Armiñado negro');
  const [cantidad, setCantidad] = useState<number>(12);
  const [envioId, setEnvioId] = useState<string>(SITE_CONFIG.envios[0].id);
  const [justAdded, setJustAdded] = useState(false);

  const opcion = OPCIONES_INTERES.find((o) => o.id === interesId) ?? OPCIONES_INTERES[0];
  const envio = SITE_CONFIG.envios.find((e) => e.id === envioId) ?? SITE_CONFIG.envios[0];

  const handleSelectInteres = (item: (typeof OPCIONES_INTERES)[number]) => {
    setInteresId(item.id);
    setCantidad(item.defaultQty);
  };

  const detalleRaza = opcion.eligeRaza
    ? raza === 'Brahma'
      ? `Brahma (${lineaBrahma})`
      : raza
    : null;

  const unidadTexto = cantidad === 1 ? opcion.unidad : opcion.plural;

  const mensajeWhatsApp = [
    `Hola Granja Jara, quisiera consultar precio y disponibilidad para:`,
    `${opcion.label}${detalleRaza ? ` de raza ${detalleRaza}` : ''} (${cantidad} ${unidadTexto}).`,
    `Entrega preferida: ${envio.modalidad} (${envio.zona}).`,
  ].join(' ');

  const whatsappUrl = getWhatsAppUrl(mensajeWhatsApp);

  const handleAddConfiguredToCart = () => {
    const productLookupId =
      opcion.id === 'Huevos fértiles'
        ? 'huevos-fertiles'
        : opcion.id === 'Huevos de consumo'
        ? 'huevos-consumo'
        : opcion.id === 'Servicio de incubación'
        ? 'servicio-incubacion'
        : raza === 'Brahma'
        ? 'pollos-brahma'
        : raza === 'Colombiano Gigante'
        ? 'pollo-colombiano-gigante'
        : raza === 'Orpington'
        ? 'pollo-orpington'
        : raza === 'Plymouth Rock'
        ? 'pollo-plymouth-rock'
        : raza === 'Cochinchino'
        ? 'pollo-cochinchino'
        : 'pollo-silkie';

    const matched = PRODUCTOS.find((p) => p.id === productLookupId);
    addItem({
      productId: matched?.id ?? productLookupId,
      name:
        opcion.id === 'Pollos ornamentales'
          ? matched?.nombre ?? `Pollos ${raza}`
          : opcion.label,
      variantLabel:
        opcion.id === 'Pollos ornamentales'
          ? raza === 'Brahma'
            ? `Línea ${lineaBrahma}`
            : ''
          : detalleRaza
          ? `Raza ${detalleRaza}`
          : '',
      unitLabel: opcion.unidad,
      unitPrice: matched?.precioReferencial ?? null,
      quantity: cantidad,
      image: matched?.imagen ?? null,
    });
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1800);
    openCart();
  };

  return (
    <div className="bg-white rounded-3xl border border-stone-200/90 shadow-soft overflow-hidden grid grid-cols-1 lg:grid-cols-12">
      {/* Columna izquierda: selección de producto y raza */}
      <div className="lg:col-span-7 p-6 sm:p-8 lg:p-10 space-y-6 text-center flex flex-col justify-center">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-forest-50 border border-forest-100 text-forest-800 text-xs font-semibold">
            <ClipboardList size={14} />
            <span>Armador rápido</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-serif font-bold text-forest-900">
            Arma tu <span className="font-medium italic text-forest-700">pedido</span>
          </h2>
          <p className="text-sm text-stone-600 max-w-md mx-auto">
            Elige qué necesitas y agrégalo directo al carrito o envíanos tu consulta por WhatsApp.
          </p>
        </div>

        {/* 1. Qué buscas */}
        <div className="space-y-2.5">
          <p className="text-xs font-semibold uppercase tracking-wider text-stone-500">
            1. ¿Qué necesitas?
          </p>
          <div className="grid grid-cols-2 gap-2.5">
            {OPCIONES_INTERES.map((item) => {
              const active = item.id === opcion.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => handleSelectInteres(item)}
                  className={`min-h-[44px] px-3 py-3 rounded-xl border text-center text-xs sm:text-sm font-semibold transition-[background-color,color,border-color,box-shadow] duration-200 cursor-pointer ${
                    active
                      ? 'bg-forest-900 text-white border-forest-900 shadow-xs'
                      : 'bg-cream-100 text-forest-900 border-stone-200 hover:border-forest-400'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* 2. Raza (grilla 3x2 equilibrada, sin botones huérfanos) */}
        {opcion.eligeRaza && (
          <div className="space-y-3 animate-tab-in">
            <p className="text-xs font-semibold uppercase tracking-wider text-stone-500">
              2. Elige la raza
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {TODAS_LAS_RAZAS_CONSULTA.map((r) => {
                const active = raza === r;
                return (
                  <button
                    key={r}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setRaza(r)}
                    className={`min-h-[42px] px-3 py-2.5 rounded-xl text-xs sm:text-sm font-medium border text-center transition-colors cursor-pointer ${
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
              <div className="pt-1.5 space-y-2 animate-tab-in">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-yolk-700">
                  Línea de Brahma
                </p>
                <div className="flex flex-wrap justify-center gap-1.5">
                  {LINEAS_BRAHMA.map((linea) => (
                    <button
                      key={linea}
                      type="button"
                      aria-pressed={lineaBrahma === linea}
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
      </div>

      {/* Columna derecha: cantidad, envío y resumen en verde bosque */}
      <div className="lg:col-span-5 bg-forest-900 text-white p-6 sm:p-8 lg:p-10 flex flex-col justify-between gap-6 text-center">
        {/* Cantidad */}
        <div className="space-y-3">
          <p className="text-xs font-semibold uppercase tracking-wider text-yolk-500">
            {opcion.eligeRaza ? '3.' : '2.'} Cantidad aproximada
          </p>

          <div className="flex items-center justify-center gap-4">
            <button
              type="button"
              aria-label="Disminuir cantidad"
              onClick={() => setCantidad((prev) => Math.max(1, prev - 1))}
              className="w-11 h-11 rounded-xl bg-white/10 border border-white/20 text-white flex items-center justify-center hover:bg-white/20 active:scale-95 transition-all cursor-pointer"
            >
              <Minus size={18} />
            </button>

            <div className="min-w-[88px]">
              <span
                key={cantidad}
                className="block font-serif text-4xl font-bold text-white animate-tab-in tabular-nums"
              >
                {cantidad}
              </span>
              <span className="text-xs text-sage-200">{unidadTexto}</span>
            </div>

            <button
              type="button"
              aria-label="Aumentar cantidad"
              onClick={() => setCantidad((prev) => Math.min(300, prev + 1))}
              className="w-11 h-11 rounded-xl bg-white/10 border border-white/20 text-white flex items-center justify-center hover:bg-white/20 active:scale-95 transition-all cursor-pointer"
            >
              <Plus size={18} />
            </button>
          </div>

          <div className="flex justify-center gap-2">
            {opcion.presets.map((preset) => (
              <button
                key={preset}
                type="button"
                aria-pressed={cantidad === preset}
                onClick={() => setCantidad(preset)}
                className={`px-3 py-1 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                  cantidad === preset
                    ? 'bg-yolk-500 text-forest-900'
                    : 'bg-white/10 text-sage-100 border border-white/15 hover:bg-white/20'
                }`}
              >
                {preset} {preset === 1 ? opcion.unidad : opcion.plural}
              </button>
            ))}
          </div>
        </div>

        {/* Entrega */}
        <div className="space-y-2.5 pt-4 border-t border-white/10">
          <p className="text-xs font-semibold uppercase tracking-wider text-yolk-500 inline-flex items-center gap-1.5">
            <Truck size={14} />
            <span>{opcion.eligeRaza ? '4.' : '3.'} Entrega</span>
          </p>
          <div className="space-y-2">
            {SITE_CONFIG.envios.map((item) => {
              const active = item.id === envio.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setEnvioId(item.id)}
                  className={`w-full px-4 py-2.5 rounded-xl border text-center text-xs sm:text-sm font-medium transition-colors cursor-pointer ${
                    active
                      ? 'bg-yolk-500 text-forest-900 border-yolk-500 font-semibold'
                      : 'bg-white/8 text-sage-100 border-white/15 hover:bg-white/15'
                  }`}
                >
                  {item.modalidad} · <span className="opacity-85">{item.zona}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Resumen + CTA */}
        <div className="space-y-4 pt-4 border-t border-white/10">
          <p aria-live="polite" className="text-xs sm:text-sm text-sage-100/90 leading-relaxed">
            <strong className="text-white">{cantidad} {unidadTexto}</strong> de{' '}
            <strong className="text-white">{opcion.label}</strong>
            {detalleRaza ? ` · ${detalleRaza}` : ''}
          </p>

          <div className="space-y-2.5">
            <button
              type="button"
              onClick={handleAddConfiguredToCart}
              className="btn-sheen w-full min-h-[48px] inline-flex items-center justify-center gap-2 bg-yolk-500 hover:bg-yolk-600 text-forest-900 px-6 py-3 rounded-xl font-bold text-sm shadow-vibrant cursor-pointer"
            >
              {justAdded ? <Check size={18} /> : <ShoppingBag size={18} />}
              <span>{justAdded ? 'Agregado al carrito' : 'Agregar al carrito'}</span>
            </button>

            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full min-h-[42px] inline-flex items-center justify-center gap-2 bg-white/10 hover:bg-white/18 border border-white/20 text-white px-5 py-2.5 rounded-xl font-semibold text-xs transition-colors"
            >
              <MessageCircle size={15} className="text-yolk-500" />
              <span>O consultar por WhatsApp</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
