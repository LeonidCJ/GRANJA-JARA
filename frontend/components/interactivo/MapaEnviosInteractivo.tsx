'use client';

import { useState } from 'react';
import {
  Store,
  Truck,
  Check,
  MessageCircle,
  MessageSquare,
  MapPin,
  LocateFixed,
  Loader2,
} from 'lucide-react';
import { openWebChat } from '@/components/layout/ChatFloatWidget';
import { detectDeliveryFromBrowser } from '@/lib/geo-delivery';
import { getWhatsAppUrl } from '@/data/site';

interface RutaEnvio {
  id: 'establecimiento' | 'etsa' | 'framel';
  etiqueta: string;
  titulo: string;
  tramo: string;
  descripcion: string;
  puntos: string[];
  ctaTexto: string;
  mensajeWa: string;
  icon: typeof Store;
}

const RUTAS: RutaEnvio[] = [
  {
    id: 'establecimiento',
    etiqueta: 'Retiro local',
    titulo: 'En el establecimiento',
    tramo: 'Jumbilla, Bongará',
    descripcion:
      'Entrega directa en nuestra granja en Jumbilla previa coordinación de fecha y horario.',
    puntos: [
      'Te compartimos la dirección exacta por WhatsApp',
      'Atención de domingo a viernes, de 8:00 a.m. a 8:00 p.m.',
    ],
    ctaTexto: 'Coordinar retiro en establecimiento',
    mensajeWa:
      'Hola Granja Jara, quisiera coordinar un retiro directo en el establecimiento en Jumbilla.',
    icon: Store,
  },
  {
    id: 'etsa',
    etiqueta: 'Región Amazonas',
    titulo: 'Envíos por ETSA',
    tramo: 'Jumbilla hacia Amazonas',
    descripcion:
      'Despachos dentro de la región Amazonas a través de la empresa ETSA con coordinación previa.',
    puntos: [
      'Acordamos la fecha de salida antes del despacho',
      'Te avisamos por WhatsApp en cuanto realizamos el envío',
    ],
    ctaTexto: 'Coordinar envío por ETSA',
    mensajeWa:
      'Hola Granja Jara, quisiera consultar un envío dentro de Amazonas mediante ETSA.',
    icon: Truck,
  },
  {
    id: 'framel',
    etiqueta: 'Destino capital',
    titulo: 'Envíos por Framel',
    tramo: 'Amazonas hacia Lima',
    descripcion:
      'Realizamos envíos hacia Lima mediante la empresa Framel con empaque cuidadoso para el traslado.',
    puntos: [
      'Empaque protegido acorde al tipo de pedido',
      'Confirmación directa de salida y seguimiento por WhatsApp',
    ],
    ctaTexto: 'Coordinar envío por Framel',
    mensajeWa:
      'Hola Granja Jara, quisiera consultar disponibilidad y envío hacia Lima por empresa Framel.',
    icon: Truck,
  },
];

