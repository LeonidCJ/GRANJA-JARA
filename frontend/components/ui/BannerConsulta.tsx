import Link from 'next/link';
import { MessageCircle, Truck, MapPin, Thermometer, ArrowRight, Sprout } from 'lucide-react';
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
      <WaveDivider fillClass="fill-cream-200" className="-mb-px" />

      <div className="relative bg-cream-200 overflow-hidden px-4 py-16 sm:px-6 sm:py-22 lg:px-8 lg:py-24">
        {/* Halo suave dorado de fondo */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[42rem] h-[24rem] rounded-full bg-yolk-500/12 blur-3xl"
        />

        <div className="relative z-10 max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 items-center gap-8 xl:gap-10">
          {/* Tarjetas editoriales izquierdas (solo escritorio, sin repetir fotos) */}
          <div className="hidden lg:flex lg:col-span-3 flex-col gap-4">
            <div className="bg-white/95 rounded-2xl border border-stone-200/90 shadow-soft p-5 -rotate-2 transition-transform duration-300 hover:rotate-0 text-center space-y-2">
              <span className="w-10 h-10 mx-auto rounded-xl bg-forest-900 text-yolk-500 flex items-center justify-center">
                <MapPin size={19} />
              </span>
              <p className="font-serif text-base font-bold text-forest-900">Jumbilla, Bongará</p>
              <p className="text-xs text-stone-600 leading-relaxed">
                Retiro en el establecimiento y envíos en Amazonas por ETSA.
              </p>
            </div>
            <div className="bg-white/95 rounded-2xl border border-stone-200/90 shadow-soft p-5 rotate-1 translate-x-3 transition-transform duration-300 hover:rotate-0 text-center space-y-2">
              <span className="w-10 h-10 mx-auto rounded-xl bg-yolk-500/20 text-forest-900 flex items-center justify-center">
                <Truck size={19} />
              </span>
              <p className="font-serif text-base font-bold text-forest-900">Envíos a Lima</p>
              <p className="text-xs text-stone-600 leading-relaxed">
                Coordinación directa y despachos mediante la empresa Framel.
              </p>
            </div>
          </div>

          {/* Contenido principal centrado */}
          <div className="lg:col-span-6 text-center space-y-6">
            <div className="space-y-3">
              <p className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-forest-900/15 text-forest-900 text-xs font-semibold uppercase tracking-widest shadow-2xs">
                <Sprout size={13} className="text-yolk-700" aria-hidden="true" />
                <span>Atención directa · Granja Jara</span>
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold text-forest-900 leading-tight text-balance">
                {titulo}
              </h2>
              <p className="text-sm sm:text-base lg:text-lg text-stone-600 max-w-xl mx-auto leading-relaxed text-balance">
                {subtitulo}
              </p>
            </div>

            {/* Resumen compacto solo en móvil/tablet */}
            <div className="flex lg:hidden flex-wrap justify-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border border-stone-200 text-xs font-medium text-forest-900">
                <MapPin size={13} className="text-yolk-600" />
                <span>Amazonas · ETSA</span>
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border border-stone-200 text-xs font-medium text-forest-900">
                <Truck size={13} className="text-yolk-600" />
                <span>Lima · Framel</span>
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border border-stone-200 text-xs font-medium text-forest-900">
                <Thermometer size={13} className="text-yolk-600" />
                <span>Incubación</span>
              </span>
            </div>

            {/* Acciones */}
            <div className="flex flex-col sm:flex-row justify-center gap-3 pt-1">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-sheen group min-h-[50px] inline-flex items-center justify-center gap-2 bg-forest-900 hover:bg-forest-800 text-white px-8 py-3.5 rounded-xl font-bold text-sm sm:text-base shadow-soft"
              >
                <MessageCircle size={18} className="text-yolk-500" />
                <span>Consultar por WhatsApp</span>
                <ArrowRight size={16} className="transition-transform duration-200 group-hover:translate-x-1" />
              </a>
              <Link
                href={botonSecundarioHref}
                className="btn-sheen min-h-[50px] inline-flex items-center justify-center bg-white hover:bg-yolk-500/15 border border-stone-300 hover:border-forest-900/40 text-forest-900 px-7 py-3.5 rounded-xl font-semibold text-sm sm:text-base shadow-2xs"
              >
                {botonSecundarioTexto}
              </Link>
            </div>
          </div>

          {/* Tarjetas editoriales derechas (solo escritorio, sin repetir fotos) */}
          <div className="hidden lg:flex lg:col-span-3 flex-col gap-4">
            <div className="bg-white/95 rounded-2xl border border-stone-200/90 shadow-soft p-5 rotate-2 transition-transform duration-300 hover:rotate-0 text-center space-y-2">
              <span className="w-10 h-10 mx-auto rounded-xl bg-yolk-500/20 text-forest-900 flex items-center justify-center">
                <Sprout size={19} />
              </span>
              <p className="font-serif text-base font-bold text-forest-900">6 razas de aves</p>
              <p className="text-xs text-stone-600 leading-relaxed">
                Brahma en 5 líneas de color y 5 razas selectas adicionales.
              </p>
            </div>
            <div className="bg-white/95 rounded-2xl border border-stone-200/90 shadow-soft p-5 -rotate-1 -translate-x-3 transition-transform duration-300 hover:rotate-0 text-center space-y-2">
              <span className="w-10 h-10 mx-auto rounded-xl bg-forest-900 text-yolk-500 flex items-center justify-center">
                <Thermometer size={19} />
              </span>
              <p className="font-serif text-base font-bold text-forest-900">Servicio de incubación</p>
              <p className="text-xs text-stone-600 leading-relaxed">
                Ambiente aparte dedicado, con cupos coordinados por WhatsApp.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Onda inferior que baja limpiamente al Footer verde oscuro */}
      <WaveDivider fillClass="fill-forest-900" className="bg-cream-200 -mb-px" />
    </section>
  );
}
