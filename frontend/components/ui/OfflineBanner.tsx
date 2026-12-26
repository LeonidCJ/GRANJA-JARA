'use client';

import { useSyncExternalStore } from 'react';
import { WifiOff } from 'lucide-react';

function subscribeOnlineStatus(callback: () => void) {
  window.addEventListener('online', callback);
  window.addEventListener('offline', callback);
  return () => {
    window.removeEventListener('online', callback);
    window.removeEventListener('offline', callback);
  };
}

function getOnlineSnapshot() {
  return typeof navigator === 'undefined' ? true : navigator.onLine;
}

function getServerSnapshot() {
  return true;
}

export default function OfflineBanner() {
  const isOnline = useSyncExternalStore(
    subscribeOnlineStatus,
    getOnlineSnapshot,
    getServerSnapshot
  );

  if (isOnline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-4 left-1/2 -translate-x-1/2 z-[120] w-[calc(100%-2rem)] max-w-md rounded-2xl bg-earth-900 text-white border border-yolk-500/40 px-4 py-3 shadow-2xl flex items-center gap-3 text-xs sm:text-sm animate-popover"
    >
      <span className="w-8 h-8 rounded-xl bg-yolk-500/20 text-yolk-500 flex items-center justify-center shrink-0">
        <WifiOff size={16} aria-hidden="true" />
      </span>
      <p className="leading-snug">
        <strong className="font-bold text-yolk-500">Sin conexión a internet.</strong>{' '}
        Revisa tu señal antes de enviar pedidos o guardar cambios.
      </p>
    </div>
  );
}
