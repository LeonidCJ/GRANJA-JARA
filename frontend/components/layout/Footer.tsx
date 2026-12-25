'use client';

import Link from 'next/link';
import { MessageCircle, Mail, Clock, MapPin } from 'lucide-react';
import BrandLogo from '@/components/ui/BrandLogo';
import { FacebookIcon, TikTokIcon } from '@/components/ui/SocialIcons';
import { NAV_LINKS, SITE_CONFIG, getWhatsAppUrl } from '@/data/site';

export default function Footer() {
  const currentYear = new Date().getFullYear();
  const whatsappUrl = getWhatsAppUrl(
    'Hola Granja Jara, me gustaría recibir información sobre sus productos disponibles.'
  );

  return (
    <footer className="relative z-10 -mt-[2px] bg-forest-900 text-white pt-14 pb-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-10">
        {/* Composición editorial de 3 columnas (sin 3 cajas repetitivas) */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Columna 1: Marca y descripción honesta */}
          <div className="md:col-span-5 space-y-4">
            <Link href="/" className="inline-flex items-center gap-3 group">
              <span className="transition-transform duration-200 group-hover:scale-105 flex items-center justify-center">
                <BrandLogo size={44} alt="" />
              </span>
              <span className="font-serif text-2xl font-bold tracking-tight">
                {SITE_CONFIG.nombre}
              </span>
            </Link>
            <p className="text-sage-200/85 text-sm leading-relaxed max-w-md">
              Crianza avícola familiar en Jumbilla, Bongará, Amazonas. Venta de huevos fértiles y de consumo, pollos ornamentales y servicio de incubación.
            </p>
            <p className="inline-flex items-start gap-2 text-xs text-sage-200/80">
              <MapPin size={15} className="text-yolk-500 shrink-0 mt-0.5" aria-hidden="true" />
              <span>Retiro en Jumbilla, envíos en Amazonas por ETSA y envíos a Lima por Framel.</span>
            </p>
          </div>

          {/* Columna 2: Navegación */}
          <div className="md:col-span-3 space-y-3">
            <p className="text-xs font-bold uppercase tracking-wider text-yolk-500">
              Secciones
            </p>
            <nav aria-label="Navegación pie de página" className="flex flex-col gap-2.5">
              {NAV_LINKS.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="text-sm font-medium text-white/85 hover:text-yolk-500 transition-colors w-fit"
                >
                  {link.label}
                </Link>
              ))}
              <Link
                href="/cuenta"
                className="text-sm font-medium text-white/85 hover:text-yolk-500 transition-colors w-fit"
              >
                Mi cuenta
              </Link>
            </nav>
          </div>

          {/* Columna 3: Contacto directo limpio */}
          <div className="md:col-span-4 space-y-3">
            <p className="text-xs font-bold uppercase tracking-wider text-yolk-500">
              Contacto directo
            </p>
            <ul className="space-y-3 text-sm text-sage-100">
              <li>
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2.5 hover:text-yolk-500 transition-colors"
                >
                  <MessageCircle size={16} className="text-yolk-500 shrink-0" aria-hidden="true" />
                  <span className="font-semibold text-white">{SITE_CONFIG.telefonoMostrar}</span>
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <Clock size={16} className="text-yolk-500 shrink-0 mt-0.5" aria-hidden="true" />
                <span>{SITE_CONFIG.horario}</span>
              </li>
              <li>
                <a
                  href={`mailto:${SITE_CONFIG.email}`}
                  className="inline-flex items-center gap-2.5 hover:text-yolk-500 transition-colors break-all"
                >
                  <Mail size={16} className="text-yolk-500 shrink-0" aria-hidden="true" />
                  <span>{SITE_CONFIG.email}</span>
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Barra inferior con redes reales (Facebook y TikTok) */}
        <div className="pt-6 border-t border-white/12 flex flex-col sm:flex-row justify-between items-center gap-4 text-xs text-sage-300/85">
          <p>© {currentYear} Granja Jara. Todos los derechos reservados.</p>
          <div className="flex flex-wrap items-center gap-2.5">
            <a
              href={SITE_CONFIG.redes.facebook}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Seguir a Granja Jara en Facebook"
              className="inline-flex items-center gap-1.5 min-h-[36px] px-3.5 py-1.5 rounded-full bg-white/8 hover:bg-yolk-500 border border-white/12 hover:border-yolk-500 text-sage-100 hover:text-forest-900 font-medium transition-colors"
            >
              <FacebookIcon className="w-3.5 h-3.5 shrink-0" />
              <span>Facebook</span>
            </a>
            <a
              href={SITE_CONFIG.redes.tiktok}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Seguir a Granja Jara en TikTok"
              className="inline-flex items-center gap-1.5 min-h-[36px] px-3.5 py-1.5 rounded-full bg-white/8 hover:bg-yolk-500 border border-white/12 hover:border-yolk-500 text-sage-100 hover:text-forest-900 font-medium transition-colors"
            >
              <TikTokIcon className="w-3.5 h-3.5 shrink-0" />
              <span>TikTok</span>
            </a>
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Escribir a Granja Jara por WhatsApp"
              className="inline-flex items-center gap-1.5 min-h-[36px] px-3.5 py-1.5 rounded-full bg-white/8 hover:bg-yolk-500 border border-white/12 hover:border-yolk-500 text-sage-100 hover:text-forest-900 font-medium transition-colors"
            >
              <MessageCircle size={14} aria-hidden="true" className="shrink-0" />
              <span>WhatsApp</span>
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
