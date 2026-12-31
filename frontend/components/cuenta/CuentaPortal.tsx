'use client';

import { useCallback, useEffect, useId, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  User,
  ShoppingBag,
  MessageSquare,
  Bell,
  LogOut,
  Mail,
  Lock,
  Eye,
  EyeOff,
  Phone,
  MapPin,
  LocateFixed,
  Store,
  Truck,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
  CheckCheck,
  RefreshCw,
  LogIn,
  UserPlus,
  ArrowLeft,
  ArrowRight,
  LayoutDashboard,
  CreditCard,
  ShieldCheck,
  Shield,
  KeyRound,
  Smartphone,
  Clock,
  MessageCircle,
  Loader2,
  Check,
  X,
} from 'lucide-react';
import BrandLogo from '@/components/ui/BrandLogo';
import AlertDialog from '@/components/ui/AlertDialog';
import FeedbackModal from '@/components/ui/FeedbackModal';
import { openWebChat } from '@/components/layout/ChatFloatWidget';
import { detectDeliveryFromBrowser } from '@/lib/geo-delivery';
import { AccountPortalSkeleton, OrdersListSkeleton } from '@/components/ui/Skeleton';
import CopyButton from '@/components/contacto/CopyButton';
import {
  validateDeliveryAddress,
  validateEmail,
  validateFullName,
  validatePhone,
} from '@/lib/form-validation';
import {
  CornerBotanicalLeaves,
  SoftFarmHills,
} from '@/components/ui/FarmDecorations';
import WaveDivider from '@/components/ui/WaveDivider';
import { useCart } from '@/lib/cart-context';
import { useCustomerAuth } from '@/lib/customer-auth-context';
import {
  authEnrollTotp,
  authListMfaFactors,
  authResendSignupConfirmation,
  authUnenrollFactor,
  authUpdateEmail,
  authUpdatePassword,
  authVerifyTotp,
  customerFetchOrders,
  getJwtAal,
  listTrustedMfaDevices,
  revokeAllTrustedMfaDevices,
  TRUSTED_MFA_DAYS,
} from '@/lib/supabase';
import {
  DELIVERY_LABELS,
  ORDER_STATUS_META,
  PAYMENT_STATUS_META,
  formatPEN,
  formatRelativeTime,
  getShortDisplayName,
  type AuthSession,
  type DeliveryMethod,
  type MfaEnrollResult,
  type MfaFactor,
  type OrderRecord,
  type TrustedMfaDevice,
} from '@/lib/types';
import { getWhatsAppUrl, SITE_CONFIG } from '@/data/site';

type CuentaTab = 'pedidos' | 'notificaciones' | 'datos' | 'seguridad';

const VALID_TABS: CuentaTab[] = [
  'pedidos',
  'notificaciones',
  'datos',
  'seguridad',
];

