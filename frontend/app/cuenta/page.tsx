import { Suspense } from 'react';
import type { Metadata } from 'next';
import CuentaPortal from '@/components/cuenta/CuentaPortal';

export const metadata: Metadata = {
  title: 'Mi cuenta | Granja Jara',
  description: 'Gestiona tus datos, historial de pedidos, mensajes y notificaciones en Granja Jara.',
  robots: {
    index: false,
    follow: false,
  },
};

export default function CuentaPage() {
  return (
    <Suspense fallback={null}>
      <CuentaPortal />
    </Suspense>
  );
}
