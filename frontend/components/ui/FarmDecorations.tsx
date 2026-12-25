'use client';

interface CornerLeavesProps {
  side: 'left' | 'right';
  className?: string;
}

/** Ramas de hojas botánicas para enmarcar esquinas de secciones con estilo orgánico */
export function CornerBotanicalLeaves({ side, className = '' }: CornerLeavesProps) {
  const isRight = side === 'right';
  return (
    <svg
      viewBox="0 0 180 180"
      fill="none"
      aria-hidden="true"
      className={`pointer-events-none select-none ${
        isRight ? '-scale-x-100' : ''
      } ${className}`}
    >
      {/* Hoja grande superior */}
      <path
        d="M-6 24C22 10 56 14 78 36C52 50 18 48 -6 24Z"
        fill="#4a8d61"
        fillOpacity="0.28"
      />
      <path
        d="M-4 24C24 24 50 28 74 36"
        stroke="#264d32"
        strokeOpacity="0.3"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      {/* Hoja media inclinada */}
      <path
        d="M12 64C40 44 82 42 110 58C82 80 42 84 12 64Z"
        fill="#3b744d"
        fillOpacity="0.24"
      />
      <path
        d="M14 64C46 58 78 58 104 58"
        stroke="#264d32"
        strokeOpacity="0.28"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      {/* Hoja pequeña inferior */}
      <path
        d="M-4 92C18 82 46 86 62 104C38 114 14 110 -4 92Z"
        fill="#5da577"
        fillOpacity="0.25"
      />
      {/* Brote superior vertical */}
      <path
        d="M36 -6C54 14 58 44 46 68C28 46 24 18 36 -6Z"
        fill="#264d32"
        fillOpacity="0.18"
      />
    </svg>
  );
}

/** Par de hojas botánicas que flanquean títulos centrados */
export function HeadingLeafAccent({
  side,
  className = '',
}: {
  side: 'left' | 'right';
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 38 30"
      fill="none"
      aria-hidden="true"
      className={`w-7 h-6 sm:w-8 sm:h-7 shrink-0 pointer-events-none select-none ${
        side === 'right' ? '-scale-x-100' : ''
      } ${className}`}
    >
      <path
        d="M31 24C19 25 8 18 4 8C16 7 27 13 31 24Z"
        fill="#4a8d61"
      />
      <path
        d="M34 15C26 12 20 7 18 1C26 2 32 7 34 15Z"
        fill="#7ebc96"
      />
    </svg>
  );
}

