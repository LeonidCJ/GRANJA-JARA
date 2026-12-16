import Link from 'next/link';
import { MessageCircle, Mail, Clock, MapPin, Sprout } from 'lucide-react';
import { SITE_CONFIG, getWhatsAppUrl } from '@/data/site';

export default function Footer() {
  const whatsappUrl = getWhatsAppUrl(
    'Hola Granja Jara, me gustaría recibir información sobre sus productos disponibles.'
  );

  return (
    <footer className="bg-forest-900 text-white py-12 sm:py-16 px-4 sm:px-6 lg:px-8 text-center">
      <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-10">
        {/* Marca */}
        <div className="flex flex-col items-center space-y-3">
          <Link href="/" className="inline-flex items-center gap-2.5">
            <span className="bg-yolk-500 w-9 h-9 rounded-lg flex items-center justify-center">
              <Sprout size={19} strokeWidth={2.2} className="text-forest-900" />
            </span>
            <span className="font-serif text-xl font-bold tracking-tight">
              {SITE_CONFIG.nombre}
            </span>
          </Link>
          <p className="text-sage-100/85 max-w-xs leading-relaxed text-sm">
            Crianza avícola familiar de raza Brahma. Huevos fértiles, huevos de consumo y ejemplares con atención directa.
          </p>
        </div>

        {/* Enlaces */}
        <div className="space-y-3">
          <h4 className="text-xs font-semibold uppercase tracking-wider text-yolk-500">
            Navegación
          </h4>
          <ul className="space-y-2 text-sm text-sage-100/90">
            <li><Link href="/" className="hover:text-yolk-500 transition-colors">Inicio</Link></li>
            <li><Link href="/catalogo" className="hover:text-yolk-500 transition-colors">Productos</Link></li>
            <li><Link href="/aves" className="hover:text-yolk-500 transition-colors">Nuestras Aves</Link></li>
            <li><Link href="/nosotros" className="hover:text-yolk-500 transition-colors">Nosotros</Link></li>
            <li><Link href="/contacto" className="hover:text-yolk-500 transition-colors">Contacto</Link></li>
          </ul>
        </div>

        {/* Contacto */}
        <div className="space-y-3">
          <h4 className="text-xs font-semibold uppercase tracking-wider text-yolk-500">
            Contacto
          </h4>
          <ul className="space-y-2.5 text-sm text-sage-100/90 flex flex-col items-center">
            <li>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 hover:text-yolk-500 transition-colors"
              >
                <MessageCircle size={15} className="text-yolk-500 shrink-0" />
                <span>{SITE_CONFIG.telefonoMostrar}</span>
              </a>
            </li>
            <li className="inline-flex items-center gap-2">
              <Mail size={15} className="text-yolk-500 shrink-0" />
              <span className="break-all">{SITE_CONFIG.email}</span>
            </li>
            <li className="inline-flex items-center gap-2">
              <Clock size={15} className="text-yolk-500 shrink-0" />
              <span>{SITE_CONFIG.horario}</span>
            </li>
            <li className="inline-flex items-center gap-2 max-w-xs">
              <MapPin size={15} className="text-yolk-500 shrink-0" />
              <span>{SITE_CONFIG.ubicacion}</span>
            </li>
          </ul>
        </div>
      </div>

      <div className="max-w-6xl mx-auto mt-10 pt-6 border-t border-white/10 text-xs text-sage-300/80 space-y-1">
        <p>© 2026 Granja Jara. Todos los derechos reservados.</p>
      </div>
    </footer>
  );
}
