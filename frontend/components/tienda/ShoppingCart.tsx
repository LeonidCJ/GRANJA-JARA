'use client';

import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';
import { useState } from 'react';
import Link from 'next/link';

export default function ShoppingCart() {
  const { cart, removeFromCart, totalPrice, totalItems } = useCart();
  const { user } = useAuth();
  const [isOpen, setIsOpen] = useState(false);

  const isStaff = user?.role === 'ADMINISTRADOR' || user?.role === 'OPERARIO';

  if (isStaff) return null;

  if (!isOpen) {
    return (
      <button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-8 right-8 z-50 bg-sage-900 text-white p-5 rounded-full shadow-2xl hover:bg-sage-800 transition-all flex items-center justify-center group"
      >
        <span className="text-3xl group-hover:scale-110 transition-transform duration-500">🛒</span>
        {totalItems > 0 && (
          <span className="absolute -top-1 -right-1 bg-terracotta text-white text-[12px] font-bold h-7 w-7 flex items-center justify-center rounded-full border-2 border-stone-50 shadow-lg animate-in zoom-in duration-300">
            {totalItems}
          </span>
        )}
      </button>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div className="absolute inset-0 bg-sage-950/40 backdrop-blur-sm" onClick={() => setIsOpen(false)}></div>

      <div className="relative w-full max-w-md bg-cream-100 h-full shadow-2xl flex flex-col animate-in slide-in-from-right duration-500">
        <div className="p-10 bg-sage-900 text-white flex justify-between items-center shadow-lg relative overflow-hidden">
          <div className="absolute top-0 right-0 p-4 opacity-10 pointer-events-none">
             <span className="text-6xl italic font-serif">Canasta</span>
          </div>
          <h2 className="text-3xl font-serif italic text-yolk-500 relative z-10">Tu Canasta</h2>
          <button onClick={() => setIsOpen(false)} className="text-4xl font-light hover:text-yolk-500 transition-colors relative z-10">&times;</button>
        </div>

        <div className="flex-1 overflow-y-auto p-8 space-y-6">
          {cart.length === 0 ? (
            <div className="text-center py-32 opacity-20">
              <span className="text-8xl mb-6 block">🧺</span>
              <p className="font-serif italic text-2xl text-sage-900">La canasta está vacía</p>
            </div>
          ) : (
            cart.map(item => (
              <div key={item.id} className="flex items-center justify-between bg-white p-6 rounded-[2rem] shadow-soft border border-stone-100 group hover:border-yolk-500 transition-all duration-300">
                <div className="space-y-1">
                  <h3 className="font-serif text-sage-900 font-bold text-lg">{item.nombre}</h3>
                  <p className="text-[10px] text-stone-400 uppercase tracking-widest font-black">{item.cantidad} {item.unidadMedida.toLowerCase()} x S/ {item.precio.toFixed(2)}</p>
                </div>
                <div className="flex items-center gap-6">
                  <span className="font-serif text-sage-900 font-black text-lg italic">S/ {(item.precio * item.cantidad).toFixed(2)}</span>
                  <button onClick={() => removeFromCart(item.id)} className="text-stone-300 hover:text-terracotta transition-colors text-2xl">&times;</button>
                </div>
              </div>
            ))
          )}
        </div>

        {cart.length > 0 && (
          <div className="p-10 bg-white border-t border-stone-100 space-y-8 shadow-[0_-20px_50px_-15px_rgba(26,77,46,0.08)]">
            <div className="flex justify-between items-end border-b border-stone-50 pb-6">
              <span className="text-stone-400 font-black uppercase tracking-[0.2em] text-[10px]">Subtotal Estimado</span>
              <span className="text-5xl font-serif text-sage-900 font-black italic">S/ {totalPrice.toFixed(2)}</span>
            </div>

            <Link
              href="/catalogo/checkout"
              onClick={() => setIsOpen(false)}
              className="block w-full bg-yolk-500 text-sage-900 text-center py-6 rounded-[1.5rem] font-black tracking-[0.2em] text-sm uppercase shadow-vibrant hover:bg-sage-900 hover:text-white transition-all duration-500 transform active:scale-95"
            >
              FINALIZAR PEDIDO
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
