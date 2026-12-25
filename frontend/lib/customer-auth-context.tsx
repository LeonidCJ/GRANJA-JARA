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
  customerFetchNotifications,
  customerFetchProfile,
  customerMarkAllNotificationsRead,
  customerMarkNotificationRead,
  customerRefreshSession,
  customerSignIn,
  customerSignOut,
  customerSignUp,
  customerUpsertProfile,
  getStoredCustomerSession,
  isSupabaseConfigured,
} from '@/lib/supabase';
import type {
  AuthSession,
  CustomerNotificationRecord,
  CustomerProfile,
  DeliveryMethod,
} from '@/lib/types';

interface CustomerAuthContextValue {
  session: AuthSession | null;
  profile: CustomerProfile | null;
  notifications: CustomerNotificationRecord[];
  unreadCount: number;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<AuthSession>;
  signUp: (input: {
    email: string;
    password: string;
    fullName: string;
    phone: string;
    preferredDelivery?: DeliveryMethod;
    address?: string;
  }) => Promise<{ session: AuthSession | null; needsEmailConfirmation: boolean }>;
  signOut: () => Promise<void>;
  refreshCustomerData: () => Promise<void>;
  saveProfile: (input: {
    full_name: string;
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

  // Restaurar sesión guardada al montar
  useEffect(() => {
    let mounted = true;
    const bootstrap = async () => {
      if (!isSupabaseConfigured()) {
        if (mounted) setLoading(false);
        return;
      }
      const stored = getStoredCustomerSession();
      if (!stored) {
        if (mounted) setLoading(false);
        return;
      }
      try {
        let valid: AuthSession | null = stored;
        if (Date.now() > stored.expires_at - 60_000) {
          valid = await customerRefreshSession(stored);
        }
        if (mounted) {
          setSession(valid);
        }
        if (valid && mounted) {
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
        if (mounted) setSession(null);
      } finally {
        if (mounted) setLoading(false);
      }
    };
    void bootstrap();
    return () => {
      mounted = false;
    };
  }, []);

  // Actualizar notificaciones periódicamente cuando hay sesión activa
  useEffect(() => {
    if (!session) return;
    const timer = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        void loadAccountData();
      }
    }, 15000);
    return () => window.clearInterval(timer);
  }, [session, loadAccountData]);

  const signIn = useCallback(
    async (email: string, password: string) => {
      const next = await customerSignIn(email, password);
      setSession(next);
      await loadAccountData();
      return next;
    },
    [loadAccountData]
  );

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
        await loadAccountData();
      }
      return res;
    },
    [loadAccountData]
  );

  const signOut = useCallback(async () => {
    await customerSignOut(session?.access_token);
    setSession(null);
    setProfile(null);
    setNotifications([]);
  }, [session?.access_token]);

  const saveProfile = useCallback(
    async (input: {
      full_name: string;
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
        profile,
        notifications,
        unreadCount,
        loading,
        signIn,
        signUp,
        signOut,
        refreshCustomerData: loadAccountData,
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
