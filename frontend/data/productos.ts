import type { ProductIconType } from '@/components/ui/FarmIcons';

export type CategoriaProducto = 'POLLOS' | 'HUEVOS' | 'SERVICIOS';

export type EstadoDisponibilidad = 'DISPONIBLE' | 'BAJO_PEDIDO' | 'AGOTADO';

export interface VariedadBrahma {
  id: string;
  nombre: string;
  plumaje: string;
  imagen: string;
  objectPosition: string;
  fotoReal?: boolean;
  swatchBg: string;
  swatchBorder: string;
}

export const BRAHMA_VARIEDADES: VariedadBrahma[] = [
  {
    id: 'arminado-negro',
    nombre: 'Armiñado negro',
    plumaje: 'Plumaje blanco luminoso con cuello, puntas de ala y cola en contraste negro.',
    imagen: '/images/razas/brahma-arminado-negro.jpg',
    objectPosition: 'object-center',
    fotoReal: true,
    swatchBg: 'linear-gradient(135deg, #f8f8f6 55%, #1f2421 55%)',
    swatchBorder: '#cbd5e1',
  },
  {
    id: 'perdiz-dorado',
    nombre: 'Perdiz dorado',
    plumaje: 'Tonos dorados y pardos cálidos con marcado dibujo negro en cada pluma.',
    imagen: '/images/razas/brahma-perdiz-dorado.jpg',
    objectPosition: 'object-[center_20%]',
    swatchBg: 'linear-gradient(135deg, #b87a2a 55%, #3b2a1a 55%)',
    swatchBorder: '#8f5e20',
  },
  {
    id: 'buff',
    nombre: 'Buff',
    plumaje: 'Color crema dorado uniforme con acentos oscuros en esclavina y cola.',
    imagen: '/images/razas/brahma-buff.jpg',
    objectPosition: 'object-center',
    fotoReal: true,
    swatchBg: 'linear-gradient(135deg, #e3b566 65%, #3a2e25 65%)',
    swatchBorder: '#c49343',
  },
  {
    id: 'moteado',
    nombre: 'Moteado',
    plumaje: 'Base negra brillante salpicada con puntas blancas bien definidas.',
    imagen: '/images/razas/brahma-moteado.jpg',
    objectPosition: 'object-[center_22%]',
    fotoReal: true,
    swatchBg: 'radial-gradient(circle at 35% 35%, #ffffff 18%, #1e2022 20%)',
    swatchBorder: '#1e2022',
  },
  {
    id: 'salmon',
    nombre: 'Salmón',
    plumaje: 'Matices salmón suave y trigo cremoso con delicados reflejos en el cuello.',
    imagen: '/images/razas/brahma-salmon.jpg',
    objectPosition: 'object-[center_20%]',
    swatchBg: 'linear-gradient(135deg, #e3a787 60%, #f4e3d7 60%)',
    swatchBorder: '#c98867',
  },
];

export const LINEAS_BRAHMA = BRAHMA_VARIEDADES.map((v) => v.nombre);

export const TODAS_LAS_RAZAS_CONSULTA = [
  'Brahma',
  'Colombiano Gigante',
  'Orpington',
  'Plymouth Rock',
  'Cochinchino',
  'Silkie',
] as const;

export interface Producto {
  id: string;
  nombre: string;
  categoria: CategoriaProducto;
  categoriaEtiqueta: string;
  subtitulo: string;
  resumen: string;
  datoClave: string;
  /** Opcional: cuando no se define, se muestra "Consultar según raza o cantidad" */
  precioReferencial?: number;
  unidadMedida: string;
  disponibilidad: EstadoDisponibilidad;
  destacado?: boolean;
  /** Si es true, solo se usa en destacados porque /catalogo ya muestra SelectorBrahma */
  soloDestacado?: boolean;
  /** Ruta opcional en /public/images/... */
  imagen?: string;
  /** Ajuste de encuadre para evitar recortes en cabeza o cresta */
  objectPosition?: string;
  icono: ProductIconType;
}

export const CATEGORIAS_FILTRO: Array<{ id: 'TODOS' | CategoriaProducto; label: string }> = [
  { id: 'TODOS', label: 'Todos' },
  { id: 'POLLOS', label: 'Pollos' },
  { id: 'HUEVOS', label: 'Huevos' },
  { id: 'SERVICIOS', label: 'Servicios' },
];

