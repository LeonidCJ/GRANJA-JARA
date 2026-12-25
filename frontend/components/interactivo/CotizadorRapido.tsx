'use client';

import { useState } from 'react';
import {
  Minus,
  Plus,
  MessageCircle,
  ShoppingBag,
  Check,
  Egg,
  Feather,
  Thermometer,
  Store,
  Truck,
} from 'lucide-react';
import {
  BRAHMA_VARIEDADES,
  PRODUCTOS,
  TODAS_LAS_RAZAS_CONSULTA,
} from '@/data/productos';
import { SITE_CONFIG, getWhatsAppUrl } from '@/data/site';
import { useCart } from '@/lib/cart-context';

const OPCIONES_INTERES = [
  {
    id: 'Huevos fértiles',
    label: 'Huevos fértiles',
    sub: 'Para incubación',
    unidad: 'huevo',
    plural: 'huevos',
    defaultQty: 12,
    presets: [6, 12, 30],
    eligeRaza: true,
    icon: Egg,
  },
  {
    id: 'Huevos de consumo',
    label: 'Huevos de consumo',
    sub: 'Venta directa',
    unidad: 'huevo',
    plural: 'huevos',
    defaultQty: 12,
    presets: [6, 12, 30],
    eligeRaza: false,
    icon: Egg,
  },
  {
    id: 'Pollos ornamentales',
    label: 'Pollos ornamentales',
    sub: '6 razas disponibles',
    unidad: 'pollo',
    plural: 'pollos',
    defaultQty: 2,
    presets: [1, 5, 10],
    eligeRaza: true,
    icon: Feather,
  },
  {
    id: 'Servicio de incubación',
    label: 'Servicio de incubación',
    sub: 'Brinsea Ova-Easy',
    unidad: 'huevo',
    plural: 'huevos',
    defaultQty: 20,
    presets: [12, 24, 50],
    eligeRaza: false,
    icon: Thermometer,
  },
] as const;

