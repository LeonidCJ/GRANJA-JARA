import { Sprout } from 'lucide-react';

export default function Loading() {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Cargando sección"
      className="min-h-[65vh] bg-cream-100 flex flex-col items-center justify-center gap-4 px-4 pt-20"
    >
      <div className="relative flex items-center justify-center">
        <span
          aria-hidden="true"
          className="w-14 h-14 rounded-full border-2 border-forest-900/15 border-t-yolk-500 animate-spin"
        />
        <span className="absolute w-9 h-9 rounded-xl bg-forest-900 text-yolk-500 flex items-center justify-center">
          <Sprout size={18} strokeWidth={2.2} aria-hidden="true" />
        </span>
      </div>
      <p className="text-xs font-semibold uppercase tracking-widest text-forest-900/75">
        Cargando...
      </p>
    </div>
  );
}
