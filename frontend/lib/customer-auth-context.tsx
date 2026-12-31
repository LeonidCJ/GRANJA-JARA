'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import {
  authCancelMfaLogin,
  authSignIn,
  authSignOut,
  authVerifyMfaLogin,
  customerFetchNotifications,
  customerFetchProfile,
  customerMarkAllNotificationsRead,
  customerMarkNotificationRead,
  customerSignUp,
  customerUpsertProfile,
  fetchAuthSession,
  flushPendingCustomerProfile,
  isSupabaseConfigured,
  purgeLegacyAuthStorage,
  type MfaChallengeInfo,
} from '@/lib/supabase';
import type {
  AuthSession,
  CustomerNotificationRecord,
  CustomerProfile,
  DeliveryMethod,
} from '@/lib/types';

export interface CustomerAuthContextValue {
  session: AuthSession | null;
  isAdmin: boolean;
  profile: CustomerProfile | null;
  notifications: CustomerNotificationRecord[];
  unreadCount: number;
  loading: boolean;
  signIn: (
    email: string,
    password: string
  ) => Promise<{
    session: AuthSession | null;
    isAdmin: boolean;
    mfaChallenge?: MfaChallengeInfo;
  }>;
  completeMfaSignIn: (
    factorId: string,
    code: string,
    trustDevice?: boolean
  ) => Promise<{ session: AuthSession; isAdmin: boolean }>;
  cancelMfaSignIn: () => Promise<void>;
  signUp: (input: {
    email: string;
    password: string;
    fullName: string;
    phone: string;
    preferredDelivery?: DeliveryMethod;
    address?: string;
  }) => Promise<{
    session: AuthSession | null;
    isAdmin: boolean;
    needsEmailConfirmation: boolean;
  }>;
  signOut: () => Promise<void>;
  refreshSession: () => Promise<AuthSession | null>;
  refreshCustomerData: () => Promise<void>;
  updateSession: (next: AuthSession) => void;
  saveProfile: (input: {
    full_name: string;
    nickname?: string;
    phone: string;
    preferred_delivery: DeliveryMethod;
    address: string;
  }) => Promise<CustomerProfile>;
  markNotificationRead: (id: string) => Promise<void>;
  markAllNotificationsRead: () => Promise<void>;
}

const CustomerAuthContext = createContext<CustomerAuthContextValue | null>(null);

