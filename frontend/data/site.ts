export const SITE_CONFIG = {
  nombre: 'Granja Jara',
  eslogan: 'Crianza Familiar Avícola',
  descripcion:
    'Crianza avícola familiar en un entorno tranquilo con poca contaminación. Huevos fértiles, huevos de consumo y aves de raza Brahma con alimento especial y vacunación.',
  // Reemplazar con el número real de WhatsApp en formato internacional (sin + ni espacios)
  whatsappNumero: '51999999999',
  telefonoMostrar: '+51 999 999 999',
  email: 'contacto@granjajara.com',
  ubicacion: 'Pueblo tranquilo · Envíos locales y coordinaciones a nivel nacional',
  horario: 'Lunes a Sábado: 8:00 a.m. – 6:00 p.m.',
  redes: {
    facebook: 'https://facebook.com',
    instagram: 'https://instagram.com',
  },
} as const;

export function getWhatsAppUrl(mensaje: string): string {
  return `https://wa.me/${SITE_CONFIG.whatsappNumero}?text=${encodeURIComponent(mensaje)}`;
}
