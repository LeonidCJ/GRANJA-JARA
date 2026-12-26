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
      {/* Capa base lejana fluida */}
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
      </svg>

      {/* Montañas suaves de Amazonas a la derecha (detrás de la ladera frontal para fusión sin costuras) */}
      <svg
        viewBox="0 0 560 175"
        preserveAspectRatio="xMaxYMax meet"
        className="hidden sm:block absolute bottom-0 right-0 h-full w-auto block"
      >
        <path
          d="M30 175 C115 112 185 68 275 74 C355 80 430 42 510 56 C535 60 550 66 560 72 V175 H30 Z"
          fill="#c4e2be"
        />
        <path
          d="M150 175 C225 118 295 82 375 88 C445 94 505 74 560 92 V175 H150 Z"
          fill="#7bb56c"
        />
        <path
          d="M295 175 C360 126 430 100 505 110 C530 113 548 118 560 124 V175 H295 Z"
          fill="#4b8c4c"
        />
      </svg>

      {/* Ladera frontal continua a todo el ancho (funde sin cortes con las montañas) */}
      <svg
        viewBox="0 0 1440 160"
        preserveAspectRatio="none"
        className="absolute inset-0 w-full h-full block"
      >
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

        {/* Silueta natural y esbelta de gallina erguida mirando a la derecha (sin joroba en el cuello) */}
        <path
          d="M198 37 C200 32 204 32 206 36 C209 33 213 34 214 39 C216 39 218 41 217 45 L223 47 L217 49 C217 53 214 55 210 55 C208 57 206 57 205 54 C204 63 205 75 203 86 C199 102 189 116 174 123 C170 125 166 128 163 131 L168 147 C171 148 174 149 176 151 L165 150 L163 148 L158 134 C154 134 150 133 147 131 L150 145 C153 146 155 147 157 149 L146 148 L144 146 L142 130 C138 127 136 124 134 121 C118 116 107 106 102 94 C96 91 92 85 92 78 C87 76 85 71 87 66 C85 61 88 56 94 55 C100 53 107 55 113 59 C125 64 141 64 154 60 C169 55 182 47 192 38 C194 36 196 36 198 37 Z"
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
