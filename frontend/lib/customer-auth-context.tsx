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
  authListMfaFactors,
  authSignInRaw,
  authVerifyTotp,
  customerFetchNotifications,
  customerFetchProfile,
  customerMarkAllNotificationsRead,
  customerMarkNotificationRead,
  customerRefreshSession,
  customerSignOut,
  customerSignUp,
  customerUpsertProfile,
  flushPendingCustomerProfile,
  getJwtAal,
  getStoredCustomerSession,
  getStoredSession,
  isCurrentDeviceTrustedForMfa,
  isSupabaseConfigured,
  refreshAuthSession,
  saveStoredCustomerSession,
  saveStoredSession,
  TRUSTED_MFA_DAYS,
  trustCurrentDeviceForMfa,
  verifyIsAdmin,
} from '@/lib/supabase';
import type {
  AuthSession,
  CustomerNotificationRecord,
  CustomerProfile,
  DeliveryMethod,
} from '@/lib/types';

interface CustomerAuthContextValue {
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
    mfaChallenge?: { pendingSession: AuthSession; factorId: string };
  }>;
  completeMfaSignIn: (
    pendingSession: AuthSession,
    factorId: string,
    code: string,
    trustDevice?: boolean
  ) => Promise<{ session: AuthSession; isAdmin: boolean }>;
  signUp: (input: {
    email: string;
    password: string;
    fullName: string;
    phone: string;
    preferredDelivery?: DeliveryMethod;
    address?: string;
  }) => Promise<{ session: AuthSession | null; isAdmin: boolean; needsEmailConfirmation: boolean }>;
  signOut: () => Promise<void>;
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

  // Restaurar sesión unificada al montar (cliente o dueño autenticado en /admin)
  useEffect(() => {
    let mounted = true;
    const bootstrap = async () => {
      if (!isSupabaseConfigured()) {
        if (mounted) setLoading(false);
        return;
      }

      const storedCustomer = getStoredCustomerSession();
      const storedAdmin = getStoredSession();

      try {
        const preferAdminSession =
          Boolean(storedAdmin) &&
          (!storedCustomer ||
            (getJwtAal(storedAdmin!.access_token) === 'aal2' &&
              getJwtAal(storedCustomer.access_token) !== 'aal2'));

        let valid: AuthSession | null = null;
        if (preferAdminSession && storedAdmin) {
          valid = storedAdmin;
          if (Date.now() > valid.expires_at - 60_000) {
            valid = await refreshAuthSession(valid);
          }
          if (valid) {
            saveStoredCustomerSession(valid);
          }
        } else {
          valid = storedCustomer;
          if (valid && Date.now() > valid.expires_at - 60_000) {
            valid = await customerRefreshSession(valid);
          }
          // Si el dueño ya inició sesión en /admin, reflejar su sesión unificada aquí
          if (!valid && storedAdmin) {
            valid = storedAdmin;
            if (Date.now() > valid.expires_at - 60_000) {
              valid = await refreshAuthSession(valid);
            }
            if (valid) {
              saveStoredCustomerSession(valid);
            }
          }
        }

        if (!valid) {
          if (mounted) setLoading(false);
          return;
        }

        const adminRole = await verifyIsAdmin(valid.access_token).catch(() => false);
        if (adminRole) {
          let canSyncAdmin = getJwtAal(valid.access_token) === 'aal2';
          if (!canSyncAdmin) {
            try {
              const factors = await authListMfaFactors(valid.access_token);
              const hasVerifiedTotp = factors.some(
                (f) => f.factor_type === 'totp' && f.status === 'verified'
              );
              canSyncAdmin = !hasVerifiedTotp;
            } catch {
              canSyncAdmin = false;
            }
          }
          if (canSyncAdmin) {
            saveStoredSession(valid);
          } else {
            const currentAdminStored = getStoredSession();
            const hasValidAal2Admin =
              Boolean(currentAdminStored) &&
              getJwtAal(currentAdminStored!.access_token) === 'aal2';
            if (!hasValidAal2Admin) {
              saveStoredSession(null);
            }
          }
        }

        if (mounted) {
          setSession(valid);
          setIsAdmin(adminRole);
        }

        const [prof, notifs] = await Promise.all([
          customerFetchProfile().catch(() => null),
          customerFetchNotifications().catch(() => []),
        ]);
        if (mounted) {
          setProfile(prof);
          setNotifications(notifs);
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

  useEffect(() => {
    if (!session) return;
    const ensureFreshSession = async () => {
      const current = getStoredCustomerSession() ?? session;
      if (Date.now() > current.expires_at - 5 * 60_000) {
        const refreshed = await customerRefreshSession(current).catch(() => null);
        if (refreshed) {
          if (isAdmin) {
            let canSyncAdmin = getJwtAal(refreshed.access_token) === 'aal2';
            if (!canSyncAdmin) {
              try {
                const factors = await authListMfaFactors(refreshed.access_token);
                const hasVerifiedTotp = factors.some(
                  (f) => f.factor_type === 'totp' && f.status === 'verified'
                );
                canSyncAdmin = !hasVerifiedTotp;
              } catch {
                canSyncAdmin = false;
              }
            }
            if (canSyncAdmin) {
              saveStoredSession(refreshed);
            }
          }
          setSession(refreshed);
        }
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
  }, [session, isAdmin, loadAccountData]);

  const finalizeSession = useCallback(
    async (next: AuthSession, options?: { hasVerifiedTotp?: boolean }) => {
      saveStoredCustomerSession(next);
      await flushPendingCustomerProfile(next).catch(() => {});
      const adminRole = await verifyIsAdmin(next.access_token).catch(() => false);
      if (adminRole) {
        const canSyncAdmin =
          !options?.hasVerifiedTotp || getJwtAal(next.access_token) === 'aal2';
        if (canSyncAdmin) {
          saveStoredSession(next);
        } else {
          saveStoredSession(null);
        }
      }
      setSession(next);
      setIsAdmin(adminRole);
      await loadAccountData();
      return { session: next, isAdmin: adminRole };
    },
    [loadAccountData]
  );

  const signIn = useCallback(
    async (email: string, password: string) => {
      const next = await authSignInRaw(email, password);
      let factors;
      try {
        factors = await authListMfaFactors(next.access_token);
      } catch (err) {
        await customerSignOut(next.access_token).catch(() => {});
        throw err;
      }
      const verifiedTotp = factors.find(
        (f) => f.factor_type === 'totp' && f.status === 'verified'
      );
      if (verifiedTotp) {
        let isConfirmedNonAdmin = false;
        try {
          isConfirmedNonAdmin = !(await verifyIsAdmin(next.access_token));
        } catch {
          isConfirmedNonAdmin = false;
        }
        if (isConfirmedNonAdmin) {
          const trusted = await isCurrentDeviceTrustedForMfa(
            next.access_token,
            next.user.id
          ).catch(() => false);
          if (trusted) {
            return finalizeSession(next, { hasVerifiedTotp: true });
          }
        }
        return {
          session: null,
          isAdmin: false,
          mfaChallenge: { pendingSession: next, factorId: verifiedTotp.id },
        };
      }
      return finalizeSession(next, { hasVerifiedTotp: false });
    },
    [finalizeSession]
  );

  const completeMfaSignIn = useCallback(
    async (
      pendingSession: AuthSession,
      factorId: string,
      code: string,
      trustDevice = true
    ) => {
      const upgraded = await authVerifyTotp(pendingSession.access_token, factorId, code);
      let isConfirmedNonAdmin = false;
      try {
        isConfirmedNonAdmin = !(await verifyIsAdmin(upgraded.access_token));
      } catch {
        isConfirmedNonAdmin = false;
      }
      if (trustDevice && isConfirmedNonAdmin) {
        await trustCurrentDeviceForMfa(
          upgraded.access_token,
          upgraded.user.id,
          TRUSTED_MFA_DAYS
        ).catch(() => {});
      }
      return finalizeSession(upgraded, { hasVerifiedTotp: true });
    },
    [finalizeSession]
  );

  const updateSession = useCallback(
    (next: AuthSession) => {
      saveStoredCustomerSession(next);
      if (isAdmin && getJwtAal(next.access_token) === 'aal2') {
        saveStoredSession(next);
      }
      setSession(next);
    },
    [isAdmin]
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
        const adminRole = await verifyIsAdmin(res.session.access_token).catch(() => false);
        if (adminRole) {
          saveStoredSession(res.session);
        }
        setSession(res.session);
        setIsAdmin(adminRole);
        await loadAccountData();
        return { ...res, isAdmin: adminRole };
      }
      return { ...res, isAdmin: false };
    },
    [loadAccountData]
  );

  const signOut = useCallback(async () => {
    await customerSignOut(session?.access_token);
    if (isAdmin) {
      saveStoredSession(null);
    }
    setSession(null);
    setIsAdmin(false);
    setProfile(null);
    setNotifications([]);
  }, [session?.access_token, isAdmin]);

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
        signUp,
        signOut,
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
