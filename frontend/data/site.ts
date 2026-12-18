export const SITE_CONFIG = {
  nombre: 'Granja Jara',
  eslogan: 'Crianza Familiar Avícola',
  descripcion:
    'Crianza avícola familiar en Jumbilla, Bongará, Amazonas. Venta de huevos y pollos de raza (Brahma, Colombiano Gigante, Orpington, Plymouth Rock, Cochinchino y Silkie) y servicio de incubación.',
  // Reemplazar con el número real de WhatsApp en formato internacional (sin + ni espacios)
  whatsappNumero: '51999999999',
  telefonoMostrar: '+51 999 999 999',
  email: 'contacto@granjajara.com',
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
  horario: 'Lunes a Sábado: 8:00 a.m. – 6:00 p.m.',
  redes: {
    facebook: 'https://facebook.com',
    instagram: 'https://instagram.com',
  },
} as const;

export const NAV_LINKS = [
  { label: 'Inicio', href: '/' },
  { label: 'Productos', href: '/catalogo' },
  { label: 'Nosotros', href: '/nosotros' },
  { label: 'Contacto', href: '/contacto' },
] as const;

export function getWhatsAppUrl(mensaje: string): string {
  return `https://wa.me/${SITE_CONFIG.whatsappNumero}?text=${encodeURIComponent(mensaje)}`;
}
