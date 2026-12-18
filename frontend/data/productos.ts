import type { ProductIconType } from '@/components/ui/FarmIcons';

export type CategoriaProducto = 'HUEVOS' | 'POLLOS' | 'SERVICIOS';

export type EstadoDisponibilidad = 'DISPONIBLE' | 'BAJO_PEDIDO' | 'AGOTADO';

export const LINEAS_BRAHMA = [
  'Armiñado negro',
  'Perdiz dorado',
  'Buff',
  'Moteado',
  'Salmón',
] as const;

export const OTRAS_RAZAS = [
  {
    nombre: 'Colombiano Gigante',
    resumen: 'Ave de gran porte y buena presencia en corral.',
  },
  {
    nombre: 'Orpington',
    resumen: 'Raza de plumaje abundante y temperamento dócil.',
  },
  {
    nombre: 'Plymouth Rock',
    resumen: 'Aves resistentes y de buen manejo familiar.',
  },
  {
    nombre: 'Cochinchino',
    resumen: 'Destaca por su plumaje frondoso y carácter tranquilo.',
  },
  {
    nombre: 'Silkie',
    resumen: 'Reconocida por su plumaje sedoso y tamaño compacto.',
  },
] as const;

export const TODAS_LAS_RAZAS_CONSULTA = [
  'Brahma',
  ...OTRAS_RAZAS.map((r) => r.nombre),
] as const;

export interface Producto {
  id: string;
  nombre: string;
  categoria: CategoriaProducto;
  categoriaEtiqueta: string;
  subtitulo: string;
  resumen: string;
  datoClave: string;
  /** Opcional: cuando no se define, se muestra "Consultar precio" */
  precioReferencial?: number;
  unidadMedida: string;
  disponibilidad: EstadoDisponibilidad;
  destacado?: boolean;
  /** Ruta opcional en /public/images/... para reemplazar el ícono por una foto real */
  imagen?: string;
  icono: ProductIconType;
}

export const CATEGORIAS_FILTRO: Array<{ id: 'TODOS' | CategoriaProducto; label: string }> = [
  { id: 'TODOS', label: 'Todos' },
  { id: 'HUEVOS', label: 'Huevos' },
  { id: 'POLLOS', label: 'Pollos' },
  { id: 'SERVICIOS', label: 'Servicios' },
];

export const PRODUCTOS: Producto[] = [
  {
    id: 'huevos-fertiles',
    nombre: 'Huevos fértiles',
    categoria: 'HUEVOS',
    categoriaEtiqueta: 'Huevos',
    subtitulo: 'Varias razas disponibles',
    resumen: 'Seleccionados de nuestros reproductores y separados para incubación.',
    datoClave: 'Consultar raza y disponibilidad',
    unidadMedida: 'unidad',
    disponibilidad: 'DISPONIBLE',
    destacado: true,
    icono: 'huevo-fertil',
  },
  {
    id: 'huevos-consumo',
    nombre: 'Huevos de consumo',
    categoria: 'HUEVOS',
    categoriaEtiqueta: 'Huevos',
    subtitulo: 'Venta directa',
    resumen: 'Huevos frescos de gallinas alimentadas con comida especial.',
    datoClave: 'Recolección frecuente',
    unidadMedida: 'unidad',
    disponibilidad: 'DISPONIBLE',
    destacado: false,
    icono: 'huevo-consumo',
  },
  {
    id: 'pollos-brahma',
    nombre: 'Pollos Brahma',
    categoria: 'POLLOS',
    categoriaEtiqueta: 'Pollos',
    subtitulo: '5 líneas de color',
    resumen: 'Armiñado negro, perdiz dorado, buff, moteado y salmón.',
    datoClave: 'Criados con alimento especial y vacunas',
    unidadMedida: 'unidad',
    disponibilidad: 'BAJO_PEDIDO',
    destacado: true,
    icono: 'pollito',
  },
  {
    id: 'pollos-otras-razas',
    nombre: 'Pollos de otras razas',
    categoria: 'POLLOS',
    categoriaEtiqueta: 'Pollos',
    subtitulo: '5 razas adicionales',
    resumen: 'Colombiano Gigante, Orpington, Plymouth Rock, Cochinchino y Silkie.',
    datoClave: 'Consultar edad y disponibilidad',
    unidadMedida: 'unidad',
    disponibilidad: 'BAJO_PEDIDO',
    destacado: false,
    icono: 'gallina',
  },
  {
    id: 'servicio-incubacion',
    nombre: 'Servicio de incubación',
    categoria: 'SERVICIOS',
    categoriaEtiqueta: 'Servicios',
    subtitulo: 'Incubadora propia',
    resumen: 'Realizamos el servicio de incubación en un ambiente separado dedicado.',
    datoClave: 'Coordinación previa por WhatsApp',
    unidadMedida: 'huevo',
    disponibilidad: 'DISPONIBLE',
    destacado: true,
    icono: 'incubadora',
  },
];
