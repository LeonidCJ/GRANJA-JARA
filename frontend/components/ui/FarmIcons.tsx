import React from 'react';
import { Egg, Bird, Sparkles, Sprout, Thermometer } from 'lucide-react';

export type ProductIconType = 'huevo-fertil' | 'huevo-consumo' | 'pollito' | 'gallina' | 'incubadora';

interface ProductIllustrationProps {
  type: ProductIconType;
  size?: 'md' | 'lg';
}

export function ProductIllustration({ type, size = 'md' }: ProductIllustrationProps) {
  const iconSize = size === 'lg' ? 76 : 52;

  if (type === 'huevo-fertil') {
    return (
      <div className="w-28 h-28 sm:w-32 sm:h-32 rounded-full bg-yolk-500/15 border border-yolk-500/35 flex items-center justify-center shadow-inner">
        <div className="relative">
          <Egg size={iconSize} strokeWidth={1.5} className="text-forest-900" />
          <span className="absolute -top-2 -right-2 w-7 h-7 rounded-full bg-yolk-500 text-forest-900 flex items-center justify-center shadow-sm">
            <Sparkles size={14} strokeWidth={2.2} />
          </span>
        </div>
      </div>
    );
  }

  if (type === 'huevo-consumo') {
    return (
      <div className="w-28 h-28 sm:w-32 sm:h-32 rounded-full bg-forest-900/8 border border-forest-900/15 flex items-center justify-center shadow-inner">
        <div className="relative flex items-end">
          <Egg size={iconSize} strokeWidth={1.5} className="text-forest-900" />
          <span className="absolute -bottom-1 -right-2 w-7 h-7 rounded-full bg-forest-900 text-yolk-500 flex items-center justify-center shadow-sm">
            <Sprout size={14} strokeWidth={2.2} />
          </span>
        </div>
      </div>
    );
  }

  if (type === 'pollito') {
    return (
      <div className="w-28 h-28 sm:w-32 sm:h-32 rounded-full bg-yolk-500/20 border border-yolk-500/40 flex items-center justify-center shadow-inner">
        <Bird size={iconSize} strokeWidth={1.5} className="text-forest-900" />
      </div>
    );
  }

  if (type === 'incubadora') {
    return (
      <div className="w-28 h-28 sm:w-32 sm:h-32 rounded-full bg-yolk-500/15 border border-yolk-500/40 flex items-center justify-center shadow-inner">
        <div className="relative">
          <Thermometer size={iconSize} strokeWidth={1.5} className="text-forest-900" />
          <span className="absolute -bottom-1 -right-2 w-7 h-7 rounded-full bg-yolk-500 text-forest-900 flex items-center justify-center shadow-sm">
            <Egg size={14} strokeWidth={2.2} />
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className="w-28 h-28 sm:w-32 sm:h-32 rounded-full bg-forest-900 text-cream-100 border-4 border-yolk-500/50 flex items-center justify-center shadow-soft">
      <Bird size={iconSize} strokeWidth={1.5} className="text-yolk-500" />
    </div>
  );
}

/** Emblema editorial para el Hero principal */
export function HeroFarmEmblem() {
  return (
    <div className="relative w-full h-full flex flex-col items-center justify-center p-6 sm:p-10 text-center">
      <div className="absolute w-52 h-52 sm:w-72 sm:h-72 rounded-full border border-yolk-500/20"></div>
      <div className="absolute w-72 h-72 sm:w-96 sm:h-96 rounded-full border border-white/10"></div>

      <svg
        viewBox="0 0 180 180"
        className="w-36 h-36 sm:w-52 sm:h-52 relative z-10 drop-shadow-xl"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <circle cx="90" cy="94" r="58" fill="#FFB200" fillOpacity="0.14" />
        <path
          d="M90 26C66 26 46 66 46 102C46 131 65.5 152 90 152C114.5 152 134 131 134 102C134 66 114 26 90 26Z"
          fill="#F9F7F2"
          stroke="#FFB200"
          strokeWidth="3.5"
        />
        <circle cx="90" cy="106" r="24" fill="#FFB200" />
        <path
          d="M80 97C83 93 88 91 93 92"
          stroke="#FDFCFB"
          strokeWidth="3.5"
          strokeLinecap="round"
        />
        <path
          d="M90 26C90 18 96 12 106 12C105 22 99 28 90 26Z"
          fill="#FFB200"
        />
        <path
          d="M90 26C90 19 84 14 75 15C76 23 82 28 90 26Z"
          fill="#7ebc96"
        />
      </svg>

      <div className="relative z-10 mt-4 sm:mt-6 space-y-1">
        <p className="text-yolk-500 text-xs font-bold uppercase tracking-widest">
          Crianza Familiar
        </p>
        <p className="font-serif text-white text-xl sm:text-2xl">
          Entorno Tranquilo
        </p>
      </div>
    </div>
  );
}

/** Emblema de ave de raza Brahma para secciones editoriales */
export function BrahmaBirdEmblem({ dark = true }: { dark?: boolean }) {
  return (
    <div className="relative w-full h-full flex flex-col items-center justify-center p-8 sm:p-10 text-center">
      <div
        className={`absolute w-48 h-48 sm:w-64 sm:h-64 rounded-full border ${
          dark ? 'border-yolk-500/20' : 'border-forest-900/10'
        }`}
      ></div>
      <div
        className={`w-32 h-32 sm:w-40 sm:h-40 rounded-full flex items-center justify-center shadow-lg relative z-10 animate-float-slow ${
          dark
            ? 'bg-forest-800 border-2 border-yolk-500/40'
            : 'bg-forest-900 border-4 border-yolk-500/60'
        }`}
      >
        <Bird size={68} strokeWidth={1.4} className="text-yolk-500 sm:w-[84px] sm:h-[84px]" />
      </div>
      <div className="relative z-10 mt-6 space-y-1">
        <p
          className={`text-xs font-bold uppercase tracking-widest ${
            dark ? 'text-yolk-500' : 'text-yolk-600'
          }`}
        >
          5 líneas de color
        </p>
        <p
          className={`font-serif text-xl sm:text-2xl ${
            dark ? 'text-white' : 'text-forest-900'
          }`}
        >
          Raza Brahma
        </p>
      </div>
    </div>
  );
}

/** Emblema de Granja / Casa de Campo para Nosotros */
export function FarmHouseEmblem() {
  return (
    <div className="relative w-full h-full flex flex-col items-center justify-center p-8 sm:p-10 text-center bg-forest-900">
      <div className="absolute w-56 h-56 sm:w-72 sm:h-72 rounded-full bg-yolk-500/10 blur-2xl"></div>
      <svg
        viewBox="0 0 180 180"
        className="w-40 h-40 sm:w-48 sm:h-48 relative z-10 animate-float-slow"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <circle cx="128" cy="54" r="18" fill="#FFB200" fillOpacity="0.9" />
        <path
          d="M36 96L90 48L144 96"
          stroke="#FFB200"
          strokeWidth="4.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M48 86V144H132V86"
          stroke="#F9F7F2"
          strokeWidth="4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <rect
          x="74"
          y="102"
          width="32"
          height="42"
          rx="3"
          stroke="#FFB200"
          strokeWidth="3"
        />
        <path d="M74 102L106 144M106 102L74 144" stroke="#FFB200" strokeWidth="2.5" />
        <path
          d="M24 146C52 134 128 134 156 146"
          stroke="#7ebc96"
          strokeWidth="4"
          strokeLinecap="round"
        />
      </svg>
      <div className="relative z-10 mt-5 space-y-1">
        <p className="text-yolk-500 text-xs font-bold uppercase tracking-widest">
          Proyecto Familiar
        </p>
        <p className="font-serif text-white text-xl sm:text-2xl">
          Granja Jara
        </p>
      </div>
    </div>
  );
}
