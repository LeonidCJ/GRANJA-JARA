import { Bird } from 'lucide-react';

interface SectionHeadingProps {
  eyebrow: string;
  title: string;
  /** Palabra(s) en cursiva con contraste de peso */
  accent?: string;
  subtitle?: string;
  watermark?: boolean;
}

export function BurstStrokes({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 36 36"
      fill="none"
      aria-hidden="true"
      className={`w-7 h-7 pointer-events-none select-none ${className}`}
    >
      <path
        d="M8 22L3 18"
        stroke="#FFB200"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <path
        d="M14 14L8 7"
        stroke="#FFB200"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <path
        d="M23 10L21 3"
        stroke="#FFB200"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </svg>
  );
}

export default function SectionHeading({
  eyebrow,
  title,
  accent,
  subtitle,
  watermark = false,
}: SectionHeadingProps) {
  return (
    <div className="relative text-center max-w-xl mx-auto space-y-1.5 py-2">
      {watermark && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 flex items-center justify-center -z-0"
        >
          <Bird
            size={104}
            strokeWidth={1}
            className="text-forest-900/[0.06] -translate-y-1"
          />
        </div>
      )}

      <p className="relative z-10 text-xs font-semibold uppercase tracking-widest text-yolk-600">
        {eyebrow}
      </p>
      <h2 className="relative z-10 text-2xl sm:text-3xl lg:text-4xl font-serif font-bold text-forest-900">
        {title}
        {accent && (
          <>
            {' '}
            <span className="font-medium italic text-forest-700">{accent}</span>
          </>
        )}
      </h2>
      {subtitle && (
        <p className="relative z-10 text-sm sm:text-base text-stone-600 pt-0.5">
          {subtitle}
        </p>
      )}
    </div>
  );
}
