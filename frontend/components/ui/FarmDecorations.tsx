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

/** Paisaje ilustrado de granja: montañas verdes de Amazonas, arbustos orgánicos, cerco y silueta de gallina */
export function SoftFarmHills({ className = '' }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none select-none overflow-hidden ${className}`}
    >
      <svg
        viewBox="0 0 1440 185"
        preserveAspectRatio="xMidYMax slice"
        className="w-full h-28 sm:h-36 lg:h-44 block"
      >
        {/* Capa lejana: cerros suaves de Amazonas */}
        <path
          d="M0 118C155 68 300 72 440 112C600 150 765 148 925 106C1055 70 1165 48 1275 66C1348 78 1400 56 1440 42V185H0V118Z"
          fill="#d8ecd5"
        />

        {/* Montañas verdes derecha en capas */}
        <path
          d="M975 185C1052 130 1118 80 1198 82C1265 84 1316 116 1372 100C1404 91 1426 80 1440 72V185H975Z"
          fill="#85bc72"
        />
        <path
          d="M1152 185C1214 136 1270 100 1335 104C1380 107 1412 128 1440 116V185H1152Z"
          fill="#4e8f4d"
        />
        <path
          d="M1262 185C1314 144 1368 122 1440 130V185H1262Z"
          fill="#2f6c3d"
        />

        {/* Colina media izquierda */}
        <path
          d="M0 102C100 96 225 116 355 142C470 166 575 170 700 160V185H0V102Z"
          fill="#a9d396"
        />

        {/* Arbusto orgánico natural ondulado (sin círculos geométricos) */}
        <path
          d="M-6 132C4 114 18 106 32 110C40 94 58 88 74 96C84 92 98 98 104 112C116 112 126 120 130 134L-6 140Z"
          fill="#70aa62"
        />
        <path
          d="M-6 140C8 124 24 120 38 124C50 112 68 112 80 124C92 120 104 126 110 138L-6 146Z"
          fill="#55924d"
        />

        {/* Cerco de madera inclinado siguiendo la ladera */}
        <g fill="#538d4c">
          <rect x="268" y="114" width="5" height="30" rx="2" />
          <rect x="292" y="119" width="5" height="29" rx="2" />
          <rect x="316" y="124" width="5" height="28" rx="2" />
          <rect x="340" y="129" width="5" height="27" rx="2" />
          <path d="M264 121L349 136L348 140L263 125Z" />
          <path d="M264 132L349 147L348 151L263 136Z" />
        </g>

        {/* Silueta orgánica y reconocible de gallina ornamental (cresta, pico, barbilla, cola en abanico y patas) */}
        <g transform="translate(154 62) scale(0.86)" fill="#264d32">
          {/* Cresta de 3 picos sobre la cabeza */}
          <path d="M68 14C66 8 69 4 73 7C74 2 79 2 80 8C83 5 87 7 85 13Z" />
          {/* Cuerpo completo: cola plumosa en abanico + lomo curvo + cabeza + pico + barbilla + pecho */}
          <path d="M24 38C14 33 6 24 4 15C10 15 15 19 19 23C14 16 13 9 16 4C21 7 25 14 27 21C25 14 27 8 31 5C34 10 35 18 34 25C43 26 52 24 59 19C63 16 65 12 69 10C75 8 82 10 86 15L94 18L87 22C87 26 84 29 81 29C80 32 77 33 75 30C76 38 75 48 68 57C59 68 43 70 30 65C20 61 14 52 16 43C18 41 21 39 24 38Z" />
          {/* Patas firmes con dedos sobre la ladera */}
          <path
            d="M44 64L40 79M40 79L32 80M40 79L42 82M40 79L47 80M56 64L59 79M59 79L52 80M59 79L61 82M59 79L67 80"
            stroke="#264d32"
            strokeWidth="3.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>

        {/* Ladera frontal en primer plano que cubre hasta el borde inferior sin rendijas */}
        <path
          d="M0 132C165 126 310 152 510 162C740 174 980 158 1190 148C1300 142 1380 144 1440 150V185H0V132Z"
          fill="#5c9b53"
        />
        <path
          d="M0 154C220 146 460 170 760 170C1040 170 1260 156 1440 162V185H0V154Z"
          fill="#264d32"
          fillOpacity="0.2"
        />

        {/* Hojitas nítidas en el primer plano izquierdo */}
        <g fill="#2f6c3d">
          <path d="M22 178C12 160 16 142 32 132C40 148 36 168 22 178Z" />
          <path d="M28 180C32 162 46 150 64 148C60 166 46 178 28 180Z" fill="#3f8048" />
          <path d="M12 182C0 170 -2 154 6 140C18 152 20 168 12 182Z" fill="#264d32" />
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
