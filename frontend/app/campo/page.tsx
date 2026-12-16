'use client';

import { useAuth } from '@/context/AuthContext';
import Link from 'next/link';

export default function OperatorDashboard() {
  const { user, logout } = useAuth();

  const tools = [
    {
      label: '¿Qué empacar hoy?',
      desc: 'Lista de pedidos pagados por preparar',
      icon: '📦',
      link: '/campo/despacho',
      color: 'bg-blue-600'
    },
    {
      label: 'Anotar Producción',
      desc: 'Registro táctil de postura diaria',
      icon: '🥚',
      link: '/campo/postura',
      color: 'bg-sage-600'
    },
    {
      label: 'Reportar Bajas',
      desc: 'Mortalidad o retiro de aves',
      icon: '📉',
      link: '/campo/bajas',
      color: 'bg-terracotta'
    },
  ];

  return (
    <div className="min-h-screen bg-stone-50 flex flex-col">
      {/* Barra de Sesión Superior */}
      <div className="bg-sage-900 text-white px-6 py-5 flex justify-between items-center sticky top-0 z-50 shadow-md">
        <div className="flex flex-col">
          <span className="text-[10px] uppercase tracking-widest text-sage-400 font-bold leading-none mb-1">Operario</span>
          <span className="font-serif text-lg font-bold">{user?.nombre || 'Cargando...'}</span>
        </div>
        <button
          onClick={logout}
          className="bg-white/10 hover:bg-white/20 p-3 rounded-xl transition-all"
        >
          👋
        </button>
      </div>

      <main className="p-6 space-y-8 flex-1">
        <header className="py-4">
           <h1 className="text-3xl font-serif text-sage-950 italic">Hola, {user?.nombre?.split(' ')[0]}</h1>
           <p className="text-stone-500 font-light mt-1">¿Qué labor realizaremos hoy?</p>
        </header>

        <div className="grid grid-cols-1 gap-6">
          {tools.map((tool) => (
            <Link
              key={tool.link}
              href={tool.link}
              className="group bg-white p-8 rounded-[2.5rem] shadow-organic border border-stone-100 flex items-center gap-6 active:scale-[0.98] transition-all"
            >
              <div className={`w-20 h-20 ${tool.color} rounded-[1.5rem] flex items-center justify-center text-4xl shadow-lg`}>
                {tool.icon}
              </div>
              <div className="flex-1 space-y-1">
                <h2 className="text-xl font-serif text-sage-900 font-bold">{tool.label}</h2>
                <p className="text-sm text-stone-400 font-light italic">{tool.desc}</p>
              </div>
              <span className="text-stone-200 text-2xl group-active:translate-x-2 transition-transform">→</span>
            </Link>
          ))}
        </div>
      </main>

      <footer className="p-8 text-center">
         <p className="text-[10px] text-stone-300 uppercase tracking-[0.4em] font-bold">
            Granja Jara · Control de Campo
         </p>
      </footer>
    </div>
  );
}
