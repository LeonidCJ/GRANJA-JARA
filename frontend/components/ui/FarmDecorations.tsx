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

/** Paisaje ilustrado de granja: montañas verdes de Amazonas, cerco de madera y silueta de gallina */
export function SoftFarmHills({ className = '' }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none select-none overflow-hidden ${className}`}
    >
      <svg
        viewBox="0 0 1440 175"
        preserveAspectRatio="xMidYMax slice"
        className="w-full h-28 sm:h-36 lg:h-40 block"
      >
        {/* Capa lejana: cerros suaves de Amazonas */}
        <path
          d="M0 112C150 64 290 68 430 108C590 146 760 144 920 102C1050 66 1160 44 1270 62C1345 74 1398 52 1440 38V175H0V112Z"
          fill="#d8ecd5"
        />

        {/* Montañas verdes derecha (referencia paisaje Amazonas) */}
        <path
          d="M980 175C1055 124 1120 76 1198 78C1265 80 1315 112 1372 96C1404 87 1425 76 1440 68V175H980Z"
          fill="#85bc72"
        />
        <path
          d="M1155 175C1215 130 1272 94 1335 98C1380 101 1412 122 1440 110V175H1155Z"
          fill="#4e8f4d"
        />
        <path
          d="M1265 175C1315 138 1368 116 1440 124V175H1265Z"
          fill="#2f6c3d"
        />

        {/* Colina media izquierda con arbustos */}
        <path
          d="M0 98C95 92 215 112 340 138C455 162 560 166 680 156V175H0V98Z"
          fill="#a9d396"
        />
        <circle cx="48" cy="108" r="20" fill="#7ab369" />
        <circle cx="80" cy="114" r="16" fill="#6aa65c" />
        <circle cx="24" cy="118" r="18" fill="#5e9b52" />

        {/* Cerco de madera sobre la ladera izquierda */}
        <g fill="#5a9451">
          <rect x="242" y="106" width="5" height="30" rx="2" />
          <rect x="266" y="111" width="5" height="29" rx="2" />
          <rect x="290" y="116" width="5" height="28" rx="2" />
          <rect x="314" y="121" width="5" height="27" rx="2" />
          <path d="M238 113L323 128L322 132L237 117Z" />
          <path d="M238 124L323 139L322 143L237 128Z" />
        </g>

        {/* Silueta orgánica de gallina ornamental sobre la colina izquierda */}
        <g transform="translate(132 56) scale(0.95)" fill="#264d32">
          {/* Cuerpo, cola y pecho */}
          <path d="M18 35C11 32 7 25 10 19C13 18 17 20 21 23C29 21 41 21 51 17C57 14 61 9 64 5C65 3 68 2 70 4C72 3 74 4 74 7C77 8 79 11 78 14L82 16L77 18C77 21 75 23 72 24C71 34 71 45 64 54C56 64 42 66 30 62C19 58 14 48 16 39C14 38 16 36 18 35Z" />
          {/* Patas firmes sobre la colina */}
          <path
            d="M42 61L39 74M39 74L33 75M39 74L44 76M53 60L56 74M56 74L51 76M56 74L62 76"
            stroke="#264d32"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>

        {/* Ladera frontal en primer plano unificando izquierda y derecha */}
        <path
          d="M0 124C165 118 310 146 510 158C740 172 980 156 1190 144C1300 138 1380 140 1440 146V175H0V124Z"
          fill="#5c9b53"
          fillOpacity="0.88"
        />
        <path
          d="M0 146C220 138 460 166 760 166C1040 166 1260 150 1440 158V175H0V146Z"
          fill="#264d32"
          fillOpacity="0.16"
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
