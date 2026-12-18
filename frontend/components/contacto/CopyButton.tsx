'use client';

import { useState } from 'react';
import { Copy, Check } from 'lucide-react';

interface CopyButtonProps {
  value: string;
  label?: string;
}

export default function CopyButton({ value, label = 'Copiar' }: CopyButtonProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Silencioso si el navegador bloquea el portapapeles
    }
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      aria-live="polite"
      className="inline-flex items-center gap-1.5 min-h-[32px] px-3 py-1 rounded-full bg-cream-100 hover:bg-forest-50 border border-stone-200 text-xs font-semibold text-stone-700 hover:text-forest-900 transition-colors cursor-pointer"
      aria-label={copied ? 'Texto copiado al portapapeles' : `${label}: ${value}`}
    >
      {copied ? (
        <>
          <Check size={11} className="text-[#189e4b]" />
          <span className="text-[#189e4b]">Copiado</span>
        </>
      ) : (
        <>
          <Copy size={11} />
          <span>{label}</span>
        </>
      )}
    </button>
  );
}
