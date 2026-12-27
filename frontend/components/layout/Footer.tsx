'use client';

import { useState } from 'react';
import Link from 'next/link';
import { MessageCircle, Mail, Clock, MapPin, Copy, Check, MessageSquarePlus } from 'lucide-react';
import BrandLogo from '@/components/ui/BrandLogo';
import FeedbackModal from '@/components/ui/FeedbackModal';
import { CornerBotanicalLeaves } from '@/components/ui/FarmDecorations';
import { FacebookIcon, TikTokIcon } from '@/components/ui/SocialIcons';
import { NAV_LINKS, SITE_CONFIG, getWhatsAppUrl } from '@/data/site';

export default function Footer() {
  const currentYear = new Date().getFullYear();
  const [copiedKey, setCopiedKey] = useState<'phone' | 'email' | null>(null);
  const [feedbackOpen, setFeedbackOpen] = useState(false);

  const whatsappUrl = getWhatsAppUrl(
    'Hola Granja Jara, me gustaría recibir información sobre sus productos disponibles.'
  );

  const handleCopy = async (key: 'phone' | 'email', text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      window.setTimeout(() => {
        setCopiedKey((curr) => (curr === key ? null : curr));
      }, 1800);
    } catch {
      // Fallback silencioso si el navegador restringe clipboard
    }
  };

  return (
    <footer className="relative z-10 -mt-[2px] bg-forest-900 text-white pt-16 pb-10 px-4 sm:px-6 lg:px-8 overflow-hidden">
      {/* Ramas botánicas sutiles en las esquinas inferiores cerrando el patrón visual */}
      <CornerBotanicalLeaves
        side="left"
        tone="dark"
        flipY
        className="hidden sm:block absolute -bottom-2 -left-4 w-32 lg:w-40 z-0 opacity-60"
      />
      <CornerBotanicalLeaves
        side="right"
        tone="dark"
        flipY
        className="hidden sm:block absolute -bottom-2 -right-4 w-32 lg:w-40 z-0 opacity-60"
      />

      <div className="max-w-7xl mx-auto relative z-10 space-y-12">
        {/* Composición editorial alineada en 3 columnas */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Columna 1: Marca y descripción honesta */}
          <div className="md:col-span-5 space-y-4">
            <Link href="/" className="inline-flex items-center gap-3 group">
              <span className="transition-transform duration-200 ease-out group-hover:scale-105 flex items-center justify-center">
                <BrandLogo size={44} alt="" />
              </span>
              <span className="font-serif text-2xl font-bold tracking-tight">
                {SITE_CONFIG.nombre}
              </span>
            </Link>
            <p className="text-sage-200/85 text-sm leading-relaxed max-w-md text-justify">
              Crianza avícola familiar en Jumbilla, Bongará, Amazonas. Venta de huevos fértiles y de consumo, pollos ornamentales y servicio de incubación.
            </p>
            <p className="inline-flex items-start gap-2 text-xs text-sage-200/80">
              <MapPin size={15} className="text-yolk-500 shrink-0 mt-0.5" aria-hidden="true" />
              <span>Retiro en Jumbilla, envíos en Amazonas por ETSA y envíos a Lima por Framel.</span>
            </p>
          </div>

          {/* Columna 2: Navegación con subrayado animado */}
          <div className="md:col-span-3 space-y-3.5">
            <p className="text-xs font-bold uppercase tracking-wider text-yolk-500">
              Secciones
            </p>
            <nav aria-label="Navegación pie de página" className="flex flex-col gap-2.5">
              {NAV_LINKS.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="link-editorial link-editorial-subtle text-sm font-medium text-white/85 hover:text-yolk-500 w-fit"
                >
                  {link.label}
                </Link>
              ))}
              <Link
                href="/cuenta"
                className="link-editorial link-editorial-subtle text-sm font-medium text-white/85 hover:text-yolk-500 w-fit"
              >
                Mi cuenta
              </Link>
              <button
                type="button"
                onClick={() => setFeedbackOpen(true)}
                className="link-editorial link-editorial-subtle text-sm font-medium text-white/85 hover:text-yolk-500 w-fit text-left cursor-pointer"
              >
                Reportar problema o sugerencia
              </button>
            </nav>
          </div>

          {/* Columna 3: Contacto directo con copiado rápido táctil */}
          <div className="md:col-span-4 space-y-3.5">
            <p className="text-xs font-bold uppercase tracking-wider text-yolk-500">
              Contacto directo
            </p>
            <ul className="space-y-3 text-sm text-sage-100">
              <li className="flex flex-wrap items-center gap-2.5">
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2.5 hover:text-yolk-500 transition-colors"
                >
                  <MessageCircle size={16} className="text-yolk-500 shrink-0" aria-hidden="true" />
                  <span className="font-semibold text-white">{SITE_CONFIG.telefonoMostrar}</span>
                </a>
                <button
                  type="button"
                  onClick={() => handleCopy('phone', SITE_CONFIG.telefonoMostrar)}
                  aria-label="Copiar número de WhatsApp"
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/8 hover:bg-white/15 border border-white/12 text-[11px] font-medium text-sage-100 transition-[background-color,transform] duration-150 active:scale-95 cursor-pointer shrink-0"
                >
                  {copiedKey === 'phone' ? (
                    <>
                      <Check size={12} className="text-yolk-500" aria-hidden="true" />
                      <span className="text-yolk-500">Copiado</span>
                    </>
                  ) : (
                    <>
                      <Copy size={12} aria-hidden="true" />
                      <span>Copiar</span>
                    </>
                  )}
                </button>
              </li>

              <li className="flex items-start gap-2.5">
                <Clock size={16} className="text-yolk-500 shrink-0 mt-0.5" aria-hidden="true" />
                <span>{SITE_CONFIG.horario}</span>
              </li>

              <li className="flex flex-wrap items-center gap-2.5">
                <a
                  href={`mailto:${SITE_CONFIG.email}`}
                  className="inline-flex items-center gap-2.5 hover:text-yolk-500 transition-colors break-all min-w-0"
                >
                  <Mail size={16} className="text-yolk-500 shrink-0" aria-hidden="true" />
                  <span className="truncate">{SITE_CONFIG.email}</span>
                </a>
                <button
                  type="button"
                  onClick={() => handleCopy('email', SITE_CONFIG.email)}
                  aria-label="Copiar correo electrónico"
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/8 hover:bg-white/15 border border-white/12 text-[11px] font-medium text-sage-100 transition-[background-color,transform] duration-150 active:scale-95 cursor-pointer shrink-0"
                >
                  {copiedKey === 'email' ? (
                    <>
                      <Check size={12} className="text-yolk-500" aria-hidden="true" />
                      <span className="text-yolk-500">Copiado</span>
                    </>
                  ) : (
                    <>
                      <Copy size={12} aria-hidden="true" />
                      <span>Copiar</span>
                    </>
                  )}
                </button>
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
              className="btn-sheen inline-flex items-center gap-1.5 min-h-[36px] px-3.5 py-1.5 rounded-full bg-white/8 hover:bg-yolk-500 border border-white/12 hover:border-yolk-500 text-sage-100 hover:text-forest-900 font-medium"
            >
              <FacebookIcon className="w-3.5 h-3.5 shrink-0" />
              <span>Facebook</span>
            </a>
            <a
              href={SITE_CONFIG.redes.tiktok}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Seguir a Granja Jara en TikTok"
              className="btn-sheen inline-flex items-center gap-1.5 min-h-[36px] px-3.5 py-1.5 rounded-full bg-white/8 hover:bg-yolk-500 border border-white/12 hover:border-yolk-500 text-sage-100 hover:text-forest-900 font-medium"
            >
              <TikTokIcon className="w-3.5 h-3.5 shrink-0" />
              <span>TikTok</span>
            </a>
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Escribir a Granja Jara por WhatsApp"
              className="btn-sheen inline-flex items-center gap-1.5 min-h-[36px] px-3.5 py-1.5 rounded-full bg-white/8 hover:bg-yolk-500 border border-white/12 hover:border-yolk-500 text-sage-100 hover:text-forest-900 font-medium"
            >
              <MessageCircle size={14} aria-hidden="true" className="shrink-0" />
              <span>WhatsApp</span>
            </a>
            <button
              type="button"
              onClick={() => setFeedbackOpen(true)}
              className="inline-flex items-center gap-1.5 min-h-[36px] px-3.5 py-1.5 rounded-full bg-white/8 hover:bg-white/16 border border-white/15 text-sage-100 font-medium cursor-pointer transition-colors"
            >
              <MessageSquarePlus size={14} aria-hidden="true" className="text-yolk-500 shrink-0" />
              <span>Reportar fallo</span>
            </button>
          </div>
        </div>
      </div>

      <FeedbackModal open={feedbackOpen} onClose={() => setFeedbackOpen(false)} />
    </footer>
  );
}
