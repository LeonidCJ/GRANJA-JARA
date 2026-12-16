import { MessageCircle } from 'lucide-react';
import { getWhatsAppUrl } from '@/data/site';

export default function WhatsAppFloat() {
  const url = getWhatsAppUrl(
    'Hola Granja Jara, vengo desde su página web y quisiera hacer una consulta.'
  );

  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Escribir por WhatsApp a Granja Jara"
      className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-40 bg-[#25D366] hover:bg-[#20bd5a] text-white p-3.5 sm:px-5 sm:py-3.5 rounded-full shadow-xl transition-transform hover:scale-105 active:scale-95 flex items-center gap-2.5"
    >
      <MessageCircle size={22} className="shrink-0" />
      <span className="hidden sm:inline text-xs font-bold uppercase tracking-wider">
        WhatsApp
      </span>
    </a>
  );
}
