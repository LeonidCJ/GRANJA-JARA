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
      className="fixed bottom-3.5 right-3 sm:bottom-6 sm:right-6 z-40 w-11 h-11 sm:w-12 sm:h-12 bg-[#25D366] hover:bg-[#20bd5a] text-white rounded-full shadow-lg transition-transform duration-150 hover:scale-105 active:scale-95 flex items-center justify-center"
    >
      <MessageCircle size={20} className="sm:w-[22px] sm:h-[22px]" aria-hidden="true" />
    </a>
  );
}