/** Silueta sutil de cerco y colinas verdes al pie de una sección */
export function SoftFarmHills({ className = '' }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none select-none overflow-hidden ${className}`}
    >
      <svg
        viewBox="0 0 1440 120"
        preserveAspectRatio="none"
        className="w-full h-16 sm:h-20 lg:h-24 block"
      >
        <path
          d="M0 72C260 22 520 112 820 62C1060 22 1280 42 1440 70V120H0V72Z"
          fill="#c9ebd8"
          fillOpacity="0.42"
        />
        <path
          d="M0 90C340 44 680 118 1040 72C1220 48 1340 60 1440 82V120H0V90Z"
          fill="#264d32"
          fillOpacity="0.1"
        />
      </svg>
    </div>
  );
}

/** Ilustraciones vectoriales limpias y orgánicas para los 3 pasos del pedido */
export function PasoIlustracion({
  tipo,
  active = false,
}: {
  tipo: 'elegir' | 'pagar' | 'recibir';
  active?: boolean;
}) {
  if (tipo === 'elegir') {
    return (
      <svg
        viewBox="0 0 180 120"
        fill="none"
        aria-hidden="true"
        className="w-36 h-24 sm:w-40 sm:h-26 mx-auto"
      >
        <path
          d="M28 74C22 44 48 18 92 20C138 22 162 46 154 78C146 106 106 108 72 104C42 100 32 94 28 74Z"
          fill={active ? '#e7f5f0' : '#f2fbf7'}
          className="transition-colors duration-300"
        />
        {/* Trazos de énfasis */}
        <path d="M26 42L18 36" stroke="#4a8d61" strokeWidth="2.8" strokeLinecap="round" />
        <path d="M32 30L28 21" stroke="#FFB200" strokeWidth="2.8" strokeLinecap="round" />
        {/* Laptop */}
        <rect
          x="46"
          y="28"
          width="88"
          height="58"
          rx="8"
          fill="#ffffff"
          stroke="#264d32"
          strokeWidth="3"
        />
        <path
          d="M34 88H146C146 93 141 97 134 97H46C39 97 34 93 34 88Z"
          fill="#264d32"
        />
        {/* Carrito dentro de pantalla */}
        <path
          d="M72 46H78L82 64H104L108 51H80"
          stroke="#3b744d"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="85" cy="71" r="3" fill="#264d32" />
        <circle cx="101" cy="71" r="3" fill="#264d32" />
        {/* Badge yema */}
        <circle cx="128" cy="34" r="10" fill="#FFB200" />
        <path
          d="M124 34L127 37L132.5 31.5"
          stroke="#264d32"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  if (tipo === 'pagar') {
    return (
      <svg
        viewBox="0 0 180 120"
        fill="none"
        aria-hidden="true"
        className="w-36 h-24 sm:w-40 sm:h-26 mx-auto"
      >
        <path
          d="M32 68C28 38 56 18 96 22C136 26 158 50 148 80C138 106 98 108 66 102C40 97 35 88 32 68Z"
          fill={active ? '#e7f5f0' : '#f2fbf7'}
          className="transition-colors duration-300"
        />
        <path d="M48 48L38 42" stroke="#4a8d61" strokeWidth="2.8" strokeLinecap="round" />
        <path d="M134 46L144 40" stroke="#FFB200" strokeWidth="2.8" strokeLinecap="round" />
        {/* Teléfono */}
        <rect
          x="64"
          y="18"
          width="52"
          height="86"
          rx="11"
          fill="#264d32"
        />
        <rect x="69" y="25" width="42" height="70" rx="6" fill="#ffffff" />
        <rect x="83" y="21" width="14" height="2.4" rx="1.2" fill="#7ebc96" />
        {/* Sello verde de confirmación / WhatsApp & Yape */}
        <circle cx="90" cy="54" r="15" fill="#25D366" fillOpacity="0.18" />
        <circle cx="90" cy="54" r="11" fill="#264d32" />
        <path
          d="M85.5 54L88.5 57L95 50.5"
          stroke="#FFB200"
          strokeWidth="2.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Líneas de comprobante */}
        <rect x="77" y="75" width="26" height="4" rx="2" fill="#c9ebd8" />
        <rect x="82" y="83" width="16" height="3.5" rx="1.75" fill="#FFB200" />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 180 120"
      fill="none"
      aria-hidden="true"
      className="w-36 h-24 sm:w-40 sm:h-26 mx-auto"
    >
      <path
        d="M28 76C24 44 50 22 92 22C136 22 162 44 152 78C144 106 104 108 70 104C40 100 30 92 28 76Z"
        fill={active ? '#e7f5f0' : '#f2fbf7'}
        className="transition-colors duration-300"
      />
      {/* Caja de despacho */}
      <path
        d="M48 48L90 34L132 48V88L90 102L48 88V48Z"
        fill="#e7c79b"
        stroke="#264d32"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      <path
        d="M48 48L90 62L132 48"
        stroke="#264d32"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      <path d="M90 62V102" stroke="#264d32" strokeWidth="2.5" />
      {/* Cinta superior */}
      <path
        d="M69 41L111 55"
        stroke="#FFB200"
        strokeWidth="5"
        strokeLinecap="round"
      />
      {/* Pin de destino */}
      <path
        d="M140 20C132.8 20 127 25.8 127 33C127 42.5 140 54 140 54C140 54 153 42.5 153 33C153 25.8 147.2 20 140 20Z"
        fill="#264d32"
      />
      <circle cx="140" cy="33" r="5" fill="#FFB200" />
    </svg>
  );
}
