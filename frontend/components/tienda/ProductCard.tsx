import { MessageCircle } from 'lucide-react';
import { Producto } from '@/data/productos';
import { getWhatsAppUrl } from '@/data/site';
import { ProductIllustration } from '@/components/ui/FarmIcons';

interface ProductCardProps {
  product: Producto;
}

const DISPONIBILIDAD_UI = {
  DISPONIBLE: {
    texto: 'Disponible',
    clase: 'text-forest-800 bg-forest-50 border-forest-200',
  },
  BAJO_PEDIDO: {
    texto: 'Bajo pedido',
    clase: 'text-amber-800 bg-yolk-500/15 border-yolk-500/35',
  },
  AGOTADO: {
    texto: 'Próximamente',
    clase: 'text-red-700 bg-red-50 border-red-200',
  },
} as const;

export default function ProductCard({ product }: ProductCardProps) {
  const isOutOfStock = product.disponibilidad === 'AGOTADO';
  const badge = DISPONIBILIDAD_UI[product.disponibilidad];

  const whatsappUrl = getWhatsAppUrl(
    `Hola Granja Jara, me interesa consultar por: ${product.nombre} (Ref. S/ ${product.precioReferencial.toFixed(2)} / ${product.unidadMedida}). ¿Tienen disponibilidad?`
  );

  return (
    <article className="group bg-white rounded-farm overflow-hidden shadow-soft border border-stone-200/80 hover:shadow-xl transition-all duration-300 flex flex-col h-full relative">
      {/* Badge de Categoría */}
      <div className="absolute top-4 left-4 z-10">
        <span className="bg-yolk-500 text-forest-900 px-3 py-1 rounded-full text-[11px] font-bold tracking-wide shadow-sm">
          {product.categoriaEtiqueta}
        </span>
      </div>

      {/* Imagen o Ilustración */}
      <div className="h-48 sm:h-56 bg-cream-100 flex items-center justify-center relative overflow-hidden shrink-0">
        {product.imagen ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={product.imagen}
            alt={product.nombre}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
        ) : (
          <div className="transform group-hover:scale-105 transition-transform duration-300">
            <ProductIllustration type={product.icono} />
          </div>
        )}

        {isOutOfStock && (
          <div className="absolute inset-0 bg-white/70 backdrop-blur-[2px] flex items-center justify-center">
            <span className="bg-forest-900 text-white px-5 py-1.5 rounded-full text-xs font-semibold tracking-wider uppercase shadow">
              Próximamente
            </span>
          </div>
        )}
      </div>

      <div className="p-5 sm:p-7 space-y-4 sm:space-y-5 flex-1 flex flex-col">
        <div className="space-y-1.5">
          <p className="text-xs font-semibold text-yolk-600 uppercase tracking-wider">
            Raza {product.raza}
          </p>
          <h3 className="text-xl sm:text-2xl font-serif text-forest-900 leading-snug">
            {product.nombre}
          </h3>
          <p className="text-sm text-stone-600 leading-relaxed">
            {product.descripcion}
          </p>
        </div>

        {/* Ficha Técnica */}
        <div className="space-y-2.5 py-3.5 border-y border-stone-100">
          {product.edad && (
            <div className="flex items-baseline justify-between gap-2 text-sm">
              <span className="text-xs font-semibold text-stone-500 uppercase tracking-wider">
                Edad
              </span>
              <span className="font-semibold text-forest-800">{product.edad}</span>
            </div>
          )}
          <div>
            <span className="block text-[11px] uppercase text-stone-500 font-semibold tracking-wider mb-0.5">
              Detalles
            </span>
            <p className="text-xs sm:text-sm text-stone-600 leading-relaxed">
              {product.detallesTecnicos}
            </p>
          </div>
        </div>

        {/* Precio Referencial y Disponibilidad */}
        <div className="flex items-end justify-between mt-auto pt-1 gap-3">
          <div>
            <span className="block text-[11px] text-stone-500 uppercase font-semibold tracking-wider">
              Precio ref.
            </span>
            <p className="text-2xl sm:text-3xl font-serif text-forest-900 font-bold">
              S/ {product.precioReferencial.toFixed(2)}
              <span className="text-xs font-sans text-stone-500 font-normal ml-1">
                /{product.unidadMedida}
              </span>
            </p>
          </div>
          <span
            className={`px-3 py-1 rounded-full text-[11px] font-semibold border shrink-0 ${badge.clase}`}
          >
            {badge.texto}
          </span>
        </div>

        {/* Botón de Consulta por WhatsApp */}
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className={`w-full min-h-[48px] py-3 px-4 rounded-xl font-bold text-xs sm:text-sm tracking-wide transition-all active:scale-98 flex items-center justify-center gap-2 ${
            isOutOfStock
              ? 'bg-stone-100 text-stone-700 hover:bg-forest-900 hover:text-white'
              : 'bg-yolk-500 text-forest-900 hover:bg-forest-900 hover:text-white shadow-sm'
          }`}
        >
          <MessageCircle size={18} />
          <span>{isOutOfStock ? 'Consultar próxima fecha' : 'Consultar por WhatsApp'}</span>
        </a>
      </div>
    </article>
  );
}
