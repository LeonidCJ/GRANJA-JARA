'use client';

import { useSearchParams } from 'next/navigation';
import { Suspense } from 'react';
import Link from 'next/link';

function SuccessContent() {
  const searchParams = useSearchParams();
  const id = searchParams.get('id');
  const total = searchParams.get('total');
  const nombre = searchParams.get('nombre');

  const OWNER_PHONE = '51999999999';
  const message = `Hola Granja Jara, mi nombre es ${nombre}. Acabo de realizar el pedido #${id} por un total de S/ ${total}. Adjunto mi comprobante de pago.`;
  const whatsappUrl = `https://wa.me/${OWNER_PHONE}?text=${encodeURIComponent(message)}`;

  return (
    <div className="min-h-screen bg-stone-50 flex flex-col items-center justify-center p-6 text-center pt-32">
      <div className="max-w-xl w-full bg-white p-12 sm:p-20 rounded-[4rem] shadow-gourmet border border-stone-100 space-y-10 relative overflow-hidden">
        {/* Decorative corner */}
        <div className="absolute top-0 right-0 w-32 h-32 bg-sage-50 rounded-bl-full -z-10"></div>

        <div className="text-8xl animate-bounce">🎉</div>

        <div className="space-y-4">
          <span className="text-sage-600 font-bold uppercase tracking-[0.4em] text-[10px]">¡Gracias por su compra!</span>
          <h1 className="text-5xl font-serif text-sage-950 italic leading-tight">Pedido Recibido</h1>
          <p className="text-stone-500 font-light italic max-w-xs mx-auto">Su solicitud ha sido procesada con éxito en nuestro sistema.</p>
        </div>

        <div className="bg-sage-50/50 p-8 rounded-[2rem] border border-sage-100 inline-block px-12">
          <p className="text-[10px] text-sage-500 uppercase tracking-widest font-bold mb-1">Orden de Compra</p>
          <p className="text-4xl font-serif font-bold text-sage-900 tracking-tighter italic"># {id}</p>
        </div>

        <div className="space-y-6 pt-6">
          <p className="text-stone-600 text-sm leading-relaxed max-w-sm mx-auto font-light">
            Para validar su pago y agendar el envío, por favor envíenos el comprobante de su transferencia vía WhatsApp.
          </p>

          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="group flex flex-col items-center gap-4 bg-sage-900 text-white p-2 rounded-[2.5rem] hover:bg-stone-800 transition-all shadow-xl"
          >
            <div className="w-full bg-[#25D366] py-5 rounded-[2.2rem] flex items-center justify-center gap-4 group-hover:scale-[1.02] transition-transform">
               <span className="text-xl font-bold tracking-widest uppercase">Enviar Comprobante</span>
               <span className="text-3xl">📱</span>
            </div>
          </a>
        </div>

        <div className="pt-8 border-t border-stone-50 flex flex-col gap-4">
          <Link href="/catalogo" className="text-stone-400 text-xs hover:text-sage-600 transition-colors uppercase tracking-widest font-bold">
            Seguir explorando la tienda
          </Link>
          <Link href="/" className="text-stone-300 text-[10px] hover:text-stone-500 transition-colors uppercase tracking-[0.2em]">
            Volver al inicio
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function SuccessPage() {
  return (
    <Suspense fallback={
        <div className="min-h-screen flex items-center justify-center bg-stone-50">
            <div className="w-10 h-10 border-2 border-sage-600 border-t-transparent rounded-full animate-spin"></div>
        </div>
    }>
      <SuccessContent />
    </Suspense>
  );
}