export default function MapaEnviosInteractivo() {
  const [selectedId, setSelectedId] = useState<RutaEnvio['id']>('framel');
  const [geoLoading, setGeoLoading] = useState(false);
  const [geoStatus, setGeoStatus] = useState<string | null>(null);
  const active = RUTAS.find((r) => r.id === selectedId) ?? RUTAS[0];

  const handleDetectZone = async () => {
    setGeoLoading(true);
    setGeoStatus(null);
    try {
      const res = await detectDeliveryFromBrowser();
      if (res.suggestedMethod === 'ESTABLECIMIENTO') setSelectedId('establecimiento');
      else if (res.suggestedMethod === 'ETSA') setSelectedId('etsa');
      else if (res.suggestedMethod === 'FRAMEL') setSelectedId('framel');
      setGeoStatus(res.message);
    } catch (err) {
      setGeoStatus(
        err instanceof Error
          ? err.message
          : 'No pudimos detectar tu ubicación. Elige tu destino manualmente.'
      );
    } finally {
      setGeoLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* Detección opcional de zona de envío */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 bg-white/85 rounded-2xl border border-stone-200/90 px-4 py-3">
        <p className="text-xs sm:text-sm text-stone-600 leading-relaxed">
          {geoStatus ? (
            <strong className="text-forest-900">{geoStatus}</strong>
          ) : (
            '¿No sabes qué modalidad te corresponde? Detecta tu zona automáticamente.'
          )}
        </p>
        <button
          type="button"
          disabled={geoLoading}
          onClick={() => void handleDetectZone()}
          className="self-start sm:self-auto inline-flex items-center gap-1.5 min-h-[38px] px-4 py-1.5 rounded-xl bg-forest-900 hover:bg-forest-800 disabled:opacity-60 text-white text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer transition-colors"
        >
          {geoLoading ? (
            <Loader2 size={14} className="animate-spin text-yolk-500" />
          ) : (
            <LocateFixed size={14} className="text-yolk-500" />
          )}
          <span>{geoLoading ? 'Detectando...' : 'Usar mi ubicación'}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
      {/* Columna izquierda: selector interactivo de 3 modalidades */}
      <div className="lg:col-span-5 flex flex-col justify-between gap-3">
        {RUTAS.map((ruta) => {
          const Icon = ruta.icon;
          const isActive = ruta.id === selectedId;

          return (
            <button
              key={ruta.id}
              type="button"
              aria-pressed={isActive}
              onClick={() => setSelectedId(ruta.id)}
              className={`relative group flex-1 text-left rounded-2xl p-5 sm:p-6 border transition-[background-color,border-color,transform,box-shadow] duration-200 ease-out active:scale-[0.985] cursor-pointer overflow-hidden ${
                isActive
                  ? 'bg-white border-forest-900 shadow-soft'
                  : 'bg-white/75 border-stone-200/90 hover:bg-white hover:border-forest-300'
              }`}
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-start gap-4 min-w-0">
                  <span
                    className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 transition-colors duration-200 ${
                      isActive
                        ? 'bg-forest-900 text-yolk-500'
                        : 'bg-cream-100 text-forest-900 group-hover:bg-forest-50'
                    }`}
                  >
                    <Icon size={20} strokeWidth={1.9} aria-hidden="true" />
                  </span>

                  <div className="space-y-1 min-w-0">
                    <p className="text-xs font-bold text-yolk-700">
                      {ruta.etiqueta}
                    </p>
                    <h3 className="font-serif text-lg sm:text-xl font-bold text-forest-900 leading-snug">
                      {ruta.titulo}
                    </h3>
                    <p className="text-xs sm:text-sm text-stone-600 leading-relaxed">
                      {ruta.tramo}
                    </p>
                  </div>
                </div>

                <span
                  aria-hidden="true"
                  className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 mt-1 transition-[transform,opacity,background-color] duration-200 ${
                    isActive
                      ? 'bg-yolk-500 text-forest-900 opacity-100 scale-100'
                      : 'opacity-0 scale-90'
                  }`}
                >
                  <Check size={13} strokeWidth={3} />
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Columna derecha: diagrama vectorial animado de rutas + detalles reales */}
      <div className="lg:col-span-7 bg-forest-900 text-white rounded-3xl p-6 sm:p-8 lg:p-9 shadow-soft flex flex-col justify-between gap-7">
        {/* Diagrama SVG limpio del corredor real Jumbilla -> Amazonas -> Lima */}
        <div className="rounded-2xl bg-white/[0.05] border border-white/12 p-4 sm:p-5">
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-white/10">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-sage-100">
              <MapPin size={14} className="text-yolk-500" aria-hidden="true" />
              <span>Ruta seleccionada: {active.tramo}</span>
            </span>
            <span className="text-[11px] font-semibold text-yolk-500">
              {active.etiqueta}
            </span>
          </div>

          <svg
            viewBox="0 0 600 175"
            role="img"
            aria-label={`Esquema de ruta de entrega: ${active.tramo}`}
            className="w-full h-auto mt-3 select-none"
          >
            {/* Rutas base tenues */}
            <path
              d="M 95 92 C 175 45, 235 45, 305 74"
              fill="none"
              stroke="rgba(255,255,255,0.16)"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
            <path
              d="M 95 92 C 235 148, 375 138, 505 88"
              fill="none"
              stroke="rgba(255,255,255,0.16)"
              strokeWidth="2.5"
              strokeLinecap="round"
            />

            {/* Ruta activa iluminada con flujo continuo */}
            {selectedId === 'etsa' && (
              <path
                d="M 95 92 C 175 45, 235 45, 305 74"
                fill="none"
                stroke="#FFB200"
                strokeWidth="3.2"
                strokeDasharray="8 8"
                strokeLinecap="round"
                className="animate-route-dash"
              />
            )}

            {selectedId === 'framel' && (
              <path
                d="M 95 92 C 235 148, 375 138, 505 88"
                fill="none"
                stroke="#FFB200"
                strokeWidth="3.2"
                strokeDasharray="8 8"
                strokeLinecap="round"
                className="animate-route-dash"
              />
            )}

            {/* Nodo 1: Jumbilla (Origen / Establecimiento) */}
            <g
              onClick={() => setSelectedId('establecimiento')}
              className="cursor-pointer"
            >
              {selectedId === 'establecimiento' && (
                <circle
                  cx="95"
                  cy="92"
                  r="22"
                  fill="rgba(255,178,0,0.2)"
                  stroke="#FFB200"
                  strokeWidth="1.5"
                />
              )}
              <circle
                cx="95"
                cy="92"
                r="10"
                fill="#FFB200"
                stroke="#264d32"
                strokeWidth="3"
              />
              <text
                x="95"
                y="130"
                textAnchor="middle"
                fill="#ffffff"
                fontSize="13"
                fontWeight="700"
              >
                Jumbilla
              </text>
              <text
                x="95"
                y="147"
                textAnchor="middle"
                fill="#c9ebd8"
                fontSize="11"
              >
                Establecimiento
              </text>
            </g>

            {/* Nodo 2: Amazonas (ETSA) */}
            <g
              onClick={() => setSelectedId('etsa')}
              className="cursor-pointer"
            >
              {selectedId === 'etsa' && (
                <circle
                  cx="305"
                  cy="74"
                  r="20"
                  fill="rgba(255,178,0,0.2)"
                  stroke="#FFB200"
                  strokeWidth="1.5"
                />
              )}
              <circle
                cx="305"
                cy="74"
                r="9"
                fill={selectedId === 'etsa' ? '#FFB200' : '#4a8d61'}
                stroke="#264d32"
                strokeWidth="3"
              />
              <text
                x="305"
                y="34"
                textAnchor="middle"
                fill={selectedId === 'etsa' ? '#FFB200' : '#e7f5f0'}
                fontSize="13"
                fontWeight="700"
              >
                Amazonas
              </text>
              <text
                x="305"
                y="50"
                textAnchor="middle"
                fill="#c9ebd8"
                fontSize="11"
              >
                Agencia ETSA
              </text>
            </g>

            {/* Nodo 3: Lima (Framel) */}
            <g
              onClick={() => setSelectedId('framel')}
              className="cursor-pointer"
            >
              {selectedId === 'framel' && (
                <circle
                  cx="505"
                  cy="88"
                  r="22"
                  fill="rgba(255,178,0,0.2)"
                  stroke="#FFB200"
                  strokeWidth="1.5"
                />
              )}
              <circle
                cx="505"
                cy="88"
                r="10"
                fill={selectedId === 'framel' ? '#FFB200' : '#4a8d61'}
                stroke="#264d32"
                strokeWidth="3"
              />
              <text
                x="505"
                y="128"
                textAnchor="middle"
                fill={selectedId === 'framel' ? '#FFB200' : '#e7f5f0'}
                fontSize="13"
                fontWeight="700"
              >
                Lima
              </text>
              <text
                x="505"
                y="145"
                textAnchor="middle"
                fill="#c9ebd8"
                fontSize="11"
              >
                Empresa Framel
              </text>
            </g>
          </svg>
        </div>

        {/* Detalles y botón de coordinación directa centrados y equilibrados */}
        <div
          key={active.id}
          className="animate-panel-reveal text-center flex flex-col items-center space-y-5"
        >
          <div className="space-y-2 max-w-lg mx-auto">
            <h3 className="font-serif text-2xl sm:text-3xl font-bold text-white leading-tight text-balance">
              {active.titulo}
            </h3>
            <p className="text-sm sm:text-base text-sage-100/90 leading-relaxed text-balance">
              {active.descripcion}
            </p>
          </div>

          <ul className="w-full max-w-md mx-auto grid grid-cols-1 gap-2.5 text-xs sm:text-sm text-sage-100">
            {active.puntos.map((punto) => (
              <li
                key={punto}
                className="w-full min-h-[44px] flex items-center gap-3 px-4 py-2.5 rounded-xl bg-white/[0.08] border border-white/14 text-left"
              >
                <span className="w-5 h-5 rounded-full bg-yolk-500 text-forest-900 flex items-center justify-center shrink-0">
                  <Check size={12} strokeWidth={3} aria-hidden="true" />
                </span>
                <span className="leading-snug">{punto}</span>
              </li>
            ))}
          </ul>

          <div className="pt-1 flex flex-col items-center gap-2.5">
            <button
              type="button"
              onClick={() => openWebChat(active.mensajeWa)}
              className="btn-sheen min-h-[46px] inline-flex items-center justify-center gap-2 bg-yolk-500 hover:bg-yolk-600 text-forest-900 px-6 py-3 rounded-xl font-bold text-sm shadow-vibrant cursor-pointer"
            >
              <MessageSquare size={16} aria-hidden="true" />
              <span>{active.ctaTexto}</span>
            </button>
            <a
              href={getWhatsAppUrl(active.mensajeWa)}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs font-semibold text-sage-200/90 hover:text-yolk-500 inline-flex items-center gap-1.5 transition-colors"
            >
              <MessageCircle size={13} aria-hidden="true" />
              <span>¿Pedido grande o envío especial? WhatsApp</span>
            </a>
          </div>
        </div>
      </div>
    </div>
    </div>
  );
}