export default function CotizadorRapido() {
  const { addItem, openCart } = useCart();
  const [interesId, setInteresId] =
    useState<(typeof OPCIONES_INTERES)[number]['id']>('Huevos fértiles');
  const [raza, setRaza] = useState<string>('Brahma');
  const [lineaBrahma, setLineaBrahma] = useState<string>('Armiñado negro');
  const [cantidad, setCantidad] = useState<number>(12);
  const [envioId, setEnvioId] = useState<string>(SITE_CONFIG.envios[0].id);
  const [justAdded, setJustAdded] = useState(false);

  const opcion =
    OPCIONES_INTERES.find((o) => o.id === interesId) ?? OPCIONES_INTERES[0];
  const envio =
    SITE_CONFIG.envios.find((e) => e.id === envioId) ?? SITE_CONFIG.envios[0];
  const brahmaActual =
    BRAHMA_VARIEDADES.find((v) => v.nombre === lineaBrahma) ??
    BRAHMA_VARIEDADES[0];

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
        ? 'pollos-colombiano-gigante'
        : raza === 'Orpington'
        ? 'pollos-orpington'
        : raza === 'Plymouth Rock'
        ? 'pollos-plymouth-rock'
        : raza === 'Cochinchino'
        ? 'pollos-cochinchino'
        : 'pollos-silkie';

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
      {/* Columna izquierda: configuración interactiva con alineación uniforme */}
      <div className="lg:col-span-7 p-6 sm:p-8 lg:p-10 space-y-7 flex flex-col justify-between">
        <div className="space-y-7">
          <div className="space-y-1.5 text-left">
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-serif font-bold text-forest-900 leading-tight">
              Arma tu pedido
            </h2>
            <p className="text-sm sm:text-base text-stone-600 max-w-lg leading-relaxed">
              Configura el producto, la raza y la cantidad para agregarlo al carrito o consultarlo por WhatsApp.
            </p>
          </div>

          {/* Producto o servicio */}
          <div className="space-y-2.5">
            <p className="text-xs font-bold uppercase tracking-wider text-forest-900">
              Producto o servicio
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {OPCIONES_INTERES.map((item) => {
                const Icon = item.icon;
                const active = item.id === opcion.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => handleSelectInteres(item)}
                    className={`group min-h-[58px] px-4 py-3 rounded-2xl border text-left flex items-center gap-3 transition-[transform,background-color,color,border-color,box-shadow] duration-180 ease-out active:scale-[0.98] cursor-pointer ${
                      active
                        ? 'bg-forest-900 text-white border-forest-900 shadow-soft'
                        : 'bg-cream-100/80 text-forest-900 border-stone-200 hover:border-forest-400 hover:bg-white'
                    }`}
                  >
                    <span
                      className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 transition-colors duration-180 ${
                        active
                          ? 'bg-yolk-500 text-forest-900'
                          : 'bg-white text-forest-900 border border-stone-200 group-hover:border-forest-300'
                      }`}
                    >
                      <Icon size={17} strokeWidth={2} aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <span className="block text-sm font-bold leading-tight truncate">
                        {item.label}
                      </span>
                      <span
                        className={`block text-[11px] leading-tight mt-0.5 truncate ${
                          active ? 'text-sage-200' : 'text-stone-500'
                        }`}
                      >
                        {item.sub}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Raza y línea Brahma con muestras de color reales */}
          {opcion.eligeRaza && (
            <div key={opcion.id} className="animate-panel-reveal space-y-5">
              <div className="space-y-2.5">
                <p className="text-xs font-bold uppercase tracking-wider text-forest-900">
                  Raza ornamental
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
                        className={`min-h-[42px] px-2.5 sm:px-3.5 py-2 rounded-xl text-xs sm:text-sm font-medium border text-left flex items-center justify-between gap-1.5 transition-[transform,background-color,color,border-color] duration-160 ease-out active:scale-[0.98] cursor-pointer ${
                          active
                            ? 'bg-yolk-500 text-forest-900 border-yolk-500 font-bold shadow-xs'
                            : 'bg-white text-stone-700 border-stone-200 hover:border-forest-400'
                        }`}
                      >
                        <span className="leading-tight">{r}</span>
                        {active && <Check size={14} strokeWidth={2.8} className="shrink-0" aria-hidden="true" />}
                      </button>
                    );
                  })}
                </div>
              </div>

              {raza === 'Brahma' && (
                <div className="animate-panel-reveal space-y-3 rounded-2xl bg-cream-100/90 border border-stone-200/80 p-4">
                  <p className="text-xs font-bold uppercase tracking-wider text-forest-900">
                    Línea de color Brahma
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {BRAHMA_VARIEDADES.map((variedad) => {
                      const active = lineaBrahma === variedad.nombre;
                      return (
                        <button
                          key={variedad.id}
                          type="button"
                          aria-pressed={active}
                          onClick={() => setLineaBrahma(variedad.nombre)}
                          className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-[transform,background-color,color,border-color] duration-160 active:scale-[0.97] cursor-pointer ${
                            active
                              ? 'bg-forest-900 text-white border-forest-900'
                              : 'bg-white text-stone-700 border-stone-200 hover:border-forest-400'
                          }`}
                        >
                          <span
                            aria-hidden="true"
                            className="w-3.5 h-3.5 rounded-full shrink-0 border"
                            style={{
                              background: variedad.swatchBg,
                              borderColor: active ? 'rgba(255,255,255,0.65)' : variedad.swatchBorder,
                            }}
                          />
                          <span>{variedad.nombre}</span>
                        </button>
                      );
                    })}
                  </div>
                  <p
                    key={brahmaActual.id}
                    className="animate-panel-reveal text-xs text-stone-600 leading-relaxed"
                  >
                    <strong className="text-forest-900">Plumaje {brahmaActual.nombre}:</strong>{' '}
                    {brahmaActual.plumaje}
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Columna derecha: cantidad con pulso numérico, entrega y ficha de resumen */}
      <div className="lg:col-span-5 bg-forest-900 text-white p-6 sm:p-8 lg:p-10 flex flex-col justify-between gap-6">
        {/* Cantidad */}
        <div className="space-y-3">
          <p className="text-xs font-bold uppercase tracking-wider text-yolk-500">
            Cantidad aproximada
          </p>

          <div className="flex items-center justify-between bg-white/8 border border-white/15 rounded-2xl p-2">
            <button
              type="button"
              aria-label="Disminuir cantidad"
              onClick={() => setCantidad((prev) => Math.max(1, prev - 1))}
              className="w-11 h-11 rounded-xl bg-white/10 text-white flex items-center justify-center hover:bg-white/20 active:scale-95 transition-[transform,background-color] duration-150 cursor-pointer"
            >
              <Minus size={18} />
            </button>

            <div className="text-center px-3">
              <span
                key={`${opcion.id}-${cantidad}`}
                className="animate-count-bump block font-serif text-3xl sm:text-4xl font-bold text-white tabular-nums leading-none"
              >
                {cantidad}
              </span>
              <span className="text-xs text-sage-200">{unidadTexto}</span>
            </div>

            <button
              type="button"
              aria-label="Aumentar cantidad"
              onClick={() => setCantidad((prev) => Math.min(300, prev + 1))}
              className="w-11 h-11 rounded-xl bg-white/10 text-white flex items-center justify-center hover:bg-white/20 active:scale-95 transition-[transform,background-color] duration-150 cursor-pointer"
            >
              <Plus size={18} />
            </button>
          </div>

          <div className="flex flex-wrap gap-2">
            {opcion.presets.map((preset) => (
              <button
                key={preset}
                type="button"
                aria-pressed={cantidad === preset}
                onClick={() => setCantidad(preset)}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-[transform,background-color,color] duration-150 active:scale-95 cursor-pointer ${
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
        <div className="space-y-2.5 pt-4 border-t border-white/12">
          <p className="text-xs font-bold uppercase tracking-wider text-yolk-500">
            Modalidad de entrega
          </p>
          <div className="space-y-2">
            {SITE_CONFIG.envios.map((item) => {
              const active = item.id === envio.id;
              const isLocal = item.id === 'establecimiento';
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setEnvioId(item.id)}
                  className={`w-full px-4 py-2.5 rounded-xl border text-left text-xs sm:text-sm font-medium flex items-center justify-between gap-3 transition-[transform,background-color,color,border-color] duration-160 ease-out active:scale-[0.985] cursor-pointer ${
                    active
                      ? 'bg-yolk-500 text-forest-900 border-yolk-500 font-bold'
                      : 'bg-white/8 text-sage-100 border-white/15 hover:bg-white/15'
                  }`}
                >
                  <span className="inline-flex items-center gap-2.5 min-w-0">
                    {isLocal ? (
                      <Store size={15} className="shrink-0" aria-hidden="true" />
                    ) : (
                      <Truck size={15} className="shrink-0" aria-hidden="true" />
                    )}
                    <span className="truncate">
                      {item.modalidad} ({item.zona})
                    </span>
                  </span>
                  {active && <Check size={15} strokeWidth={2.8} className="shrink-0" aria-hidden="true" />}
                </button>
              );
            })}
          </div>
        </div>

        {/* Resumen estructurado + Acciones */}
        <div className="space-y-4 pt-4 border-t border-white/12">
          <div
            aria-live="polite"
            className="rounded-2xl bg-white/[0.06] border border-white/12 p-3.5 space-y-1 text-xs sm:text-sm"
          >
            <p className="text-sage-200/85">Resumen de tu selección</p>
            <p className="text-white font-semibold leading-snug">
              {cantidad} {unidadTexto} de {opcion.label}
              {detalleRaza ? ` (${detalleRaza})` : ''}
            </p>
            <p className="text-xs text-yolk-500 font-medium">
              {envio.modalidad} — {envio.zona}
            </p>
          </div>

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
              className="btn-sheen w-full min-h-[42px] inline-flex items-center justify-center gap-2 bg-white/10 hover:bg-white/18 border border-white/20 text-white px-5 py-2.5 rounded-xl font-semibold text-xs"
            >
              <MessageCircle size={15} className="text-yolk-500" />
              <span>Consultar por WhatsApp</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
