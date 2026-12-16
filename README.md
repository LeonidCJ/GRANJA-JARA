# Granja Jara

Sitio web informativo y catálogo de productos avícolas de **Granja Jara** (huevos fértiles, huevos de consumo y aves de raza Brahma), construido con Next.js y Tailwind CSS, con consultas y pedidos directos por WhatsApp.

## Estructura de ramas

- **`main`**: Versión web informativa + catálogo estático (sin servidor de base de datos ni backend). Lista para desplegar directamente en Vercel, Netlify o Cloudflare Pages.
- **`archive/sistema-completo`**: Respaldo íntegro del MVP full-stack anterior (NestJS + Prisma + PostgreSQL + panel administrativo + módulo de campo para operarios + carrito/checkout).

Para consultar la versión completa en cualquier momento:

```bash
git checkout archive/sistema-completo
```

## Cómo ejecutar localmente

```bash
cd frontend
npm install
npm run dev
```

Abre [http://localhost:3000](http://localhost:3000) en tu navegador.

## Cómo actualizar productos y datos de contacto

- **Teléfono / WhatsApp / Horarios / Redes**: editar `frontend/data/site.ts`.
- **Catálogo de productos (precios, disponibilidad, fotos)**: editar `frontend/data/productos.ts`.
  - Para mostrar fotos reales en lugar de emojis, guarda las imágenes en `frontend/public/images/` y asigna la ruta en el campo `imagen` de cada producto (por ejemplo: `imagen: '/images/huevo-brahma.jpg'`).
