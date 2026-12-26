// Service Worker minimalista (network-first) para habilitar instalación PWA limpia
// sin almacenar respuestas sensibles de Supabase Auth ni pedidos privados.

self.addEventListener('install', () => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  // Nunca interceptar llamadas a Supabase ni orígenes externos
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith('/_next/webpack-hmr')) return;

  event.respondWith(
    fetch(req).catch(() => new Response('Sin conexión a internet.', { status: 503 }))
  );
});
