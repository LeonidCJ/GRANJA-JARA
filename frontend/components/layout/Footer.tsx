import Link from 'next/link';
import { MessageCircle, Mail, Clock, MapPin, Sprout } from 'lucide-react';
import { SITE_CONFIG, getWhatsAppUrl } from '@/data/site';

export default function Footer() {
  const whatsappUrl = getWhatsAppUrl(
    'Hola Granja Jara, me gustaría recibir información sobre sus productos disponibles.'
  );

  return (
    <footer className="bg-forest-900 text-white pt-14 pb-10 sm:pt-20 sm:pb-12 px-4 sm:px-6 lg:px-10 relative overflow-hidden">
      <div className="max-w-7xl mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 lg:gap-12 relative z-10">
        {/* Brand Info */}
        <div className="sm:col-span-2 space-y-5">
          <Link href="/" className="inline-flex items-center gap-3">
            <div className="bg-yolk-500 p-2 rounded-xl flex items-center justify-center">
              <Sprout size={20} strokeWidth={2.2} className="text-forest-900" />
            </div>
            <span className="font-serif text-2xl font-bold tracking-tight">
              {SITE_CONFIG.nombre}
            </span>
          </Link>
          <p className="text-sage-100/90 max-w-md leading-relaxed text-sm sm:text-base">
            Crianza avícola familiar en un entorno tranquilo, ofreciendo aves de raza Brahma y huevos frescos con trato directo.
          </p>
          <div className="flex gap-3">
            <a
              href={SITE_CONFIG.redes.facebook}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Facebook de Granja Jara"
              className="w-11 h-11 bg-white/10 rounded-xl flex items-center justify-center hover:bg-yolk-500 hover:text-forest-900 transition-colors font-semibold text-xs"
            >
              FB
            </a>
            <a
              href={SITE_CONFIG.redes.instagram}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram de Granja Jara"
              className="w-11 h-11 bg-white/10 rounded-xl flex items-center justify-center hover:bg-yolk-500 hover:text-forest-900 transition-colors font-semibold text-xs"
            >
              IG
            </a>
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="WhatsApp de Granja Jara"
              className="w-11 h-11 bg-white/10 rounded-xl flex items-center justify-center hover:bg-yolk-500 hover:text-forest-900 transition-colors font-semibold text-xs"
            >
              WA
            </a>
          </div>
        </div>

        {/* Navigation */}
        <div className="space-y-4">
          <h4 className="font-serif text-lg text-yolk-500">Secciones</h4>
          <ul className="space-y-2.5 text-sm text-sage-100">
            <li><Link href="/" className="hover:text-yolk-500 transition-colors">Inicio</Link></li>
            <li><Link href="/catalogo" className="hover:text-yolk-500 transition-colors">Productos</Link></li>
            <li><Link href="/aves" className="hover:text-yolk-500 transition-colors">Nuestras Aves</Link></li>
            <li><Link href="/nosotros" className="hover:text-yolk-500 transition-colors">Nosotros</Link></li>
            <li><Link href="/contacto" className="hover:text-yolk-500 transition-colors">Contacto</Link></li>
          </ul>
        </div>

        {/* Contact Summary */}
        <div className="space-y-4">
          <h4 className="font-serif text-lg text-yolk-500">Atención Directa</h4>
          <ul className="space-y-3 text-sm text-sage-100">
            <li>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2.5 hover:text-yolk-500 transition-colors"
              >
                <MessageCircle size={16} className="text-yolk-500 shrink-0" />
                <span>{SITE_CONFIG.telefonoMostrar}</span>
              </a>
            </li>
            <li className="flex items-center gap-2.5">
              <Mail size={16} className="text-yolk-500 shrink-0" />
              <span className="break-all">{SITE_CONFIG.email}</span>
            </li>
            <li className="flex items-start gap-2.5">
              <Clock size={16} className="text-yolk-500 shrink-0 mt-0.5" />
              <span>{SITE_CONFIG.horario}</span>
            </li>
            <li className="flex items-start gap-2.5">
              <MapPin size={16} className="text-yolk-500 shrink-0 mt-0.5" />
              <span>{SITE_CONFIG.ubicacion}</span>
            </li>
          </ul>
        </div>
      </div>

      <div className="max-w-7xl mx-auto mt-12 sm:mt-16 pt-6 border-t border-white/10 flex flex-col sm:flex-row justify-between items-center gap-3 text-center sm:text-left">
        <p className="text-sage-300 text-xs tracking-wide">
          © 2026 Granja Jara · Todos los derechos reservados
        </p>
        <p className="text-xs text-sage-400">
          Crianza Familiar · Granja Jara
        </p>
      </div>
    </footer>
  );
}
