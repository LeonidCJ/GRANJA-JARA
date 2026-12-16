import type { ProductIconType } from '@/components/ui/FarmIcons';

export type CategoriaProducto = 'HUEVOS_FERTILES' | 'HUEVOS_CONSUMO' | 'AVES';

export type EstadoDisponibilidad = 'DISPONIBLE' | 'BAJO_PEDIDO' | 'AGOTADO';

export interface Producto {
  id: string;
  nombre: string;
  categoria: CategoriaProducto;
  categoriaEtiqueta: string;
  raza: string;
  descripcion: string;
  precioReferencial: number;
  unidadMedida: string;
  edad?: string;
  detallesTecnicos: string;
  disponibilidad: EstadoDisponibilidad;
  destacado?: boolean;
  /** Ruta opcional en /public/images/... para reemplazar el ícono por una foto real */
  imagen?: string;
  icono: ProductIconType;
}

export const CATEGORIAS_FILTRO: Array<{ id: 'TODOS' | CategoriaProducto; label: string }> = [
  { id: 'TODOS', label: 'Todos' },
  { id: 'HUEVOS_FERTILES', label: 'Huevos Fértiles' },
  { id: 'HUEVOS_CONSUMO', label: 'Huevos de Consumo' },
  { id: 'AVES', label: 'Aves de Raza' },
];

export const PRODUCTOS: Producto[] = [
  {
    id: 'huevo-fertil-brahma',
    nombre: 'Huevo Fértil Brahma',
    categoria: 'HUEVOS_FERTILES',
    categoriaEtiqueta: 'Huevos Fértiles',
    raza: 'Brahma',
    descripcion:
      'Huevos seleccionados de nuestros reproductores Brahma, recolectados y separados para procesos de incubación.',
    precioReferencial: 5.0,
    unidadMedida: 'unidad',
    detallesTecnicos: 'Recolección reciente. Consulte disponibilidad semanal y recomendaciones de manejo.',
    disponibilidad: 'DISPONIBLE',
    destacado: true,
    icono: 'huevo-fertil',
  },
  {
    id: 'huevo-consumo-brahma',
    nombre: 'Huevo de Consumo Brahma',
    categoria: 'HUEVOS_CONSUMO',
    categoriaEtiqueta: 'Huevos de Consumo',
    raza: 'Brahma',
    descripcion:
      'Huevos frescos de nuestra granja familiar, provenientes de gallinas alimentadas con comida especial.',
    precioReferencial: 0.8,
    unidadMedida: 'unidad',
    detallesTecnicos: 'Recolección frecuente para venta directa. Consulte disponibilidad por cantidad.',
    disponibilidad: 'DISPONIBLE',
    destacado: true,
    icono: 'huevo-consumo',
  },
  {
    id: 'pollitos-brahma-1-dia',
    nombre: 'Pollitos Brahma (1 día)',
    categoria: 'AVES',
    categoriaEtiqueta: 'Aves de Raza',
    raza: 'Brahma',
    descripcion:
      'Pollitos nacidos en nuestra área de incubación propia, ideales para iniciar su crianza de raza Brahma.',
    precioReferencial: 15.0,
    unidadMedida: 'unidad',
    edad: '1 día',
    detallesTecnicos: 'Cuentan con vacunación inicial. Requieren fuente de calor durante sus primeros días.',
    disponibilidad: 'BAJO_PEDIDO',
    destacado: true,
    icono: 'pollito',
  },
  {
    id: 'gallina-brahma-joven',
    nombre: 'Gallina Brahma Joven',
    categoria: 'AVES',
    categoriaEtiqueta: 'Aves de Raza',
    raza: 'Brahma',
    descripcion:
      'Ejemplares jóvenes criados con alimento especial en nuestra granja, de temperamento dócil y buen porte.',
    precioReferencial: 85.0,
    unidadMedida: 'unidad',
    edad: '16 semanas',
    detallesTecnicos: 'Cuentan con sus vacunas aplicadas. Consultar disponibilidad y entrega.',
    disponibilidad: 'BAJO_PEDIDO',
    destacado: false,
    icono: 'gallina',
  },
];
