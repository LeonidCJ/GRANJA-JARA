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
      className="fixed bottom-6 right-6 z-40 bg-[#25D366] hover:bg-[#20bd5a] text-white px-5 py-4 rounded-full shadow-2xl transition-all transform hover:scale-105 active:scale-95 flex items-center gap-3 group"
    >
      <MessageCircle size={24} className="shrink-0" />
      <span className="hidden sm:inline text-xs font-black uppercase tracking-widest">
        WhatsApp
      </span>
    </a>
  );
}
