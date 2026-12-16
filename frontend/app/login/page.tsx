'use client';

import { useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import Link from 'next/link';

export default function LoginPage() {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      await login(email, password);
    } catch (err) {
      setError('Credenciales no autorizadas. Verifique su acceso institucional.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 py-32 bg-cream-100 relative overflow-hidden">
      {/* Background Shapes */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-sage-500 rounded-bl-full opacity-5 -z-10"></div>
      <div className="absolute bottom-0 left-0 w-96 h-96 bg-yolk-500 rounded-tr-full opacity-5 -z-10"></div>

      <div className="max-w-md w-full animate-slide-up">
        <header className="text-center mb-12 space-y-6">
          <div className="w-24 h-24 bg-sage-900 rounded-farm flex items-center justify-center mx-auto text-4xl shadow-2xl border-4 border-yolk-500 transform -rotate-3 hover:rotate-0 transition-transform">
            🌿
          </div>
          <div className="space-y-2">
            <h1 className="text-5xl font-serif text-sage-900 italic tracking-tighter">Mi cuenta</h1>
            <p className="text-stone-500 font-black uppercase tracking-[0.3em] text-[10px]">Granja Jara ·  Acceso de Clientes</p>
          </div>
        </header>

        <div className="bg-white p-12 rounded-[3.5rem] shadow-soft border border-stone-100 relative">

          <form onSubmit={handleSubmit} className="space-y-10 relative z-10">
            <div className="space-y-6">
              <div className="space-y-3">
                <label className="text-[11px] font-black text-sage-900 uppercase tracking-widest ml-1 flex items-center gap-2">
                  <span className="w-2 h-2 bg-yolk-500 rounded-full shadow-sm"></span>
                  Correo electrónico
                </label>
                <input
                  type="email"
                  className="w-full bg-cream-50 border-2 border-stone-50 p-5 rounded-2xl focus:border-yolk-500 outline-none transition-all text-stone-800 font-medium text-lg placeholder:text-stone-300 shadow-inner"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="usuario@granjajara.com"
                  required
                />
              </div>

              <div className="space-y-3">
                <label className="text-[11px] font-black text-sage-900 uppercase tracking-widest ml-1 flex items-center gap-2">
                  <span className="w-2 h-2 bg-yolk-500 rounded-full shadow-sm"></span>
                  Contraseña
                </label>
                <input
                  type="password"
                  className="w-full bg-cream-50 border-2 border-stone-50 p-5 rounded-2xl focus:border-yolk-500 outline-none transition-all text-stone-800 font-medium text-lg placeholder:text-stone-300 shadow-inner"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                />
              </div>
            </div>

            {error && (
              <div className="bg-red-50 text-terracotta p-5 rounded-2xl text-sm text-center font-bold italic border border-red-100 animate-in zoom-in duration-300">
                ⚠️ {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-sage-900 hover:bg-sage-800 text-white font-black py-6 rounded-3xl shadow-xl transition-all transform active:scale-95 flex items-center justify-center gap-4 text-xs tracking-[0.3em] uppercase"
            >
              {loading ? (
                <div className="w-6 h-6 border-3 border-white/20 border-t-white rounded-full animate-spin"></div>
              ) : (
                <>
                  <span>Iniciar Sesión</span>
                  <span className="text-yolk-500 text-xl">→</span>
                </>
              )}
            </button>
          </form>
        </div>

        <div className="mt-16 text-center space-y-6">
          <p className="text-xs text-stone-400 font-light max-w-xs mx-auto italic leading-relaxed">
            "Este acceso está monitoreado. Por favor, cierre su sesión al finalizar su jornada en campo o administración."
          </p>
          <div className="pt-6 border-t border-stone-200">
             <Link href="/" className="text-sage-900 text-xs hover:text-yolk-600 transition-colors uppercase tracking-[0.3em] font-black border-b-2 border-yolk-500 pb-1">
               Volver al Inicio Público
             </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