export const PRODUCTOS: Producto[] = [
  {
    id: 'huevos-fertiles',
    nombre: 'Huevos fértiles',
    categoria: 'HUEVOS',
    categoriaEtiqueta: 'Huevos',
    subtitulo: 'Selección de reproductores',
    resumen: 'Recogidos a diario de nuestros lotes reproductores y separados para incubación.',
    datoClave: 'Lotes frescos · Envío embalado',
    unidadMedida: 'unidad',
    disponibilidad: 'DISPONIBLE',
    destacado: true,
    imagen: '/images/productos/huevos-fertiles.jpg',
    objectPosition: 'object-center',
    icono: 'huevo-fertil',
  },
  {
    id: 'pollos-brahma',
    nombre: 'Pollos Brahma',
    categoria: 'POLLOS',
    categoriaEtiqueta: 'Pollos',
    subtitulo: '5 líneas de color',
    resumen: 'Armiñado negro, perdiz dorado, buff, moteado y salmón.',
    datoClave: 'Porte grande · Carácter dócil',
    unidadMedida: 'unidad',
    disponibilidad: 'BAJO_PEDIDO',
    destacado: true,
    soloDestacado: true,
    imagen: '/images/razas/brahma-arminado-negro.jpg',
    objectPosition: 'object-center',
    icono: 'pollito',
  },
  {
    id: 'servicio-incubacion',
    nombre: 'Servicio de incubación',
    categoria: 'SERVICIOS',
    categoriaEtiqueta: 'Servicios',
    subtitulo: 'Equipo Brinsea Ova-Easy',
    resumen: 'Control de temperatura y humedad en un ambiente exclusivo separado del galpón.',
    datoClave: 'Reserva previa de bandeja',
    unidadMedida: 'huevo',
    disponibilidad: 'DISPONIBLE',
    destacado: true,
    imagen: '/images/productos/servicio-incubacion.jpg',
    objectPosition: 'object-center',
    icono: 'incubadora',
  },
  {
    id: 'pollos-colombiano-gigante',
    nombre: 'Colombiano Gigante',
    categoria: 'POLLOS',
    categoriaEtiqueta: 'Pollos',
    subtitulo: 'Raza de gran porte',
    resumen: 'Ejemplar de gran estatura y presencia firme, buscado por su tamaño sobresaliente.',
    datoClave: 'Porte grande · Tranquilo',
    unidadMedida: 'unidad',
    disponibilidad: 'BAJO_PEDIDO',
    imagen: '/images/razas/colombiano-gigante.jpg',
    objectPosition: 'object-[center_10%]',
    icono: 'gallina',
  },
  {
    id: 'pollos-orpington',
    nombre: 'Orpington',
    categoria: 'POLLOS',
    categoriaEtiqueta: 'Pollos',
    subtitulo: 'Plumaje denso',
    resumen: 'Silueta redondeada, pluma mullida y trato sereno en espacios familiares.',
    datoClave: 'Porte grande · Muy dócil',
    unidadMedida: 'unidad',
    disponibilidad: 'BAJO_PEDIDO',
    imagen: '/images/razas/orpington.jpg',
    objectPosition: 'object-[center_35%]',
    icono: 'gallina',
  },
  {
    id: 'pollos-plymouth-rock',
    nombre: 'Plymouth Rock',
    categoria: 'POLLOS',
    categoriaEtiqueta: 'Pollos',
    subtitulo: 'Raza resistente',
    resumen: 'Plumaje barrado característico, resistente y de fácil adaptación al corral.',
    datoClave: 'Porte mediano-grande · Dócil',
    unidadMedida: 'unidad',
    disponibilidad: 'BAJO_PEDIDO',
    imagen: '/images/razas/plymouth-rock.jpg',
    objectPosition: 'object-[center_22%]',
    icono: 'gallina',
  },
  {
    id: 'pollos-cochinchino',
    nombre: 'Cochinchino',
    categoria: 'POLLOS',
    categoriaEtiqueta: 'Pollos',
    subtitulo: 'Patas emplumadas',
    resumen: 'Sobresale por su volumen mullido hasta las patas y temperamento calmado.',
    datoClave: 'Porte grande · Calmado',
    unidadMedida: 'unidad',
    disponibilidad: 'BAJO_PEDIDO',
    imagen: '/images/razas/cochinchino.jpg',
    objectPosition: 'object-[center_20%]',
    icono: 'gallina',
  },
  {
    id: 'pollos-silkie',
    nombre: 'Silkie',
    categoria: 'POLLOS',
    categoriaEtiqueta: 'Pollos',
    subtitulo: 'Plumaje sedoso',
    resumen: 'Reconocida por su pluma suave tipo seda, cresta oscura y carácter muy manso.',
    datoClave: 'Porte compacto · Muy manso',
    unidadMedida: 'unidad',
    disponibilidad: 'BAJO_PEDIDO',
    imagen: '/images/razas/silkie.jpg',
    objectPosition: 'object-[center_25%]',
    icono: 'pollito',
  },
  {
    id: 'huevos-consumo',
    nombre: 'Huevos de consumo',
    categoria: 'HUEVOS',
    categoriaEtiqueta: 'Huevos',
    subtitulo: 'Venta directa',
    resumen: 'Huevos frescos de nuestras gallinas alimentadas con comida especial.',
    datoClave: 'Recolección frecuente',
    unidadMedida: 'unidad',
    disponibilidad: 'DISPONIBLE',
    imagen: '/images/productos/huevos-consumo.jpg',
    objectPosition: 'object-center',
    icono: 'huevo-consumo',
  },
];
