import Link from 'next/link';
import { MessageCircle, Truck, MapPin, Thermometer, ArrowRight } from 'lucide-react';
import WaveDivider from '@/components/ui/WaveDivider';
import { getWhatsAppUrl } from '@/data/site';

interface BannerConsultaProps {
  titulo: React.ReactNode;
  subtitulo: string;
  mensajeWhatsApp: string;
  botonSecundarioTexto?: string;
  botonSecundarioHref?: string;
  /** Color de la sección justo encima para conectar suavemente con onda */
  topBgClass?: string;
}

const AVATARES_RAZAS = [
  {
    src: '/images/razas/brahma-arminado-negro.jpg',
    alt: 'Brahma armiñado negro',
    pos: 'object-[center_12%]',
  },
  {
    src: '/images/razas/brahma-perdiz-dorado.jpg',
    alt: 'Brahma perdiz dorado',
    pos: 'object-[center_20%]',
  },
  {
    src: '/images/razas/brahma-salmon.jpg',
    alt: 'Brahma salmón',
    pos: 'object-[center_20%]',
  },
  {
    src: '/images/razas/silkie.jpg',
    alt: 'Raza Silkie',
    pos: 'object-[center_25%]',
  },
];

export default function BannerConsulta({
  titulo,
  subtitulo,
  mensajeWhatsApp,
  botonSecundarioTexto = 'Ver envíos y contacto',
  botonSecundarioHref = '/contacto',
  topBgClass = 'bg-cream-100',
}: BannerConsultaProps) {
  const whatsappUrl = getWhatsAppUrl(mensajeWhatsApp);

  return (
    <section className={`relative w-full ${topBgClass}`}>
      {/* Onda orgánica que une suavemente el contenido superior con la franja verde */}
      <WaveDivider fillClass="fill-forest-900" className="-mb-px" />

      <div className="relative bg-forest-900 overflow-hidden px-4 py-14 sm:px-6 sm:py-20 lg:px-8 text-center">
        {/* Halo dorado cálido y sutil — sin capas ruidosas */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[30rem] h-[30rem] rounded-full bg-yolk-500/10 blur-3xl"
        />

        <div className="relative z-10 max-w-2xl mx-auto space-y-6">
          {/* Miniaturas superpuestas de razas */}
          <div className="flex items-center justify-center">
            <div className="flex -space-x-3 hover:space-x-1 transition-all duration-300">
              {AVATARES_RAZAS.map((ave) => (
                <div
                  key={ave.alt}
                  className="w-12 h-12 sm:w-14 sm:h-14 rounded-full overflow-hidden ring-[3px] ring-forest-900 border-2 border-yolk-500/80 shadow-md bg-forest-800 transition-transform duration-300 hover:scale-110 hover:z-10"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={ave.src}
                    alt={ave.alt}
                    className={`w-full h-full object-cover ${ave.pos}`}
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Título + Subtítulo */}
          <div className="space-y-2.5">
            <p className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-yolk-500/15 border border-yolk-500/30 text-yolk-500 text-[11px] font-semibold uppercase tracking-widest">
              Atención directa · Granja Jara
            </p>
            <h2 className="font-serif text-2xl sm:text-4xl text-white leading-tight">
              {titulo}
            </h2>
            <p className="text-sm sm:text-base text-sage-100/90 max-w-lg mx-auto leading-relaxed">
              {subtitulo}
            </p>
          </div>

          {/* Sellos rápidos de confianza / envío */}
          <div className="flex flex-wrap justify-center gap-2 pt-1">
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/8 border border-white/15 text-xs font-medium text-sage-100">
              <MapPin size={13} className="text-yolk-500 shrink-0" />
              <span>Amazonas · Establecimiento</span>
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/8 border border-white/15 text-xs font-medium text-sage-100">
              <Truck size={13} className="text-yolk-500 shrink-0" />
              <span>Amazonas · ETSA</span>
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/8 border border-white/15 text-xs font-medium text-sage-100">
              <Truck size={13} className="text-yolk-500 shrink-0" />
              <span>Lima · Framel</span>
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/8 border border-white/15 text-xs font-medium text-sage-100">
              <Thermometer size={13} className="text-yolk-500 shrink-0" />
              <span>Servicio de incubación</span>
            </span>
          </div>

          {/* Acciones */}
          <div className="flex flex-col sm:flex-row justify-center gap-3 pt-2">
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-sheen group min-h-[48px] inline-flex items-center justify-center gap-2 bg-yolk-500 hover:bg-yolk-600 text-forest-900 px-7 py-3 rounded-xl font-bold text-sm shadow-vibrant"
            >
              <MessageCircle size={18} />
              <span>Consultar por WhatsApp</span>
              <ArrowRight size={15} className="transition-transform duration-200 group-hover:translate-x-1" />
            </a>
            <Link
              href={botonSecundarioHref}
              className="btn-sheen min-h-[48px] inline-flex items-center justify-center bg-white/8 hover:bg-white/15 border border-white/20 hover:border-yolk-500/60 text-white px-6 py-3 rounded-xl font-medium text-sm"
            >
              {botonSecundarioTexto}
            </Link>
          </div>
        </div>
      </div>

      {/* Línea editorial sutil y centrada antes del pie de página */}
      <div className="bg-forest-900 px-4 sm:px-6 lg:px-8">
        <div className="max-w-5xl mx-auto h-px bg-white/12" />
      </div>
    </section>
  );
}
