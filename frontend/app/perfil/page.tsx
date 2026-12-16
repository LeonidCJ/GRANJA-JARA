'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import Link from 'next/link';

export default function PerfilPage() {
  const { user, token } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (token) {
      fetch(`${process.env.NEXT_PUBLIC_API_URL}/pedidos/mis-pedidos`, {
        headers: { 'Authorization': `Bearer ${token}` }
      })
        .then(res => res.json())
        .then(data => {
          if (Array.isArray(data)) setOrders(data);
          setLoading(false);
        })
        .catch(() => setLoading(false));
    }
  }, [token]);

  if (!user) return (
    <div className="min-h-screen flex items-center justify-center p-6 text-center">
       <div className="space-y-6">
          <p className="font-serif text-2xl text-stone-400 italic">Por favor, inicie sesión para ver su historial.</p>
          <Link href="/login" className="inline-block bg-yolk-500 px-8 py-3 rounded-full font-bold uppercase tracking-widest text-xs">Ingresar</Link>
       </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-stone-50 py-32 px-6 sm:px-12">
      <div className="max-w-5xl mx-auto space-y-16">
        {/* Cabecera de Perfil */}
        <header className="flex flex-col md:flex-row justify-between items-center gap-8 bg-white p-10 rounded-[3rem] shadow-organic border border-stone-100">
           <div className="flex items-center gap-6">
              <div className="w-24 h-24 bg-forest-900 rounded-farm flex items-center justify-center text-4xl shadow-xl border-4 border-yolk-500">
                🌿
              </div>
              <div className="space-y-1">
                 <h1 className="text-4xl font-serif text-forest-900 italic">Hola, {user.nombre}</h1>
                 <p className="text-stone-400 font-medium uppercase tracking-widest text-[10px]">Cliente de la Familia Jara</p>
              </div>
           </div>
           <div className="flex gap-4">
              <Link href="/catalogo" className="bg-yolk-500 hover:bg-yolk-600 px-8 py-3 rounded-full font-bold text-xs uppercase tracking-widest transition-all">Seguir Comprando</Link>
           </div>
        </header>

        {/* Historial de Pedidos */}
        <section className="space-y-8">
           <div className="flex justify-between items-end border-b border-stone-200 pb-6">
              <h2 className="text-3xl font-serif text-forest-900 italic">Mis Pedidos</h2>
              <span className="text-[10px] font-bold text-stone-400 uppercase tracking-widest">{orders.length} órdenes registradas</span>
           </div>

           {loading ? (
             <div className="p-20 text-center font-serif italic text-stone-400">Consultando la bitácora...</div>
           ) : orders.length > 0 ? (
             <div className="grid grid-cols-1 gap-8">
               {orders.map((order: any) => (
                 <div key={order.id} className="bg-white p-8 rounded-[2.5rem] shadow-soft border border-stone-100 grid grid-cols-1 md:grid-cols-4 gap-8 items-center">
                    <div className="space-y-2">
                       <p className="text-[10px] font-bold text-stone-400 uppercase tracking-widest">Orden</p>
                       <p className="text-2xl font-serif font-bold text-forest-900"># {order.id}</p>
                    </div>

                    <div className="space-y-2">
                       <p className="text-[10px] font-bold text-stone-400 uppercase tracking-widest">Estado</p>
                       <span className={`inline-block px-4 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest shadow-sm ${
                         order.estadoPedido === 'PAGADO' ? 'bg-green-100 text-green-700' :
                         order.estadoPedido === 'ENVIADO' ? 'bg-blue-100 text-blue-700' :
                         'bg-yolk-100 text-forest-900'
                       }`}>
                         {order.estadoPedido.replace('_', ' ')}
                       </span>
                    </div>

                    <div className="space-y-2">
                       <p className="text-[10px] font-bold text-stone-400 uppercase tracking-widest">Total</p>
                       <p className="text-xl font-serif text-forest-900 italic">S/ {parseFloat(order.total).toFixed(2)}</p>
                    </div>

                    <div className="text-right">
                       <button className="text-forest-900 text-xs font-bold uppercase tracking-widest border-b-2 border-yolk-500 pb-1 opacity-50 cursor-not-allowed">Detalles</button>
                    </div>
                 </div>
               ))}
             </div>
           ) : (
             <div className="bg-white p-20 rounded-[3rem] border border-dashed border-stone-200 text-center space-y-6">
                <div className="text-5xl opacity-20">🧺</div>
                <p className="font-serif text-xl text-stone-400 italic">Aún no ha realizado pedidos con nosotros.</p>
                <Link href="/catalogo" className="inline-block border-2 border-forest-900 px-8 py-3 rounded-full font-bold uppercase tracking-widest text-xs hover:bg-forest-900 hover:text-white transition-all">Explorar Tienda</Link>
             </div>
           )}
        </section>
      </div>
    </div>
  );
}
