'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function RegisterPage() {
  const router = useRouter();
  const [form, setForm] = useState({
    nombre: '',
    email: '',
    password: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.message || 'Error al registrarse');
      }

      alert('¡Cuenta creada con éxito! Ahora puede iniciar sesión.');
      router.push('/login');
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 py-32 bg-cream-100 relative overflow-hidden">
      <div className="absolute top-0 left-0 w-96 h-96 bg-yolk-500 rounded-br-full opacity-5 -z-10"></div>
      <div className="absolute bottom-0 right-0 w-96 h-96 bg-forest-900 rounded-tl-full opacity-5 -z-10"></div>

      <div className="max-w-md w-full animate-slide-up">
        <header className="text-center mb-12 space-y-6">
          <div className="w-24 h-24 bg-yolk-500 rounded-farm flex items-center justify-center mx-auto text-4xl shadow-2xl border-4 border-white transform rotate-3 hover:rotate-0 transition-transform">
            🐣
          </div>
          <div className="space-y-2">
            <h1 className="text-5xl font-serif text-forest-900 italic tracking-tighter">Únase a la Familia</h1>
            <p className="text-stone-500 font-medium uppercase tracking-[0.3em] text-[10px]">Granja Jara · Registro de Clientes</p>
          </div>
        </header>

        <div className="bg-white p-12 rounded-[3.5rem] shadow-soft border border-stone-100">
          <form onSubmit={handleSubmit} className="space-y-8">
            <div className="space-y-6">
              <div className="space-y-3">
                <label className="text-[11px] font-bold text-forest-800 uppercase tracking-widest ml-1 flex items-center gap-2">
                  Nombre Completo
                </label>
                <input
                  type="text"
                  className="w-full bg-cream-100/50 border-2 border-stone-50 p-5 rounded-2xl focus:border-yolk-500 outline-none transition-all text-stone-800 font-medium text-lg"
                  value={form.nombre}
                  onChange={e => setForm({...form, nombre: e.target.value})}
                  placeholder="Ej: Leonid Jara"
                  required
                />
              </div>

              <div className="space-y-3">
                <label className="text-[11px] font-bold text-forest-800 uppercase tracking-widest ml-1 flex items-center gap-2">
                  Correo Electrónico
                </label>
                <input
                  type="email"
                  className="w-full bg-cream-100/50 border-2 border-stone-50 p-5 rounded-2xl focus:border-yolk-500 outline-none transition-all text-stone-800 font-medium text-lg"
                  value={form.email}
                  onChange={e => setForm({...form, email: e.target.value})}
                  placeholder="su@correo.com"
                  required
                />
              </div>

              <div className="space-y-3">
                <label className="text-[11px] font-bold text-forest-800 uppercase tracking-widest ml-1 flex items-center gap-2">
                  Cree una Contraseña
                </label>
                <input
                  type="password"
                  className="w-full bg-cream-100/50 border-2 border-stone-50 p-5 rounded-2xl focus:border-yolk-500 outline-none transition-all text-stone-800 font-medium text-lg"
                  value={form.password}
                  onChange={e => setForm({...form, password: e.target.value})}
                  placeholder="••••••••"
                  required
                />
              </div>
            </div>

            {error && (
              <div className="bg-red-50 text-terracotta p-5 rounded-2xl text-sm text-center font-bold italic border border-red-100">
                ⚠️ {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-forest-900 hover:bg-forest-800 text-white font-bold py-6 rounded-3xl shadow-2xl transition-all transform active:scale-95 flex items-center justify-center gap-4 text-sm tracking-widest uppercase"
            >
              {loading ? (
                <div className="w-6 h-6 border-3 border-white/20 border-t-white rounded-full animate-spin"></div>
              ) : (
                <>
                  <span>CREAR MI CUENTA</span>
                  <span className="text-yolk-500 text-xl">→</span>
                </>
              )}
            </button>
          </form>
        </div>

        <div className="mt-12 text-center space-y-6">
          <p className="text-xs text-stone-400 font-light max-w-xs mx-auto italic leading-relaxed">
            ¿Ya tiene una cuenta?
          </p>
          <div className="pt-6 border-t border-stone-200">
             <Link href="/login" className="text-forest-900 text-xs hover:text-yolk-600 transition-colors uppercase tracking-[0.3em] font-black border-b-2 border-yolk-500 pb-1">
               Iniciar Sesión
             </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
