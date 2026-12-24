'use client';

import { useState, useId } from 'react';
import Link from 'next/link';
import {
  Sprout,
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
} from 'lucide-react';
import { signInWithPassword, signUpAdminAccount } from '@/lib/supabase';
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
  const [email, setEmail] = useState('leonidcalongos@gmail.com');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setInfo(null);
    setLoading(true);
    try {
      if (mode === 'login') {
        const session = await signInWithPassword(email, password);
        onSuccess(session);
      } else {
        const res = await signUpAdminAccount(email, password);
        if (res.session) {
          onSuccess(res.session);
        } else if (res.needsEmailConfirmation) {
          setInfo(
            'Te enviamos un correo de confirmación. Revisa tu bandeja de entrada, confirma el enlace y luego inicia sesión aquí.'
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

  return (
    <div className="min-h-screen bg-cream-100 flex flex-col justify-between relative overflow-hidden">
      {/* Banda curva superior */}
      <div className="bg-forest-900 pt-10 pb-24 px-4 text-center relative">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-44 rounded-full bg-yolk-500/12 blur-3xl"
        />
        <div className="relative z-10 max-w-md mx-auto space-y-3">
          <div className="w-16 h-16 mx-auto rounded-2xl bg-yolk-500 text-forest-900 flex items-center justify-center shadow-vibrant">
            <Sprout size={32} strokeWidth={2.2} aria-hidden="true" />
          </div>
          <div>
            <h1 className="font-serif text-3xl font-bold text-white">Granja Jara</h1>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-yolk-500 mt-0.5">
              Panel del Negocio · /admin
            </p>
          </div>
        </div>
      </div>

      {/* Tarjeta de acceso */}
      <main className="flex-1 px-4 -mt-14 pb-10 relative z-20 flex items-start justify-center">
        <div className="w-full max-w-md bg-white rounded-3xl border border-stone-200/90 shadow-soft p-6 sm:p-8 space-y-6">
          <div className="grid grid-cols-2 bg-cream-100 p-1 rounded-xl border border-stone-200 gap-1">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setError(null);
                setInfo(null);
              }}
              className={`py-2 rounded-lg text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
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
              className={`py-2 rounded-lg text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                mode === 'activate'
                  ? 'bg-forest-900 text-white shadow-2xs'
                  : 'text-stone-600 hover:text-forest-900'
              }`}
            >
              Primera vez
            </button>
          </div>

          <div className="text-center space-y-1">
            <h2 className="font-serif text-2xl font-bold text-forest-900">
              {mode === 'login' ? 'Bienvenido' : 'Activar acceso admin'}
            </h2>
            <p className="text-xs sm:text-sm text-stone-600">
              {mode === 'login'
                ? 'Gestiona pedidos, comprobantes Yape, mensajes y ventas desde celular o PC.'
                : 'Crea tu contraseña con un correo autorizado como administrador.'}
            </p>
          </div>

          {error && (
            <div className="rounded-xl bg-red-50 border border-red-200 p-3 text-xs text-red-800 flex items-start gap-2">
              <AlertCircle size={15} className="shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {info && (
            <div className="rounded-xl bg-forest-50 border border-forest-200 p-3 text-xs text-forest-900 flex items-start gap-2">
              <CheckCircle2 size={15} className="shrink-0 mt-0.5 text-forest-800" />
              <span>{info}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label htmlFor={`${baseId}-email`} className="block text-xs font-semibold text-forest-900">
                Correo electrónico
              </label>
              <div className="relative">
                <Mail
                  size={16}
                  aria-hidden="true"
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-400"
                />
                <input
                  id={`${baseId}-email`}
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@correo.com"
                  className="w-full min-h-[46px] bg-cream-100 border border-stone-200 pl-10 pr-4 py-2.5 rounded-xl text-sm text-stone-800 outline-none focus:border-forest-900 focus:bg-white"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor={`${baseId}-pass`} className="block text-xs font-semibold text-forest-900">
                Contraseña {mode === 'activate' && '(mín. 6 caracteres)'}
              </label>
              <div className="relative">
                <Lock
                  size={16}
                  aria-hidden="true"
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-400"
                />
                <input
                  id={`${baseId}-pass`}
                  type={showPass ? 'text' : 'password'}
                  required
                  minLength={6}
                  autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full min-h-[46px] bg-cream-100 border border-stone-200 pl-10 pr-11 py-2.5 rounded-xl text-sm text-stone-800 outline-none focus:border-forest-900 focus:bg-white"
                />
                <button
                  type="button"
                  onClick={() => setShowPass((p) => !p)}
                  aria-label={showPass ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                  className="absolute right-2 top-1/2 -translate-y-1/2 w-9 h-9 rounded-lg text-stone-500 hover:text-forest-900 flex items-center justify-center cursor-pointer"
                >
                  {showPass ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-sheen w-full min-h-[48px] bg-forest-900 hover:bg-forest-800 disabled:opacity-60 text-white rounded-xl font-bold text-sm flex items-center justify-center gap-2 cursor-pointer shadow-soft"
            >
              {mode === 'login' ? (
                <LogIn size={17} className="text-yolk-500" />
              ) : (
                <UserPlus size={17} className="text-yolk-500" />
              )}
              <span>
                {loading
                  ? 'Verificando...'
                  : mode === 'login'
                  ? 'Ingresar al panel'
                  : 'Crear contraseña de acceso'}
              </span>
            </button>
          </form>

          {canInstallPwa && (
            <button
              type="button"
              onClick={onInstallPwa}
              className="w-full min-h-[42px] bg-forest-50 hover:bg-forest-100 border border-forest-200 text-forest-900 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer transition-colors"
            >
              <Smartphone size={15} />
              <span>Instalar app en tu celular o PC (PWA)</span>
            </button>
          )}

          <div className="pt-2 border-t border-stone-100 text-center">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-stone-500 hover:text-forest-900 transition-colors"
            >
              <ArrowLeft size={13} />
              <span>Volver a la web pública</span>
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
