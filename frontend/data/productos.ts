import type { ProductIconType } from '@/components/ui/FarmIcons';

export type CategoriaProducto = 'HUEVOS' | 'POLLOS' | 'SERVICIOS';

export type EstadoDisponibilidad = 'DISPONIBLE' | 'BAJO_PEDIDO' | 'AGOTADO';

export interface VariedadBrahma {
  id: string;
  nombre: string;
  plumaje: string;
  imagen: string;
  swatchBg: string;
  swatchBorder: string;
}

export const BRAHMA_VARIEDADES: VariedadBrahma[] = [
  {
    id: 'arminado-negro',
    nombre: 'Armiñado negro',
    plumaje: 'Plumaje blanco luminoso con cuello, puntas de ala y cola en contraste negro.',
    imagen: '/images/razas/brahma-arminado-negro.jpg',
    swatchBg: 'linear-gradient(135deg, #f8f8f6 55%, #1f2421 55%)',
    swatchBorder: '#cbd5e1',
  },
  {
    id: 'perdiz-dorado',
    nombre: 'Perdiz dorado',
    plumaje: 'Tonos dorados y pardos cálidos con marcado dibujo negro en cada pluma.',
    imagen: '/images/razas/brahma-perdiz-dorado.jpg',
    swatchBg: 'linear-gradient(135deg, #b87a2a 55%, #3b2a1a 55%)',
    swatchBorder: '#8f5e20',
  },
  {
    id: 'buff',
    nombre: 'Buff',
    plumaje: 'Color crema dorado uniforme con acentos oscuros en esclavina y cola.',
    imagen: '/images/razas/brahma-buff.jpg',
    swatchBg: 'linear-gradient(135deg, #e3b566 65%, #3a2e25 65%)',
    swatchBorder: '#c49343',
  },
  {
    id: 'moteado',
    nombre: 'Moteado',
    plumaje: 'Base negra brillante salpicada con puntas blancas bien definidas.',
    imagen: '/images/razas/brahma-moteado.jpg',
    swatchBg: 'radial-gradient(circle at 35% 35%, #ffffff 18%, #1e2022 20%)',
    swatchBorder: '#1e2022',
  },
  {
    id: 'salmon',
    nombre: 'Salmón',
    plumaje: 'Matices salmón suave y trigo cremoso con delicados reflejos en el cuello.',
    imagen: '/images/razas/brahma-salmon.jpg',
    swatchBg: 'linear-gradient(135deg, #e3a787 60%, #f4e3d7 60%)',
    swatchBorder: '#c98867',
  },
];

export const LINEAS_BRAHMA = BRAHMA_VARIEDADES.map((v) => v.nombre);

export interface RazaAdicional {
  id: string;
  nombre: string;
  resumen: string;
  porte: string;
  temperamento: string;
  imagen: string;
  /** Ajuste de encuadre para mostrar bien cabeza y cuerpo */
  objectPosition?: string;
}

export const OTRAS_RAZAS: RazaAdicional[] = [
  {
    id: 'colombiano-gigante',
    nombre: 'Colombiano Gigante',
    resumen: 'Ave de gran altura y presencia imponente, ideal para quienes buscan ejemplares de gran porte.',
    porte: 'Grande',
    temperamento: 'Tranquilo',
    imagen: '/images/razas/colombiano-gigante.jpg',
    objectPosition: 'object-top',
  },
  {
    id: 'orpington',
    nombre: 'Orpington',
    resumen: 'Cuerpo redondeado, plumaje denso y carácter muy dócil, fácil de manejar en corral.',
    porte: 'Grande',
    temperamento: 'Muy dócil',
    imagen: '/images/razas/orpington.jpg',
    objectPosition: 'object-center',
  },
  {
    id: 'plymouth-rock',
    nombre: 'Plymouth Rock',
    resumen: 'Raza resistente y equilibrada, apreciada por su buena adaptación y manejo familiar.',
    porte: 'Mediano-grande',
    temperamento: 'Dócil',
    imagen: '/images/razas/plymouth-rock.jpg',
    objectPosition: 'object-center',
  },
  {
    id: 'cochinchino',
    nombre: 'Cochinchino',
    resumen: 'Sobresale por su plumaje abundante hasta las patas y su temperamento calmado.',
    porte: 'Grande',
    temperamento: 'Calmado',
    imagen: '/images/razas/cochinchino.jpg',
    objectPosition: 'object-center',
  },
  {
    id: 'silkie',
    nombre: 'Silkie',
    resumen: 'Famosa por su plumaje suave y sedoso de aspecto ornamental y trato manso.',
    porte: 'Compacto',
    temperamento: 'Muy manso',
    imagen: '/images/razas/silkie.jpg',
    objectPosition: 'object-center',
  },
];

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
    imagen: '/images/razas/brahma-arminado-negro.jpg',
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
    imagen: '/images/razas/plymouth-rock.jpg',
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
