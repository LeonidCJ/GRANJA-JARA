import type { Metadata } from "next";
import { Lora, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import WhatsAppFloat from "@/components/layout/WhatsAppFloat";
import ScrollToTop from "@/components/layout/ScrollToTop";
import SplashScreen from "@/components/layout/SplashScreen";
import { SITE_CONFIG, getSiteUrl } from "@/data/site";

const lora = Lora({
  weight: ["500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-lora",
  subsets: ["latin"],
  display: "swap",
});

const plusJakarta = Plus_Jakarta_Sans({
  weight: ["400", "500", "600", "700"],
  variable: "--font-plus-jakarta",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(getSiteUrl()),
  title: {
    default: `${SITE_CONFIG.nombre} - Crianza Avícola Familiar`,
    template: `%s | ${SITE_CONFIG.nombre}`,
  },
  description: SITE_CONFIG.descripcion,
  keywords: [
    "Granja Jara",
    "aves ornamentales",
    "gallinas Brahma",
    "huevos fértiles",
    "servicio de incubación",
    "Jumbilla",
    "Bongará",
    "Amazonas",
    "Perú",
  ],
  openGraph: {
    type: "website",
    locale: "es_PE",
    siteName: SITE_CONFIG.nombre,
    title: `${SITE_CONFIG.nombre} - Crianza Avícola Familiar`,
    description: SITE_CONFIG.descripcion,
  },
  twitter: {
    card: "summary_large_image",
    title: `${SITE_CONFIG.nombre} - Crianza Avícola Familiar`,
    description: SITE_CONFIG.descripcion,
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="es"
      suppressHydrationWarning
      className={`${lora.variable} ${plusJakarta.variable}`}
    >
      <body className="font-sans bg-cream-100 text-earth-900 min-h-screen flex flex-col antialiased">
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
        <ScrollToTop />
        <WhatsAppFloat />
      </body>
    </html>
  );
}
