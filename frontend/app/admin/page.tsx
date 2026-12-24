import type { Metadata } from 'next';
import AdminApp from '@/components/admin/AdminApp';

export const metadata: Metadata = {
  title: 'Panel Administrativo',
  description: 'Panel privado de gestión de pedidos, pagos, mensajes y finanzas de Granja Jara.',
  robots: {
    index: false,
    follow: false,
  },
};

export default function AdminPage() {
  return <AdminApp />;
}
