import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Granja Jara · Panel de Gestión',
    short_name: 'Granja Jara',
    description:
      'Panel privado de Granja Jara para gestionar pedidos, pagos Yape, mensajes de clientes, catálogo y finanzas.',
    start_url: '/admin',
    scope: '/',
    display: 'standalone',
    orientation: 'portrait-primary',
    background_color: '#264d32',
    theme_color: '#264d32',
    lang: 'es-PE',
    icons: [
      {
        src: '/images/logo-granja-jara-icon-192.png',
        sizes: '192x192',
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
      },
    ],
  };
}
