interface SectionHeadingProps {
  /** Conservado opcional por compatibilidad; la jerarquía editorial prioriza el título directo */
  eyebrow?: string;
  title: string;
  /** Palabra(s) en cursiva con contraste de peso */
  accent?: string;
  subtitle?: string;
}

export function BurstStrokes({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 36 36"
      fill="none"
      aria-hidden="true"
      className={`w-7 h-7 pointer-events-none select-none ${className}`}
    >
      <path d="M8 22L3 18" stroke="#FFB200" strokeWidth="3" strokeLinecap="round" />
      <path d="M14 14L8 7" stroke="#FFB200" strokeWidth="3" strokeLinecap="round" />
      <path d="M23 10L21 3" stroke="#FFB200" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

export default function SectionHeading({
  title,
  accent,
  subtitle,
}: SectionHeadingProps) {
  return (
    <div className="relative text-center max-w-3xl mx-auto space-y-2.5 pt-2 pb-1">
      <h2 className="text-3xl sm:text-4xl lg:text-5xl font-serif font-bold text-forest-900 text-balance">
        {title}
        {accent && (
          <>
            {' '}
            <span className="font-medium italic text-forest-700">{accent}</span>
          </>
        )}
      </h2>
      {subtitle && (
        <p className="text-sm sm:text-base text-stone-600 max-w-xl mx-auto leading-relaxed text-balance">
          {subtitle}
        </p>
      )}
    </div>
  );
}
