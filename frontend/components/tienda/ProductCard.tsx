import { MessageCircle } from 'lucide-react';
import { Producto } from '@/data/productos';
import { getWhatsAppUrl } from '@/data/site';
import { ProductIllustration } from '@/components/ui/FarmIcons';

interface ProductCardProps {
  product: Producto;
  priority?: boolean;
}

const DISPONIBILIDAD_UI = {
  DISPONIBLE: {
    texto: 'Disponible',
    clase: 'text-forest-800 bg-white/95 border-forest-200',
  },
  BAJO_PEDIDO: {
    texto: 'Bajo pedido',
    clase: 'text-amber-900 bg-amber-50/95 border-amber-200',
  },
  AGOTADO: {
    texto: 'Próximamente',
    clase: 'text-stone-600 bg-stone-100 border-stone-200',
  },
} as const;

export default function ProductCard({ product, priority = false }: ProductCardProps) {
  const isOutOfStock = product.disponibilidad === 'AGOTADO';
  const badge = DISPONIBILIDAD_UI[product.disponibilidad];

  const hasPrice = typeof product.precioReferencial === 'number';
  const whatsappText = hasPrice
    ? `Hola Granja Jara, me interesa consultar por: ${product.nombre} (Ref. S/ ${product.precioReferencial!.toFixed(2)} / ${product.unidadMedida}). ¿Tienen disponibilidad?`
    : `Hola Granja Jara, quisiera consultar precio y disponibilidad de: ${product.nombre}.`;

  const whatsappUrl = getWhatsAppUrl(whatsappText);

  return (
    <article className="group bg-white rounded-2xl overflow-hidden border border-stone-200/90 hover:border-forest-300 hover:shadow-soft hover:-translate-y-1.5 transition-[transform,box-shadow,border-color] duration-300 flex flex-col h-full text-center">
      {/* Cabecera visual 4:3 para evitar recortes */}
      <div className="aspect-[4/3] w-full bg-cream-100 flex items-center justify-center relative overflow-hidden shrink-0">
        <span
          className={`absolute top-3 right-3 z-10 px-2.5 py-1 rounded-full text-[11px] font-semibold border shadow-xs ${badge.clase}`}
        >
          {badge.texto}
        </span>

        {product.imagen ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={product.imagen}
            alt={`${product.nombre} (imagen referencial)`}
            loading={priority ? 'eager' : 'lazy'}
            decoding="async"
            className={`w-full h-full object-cover ${product.objectPosition ?? 'object-center'} group-hover:scale-105 transition-transform duration-500`}
          />
        ) : (
          <div className="transform group-hover:scale-110 group-hover:-translate-y-1 transition-transform duration-500 ease-out">
            <ProductIllustration type={product.icono} />
          </div>
        )}
      </div>

      {/* Contenido centrado y nivelado */}
      <div className="p-5 sm:p-6 flex flex-col items-center flex-1 gap-4">
        <div className="space-y-1.5">
          <p className="text-xs font-medium text-stone-500">
            {product.categoriaEtiqueta} · {product.subtitulo}
          </p>
          <h3 className="text-xl font-serif text-forest-900 leading-snug">
            {product.nombre}
          </h3>
          <p className="text-sm text-stone-600 leading-relaxed line-clamp-2 max-w-xs mx-auto">
            {product.resumen}
          </p>
        </div>

        <p className="text-xs font-medium text-forest-800 bg-forest-50 border border-forest-100 rounded-lg px-3 py-1.5">
          {product.datoClave}
        </p>

        {/* Precio / consulta y botón siempre alineados al mismo nivel */}
        <div className="mt-auto w-full pt-4 border-t border-stone-100 space-y-3">
          {hasPrice ? (
            <div className="space-y-0.5">
              <span className="block text-[11px] uppercase tracking-wider text-stone-500">
                Precio referencial
              </span>
              <p className="text-2xl font-serif text-forest-900 font-bold">
                S/ {product.precioReferencial!.toFixed(2)}
                <span className="text-xs font-sans text-stone-500 font-normal ml-1">
                  /{product.unidadMedida}
                </span>
              </p>
            </div>
          ) : (
            <div className="space-y-0.5">
              <span className="block text-[11px] uppercase tracking-wider text-stone-500">
                Precio
              </span>
              <p className="text-base font-serif text-forest-900 font-semibold">
                Consultar según raza o cantidad
              </p>
            </div>
          )}

          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={
              isOutOfStock
                ? `Consultar fecha disponible de ${product.nombre} por WhatsApp`
                : `Consultar ${product.nombre} por WhatsApp`
            }
            className={`btn-sheen w-full min-h-[44px] py-2.5 px-4 rounded-xl font-semibold text-sm flex items-center justify-center gap-2 ${
              isOutOfStock
                ? 'bg-stone-100 text-stone-700 hover:bg-forest-900 hover:text-white'
                : 'bg-forest-900 text-white hover:bg-forest-800'
            }`}
          >
            <MessageCircle size={16} aria-hidden="true" />
            <span>{isOutOfStock ? 'Consultar fecha' : 'Consultar'}</span>
          </a>
        </div>
      </div>
    </article>
  );
}
