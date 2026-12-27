'use client';

import { useEffect, useId, useRef, useState } from 'react';
import {
  AlertCircle,
  Bug,
  CheckCircle2,
  HelpCircle,
  Lightbulb,
  Loader2,
  Send,
  X,
} from 'lucide-react';
import { submitSiteFeedback } from '@/lib/supabase';
import type { SiteFeedbackKind } from '@/lib/types';

interface FeedbackModalProps {
  open: boolean;
  onClose: () => void;
  defaultContact?: string;
}

const FEEDBACK_KINDS: Array<{
  id: SiteFeedbackKind;
  label: string;
  placeholder: string;
  icon: typeof Bug;
}> = [
  {
    id: 'problema',
    label: 'Problema técnico',
    placeholder: 'Ej: Al instalar la app en Opera o al confirmar un pedido me apareció...',
    icon: Bug,
  },
  {
    id: 'sugerencia',
    label: 'Sugerencia',
    placeholder: 'Ej: Me gustaría que en el catálogo o en el seguimiento aparezca...',
    icon: Lightbulb,
  },
  {
    id: 'duda',
    label: 'Duda',
    placeholder: 'Ej: Tengo una consulta sobre cómo funcionan las cotizaciones o envíos...',
    icon: HelpCircle,
  },
];

