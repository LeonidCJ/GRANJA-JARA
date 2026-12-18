import type { Metadata } from "next";
import { Lora, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import WhatsAppFloat from "@/components/layout/WhatsAppFloat";
import ScrollToTop from "@/components/layout/ScrollToTop";
import { SITE_CONFIG } from "@/data/site";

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
  title: {
    default: `${SITE_CONFIG.nombre} - Crianza Avícola Familiar`,
    template: `%s | ${SITE_CONFIG.nombre}`,
  },
  description: SITE_CONFIG.descripcion,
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
        <Navbar />
        <div className="flex-1 overflow-x-clip">
          {children}
        </div>
        <Footer />
        <ScrollToTop />
        <WhatsAppFloat />
      </body>
    </html>
  );
}
