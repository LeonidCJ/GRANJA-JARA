'use client';

interface CornerLeavesProps {
  side: 'left' | 'right';
  /** 'light' sobre fondos claros/hero, 'dark' en tonos luminosos sobre el footer oscuro */
  tone?: 'light' | 'dark';
  /** Invertir verticalmente para esquinas inferiores (ej. Footer) */
  flipY?: boolean;
  className?: string;
}

/** Rama botánica orgánica con tallo curvo y hojas nítidas sin solapamientos */
export function CornerBotanicalLeaves({
  side,
  tone = 'light',
  flipY = false,
  className = '',
}: CornerLeavesProps) {
  const isRight = side === 'right';
  const stemColor = tone === 'dark' ? '#5da577' : '#2f6c3d';
  const leafA = tone === 'dark' ? '#4a8d61' : '#4e9453';
  const leafB = tone === 'dark' ? '#3b744d' : '#397546';
  const leafC = tone === 'dark' ? '#5da577' : '#5aa456';
  const leafD = tone === 'dark' ? '#4a8d61' : '#44854d';
  const leafE = tone === 'dark' ? '#7ebc96' : '#6cb25c';
  const veinColor = tone === 'dark' ? '#1c3b26' : '#264d32';

  const flipClass = [isRight ? '-scale-x-100' : '', flipY ? '-scale-y-100' : '']
    .filter(Boolean)
    .join(' ');

  return (
    <svg
      viewBox="0 0 190 150"
      fill="none"
      aria-hidden="true"
      className={`pointer-events-none select-none ${flipClass} ${className}`}
    >
      {/* Tallo principal curvo saliendo desde la esquina */}
      <path
        d="M-6 6C24 22 58 44 96 76"
        stroke={stemColor}
        strokeWidth="2.4"
        strokeLinecap="round"
      />

      {/* Hoja superior derecha del tallo */}
      <path
        d="M28 24C44 6 70 2 92 10C76 28 50 34 28 24Z"
        fill={leafA}
      />
      <path
        d="M32 23C50 18 68 14 86 11"
        stroke={veinColor}
        strokeOpacity="0.45"
        strokeWidth="1.2"
        strokeLinecap="round"
      />

      {/* Hoja lateral izquierda del tallo */}
      <path
        d="M22 36C6 46 -2 68 4 90C24 78 34 56 22 36Z"
        fill={leafB}
      />
      <path
        d="M20 40C14 54 10 68 6 84"
        stroke={veinColor}
        strokeOpacity="0.4"
        strokeWidth="1.2"
        strokeLinecap="round"
      />

      {/* Hoja central principal */}
      <path
        d="M54 44C76 30 106 30 130 44C108 62 78 62 54 44Z"
        fill={leafC}
      />
      <path
        d="M58 44C80 43 102 43 122 44"
        stroke={veinColor}
        strokeOpacity="0.4"
        strokeWidth="1.2"
        strokeLinecap="round"
      />

      {/* Hoja inferior pequeña */}
      <path
        d="M44 60C30 76 28 98 38 116C56 104 60 80 44 60Z"
        fill={leafD}
      />
      <path
        d="M43 65C41 80 40 94 39 109"
        stroke={veinColor}
        strokeOpacity="0.38"
        strokeWidth="1.1"
        strokeLinecap="round"
      />

      {/* Brote terminal en la punta del tallo */}
      <path
        d="M92 72C112 68 134 76 146 92C124 98 104 90 92 72Z"
        fill={leafE}
      />
      <path
        d="M96 74C112 78 126 83 140 90"
        stroke={veinColor}
        strokeOpacity="0.35"
        strokeWidth="1.1"
        strokeLinecap="round"
      />
    </svg>
  );
}

