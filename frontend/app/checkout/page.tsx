import type { Metadata } from 'next';
import { Suspense } from 'react';
import CheckoutPageClient from '@/components/tienda/CheckoutPageClient';

export const metadata: Metadata = {
  title: 'Checkout y Pago',
  description:
    'Finaliza tu pedido en Granja Jara eligiendo retiro en Jumbilla o envío por ETSA / Framel, paga por Yape o transferencia bancaria/CCI y sube tu comprobante.',
  robots: {
    index: false,
    follow: false,
  },
};

export default function CheckoutPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-cream-100 flex items-center justify-center text-sm text-forest-900">
          Cargando checkout...
        </div>
      }
    >
      <CheckoutPageClient />
    </Suspense>
  );
}
