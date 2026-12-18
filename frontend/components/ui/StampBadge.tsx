import { Sprout } from 'lucide-react';

interface StampBadgeProps {
  variant?: 'light' | 'dark';
  className?: string;
}

export default function StampBadge({ variant = 'light', className = '' }: StampBadgeProps) {
  const isDark = variant === 'dark';
  const textColor = isDark ? '#F9F7F2' : '#264d32';
  const ringBg = isDark
    ? 'bg-forest-800/90 border-yolk-500/40'
    : 'bg-cream-100 border-forest-200 shadow-md';

  return (
    <div
      aria-label="Sello Granja Jara Amazonas"
      className={`relative w-24 h-24 sm:w-28 sm:h-28 rounded-full border-2 flex items-center justify-center select-none ${ringBg} ${className}`}
    >
      <svg
        viewBox="0 0 120 120"
        className="w-full h-full animate-spin-slow p-1"
        aria-hidden="true"
      >
        <defs>
          <path
            id={`stamp-circle-${variant}`}
            d="M 60, 60 m -42, 0 a 42,42 0 1,1 84,0 a 42,42 0 1,1 -84,0"
          />
        </defs>
        <text
          fill={textColor}
          fontSize="10.2"
          fontWeight="700"
          letterSpacing="2.4"
          className="font-sans uppercase"
        >
          <textPath href={`#stamp-circle-${variant}`} startOffset="0%">
            • GRANJA JARA • AMAZONAS • CRIANZA FAMILIAR
          </textPath>
        </text>
      </svg>

      <span className="absolute w-9 h-9 rounded-full bg-yolk-500 text-forest-900 flex items-center justify-center shadow-xs">
        <Sprout size={17} strokeWidth={2.3} />
      </span>
    </div>
  );
}
