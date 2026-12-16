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
      'Huevos seleccionados de reproductores Brahma de línea gigante, recolectados diariamente para máxima fertilidad en incubación.',
    precioReferencial: 5.0,
    unidadMedida: 'unidad',
    detallesTecnicos: 'Tasa de eclosión estimada 85%. Recolección fresca menor a 3 días.',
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
      'Huevos de gallinas criadas en libre pastoreo con alimentación orgánica. Yema intensa y sabor natural de campo.',
    precioReferencial: 0.8,
    unidadMedida: 'unidad',
    detallesTecnicos: 'Recolección diaria. Libre de hormonas y químicos.',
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
      'Pollitos nacidos en nuestra granja bajo estricto control sanitario, ideales para iniciar o ampliar su crianza de raza pura.',
    precioReferencial: 15.0,
    unidadMedida: 'unidad',
    edad: '1 día',
    detallesTecnicos: 'Vacuna Marek aplicada. Requieren fuente de calor inicial.',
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
      'Ejemplares jóvenes de excelente porte y temperamento dócil, listas para adaptarse a su corral y próximas a iniciar postura.',
    precioReferencial: 85.0,
    unidadMedida: 'unidad',
    edad: '16 semanas',
    detallesTecnicos: 'Esquema de vacunación completo (Marek, Newcastle, Gumboro).',
    disponibilidad: 'BAJO_PEDIDO',
    destacado: false,
    icono: 'gallina',
  },
];
