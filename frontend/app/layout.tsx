import type { Metadata } from "next";
import { Patua_One, Jost } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import WhatsAppFloat from "@/components/layout/WhatsAppFloat";
import { SITE_CONFIG } from "@/data/site";

const patuaOne = Patua_One({
  weight: "400",
  variable: "--font-patua-one",
  subsets: ["latin"],
  display: "swap",
});

const jost = Jost({
  variable: "--font-jost",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: `${SITE_CONFIG.nombre} - Crianza Avícola Orgánica`,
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
    <html lang="es" suppressHydrationWarning>
      <body className={`${patuaOne.variable} ${jost.variable} font-sans bg-cream-100 text-earth-900 min-h-screen flex flex-col`}>
        <Navbar />
        <div className="flex-1 overflow-x-hidden">
          {children}
        </div>
        <Footer />
        <WhatsAppFloat />
      </body>
    </html>
  );
}
