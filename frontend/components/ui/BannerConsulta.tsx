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
      {/* Onda superior hacia una franja cálida arena/crema que contrasta con el Footer verde */}
      <WaveDivider fillClass="fill-[#F2ECE0]" className="-mb-px" />

      <div className="relative bg-[#F2ECE0] overflow-hidden px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
        {/* Halo suave dorado de fondo */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[34rem] h-[22rem] rounded-full bg-yolk-500/12 blur-3xl"
        />

        <div className="relative z-10 max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 items-center gap-8">
          {/* Collage fotográfico izquierdo (solo escritorio) */}
          <div aria-hidden="true" className="hidden lg:flex lg:col-span-3 flex-col items-center gap-4">
            <div className="w-44 aspect-[4/3] rounded-2xl overflow-hidden border-4 border-white shadow-soft -rotate-3 -translate-x-2">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/hero/hero-huevos.jpg"
                alt=""
                className="w-full h-full object-cover"
              />
            </div>
            <div className="w-40 aspect-[4/3] rounded-2xl overflow-hidden border-4 border-white shadow-soft rotate-3 translate-x-4 -mt-6">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/razas/brahma-arminado-negro.jpg"
                alt=""
                className="w-full h-full object-cover object-[center_15%]"
              />
            </div>
          </div>

          {/* Contenido principal centrado */}
          <div className="lg:col-span-6 text-center space-y-5">
            {/* Miniaturas superpuestas de razas */}
            <div className="flex items-center justify-center">
              <div className="flex -space-x-3 hover:space-x-1 transition-all duration-300">
                {AVATARES_RAZAS.map((ave) => (
                  <div
                    key={ave.alt}
                    className="w-12 h-12 sm:w-14 sm:h-14 rounded-full overflow-hidden ring-[3px] ring-[#F2ECE0] border-2 border-yolk-500 shadow-sm bg-white transition-transform duration-300 hover:scale-110 hover:z-10"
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
              <p className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/90 border border-forest-900/15 text-forest-900 text-[11px] font-semibold uppercase tracking-widest shadow-2xs">
                Atención directa · Granja Jara
              </p>
              <h2 className="font-serif text-2xl sm:text-4xl font-bold text-forest-900 leading-tight text-balance">
                {titulo}
              </h2>
              <p className="text-sm sm:text-base text-stone-600 max-w-lg mx-auto leading-relaxed text-balance">
                {subtitulo}
              </p>
            </div>

            {/* Sellos rápidos de confianza / envío */}
            <div className="flex flex-wrap justify-center gap-2 pt-1">
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border border-stone-200/90 text-xs font-medium text-forest-900 shadow-2xs">
                <MapPin size={13} className="text-yolk-600 shrink-0" />
                <span>Amazonas · Establecimiento</span>
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border border-stone-200/90 text-xs font-medium text-forest-900 shadow-2xs">
                <Truck size={13} className="text-yolk-600 shrink-0" />
                <span>Amazonas · ETSA</span>
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border border-stone-200/90 text-xs font-medium text-forest-900 shadow-2xs">
                <Truck size={13} className="text-yolk-600 shrink-0" />
                <span>Lima · Framel</span>
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border border-stone-200/90 text-xs font-medium text-forest-900 shadow-2xs">
                <Thermometer size={13} className="text-yolk-600 shrink-0" />
                <span>Servicio de incubación</span>
              </span>
            </div>

            {/* Acciones */}
            <div className="flex flex-col sm:flex-row justify-center gap-3 pt-2">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-sheen group min-h-[48px] inline-flex items-center justify-center gap-2 bg-forest-900 hover:bg-forest-800 text-white px-7 py-3 rounded-xl font-bold text-sm shadow-soft"
              >
                <MessageCircle size={18} className="text-yolk-500" />
                <span>Consultar por WhatsApp</span>
                <ArrowRight size={15} className="transition-transform duration-200 group-hover:translate-x-1" />
              </a>
              <Link
                href={botonSecundarioHref}
                className="btn-sheen min-h-[48px] inline-flex items-center justify-center bg-white hover:bg-yolk-500/15 border border-stone-300 hover:border-forest-900/40 text-forest-900 px-6 py-3 rounded-xl font-semibold text-sm shadow-2xs"
              >
                {botonSecundarioTexto}
              </Link>
            </div>
          </div>

          {/* Collage fotográfico derecho (solo escritorio) */}
          <div aria-hidden="true" className="hidden lg:flex lg:col-span-3 flex-col items-center gap-4">
            <div className="w-44 aspect-[4/3] rounded-2xl overflow-hidden border-4 border-white shadow-soft rotate-3 translate-x-2">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/productos/servicio-incubacion.jpg"
                alt=""
                className="w-full h-full object-cover"
              />
            </div>
            <div className="w-40 aspect-[4/3] rounded-2xl overflow-hidden border-4 border-white shadow-soft -rotate-3 -translate-x-4 -mt-6">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/hero/hero-amazonas.jpg"
                alt=""
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Onda inferior que baja limpiamente al Footer verde oscuro */}
      <WaveDivider fillClass="fill-forest-900" className="bg-[#F2ECE0] -mb-px" />
    </section>
  );
}
