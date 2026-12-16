import Link from 'next/link';
import { MessageCircle, Mail, Clock, MapPin, Sprout } from 'lucide-react';
import { SITE_CONFIG, getWhatsAppUrl } from '@/data/site';

export default function Footer() {
  const whatsappUrl = getWhatsAppUrl(
    'Hola Granja Jara, me gustaría recibir información sobre sus productos disponibles.'
  );

  return (
    <footer className="bg-forest-900 text-white pt-24 pb-12 px-6 sm:px-12 relative overflow-hidden">
      {/* Decorative background circle */}
      <div className="absolute top-0 right-0 w-[30%] h-full bg-forest-800 rounded-l-full -z-0 opacity-20"></div>

      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-16 relative z-10">
        {/* Brand Info */}
        <div className="col-span-1 md:col-span-2 space-y-8">
          <Link href="/" className="flex items-center gap-3">
            <div className="bg-yolk-500 p-2.5 rounded-xl flex items-center justify-center">
              <Sprout size={22} strokeWidth={2.2} className="text-forest-900" />
            </div>
            <span className="font-serif text-3xl font-bold tracking-tighter uppercase leading-none">
              {SITE_CONFIG.nombre}
            </span>
          </Link>
          <p className="text-sage-100 font-light max-w-sm leading-relaxed text-lg italic">
            &ldquo;Comprometidos con la excelencia avícola orgánica, llevando la esencia del campo peruano directamente a su mesa.&rdquo;
          </p>
          <div className="flex gap-4">
            <a
              href={SITE_CONFIG.redes.facebook}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Facebook de Granja Jara"
              className="w-12 h-12 bg-white/10 rounded-2xl flex items-center justify-center hover:bg-yolk-500 hover:text-forest-900 transition-colors font-bold text-xs"
            >
              FB
            </a>
            <a
              href={SITE_CONFIG.redes.instagram}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram de Granja Jara"
              className="w-12 h-12 bg-white/10 rounded-2xl flex items-center justify-center hover:bg-yolk-500 hover:text-forest-900 transition-colors font-bold text-xs"
            >
              IG
            </a>
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="WhatsApp de Granja Jara"
              className="w-12 h-12 bg-white/10 rounded-2xl flex items-center justify-center hover:bg-yolk-500 hover:text-forest-900 transition-colors font-bold text-xs"
            >
              WA
            </a>
          </div>
        </div>

        {/* Navigation */}
        <div className="space-y-8">
          <h4 className="font-serif text-xl text-yolk-500 italic">Mapa del Sitio</h4>
          <ul className="space-y-4 text-sm font-medium uppercase tracking-widest text-sage-200">
            <li><Link href="/" className="hover:text-yolk-500 transition-colors">Inicio</Link></li>
            <li><Link href="/catalogo" className="hover:text-yolk-500 transition-colors">Productos</Link></li>
            <li><Link href="/aves" className="hover:text-yolk-500 transition-colors">Nuestras Aves</Link></li>
            <li><Link href="/nosotros" className="hover:text-yolk-500 transition-colors">Nosotros</Link></li>
            <li><Link href="/contacto" className="hover:text-yolk-500 transition-colors">Contacto</Link></li>
          </ul>
        </div>

        {/* Contact Summary */}
        <div className="space-y-8">
          <h4 className="font-serif text-xl text-yolk-500 italic">Atención Directa</h4>
          <ul className="space-y-4 text-sm text-sage-200">
            <li>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 hover:text-yolk-500 transition-colors"
              >
                <MessageCircle size={16} className="text-yolk-500 shrink-0" />
                <span>{SITE_CONFIG.telefonoMostrar}</span>
              </a>
            </li>
            <li className="flex items-center gap-3">
              <Mail size={16} className="text-yolk-500 shrink-0" />
              <span>{SITE_CONFIG.email}</span>
            </li>
            <li className="flex items-start gap-3">
              <Clock size={16} className="text-yolk-500 shrink-0 mt-1" />
              <span>{SITE_CONFIG.horario}</span>
            </li>
            <li className="flex items-start gap-3">
              <MapPin size={16} className="text-yolk-500 shrink-0 mt-1" />
              <span>{SITE_CONFIG.ubicacion}</span>
            </li>
          </ul>
        </div>
      </div>

      <div className="max-w-7xl mx-auto mt-24 pt-8 border-t border-white/10 flex flex-col sm:flex-row justify-between items-center gap-6 relative z-10 text-center sm:text-left">
        <p className="text-sage-400 text-[10px] uppercase tracking-[0.4em] font-bold">
          © 2026 GRANJA JARA · TODOS LOS DERECHOS RESERVADOS
        </p>
        <div className="flex items-center gap-2">
          <span className="text-[10px] uppercase tracking-widest text-sage-500 font-bold">Crianza Orgánica</span>
          <span className="font-serif text-xs text-white opacity-60">Tradición Familiar</span>
        </div>
      </div>
    </footer>
  );
}
