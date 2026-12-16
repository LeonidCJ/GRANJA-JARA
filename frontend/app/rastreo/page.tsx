'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Search, Package, Truck, CheckCircle, MapPin, Clock, ArrowRight } from 'lucide-react';

export default function RastreoPublico() {
  const [orderId, setOrderId] = useState('');
  const [order, setOrder] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!orderId) return;
    setLoading(true);
    setError('');
    setOrder(null);
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/pedidos/rastrear/${orderId}`);
      if (!res.ok) throw new Error('Pedido no encontrado');
      const data = await res.json();
      if (!data) throw new Error('Pedido no encontrado');
      setOrder(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const getIcon = (iconName: string) => {
    switch (iconName) {
      case 'truck': return <Truck size={20} />;
      case 'check': return <CheckCircle size={20} />;
      case 'map': return <MapPin size={20} />;
      default: return <Package size={20} />;
    }
  };

  return (
    <div className="min-h-screen bg-cream-100 flex flex-col items-center p-6 py-32 relative overflow-hidden">
      {/* Background Decor */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-sage-500 rounded-bl-full opacity-5 -z-10"></div>

      <div className="max-w-3xl w-full space-y-12">
        <header className="text-center space-y-6">
           <div className="w-20 h-20 bg-forest-900 rounded-farm flex items-center justify-center mx-auto text-3xl shadow-xl border-4 border-yolk-500">
             🚚
           </div>
           <div className="space-y-2">
             <h1 className="text-5xl font-serif text-forest-900 italic tracking-tighter text-balance">Siga su Cosecha</h1>
             <p className="text-stone-500 font-medium uppercase tracking-[0.3em] text-[10px]">Rastreo de Pedidos · Granja Jara</p>
           </div>
        </header>

        {/* Buscador */}
        <div className="bg-white p-2 rounded-[2.5rem] shadow-soft border border-stone-100 flex items-center gap-2 max-w-xl mx-auto">
          <form onSubmit={handleSearch} className="flex-1 flex items-center gap-2">
            <div className="pl-6 text-stone-300">
               <Search size={24} />
            </div>
            <input
              type="text"
              placeholder="Número de pedido (ej: 123)"
              className="flex-1 p-5 outline-none font-serif text-xl text-forest-900 placeholder:text-stone-200"
              value={orderId}
              onChange={e => setOrderId(e.target.value)}
            />
            <button
              type="submit"
              disabled={loading}
              className="bg-yolk-500 text-forest-900 h-14 w-14 rounded-full flex items-center justify-center hover:bg-forest-900 hover:text-white transition-all shadow-vibrant active:scale-90"
            >
              {loading ? <div className="w-5 h-5 border-2 border-forest-900 border-t-transparent rounded-full animate-spin"></div> : <ArrowRight />}
            </button>
          </form>
        </div>

        {error && (
           <div className="text-center py-10 bg-white rounded-[3rem] border-2 border-red-50 text-terracotta italic font-serif text-lg animate-in zoom-in duration-300">
              ⚠️ {error}. Por favor verifique el número e intente de nuevo.
           </div>
        )}

        {/* Resultado del Rastreo */}
        {order && (
          <div className="space-y-10 animate-in slide-in-from-bottom-10 duration-700">
            <div className="bg-forest-900 p-10 rounded-[3rem] text-white shadow-2xl relative overflow-hidden">
               <div className="absolute top-0 right-0 p-10 opacity-10 pointer-events-none">
                  <Package size={150} />
               </div>
               <div className="relative z-10 grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-2">
                     <p className="text-[10px] font-black uppercase tracking-[0.4em] text-sage-400">Estado Actual</p>
                     <h2 className="text-3xl font-serif italic text-yolk-500">{order.estadoPedido.replace('_', ' ')}</h2>
                  </div>
                  <div className="space-y-2 md:text-right">
                     <p className="text-[10px] font-black uppercase tracking-[0.4em] text-sage-400">Destino</p>
                     <p className="font-medium text-sage-50 text-balance italic">{order.direccionEnvio}</p>
                  </div>
               </div>
            </div>

            <div className="space-y-12 pl-4">
               {order.seguimientos.length > 0 ? (
                 <div className="relative space-y-12">
                    {/* Linea vertical */}
                    <div className="absolute left-6 top-2 bottom-2 w-0.5 bg-stone-200"></div>

                    {order.seguimientos.map((s: any, idx: number) => (
                      <div key={s.id} className="relative flex gap-10 items-start group">
                         {/* Punto / Icono */}
                         <div className={`relative z-10 w-12 h-12 rounded-2xl flex items-center justify-center shadow-lg transition-all duration-500 ${idx === 0 ? 'bg-yolk-500 text-forest-900 scale-110' : 'bg-white text-stone-300 border border-stone-100 group-hover:border-sage-300'}`}>
                            {getIcon(s.icono)}
                         </div>

                         <div className="flex-1 space-y-2 pt-1">
                            <div className="flex justify-between items-baseline">
                               <h3 className={`text-xl font-serif font-bold ${idx === 0 ? 'text-forest-900' : 'text-stone-400'}`}>{s.titulo}</h3>
                               <span className="text-[10px] font-black text-stone-300 uppercase tracking-widest">{new Date(s.fecha).toLocaleDateString()} · {new Date(s.fecha).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                            </div>
                            <p className={`text-sm leading-relaxed ${idx === 0 ? 'text-stone-600' : 'text-stone-300 italic'}`}>{s.descripcion}</p>
                            {s.ubicacion && (
                              <div className="flex items-center gap-2 text-[10px] font-bold text-sage-500 uppercase tracking-widest">
                                 <MapPin size={12} /> {s.ubicacion}
                              </div>
                            )}
                         </div>
                      </div>
                    ))}
                 </div>
               ) : (
                 <div className="text-center py-20 opacity-30">
                    <Clock size={40} className="mx-auto mb-4" />
                    <p className="font-serif italic text-xl">Iniciando el viaje de su pedido...</p>
                 </div>
               )}
            </div>
          </div>
        )}

        <div className="text-center pt-10">
           <Link href="/" className="text-forest-900 text-xs font-black uppercase tracking-[0.3em] border-b-2 border-yolk-500 pb-1 hover:text-yolk-600 transition-colors">
             Volver al Inicio
           </Link>
        </div>
      </div>
    </div>
  );
}
