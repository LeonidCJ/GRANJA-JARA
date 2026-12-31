'use client';

import { useRouter } from 'next/navigation';
import AdminLogin from '@/components/admin/AdminLogin';
import { usePwaInstall } from '@/lib/pwa-install-context';

export default function AdminLoginPageClient() {
  const router = useRouter();
  const { canInstall, promptInstall } = usePwaInstall();

  return (
    <AdminLogin
      onSuccess={() => {
        router.replace('/admin');
        router.refresh();
      }}
      canInstallPwa={canInstall}
      onInstallPwa={() => {
        void promptInstall();
      }}
    />
  );
}
