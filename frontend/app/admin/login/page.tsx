import type { Metadata } from 'next';
import AdminLoginPageClient from '@/components/admin/AdminLoginPageClient';

export const metadata: Metadata = {
  title: 'Acceso Administrativo',
  description: 'Acceso privado al panel administrativo de Granja Jara.',
  robots: {
    index: false,
    follow: false,
  },
};

export default function AdminLoginPage() {
  return <AdminLoginPageClient />;
}
