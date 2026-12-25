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
  Plus,
} from 'lucide-react';

interface PilarItem {
  id: string;
  titulo: string;
  resumenCorto: string;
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
    resumenCorto: 'Espacio dedicado para crianza y postura diaria',
    descripcion:
      'Mantenemos un ambiente destinado exclusivamente a nuestras gallinas ornamentales, separado del área de incubación para cuidar el orden, la limpieza y la recolección de huevos.',
    datoReal: 'Área de aves separada de la incubadora',
    imagen: '/images/editorial/nosotros-gallinas.jpg',
    alt: 'Aves ornamentales Brahma fotografiadas en Granja Jara, Jumbilla',
    objectPosition: 'object-[center_32%]',
    href: '/nosotros',
    ctaLabel: 'Ver recorrido de nuestras áreas',
    icon: 'home',
  },
  {
    id: 'incubadora',
    titulo: 'Incubadora Brinsea Ova-Easy aparte',
    resumenCorto: 'Ambiente independiente para tandas de incubación',
    descripcion:
      'La incubación se realiza en un espacio aparte equipado con nuestra incubadora Brinsea Ova-Easy, donde organizamos cada tanda de huevos propios o del servicio de incubación.',
    datoReal: 'Equipo Brinsea Ova-Easy en ambiente independiente',
    imagen: '/images/editorial/nosotros-incubacion.jpg',
    alt: 'Pollitos nacidos en Granja Jara, Jumbilla, Amazonas',
    objectPosition: 'object-[center_28%]',
    href: '/catalogo?categoria=SERVICIOS',
    ctaLabel: 'Consultar servicio de incubación',
    icon: 'thermometer',
  },
  {
    id: 'alimentacion',
    titulo: 'Alimento especial y vacunas al día',
    resumenCorto: 'Comida formulada y cuidados preventivos',
    descripcion:
      'Alimentamos a las aves con comida especial adecuada para su etapa y aplicamos las vacunas preventivas correspondientes, siempre explicando nuestro manejo familiar con total honestidad.',
    datoReal: 'Comida especial y vacunas preventivas',
    imagen: '/images/editorial/nosotros-alimento.jpg',
    alt: 'Alimento especial seleccionado para las aves de Granja Jara',
    objectPosition: 'object-center',
    href: '/catalogo',
    ctaLabel: 'Explorar pollos ornamentales y huevos',
    icon: 'shield',
  },
  {
    id: 'ubicacion',
    titulo: 'Jumbilla, envíos a Amazonas y Lima',
    resumenCorto: 'Retiro directo, ETSA y empresa Framel',
    descripcion:
      'Trabajamos desde Jumbilla, Bongará, un pueblo tranquilo con poca contaminación. Atendemos retiros en el establecimiento, envíos dentro de Amazonas por ETSA y envíos a Lima mediante Framel.',
    datoReal: 'Domingo a Viernes, de 8:00 a.m. a 8:00 p.m.',
    imagen: '/images/jumbilla-amazonas.jpg',
    alt: 'Vista real de Jumbilla, Bongará, Amazonas, Perú',
    objectPosition: 'object-center',
    href: '/contacto',
    ctaLabel: 'Ver modalidades de envío y contacto',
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
  const [activeIndex, setActiveIndex] = useState(0);
  const current = PILARES[activeIndex];

  const handlePrev = () => {
    setActiveIndex((prev) => (prev - 1 + PILARES.length) % PILARES.length);
  };

  const handleNext = () => {
    setActiveIndex((prev) => (prev + 1) % PILARES.length);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
      {/* Escenario fotográfico interactivo (izquierda) */}
      <div className="lg:col-span-6 flex flex-col">
        <div className="relative flex-1 min-h-[320px] sm:min-h-[390px] lg:min-h-[450px] rounded-3xl overflow-hidden bg-forest-900 shadow-soft">
          {PILARES.map((pilar, idx) => {
            const isActive = idx === activeIndex;
            return (
              <div
                key={pilar.id}
                aria-hidden={!isActive}
                className={`absolute inset-0 transition-[opacity,transform] duration-500 ease-out ${
                  isActive
                    ? 'opacity-100 scale-100 z-10'
                    : 'opacity-0 scale-[1.04] z-0 pointer-events-none'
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

          {/* Degradado sobrio para lectura impecable */}
          <div className="absolute inset-0 z-20 bg-gradient-to-t from-forest-900/95 via-forest-900/35 to-forest-900/10 pointer-events-none" />

          {/* Barra superior de progreso por segmentos + controles táctiles */}
          <div className="absolute top-4 inset-x-4 sm:top-5 sm:inset-x-5 z-30 flex items-center justify-between gap-4">
            <div className="flex items-center gap-1.5 flex-1 max-w-[180px]" aria-hidden="true">
              {PILARES.map((pilar, idx) => (
                <button
                  key={pilar.id}
                  type="button"
                  tabIndex={-1}
                  onClick={() => setActiveIndex(idx)}
                  className="h-1 flex-1 rounded-full bg-white/25 overflow-hidden cursor-pointer"
                >
                  <span
                    className={`block h-full bg-yolk-500 rounded-full transition-transform duration-300 ease-out origin-left ${
                      idx <= activeIndex ? 'scale-x-100' : 'scale-x-0'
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
                className="w-9 h-9 rounded-full bg-forest-900/70 hover:bg-forest-900 text-white border border-white/20 backdrop-blur-sm flex items-center justify-center transition-[transform,background-color] duration-150 active:scale-95 cursor-pointer"
              >
                <ChevronLeft size={16} />
              </button>
              <button
                type="button"
                onClick={handleNext}
                aria-label="Ver siguiente aspecto"
                className="w-9 h-9 rounded-full bg-forest-900/70 hover:bg-forest-900 text-white border border-white/20 backdrop-blur-sm flex items-center justify-center transition-[transform,background-color] duration-150 active:scale-95 cursor-pointer"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </div>

          {/* Pie editorial interactivo sincronizado con la fila activa */}
          <div className="absolute bottom-0 inset-x-0 z-30 p-5 sm:p-7">
            <div key={current.id} className="animate-panel-reveal space-y-2">
              <p className="text-xs font-bold text-yolk-500 tracking-wide">
                {current.datoReal}
              </p>
              <h3 className="font-serif text-xl sm:text-2xl lg:text-[1.7rem] font-bold text-white leading-snug text-balance">
                {current.titulo}
              </h3>
              <p className="text-xs sm:text-sm text-sage-100/90 leading-relaxed max-w-lg">
                {current.resumenCorto}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Lista editorial interactiva sincronizada (derecha) */}
      <div className="lg:col-span-6 flex flex-col justify-between divide-y divide-stone-200 border-y border-stone-200">
        {PILARES.map((pilar, idx) => {
          const isActive = idx === activeIndex;
          return (
            <div
              key={pilar.id}
              className={`relative transition-colors duration-200 ${
                isActive ? 'bg-cream-100/70 rounded-2xl' : ''
              }`}
            >
              <button
                type="button"
                aria-expanded={isActive}
                onClick={() => setActiveIndex(idx)}
                className="group w-full text-left py-5 sm:py-6 px-3 sm:px-4 transition-colors duration-200 cursor-pointer"
              >
                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3.5 min-w-0">
                    <span
                      className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition-[background-color,color,transform] duration-200 ${
                        isActive
                          ? 'bg-forest-900 text-yolk-500 scale-100'
                          : 'bg-cream-100 text-forest-900 group-hover:bg-forest-50'
                      }`}
                    >
                      <PilarIcon type={pilar.icon} />
                    </span>

                    <div className="min-w-0">
                      <h3
                        className={`font-serif text-lg sm:text-xl font-bold leading-snug transition-colors duration-200 ${
                          isActive
                            ? 'text-forest-900'
                            : 'text-stone-700 group-hover:text-forest-900'
                        }`}
                      >
                        {pilar.titulo}
                      </h3>
                      {!isActive && (
                        <p className="text-xs sm:text-sm text-stone-500 truncate mt-0.5">
                          {pilar.resumenCorto}
                        </p>
                      )}
                    </div>
                  </div>

                  <span
                    aria-hidden="true"
                    className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 transition-[transform,background-color,color] duration-250 ease-out ${
                      isActive
                        ? 'bg-yolk-500/20 text-forest-900 rotate-45'
                        : 'bg-stone-100 text-stone-500 group-hover:bg-forest-50 group-hover:text-forest-900'
                    }`}
                  >
                    <Plus size={16} strokeWidth={2.2} />
                  </span>
                </div>
              </button>

              {/* Contenido desplegable suave con CSS grid-rows */}
              <div
                className={`grid transition-[grid-template-rows,opacity] duration-250 ease-out ${
                  isActive ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
                }`}
              >
                <div className="overflow-hidden">
                  <div className="pl-[4.25rem] pr-4 pb-6 space-y-3">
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