function toSafeQrImageSrc(qrCode: string): string {
  const trimmed = qrCode.trim();
  if (trimmed.startsWith('data:image/')) return trimmed;
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(trimmed)}`;
}

function toSafeLocalImageUrl(url: string | null | undefined): string | null {
  if (!url) return null;
  const trimmed = url.trim();
  if (!trimmed.startsWith('/images/')) return null;
  if (trimmed.includes('..') || trimmed.includes('//') || trimmed.includes('\\')) {
    return null;
  }
  return trimmed;
}

function OrderProgressSteps({ order }: { order: OrderRecord }) {
  const isLocal = order.delivery_method === 'ESTABLECIMIENTO';
  const isObserved = order.payment_status === 'observed';
  const isPaid = order.payment_status === 'approved';
  const isDispatched = order.order_status === 'dispatched';

  const progressPct = isDispatched ? 100 : isPaid ? 50 : 12;

  const steps = [
    {
      label: 'Recibido',
      sub: 'Registrado',
      state: 'done' as const,
      Icon: Clock,
    },
    {
      label: 'Pago',
      sub: isObserved ? 'Observado' : isPaid ? 'Validado' : 'En revisión',
      state: isObserved
        ? ('error' as const)
        : isPaid
        ? ('done' as const)
        : ('current' as const),
      Icon: CreditCard,
    },
    {
      label: isLocal ? 'Retiro' : 'Envío',
      sub: isDispatched
        ? isLocal
          ? 'Listo en local'
          : 'Despachado'
        : isPaid
        ? 'Preparando'
        : 'Pendiente',
      state: isDispatched
        ? ('done' as const)
        : isPaid
        ? ('current' as const)
        : ('upcoming' as const),
      Icon: isLocal ? Store : Truck,
    },
  ];

  return (
    <div
      aria-label="Progreso del pedido"
      className="rounded-2xl bg-cream-100/90 border border-stone-200/80 px-3.5 py-3.5"
    >
      <div className="relative">
        {/* Línea conectora de fondo + progreso real */}
        <div
          aria-hidden="true"
          className="absolute top-3.5 left-[16%] right-[16%] h-1 rounded-full bg-stone-200 overflow-hidden"
        >
          <div
            style={{ width: `${progressPct}%` }}
            className={`h-full rounded-full transition-[width] duration-300 ${
              isObserved ? 'bg-red-500' : 'bg-forest-900'
            }`}
          />
        </div>

        <ol className="relative grid grid-cols-3 gap-1.5">
          {steps.map((s) => {
            const StepIcon = s.Icon;
            const circleClass =
              s.state === 'done'
                ? 'bg-forest-900 text-yolk-500 border-forest-900 shadow-2xs'
                : s.state === 'error'
                ? 'bg-red-600 text-white border-red-600 ring-4 ring-red-500/20'
                : s.state === 'current'
                ? 'bg-yolk-500 text-forest-900 border-yolk-500 ring-4 ring-yolk-500/25 shadow-2xs'
                : 'bg-white text-stone-400 border-stone-300';

            return (
              <li key={s.label} className="flex flex-col items-center text-center gap-1.5">
                <span
                  className={`w-7 h-7 rounded-full border-2 flex items-center justify-center transition-colors ${circleClass}`}
                >
                  {s.state === 'done' ? (
                    <Check size={14} strokeWidth={3} aria-hidden="true" />
                  ) : s.state === 'error' ? (
                    <AlertCircle size={14} strokeWidth={2.6} aria-hidden="true" />
                  ) : (
                    <StepIcon size={13} strokeWidth={2.4} aria-hidden="true" />
                  )}
                </span>
                <div className="space-y-0.5 min-w-0">
                  <p
                    className={`text-[11px] font-bold leading-none ${
                      s.state === 'error'
                        ? 'text-red-700'
                        : s.state === 'upcoming'
                        ? 'text-stone-500'
                        : 'text-forest-900'
                    }`}
                  >
                    {s.label}
                  </p>
                  <p
                    className={`text-[10px] font-semibold leading-tight truncate ${
                      s.state === 'done'
                        ? 'text-forest-700'
                        : s.state === 'error'
                        ? 'text-red-600'
                        : s.state === 'current'
                        ? 'text-yolk-700'
                        : 'text-stone-400'
                    }`}
                  >
                    {s.sub}
                  </p>
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </div>
  );
}

export default function CuentaPortal() {
  const baseId = useId();
  const router = useRouter();
  const searchParams = useSearchParams();
  const rawTabParam = searchParams.get('tab');
  const requestedTab = rawTabParam as CuentaTab | null;

  useEffect(() => {
    if (rawTabParam === 'mensajes') {
      openWebChat();
    }
  }, [rawTabParam]);

  const { totalItems } = useCart();
  const {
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
    refreshCustomerData,
    updateSession,
    saveProfile,
    markNotificationRead,
    markAllNotificationsRead,
  } = useCustomerAuth();

  // Estado login / registro + paso 2FA
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [regName, setRegName] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [authInfo, setAuthInfo] = useState<string | null>(null);
  const [pendingConfirmEmail, setPendingConfirmEmail] = useState<string | null>(null);
  const [resendingConfirm, setResendingConfirm] = useState(false);
  const [mfaChallenge, setMfaChallenge] = useState<{
    pendingSession: AuthSession;
    factorId: string;
  } | null>(null);
  const [mfaLoginCode, setMfaLoginCode] = useState('');
  const [trustMfaDevice, setTrustMfaDevice] = useState(true);

  // Navegación del portal autenticado
  const [activeTabOverride, setActiveTabOverride] = useState<CuentaTab | null>(null);
  const activeTab: CuentaTab =
    activeTabOverride ??
    (requestedTab && VALID_TABS.includes(requestedTab) ? requestedTab : 'pedidos');

  const [logoutDialogOpen, setLogoutDialogOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [feedbackOpen, setFeedbackOpen] = useState(false);

  // Pedidos
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(false);
  const [ordersLoadedOnce, setOrdersLoadedOnce] = useState(false);
  const [ordersError, setOrdersError] = useState<string | null>(null);

  // Borrador de perfil (sparse overrides sobre profile)
  const [profileDraft, setProfileDraft] = useState<{
    full_name?: string;
    nickname?: string;
    phone?: string;
    preferred_delivery?: DeliveryMethod;
    address?: string;
  }>({});
  const [profileTouched, setProfileTouched] = useState<Record<string, boolean>>({});
  const [savingProfile, setSavingProfile] = useState(false);
  const [savedProfileMsg, setSavedProfileMsg] = useState(false);
  const [geoLoading, setGeoLoading] = useState(false);
  const [geoNotice, setGeoNotice] = useState<{ tone: 'ok' | 'info' | 'error'; text: string } | null>(
    null
  );
  const [profileError, setProfileError] = useState<string | null>(null);

  // Seguridad: 2FA TOTP, dispositivos confiables, cambio de correo y cambio de contraseña
  const [mfaFactors, setMfaFactors] = useState<MfaFactor[]>([]);
  const [trustedDevices, setTrustedDevices] = useState<TrustedMfaDevice[]>([]);
  const [revokeDevicesDialogOpen, setRevokeDevicesDialogOpen] = useState(false);
  const [revokingDevices, setRevokingDevices] = useState(false);
  const [loadingMfa, setLoadingMfa] = useState(false);
  const [enrollingTotp, setEnrollingTotp] = useState<MfaEnrollResult | null>(null);
  const [totpVerifyCode, setTotpVerifyCode] = useState('');
  const [mfaBusy, setMfaBusy] = useState(false);
  const [mfaLoadError, setMfaLoadError] = useState<string | null>(null);
  const [mfaError, setMfaError] = useState<string | null>(null);
  const [mfaSuccess, setMfaSuccess] = useState<string | null>(null);
  const [disableMfaDialog, setDisableMfaDialog] = useState<MfaFactor | null>(null);
  const [disableMfaCode, setDisableMfaCode] = useState('');
  const [disableMfaError, setDisableMfaError] = useState<string | null>(null);

  const [newEmailInput, setNewEmailInput] = useState('');
  const [emailTouched, setEmailTouched] = useState(false);
  const [emailDialogOpen, setEmailDialogOpen] = useState(false);
  const [emailBusy, setEmailBusy] = useState(false);
  const [emailError, setEmailError] = useState<string | null>(null);
  const [emailSuccess, setEmailSuccess] = useState<string | null>(null);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [showCurPass, setShowCurPass] = useState(false);
  const [showNewPass, setShowNewPass] = useState(false);
  const [showConfPass, setShowConfPass] = useState(false);
  const [passBusy, setPassBusy] = useState(false);
  const [passError, setPassError] = useState<string | null>(null);
  const [passSuccess, setPassSuccess] = useState<string | null>(null);

  const loadOrders = useCallback(async () => {
    if (!session) return;
    setLoadingOrders(true);
    try {
      const list = await customerFetchOrders();
      setOrders(list);
      setOrdersError(null);
    } catch (err) {
      setOrdersError(
        err instanceof Error
          ? err.message
          : 'No pudimos cargar tus pedidos. Verifica tu conexión e intenta de nuevo.'
      );
    } finally {
      setLoadingOrders(false);
      setOrdersLoadedOnce(true);
    }
  }, [session]);

  const loadMfaFactors = useCallback(async () => {
    if (!session) return;
    setLoadingMfa(true);
    try {
      const [factors, devices] = await Promise.all([
        authListMfaFactors(session.access_token),
        listTrustedMfaDevices(session.access_token),
      ]);
      setMfaFactors(factors);
      setTrustedDevices(devices);
      setMfaLoadError(null);
    } catch (err) {
      setMfaLoadError(
        err instanceof Error
          ? err.message
          : 'No pudimos verificar el estado de seguridad 2FA de tu cuenta. Intenta nuevamente.'
      );
    } finally {
      setLoadingMfa(false);
    }
  }, [session]);

  useEffect(() => {
    if (!session) return;
    let active = true;
    const run = async () => {
      if (!active) return;
      await Promise.all([loadOrders(), loadMfaFactors()]);
    };
    void run();
    const timer = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        void loadOrders();
      }
    }, 15000);
    return () => {
      active = false;
      window.clearInterval(timer);
    };
  }, [session, loadOrders, loadMfaFactors]);

  const verifiedTotpFactor = useMemo(
    () => mfaFactors.find((f) => f.factor_type === 'totp' && f.status === 'verified') ?? null,
    [mfaFactors]
  );

  const disableMfaNeedsStepUp = Boolean(
    session && disableMfaDialog && getJwtAal(session.access_token) !== 'aal2'
  );

  useEffect(() => {
    if (!disableMfaNeedsStepUp) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !mfaBusy) {
        setDisableMfaDialog(null);
        setDisableMfaCode('');
        setDisableMfaError(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [disableMfaNeedsStepUp, mfaBusy]);

  const fullName = profileDraft.full_name ?? profile?.full_name ?? '';
  const nickname = profileDraft.nickname ?? profile?.nickname ?? '';
  const phone = profileDraft.phone ?? profile?.phone ?? '';
  const preferredDelivery: DeliveryMethod =
    profileDraft.preferred_delivery ?? profile?.preferred_delivery ?? 'ESTABLECIMIENTO';
  const address = profileDraft.address ?? profile?.address ?? '';

  const previewShortName = getShortDisplayName(
    { full_name: fullName, nickname },
    session?.user.email
  );

  const profileNameError = validateFullName(fullName);
  const profilePhoneError = validatePhone(phone);
  const profileAddrError = validateDeliveryAddress(address, preferredDelivery);
  const profileHasErrors = Boolean(
    profileNameError || profilePhoneError || profileAddrError
  );
  const hasUnsavedProfileChanges =
    fullName.trim() !== (profile?.full_name ?? '').trim() ||
    nickname.trim() !== (profile?.nickname ?? '').trim() ||
    phone.trim() !== (profile?.phone ?? '').trim() ||
    preferredDelivery !== (profile?.preferred_delivery ?? 'ESTABLECIMIENTO') ||
    address.trim() !== (profile?.address ?? '').trim();

  const newEmailValidationError = newEmailInput.trim()
    ? validateEmail(newEmailInput) ??
      (newEmailInput.trim().toLowerCase() === session?.user.email.toLowerCase()
        ? 'Debe ser diferente a tu correo actual.'
        : null)
    : null;

  const profileFieldsDone = [
    fullName.trim().length >= 2,
    phone.trim().length >= 6,
    Boolean(preferredDelivery),
    preferredDelivery === 'ESTABLECIMIENTO' || address.trim().length >= 4,
  ].filter(Boolean).length;
  const profileCompletionPct = Math.round((profileFieldsDone / 4) * 100);

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthInfo(null);
    setAuthBusy(true);
    try {
      if (authMode === 'login') {
        const res = await signIn(email, password);
        if (res.mfaChallenge) {
          setMfaChallenge(res.mfaChallenge);
          setMfaLoginCode('');
          return;
        }
        if (res.isAdmin) {
          router.replace('/admin');
        } else {
          router.replace('/');
        }
      } else {
        const res = await signUp({
          email,
          password,
          fullName: regName,
          phone: regPhone,
        });
        if (res.isAdmin) {
          router.replace('/admin');
        } else if (res.session) {
          router.replace('/');
        } else if (res.needsEmailConfirmation) {
          const cleanMail = email.trim().toLowerCase();
          setPendingConfirmEmail(cleanMail);
          setAuthInfo(
            `¡Cuenta creada para ${cleanMail}! Falta un paso: abre el enlace de confirmación que enviamos a tu correo (revisa también Spam) y luego inicia sesión aquí.`
          );
          setAuthMode('login');
        }
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'No pudimos iniciar sesión.';
      setAuthError(msg);
      if (msg.toLowerCase().includes('confirmado') && email.trim().includes('@')) {
        setPendingConfirmEmail(email.trim().toLowerCase());
      }
    } finally {
      setAuthBusy(false);
    }
  };

  const handleResendConfirmation = async () => {
    const targetEmail = pendingConfirmEmail || email.trim().toLowerCase();
    if (!targetEmail) return;
    setResendingConfirm(true);
    setAuthError(null);
    try {
      await authResendSignupConfirmation(targetEmail);
      setAuthInfo(
        `Reenviamos el enlace de confirmación a ${targetEmail}. Revisa tu bandeja de entrada o carpeta de Spam.`
      );
    } catch (err) {
      setAuthError(
        err instanceof Error
          ? err.message
          : 'No pudimos reenviar el correo de confirmación.'
      );
    } finally {
      setResendingConfirm(false);
    }
  };

  const handleMfaLoginVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!mfaChallenge) return;
    setAuthError(null);
    setAuthBusy(true);
    try {
      const res = await completeMfaSignIn(
        mfaChallenge.pendingSession,
        mfaChallenge.factorId,
        mfaLoginCode,
        trustMfaDevice
      );
      setMfaChallenge(null);
      setMfaLoginCode('');
      if (res.isAdmin) {
        router.replace('/admin');
      } else {
        router.replace('/');
      }
    } catch (err) {
      setAuthError(
        err instanceof Error
          ? err.message
          : 'Código incorrecto. Revisa tu app autenticadora.'
      );
    } finally {
      setAuthBusy(false);
    }
  };

  const handleDetectProfileLocation = async () => {
    setGeoLoading(true);
    setGeoNotice(null);
    try {
      const res = await detectDeliveryFromBrowser();
      if (res.suggestedMethod) {
        setProfileDraft((p) => ({
          ...p,
          preferred_delivery: res.suggestedMethod!,
          ...(res.suggestedAddressHint && !address.trim()
            ? { address: res.suggestedAddressHint }
            : {}),
        }));
        setGeoNotice({ tone: 'ok', text: res.message });
      } else {
        setGeoNotice({ tone: 'info', text: res.message });
      }
    } catch (err) {
      setGeoNotice({
        tone: 'error',
        text:
          err instanceof Error
            ? err.message
            : 'No pudimos detectar tu ubicación. Elige tu modalidad manualmente.',
      });
    } finally {
      setGeoLoading(false);
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileTouched({ full_name: true, phone: true, address: true });
    if (profileHasErrors) {
      setProfileError('Corrige los campos marcados antes de guardar.');
      return;
    }
    setSavingProfile(true);
    setSavedProfileMsg(false);
    setProfileError(null);
    try {
      await saveProfile({
        full_name: fullName,
        nickname,
        phone,
        preferred_delivery: preferredDelivery,
        address,
      });
      setProfileDraft({});
      setProfileTouched({});
      setSavedProfileMsg(true);
      window.setTimeout(() => setSavedProfileMsg(false), 3000);
    } catch (err) {
      setProfileError(
        err instanceof Error ? err.message : 'No pudimos guardar tus datos.'
      );
    } finally {
      setSavingProfile(false);
    }
  };

  const handleLogoutConfirm = async () => {
    setLoggingOut(true);
    try {
      await signOut();
      setLogoutDialogOpen(false);
    } finally {
      setLoggingOut(false);
    }
  };

  // --- Handlers de Seguridad (2FA, Correo, Contraseña) ---
  const handleStartEnrollTotp = async () => {
    if (!session) return;
    setMfaBusy(true);
    setMfaError(null);
    setMfaSuccess(null);
    try {
      const unverified = mfaFactors.filter(
        (f) => f.factor_type === 'totp' && f.status !== 'verified'
      );
      for (const stale of unverified) {
        await authUnenrollFactor(session.access_token, stale.id).catch(() => {});
      }
      const enrolled = await authEnrollTotp(session.access_token, 'App autenticadora');
      setEnrollingTotp(enrolled);
      setTotpVerifyCode('');
    } catch (err) {
      setMfaError(
        err instanceof Error ? err.message : 'No se pudo iniciar la configuración 2FA.'
      );
    } finally {
      setMfaBusy(false);
    }
  };

  const handleConfirmEnrollTotp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!session || !enrollingTotp) return;
    setMfaBusy(true);
    setMfaError(null);
    try {
      const upgraded = await authVerifyTotp(
        session.access_token,
        enrollingTotp.id,
        totpVerifyCode
      );
      updateSession(upgraded);
      setEnrollingTotp(null);
      setTotpVerifyCode('');
      setMfaSuccess('¡Doble autenticación activada! Tu cuenta ahora solicita un código de 6 dígitos al ingresar.');
      try {
        const nextFactors = await authListMfaFactors(upgraded.access_token);
        setMfaFactors(nextFactors);
        setMfaLoadError(null);
      } catch (refreshErr) {
        setMfaLoadError(
          refreshErr instanceof Error
            ? refreshErr.message
            : 'No pudimos actualizar el estado de seguridad 2FA de tu cuenta.'
        );
      }
    } catch (err) {
      setMfaError(
        err instanceof Error ? err.message : 'Código incorrecto o expirado.'
      );
    } finally {
      setMfaBusy(false);
    }
  };

  const handleConfirmDisableMfa = async () => {
    if (!session || !disableMfaDialog) return;
    const needsStepUp = getJwtAal(session.access_token) !== 'aal2';
    if (needsStepUp && disableMfaCode.length !== 6) {
      setDisableMfaError('Ingresa los 6 dígitos de tu app autenticadora.');
      return;
    }

    setMfaBusy(true);
    setMfaError(null);
    setDisableMfaError(null);
    setMfaSuccess(null);
    let steppedUp = !needsStepUp;
    let upgradedSession: AuthSession | null = null;
    try {
      let activeSession = session;
      if (needsStepUp) {
        const upgraded = await authVerifyTotp(
          session.access_token,
          disableMfaDialog.id,
          disableMfaCode
        );
        upgradedSession = upgraded;
        activeSession = upgraded;
        steppedUp = true;
      }
      await authUnenrollFactor(activeSession.access_token, disableMfaDialog.id);
      await revokeAllTrustedMfaDevices(
        activeSession.access_token,
        activeSession.user.id
      ).catch(() => {});
      setDisableMfaDialog(null);
      setDisableMfaCode('');
      setDisableMfaError(null);
      setTrustedDevices([]);
      setMfaSuccess(
        'La doble autenticación fue desactivada y los dispositivos confiables fueron revocados.'
      );
      if (upgradedSession) {
        updateSession(upgradedSession);
      }
      try {
        const nextFactors = await authListMfaFactors(activeSession.access_token);
        setMfaFactors(nextFactors);
        setMfaLoadError(null);
      } catch (refreshErr) {
        setMfaLoadError(
          refreshErr instanceof Error
            ? refreshErr.message
            : 'No pudimos actualizar el estado de seguridad 2FA de tu cuenta.'
        );
      }
    } catch (err) {
      if (upgradedSession) {
        updateSession(upgradedSession);
      }
      const message =
        err instanceof Error ? err.message : 'No se pudo desactivar el 2FA.';
      if (needsStepUp && !steppedUp) {
        setDisableMfaError(message);
      } else {
        setMfaError(message);
        setDisableMfaDialog(null);
        setDisableMfaCode('');
        setDisableMfaError(null);
      }
    } finally {
      setMfaBusy(false);
    }
  };

  const handleRequestEmailChange = (e: React.FormEvent) => {
    e.preventDefault();
    setEmailError(null);
    setEmailSuccess(null);
    const trimmed = newEmailInput.trim().toLowerCase();
    if (!trimmed || !trimmed.includes('@')) {
      setEmailError('Ingresa un correo electrónico válido.');
      return;
    }
    if (trimmed === session?.user.email.toLowerCase()) {
      setEmailError('El nuevo correo debe ser diferente al actual.');
      return;
    }
    setEmailDialogOpen(true);
  };

  const handleConfirmEmailChange = async () => {
    if (!session) return;
    setEmailBusy(true);
    setEmailError(null);
    try {
      await authUpdateEmail(session.access_token, newEmailInput);
      setEmailDialogOpen(false);
      setEmailSuccess(
        `Enviamos un enlace de confirmación a ${newEmailInput.trim().toLowerCase()}. Revisa tu correo (y tu correo actual) para completar el cambio.`
      );
      setNewEmailInput('');
    } catch (err) {
      setEmailDialogOpen(false);
      setEmailError(
        err instanceof Error ? err.message : 'No se pudo solicitar el cambio de correo.'
      );
    } finally {
      setEmailBusy(false);
    }
  };

  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!session) return;
    setPassError(null);
    setPassSuccess(null);

    if (newPassword.length < 8) {
      setPassError('La nueva contraseña debe tener al menos 8 caracteres.');
      return;
    }
    if (newPassword !== confirmNewPassword) {
      setPassError('Las contraseñas nuevas no coinciden.');
      return;
    }
    if (newPassword === currentPassword) {
      setPassError('La nueva contraseña debe ser distinta a la actual.');
      return;
    }

    setPassBusy(true);
    try {
      await authUpdatePassword(
        session.access_token,
        session.user.email,
        currentPassword,
        newPassword
      );
      setCurrentPassword('');
      setNewPassword('');
      setConfirmNewPassword('');
      setPassSuccess('¡Contraseña actualizada correctamente!');
    } catch (err) {
      setPassError(
        err instanceof Error ? err.message : 'No pudimos actualizar tu contraseña.'
      );
    } finally {
      setPassBusy(false);
    }
  };

  if (loading) {
    return <AccountPortalSkeleton />;
  }

  // ==============================================================
  // VISTA SIN SESIÓN: TARJETA CENTRADA LIMPIA + PASO 2FA TOTP
  // ==============================================================
  if (!session) {
    return (
      <div className="min-h-screen bg-cream-100 flex flex-col justify-between relative overflow-hidden pt-16 lg:pt-18">
        <CornerBotanicalLeaves
          side="left"
          className="hidden sm:block absolute top-16 -left-4 w-36 lg:w-44 z-0 opacity-85"
        />
        <CornerBotanicalLeaves
          side="right"
          className="hidden sm:block absolute top-16 -right-4 w-36 lg:w-44 z-0 opacity-85"
        />

        <div className="flex-1 flex flex-col items-center justify-center px-4 sm:px-6 py-8 sm:py-10 relative z-20">
          <div className="w-full max-w-md mx-auto sm:bg-white sm:rounded-3xl sm:border sm:border-stone-200/90 sm:shadow-soft sm:p-8 space-y-6">
            <div className="text-center space-y-2">
              <div className="inline-flex items-center justify-center">
                <BrandLogo
                  size={92}
                  priority
                  alt="Logo Granja Jara"
                  className="drop-shadow-sm"
                />
              </div>
              <div>
                <h1 className="font-serif text-3xl font-bold text-forest-900 leading-tight">
                  Granja Jara
                </h1>
                <p className="text-xs font-semibold text-stone-500 tracking-wide mt-0.5">
                  {mfaChallenge ? 'Verificación en dos pasos' : 'Acceso a tu cuenta'}
                </p>
              </div>
            </div>

            {mfaChallenge ? (
              <div className="space-y-5 animate-panel-reveal">
                <div className="rounded-2xl bg-forest-50 border border-forest-200/80 p-4 flex items-start gap-3">
                  <span className="w-10 h-10 rounded-xl bg-forest-900 text-yolk-500 flex items-center justify-center shrink-0 mt-0.5">
                    <ShieldCheck size={20} />
                  </span>
                  <div className="flex-1 min-w-0 space-y-1">
                    <p className="text-sm font-bold text-forest-900">
                      Ingresa tu código de 6 dígitos
                    </p>
                    <p className="text-xs text-stone-600 leading-relaxed text-justify">
                      Abre tu app autenticadora (Google Authenticator, Authy o similar) y escribe el código para{' '}
                      <strong className="text-forest-900 break-all">
                        {mfaChallenge.pendingSession.user.email}
                      </strong>
                      .
                    </p>
                  </div>
                </div>

                {authError && (
                  <div className="rounded-2xl bg-red-50 border border-red-200 p-3 text-xs text-red-800 flex items-start gap-2">
                    <AlertCircle size={15} className="shrink-0 mt-0.5" />
                    <span>{authError}</span>
                  </div>
                )}

                <form onSubmit={handleMfaLoginVerify} className="space-y-4">
                  <div>
                    <label htmlFor={`${baseId}-mfa-login`} className="sr-only">
                      Código de 6 dígitos
                    </label>
                    <input
                      id={`${baseId}-mfa-login`}
                      type="text"
                      inputMode="numeric"
                      autoComplete="one-time-code"
                      required
                      maxLength={6}
                      pattern="[0-9]{6}"
                      value={mfaLoginCode}
                      onChange={(e) =>
                        setMfaLoginCode(e.target.value.replace(/[^0-9]/g, '').slice(0, 6))
                      }
                      placeholder="000000"
                      className="w-full min-h-[56px] bg-white sm:bg-cream-100 border border-stone-200/90 px-4 py-3 rounded-2xl text-center font-mono text-2xl font-bold tracking-[0.35em] text-forest-900 outline-none focus:border-forest-900 focus:bg-white shadow-2xs"
                    />
                  </div>

                  <label className="flex items-start gap-2.5 px-1 text-xs text-stone-600 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={trustMfaDevice}
                      onChange={(e) => setTrustMfaDevice(e.target.checked)}
                      className="mt-0.5 w-4 h-4 rounded border-stone-300 accent-forest-900 cursor-pointer shrink-0"
                    />
                    <span className="leading-snug text-justify">
                      Confiar en este dispositivo por{' '}
                      <strong className="text-forest-900">{TRUSTED_MFA_DAYS} días</strong> para no
                      pedir el código cada vez que ingreses.
                    </span>
                  </label>

                  <button
                    type="submit"
                    disabled={authBusy || mfaLoginCode.length !== 6}
                    className="btn-sheen w-full min-h-[52px] bg-forest-900 hover:bg-forest-800 disabled:opacity-60 text-white rounded-2xl font-bold text-base flex items-center justify-center gap-2 cursor-pointer shadow-soft"
                  >
                    <ShieldCheck size={18} className="text-yolk-500" />
                    <span>{authBusy ? 'Verificando código...' : 'Verificar e ingresar'}</span>
                  </button>
                </form>

                <div className="text-center">
                  <button
                    type="button"
                    onClick={() => {
                      setMfaChallenge(null);
                      setMfaLoginCode('');
                      setAuthError(null);
                    }}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-stone-500 hover:text-forest-900 cursor-pointer transition-colors"
                  >
                    <ArrowLeft size={13} />
                    <span>Usar otro correo o contraseña</span>
                  </button>
                </div>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-2 bg-cream-200/80 p-1 rounded-2xl border border-stone-200/80 gap-1">
                  <button
                    type="button"
                    onClick={() => {
                      setAuthMode('login');
                      setAuthError(null);
                      setAuthInfo(null);
                    }}
                    className={`py-2 rounded-xl text-xs font-bold transition-[transform,background-color,color] duration-150 active:scale-[0.97] cursor-pointer ${
                      authMode === 'login'
                        ? 'bg-forest-900 text-white shadow-2xs'
                        : 'text-stone-600 hover:text-forest-900'
                    }`}
                  >
                    Ingresar
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setAuthMode('register');
                      setAuthError(null);
                      setAuthInfo(null);
                    }}
                    className={`py-2 rounded-xl text-xs font-bold transition-[transform,background-color,color] duration-150 active:scale-[0.97] cursor-pointer ${
                      authMode === 'register'
                        ? 'bg-forest-900 text-white shadow-2xs'
                        : 'text-stone-600 hover:text-forest-900'
                    }`}
                  >
                    Crear cuenta
                  </button>
                </div>

                <div className="text-center space-y-0.5">
                  <h2 className="font-serif text-2xl font-bold text-forest-900">
                    {authMode === 'login' ? 'Bienvenido' : 'Crea tu cuenta'}
                  </h2>
                  <p className="text-xs text-stone-500">
                    {authMode === 'login'
                      ? 'Ingresa para ver tus pedidos, mensajes o panel'
                      : 'Guarda tus datos de envío y sigue tus pedidos'}
                  </p>
                </div>

                {authError && (
                  <div className="rounded-2xl bg-red-50 border border-red-200 p-3 text-xs text-red-800 flex items-start gap-2">
                    <AlertCircle size={15} className="shrink-0 mt-0.5" />
                    <span>{authError}</span>
                  </div>
                )}

                {authInfo && (
                  <div
                    role="status"
                    aria-live="polite"
                    className="rounded-2xl bg-amber-50 border border-amber-300/90 p-4 text-xs text-amber-950 space-y-2.5"
                  >
                    <div className="flex items-start gap-2.5">
                      <Mail size={16} className="shrink-0 mt-0.5 text-amber-700" />
                      <div className="space-y-1">
                        {pendingConfirmEmail && (
                          <p className="font-bold text-sm text-forest-900">
                            Paso pendiente: confirma tu correo
                          </p>
                        )}
                        <p className="text-justify leading-relaxed">{authInfo}</p>
                      </div>
                    </div>
                    {pendingConfirmEmail && (
                      <button
                        type="button"
                        disabled={resendingConfirm}
                        onClick={() => void handleResendConfirmation()}
                        className="w-full min-h-[38px] px-3 py-1.5 rounded-xl bg-white hover:bg-cream-100 border border-amber-300 text-forest-900 font-bold text-xs inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed transition-colors"
                      >
                        {resendingConfirm ? (
                          <Loader2 size={13} className="animate-spin" />
                        ) : (
                          <Mail size={13} />
                        )}
                        <span>
                          {resendingConfirm
                            ? 'Reenviando...'
                            : 'Reenviar correo de confirmación'}
                        </span>
                      </button>
                    )}
                  </div>
                )}

                <form onSubmit={handleAuthSubmit} className="space-y-3.5">
                  {authMode === 'register' && (
                    <>
                      <div className="relative">
                        <label htmlFor={`${baseId}-rname`} className="sr-only">
                          Nombre completo
                        </label>
                        <User
                          size={17}
                          aria-hidden="true"
                          className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-400"
                        />
                        <input
                          id={`${baseId}-rname`}
                          type="text"
                          autoComplete="name"
                          enterKeyHint="next"
                          required
                          minLength={2}
                          value={regName}
                          onChange={(e) => setRegName(e.target.value)}
                          placeholder="Nombre completo"
                          className="w-full min-h-[50px] bg-white sm:bg-cream-100 border border-stone-200/90 pl-11 pr-4 py-3 rounded-2xl text-sm text-stone-800 outline-none focus:border-forest-900 focus:bg-white shadow-2xs"
                        />
                      </div>
                      <div className="relative">
                        <label htmlFor={`${baseId}-rphone`} className="sr-only">
                          Celular / WhatsApp
                        </label>
                        <Phone
                          size={17}
                          aria-hidden="true"
                          className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-400"
                        />
                        <input
                          id={`${baseId}-rphone`}
                          type="tel"
                          inputMode="tel"
                          autoComplete="tel"
                          enterKeyHint="next"
                          required
                          minLength={9}
                          value={regPhone}
                          onChange={(e) => setRegPhone(e.target.value)}
                          placeholder="Celular / WhatsApp (9 dígitos)"
                          className="w-full min-h-[50px] bg-white sm:bg-cream-100 border border-stone-200/90 pl-11 pr-4 py-3 rounded-2xl text-sm text-stone-800 outline-none focus:border-forest-900 focus:bg-white shadow-2xs"
                        />
                      </div>
                    </>
                  )}

                  <div className="relative">
                    <label htmlFor={`${baseId}-email`} className="sr-only">
                      Correo electrónico
                    </label>
                    <Mail
                      size={17}
                      aria-hidden="true"
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-400"
                    />
                    <input
                      id={`${baseId}-email`}
                      type="email"
                      inputMode="email"
                      enterKeyHint="next"
                      required
                      autoComplete="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="Correo electrónico"
                      className="w-full min-h-[50px] bg-white sm:bg-cream-100 border border-stone-200/90 pl-11 pr-4 py-3 rounded-2xl text-sm text-stone-800 outline-none focus:border-forest-900 focus:bg-white shadow-2xs"
                    />
                  </div>

                  <div className="relative">
                    <label htmlFor={`${baseId}-pass`} className="sr-only">
                      Contraseña
                    </label>
                    <Lock
                      size={17}
                      aria-hidden="true"
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-400"
                    />
                    <input
                      id={`${baseId}-pass`}
                      type={showPass ? 'text' : 'password'}
                      enterKeyHint="done"
                      required
                      minLength={6}
                      autoComplete={authMode === 'login' ? 'current-password' : 'new-password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder={
                        authMode === 'login' ? 'Contraseña' : 'Crea una contraseña (mín. 6)'
                      }
                      className="w-full min-h-[50px] bg-white sm:bg-cream-100 border border-stone-200/90 pl-11 pr-12 py-3 rounded-2xl text-sm text-stone-800 outline-none focus:border-forest-900 focus:bg-white shadow-2xs"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPass((p) => !p)}
                      aria-label={showPass ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                      className="absolute right-2 top-1/2 -translate-y-1/2 w-10 h-10 rounded-xl text-stone-500 hover:text-forest-900 flex items-center justify-center cursor-pointer"
                    >
                      {showPass ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>

                  {authMode === 'register' && (
                    <div className="rounded-2xl bg-cream-100 border border-stone-200/90 px-3.5 py-2.5 flex items-start gap-2 text-[11px] text-stone-600">
                      <Mail size={14} className="text-forest-800 shrink-0 mt-0.5" />
                      <p className="text-justify leading-relaxed">
                        Usa un <strong className="text-forest-900">correo real</strong> al que tengas acceso: al crear tu cuenta te enviaremos un enlace de confirmación que deberás abrir antes de iniciar sesión.
                      </p>
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={authBusy}
                    className="btn-sheen w-full min-h-[52px] bg-forest-900 hover:bg-forest-800 disabled:opacity-60 disabled:cursor-not-allowed text-white rounded-2xl font-bold text-base flex items-center justify-center gap-2 cursor-pointer shadow-soft mt-1"
                  >
                    {authBusy ? (
                      <Loader2 size={18} className="animate-spin text-yolk-500" />
                    ) : authMode === 'login' ? (
                      <LogIn size={18} className="text-yolk-500" />
                    ) : (
                      <UserPlus size={18} className="text-yolk-500" />
                    )}
                    <span>
                      {authBusy
                        ? 'Verificando...'
                        : authMode === 'login'
                        ? 'Ingresar'
                        : 'Crear cuenta'}
                    </span>
                  </button>
                </form>

                <div className="pt-1 text-center">
                  <Link
                    href="/"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-stone-500 hover:text-forest-900 transition-colors"
                  >
                    <ArrowLeft size={13} />
                    <span>Volver a la tienda</span>
                  </Link>
                </div>
              </>
            )}
          </div>
        </div>

        <div className="relative w-full mt-auto select-none">
          <SoftFarmHills className="relative z-0 -mb-6 sm:-mb-8" />
          <WaveDivider fillClass="fill-forest-900" className="relative z-10 -mb-px" />
          <div className="bg-forest-900 pb-6 pt-2 text-center px-4">
            <p className="text-sm font-medium text-white/95 tracking-wide">
              Crianza avícola familiar
            </p>
            <p className="text-[11px] text-yolk-500/90 mt-0.5">
              Granja Jara, Jumbilla, Amazonas
            </p>
          </div>
        </div>
      </div>
    );
  }

  // ==============================================================
  // VISTA AUTENTICADA REDISEÑADA: PORTAL LIMPIO DE 2 COLUMNAS
  // ==============================================================
  const shortName = getShortDisplayName(profile, session.user.email);
  const displayEmail = session.user.email;

  const activeOrdersCount = orders.filter(
    (o) => o.order_status !== 'dispatched' && o.order_status !== 'cancelled'
  ).length;
  const dispatchedOrdersCount = orders.filter(
    (o) => o.order_status === 'dispatched'
  ).length;

  const navGroups: Array<{
    label: string;
    items: Array<{
      id: CuentaTab;
      label: string;
      shortLabel: string;
      tabletLabel: string;
      icon: React.ComponentType<{ size?: number; className?: string }>;
      badge?: number;
      dot?: boolean;
    }>;
  }> = [
    {
      label: 'Mi actividad',
      items: [
        {
          id: 'pedidos',
          label: 'Mis pedidos',
          shortLabel: 'Pedidos',
          tabletLabel: 'Pedidos',
          icon: ShoppingBag,
          badge: orders.length,
        },
        {
          id: 'notificaciones',
          label: 'Notificaciones',
          shortLabel: 'Avisos',
          tabletLabel: 'Avisos',
          icon: Bell,
          badge: unreadCount,
        },
      ],
    },
    {
      label: 'Cuenta y seguridad',
      items: [
        {
          id: 'datos',
          label: 'Perfil y envíos',
          shortLabel: 'Perfil',
          tabletLabel: 'Perfil',
          icon: User,
        },
        {
          id: 'seguridad',
          label: 'Seguridad y 2FA',
          shortLabel: '2FA',
          tabletLabel: 'Seguridad',
          icon: ShieldCheck,
          dot: Boolean(verifiedTotpFactor),
        },
      ],
    },
  ];

  const allNavItems = navGroups.flatMap((g) => g.items);

  return (
    <div className="min-h-screen bg-cream-100 pt-22 sm:pt-26 pb-20 sm:pb-12 px-4 sm:px-6 lg:px-8 flex flex-col">
      <div className="max-w-6xl w-full mx-auto space-y-5 sm:space-y-6 flex-1">
        {/* Cabecera limpia y responsive (saludo corto con apodo o primer nombre) */}
        <header className="bg-white rounded-[24px] sm:rounded-[26px] border border-stone-200/90 shadow-2xs p-4 sm:px-6 sm:py-5 space-y-4 md:space-y-0 md:flex md:items-center md:justify-between md:gap-4">
          <div className="flex items-start sm:items-center justify-between gap-3 min-w-0">
            <div className="flex items-center gap-3 sm:gap-3.5 min-w-0">
              <div className="relative shrink-0">
                <span className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-forest-900 text-yolk-500 font-serif text-xl sm:text-2xl font-bold flex items-center justify-center shadow-2xs">
                  {(shortName[0] || 'C').toUpperCase()}
                </span>
                {verifiedTotpFactor && (
                  <span
                    title="Doble autenticación (2FA) activa"
                    className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-[#189e4b] text-white flex items-center justify-center ring-2 ring-white"
                  >
                    <ShieldCheck size={11} />
                  </span>
                )}
              </div>

              <div className="min-w-0 space-y-0.5">
                <div className="flex items-center gap-2 flex-wrap">
                  <h1 className="font-serif text-xl sm:text-[26px] font-bold text-forest-900 leading-tight truncate">
                    Hola, {shortName}
                  </h1>
                  {isAdmin && (
                    <span className="px-2 py-0.5 rounded-full bg-forest-50 border border-forest-200 text-[10px] font-bold uppercase tracking-wider text-forest-900">
                      Admin
                    </span>
                  )}
                  {verifiedTotpFactor && (
                    <span className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-[10px] font-bold text-emerald-800">
                      <ShieldCheck size={11} />
                      <span>2FA activo</span>
                    </span>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs text-stone-500">
                  <span className="inline-flex items-center gap-1.5 min-w-0 max-w-full">
                    <Mail size={12} className="text-forest-800 shrink-0" />
                    <span className="truncate">{displayEmail}</span>
                  </span>
                  {profile?.phone && (
                    <span className="inline-flex items-center gap-1.5 shrink-0">
                      <Phone size={12} className="text-forest-800 shrink-0" />
                      <span>{profile.phone}</span>
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Acciones compactas en esquina superior derecha en móvil (< md) */}
            <div className="flex md:hidden items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => {
                  void loadOrders();
                  void refreshCustomerData();
                  void loadMfaFactors();
                }}
                aria-label="Actualizar datos de tu cuenta"
                className="w-9 h-9 rounded-xl bg-cream-100 hover:bg-cream-200 border border-stone-200 text-forest-900 flex items-center justify-center cursor-pointer active:scale-95 transition-transform"
              >
                <RefreshCw size={15} className={loadingOrders ? 'animate-spin' : ''} />
              </button>
              <button
                type="button"
                onClick={() => setLogoutDialogOpen(true)}
                aria-label="Cerrar sesión"
                className="w-9 h-9 rounded-xl bg-red-50 hover:bg-red-100 border border-red-200/80 text-red-700 flex items-center justify-center cursor-pointer active:scale-95 transition-transform"
              >
                <LogOut size={15} />
              </button>
            </div>
          </div>

          {/* Botones de acción equilibrados en móvil, tablet y PC */}
          <div className="flex items-center gap-2 w-full md:w-auto shrink-0">
            {isAdmin && (
              <Link
                href="/admin"
                className="lg:hidden flex-1 md:flex-initial min-h-[40px] px-3.5 py-2 rounded-xl bg-forest-900 hover:bg-forest-800 text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 whitespace-nowrap transition-colors"
              >
                <LayoutDashboard size={14} className="text-yolk-500 shrink-0" />
                <span>Panel Admin</span>
              </Link>
            )}
            <Link
              href="/checkout"
              className="flex-1 md:flex-initial min-h-[40px] px-3.5 py-2 rounded-xl bg-yolk-500 hover:bg-yolk-600 text-forest-900 text-xs font-bold inline-flex items-center justify-center gap-1.5 whitespace-nowrap transition-colors"
            >
              <CreditCard size={14} className="shrink-0" />
              <span>{totalItems > 0 ? `Checkout (${totalItems})` : 'Checkout'}</span>
            </Link>
            <button
              type="button"
              onClick={() => {
                void loadOrders();
                void refreshCustomerData();
                void loadMfaFactors();
              }}
              aria-label="Actualizar datos de tu cuenta"
              className="hidden md:flex w-10 h-10 rounded-xl bg-cream-100 hover:bg-cream-200 border border-stone-200 text-forest-900 items-center justify-center cursor-pointer transition-[transform,background-color] duration-150 active:scale-95 shrink-0"
            >
              <RefreshCw size={15} className={loadingOrders ? 'animate-spin' : ''} />
            </button>
            <button
              type="button"
              onClick={() => setLogoutDialogOpen(true)}
              aria-label="Cerrar sesión"
              className="hidden md:inline-flex lg:hidden min-h-[40px] px-3 py-2 rounded-xl bg-red-50 hover:bg-red-100 border border-red-200/80 text-red-700 text-xs font-bold items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer transition-[transform,background-color] duration-150 active:scale-95 shrink-0"
            >
              <LogOut size={14} />
              <span>Salir</span>
            </button>
          </div>
        </header>

        {/* Navegación móvil y tablet (< lg): 4 pestañas espaciosas (los mensajes viven en el botón flotante) */}
        <nav
          aria-label="Secciones de mi cuenta"
          className="lg:hidden grid grid-cols-4 gap-1.5 bg-white p-1.5 rounded-2xl border border-stone-200/90 shadow-2xs"
        >
          {allNavItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-current={active ? 'page' : undefined}
                onClick={() => setActiveTabOverride(item.id)}
                className={`relative min-h-[54px] sm:min-h-[44px] px-1 sm:px-2.5 py-1.5 rounded-xl text-[11px] sm:text-xs font-bold flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-1.5 transition-[transform,background-color,color] duration-150 active:scale-[0.97] cursor-pointer ${
                  active
                    ? 'bg-forest-900 text-white shadow-2xs'
                    : 'text-stone-600 hover:bg-cream-100 hover:text-forest-900'
                }`}
              >
                <Icon
                  size={16}
                  className={active ? 'text-yolk-500 shrink-0' : 'text-stone-400 shrink-0'}
                />
                <span className="truncate leading-none sm:hidden">{item.shortLabel}</span>
                <span className="hidden sm:inline truncate leading-none">{item.tabletLabel}</span>
                {item.id === 'notificaciones' && (item.badge ?? 0) > 0 && (
                  <span
                    className={`absolute top-1 right-1 sm:static min-w-[16px] h-4 px-1 rounded-full text-[9px] sm:text-[10px] font-extrabold flex items-center justify-center tabular-nums ${
                      active ? 'bg-yolk-500 text-forest-900' : 'bg-red-500 text-white'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
                {item.dot && (
                  <span
                    title="2FA activo"
                    className="absolute top-1.5 right-1.5 sm:static w-2 h-2 rounded-full bg-[#189e4b] shrink-0"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Layout principal 2 columnas en escritorio */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Sidebar izquierdo (lg+) */}
          <aside className="hidden lg:block lg:col-span-3 lg:sticky lg:top-24 space-y-4">
            <nav
              aria-label="Menú lateral de mi cuenta"
              className="bg-white rounded-[24px] border border-stone-200/90 shadow-2xs p-3 space-y-4"
            >
              {navGroups.map((group, gIdx) => (
                <div
                  key={group.label}
                  className={gIdx > 0 ? 'pt-3 border-t border-stone-100 space-y-1' : 'space-y-1'}
                >
                  <p className="px-3 pb-1 text-[11px] font-bold uppercase tracking-wider text-stone-400">
                    {group.label}
                  </p>
                  {group.items.map((item) => {
                    const Icon = item.icon;
                    const active = activeTab === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        aria-current={active ? 'page' : undefined}
                        onClick={() => setActiveTabOverride(item.id)}
                        className={`w-full min-h-[42px] px-3 py-2 rounded-xl text-sm font-semibold flex items-center justify-between gap-2 transition-[transform,background-color,color] duration-150 active:scale-[0.98] cursor-pointer ${
                          active
                            ? 'bg-forest-900 text-white shadow-2xs'
                            : 'text-stone-700 hover:bg-cream-100 hover:text-forest-900'
                        }`}
                      >
                        <span className="flex items-center gap-2.5 min-w-0">
                          <Icon
                            size={16}
                            className={active ? 'text-yolk-500 shrink-0' : 'text-stone-400 shrink-0'}
                          />
                          <span className="truncate">{item.label}</span>
                        </span>
                        {item.id === 'notificaciones' && (item.badge ?? 0) > 0 && (
                          <span
                            className={`min-w-[20px] h-5 px-1.5 rounded-full text-[10px] font-extrabold flex items-center justify-center tabular-nums ${
                              active ? 'bg-yolk-500 text-forest-900' : 'bg-red-500 text-white'
                            }`}
                          >
                            {item.badge}
                          </span>
                        )}
                        {item.id === 'pedidos' && (item.badge ?? 0) > 0 && (
                          <span
                            className={`text-xs font-bold tabular-nums ${
                              active ? 'text-sage-200' : 'text-stone-400'
                            }`}
                          >
                            {item.badge}
                          </span>
                        )}
                        {item.dot && (
                          <span
                            title="2FA activo"
                            className="w-2 h-2 rounded-full bg-[#189e4b] shrink-0"
                          />
                        )}
                      </button>
                    );
                  })}
                </div>
              ))}

              <div className="pt-3 border-t border-stone-100">
                <button
                  type="button"
                  onClick={() => setLogoutDialogOpen(true)}
                  className="w-full min-h-[42px] px-3 py-2 rounded-xl text-sm font-semibold text-red-700 hover:bg-red-50 flex items-center gap-2.5 cursor-pointer transition-[transform,background-color] duration-150 active:scale-[0.98]"
                >
                  <LogOut size={16} />
                  <span>Cerrar sesión</span>
                </button>
              </div>
            </nav>

            {/* Tarjeta compacta de ayuda */}
            <div className="bg-white rounded-[22px] border border-stone-200/80 p-4 space-y-2.5">
              <p className="text-xs font-bold text-forest-900">¿Necesitas ayuda?</p>
              <p className="text-xs text-stone-500 leading-relaxed text-justify">
                Escríbenos desde el chat web para dudas de pedidos, razas o envíos.
              </p>
              <button
                type="button"
                onClick={() => openWebChat()}
                className="w-full min-h-[38px] rounded-xl bg-forest-900 hover:bg-forest-800 text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
              >
                <MessageSquare size={14} className="text-yolk-500" />
                <span>Abrir chat web</span>
              </button>
              <a
                href={getWhatsAppUrl('Hola Granja Jara, tengo una consulta compleja o pedido grande.')}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-1 text-[11px] font-semibold text-stone-500 hover:text-[#189e4b] flex items-center justify-center gap-1 transition-colors"
              >
                <MessageCircle size={12} />
                <span>Caso urgente o pedido grande: WhatsApp</span>
              </a>
              <p className="text-[11px] text-stone-400 flex items-center gap-1.5">
                <Clock size={11} className="shrink-0" />
                <span>{SITE_CONFIG.horario}</span>
              </p>
            </div>
          </aside>

          {/* Contenido derecho (lg:col-span-9) con altura base estable para evitar saltos al cambiar de sección */}
          <div
            className="lg:col-span-9 min-w-0 lg:min-h-[560px] space-y-5 animate-tab-in"
            key={activeTab}
          >
            {/* ====================================================
                PESTAÑA 1: MIS PEDIDOS
            ==================================================== */}
            {activeTab === 'pedidos' && (
              <div className="space-y-5">
                {/* Resumen compacto ligero */}
                <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
                  <div className="bg-white rounded-2xl border border-stone-200/85 px-3 py-3 sm:px-4 sm:py-3.5 shadow-2xs">
                    <p className="text-[11px] font-semibold text-stone-500 truncate">Pedidos</p>
                    <p className="font-serif text-xl sm:text-2xl font-bold text-forest-900 tabular-nums mt-0.5">
                      {orders.length}
                    </p>
                  </div>
                  <div className="bg-white rounded-2xl border border-stone-200/85 px-3 py-3 sm:px-4 sm:py-3.5 shadow-2xs">
                    <p className="text-[11px] font-semibold text-stone-500 truncate">En curso</p>
                    <p className="font-serif text-xl sm:text-2xl font-bold text-yolk-700 tabular-nums mt-0.5">
                      {activeOrdersCount}
                    </p>
                  </div>
                  <div className="bg-white rounded-2xl border border-stone-200/85 px-3 py-3 sm:px-4 sm:py-3.5 shadow-2xs">
                    <p className="text-[11px] font-semibold text-stone-500 truncate">Entregados</p>
                    <p className="font-serif text-xl sm:text-2xl font-bold text-forest-800 tabular-nums mt-0.5">
                      {dispatchedOrdersCount}
                    </p>
                  </div>
                </div>

                {ordersError && (
                  <div
                    role="alert"
                    className="rounded-2xl bg-red-50 border border-red-200 px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm text-red-800"
                  >
                    <span className="inline-flex items-center gap-2 font-medium">
                      <AlertCircle size={16} className="shrink-0" />
                      <span>{ordersError}</span>
                    </span>
                    <button
                      type="button"
                      onClick={() => void loadOrders()}
                      className="px-3 py-1.5 rounded-xl bg-white border border-red-200 text-xs font-bold text-red-800 hover:bg-red-100/60 cursor-pointer active:scale-95 transition-transform"
                    >
                      Reintentar
                    </button>
                  </div>
                )}

                {loadingOrders && !ordersLoadedOnce ? (
                  <OrdersListSkeleton />
                ) : orders.length === 0 && !ordersError ? (
                  <div className="bg-white rounded-[26px] border border-stone-200/90 p-10 text-center space-y-3 shadow-2xs">
                    <ShoppingBag size={30} className="mx-auto text-forest-700/50" />
                    <h2 className="font-serif text-xl font-bold text-forest-900">
                      Todavía no tienes pedidos registrados
                    </h2>
                    <p className="text-sm text-stone-600 max-w-md mx-auto">
                      Agrega huevos, pollos ornamentales o servicio de incubación desde el catálogo para hacer tu primer pedido.
                    </p>
                    <Link
                      href="/catalogo"
                      className="btn-sheen inline-flex items-center gap-2 bg-forest-900 text-white px-5 py-2.5 rounded-xl text-sm font-bold"
                    >
                      <span>Ir al catálogo</span>
                      <ArrowRight size={15} />
                    </Link>
                  </div>
                ) : orders.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2 gap-4">
                    {orders.map((order) => {
                      const payMeta = PAYMENT_STATUS_META[order.payment_status];
                      const ordMeta = ORDER_STATUS_META[order.order_status];
                      return (
                        <div
                          key={order.id}
                          className="bg-white rounded-[24px] border border-stone-200/90 shadow-2xs p-5 space-y-4 flex flex-col justify-between"
                        >
                          <div className="space-y-3.5">
                            <div className="flex items-start justify-between gap-2">
                              <div>
                                <div className="flex items-center gap-2 flex-wrap">
                                  <span className="font-mono text-sm font-extrabold text-forest-900">
                                    #{order.code}
                                  </span>
                                  <span
                                    className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                                      payMeta.tone === 'success'
                                        ? 'bg-forest-50 text-forest-800'
                                        : payMeta.tone === 'error'
                                        ? 'bg-red-50 text-red-700'
                                        : 'bg-amber-50 text-amber-800'
                                    }`}
                                  >
                                    {payMeta.label}
                                  </span>
                                </div>
                                <p className="text-xs text-stone-400 mt-0.5">
                                  {formatRelativeTime(order.created_at)} ·{' '}
                                  {DELIVERY_LABELS[order.delivery_method].label}
                                </p>
                              </div>
                              <span className="font-serif text-xl font-bold text-forest-900 tabular-nums shrink-0">
                                {formatPEN(order.total_amount)}
                              </span>
                            </div>

                            <OrderProgressSteps order={order} />

                            <ul className="space-y-2 border-y border-stone-100 py-3">
                              {(order.order_items ?? []).map((item) => {
                                const safeImageUrl = toSafeLocalImageUrl(item.image_url);
                                return (
                                  <li
                                    key={item.id}
                                    className="flex items-center justify-between gap-3"
                                  >
                                    <div className="flex items-center gap-2.5 min-w-0">
                                      <div className="w-10 h-10 rounded-xl overflow-hidden bg-cream-100 border border-stone-200 shrink-0 flex items-center justify-center">
                                        {safeImageUrl ? (
                                          // eslint-disable-next-line @next/next/no-img-element
                                          <img
                                            src={safeImageUrl}
                                            alt={item.product_name}
                                            className="w-full h-full object-cover"
                                          />
                                        ) : (
                                          <ShoppingBag size={14} className="text-stone-400" />
                                        )}
                                      </div>
                                      <div className="min-w-0">
                                        <p className="text-xs font-bold text-forest-900 truncate">
                                          {item.quantity} × {item.product_name}
                                        </p>
                                        {item.variant_label && (
                                          <p className="text-[11px] text-yolk-700 truncate">
                                            {item.variant_label}
                                          </p>
                                        )}
                                      </div>
                                    </div>
                                    <span className="font-mono text-xs font-bold text-stone-600 shrink-0 tabular-nums">
                                      {item.unit_price !== null
                                        ? formatPEN(Number(item.unit_price) * item.quantity)
                                        : 'A cotizar'}
                                    </span>
                                  </li>
                                );
                              })}
                            </ul>

                            {order.agency_guide && (
                              <p className="text-xs bg-forest-50 text-forest-900 rounded-xl px-3 py-2 font-medium">
                                Guía / boleta:{' '}
                                <strong className="font-mono">{order.agency_guide}</strong>
                              </p>
                            )}
                          </div>

                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pt-2 border-t border-stone-100">
                            <span className="text-xs font-semibold text-stone-500">
                              Estado: <strong className="text-forest-900">{ordMeta.label}</strong>
                            </span>
                            <div className="grid grid-cols-2 sm:flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => {
                                  openWebChat(undefined, order.id);
                                }}
                                className="min-h-[38px] px-3 py-1.5 rounded-xl bg-cream-100 hover:bg-forest-50 border border-stone-200 text-xs font-bold text-forest-900 inline-flex items-center justify-center whitespace-nowrap cursor-pointer transition-colors"
                              >
                                Chat ({order.order_messages?.length ?? 0})
                              </button>
                              <Link
                                href={`/pedido/${order.code}#token=${order.tracking_token}`}
                                className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-forest-900 hover:bg-forest-800 text-white text-xs font-bold inline-flex items-center justify-center gap-1 whitespace-nowrap transition-colors"
                              >
                                <span>Ver pedido</span>
                                <ExternalLink size={12} className="text-yolk-500 shrink-0" />
                              </Link>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : null}
              </div>
            )}

            {/* ====================================================
                PESTAÑA 2: NOTIFICACIONES
            ==================================================== */}
            {activeTab === 'notificaciones' && (
              <div className="bg-white rounded-[26px] border border-stone-200/90 shadow-2xs overflow-hidden">
                <div className="px-4 sm:px-5 py-4 border-b border-stone-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                  <div>
                    <h2 className="font-serif text-lg font-bold text-forest-900">
                      Notificaciones
                    </h2>
                    <p className="text-xs text-stone-400">
                      Avisos de pagos validados, despachos y mensajes
                    </p>
                  </div>
                  {unreadCount > 0 && (
                    <button
                      type="button"
                      onClick={() => void markAllNotificationsRead()}
                      className="self-start sm:self-auto inline-flex items-center gap-1.5 text-xs font-bold text-forest-800 hover:text-forest-900 whitespace-nowrap cursor-pointer"
                    >
                      <CheckCheck size={14} className="shrink-0" />
                      <span>Marcar todas leídas</span>
                    </button>
                  )}
                </div>

                {notifications.length === 0 ? (
                  <div className="p-10 text-center space-y-2 text-stone-500">
                    <Bell size={28} className="mx-auto text-stone-300" />
                    <p className="text-sm max-w-md mx-auto text-justify sm:text-center leading-relaxed">
                      Aquí verás avisos cuando aprobemos tus pagos, despachemos por ETSA o Framel o te enviemos un mensaje.
                    </p>
                  </div>
                ) : (
                  <div className="divide-y divide-stone-100">
                    {notifications.map((n) => {
                      const relatedOrder = orders.find((o) => o.id === n.order_id);
                      return (
                        <div
                          key={n.id}
                          onClick={() => {
                            if (!n.is_read) void markNotificationRead(n.id);
                          }}
                          className={`p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3.5 transition-colors cursor-pointer ${
                            n.is_read ? 'bg-white hover:bg-cream-50/70' : 'bg-forest-50/60 hover:bg-forest-50'
                          }`}
                        >
                          <div className="flex items-start gap-3 min-w-0 flex-1">
                            <span
                              className={`mt-1.5 w-2.5 h-2.5 rounded-full shrink-0 ${
                                n.is_read ? 'bg-stone-300' : 'bg-yolk-500'
                              }`}
                            />
                            <div className="min-w-0 flex-1 space-y-1">
                              <p className="text-sm font-bold text-forest-900 leading-snug">
                                {n.title}
                              </p>
                              <p className="text-xs sm:text-sm text-stone-600 leading-relaxed text-justify">
                                {n.body}
                              </p>
                              <p className="text-[11px] text-stone-400">
                                {formatRelativeTime(n.created_at)}
                              </p>
                            </div>
                          </div>

                          {relatedOrder && (
                            <Link
                              href={`/pedido/${relatedOrder.code}#token=${relatedOrder.tracking_token}`}
                              onClick={() => {
                                if (!n.is_read) void markNotificationRead(n.id);
                              }}
                              className="self-start sm:self-center ml-5 sm:ml-2 shrink-0 px-3.5 py-2 rounded-xl bg-cream-100 hover:bg-forest-900 hover:text-white border border-stone-200/80 hover:border-forest-900 text-forest-900 text-xs font-bold whitespace-nowrap transition-colors"
                            >
                              Ver #{relatedOrder.code}
                            </Link>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* ====================================================
                PESTAÑA 4: PERFIL Y ENVÍOS (2 BLOQUES LIMPIOS PARA PC Y MÓVIL)
            ==================================================== */}
            {activeTab === 'datos' && (
              <form onSubmit={handleSaveProfile} className="space-y-5">
                {profileError && (
                  <div
                    role="alert"
                    className="rounded-2xl bg-red-50 border border-red-200 p-3.5 text-xs text-red-800 flex items-start gap-2"
                  >
                    <AlertCircle size={15} className="shrink-0 mt-0.5" />
                    <span>{profileError}</span>
                  </div>
                )}

                {/* Bloque 1: Identidad y contacto */}
                <section className="bg-white rounded-[26px] border border-stone-200/90 shadow-2xs p-5 sm:p-6 space-y-5">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-stone-100">
                    <div className="space-y-0.5">
                      <h2 className="font-serif text-xl font-bold text-forest-900">
                        Identidad y contacto
                      </h2>
                      <p className="text-xs sm:text-sm text-stone-500 text-justify leading-relaxed">
                        Personaliza cómo te saludamos en el portal y mantén actualizado tu número de contacto.
                      </p>
                    </div>
                    <div className="flex items-center gap-2.5 shrink-0 self-start sm:self-center">
                      <div className="text-right">
                        <p className="text-[10px] font-bold uppercase tracking-wider text-stone-400">
                          Completado
                        </p>
                        <p className="text-xs font-extrabold text-forest-900 tabular-nums">
                          {profileCompletionPct}%
                        </p>
                      </div>
                      <div className="w-20 h-2 rounded-full bg-cream-200 overflow-hidden">
                        <div
                          style={{ width: `${profileCompletionPct}%` }}
                          className="h-full bg-forest-900 rounded-full transition-[width] duration-300"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Vista previa de saludo */}
                  <div className="rounded-2xl bg-cream-100/90 border border-stone-200/80 px-4 py-3 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="w-9 h-9 rounded-xl bg-forest-900 text-yolk-500 font-serif text-base font-bold flex items-center justify-center shrink-0">
                        {(previewShortName[0] || 'C').toUpperCase()}
                      </span>
                      <div className="min-w-0">
                        <p className="text-[11px] font-semibold text-stone-500">
                          Vista previa de tu saludo
                        </p>
                        <p className="text-sm font-bold text-forest-900 truncate">
                          Hola, {previewShortName}
                        </p>
                      </div>
                    </div>
                    <span className="text-[11px] font-medium text-stone-500">
                      {nickname.trim()
                        ? 'Usando tu apodo personalizado'
                        : 'Usando automáticamente tu primer nombre'}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-start">
                    <div className="space-y-1.5">
                      <label
                        htmlFor={`${baseId}-fullname`}
                        className="block text-xs font-bold text-forest-900"
                      >
                        Nombre completo
                      </label>
                      <input
                        id={`${baseId}-fullname`}
                        type="text"
                        autoComplete="name"
                        enterKeyHint="next"
                        required
                        minLength={2}
                        aria-invalid={Boolean(profileTouched.full_name && profileNameError)}
                        aria-describedby={`${baseId}-fullname-hint`}
                        value={fullName}
                        onBlur={() => setProfileTouched((t) => ({ ...t, full_name: true }))}
                        onChange={(e) =>
                          setProfileDraft((p) => ({ ...p, full_name: e.target.value }))
                        }
                        placeholder="Tu nombre y apellidos"
                        className={`w-full min-h-[44px] bg-cream-100 border px-3.5 py-2.5 rounded-xl text-sm outline-none focus:border-forest-900 focus:bg-white ${
                          profileTouched.full_name && profileNameError
                            ? 'border-red-400 bg-red-50/40'
                            : 'border-stone-200'
                        }`}
                      />
                      <p
                        id={`${baseId}-fullname-hint`}
                        className={`text-[11px] ${
                          profileTouched.full_name && profileNameError
                            ? 'text-red-700 font-semibold'
                            : 'text-stone-500'
                        }`}
                      >
                        {profileTouched.full_name && profileNameError
                          ? profileNameError
                          : 'Se usa para tus boletas y recojo en agencia.'}
                      </p>
                    </div>

                    <div className="space-y-1.5">
                      <label
                        htmlFor={`${baseId}-nickname`}
                        className="block text-xs font-bold text-forest-900"
                      >
                        Apodo o nombre corto{' '}
                        <span className="font-normal text-stone-400">(opcional)</span>
                      </label>
                      <input
                        id={`${baseId}-nickname`}
                        type="text"
                        enterKeyHint="next"
                        maxLength={24}
                        value={nickname}
                        onChange={(e) =>
                          setProfileDraft((p) => ({ ...p, nickname: e.target.value }))
                        }
                        placeholder="Ej: Carlos (opcional)"
                        className="w-full min-h-[44px] bg-cream-100 border border-stone-200 px-3.5 py-2.5 rounded-xl text-sm outline-none focus:border-forest-900 focus:bg-white"
                      />
                      <p className="text-[11px] text-stone-500">
                        Déjalo vacío para mostrar solo tu primer nombre.
                      </p>
                    </div>

                    <div className="space-y-1.5">
                      <label
                        htmlFor={`${baseId}-phone`}
                        className="block text-xs font-bold text-forest-900"
                      >
                        Número de celular / WhatsApp
                      </label>
                      <input
                        id={`${baseId}-phone`}
                        type="tel"
                        inputMode="tel"
                        autoComplete="tel"
                        enterKeyHint="next"
                        required
                        minLength={9}
                        aria-invalid={Boolean(profileTouched.phone && profilePhoneError)}
                        aria-describedby={`${baseId}-phone-hint`}
                        value={phone}
                        onBlur={() => setProfileTouched((t) => ({ ...t, phone: true }))}
                        onChange={(e) =>
                          setProfileDraft((p) => ({ ...p, phone: e.target.value }))
                        }
                        placeholder="Ej: 942 815 304"
                        className={`w-full min-h-[44px] bg-cream-100 border px-3.5 py-2.5 rounded-xl text-sm outline-none focus:border-forest-900 focus:bg-white ${
                          profileTouched.phone && profilePhoneError
                            ? 'border-red-400 bg-red-50/40'
                            : 'border-stone-200'
                        }`}
                      />
                      <p
                        id={`${baseId}-phone-hint`}
                        className={`text-[11px] ${
                          profileTouched.phone && profilePhoneError
                            ? 'text-red-700 font-semibold'
                            : 'text-stone-500'
                        }`}
                      >
                        {profileTouched.phone && profilePhoneError
                          ? profilePhoneError
                          : '9 dígitos para coordinar entregas y envíos por agencia.'}
                      </p>
                    </div>

                    <div className="space-y-1.5">
                      <span className="block text-xs font-bold text-forest-900">
                        Correo de acceso
                      </span>
                      <div className="min-h-[44px] bg-stone-50 border border-stone-200 px-3.5 py-2 rounded-xl flex items-center justify-between gap-2">
                        <span className="text-sm text-stone-600 truncate">{displayEmail}</span>
                        <button
                          type="button"
                          onClick={() => setActiveTabOverride('seguridad')}
                          className="px-2.5 py-1 rounded-lg bg-white hover:bg-forest-900 hover:text-white border border-stone-200 text-[11px] font-bold text-forest-900 shrink-0 cursor-pointer transition-colors"
                        >
                          Cambiar
                        </button>
                      </div>
                      <p className="text-[11px] text-stone-500">
                        El cambio de correo requiere verificación en Seguridad y 2FA.
                      </p>
                    </div>
                  </div>
                </section>

                {/* Bloque 2: Preferencias de entrega */}
                <section className="bg-white rounded-[26px] border border-stone-200/90 shadow-2xs p-5 sm:p-6 space-y-5">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-stone-100">
                    <div className="space-y-0.5">
                      <h2 className="font-serif text-xl font-bold text-forest-900">
                        Entrega predeterminada
                      </h2>
                      <p className="text-xs sm:text-sm text-stone-500 text-justify leading-relaxed">
                        Estos datos se autocompletan en tus pedidos para no volver a escribirlos.
                      </p>
                    </div>
                    <button
                      type="button"
                      disabled={geoLoading}
                      onClick={() => void handleDetectProfileLocation()}
                      className="self-start sm:self-auto inline-flex items-center gap-1.5 min-h-[38px] px-3.5 py-1.5 rounded-xl bg-cream-100 hover:bg-forest-50 border border-stone-200 hover:border-forest-300 text-forest-900 text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60 transition-colors"
                    >
                      {geoLoading ? (
                        <Loader2 size={14} className="animate-spin text-forest-800" />
                      ) : (
                        <LocateFixed size={14} className="text-forest-800" />
                      )}
                      <span>{geoLoading ? 'Ubicando...' : 'Usar mi ubicación'}</span>
                    </button>
                  </div>

                  {geoNotice && (
                    <div
                      role="status"
                      aria-live="polite"
                      className={`rounded-xl border px-3.5 py-2.5 text-xs leading-relaxed text-justify ${
                        geoNotice.tone === 'ok'
                          ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
                          : geoNotice.tone === 'error'
                          ? 'bg-amber-50 border-amber-200 text-amber-950'
                          : 'bg-forest-50 border-forest-200 text-forest-900'
                      }`}
                    >
                      {geoNotice.text}
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {(['ESTABLECIMIENTO', 'ETSA', 'FRAMEL'] as DeliveryMethod[]).map((m) => {
                      const active = preferredDelivery === m;
                      const Icon = m === 'ESTABLECIMIENTO' ? Store : Truck;
                      return (
                        <button
                          key={m}
                          type="button"
                          aria-pressed={active}
                          onClick={() =>
                            setProfileDraft((p) => ({ ...p, preferred_delivery: m }))
                          }
                          className={`p-4 rounded-2xl border text-left space-y-1.5 cursor-pointer transition-[transform,background-color,border-color,color] duration-150 active:scale-[0.98] ${
                            active
                              ? 'bg-forest-900 text-white border-forest-900 shadow-2xs'
                              : 'bg-cream-100 text-forest-900 border-stone-200 hover:border-forest-400'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <Icon
                              size={17}
                              className={active ? 'text-yolk-500' : 'text-forest-800'}
                            />
                            {active && (
                              <span className="text-[10px] font-bold uppercase tracking-wider text-yolk-500">
                                Activa
                              </span>
                            )}
                          </div>
                          <p className="text-xs font-bold leading-tight">
                            {DELIVERY_LABELS[m].short}
                          </p>
                          <p
                            className={`text-[11px] ${
                              active ? 'text-sage-200' : 'text-stone-500'
                            }`}
                          >
                            {DELIVERY_LABELS[m].zone}
                          </p>
                        </button>
                      );
                    })}
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor={`${baseId}-addr`}
                      className="text-xs font-bold text-forest-900 flex items-center gap-1.5"
                    >
                      <MapPin size={13} className="text-yolk-700" />
                      <span>Ciudad, agencia o referencia de entrega</span>
                    </label>
                    <input
                      id={`${baseId}-addr`}
                      type="text"
                      autoComplete="street-address"
                      enterKeyHint="done"
                      aria-invalid={Boolean(profileTouched.address && profileAddrError)}
                      aria-describedby={`${baseId}-addr-hint`}
                      value={address}
                      onBlur={() => setProfileTouched((t) => ({ ...t, address: true }))}
                      onChange={(e) =>
                        setProfileDraft((p) => ({ ...p, address: e.target.value }))
                      }
                      placeholder="Ej: Agencia ETSA Chachapoyas o Framel Lima"
                      className={`w-full min-h-[44px] bg-cream-100 border px-3.5 py-2.5 rounded-xl text-sm outline-none focus:border-forest-900 focus:bg-white ${
                        profileTouched.address && profileAddrError
                          ? 'border-red-400 bg-red-50/40'
                          : 'border-stone-200'
                      }`}
                    />
                    {profileTouched.address && profileAddrError && (
                      <p id={`${baseId}-addr-hint`} className="text-[11px] text-red-700 font-semibold">
                        {profileAddrError}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-3 border-t border-stone-100">
                    {savedProfileMsg ? (
                      <span
                        role="status"
                        aria-live="polite"
                        className="text-xs font-bold text-forest-800 flex items-center gap-1.5"
                      >
                        <CheckCircle2 size={15} />
                        <span>Cambios guardados correctamente</span>
                      </span>
                    ) : hasUnsavedProfileChanges ? (
                      <span className="text-xs font-semibold text-amber-800">
                        Tienes cambios sin guardar.
                      </span>
                    ) : (
                      <span className="text-xs text-stone-400">
                        Tus datos están al día.
                      </span>
                    )}
                    <button
                      type="submit"
                      disabled={savingProfile || !hasUnsavedProfileChanges || profileHasErrors}
                      className="btn-sheen w-full sm:w-auto min-h-[44px] px-6 rounded-xl bg-forest-900 hover:bg-forest-800 disabled:opacity-55 disabled:cursor-not-allowed text-white text-sm font-bold inline-flex items-center justify-center gap-2 cursor-pointer"
                    >
                      {savingProfile && <Loader2 size={15} className="animate-spin text-yolk-500" />}
                      <span>{savingProfile ? 'Guardando...' : 'Guardar cambios'}</span>
                    </button>
                  </div>
                </section>
              </form>
            )}

            {/* ====================================================
                PESTAÑA 5: SEGURIDAD Y ACCESO (2FA + CORREO + CLAVE)
            ==================================================== */}
            {activeTab === 'seguridad' && (
              <div className="space-y-5">
                {/* 1. Doble autenticación (2FA TOTP real — filas limpias alineadas) */}
                <section className="bg-white rounded-[26px] border border-stone-200/90 shadow-2xs p-5 sm:p-6 space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex items-start sm:items-center gap-3.5 min-w-0">
                      <span
                        className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 ${
                          verifiedTotpFactor
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : 'bg-forest-50 text-forest-900 border border-forest-200'
                        }`}
                      >
                        {verifiedTotpFactor ? <ShieldCheck size={21} /> : <Shield size={21} />}
                      </span>
                      <div className="min-w-0 space-y-0.5">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h2 className="font-serif text-xl font-bold text-forest-900">
                            Doble autenticación (2FA)
                          </h2>
                          <span
                            className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                              mfaLoadError
                                ? 'bg-red-50 text-red-800 border border-red-200'
                                : verifiedTotpFactor
                                ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                                : 'bg-amber-50 text-amber-800 border border-amber-200'
                            }`}
                          >
                            <span
                              className={`w-1.5 h-1.5 rounded-full ${
                                mfaLoadError
                                  ? 'bg-red-500'
                                  : verifiedTotpFactor
                                  ? 'bg-emerald-600'
                                  : 'bg-amber-500'
                              }`}
                            />
                            <span>
                              {loadingMfa
                                ? 'Revisando...'
                                : mfaLoadError
                                ? 'Sin verificar'
                                : verifiedTotpFactor
                                ? 'Activada'
                                : 'Desactivada'}
                            </span>
                          </span>
                        </div>
                        <p className="text-xs sm:text-sm text-stone-500 leading-relaxed">
                          Código temporal de 6 dígitos al ingresar desde dispositivos nuevos.
                        </p>
                      </div>
                    </div>

                    {!loadingMfa && !mfaLoadError && !enrollingTotp && !verifiedTotpFactor && (
                      <button
                        type="button"
                        disabled={mfaBusy}
                        onClick={handleStartEnrollTotp}
                        className="btn-sheen w-full sm:w-auto min-h-[44px] px-5 rounded-xl bg-forest-900 hover:bg-forest-800 disabled:opacity-60 text-white text-xs font-bold inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 cursor-pointer shadow-2xs"
                      >
                        <Smartphone size={15} className="text-yolk-500 shrink-0" />
                        <span>{mfaBusy ? 'Preparando QR...' : 'Activar 2FA'}</span>
                      </button>
                    )}
                  </div>

                  {mfaLoadError && (
                    <div
                      role="alert"
                      className="rounded-2xl bg-red-50 border border-red-200 p-3.5 text-xs text-red-800 flex flex-wrap items-center justify-between gap-3"
                    >
                      <span className="inline-flex items-start gap-2 min-w-0 flex-1">
                        <AlertCircle size={15} className="shrink-0 mt-0.5" />
                        <span>{mfaLoadError}</span>
                      </span>
                      <button
                        type="button"
                        disabled={loadingMfa}
                        onClick={() => void loadMfaFactors()}
                        className="px-3 py-1.5 rounded-xl bg-white border border-red-200 text-xs font-bold text-red-800 hover:bg-red-100/60 cursor-pointer disabled:opacity-60 inline-flex items-center gap-1.5 shrink-0"
                      >
                        <RefreshCw size={12} className={loadingMfa ? 'animate-spin' : ''} />
                        <span>Reintentar</span>
                      </button>
                    </div>
                  )}

                  {mfaError && (
                    <div
                      role="alert"
                      className="rounded-2xl bg-red-50 border border-red-200 p-3.5 text-xs text-red-800 flex items-start gap-2"
                    >
                      <AlertCircle size={15} className="shrink-0 mt-0.5" />
                      <span>{mfaError}</span>
                    </div>
                  )}

                  {mfaSuccess && (
                    <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-3.5 text-xs font-semibold text-emerald-900 flex items-start gap-2">
                      <CheckCircle2 size={15} className="shrink-0 mt-0.5 text-emerald-700" />
                      <span>{mfaSuccess}</span>
                    </div>
                  )}

                  {/* Guía clara de 3 pasos cuando está desactivada */}
                  {!loadingMfa && !mfaLoadError && !verifiedTotpFactor && !enrollingTotp && (
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
                      <div className="rounded-2xl bg-cream-100/90 border border-stone-200/80 p-3.5 space-y-1">
                        <p className="text-xs font-bold text-forest-900">1. Abre tu app</p>
                        <p className="text-xs text-stone-600 leading-relaxed text-justify">
                          Usa Google Authenticator, Authy o Microsoft Authenticator en tu teléfono.
                        </p>
                      </div>
                      <div className="rounded-2xl bg-cream-100/90 border border-stone-200/80 p-3.5 space-y-1">
                        <p className="text-xs font-bold text-forest-900">2. Escanea el QR</p>
                        <p className="text-xs text-stone-600 leading-relaxed text-justify">
                          Al pulsar Activar 2FA generaremos un código QR único y una clave manual de respaldo.
                        </p>
                      </div>
                      <div className="rounded-2xl bg-cream-100/90 border border-stone-200/80 p-3.5 space-y-1">
                        <p className="text-xs font-bold text-forest-900">3. Confirma el código</p>
                        <p className="text-xs text-stone-600 leading-relaxed text-justify">
                          Escribe los 6 dígitos temporales para dejar activa la verificación en dos pasos.
                        </p>
                      </div>
                    </div>
                  )}

                  {/* Filas limpias de configuración cuando 2FA está activa (sin cajas anidadas ni botón flotante) */}
                  {!loadingMfa && !mfaLoadError && verifiedTotpFactor && !enrollingTotp && (
                    <div className="divide-y divide-stone-100 border-t border-stone-100 -mb-1">
                      {/* Fila 1: Método activo */}
                      <div className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="flex items-start gap-3 min-w-0">
                          <span className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0 mt-0.5">
                            <CheckCircle2 size={17} />
                          </span>
                          <div className="min-w-0 space-y-0.5">
                            <p className="text-sm font-bold text-forest-900">
                              {verifiedTotpFactor.friendly_name || 'App autenticadora'}
                            </p>
                            <p className="text-xs text-stone-500 leading-relaxed">
                              Google Authenticator, Authy o Microsoft Authenticator conectada a tu cuenta.
                            </p>
                          </div>
                        </div>

                        <button
                          type="button"
                          disabled={mfaBusy}
                          onClick={() => {
                            setDisableMfaCode('');
                            setDisableMfaError(null);
                            setMfaError(null);
                            setDisableMfaDialog(verifiedTotpFactor);
                          }}
                          className="w-full sm:w-auto sm:min-w-[116px] min-h-[38px] px-4 rounded-xl bg-white hover:bg-red-50 border border-stone-200 hover:border-red-200 text-stone-700 hover:text-red-700 text-xs font-bold inline-flex items-center justify-center whitespace-nowrap shrink-0 cursor-pointer transition-colors"
                        >
                          Desactivar
                        </button>
                      </div>

                      {/* Fila 2: Dispositivos confiables */}
                      <div className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="flex items-start gap-3 min-w-0">
                          <span className="w-9 h-9 rounded-xl bg-cream-100 text-forest-900 flex items-center justify-center shrink-0 mt-0.5">
                            <Smartphone size={17} />
                          </span>
                          <div className="min-w-0 space-y-0.5">
                            <p className="text-sm font-bold text-forest-900">
                              Dispositivos confiables ({trustedDevices.length})
                            </p>
                            <p className="text-xs text-stone-500 leading-relaxed">
                              {trustedDevices.length > 0
                                ? (() => {
                                    const counts = new Map<string, number>();
                                    for (const d of trustedDevices) {
                                      counts.set(
                                        d.device_label,
                                        (counts.get(d.device_label) ?? 0) + 1
                                      );
                                    }
                                    const summary = Array.from(counts.entries())
                                      .map(([label, qty]) =>
                                        qty > 1 ? `${label} (×${qty})` : label
                                      )
                                      .join(' · ');
                                    return `${summary} · recordados hasta por ${TRUSTED_MFA_DAYS} días.`;
                                  })()
                                : `Puedes marcar "Confiar en este dispositivo" al iniciar sesión para recordarlo ${TRUSTED_MFA_DAYS} días.`}
                            </p>
                          </div>
                        </div>

                        {trustedDevices.length > 0 && (
                          <button
                            type="button"
                            disabled={revokingDevices}
                            onClick={() => setRevokeDevicesDialogOpen(true)}
                            className="w-full sm:w-auto sm:min-w-[116px] min-h-[38px] px-4 rounded-xl bg-white hover:bg-red-50 border border-stone-200 hover:border-red-200 text-stone-700 hover:text-red-700 text-xs font-bold inline-flex items-center justify-center whitespace-nowrap shrink-0 cursor-pointer transition-colors"
                          >
                            Revocar
                          </button>
                        )}
                      </div>
                    </div>
                  )}

                  {enrollingTotp && (
                    <div className="rounded-2xl bg-cream-100 border border-stone-200/90 p-4 sm:p-5 grid grid-cols-1 md:grid-cols-12 gap-5 items-center animate-panel-reveal">
                      <div className="md:col-span-5 flex flex-col items-center gap-2.5">
                        <div className="bg-white p-3.5 rounded-2xl border border-stone-200 shadow-2xs">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={toSafeQrImageSrc(enrollingTotp.qr_code)}
                            alt="Código QR para configurar doble autenticación"
                            className="w-44 h-44 object-contain"
                          />
                        </div>
                        <p className="text-[11px] text-stone-500 text-center">
                          Escanea este QR desde tu app autenticadora
                        </p>
                      </div>

                      <div className="md:col-span-7 space-y-4">
                        <div className="space-y-1.5">
                          <p className="text-xs font-bold text-forest-900">
                            ¿No puedes escanear? Usa esta clave manual:
                          </p>
                          <div className="bg-white rounded-xl border border-stone-200 p-2.5 flex items-center justify-between gap-2">
                            <code className="font-mono text-xs font-bold text-forest-900 break-all">
                              {enrollingTotp.secret}
                            </code>
                            <CopyButton value={enrollingTotp.secret} label="Copiar" />
                          </div>
                        </div>

                        <form onSubmit={handleConfirmEnrollTotp} className="space-y-3">
                          <div className="space-y-1">
                            <label
                              htmlFor={`${baseId}-totp-code`}
                              className="block text-xs font-bold text-forest-900"
                            >
                              Ingresa el código de 6 dígitos que muestra tu app
                            </label>
                            <input
                              id={`${baseId}-totp-code`}
                              type="text"
                              inputMode="numeric"
                              autoComplete="one-time-code"
                              required
                              maxLength={6}
                              pattern="[0-9]{6}"
                              value={totpVerifyCode}
                              onChange={(e) =>
                                setTotpVerifyCode(
                                  e.target.value.replace(/[^0-9]/g, '').slice(0, 6)
                                )
                              }
                              placeholder="123456"
                              className="w-full min-h-[46px] bg-white border border-stone-200 px-3.5 py-2 rounded-xl font-mono text-lg font-bold tracking-[0.28em] text-forest-900 outline-none focus:border-forest-900"
                            />
                          </div>

                          <div className="flex flex-wrap items-center gap-2">
                            <button
                              type="submit"
                              disabled={mfaBusy || totpVerifyCode.length !== 6}
                              className="min-h-[42px] px-5 rounded-xl bg-forest-900 hover:bg-forest-800 disabled:opacity-60 text-white text-xs font-bold cursor-pointer transition-[transform,background-color] duration-150 active:scale-[0.97]"
                            >
                              {mfaBusy ? 'Verificando...' : 'Confirmar y activar 2FA'}
                            </button>
                            <button
                              type="button"
                              disabled={mfaBusy}
                              onClick={() => {
                                const factorToCleanup = enrollingTotp?.id;
                                setEnrollingTotp(null);
                                setTotpVerifyCode('');
                                setMfaError(null);
                                if (factorToCleanup && session) {
                                  void authUnenrollFactor(
                                    session.access_token,
                                    factorToCleanup
                                  ).catch(() => {});
                                }
                              }}
                              className="min-h-[42px] px-4 rounded-xl bg-white hover:bg-stone-100 border border-stone-200 text-stone-600 text-xs font-bold cursor-pointer"
                            >
                              Cancelar
                            </button>
                          </div>
                        </form>
                      </div>
                    </div>
                  )}
                </section>

                {/* 2. Columnas equilibradas en PC: (Correo + Estado de protección) | Cambiar contraseña */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2 gap-5 items-stretch">
                  <div className="flex flex-col gap-5">
                    {/* Cambiar correo */}
                    <form
                      onSubmit={handleRequestEmailChange}
                      className="bg-white rounded-[26px] border border-stone-200/90 shadow-2xs p-5 sm:p-6 space-y-4"
                    >
                      <div className="flex items-start gap-3">
                        <span className="w-10 h-10 rounded-xl bg-cream-100 border border-stone-200 text-forest-900 flex items-center justify-center shrink-0">
                          <Mail size={18} />
                        </span>
                        <div className="min-w-0">
                          <h3 className="font-serif text-lg font-bold text-forest-900">
                            Cambiar correo electrónico
                          </h3>
                          <p className="text-xs text-stone-500 mt-0.5 break-all">
                            Actual: <strong className="text-forest-900">{displayEmail}</strong>
                          </p>
                        </div>
                      </div>

                      <p className="text-xs text-stone-600 leading-relaxed text-justify">
                        Te enviaremos un enlace de confirmación antes de actualizar tu correo. Hasta que lo confirmes, seguirás entrando con tu dirección actual.
                      </p>

                      {emailError && (
                        <div className="rounded-xl bg-red-50 border border-red-200 p-3 text-xs text-red-800 flex items-start gap-2">
                          <AlertCircle size={14} className="shrink-0 mt-0.5" />
                          <span>{emailError}</span>
                        </div>
                      )}
                      {emailSuccess && (
                        <div className="rounded-xl bg-forest-50 border border-forest-200 p-3 text-xs text-forest-900 flex items-start gap-2">
                          <CheckCircle2 size={14} className="shrink-0 mt-0.5 text-forest-800" />
                          <span className="text-justify">{emailSuccess}</span>
                        </div>
                      )}

                      <div className="space-y-1.5">
                        <label
                          htmlFor={`${baseId}-new-email`}
                          className="block text-xs font-bold text-forest-900"
                        >
                          Nuevo correo electrónico
                        </label>
                        <input
                          id={`${baseId}-new-email`}
                          type="email"
                          inputMode="email"
                          autoComplete="email"
                          enterKeyHint="done"
                          required
                          aria-invalid={Boolean(emailTouched && newEmailValidationError)}
                          aria-describedby={`${baseId}-new-email-hint`}
                          value={newEmailInput}
                          onBlur={() => setEmailTouched(true)}
                          onChange={(e) => setNewEmailInput(e.target.value)}
                          placeholder="nuevo@correo.com"
                          className={`w-full min-h-[44px] bg-cream-100 border px-3.5 py-2.5 rounded-xl text-sm outline-none focus:border-forest-900 focus:bg-white ${
                            emailTouched && newEmailValidationError
                              ? 'border-red-400 bg-red-50/40'
                              : 'border-stone-200'
                          }`}
                        />
                        {emailTouched && newEmailValidationError && (
                          <p
                            id={`${baseId}-new-email-hint`}
                            className="text-[11px] font-semibold text-red-700"
                          >
                            {newEmailValidationError}
                          </p>
                        )}
                      </div>

                      <button
                        type="submit"
                        disabled={
                          emailBusy || !newEmailInput.trim() || Boolean(newEmailValidationError)
                        }
                        className="w-full sm:w-auto min-h-[44px] px-5 rounded-xl bg-forest-900 hover:bg-forest-800 disabled:opacity-55 disabled:cursor-not-allowed text-white text-xs font-bold inline-flex items-center justify-center gap-2 cursor-pointer transition-[transform,background-color] duration-150 active:scale-[0.98]"
                      >
                        {emailBusy && <Loader2 size={14} className="animate-spin text-yolk-500" />}
                        <span>Solicitar cambio de correo</span>
                      </button>
                    </form>

                    {/* Estado de protección (equilibra la columna izquierda en PC) */}
                    <div className="bg-white rounded-[26px] border border-stone-200/90 shadow-2xs p-5 space-y-3 flex-1">
                      <p className="text-xs font-bold uppercase tracking-wider text-stone-400">
                        Estado de tu cuenta
                      </p>
                      <ul className="space-y-2.5 text-xs">
                        <li className="flex items-center justify-between gap-2">
                          <span className="text-stone-600">Correo electrónico</span>
                          <span className="px-2.5 py-0.5 rounded-full bg-forest-50 text-forest-800 font-bold">
                            Verificado
                          </span>
                        </li>
                        <li className="flex items-center justify-between gap-2">
                          <span className="text-stone-600">Contraseña de acceso</span>
                          <span className="px-2.5 py-0.5 rounded-full bg-forest-50 text-forest-800 font-bold">
                            Protegida
                          </span>
                        </li>
                        <li className="flex items-center justify-between gap-2">
                          <span className="text-stone-600">Doble autenticación (2FA)</span>
                          <span
                            className={`px-2.5 py-0.5 rounded-full font-bold ${
                              verifiedTotpFactor
                                ? 'bg-emerald-50 text-emerald-800'
                                : 'bg-amber-50 text-amber-800'
                            }`}
                          >
                            {verifiedTotpFactor ? 'Activa' : 'Recomendada'}
                          </span>
                        </li>
                      </ul>
                    </div>
                  </div>

                  {/* Cambiar contraseña */}
                  <form
                    onSubmit={handleUpdatePassword}
                    className="bg-white rounded-[26px] border border-stone-200/90 shadow-2xs p-5 sm:p-6 flex flex-col justify-between gap-4"
                  >
                    <div className="space-y-4">
                      <div className="flex items-start gap-3">
                        <span className="w-10 h-10 rounded-xl bg-cream-100 border border-stone-200 text-forest-900 flex items-center justify-center shrink-0">
                          <KeyRound size={18} />
                        </span>
                        <div>
                          <h3 className="font-serif text-lg font-bold text-forest-900">
                            Cambiar contraseña
                          </h3>
                          <p className="text-xs text-stone-500 mt-0.5">
                            Combina letras y números para mayor seguridad.
                          </p>
                        </div>
                      </div>

                      {passError && (
                        <div className="rounded-xl bg-red-50 border border-red-200 p-3 text-xs text-red-800 flex items-start gap-2">
                          <AlertCircle size={14} className="shrink-0 mt-0.5" />
                          <span>{passError}</span>
                        </div>
                      )}
                      {passSuccess && (
                        <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-3 text-xs font-semibold text-emerald-900 flex items-start gap-2">
                          <CheckCircle2 size={14} className="shrink-0 mt-0.5 text-emerald-700" />
                          <span>{passSuccess}</span>
                        </div>
                      )}

                      <div className="space-y-3">
                        <div className="space-y-1">
                          <label
                            htmlFor={`${baseId}-cur-pass`}
                            className="block text-xs font-bold text-forest-900"
                          >
                            Contraseña actual
                          </label>
                          <div className="relative">
                            <input
                              id={`${baseId}-cur-pass`}
                              type={showCurPass ? 'text' : 'password'}
                              required
                              autoComplete="current-password"
                              value={currentPassword}
                              onChange={(e) => setCurrentPassword(e.target.value)}
                              placeholder="Tu contraseña actual"
                              className="w-full min-h-[44px] bg-cream-100 border border-stone-200 pl-3.5 pr-11 py-2 rounded-xl text-sm outline-none focus:border-forest-900 focus:bg-white"
                            />
                            <button
                              type="button"
                              onClick={() => setShowCurPass((v) => !v)}
                              aria-label={
                                showCurPass
                                  ? 'Ocultar contraseña actual'
                                  : 'Ver contraseña actual'
                              }
                              className="absolute right-1.5 top-1/2 -translate-y-1/2 w-9 h-9 rounded-lg text-stone-400 hover:text-forest-900 hover:bg-cream-200/70 flex items-center justify-center cursor-pointer transition-colors"
                            >
                              {showCurPass ? <EyeOff size={16} /> : <Eye size={16} />}
                            </button>
                          </div>
                        </div>

                        <div className="space-y-1">
                          <label
                            htmlFor={`${baseId}-new-pass`}
                            className="block text-xs font-bold text-forest-900"
                          >
                            Nueva contraseña
                          </label>
                          <div className="relative">
                            <input
                              id={`${baseId}-new-pass`}
                              type={showNewPass ? 'text' : 'password'}
                              required
                              minLength={8}
                              autoComplete="new-password"
                              value={newPassword}
                              onChange={(e) => setNewPassword(e.target.value)}
                              placeholder="Mínimo 8 caracteres"
                              className="w-full min-h-[44px] bg-cream-100 border border-stone-200 pl-3.5 pr-11 py-2 rounded-xl text-sm outline-none focus:border-forest-900 focus:bg-white"
                            />
                            <button
                              type="button"
                              onClick={() => setShowNewPass((v) => !v)}
                              aria-label={
                                showNewPass
                                  ? 'Ocultar nueva contraseña'
                                  : 'Ver nueva contraseña'
                              }
                              className="absolute right-1.5 top-1/2 -translate-y-1/2 w-9 h-9 rounded-lg text-stone-400 hover:text-forest-900 hover:bg-cream-200/70 flex items-center justify-center cursor-pointer transition-colors"
                            >
                              {showNewPass ? <EyeOff size={16} /> : <Eye size={16} />}
                            </button>
                          </div>
                        </div>

                        <div className="space-y-1">
                          <label
                            htmlFor={`${baseId}-conf-pass`}
                            className="block text-xs font-bold text-forest-900"
                          >
                            Confirmar nueva contraseña
                          </label>
                          <div className="relative">
                            <input
                              id={`${baseId}-conf-pass`}
                              type={showConfPass ? 'text' : 'password'}
                              required
                              minLength={8}
                              autoComplete="new-password"
                              value={confirmNewPassword}
                              onChange={(e) => setConfirmNewPassword(e.target.value)}
                              placeholder="Repite tu nueva contraseña"
                              className="w-full min-h-[44px] bg-cream-100 border border-stone-200 pl-3.5 pr-11 py-2 rounded-xl text-sm outline-none focus:border-forest-900 focus:bg-white"
                            />
                            <button
                              type="button"
                              onClick={() => setShowConfPass((v) => !v)}
                              aria-label={
                                showConfPass
                                  ? 'Ocultar confirmación de contraseña'
                                  : 'Ver confirmación de contraseña'
                              }
                              className="absolute right-1.5 top-1/2 -translate-y-1/2 w-9 h-9 rounded-lg text-stone-400 hover:text-forest-900 hover:bg-cream-200/70 flex items-center justify-center cursor-pointer transition-colors"
                            >
                              {showConfPass ? <EyeOff size={16} /> : <Eye size={16} />}
                            </button>
                          </div>
                        </div>
                      </div>

                      {/* Requisitos en vivo */}
                      <div className="rounded-xl bg-cream-100/90 border border-stone-200/80 px-3.5 py-2.5 flex flex-wrap gap-x-4 gap-y-1 text-[11px]">
                        <span
                          className={`inline-flex items-center gap-1.5 font-semibold ${
                            newPassword.length >= 8 ? 'text-emerald-700' : 'text-stone-500'
                          }`}
                        >
                          <CheckCircle2 size={13} />
                          <span>Mínimo 8 caracteres</span>
                        </span>
                        <span
                          className={`inline-flex items-center gap-1.5 font-semibold ${
                            confirmNewPassword.length > 0 && newPassword === confirmNewPassword
                              ? 'text-emerald-700'
                              : 'text-stone-500'
                          }`}
                        >
                          <CheckCircle2 size={13} />
                          <span>Coinciden</span>
                        </span>
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={
                        passBusy ||
                        !currentPassword ||
                        newPassword.length < 8 ||
                        newPassword !== confirmNewPassword
                      }
                      className="w-full sm:w-auto self-start min-h-[44px] px-5 rounded-xl bg-forest-900 hover:bg-forest-800 disabled:opacity-55 disabled:cursor-not-allowed text-white text-xs font-bold inline-flex items-center justify-center gap-2 cursor-pointer transition-[transform,background-color] duration-150 active:scale-[0.98]"
                    >
                      {passBusy && <Loader2 size={14} className="animate-spin text-yolk-500" />}
                      <span>{passBusy ? 'Actualizando...' : 'Actualizar contraseña'}</span>
                    </button>
                  </form>
                </div>
              </div>
            )}

            {/* Tarjeta compacta de soporte para móvil y tablet (< lg) */}
            <div className="lg:hidden bg-white rounded-[22px] border border-stone-200/80 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="space-y-0.5">
                <p className="text-xs font-bold text-forest-900">¿Necesitas ayuda con tu pedido?</p>
                <p className="text-[11px] text-stone-500 flex items-center gap-1.5">
                  <Clock size={11} className="shrink-0" />
                  <span>{SITE_CONFIG.horario}</span>
                </p>
              </div>
              <a
                href={getWhatsAppUrl('Hola Granja Jara, necesito ayuda con mi cuenta o pedido.')}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[40px] px-4 rounded-xl bg-cream-100 hover:bg-cream-200 border border-stone-200 text-forest-900 text-xs font-bold inline-flex items-center justify-center gap-1.5 whitespace-nowrap transition-colors"
              >
                <MessageCircle size={14} className="text-[#189e4b]" />
                <span>WhatsApp Granja Jara</span>
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Pie minimalista del portal de usuario (sin footer promocional pesado) */}
      <footer className="max-w-6xl w-full mx-auto mt-10 pt-5 border-t border-stone-200/80 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-stone-400">
        <p>Granja Jara · Jumbilla, Bongará, Amazonas</p>
        <div className="flex items-center gap-4">
          <Link href="/catalogo" className="hover:text-forest-900 transition-colors">
            Catálogo
          </Link>
          <Link href="/contacto" className="hover:text-forest-900 transition-colors">
            Contacto
          </Link>
          <a
            href={getWhatsAppUrl('Hola Granja Jara, tengo una consulta sobre mi cuenta.')}
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-forest-900 transition-colors"
          >
            WhatsApp
          </a>
          <button
            type="button"
            onClick={() => setFeedbackOpen(true)}
            className="hover:text-forest-900 transition-colors cursor-pointer"
          >
            Reportar problema
          </button>
        </div>
      </footer>

      <FeedbackModal
        open={feedbackOpen}
        onClose={() => setFeedbackOpen(false)}
        defaultContact={profile?.phone || displayEmail}
      />

      {/* AlertDialog: Cerrar sesión */}
      <AlertDialog
        open={logoutDialogOpen}
        tone="danger"
        title="¿Cerrar sesión?"
        description="Saldrás de tu cuenta en este navegador. Podrás volver a ingresar cuando quieras para revisar tus pedidos o mensajes."
        details={
          <p className="font-medium text-forest-900">
            Sesión actual: <span className="font-mono">{displayEmail}</span>
          </p>
        }
        confirmLabel="Sí, cerrar sesión"
        cancelLabel="Cancelar"
        busy={loggingOut}
        onConfirm={handleLogoutConfirm}
        onCancel={() => setLogoutDialogOpen(false)}
      />

      {/* AlertDialog: Desactivar 2FA (directo si ya es aal2; solicita TOTP si es aal1) */}
      {disableMfaDialog && disableMfaNeedsStepUp ? (
        <div
          role="alertdialog"
          aria-modal="true"
          aria-labelledby={`${baseId}-disable-mfa-title`}
          aria-describedby={`${baseId}-disable-mfa-desc`}
          onClick={() => {
            if (!mfaBusy) {
              setDisableMfaDialog(null);
              setDisableMfaCode('');
              setDisableMfaError(null);
            }
          }}
          className="fixed inset-0 z-[110] bg-earth-900/55 backdrop-blur-[3px] p-4 flex items-center justify-center animate-backdrop-in"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[420px] rounded-[26px] bg-white border border-stone-200/90 shadow-2xl p-6 space-y-5 animate-popover relative"
          >
            <button
              type="button"
              disabled={mfaBusy}
              onClick={() => {
                setDisableMfaDialog(null);
                setDisableMfaCode('');
                setDisableMfaError(null);
              }}
              aria-label="Cerrar diálogo"
              className="absolute top-4 right-4 w-9 h-9 rounded-full text-stone-400 hover:text-stone-700 hover:bg-stone-100 disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center cursor-pointer transition-colors"
            >
              <X size={16} />
            </button>

            <div className="flex items-start gap-3.5 pr-7">
              <span className="w-11 h-11 rounded-2xl border bg-red-50 text-red-600 border-red-200/80 flex items-center justify-center shrink-0">
                <ShieldCheck size={21} strokeWidth={2.2} />
              </span>
              <div className="space-y-1.5 min-w-0">
                <h2
                  id={`${baseId}-disable-mfa-title`}
                  className="font-serif text-xl font-bold text-forest-900 leading-snug"
                >
                  Confirma para desactivar 2FA
                </h2>
                <p
                  id={`${baseId}-disable-mfa-desc`}
                  className="text-sm text-stone-600 leading-relaxed text-justify"
                >
                  Por seguridad, ingresa el código de 6 dígitos de tu app autenticadora para desactivar la doble autenticación y revocar los dispositivos confiables.
                </p>
              </div>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                void handleConfirmDisableMfa();
              }}
              className="space-y-4"
            >
              <div>
                <label htmlFor={`${baseId}-disable-mfa-code`} className="sr-only">
                  Código de 6 dígitos de tu app autenticadora
                </label>
                <input
                  id={`${baseId}-disable-mfa-code`}
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  autoFocus
                  required
                  maxLength={6}
                  pattern="[0-9]{6}"
                  value={disableMfaCode}
                  onChange={(e) => {
                    setDisableMfaCode(
                      e.target.value.replace(/[^0-9]/g, '').slice(0, 6)
                    );
                    if (disableMfaError) setDisableMfaError(null);
                  }}
                  placeholder="000000"
                  className="w-full min-h-[52px] bg-cream-100 border border-stone-200 px-4 py-2.5 rounded-2xl text-center font-mono text-2xl font-bold tracking-[0.35em] text-forest-900 outline-none focus:border-forest-900 focus:bg-white"
                />
              </div>

              {disableMfaError && (
                <div
                  role="alert"
                  className="rounded-2xl bg-red-50 border border-red-200 p-3 text-xs text-red-800 flex items-start gap-2"
                >
                  <AlertCircle size={15} className="shrink-0 mt-0.5" />
                  <span>{disableMfaError}</span>
                </div>
              )}

              <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2.5 pt-1">
                <button
                  type="button"
                  disabled={mfaBusy}
                  onClick={() => {
                    setDisableMfaDialog(null);
                    setDisableMfaCode('');
                    setDisableMfaError(null);
                  }}
                  className="min-h-[44px] px-4 rounded-xl bg-cream-100 hover:bg-cream-200 border border-stone-200 text-stone-700 text-sm font-bold cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  Mantener protegida
                </button>
                <button
                  type="submit"
                  disabled={mfaBusy || disableMfaCode.length !== 6}
                  className="min-h-[44px] px-5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-sm font-bold inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed transition-colors"
                >
                  {mfaBusy && <Loader2 size={15} className="animate-spin" />}
                  <span>
                    {mfaBusy ? 'Verificando...' : 'Verificar y desactivar 2FA'}
                  </span>
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : (
        <AlertDialog
          open={Boolean(disableMfaDialog)}
          tone="danger"
          title="¿Desactivar doble autenticación?"
          description="Tu cuenta dejará de pedir el código de 6 dígitos al iniciar sesión, se revocarán tus dispositivos confiables y dependerá únicamente de tu contraseña."
          confirmLabel="Sí, desactivar 2FA"
          cancelLabel="Mantener protegida"
          busy={mfaBusy}
          onConfirm={handleConfirmDisableMfa}
          onCancel={() => {
            setDisableMfaDialog(null);
            setDisableMfaCode('');
            setDisableMfaError(null);
          }}
        />
      )}

      {/* AlertDialog: Revocar dispositivos confiables 2FA */}
      <AlertDialog
        open={revokeDevicesDialogOpen}
        tone="warning"
        title="¿Revocar dispositivos confiables?"
        description="Todos los navegadores y celulares recordados volverán a pedir el código de 6 dígitos de tu app autenticadora la próxima vez que inicien sesión."
        confirmLabel="Sí, revocar confianza"
        cancelLabel="Cancelar"
        busy={revokingDevices}
        onConfirm={async () => {
          if (!session) return;
          setRevokingDevices(true);
          setMfaError(null);
          try {
            await revokeAllTrustedMfaDevices(session.access_token, session.user.id);
            setTrustedDevices([]);
            setMfaSuccess('Dispositivos confiables revocados. Se volverá a pedir el código 2FA al ingresar.');
            setRevokeDevicesDialogOpen(false);
          } catch (err) {
            setMfaError(
              err instanceof Error
                ? err.message
                : 'No se pudieron revocar los dispositivos confiables.'
            );
          } finally {
            setRevokingDevices(false);
          }
        }}
        onCancel={() => setRevokeDevicesDialogOpen(false)}
      />

      {/* AlertDialog: Confirmar cambio de correo */}
      <AlertDialog
        open={emailDialogOpen}
        tone="warning"
        title="¿Confirmar cambio de correo?"
        description="Enviaremos un enlace de verificación al nuevo correo. Hasta que confirmes ese enlace, seguirás iniciando sesión con tu correo actual."
        details={
          <p className="text-stone-700">
            Nuevo correo:{' '}
            <strong className="font-mono text-forest-900">
              {newEmailInput.trim().toLowerCase()}
            </strong>
          </p>
        }
        confirmLabel="Enviar confirmación"
        cancelLabel="Cancelar"
        busy={emailBusy}
        onConfirm={handleConfirmEmailChange}
        onCancel={() => setEmailDialogOpen(false)}
      />
    </div>
  );
}
