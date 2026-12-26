'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from 'react';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

export type DevicePlatform = 'ios' | 'android' | 'desktop';
export type BrowserFamily =
  | 'opera'
  | 'brave'
  | 'edge'
  | 'chrome'
  | 'safari'
  | 'firefox'
  | 'other';

interface PwaInstallContextValue {
  canInstall: boolean;
  isInstalled: boolean;
  platform: DevicePlatform;
  browser: BrowserFamily;
  installing: boolean;
  justInstalled: boolean;
  promptInstall: () => Promise<'accepted' | 'dismissed' | 'unavailable'>;
}

const PwaInstallContext = createContext<PwaInstallContextValue | null>(null);

function subscribeDisplayMode(cb: () => void) {
  const mql = window.matchMedia('(display-mode: standalone)');
  mql.addEventListener('change', cb);
  return () => mql.removeEventListener('change', cb);
}

function getStandaloneSnapshot(): boolean {
  if (typeof window === 'undefined') return false;
  const nav = window.navigator as Navigator & { standalone?: boolean };
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    Boolean(nav.standalone)
  );
}

function getPlatformSnapshot(): DevicePlatform {
  if (typeof navigator === 'undefined') return 'desktop';
  const ua = navigator.userAgent.toLowerCase();
  if (/iphone|ipad|ipod/.test(ua)) return 'ios';
  if (/android/.test(ua)) return 'android';
  return 'desktop';
}

function getBrowserSnapshot(): BrowserFamily {
  if (typeof navigator === 'undefined') return 'other';
  const ua = navigator.userAgent;
  const navWithBrave = navigator as Navigator & { brave?: unknown };
  if (navWithBrave.brave) return 'brave';
  if (/OPR\/|Opera|OPT\//i.test(ua)) return 'opera';
  if (/Edg\//i.test(ua)) return 'edge';
  if (/Firefox|FxiOS/i.test(ua)) return 'firefox';
  if (/Chrome|CriOS/i.test(ua)) return 'chrome';
  if (/Safari/i.test(ua)) return 'safari';
  return 'other';
}

function subscribeNoop() {
  return () => {};
}

export function PwaInstallProvider({ children }: { children: ReactNode }) {
  const [deferredPrompt, setDeferredPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [installing, setInstalling] = useState(false);
  const [justInstalled, setJustInstalled] = useState(false);

  const isStandalone = useSyncExternalStore(
    subscribeDisplayMode,
    getStandaloneSnapshot,
    () => false
  );
  const platform = useSyncExternalStore(
    subscribeNoop,
    getPlatformSnapshot,
    () => 'desktop' as DevicePlatform
  );
  const browser = useSyncExternalStore(
    subscribeNoop,
    getBrowserSnapshot,
    () => 'other' as BrowserFamily
  );

  useEffect(() => {
    if (typeof window === 'undefined') return;

    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js', { scope: '/' }).catch(() => {});
    }

    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    const onAppInstalled = () => {
      setDeferredPrompt(null);
      setJustInstalled(true);
    };

    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    window.addEventListener('appinstalled', onAppInstalled);

    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
      window.removeEventListener('appinstalled', onAppInstalled);
    };
  }, []);

  const promptInstall = useCallback(async () => {
    if (!deferredPrompt) return 'unavailable';
    setInstalling(true);
    try {
      await deferredPrompt.prompt();
      const choice = await deferredPrompt.userChoice;
      if (choice.outcome === 'accepted') {
        setDeferredPrompt(null);
        setJustInstalled(true);
      }
      return choice.outcome;
    } catch {
      return 'unavailable';
    } finally {
      setInstalling(false);
    }
  }, [deferredPrompt]);

  return (
    <PwaInstallContext.Provider
      value={{
        canInstall: Boolean(deferredPrompt),
        isInstalled: isStandalone || justInstalled,
        platform,
        browser,
        installing,
        justInstalled,
        promptInstall,
      }}
    >
      {children}
    </PwaInstallContext.Provider>
  );
}

export function usePwaInstall(): PwaInstallContextValue {
  const ctx = useContext(PwaInstallContext);
  if (!ctx) {
    return {
      canInstall: false,
      isInstalled: false,
      platform: 'desktop',
      browser: 'other',
      installing: false,
      justInstalled: false,
      promptInstall: async () => 'unavailable',
    };
  }
  return ctx;
}