export function CustomerAuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<AuthSession | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [profile, setProfile] = useState<CustomerProfile | null>(null);
  const [notifications, setNotifications] = useState<CustomerNotificationRecord[]>([]);
  const [loading, setLoading] = useState(true);

  const loadAccountData = useCallback(async () => {
    if (!isSupabaseConfigured()) return;
    try {
      const [prof, notifs] = await Promise.all([
        customerFetchProfile(),
        customerFetchNotifications(),
      ]);
      setProfile(prof);
      setNotifications(notifs);
    } catch {
      // Silencioso en polling
    }
  }, []);

  const refreshSession = useCallback(async (): Promise<AuthSession | null> => {
    if (!isSupabaseConfigured()) return null;
    try {
      const res = await fetchAuthSession('customer');
      setSession(res.session);
      setIsAdmin(res.isAdmin);
      if (!res.session) {
        setProfile(null);
        setNotifications([]);
      }
      return res.session;
    } catch {
      return null;
    }
  }, []);

  // Bootstrap vía BFF HttpOnly y limpieza de claves legadas en localStorage
  useEffect(() => {
    let mounted = true;
    purgeLegacyAuthStorage();

    const bootstrap = async () => {
      if (!isSupabaseConfigured()) {
        if (mounted) setLoading(false);
        return;
      }

      try {
        const res = await fetchAuthSession('customer');
        if (!mounted) return;
        setSession(res.session);
        setIsAdmin(res.isAdmin);

        if (res.session) {
          await flushPendingCustomerProfile(res.session).catch(() => {});
          const [prof, notifs] = await Promise.all([
            customerFetchProfile().catch(() => null),
            customerFetchNotifications().catch(() => []),
          ]);
          if (mounted) {
            setProfile(prof);
            setNotifications(notifs);
          }
        }
      } catch {
        if (mounted) {
          setSession(null);
          setIsAdmin(false);
        }
      } finally {
        if (mounted) setLoading(false);
      }
    };

    void bootstrap();
    return () => {
      mounted = false;
    };
  }, []);

  // Refresco proactivo de sesión (server-side) y notificaciones mientras la pestaña está visible
  useEffect(() => {
    if (!session) return;

    const ensureFreshSession = async () => {
      if (Date.now() > session.expires_at - 5 * 60_000) {
        await refreshSession();
      }
    };

    const timer = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        void ensureFreshSession().then(() => loadAccountData());
      }
    }, 15000);

    const onVisibility = () => {
      if (document.visibilityState === 'visible') {
        void ensureFreshSession();
      }
    };

    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [session, refreshSession, loadAccountData]);

  const signIn = useCallback(
    async (email: string, password: string) => {
      const res = await authSignIn(email, password, 'customer');
      if (res.status === 'mfa_required') {
        return {
          session: null,
          isAdmin: false,
          mfaChallenge: res.mfaChallenge,
        };
      }

      await flushPendingCustomerProfile(res.session).catch(() => {});
      setSession(res.session);
      setIsAdmin(res.isAdmin);
      await loadAccountData();
      return {
        session: res.session,
        isAdmin: res.isAdmin,
      };
    },
    [loadAccountData]
  );

  const completeMfaSignIn = useCallback(
    async (factorId: string, code: string, trustDevice = true) => {
      const res = await authVerifyMfaLogin(factorId, code, trustDevice);
      await flushPendingCustomerProfile(res.session).catch(() => {});
      setSession(res.session);
      setIsAdmin(res.isAdmin);
      await loadAccountData();
      return res;
    },
    [loadAccountData]
  );

  const cancelMfaSignIn = useCallback(async () => {
    await authCancelMfaLogin();
  }, []);

  const updateSession = useCallback((next: AuthSession) => {
    setSession(next);
  }, []);

  const signUp = useCallback(
    async (input: {
      email: string;
      password: string;
      fullName: string;
      phone: string;
      preferredDelivery?: DeliveryMethod;
      address?: string;
    }) => {
      const res = await customerSignUp(input);
      if (res.session) {
        setSession(res.session);
        setIsAdmin(res.isAdmin);
        await loadAccountData();
      }
      return res;
    },
    [loadAccountData]
  );

  const signOut = useCallback(async () => {
    await authSignOut('customer');
    setSession(null);
    setIsAdmin(false);
    setProfile(null);
    setNotifications([]);
  }, []);

  const saveProfile = useCallback(
    async (input: {
      full_name: string;
      nickname?: string;
      phone: string;
      preferred_delivery: DeliveryMethod;
      address: string;
    }) => {
      const updated = await customerUpsertProfile(input);
      setProfile(updated);
      return updated;
    },
    []
  );

  const markNotificationRead = useCallback(async (id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, is_read: true } : n))
    );
    await customerMarkNotificationRead(id).catch(() => {});
  }, []);

  const markAllNotificationsRead = useCallback(async () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })));
    await customerMarkAllNotificationsRead().catch(() => {});
  }, []);

  const unreadCount = notifications.filter((n) => !n.is_read).length;

  return (
    <CustomerAuthContext.Provider
      value={{
        session,
        isAdmin,
        profile,
        notifications,
        unreadCount,
        loading,
        signIn,
        completeMfaSignIn,
        cancelMfaSignIn,
        signUp,
        signOut,
        refreshSession,
        refreshCustomerData: loadAccountData,
        updateSession,
        saveProfile,
        markNotificationRead,
        markAllNotificationsRead,
      }}
    >
      {children}
    </CustomerAuthContext.Provider>
  );
}

export function useCustomerAuth(): CustomerAuthContextValue {
  const ctx = useContext(CustomerAuthContext);
  if (!ctx) {
    throw new Error('useCustomerAuth debe usarse dentro de CustomerAuthProvider.');
  }
  return ctx;
}
