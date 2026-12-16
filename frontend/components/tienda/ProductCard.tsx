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
    clase: 'text-sage-600 bg-sage-50 border-sage-200',
  },
  BAJO_PEDIDO: {
    texto: 'Bajo pedido',
    clase: 'text-yolk-600 bg-yolk-500/10 border-yolk-500/30',
  },
  AGOTADO: {
    texto: 'Próximamente',
    clase: 'text-red-500 bg-red-50 border-red-100',
  },
} as const;

export default function ProductCard({ product }: ProductCardProps) {
  const isOutOfStock = product.disponibilidad === 'AGOTADO';
  const badge = DISPONIBILIDAD_UI[product.disponibilidad];

  const whatsappUrl = getWhatsAppUrl(
    `Hola Granja Jara, me interesa consultar por: ${product.nombre} (Ref. S/ ${product.precioReferencial.toFixed(2)} / ${product.unidadMedida}). ¿Tienen disponibilidad?`
  );

  return (
    <article className="group bg-white rounded-farm overflow-hidden shadow-soft border border-stone-100 hover:shadow-2xl transition-all duration-500 flex flex-col h-full relative">
      {/* Badge de Categoría */}
      <div className="absolute top-6 left-6 z-10">
        <span className="bg-yolk-500 text-forest-900 px-4 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest shadow-md italic">
          {product.categoriaEtiqueta}
        </span>
      </div>

      {/* Imagen o Ilustración */}
      <div className="h-64 bg-cream-100 flex items-center justify-center relative overflow-hidden shrink-0">
        <div className="absolute inset-0 bg-forest-900/0 group-hover:bg-forest-900/5 transition-all duration-500"></div>
        {product.imagen ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={product.imagen}
            alt={product.nombre}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
          />
        ) : (
          <div className="transform group-hover:scale-105 transition-transform duration-500">
            <ProductIllustration type={product.icono} />
          </div>
        )}

        {isOutOfStock && (
          <div className="absolute inset-0 bg-white/60 backdrop-blur-[2px] flex items-center justify-center">
            <span className="bg-forest-900 text-white px-6 py-2 rounded-full text-xs font-bold uppercase tracking-[0.2em] shadow-lg">
              Próximamente
            </span>
          </div>
        )}
      </div>

      <div className="p-9 space-y-6 flex-1 flex flex-col">
        <div className="space-y-2">
          <p className="text-[11px] font-bold text-yolk-600 uppercase tracking-[0.3em] italic">
            Raza {product.raza}
          </p>
          <h3 className="text-3xl font-serif text-forest-900 leading-tight">
            {product.nombre}
          </h3>
          <p className="text-sm text-stone-500 font-light leading-relaxed">
            {product.descripcion}
          </p>
        </div>

        {/* Ficha Técnica */}
        <div className="grid grid-cols-2 gap-4 py-5 border-y border-stone-100">
          {product.edad && (
            <div className="flex flex-col col-span-2">
              <span className="text-[10px] uppercase text-stone-400 font-bold tracking-widest mb-1">
                Edad
              </span>
              <span className="text-sm font-bold text-forest-800 italic">
                {product.edad}
              </span>
            </div>
          )}
          <div className="flex flex-col col-span-2">
            <span className="text-[10px] uppercase text-stone-400 font-bold tracking-widest mb-1">
              Detalles Técnicos
            </span>
            <span className="text-xs font-medium text-stone-600 italic leading-relaxed">
              {product.detallesTecnicos}
            </span>
          </div>
        </div>

        {/* Precio Referencial y Disponibilidad */}
        <div className="flex items-center justify-between mt-auto pt-2 gap-4">
          <div className="flex flex-col">
            <span className="text-[10px] text-stone-400 uppercase font-bold tracking-widest">
              Precio ref.
            </span>
            <p className="text-3xl font-serif text-forest-900 font-bold italic">
              S/ {product.precioReferencial.toFixed(2)}
              <span className="text-xs font-sans text-stone-400 font-light ml-1 lowercase italic">
                /{product.unidadMedida}
              </span>
            </p>
          </div>
          <span
            className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest border ${badge.clase}`}
          >
            {badge.texto}
          </span>
        </div>

        {/* Botón de Consulta por WhatsApp */}
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className={`w-full py-4 px-6 rounded-2xl font-bold uppercase tracking-widest text-xs transition-all duration-300 transform active:scale-95 flex items-center justify-center gap-3 ${
            isOutOfStock
              ? 'bg-stone-100 text-stone-600 hover:bg-forest-900 hover:text-white'
              : 'bg-yolk-500 text-forest-900 hover:bg-forest-900 hover:text-white shadow-vibrant hover:shadow-forest-900/20'
          }`}
        >
          <MessageCircle size={18} />
          <span>{isOutOfStock ? 'Consultar próxima fecha' : 'Consultar por WhatsApp'}</span>
        </a>
      </div>
    </article>
  );
}
