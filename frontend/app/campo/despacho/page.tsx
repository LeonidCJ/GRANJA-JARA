'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import Link from 'next/link';

export default function DespachoOperario() {
  const { token } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchPending = async () => {
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/pedidos/pendientes-despacho`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      setOrders(data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) fetchPending();
  }, [token]);

  const markAsSent = async (id: number) => {
    try {
      await fetch(`${process.env.NEXT_PUBLIC_API_URL}/pedidos/${id}/estado`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ estado: 'ENVIADO' }),
      });
      fetchPending();
      alert('¡Pedido marcado como enviado!');
    } catch (error) {
      alert('Error al actualizar.');
    }
  };

  if (loading) return <div className="p-20 text-center font-serif italic">Consultando pedidos...</div>;

  return (
    <div className="min-h-screen bg-stone-50 p-6">
      <div className="max-w-md mx-auto space-y-8 pb-32">
        <header className="flex items-center gap-4">
           <Link href="/campo" className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center shadow-sm text-2xl">←</Link>
           <div>
             <h1 className="text-2xl font-serif text-sage-950 font-bold">Por Empacar</h1>
             <p className="text-stone-400 text-xs uppercase tracking-widest font-bold">Pedidos listos para despacho</p>
           </div>
        </header>

        <div className="space-y-6">
          {orders.map((order: any) => (
            <div key={order.id} className="bg-white rounded-[2.5rem] shadow-organic border border-stone-100 overflow-hidden">
               <div className="bg-blue-600 px-8 py-3 flex justify-between items-center text-white">
                  <span className="font-serif font-bold tracking-tight">#{order.id}</span>
                  <span className="text-[10px] font-black uppercase tracking-widest bg-white/20 px-3 py-1 rounded-full">Pagado</span>
               </div>

               <div className="p-8 space-y-6">
                  <div className="space-y-1">
                     <p className="text-[10px] font-black text-stone-400 uppercase tracking-widest">Cliente</p>
                     <p className="text-xl font-serif text-forest-900 font-bold leading-none">{order.cliente?.nombres} {order.cliente?.apellidos}</p>
                     <p className="text-xs text-stone-500 italic">{order.direccionEnvio}</p>
                  </div>

                  <div className="space-y-4 bg-stone-50 p-6 rounded-2xl border border-stone-100">
                     <p className="text-[10px] font-black text-stone-400 uppercase tracking-widest">Lista de Empaque</p>
                     <div className="space-y-3">
                        {order.detalles.map((det: any) => (
                           <div key={det.id} className="flex justify-between items-center">
                              <div className="flex flex-col">
                                 <span className="font-bold text-sage-900 text-sm">{det.producto?.nombre}</span>
                                 <span className="text-[10px] text-stone-400 uppercase">{det.producto?.raza?.nombre}</span>
                              </div>
                              <span className="bg-yolk-500 text-forest-900 font-black h-10 w-10 rounded-full flex items-center justify-center text-sm shadow-sm">
                                 x{det.cantidad}
                              </span>
                           </div>
                        ))}
                     </div>
                  </div>

                  <button
                    onClick={() => markAsSent(order.id)}
                    className="w-full bg-forest-900 text-white font-black py-5 rounded-2xl shadow-xl transition-all transform active:scale-95 text-xs tracking-[0.3em] uppercase flex items-center justify-center gap-3"
                  >
                    <span>LISTO PARA ENVIAR</span>
                    <span className="text-lg">🚚</span>
                  </button>
               </div>
            </div>
          ))}

          {orders.length === 0 && (
            <div className="bg-white p-16 rounded-[3rem] border-2 border-dashed border-stone-200 text-center space-y-4 opacity-40">
               <span className="text-6xl block">✅</span>
               <p className="font-serif italic text-lg text-sage-900">¡Todo empacado por hoy!</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
