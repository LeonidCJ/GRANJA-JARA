'use client';

import { useCart } from '@/context/CartContext';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function CheckoutPage() {
  const { cart, totalPrice, clearCart } = useCart();
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [isRedirecting, setIsRedirecting] = useState(false);
  const [form, setForm] = useState({
    nombres: '',
    apellidos: '',
    email: '',
    telefono: '',
    direccionEnvio: '',
    metodoPago: 'YAPE',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/pedidos`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          items: cart.map(item => ({
            productoId: item.id,
            cantidad: item.cantidad,
          })),
        }),
      });

      if (!response.ok) throw new Error('Error al procesar el pedido');

      const pedido = await response.json();
      setIsRedirecting(true);

      clearCart();
      router.push(`/catalogo/checkout/success?id=${pedido.id}&total=${pedido.total}&nombre=${form.nombres}`);
    } catch (error) {
      alert('Hubo un problema con tu pedido. Intenta nuevamente.');
    } finally {
      setLoading(false);
    }
  };

  if (loading || isRedirecting) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-stone-50 text-center p-6 pt-32">
        <div className="w-16 h-16 border-2 border-sage-200 border-t-sage-600 rounded-full animate-spin mb-6 mx-auto"></div>
        <h2 className="text-2xl font-serif text-sage-900 italic">
          {isRedirecting ? '¡Pedido Exitoso!' : 'Conectando con la granja...'}
        </h2>
      </div>
    );
  }

  if (cart.length === 0) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-stone-50 text-center p-6">
        <div className="text-6xl mb-6">🧺</div>
        <h1 className="text-3xl font-serif text-stone-800 mb-4 italic">Su canasta está vacía</h1>
        <Link href="/catalogo" className="text-sage-600 hover:text-sage-700 font-bold uppercase tracking-widest text-xs border-b border-sage-200 pb-1">
          Volver al Catálogo
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-stone-50 py-32 px-4 sm:px-12">
      <div className="max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-5 gap-16">
        {/* 1. Formulario */}
        <div className="lg:col-span-3 space-y-10">
          <header className="space-y-2">
             <span className="text-yolk-600 font-bold uppercase tracking-[0.3em] text-[10px]">Paso Final</span>
             <h1 className="text-5xl font-serif text-forest-900 italic">Finalizar Pedido</h1>
             <p className="text-stone-500 font-light italic text-lg">Complete sus datos para coordinar el envío.</p>
          </header>

          <div className="bg-white p-10 rounded-[3rem] shadow-organic border border-stone-100">
            <form onSubmit={handleSubmit} className="space-y-10">
              <div className="space-y-6">
                <div className="grid grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-forest-900 uppercase tracking-widest ml-1">Nombres</label>
                    <input
                      type="text" required
                      className="w-full bg-cream-100 border-0 border-b-2 border-stone-200 p-4 rounded-xl focus:border-yolk-500 text-stone-800 transition-colors shadow-inner"
                      value={form.nombres} onChange={e => setForm({...form, nombres: e.target.value})}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-forest-900 uppercase tracking-widest ml-1">Apellidos</label>
                    <input
                      type="text" required
                      className="w-full bg-cream-100 border-0 border-b-2 border-stone-200 p-4 rounded-xl focus:border-yolk-500 text-stone-800 transition-colors shadow-inner"
                      value={form.apellidos} onChange={e => setForm({...form, apellidos: e.target.value})}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-forest-900 uppercase tracking-widest ml-1">Correo Electrónico</label>
                  <input
                    type="email" required
                    className="w-full bg-cream-100 border-0 border-b-2 border-stone-200 p-4 rounded-xl focus:border-yolk-500 text-stone-800 transition-colors shadow-inner"
                    value={form.email} onChange={e => setForm({...form, email: e.target.value})}
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-forest-900 uppercase tracking-widest ml-1">WhatsApp de Contacto</label>
                  <input
                    type="tel" required
                    className="w-full bg-cream-100 border-0 border-b-2 border-stone-200 p-4 rounded-xl focus:border-yolk-500 text-stone-800 transition-colors shadow-inner"
                    value={form.telefono} onChange={e => setForm({...form, telefono: e.target.value})}
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-forest-900 uppercase tracking-widest ml-1">Dirección de Entrega</label>
                  <textarea
                    required rows={3}
                    className="w-full bg-cream-100 border-0 border-b-2 border-stone-200 p-4 rounded-xl focus:border-yolk-500 text-stone-800 transition-colors shadow-inner"
                    value={form.direccionEnvio} onChange={e => setForm({...form, direccionEnvio: e.target.value})}
                  />
                </div>
              </div>

              <div className="space-y-6 pt-4 border-t border-stone-100">
                <label className="text-xs font-black text-forest-900 uppercase tracking-[0.2em] ml-1 flex items-center gap-2">
                    <span className="w-1.5 h-1.5 bg-yolk-500 rounded-full"></span>
                    Preferencia de Pago
                </label>
                <div className="grid grid-cols-3 gap-4">
                  {['YAPE', 'PLIN', 'TRANSFERENCIA'].map(m => (
                    <button
                      key={m} type="button"
                      onClick={() => setForm({...form, metodoPago: m})}
                      className={`py-4 rounded-2xl border-2 text-[10px] font-black tracking-widest transition-all ${
                        form.metodoPago === m ? 'border-forest-900 bg-forest-50 text-forest-900 shadow-md' : 'border-stone-100 text-stone-400 bg-stone-50/50 hover:bg-white'
                      }`}
                    >
                      {m}
                    </button>
                  ))}
                </div>
              </div>

              <button
                disabled={loading}
                className="w-full bg-yolk-500 text-forest-900 font-black py-7 rounded-[2rem] shadow-vibrant hover:bg-forest-900 hover:text-white transition-all transform active:scale-95 text-sm tracking-[0.3em]"
              >
                {loading ? 'PROCESANDO...' : 'CONFIRMAR PEDIDO'}
              </button>
            </form>
          </div>
        </div>

        {/* 2. Resumen */}
        <div className="lg:col-span-2 space-y-8">
          <div className="bg-forest-900 p-10 rounded-[3rem] text-white shadow-soft relative overflow-hidden">
            <div className="absolute top-0 right-0 p-6 opacity-5 pointer-events-none">
                <span className="text-9xl">🌿</span>
            </div>

            <h2 className="text-2xl font-serif mb-8 border-b border-white/10 pb-4 italic">Su Pedido</h2>

            <div className="space-y-6 max-h-[30vh] overflow-y-auto pr-2 custom-scrollbar">
              {cart.map(item => (
                <div key={item.id} className="flex justify-between items-start gap-4">
                  <div className="space-y-1">
                    <p className="text-sm font-medium text-sage-50">{item.nombre}</p>
                    <p className="text-[10px] text-sage-400 uppercase tracking-widest">{item.cantidad} x S/ {item.precio.toFixed(2)}</p>
                  </div>
                  <span className="font-serif text-sage-200">S/ {(item.precio * item.cantidad).toFixed(2)}</span>
                </div>
              ))}
            </div>

            <div className="mt-10 pt-10 border-t border-white/10 flex justify-between items-end">
              <div className="space-y-1">
                <span className="text-sage-500 uppercase tracking-[0.3em] text-[10px] font-bold">Total Final</span>
                <p className="text-4xl font-serif font-bold italic">S/ {totalPrice.toFixed(2)}</p>
              </div>
            </div>
          </div>

          <div className="bg-sage-50 p-8 rounded-[2rem] border border-sage-100 flex items-start gap-4 shadow-sm">
            <span className="text-3xl">🧺</span>
            <p className="text-sm text-sage-800 font-light leading-relaxed italic">
              "Al confirmar, recibirá un enlace directo a nuestro WhatsApp para enviarnos su comprobante y agendar la entrega."
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
