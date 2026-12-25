# Granja Jara

Sitio web, tienda con pedidos por Yape/transferencia y panel administrativo PWA/PC de **Granja Jara** (Jumbilla, Bongará, Amazonas, Perú): aves ornamentales, huevos fértiles y de consumo, y servicio de incubación.

Construido con **Next.js 16 (App Router)**, **React 19**, **Tailwind CSS 4** y **Supabase** (PostgreSQL + RLS + Auth + Storage privado).

## Documentación del proyecto

- **[AGENTS.md](./AGENTS.md):** Reglas reales del negocio, identidad visual, arquitectura, seguridad RLS y comandos de validación.
- **[docs/SPECS.md](./docs/SPECS.md):** Especificación viva de rutas, flujos del cliente, panel `/admin` y checklist previo a producción.

## Estructura de ramas

- **`main`**: Producción. Desplegado públicamente en Vercel (`https://granja-jara.vercel.app`).
- **`dev`**: Desarrollo y pruebas (Preview automático en Vercel). Contiene la tienda con carrito, checkout con comprobante Yape/transferencia, seguimiento `/pedido/[code]` y el panel PWA/PC `/admin` con Supabase.
- **`archive/sistema-completo`**: Respaldo íntegro del MVP full-stack anterior (NestJS + Prisma + PostgreSQL).

## Cómo ejecutar localmente

1. Copia `frontend/.env.example` a `frontend/.env.local` y completa tus credenciales públicas de Supabase:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://TU-PROYECTO.supabase.co
   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=TU-PUBLISHABLE-KEY
   ```
2. Inicia el servidor de desarrollo:
   ```bash
   cd frontend
   npm install
   npm run dev
   ```
3. Abre:
   - Tienda pública: `http://localhost:3000`
   - Panel del dueño (móvil PWA y PC): `http://localhost:3000/admin`

## Validación antes de subir cambios

```bash
cd frontend
npx tsc --noEmit
npm run lint
npm run build
```

## Flujo de despliegue en Vercel

- **Root Directory:** `frontend`
- **Variables de entorno en Vercel:** `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` y opcionalmente `NEXT_PUBLIC_SITE_URL`.

```bash
# 1. Trabajar siempre en dev
git checkout dev
git add -A
git commit -m "feat: descripcion del cambio"
git push origin dev        # genera Preview en Vercel

# 2. Cuando esté probado y aprobado, pasar a producción
git checkout main
git merge dev
git push origin main       # actualiza producción
```
