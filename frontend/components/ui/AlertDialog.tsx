'use client';

import { useEffect, useId, useRef, type ReactNode } from 'react';
import { AlertTriangle, CheckCircle2, Info, Loader2, X } from 'lucide-react';

export type AlertDialogTone = 'danger' | 'warning' | 'primary';

interface AlertDialogProps {
  open: boolean;
  title: string;
  description: string;
  details?: ReactNode;
  confirmLabel: string;
  cancelLabel?: string;
  tone?: AlertDialogTone;
  busy?: boolean;
  onConfirm: () => void | Promise<void>;
  onCancel: () => void;
}

const FOCUSABLE_SELECTOR =
  'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

export default function AlertDialog({
  open,
  title,
  description,
  details,
  confirmLabel,
  cancelLabel = 'Cancelar',
  tone = 'danger',
  busy = false,
  onConfirm,
  onCancel,
}: AlertDialogProps) {
  const baseId = useId();
  const titleId = `${baseId}-title`;
  const descId = `${baseId}-desc`;
  const dialogRef = useRef<HTMLDivElement>(null);
  const cancelBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    const prevFocused = document.activeElement as HTMLElement | null;
    document.body.style.overflow = 'hidden';

    // Enfocar botón cancelar por seguridad en acciones destructivas
    cancelBtnRef.current?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !busy) {
        onCancel();
        return;
      }
      if (e.key === 'Tab' && dialogRef.current) {
        const focusables = Array.from(
          dialogRef.current.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)
        );
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
      prevFocused?.focus();
    };
  }, [open, busy, onCancel]);

  if (!open) return null;

  const toneStyles =
    tone === 'danger'
      ? {
          iconWrap: 'bg-red-50 text-red-600 border-red-200/80',
          confirmBtn:
            'bg-red-600 hover:bg-red-700 text-white shadow-[0_8px_18px_-8px_rgba(220,38,38,0.45)]',
          Icon: AlertTriangle,
        }
      : tone === 'warning'
      ? {
          iconWrap: 'bg-amber-50 text-amber-700 border-amber-200/80',
          confirmBtn:
            'bg-yolk-500 hover:bg-yolk-600 text-forest-900 shadow-vibrant',
          Icon: Info,
        }
      : {
          iconWrap: 'bg-forest-50 text-forest-900 border-forest-200/80',
          confirmBtn: 'bg-forest-900 hover:bg-forest-800 text-white shadow-soft',
          Icon: CheckCircle2,
        };

  const Icon = toneStyles.Icon;

  return (
    <div
      role="alertdialog"
      aria-modal="true"
      aria-labelledby={titleId}
      aria-describedby={descId}
      onClick={() => {
        if (!busy) onCancel();
      }}
      className="fixed inset-0 z-[110] bg-earth-900/55 backdrop-blur-[3px] p-4 flex items-center justify-center animate-backdrop-in"
    >
      <div
        ref={dialogRef}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[420px] rounded-[26px] bg-white border border-stone-200/90 shadow-2xl p-6 space-y-5 animate-popover relative"
      >
        <button
          type="button"
          disabled={busy}
          onClick={onCancel}
          aria-label="Cerrar diálogo"
          className="absolute top-4 right-4 w-9 h-9 rounded-full text-stone-400 hover:text-stone-700 hover:bg-stone-100 disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center cursor-pointer transition-colors"
        >
          <X size={16} />
        </button>

        <div className="flex items-start gap-3.5 pr-7">
          <span
            className={`w-11 h-11 rounded-2xl border flex items-center justify-center shrink-0 ${toneStyles.iconWrap}`}
          >
            <Icon size={21} strokeWidth={2.2} />
          </span>
          <div className="space-y-1.5 min-w-0">
            <h2
              id={titleId}
              className="font-serif text-xl font-bold text-forest-900 leading-snug"
            >
              {title}
            </h2>
            <p id={descId} className="text-sm text-stone-600 leading-relaxed text-justify">
              {description}
            </p>
          </div>
        </div>

        {details && (
          <div className="rounded-2xl bg-cream-100 border border-stone-200/80 px-4 py-3 text-xs text-stone-700 space-y-1">
            {details}
          </div>
        )}

        <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2.5 pt-1">
          <button
            ref={cancelBtnRef}
            type="button"
            disabled={busy}
            onClick={onCancel}
            className="min-h-[44px] px-4 rounded-xl bg-cream-100 hover:bg-cream-200 border border-stone-200 text-stone-700 text-sm font-bold cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed transition-[transform,background-color] duration-150 active:scale-[0.97]"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={() => void onConfirm()}
            className={`min-h-[44px] px-5 rounded-xl text-sm font-bold inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed transition-[transform,background-color] duration-150 active:scale-[0.97] ${toneStyles.confirmBtn}`}
          >
            {busy && <Loader2 size={15} className="animate-spin" />}
            <span>{busy ? 'Procesando...' : confirmLabel}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
