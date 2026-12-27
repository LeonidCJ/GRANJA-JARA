'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  Home as HomeIcon,
  Thermometer,
  ShieldCheck,
  MapPin,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
} from 'lucide-react';

interface PilarItem {
  id: string;
  titulo: string;
  descripcion: string;
  datoReal: string;
  imagen: string;
  alt: string;
  objectPosition: string;
  href: string;
  ctaLabel: string;
  icon: 'home' | 'thermometer' | 'shield' | 'map';
}

const PILARES: PilarItem[] = [
  {
    id: 'gallinas',
    titulo: 'Ambiente propio para nuestras gallinas',
    descripcion:
      'Espacio dedicado exclusivamente a nuestras aves ornamentales, separado de la incubadora.',
    datoReal: 'Área independiente de crianza',
    imagen: '/images/editorial/nosotros-gallinas.jpg',
    alt: 'Aves ornamentales Brahma fotografiadas en Granja Jara, Jumbilla',
    objectPosition: 'object-[center_32%]',
    href: '/nosotros',
    ctaLabel: 'Ver recorrido de áreas',
    icon: 'home',
  },
  {
    id: 'incubadora',
    titulo: 'Incubación en equipo Brinsea Ova-Easy',
    descripcion:
      'Controlamos temperatura y humedad en un ambiente exclusivo para nuestras tandas y para quienes nos confían sus huevos.',
    datoReal: 'Ambiente separado',
    imagen: '/images/editorial/nosotros-incubacion.jpg',
    alt: 'Pollitos nacidos en Granja Jara, Jumbilla, Amazonas',
    objectPosition: 'object-[center_28%]',
    href: '/catalogo?categoria=SERVICIOS',
    ctaLabel: 'Consultar incubación',
    icon: 'thermometer',
  },
  {
    id: 'alimentacion',
    titulo: 'Alimento especial y vacunas al día',
    descripcion:
      'Usamos comida especial según etapa y aplicamos las vacunas preventivas correspondientes.',
    datoReal: 'Nutrición y prevención',
    imagen: '/images/editorial/nosotros-alimento.jpg',
    alt: 'Granos seleccionados para la alimentación de las aves',
    objectPosition: 'object-center',
    href: '/catalogo',
    ctaLabel: 'Explorar catálogo',
    icon: 'shield',
  },
  {
    id: 'ubicacion',
    titulo: 'Retiro local y envíos',
    descripcion:
      'Entregamos en Jumbilla, despachamos dentro de Amazonas por ETSA y enviamos a Lima mediante Framel.',
    datoReal: 'Dom a Vie · 8:00 a.m. – 8:00 p.m.',
    imagen: '/images/jumbilla-amazonas.jpg',
    alt: 'Vista real de Jumbilla, Bongará, Amazonas, Perú',
    objectPosition: 'object-center',
    href: '/contacto',
    ctaLabel: 'Ver rutas de envío',
    icon: 'map',
  },
];

function PilarIcon({ type }: { type: PilarItem['icon'] }) {
  switch (type) {
    case 'home':
      return <HomeIcon size={20} strokeWidth={1.9} aria-hidden="true" />;
    case 'thermometer':
      return <Thermometer size={20} strokeWidth={1.9} aria-hidden="true" />;
    case 'shield':
      return <ShieldCheck size={20} strokeWidth={1.9} aria-hidden="true" />;
    case 'map':
      return <MapPin size={20} strokeWidth={1.9} aria-hidden="true" />;
  }
}

