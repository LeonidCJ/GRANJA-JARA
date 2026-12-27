import type { Metadata, Viewport } from "next";
import { Lora, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import SiteShell from "@/components/layout/SiteShell";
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

export const viewport: Viewport = {
  themeColor: "#264d32",
};

export const metadata: Metadata = {
  metadataBase: new URL(getSiteUrl()),
  alternates: {
    canonical: "/",
  },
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
  icons: {
    icon: [
      { url: "/images/logo-granja-jara-icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/images/logo-granja-jara-icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    shortcut: ["/images/logo-granja-jara-icon-192.png"],
    apple: [{ url: "/apple-icon.png", sizes: "180x180", type: "image/png" }],
  },
  appleWebApp: {
    capable: true,
    title: "Granja Jara",
    statusBarStyle: "black-translucent",
  },
  openGraph: {
    type: "website",
    url: "/",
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
        <SiteShell>{children}</SiteShell>
      </body>
    </html>
  );
}
