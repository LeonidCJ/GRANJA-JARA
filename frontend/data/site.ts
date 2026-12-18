export const SITE_CONFIG = {
  nombre: 'Granja Jara',
  eslogan: 'Crianza Familiar Avícola',
  descripcion:
    'Crianza avícola familiar en Jumbilla, Bongará, Amazonas. Venta de huevos y pollos ornamentales (Brahma, Colombiano Gigante, Orpington, Plymouth Rock, Cochinchino y Silkie) y servicio de incubación.',
  whatsappNumero: '51928311309',
  telefonoMostrar: '+51 928 311 309',
  email: 'Janinejara15@gmail.com',
  ubicacion: 'Jumbilla, Bongará, Amazonas, Perú',
  mapsUrl:
    'https://www.google.com/maps/search/?api=1&query=Jumbilla%2C+Bongara%2C+Amazonas%2C+Peru',
  enviosResumen: 'Amazonas (establecimiento y ETSA) · Lima (empresa Framel)',
  envios: [
    {
      id: 'establecimiento',
      zona: 'Amazonas',
      modalidad: 'Retiro en el establecimiento',
      detalle: 'Entrega directa en nuestro establecimiento previa coordinación.',
    },
    {
      id: 'etsa',
      zona: 'Amazonas',
      modalidad: 'Envíos por ETSA',
      detalle: 'Coordinamos envíos dentro de Amazonas a través de ETSA.',
    },
    {
      id: 'framel',
      zona: 'Lima',
      modalidad: 'Envíos por empresa Framel',
      detalle: 'Realizamos envíos hacia Lima mediante la empresa Framel.',
    },
  ],
  horario: 'Domingo a Viernes: 8:00 a.m. – 8:00 p.m.',
  redes: {
    facebook: 'https://www.facebook.com/profile.php?id=61560428322138',
    tiktok: 'https://www.tiktok.com/@granja_jara_jumbilla',
  },
} as const;

export const NAV_LINKS = [
  { label: 'Inicio', href: '/' },
  { label: 'Productos', href: '/catalogo' },
  { label: 'Nosotros', href: '/nosotros' },
  { label: 'Contacto', href: '/contacto' },
] as const;

export function getSiteUrl(): string {
  const configured =
    process.env.NEXT_PUBLIC_SITE_URL ||
    process.env.VERCEL_PROJECT_PRODUCTION_URL ||
    process.env.VERCEL_URL;
  if (!configured) return 'https://granjajara.com';
  const normalized = configured.startsWith('http') ? configured : `https://${configured}`;
  return normalized.replace(/\/+$/, '');
}

export function getWhatsAppUrl(mensaje: string): string {
  return `https://wa.me/${SITE_CONFIG.whatsappNumero}?text=${encodeURIComponent(mensaje)}`;
}
