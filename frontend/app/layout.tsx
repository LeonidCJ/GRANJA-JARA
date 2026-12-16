import type { Metadata } from "next";
import { Patua_One, Jost } from "next/font/google";
import "./globals.css";
import { CartProvider } from "@/context/CartContext";
import { AuthProvider } from "@/context/AuthContext";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";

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
  title: "Granja Jara - Crianza Avícola Orgánica Premium",
  description: "Lo mejor del campo directamente a su mesa. Huevos frescos y aves de raza.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es" suppressHydrationWarning>
      <body className={`${patuaOne.variable} ${jost.variable} font-sans bg-cream-100 text-earth-900 min-h-screen flex flex-col`}>
        <AuthProvider>
          <CartProvider>
            <Navbar />
            <div className="flex-1 overflow-x-hidden">
              {children}
            </div>
            <Footer />
          </CartProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
