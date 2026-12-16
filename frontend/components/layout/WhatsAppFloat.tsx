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
      title="Escribir por WhatsApp"
      className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-40 w-12 h-12 bg-[#25D366] hover:bg-[#20bd5a] text-white rounded-full shadow-lg transition-transform duration-300 hover:scale-110 active:scale-95 flex items-center justify-center group"
    >
      <span
        aria-hidden="true"
        className="absolute inset-0 rounded-full bg-[#25D366] animate-pulse-soft -z-10"
      />
      <MessageCircle size={22} className="transition-transform duration-300 group-hover:rotate-12" />
    </a>
  );
}
