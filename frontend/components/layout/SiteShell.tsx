'use client';

import { usePathname } from 'next/navigation';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import WhatsAppFloat from '@/components/layout/WhatsAppFloat';
import ChatFloatWidget from '@/components/layout/ChatFloatWidget';
import ScrollToTop from '@/components/layout/ScrollToTop';
import SplashScreen from '@/components/layout/SplashScreen';
import OfflineBanner from '@/components/ui/OfflineBanner';
import CartDrawer from '@/components/tienda/CartDrawer';
import { CartProvider } from '@/lib/cart-context';
import { CustomerAuthProvider } from '@/lib/customer-auth-context';
import { PwaInstallProvider } from '@/lib/pwa-install-context';

function PublicShellContent({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  // En /cuenta (con o sin sesión) usamos un shell tipo portal sin el Footer
  // promocional grande ni el botón flotante ScrollToTop para mantener una vista limpia.
  const isAccountPortal = pathname === '/cuenta';

  if (isAccountPortal) {
    return (
      <>
        <a
          href="#contenido-principal"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:px-4 focus:py-2.5 focus:rounded-xl focus:bg-yolk-500 focus:text-forest-900 focus:font-bold focus:text-sm focus:shadow-lg"
        >
          Saltar al contenido principal
        </a>
        <Navbar />
        <main id="contenido-principal" tabIndex={-1} className="flex-1 overflow-x-clip outline-none">
          {children}
        </main>
        <CartDrawer />
        <ChatFloatWidget />
        <WhatsAppFloat />
      </>
    );
  }

  return (
    <>
      <SplashScreen />
      <a
        href="#contenido-principal"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:px-4 focus:py-2.5 focus:rounded-xl focus:bg-yolk-500 focus:text-forest-900 focus:font-bold focus:text-sm focus:shadow-lg"
      >
        Saltar al contenido principal
      </a>
      <Navbar />
      <main id="contenido-principal" tabIndex={-1} className="flex-1 overflow-x-clip outline-none">
        {children}
      </main>
      <Footer />
      <CartDrawer />
      <ScrollToTop />
      <ChatFloatWidget />
      <WhatsAppFloat />
    </>
  );
}

export default function SiteShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isAdminRoute = pathname.startsWith('/admin');

  if (isAdminRoute) {
    return (
      <PwaInstallProvider>
        {children}
        <OfflineBanner />
      </PwaInstallProvider>
    );
  }

  return (
    <PwaInstallProvider>
      <CustomerAuthProvider>
        <CartProvider>
          <PublicShellContent>{children}</PublicShellContent>
          <OfflineBanner />
        </CartProvider>
      </CustomerAuthProvider>
    </PwaInstallProvider>
  );
}
