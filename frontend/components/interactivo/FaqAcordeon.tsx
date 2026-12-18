'use client';

import { useState } from 'react';
import { ChevronDown } from 'lucide-react';

const PREGUNTAS = [
  {
    pregunta: '¿Cómo realizan las entregas y envíos?',
    respuesta:
      'En Amazonas hacemos entregas en el establecimiento y envíos a través de ETSA. Para Lima realizamos los envíos mediante la empresa Framel, siempre previa coordinación por WhatsApp.',
  },
  {
    pregunta: '¿Ofrecen servicio de incubación?',
    respuesta:
      'Sí, contamos con un área aparte para nuestra incubadora y brindamos el servicio de incubación. Escríbenos por WhatsApp para coordinar cupos, fechas y precio.',
  },
  {
    pregunta: '¿Qué razas tienen disponibles?',
    respuesta:
      'Criamos raza Brahma (en líneas armiñado negro, perdiz dorado, buff, moteado y salmón), además de Colombiano Gigante, Orpington, Plymouth Rock, Cochinchino y Silkie.',
  },
  {
    pregunta: '¿Las aves cuentan con vacunas?',
    respuesta:
      'Sí, nuestras aves reciben sus vacunas preventivas correspondientes y se alimentan con comida especial para aves.',
  },
];

export default function FaqAcordeon() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const toggle = (index: number) => {
    setOpenIndex((prev) => (prev === index ? null : index));
  };

  return (
    <div className="max-w-2xl mx-auto space-y-3">
      {PREGUNTAS.map((item, idx) => {
        const isOpen = openIndex === idx;
        return (
          <div
            key={item.pregunta}
            className={`bg-white rounded-2xl border overflow-hidden transition-all duration-200 ${
              isOpen
                ? 'border-forest-900 shadow-soft'
                : 'border-stone-200/90 hover:border-forest-300'
            }`}
          >
            <button
              type="button"
              onClick={() => toggle(idx)}
              aria-expanded={isOpen}
              className={`w-full px-5 sm:px-6 py-4 flex items-center justify-between gap-4 text-left cursor-pointer transition-colors duration-200 ${
                isOpen
                  ? 'bg-forest-900 text-white'
                  : 'bg-white text-forest-900 hover:bg-cream-100/70'
              }`}
            >
              <span className="font-serif text-base sm:text-lg">
                {item.pregunta}
              </span>
              <ChevronDown
                size={18}
                className={`shrink-0 transition-transform duration-300 ${
                  isOpen ? 'rotate-180 text-yolk-500' : 'text-forest-800'
                }`}
              />
            </button>

            <div
              className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out ${
                isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
              }`}
            >
              <div className="overflow-hidden">
                <p className="px-5 sm:px-6 py-4 text-sm sm:text-base text-stone-600 leading-relaxed">
                  {item.respuesta}
                </p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