/** Hojita individual de marca para títulos alineados a la izquierda */
export function BrandLeafMark({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 26 22"
      fill="none"
      aria-hidden="true"
      className={`w-5 h-4 sm:w-6 sm:h-5 shrink-0 pointer-events-none select-none ${className}`}
    >
      <path
        d="M23 19C13 20 4 14 2 4C12 3 21 9 23 19Z"
        fill="#4e9453"
      />
      <path
        d="M5 7C11 11 16 14 21 18"
        stroke="#264d32"
        strokeOpacity="0.45"
        strokeWidth="1.3"
        strokeLinecap="round"
      />
    </svg>
  );
}

/** Hojita botánica limpia con trazo sutil para encabezados centrados */
export function HeadingLeafAccent({
  side,
  className = '',
}: {
  side: 'left' | 'right';
  className?: string;
}) {
  return (
    <div
      aria-hidden="true"
      className={`hidden sm:flex items-center gap-2 shrink-0 pointer-events-none select-none ${
        side === 'right' ? 'flex-row-reverse' : ''
      } ${className}`}
    >
      <span className="w-8 lg:w-12 h-[1.5px] rounded-full bg-forest-600/35" />
      <svg
        viewBox="0 0 26 22"
        fill="none"
        className={`w-5 h-4 ${side === 'right' ? '-scale-x-100' : ''}`}
      >
        <path
          d="M23 19C13 20 4 14 2 4C12 3 21 9 23 19Z"
          fill="#4e9453"
        />
        <path
          d="M5 7C11 11 16 14 21 18"
          stroke="#264d32"
          strokeOpacity="0.45"
          strokeWidth="1.3"
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
}

/** Paisaje ilustrado de granja 100 % responsive (proporción bloqueada: nunca se deforma ni recorta) */
export function SoftFarmHills({ className = '' }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none select-none overflow-hidden h-28 sm:h-36 lg:h-44 ${className}`}
    >
      {/* Capa base fluida de colinas suaves (se adapta a cualquier ancho sin distorsionar figuras) */}
      <svg
        viewBox="0 0 1440 160"
        preserveAspectRatio="none"
        className="absolute inset-0 w-full h-full block"
      >
        <path
          d="M0 78C210 38 420 52 660 92C900 130 1160 88 1440 52V160H0V78Z"
          fill="#d9ebd4"
        />
        <path
          d="M0 106C280 96 520 136 860 132C1120 129 1290 114 1440 120V160H0V106Z"
          fill="#8cc278"
        />
        <path
          d="M0 124C300 116 620 146 980 142C1190 140 1330 132 1440 138V160H0V124Z"
          fill="#5c9b53"
        />
      </svg>

      {/* Escena izquierda con proporción fija: arbustos orgánicos, gallina fiel a la referencia y cerco */}
      <svg
        viewBox="0 0 320 175"
        preserveAspectRatio="xMinYMax meet"
        className="absolute bottom-0 left-0 h-full w-auto max-w-[68%] sm:max-w-none block"
      >
        {/* Arbustos suaves al borde izquierdo */}
        <path
          d="M-6 142C4 120 18 110 30 114C38 100 52 98 62 110C70 108 79 114 84 126C92 126 98 134 102 146L-6 150Z"
          fill="#74b064"
        />
        <path
          d="M-6 148C8 132 22 128 34 134C44 124 58 126 68 138C76 136 84 142 88 152L-6 156Z"
          fill="#59974f"
        />

        {/* Silueta natural y fiel de gallina erguida mirando a la derecha */}
        <path
          d="M196 36 C198 31 203 31 205 35 C208 32 213 33 214 38 C216 38 219 40 218 44 L224 47 L218 49 C218 53 215 56 211 56 C209 58 206 58 205 55 C204 64 205 76 203 87 C199 103 189 117 174 124 C170 126 167 129 164 132 L170 147 C173 148 176 149 178 151 L167 151 L164 149 L158 135 C154 135 151 134 148 132 L152 145 C155 146 157 147 159 149 L147 148 L145 146 L142 131 C138 128 136 125 134 122 C118 117 107 107 102 95 C96 92 92 86 92 79 C87 77 85 72 87 67 C85 62 88 57 94 56 C100 54 107 56 113 60 C123 64 136 63 148 59 C161 55 172 47 180 39 C185 35 190 34 196 36 Z"
          fill="#264d32"
        />

        {/* Cerco de madera suave a la derecha de la gallina */}
        <g fill="#55924d">
          <rect x="218" y="114" width="6" height="34" rx="2.5" />
          <rect x="242" y="119" width="6" height="32" rx="2.5" />
          <rect x="266" y="124" width="6" height="30" rx="2.5" />
          <path d="M212 121 L278 134 L277 139 L211 126 Z" />
          <path d="M212 133 L278 146 L277 151 L211 138 Z" />
        </g>

        {/* Ladera frontal izquierda que asienta patas, arbustos y cerco */}
        <path
          d="M0 132 C85 138 175 150 285 162 L320 165 V175 H0 Z"
          fill="#5c9b53"
        />

        {/* Hojas nítidas en el primer plano esquina inferior izquierda */}
        <g fill="#264d32">
          <path d="M10 175 C2 158 6 140 20 128 C28 144 26 164 10 175 Z" />
          <path d="M20 175 C22 156 36 142 54 138 C52 158 38 172 20 175 Z" fill="#2f6c3d" />
          <path d="M28 175 C38 162 52 156 68 158 C58 172 42 176 28 175 Z" fill="#3f8048" />
        </g>
      </svg>

      {/* Montañas verdes derecha con proporción fija (no se estiran ni aplastan) */}
      <svg
        viewBox="0 0 380 165"
        preserveAspectRatio="xMaxYMax meet"
        className="hidden sm:block absolute bottom-0 right-0 h-full w-auto block"
      >
        <path
          d="M15 165 C85 112 142 62 214 64 C272 66 312 100 356 84 C368 80 375 74 380 70 V165 H15 Z"
          fill="#85bc72"
        />
        <path
          d="M132 165 C190 116 242 82 298 86 C336 89 360 108 380 98 V165 H132 Z"
          fill="#4e8f4d"
        />
        <path
          d="M225 165 C272 126 320 104 380 114 V165 H225 Z"
          fill="#2f6c3d"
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
        <path d="M26 42L18 36" stroke="#4e9453" strokeWidth="2.8" strokeLinecap="round" />
        <path d="M32 30L28 21" stroke="#FFB200" strokeWidth="2.8" strokeLinecap="round" />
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
        <path
          d="M72 46H78L82 64H104L108 51H80"
          stroke="#3b744d"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="85" cy="71" r="3" fill="#264d32" />
        <circle cx="101" cy="71" r="3" fill="#264d32" />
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
        <path d="M48 48L38 42" stroke="#4e9453" strokeWidth="2.8" strokeLinecap="round" />
        <path d="M134 46L144 40" stroke="#FFB200" strokeWidth="2.8" strokeLinecap="round" />
        <rect x="64" y="18" width="52" height="86" rx="11" fill="#264d32" />
        <rect x="69" y="25" width="42" height="70" rx="6" fill="#ffffff" />
        <rect x="83" y="21" width="14" height="2.4" rx="1.2" fill="#7ebc96" />
        <circle cx="90" cy="54" r="15" fill="#25D366" fillOpacity="0.18" />
        <circle cx="90" cy="54" r="11" fill="#264d32" />
        <path
          d="M85.5 54L88.5 57L95 50.5"
          stroke="#FFB200"
          strokeWidth="2.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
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
      <path
        d="M69 41L111 55"
        stroke="#FFB200"
        strokeWidth="5"
        strokeLinecap="round"
      />
      <path
        d="M140 20C132.8 20 127 25.8 127 33C127 42.5 140 54 140 54C140 54 153 42.5 153 33C153 25.8 147.2 20 140 20Z"
        fill="#264d32"
      />
      <circle cx="140" cy="33" r="5" fill="#FFB200" />
    </svg>
  );
}