export default function ComoTrabajamosInteractivo() {
  const [photoIndex, setPhotoIndex] = useState(0);
  const [expandedIndex, setExpandedIndex] = useState<number | null>(0);
  const current = PILARES[photoIndex];

  const handleToggleRow = (idx: number) => {
    setPhotoIndex(idx);
    setExpandedIndex((prev) => (prev === idx ? null : idx));
  };

  const handlePrev = () => {
    const next = (photoIndex - 1 + PILARES.length) % PILARES.length;
    setPhotoIndex(next);
    setExpandedIndex(next);
  };

  const handleNext = () => {
    const next = (photoIndex + 1) % PILARES.length;
    setPhotoIndex(next);
    setExpandedIndex(next);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
      {/* Escenario fotográfico interactivo (altura fija uniforme) */}
      <div className="lg:col-span-6 flex flex-col">
        <div className="relative w-full aspect-[4/3] lg:aspect-auto lg:h-[420px] rounded-3xl overflow-hidden bg-forest-900 shadow-soft">
          {PILARES.map((pilar, idx) => {
            const isActive = idx === photoIndex;
            return (
              <div
                key={pilar.id}
                aria-hidden={!isActive}
                className={`absolute inset-0 transition-[opacity,transform] duration-500 ease-out ${
                  isActive
                    ? 'opacity-100 scale-100 z-10'
                    : 'opacity-0 scale-[1.03] z-0 pointer-events-none'
                }`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={pilar.imagen}
                  alt={pilar.alt}
                  loading="lazy"
                  decoding="async"
                  className={`w-full h-full object-cover ${pilar.objectPosition}`}
                />
              </div>
            );
          })}

          <div className="absolute inset-0 z-20 bg-gradient-to-t from-forest-900/90 via-forest-900/25 to-forest-900/10 pointer-events-none" />

          {/* Barra superior de progreso + controles */}
          <div className="absolute top-4 inset-x-4 sm:top-5 sm:inset-x-5 z-30 flex items-center justify-between gap-4">
            <div className="flex items-center gap-1.5 flex-1 max-w-[160px]" aria-hidden="true">
              {PILARES.map((pilar, idx) => (
                <button
                  key={pilar.id}
                  type="button"
                  tabIndex={-1}
                  onClick={() => {
                    setPhotoIndex(idx);
                    setExpandedIndex(idx);
                  }}
                  className="h-1 flex-1 rounded-full bg-white/25 overflow-hidden cursor-pointer"
                >
                  <span
                    className={`block h-full bg-yolk-500 rounded-full transition-transform duration-300 ease-out origin-left ${
                      idx <= photoIndex ? 'scale-x-100' : 'scale-x-0'
                    }`}
                  />
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={handlePrev}
                aria-label="Ver aspecto anterior"
                className="w-9 h-9 rounded-full bg-forest-900/75 hover:bg-forest-900 text-white border border-white/20 backdrop-blur-sm flex items-center justify-center transition-[transform,background-color] duration-150 active:scale-95 cursor-pointer"
              >
                <ChevronLeft size={16} />
              </button>
              <button
                type="button"
                onClick={handleNext}
                aria-label="Ver siguiente aspecto"
                className="w-9 h-9 rounded-full bg-forest-900/75 hover:bg-forest-900 text-white border border-white/20 backdrop-blur-sm flex items-center justify-center transition-[transform,background-color] duration-150 active:scale-95 cursor-pointer"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </div>

          {/* Pie conciso sin texto repetido */}
          <div className="absolute bottom-0 inset-x-0 z-30 p-5 sm:p-6">
            <div key={current.id} className="animate-panel-reveal space-y-1">
              <p className="text-xs font-bold text-yolk-500">
                {current.datoReal}
              </p>
              <h3 className="font-serif text-xl sm:text-2xl font-bold text-white leading-snug text-balance">
                {current.titulo}
              </h3>
            </div>
          </div>
        </div>
      </div>

      {/* Lista acordeón funcional (abre y cierra con ChevronDown) */}
      <div className="lg:col-span-6 flex flex-col justify-center divide-y divide-stone-200 border-y border-stone-200">
        {PILARES.map((pilar, idx) => {
          const isOpen = idx === expandedIndex;
          const isSelectedPhoto = idx === photoIndex;
          return (
            <div
              key={pilar.id}
              className={`relative transition-colors duration-200 ${
                isOpen ? 'bg-cream-100/75 rounded-2xl my-1' : ''
              }`}
            >
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => handleToggleRow(idx)}
                className="group w-full text-left py-4 sm:py-5 px-3 sm:px-4 transition-colors duration-200 cursor-pointer"
              >
                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3.5 min-w-0">
                    <span
                      className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition-colors duration-200 ${
                        isSelectedPhoto
                          ? 'bg-forest-900 text-yolk-500'
                          : 'bg-cream-100 text-forest-900 group-hover:bg-forest-50'
                      }`}
                    >
                      <PilarIcon type={pilar.icon} />
                    </span>

                    <h3
                      className={`font-serif text-lg sm:text-xl font-bold leading-snug transition-colors duration-200 ${
                        isSelectedPhoto
                          ? 'text-forest-900'
                          : 'text-stone-700 group-hover:text-forest-900'
                      }`}
                    >
                      {pilar.titulo}
                    </h3>
                  </div>

                  <span
                    aria-hidden="true"
                    className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 transition-[transform,background-color,color] duration-250 ease-out ${
                      isOpen
                        ? 'bg-yolk-500/20 text-forest-900 rotate-180'
                        : 'bg-stone-100 text-stone-500 group-hover:bg-forest-50 group-hover:text-forest-900'
                    }`}
                  >
                    <ChevronDown size={16} strokeWidth={2.2} />
                  </span>
                </div>
              </button>

              <div
                className={`grid transition-[grid-template-rows,opacity] duration-250 ease-out ${
                  isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
                }`}
              >
                <div className="overflow-hidden">
                  <div className="pl-[4.25rem] pr-4 pb-5 space-y-2.5">
                    <p className="text-sm sm:text-[15px] text-stone-600 leading-relaxed text-justify">
                      {pilar.descripcion}
                    </p>
                    <Link
                      href={pilar.href}
                      className="link-editorial text-sm font-semibold text-forest-900 hover:text-yolk-700"
                    >
                      {pilar.ctaLabel}
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
