import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: '/',
    name: 'Granja Jara · Huevos y Aves Ornamentales',
    short_name: 'Granja Jara',
    description:
      'Granja avícola familiar en Jumbilla, Amazonas. Compra huevos fértiles y de consumo, pollos ornamentales, servicio de incubación y sigue tus pedidos.',
    start_url: '/',
    scope: '/',
    display: 'standalone',
    orientation: 'portrait-primary',
    background_color: '#F9F7F2',
    theme_color: '#264d32',
    lang: 'es-PE',
    categories: ['shopping', 'food'],
    icons: [
      {
        src: '/images/logo-granja-jara-icon-192.png',
        sizes: '192x192',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: '/images/logo-granja-jara-icon-192.png',
        sizes: '192x192',
        type: 'image/png',
        purpose: 'maskable',
      },
      {
        src: '/images/logo-granja-jara-icon-512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: '/images/logo-granja-jara-icon-512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'maskable',
      },
      {
        src: '/apple-icon.png',
        sizes: '180x180',
        type: 'image/png',
        purpose: 'any',
      },
    ],
    shortcuts: [
      {
        name: 'Ver catálogo',
        short_name: 'Catálogo',
        url: '/catalogo',
      },
      {
        name: 'Mis pedidos y cuenta',
        short_name: 'Mi cuenta',
        url: '/cuenta',
      },
      {
        name: 'Panel administrativo',
        short_name: 'Admin',
        url: '/admin',
      },
    ],
  };
}
