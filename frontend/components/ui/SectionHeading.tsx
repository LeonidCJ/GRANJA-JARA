interface SectionHeadingProps {
  /** Conservado opcional por compatibilidad */
  eyebrow?: string;
  title: string;
  /** Segunda parte del título (sin cursiva forzada) */
  accent?: string;
  subtitle?: string;
  align?: 'center' | 'left';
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
  align = 'center',
}: SectionHeadingProps) {
  const isLeft = align === 'left';

  return (
    <div
      className={`relative space-y-2.5 pt-1 pb-1 ${
        isLeft ? 'text-left max-w-2xl' : 'text-center max-w-3xl mx-auto'
      }`}
    >
      <h2 className="text-3xl sm:text-4xl lg:text-[2.75rem] font-serif font-bold text-forest-900 text-balance leading-[1.12]">
        {title}
        {accent ? ` ${accent}` : ''}
      </h2>
      {subtitle && (
        <p
          className={`text-sm sm:text-base text-stone-600 leading-relaxed text-balance ${
            isLeft ? 'max-w-xl' : 'max-w-xl mx-auto'
          }`}
        >
          {subtitle}
        </p>
      )}
    </div>
  );
}
