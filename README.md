# Granja Jara

Sitio web informativo y catálogo de **Granja Jara** (Jumbilla, Bongará, Amazonas, Perú): aves ornamentales, huevos fértiles y de consumo, y servicio de incubación con consultas directas por WhatsApp.

Construido con **Next.js 16 (App Router)**, **React 19** y **Tailwind CSS 4**.

## Estructura de ramas

- **`main`**: Producción. Se despliega automáticamente en la URL pública de Vercel.
- **`dev`**: Pruebas (Preview). Cada push genera una URL temporal en Vercel para revisar cambios antes de integrarlos a `main` (Vercel bloquea automáticamente su indexación en Google).
- **`archive/sistema-completo`**: Respaldo íntegro del MVP full-stack anterior (NestJS + Prisma + PostgreSQL + panel administrativo + módulo de campo + carrito/checkout).

Para revisar el respaldo completo en cualquier momento:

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

## Despliegue en Vercel

1. Crea un repositorio en GitHub (puede ser privado) y sube las ramas:
   ```bash
   git remote add origin https://github.com/TU_USUARIO/granja-jara.git
   git push -u origin main dev archive/sistema-completo
   ```
2. Entra a [vercel.com](https://vercel.com) → **Add New… → Project** e importa el repositorio.
3. En **Root Directory**, selecciona **`frontend`**.
4. Vercel detectará Next.js automáticamente (no necesitas cambiar los comandos de build).
5. *(Opcional)* En **Environment Variables**, agrega `NEXT_PUBLIC_SITE_URL` cuando conectes un dominio propio (ver `frontend/.env.example`).
6. Haz clic en **Deploy**.

### Flujo de trabajo para futuros cambios

```bash
git checkout dev
# realiza tus cambios, prueba y haz commit
git push origin dev        # Vercel crea una URL de vista previa

# cuando esté aprobado:
git checkout main
git merge dev
git push origin main       # actualiza producción
```

## Cómo actualizar contenido y datos de contacto

- **WhatsApp, horario, correo, ubicación y redes sociales:** editar `frontend/data/site.ts`.
- **Catálogo (razas, líneas de Brahma, precios referenciales, disponibilidad):** editar `frontend/data/productos.ts`.
- **Imágenes:** guardar en `frontend/public/images/` (`razas/`, `productos/`, `hero/`, `editorial/`). Para el servicio de incubación o razas, basta con reemplazar el archivo manteniendo el mismo nombre o actualizar su ruta en `productos.ts`.