export default function FeedbackModal({
  open,
  onClose,
  defaultContact = '',
}: FeedbackModalProps) {
  const baseId = useId();
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  const [kind, setKind] = useState<SiteFeedbackKind>('problema');
  const [message, setMessage] = useState('');
  const [contact, setContact] = useState(defaultContact);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    const prevFocused = document.activeElement as HTMLElement | null;
    document.body.style.overflow = 'hidden';
    closeBtnRef.current?.focus();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
        return;
      }
      if (e.key === 'Tab' && dialogRef.current) {
        const focusables = Array.from(
          dialogRef.current.querySelectorAll<HTMLElement>(
            'button:not([disabled]), [href], input:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
          )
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

    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
      prevFocused?.focus();
    };
  }, [open, onClose]);

  if (!open) return null;

  const activeKind = FEEDBACK_KINDS.find((k) => k.id === kind) ?? FEEDBACK_KINDS[0];
  const trimmedLen = message.trim().length;

  const handleClose = () => {
    setError(null);
    setSent(false);
    onClose();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (trimmedLen < 5) {
      setError('Cuéntanos un poco más (mínimo 5 caracteres).');
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      await submitSiteFeedback({
        kind,
        message,
        contactInfo: contact || defaultContact,
      });
      setSent(true);
      setMessage('');
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'No pudimos enviar tu mensaje. Intenta nuevamente.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[95] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby={`${baseId}-title`}
    >
      <div
        aria-hidden="true"
        onClick={handleClose}
        className="fixed inset-0 bg-black/55 backdrop-blur-[2px] animate-backdrop-in"
      />

      <div
        ref={dialogRef}
        className="relative z-10 w-full max-w-md bg-white rounded-[26px] border border-stone-200 shadow-2xl overflow-hidden animate-popover"
      >
        {/* Cabecera */}
        <div className="bg-forest-900 text-white px-5 py-4 flex items-center justify-between gap-3">
          <div>
            <h2 id={`${baseId}-title`} className="font-serif text-lg font-bold leading-tight">
              Reportar problema o sugerencia
            </h2>
            <p className="text-xs text-sage-200 mt-0.5">
              Ayúdanos a mejorar la web y app de Granja Jara
            </p>
          </div>
          <button
            ref={closeBtnRef}
            type="button"
            onClick={handleClose}
            aria-label="Cerrar ventana"
            className="w-9 h-9 rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer transition-colors shrink-0"
          >
            <X size={17} />
          </button>
        </div>

        {/* Cuerpo */}
        <div className="p-5 sm:p-6">
          {sent ? (
            <div className="text-center space-y-4 py-3">
              <span className="w-12 h-12 mx-auto rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-700 flex items-center justify-center">
                <CheckCircle2 size={24} />
              </span>
              <div className="space-y-1.5">
                <h3 className="font-serif text-xl font-bold text-forest-900">
                  ¡Gracias por avisarnos!
                </h3>
                <p className="text-xs sm:text-sm text-stone-600 leading-relaxed text-justify">
                  Recibimos tu mensaje en nuestro panel y lo revisaremos pronto. Si dejaste tu WhatsApp o correo, te responderemos en cuanto lo solucionemos.
                </p>
              </div>
              <div className="flex items-center justify-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setSent(false)}
                  className="min-h-[42px] px-4 py-2 rounded-xl bg-cream-100 hover:bg-cream-200 border border-stone-200 text-forest-900 text-xs font-bold cursor-pointer transition-colors"
                >
                  Enviar otro
                </button>
                <button
                  type="button"
                  onClick={handleClose}
                  className="btn-sheen min-h-[42px] px-5 py-2 rounded-xl bg-forest-900 hover:bg-forest-800 text-white text-xs font-bold cursor-pointer"
                >
                  Cerrar
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Tipo de mensaje */}
              <div className="space-y-1.5">
                <span className="block text-xs font-bold text-forest-900">
                  ¿Sobre qué nos escribes?
                </span>
                <div className="grid grid-cols-3 gap-2">
                  {FEEDBACK_KINDS.map((item) => {
                    const Icon = item.icon;
                    const active = kind === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        aria-pressed={active}
                        onClick={() => setKind(item.id)}
                        className={`p-2.5 rounded-xl border text-center flex flex-col items-center gap-1 transition-[transform,background-color,border-color,color] duration-150 active:scale-[0.97] cursor-pointer ${
                          active
                            ? 'bg-forest-900 text-white border-forest-900'
                            : 'bg-cream-100 text-stone-700 border-stone-200 hover:border-forest-300'
                        }`}
                      >
                        <Icon
                          size={15}
                          className={active ? 'text-yolk-500' : 'text-forest-800'}
                        />
                        <span className="text-[11px] font-bold leading-tight">{item.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {error && (
                <div className="rounded-xl bg-red-50 border border-red-200 p-3 text-xs text-red-800 flex items-start gap-2">
                  <AlertCircle size={14} className="shrink-0 mt-0.5" />
                  <span>{error}</span>
                </div>
              )}

              {/* Mensaje */}
              <div className="space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <label htmlFor={`${baseId}-msg`} className="text-xs font-bold text-forest-900">
                    Cuéntanos qué pasó o qué mejorarías *
                  </label>
                  <span className="text-[11px] text-stone-400 tabular-nums">
                    {message.length}/1500
                  </span>
                </div>
                <textarea
                  id={`${baseId}-msg`}
                  required
                  minLength={5}
                  maxLength={1500}
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder={activeKind.placeholder}
                  className="w-full bg-cream-100 border border-stone-200 px-3.5 py-2.5 rounded-xl focus:border-forest-900 focus:bg-white outline-none text-sm text-stone-800 resize-none leading-relaxed"
                />
              </div>

              {/* Contacto opcional */}
              <div className="space-y-1">
                <label htmlFor={`${baseId}-contact`} className="block text-xs font-bold text-forest-900">
                  WhatsApp o correo para responderte (opcional)
                </label>
                <input
                  id={`${baseId}-contact`}
                  type="text"
                  maxLength={160}
                  value={contact}
                  onChange={(e) => setContact(e.target.value)}
                  placeholder="Ej: 942 815 304 o tu correo"
                  className="w-full min-h-[42px] bg-cream-100 border border-stone-200 px-3.5 py-2 rounded-xl focus:border-forest-900 focus:bg-white outline-none text-sm text-stone-800"
                />
              </div>

              <p className="text-[11px] text-stone-500 leading-relaxed">
                Adjuntamos automáticamente la ruta actual y tu navegador para poder reproducir y corregir cualquier fallo más rápido.
              </p>

              <div className="flex items-center justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={handleClose}
                  className="min-h-[42px] px-4 py-2 rounded-xl bg-cream-100 hover:bg-cream-200 border border-stone-200 text-stone-700 text-xs font-bold cursor-pointer transition-colors"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={submitting || trimmedLen < 5}
                  className="btn-sheen min-h-[42px] px-5 py-2 rounded-xl bg-forest-900 hover:bg-forest-800 disabled:opacity-55 disabled:cursor-not-allowed text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  {submitting ? (
                    <Loader2 size={14} className="animate-spin text-yolk-500" />
                  ) : (
                    <Send size={14} className="text-yolk-500" />
                  )}
                  <span>{submitting ? 'Enviando...' : 'Enviar reporte'}</span>
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
