'use client';

import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';

interface ProductCardProps {
  product: {
    id: number;
    nombre: string;
    precio: string;
    stockTotal: number;
    unidadMedida: string;
    edad?: string;
    detallesTecnicos?: string;
    raza?: { nombre: string };
    categoria?: { nombre: string };
  };
}

export default function ProductCard({ product }: ProductCardProps) {
  const { addToCart } = useCart();
  const { user } = useAuth();

  const isOutOfStock = product.stockTotal <= 0;
  const isFertile = product.categoria?.nombre.includes('Fértil');
  const isAve = product.categoria?.nombre.includes('Ave') || product.categoria?.nombre.includes('Pollito');

  const isStaff = user?.role === 'ADMINISTRADOR' || user?.role === 'OPERARIO';

  return (
    <div className="group bg-white rounded-farm overflow-hidden shadow-soft border border-stone-100 hover:shadow-2xl transition-all duration-700 flex flex-col h-full relative">
      {/* Badge de Categoría */}
      <div className="absolute top-6 left-6 z-10">
         <span className="bg-yolk-500 text-forest-900 px-4 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest shadow-md italic">
            {product.categoria?.nombre || 'Granja'}
         </span>
      </div>

      {/* Imagen / Icono Gourmet */}
      <div className="h-64 bg-cream-100 flex items-center justify-center relative overflow-hidden flex-shrink-0">
        <div className="absolute inset-0 bg-forest-900/0 group-hover:bg-forest-900/5 transition-all duration-700"></div>
        <span className="text-[8rem] group-hover:scale-125 transition-transform duration-1000 filter drop-shadow-xl">
          {isAve ? '🐥' : '🥚'}
        </span>

        {isOutOfStock && (
          <div className="absolute inset-0 bg-white/60 backdrop-blur-[2px] flex items-center justify-center">
            <span className="bg-forest-900 text-white px-6 py-2 rounded-full text-xs font-bold uppercase tracking-[0.2em] shadow-lg">
              Próximamente
            </span>
          </div>
        )}
      </div>

      <div className="p-10 space-y-6 flex-1 flex flex-col">
        <div className="space-y-1">
          <p className="text-[11px] font-bold text-yolk-600 uppercase tracking-[0.3em] italic">
            {product.raza?.nombre || 'Tradicional'}
          </p>
          <h3 className="text-3xl font-serif text-forest-900 leading-tight">
            {product.nombre}
          </h3>
        </div>

        {/* Datos Técnicos Dinámicos (Familiar) */}
        {(product.detallesTecnicos || product.edad) && (
          <div className="grid grid-cols-2 gap-4 py-5 border-y border-stone-50">
            {isAve && product.edad && (
              <div className="flex flex-col">
                <span className="text-[10px] uppercase text-stone-400 font-bold tracking-widest mb-1">Edad</span>
                <span className="text-sm font-bold text-forest-800 italic">{product.edad}</span>
              </div>
            )}
            <div className="flex flex-col col-span-2">
              <span className="text-[10px] uppercase text-stone-400 font-bold tracking-widest mb-1">Información</span>
              <span className="text-xs font-medium text-stone-600 italic leading-relaxed">
                {product.detallesTecnicos || 'Producto garantizado 100% natural.'}
              </span>
            </div>
          </div>
        )}

        <div className="flex items-center justify-between mt-auto pt-4">
          <div className="flex flex-col">
             <span className="text-[10px] text-stone-400 uppercase font-bold tracking-widest">Precio</span>
             <p className="text-3xl font-serif text-forest-900 font-bold italic">
               S/ {parseFloat(product.precio).toFixed(2)}
               <span className="text-xs font-sans text-stone-300 font-light ml-1 lowercase italic">
                 /{product.unidadMedida}
               </span>
             </p>
          </div>
          <div className="text-right">
             <span className={`text-[10px] font-bold uppercase tracking-widest ${isOutOfStock ? 'text-red-400' : 'text-sage-500'}`}>
                {isOutOfStock ? 'Sin stock' : `${product.stockTotal} disponibles`}
             </span>
          </div>
        </div>

        {!isStaff && (
          <button
            disabled={isOutOfStock}
            onClick={() => addToCart(product)}
            className={`w-full py-5 rounded-2xl font-bold uppercase tracking-widest text-xs transition-all duration-500 transform active:scale-95 flex items-center justify-center gap-3 ${
              isOutOfStock
                ? 'bg-stone-50 text-stone-300 border-2 border-stone-100 cursor-not-allowed'
                : 'bg-yolk-500 text-forest-900 hover:bg-forest-900 hover:text-white shadow-vibrant hover:shadow-forest-900/20'
            }`}
          >
            {isOutOfStock ? 'Agotado' : (
              <>
                <span>Añadir a la Canasta</span>
                <span className="text-lg">🛒</span>
              </>
            )}
          </button>
        )}

        {isStaff && (
          <div className="w-full py-4 text-center border-2 border-stone-100 rounded-2xl text-stone-400 text-[10px] font-bold uppercase tracking-[0.2em]">
            Vista de Gestión
          </div>
        )}
      </div>
    </div>
  );
}
