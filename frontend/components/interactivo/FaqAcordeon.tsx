'use client';

import { useState } from 'react';
import { ChevronDown } from 'lucide-react';

const PREGUNTAS = [
  {
    pregunta: '¿Cómo puedo consultar disponibilidad o reservar?',
    respuesta:
      'Todo se coordina directamente por WhatsApp. Nos indicas qué producto y cantidad buscas y te confirmamos disponibilidad y fecha de entrega.',
  },
  {
    pregunta: '¿Los pollitos y gallinas cuentan con vacunas?',
    respuesta:
      'Sí, nuestras aves reciben sus vacunas preventivas correspondientes y se crían con comida especial para aves.',
  },
  {
    pregunta: '¿Los huevos fértiles siempre están disponibles?',
    respuesta:
      'Depende de la postura semanal de nuestras gallinas Brahma. Para pedidos por cantidad recomendamos consultar con anticipación.',
  },
  {
    pregunta: '¿Cómo funciona la entrega?',
    respuesta:
      'Coordinamos entregas locales y envíos según la ubicación del cliente. Al escribirnos por WhatsApp te indicamos las opciones disponibles para tu zona.',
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
            className={`bg-white rounded-2xl border transition-colors duration-200 ${
              isOpen ? 'border-forest-300 shadow-soft' : 'border-stone-200/90 hover:border-stone-300'
            }`}
          >
            <button
              type="button"
              onClick={() => toggle(idx)}
              aria-expanded={isOpen}
              className="w-full px-5 sm:px-6 py-4 flex items-center justify-between gap-4 text-left cursor-pointer"
            >
              <span className="font-serif text-base sm:text-lg text-forest-900">
                {item.pregunta}
              </span>
              <ChevronDown
                size={18}
                className={`text-forest-800 shrink-0 transition-transform duration-300 ${
                  isOpen ? 'rotate-180 text-yolk-600' : ''
                }`}
              />
            </button>

            <div
              className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out ${
                isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
              }`}
            >
              <div className="overflow-hidden">
                <p className="px-5 sm:px-6 pb-5 text-sm sm:text-base text-stone-600 leading-relaxed">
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
