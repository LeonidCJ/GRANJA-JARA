'use client';

import { useState, useId } from 'react';
import Link from 'next/link';
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  LogIn,
  Smartphone,
  ArrowLeft,
  AlertCircle,
  CheckCircle2,
  UserPlus,
  ShieldCheck,
} from 'lucide-react';
import BrandLogo from '@/components/ui/BrandLogo';
import {
  authListMfaFactors,
  authSignInRaw,
  authVerifyTotp,
  isCurrentDeviceTrustedForMfa,
  saveStoredSession,
  signOutSession,
  signUpAdminAccount,
  TRUSTED_MFA_DAYS,
  trustCurrentDeviceForMfa,
  verifyIsAdmin,
} from '@/lib/supabase';
import type { AuthSession } from '@/lib/types';

interface AdminLoginProps {
  onSuccess: (session: AuthSession) => void;
  canInstallPwa: boolean;
  onInstallPwa: () => void;
}

export default function AdminLogin({
  onSuccess,
  canInstallPwa,
  onInstallPwa,
}: AdminLoginProps) {
  const baseId = useId();
  const [mode, setMode] = useState<'login' | 'activate'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [mfaChallenge, setMfaChallenge] = useState<{
    pendingSession: AuthSession;
    factorId: string;
  } | null>(null);
  const [mfaCode, setMfaCode] = useState('');
  const [trustDevice, setTrustDevice] = useState(true);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setInfo(null);
    setLoading(true);
    try {
      if (mode === 'login') {
        const rawSession = await authSignInRaw(email, password);
        const isAdmin = await verifyIsAdmin(rawSession.access_token);
        if (!isAdmin) {
          await signOutSession(rawSession.access_token).catch(() => {});
          throw new Error(
            'Esta cuenta no está autorizada como administrador de Granja Jara.'
          );
        }
        const factors = await authListMfaFactors(rawSession.access_token).catch(() => []);
        const verifiedTotp = factors.find(
          (f) => f.factor_type === 'totp' && f.status === 'verified'
        );
        if (verifiedTotp) {
          const trusted = await isCurrentDeviceTrustedForMfa(
            rawSession.access_token,
            rawSession.user.id
          ).catch(() => false);
          if (!trusted) {
            setMfaChallenge({ pendingSession: rawSession, factorId: verifiedTotp.id });
            setMfaCode('');
            return;
          }
        }
        saveStoredSession(rawSession);
        onSuccess(rawSession);
      } else {
        const res = await signUpAdminAccount(email, password);
        if (res.session) {
          onSuccess(res.session);
        } else if (res.needsEmailConfirmation) {
          setInfo(
            'Te enviamos un correo de confirmación. Revisa tu bandeja de entrada (o Spam), confirma el enlace y luego inicia sesión aquí.'
          );
          setMode('login');
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo iniciar sesión.');
    } finally {
      setLoading(false);
    }
  };

  const handleMfaVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!mfaChallenge) return;
    setError(null);
    setLoading(true);
    try {
      const upgraded = await authVerifyTotp(
        mfaChallenge.pendingSession.access_token,
        mfaChallenge.factorId,
        mfaCode
      );
      if (trustDevice) {
        await trustCurrentDeviceForMfa(
          upgraded.access_token,
          upgraded.user.id,
          TRUSTED_MFA_DAYS
        ).catch(() => {});
      }
      saveStoredSession(upgraded);
      setMfaChallenge(null);
      setMfaCode('');
      onSuccess(upgraded);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Código incorrecto o expirado. Verifica en tu app autenticadora.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-cream-100 flex flex-col justify-between relative overflow-hidden">
      {/* Contenido principal limpio estilo app */}
      <main className="flex-1 flex flex-col items-center justify-center px-4 sm:px-6 pt-10 pb-8 relative z-20">
        <div className="w-full max-w-md mx-auto sm:bg-white sm:rounded-3xl sm:border sm:border-stone-200/90 sm:shadow-soft sm:p-8 space-y-6">
          {/* Emblema de marca centrado */}
          <div className="text-center space-y-2">
            <div className="inline-flex items-center justify-center">
              <BrandLogo
                size={96}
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
                {mfaChallenge ? 'Verificación en dos pasos' : 'Panel Administrativo'}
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
                    Código de tu app autenticadora
                  </p>
                  <p className="text-xs text-stone-600 leading-relaxed text-justify">
                    Escribe los 6 dígitos para confirmar el acceso administrativo de{' '}
                    <strong className="text-forest-900 break-all">
                      {mfaChallenge.pendingSession.user.email}
                    </strong>
                    .
                  </p>
                </div>
              </div>

              {error && (
                <div className="rounded-2xl bg-red-50 border border-red-200 p-3 text-xs text-red-800 flex items-start gap-2">
                  <AlertCircle size={15} className="shrink-0 mt-0.5" />
                  <span>{error}</span>
                </div>
              )}

              <form onSubmit={handleMfaVerify} className="space-y-4">
                <div>
                  <label htmlFor={`${baseId}-mfa`} className="sr-only">
                    Código de 6 dígitos
                  </label>
                  <input
                    id={`${baseId}-mfa`}
                    type="text"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    required
                    maxLength={6}
                    pattern="[0-9]{6}"
                    value={mfaCode}
                    onChange={(e) =>
                      setMfaCode(e.target.value.replace(/[^0-9]/g, '').slice(0, 6))
                    }
                    placeholder="000000"
                    className="w-full min-h-[56px] bg-white sm:bg-cream-100 border border-stone-200/90 px-4 py-3 rounded-2xl text-center font-mono text-2xl font-bold tracking-[0.35em] text-forest-900 outline-none focus:border-forest-900 focus:bg-white shadow-2xs"
                  />
                </div>

                <label className="flex items-start gap-2.5 px-1 text-xs text-stone-600 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={trustDevice}
                    onChange={(e) => setTrustDevice(e.target.checked)}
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
                  disabled={loading || mfaCode.length !== 6}
                  className="btn-sheen w-full min-h-[52px] bg-forest-900 hover:bg-forest-800 disabled:opacity-60 text-white rounded-2xl font-bold text-base flex items-center justify-center gap-2 cursor-pointer shadow-soft"
                >
                  <ShieldCheck size={18} className="text-yolk-500" />
                  <span>{loading ? 'Verificando...' : 'Verificar e ingresar'}</span>
                </button>
              </form>

              <div className="text-center">
                <button
                  type="button"
                  onClick={() => {
                    setMfaChallenge(null);
                    setMfaCode('');
                    setError(null);
                  }}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-stone-500 hover:text-forest-900 cursor-pointer transition-colors"
                >
                  <ArrowLeft size={13} />
                  <span>Volver al inicio de sesión</span>
                </button>
              </div>
            </div>
          ) : (
            <>
              {/* Selector Ingresar / Primera vez */}
          <div className="grid grid-cols-2 bg-cream-200/80 p-1 rounded-2xl border border-stone-200/80 gap-1">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setError(null);
                setInfo(null);
              }}
              className={`py-2 rounded-xl text-xs font-bold transition-[background-color,color,box-shadow] duration-150 cursor-pointer ${
                mode === 'login'
                  ? 'bg-forest-900 text-white shadow-2xs'
                  : 'text-stone-600 hover:text-forest-900'
              }`}
            >
              Ingresar
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('activate');
                setError(null);
                setInfo(null);
              }}
              className={`py-2 rounded-xl text-xs font-bold transition-[background-color,color,box-shadow] duration-150 cursor-pointer ${
                mode === 'activate'
                  ? 'bg-forest-900 text-white shadow-2xs'
                  : 'text-stone-600 hover:text-forest-900'
              }`}
            >
              Primera vez
            </button>
          </div>

          <div className="text-center space-y-0.5">
            <h2 className="font-serif text-2xl font-bold text-forest-900">
              {mode === 'login' ? 'Bienvenido' : 'Activar cuenta'}
            </h2>
            <p className="text-xs text-stone-500">
              {mode === 'login'
                ? 'Ingresa a tu cuenta'
                : 'Crea tu contraseña con un correo autorizado'}
            </p>
          </div>

          {error && (
            <div className="rounded-2xl bg-red-50 border border-red-200 p-3 text-xs text-red-800 flex items-start gap-2">
              <AlertCircle size={15} className="shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {info && (
            <div className="rounded-2xl bg-forest-50 border border-forest-200 p-3 text-xs text-forest-900 flex items-start gap-2">
              <CheckCircle2 size={15} className="shrink-0 mt-0.5 text-forest-800" />
              <span>{info}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-3.5">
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
                placeholder="Usuario o correo"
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
                autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={mode === 'login' ? 'Contraseña' : 'Nueva contraseña (mín. 6)'}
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

            <button
              type="submit"
              disabled={loading}
              className="btn-sheen w-full min-h-[52px] bg-forest-900 hover:bg-forest-800 disabled:opacity-60 disabled:cursor-not-allowed text-white rounded-2xl font-bold text-base flex items-center justify-center gap-2 cursor-pointer shadow-soft mt-1"
            >
              {mode === 'login' ? (
                <LogIn size={18} className="text-yolk-500" />
              ) : (
                <UserPlus size={18} className="text-yolk-500" />
              )}
              <span>
                {loading
                  ? 'Verificando...'
                  : mode === 'login'
                  ? 'Ingresar'
                  : 'Crear contraseña'}
              </span>
            </button>
          </form>

          {canInstallPwa && (
            <button
              type="button"
              onClick={onInstallPwa}
              className="w-full min-h-[42px] bg-forest-50 hover:bg-forest-100 border border-forest-200 text-forest-900 rounded-2xl text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer transition-colors"
            >
              <Smartphone size={15} />
              <span>Instalar app en tu celular o PC</span>
            </button>
          )}

          <div className="pt-1 text-center">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-stone-500 hover:text-forest-900 transition-colors"
            >
              <ArrowLeft size={13} />
              <span>Volver a la web pública</span>
            </Link>
          </div>
            </>
          )}
        </div>
      </main>

      {/* Pie curvo campestre inspirado en el diseño de referencia */}
      <footer className="relative w-full mt-auto select-none">
        <svg
          aria-hidden="true"
          viewBox="0 0 1440 150"
          preserveAspectRatio="none"
          className="w-full h-24 sm:h-28 block"
        >
          {/* Colina suave de fondo */}
          <path
            d="M0,90 C280,25 560,120 920,65 C1150,30 1320,55 1440,80 L1440,150 L0,150 Z"
            fill="#d9e8dc"
          />
          {/* Colina principal verde bosque */}
          <path
            d="M0,105 C360,55 720,125 1100,82 C1260,64 1360,72 1440,86 L1440,150 L0,150 Z"
            fill="#264d32"
          />
        </svg>
        <div className="bg-forest-900 pb-6 pt-1 text-center px-4">
          <p className="text-sm font-medium text-white/95 tracking-wide">
            Tu negocio, en tus manos
          </p>
          <p className="text-[11px] text-yolk-500/90 mt-0.5">
            Granja Jara, Jumbilla, Amazonas
          </p>
        </div>
      </footer>
    </div>
  );
}
