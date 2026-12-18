import { useId } from 'react';
import { Sprout } from 'lucide-react';

interface StampBadgeProps {
  variant?: 'light' | 'dark';
  className?: string;
}

export default function StampBadge({ variant = 'light', className = '' }: StampBadgeProps) {
  const pathId = useId();
  const isDark = variant === 'dark';
  const textColor = isDark ? '#F9F7F2' : '#264d32';
  const ringBg = isDark
    ? 'bg-forest-800/95 border-yolk-500/45 shadow-lg'
    : 'bg-cream-100 border-forest-200 shadow-md';

  return (
    <div
      role="img"
      aria-label="Sello Granja Jara Amazonas Perú"
      className={`w-24 h-24 sm:w-28 sm:h-28 rounded-full border-2 select-none ${ringBg} ${className}`}
    >
      <div className="relative w-full h-full flex items-center justify-center">
        <svg
          viewBox="0 0 120 120"
          className="w-full h-full animate-spin-slow p-1"
          aria-hidden="true"
        >
          <defs>
            <path
              id={pathId}
              d="M 60, 60 m -43, 0 a 43,43 0 1,1 86,0 a 43,43 0 1,1 -86,0"
            />
          </defs>
          <text
            fill={textColor}
            fontSize="9.2"
            fontWeight="700"
            letterSpacing="2.8"
            textLength="258"
            className="font-sans uppercase"
          >
            <textPath href={`#${pathId}`} startOffset="0%">
              GRANJA JARA • AMAZONAS • PERÚ •&#160;
            </textPath>
          </text>
        </svg>

        <span className="absolute w-9 h-9 rounded-full bg-yolk-500 text-forest-900 flex items-center justify-center shadow-xs">
          <Sprout size={17} strokeWidth={2.3} />
        </span>
      </div>
    </div>
  );
}
