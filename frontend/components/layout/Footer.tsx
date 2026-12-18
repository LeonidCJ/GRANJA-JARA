import Link from 'next/link';
import { MessageCircle, Mail, Clock, MapPin, Sprout } from 'lucide-react';
import { SITE_CONFIG, getWhatsAppUrl } from '@/data/site';

const FOOTER_LINKS = [
  { label: 'Inicio', href: '/' },
  { label: 'Productos', href: '/catalogo' },
  { label: 'Nuestras Aves', href: '/aves' },
  { label: 'Nosotros', href: '/nosotros' },
  { label: 'Contacto', href: '/contacto' },
];

export default function Footer() {
  const whatsappUrl = getWhatsAppUrl(
    'Hola Granja Jara, me gustaría recibir información sobre sus productos disponibles.'
  );

  return (
    <footer className="bg-forest-900 text-white pt-14 pb-10 px-4 sm:px-6 lg:px-8 border-t border-white/10">
      <div className="max-w-6xl mx-auto space-y-10 text-center">
        {/* 1. Marca + Navegación horizontal */}
        <div className="space-y-6">
          <div className="flex flex-col items-center space-y-2.5">
            <Link href="/" className="inline-flex items-center gap-2.5 group">
              <span className="bg-yolk-500 w-9 h-9 rounded-lg flex items-center justify-center transition-transform duration-300 group-hover:rotate-12">
                <Sprout size={19} strokeWidth={2.2} className="text-forest-900" />
              </span>
              <span className="font-serif text-2xl font-bold tracking-tight">
                {SITE_CONFIG.nombre}
              </span>
            </Link>
            <p className="text-sage-200/85 text-sm max-w-md">
              Crianza avícola familiar en Amazonas · Venta de huevos, pollos de raza y servicio de incubación.
            </p>
          </div>

          <nav aria-label="Navegación pie de página" className="flex flex-wrap justify-center gap-x-6 gap-y-2.5">
            {FOOTER_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="text-sm font-medium text-white/85 hover:text-yolk-500 transition-colors"
              >
                {link.label}
              </Link>
            ))}
          </nav>
        </div>

        {/* 2. Tarjetas simétricas de contacto (icono arriba, cero desalineación) */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4 max-w-4xl mx-auto">
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="group bg-white/5 hover:bg-white/10 border border-white/10 hover:border-yolk-500/50 rounded-2xl p-5 flex flex-col items-center justify-center gap-2 transition-all duration-200"
          >
            <span className="w-10 h-10 rounded-xl bg-yolk-500/15 text-yolk-500 flex items-center justify-center group-hover:bg-yolk-500 group-hover:text-forest-900 transition-colors">
              <MessageCircle size={18} />
            </span>
            <span className="font-sans text-[11px] font-semibold uppercase tracking-widest text-sage-300">
              WhatsApp
            </span>
            <span className="text-sm font-semibold text-white">
              {SITE_CONFIG.telefonoMostrar}
            </span>
          </a>

          <div className="bg-white/5 border border-white/10 rounded-2xl p-5 flex flex-col items-center justify-center gap-2">
            <span className="w-10 h-10 rounded-xl bg-yolk-500/15 text-yolk-500 flex items-center justify-center">
              <Clock size={18} />
            </span>
            <span className="font-sans text-[11px] font-semibold uppercase tracking-widest text-sage-300">
              Horario
            </span>
            <span className="text-sm text-sage-100 leading-snug">
              {SITE_CONFIG.horario}
            </span>
          </div>

          <a
            href={`mailto:${SITE_CONFIG.email}`}
            className="group bg-white/5 hover:bg-white/10 border border-white/10 hover:border-yolk-500/50 rounded-2xl p-5 flex flex-col items-center justify-center gap-2 transition-all duration-200"
          >
            <span className="w-10 h-10 rounded-xl bg-yolk-500/15 text-yolk-500 flex items-center justify-center group-hover:bg-yolk-500 group-hover:text-forest-900 transition-colors">
              <Mail size={18} />
            </span>
            <span className="font-sans text-[11px] font-semibold uppercase tracking-widest text-sage-300">
              Correo
            </span>
            <span className="text-sm text-sage-100 break-all">
              {SITE_CONFIG.email}
            </span>
          </a>
        </div>

        {/* Ubicación y envíos en una sola línea limpia */}
        <p className="inline-flex flex-wrap items-center justify-center gap-2 text-xs sm:text-sm text-sage-200/80">
          <MapPin size={15} className="text-yolk-500 shrink-0" />
          <span>{SITE_CONFIG.enviosResumen}</span>
        </p>

        {/* 3. Barra inferior */}
        <div className="pt-6 border-t border-white/10 flex flex-col sm:flex-row justify-between items-center gap-3 text-xs text-sage-300/80">
          <p>© 2026 Granja Jara. Todos los derechos reservados.</p>
          <div className="flex items-center gap-5">
            <a
              href={SITE_CONFIG.redes.facebook}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-yolk-500 transition-colors"
            >
              Facebook
            </a>
            <a
              href={SITE_CONFIG.redes.instagram}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-yolk-500 transition-colors"
            >
              Instagram
            </a>
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-yolk-500 transition-colors"
            >
              WhatsApp
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
