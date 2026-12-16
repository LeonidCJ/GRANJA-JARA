import type { ProductIconType } from '@/components/ui/FarmIcons';

export type CategoriaProducto = 'HUEVOS_FERTILES' | 'HUEVOS_CONSUMO' | 'AVES';

export type EstadoDisponibilidad = 'DISPONIBLE' | 'BAJO_PEDIDO' | 'AGOTADO';

export interface Producto {
  id: string;
  nombre: string;
  categoria: CategoriaProducto;
  categoriaEtiqueta: string;
  raza: string;
  resumen: string;
  datoClave: string;
  precioReferencial: number;
  unidadMedida: string;
  disponibilidad: EstadoDisponibilidad;
  destacado?: boolean;
  /** Ruta opcional en /public/images/... para reemplazar el ícono por una foto real */
  imagen?: string;
  icono: ProductIconType;
}

export const CATEGORIAS_FILTRO: Array<{ id: 'TODOS' | CategoriaProducto; label: string }> = [
  { id: 'TODOS', label: 'Todos' },
  { id: 'HUEVOS_FERTILES', label: 'Huevos fértiles' },
  { id: 'HUEVOS_CONSUMO', label: 'Huevos de consumo' },
  { id: 'AVES', label: 'Aves de raza' },
];

export const PRODUCTOS: Producto[] = [
  {
    id: 'huevo-fertil-brahma',
    nombre: 'Huevo fértil Brahma',
    categoria: 'HUEVOS_FERTILES',
    categoriaEtiqueta: 'Huevos fértiles',
    raza: 'Brahma',
    resumen: 'Seleccionados de nuestros reproductores y separados para incubación.',
    datoClave: 'Recolección reciente',
    precioReferencial: 5.0,
    unidadMedida: 'unidad',
    disponibilidad: 'DISPONIBLE',
    destacado: true,
    icono: 'huevo-fertil',
  },
  {
    id: 'huevo-consumo-brahma',
    nombre: 'Huevo de consumo',
    categoria: 'HUEVOS_CONSUMO',
    categoriaEtiqueta: 'Huevos de consumo',
    raza: 'Brahma',
    resumen: 'Huevos frescos de gallinas alimentadas con comida especial.',
    datoClave: 'Venta directa',
    precioReferencial: 0.8,
    unidadMedida: 'unidad',
    disponibilidad: 'DISPONIBLE',
    destacado: true,
    icono: 'huevo-consumo',
  },
  {
    id: 'pollitos-brahma-1-dia',
    nombre: 'Pollitos Brahma (1 día)',
    categoria: 'AVES',
    categoriaEtiqueta: 'Aves de raza',
    raza: 'Brahma',
    resumen: 'Nacidos en nuestra incubadora y listos para iniciar crianza.',
    datoClave: 'Edad: 1 día · Vacuna inicial',
    precioReferencial: 15.0,
    unidadMedida: 'unidad',
    disponibilidad: 'BAJO_PEDIDO',
    destacado: true,
    icono: 'pollito',
  },
  {
    id: 'gallina-brahma-joven',
    nombre: 'Gallina Brahma joven',
    categoria: 'AVES',
    categoriaEtiqueta: 'Aves de raza',
    raza: 'Brahma',
    resumen: 'Ejemplares jóvenes criados con alimento especial y carácter dócil.',
    datoClave: 'Edad: 16 semanas · Vacunadas',
    precioReferencial: 85.0,
    unidadMedida: 'unidad',
    disponibilidad: 'BAJO_PEDIDO',
    destacado: false,
    icono: 'gallina',
  },
];
