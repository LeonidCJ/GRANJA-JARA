# AGENTS.md — Guía del proyecto Granja Jara

Este archivo resume las reglas reales del negocio, arquitectura técnica y convenciones de **Granja Jara** para que cualquier agente de IA o desarrollador mantenga consistencia desde el primer mensaje.

---

## 1. Reglas del negocio (100 % honestidad, cero publicidad engañosa)

- **Negocio:** Granja avícola familiar en **Jumbilla, Bongará, Amazonas, Perú**.
- **Infraestructura real:** Espacio dedicado para las gallinas + ambiente separado para incubadora (**Brinsea Ova-Easy**). Alimentación con comida especial y aplicación de vacunas correspondientes. *No afirmar crianza libre en campo abierto ni certificaciones que no existan.*
- **Terminología obligatoria:** Usar siempre **"aves ornamentales"** / **"pollos ornamentales"** (no "aves de raza").
- **Productos y razas reales (9 ítems en catálogo):**
  - **Huevos:** Huevos fértiles, Huevos de consumo.
  - **Servicio:** Servicio de incubación.
  - **Pollos ornamentales:** Brahma (5 líneas: Armiñado negro, Perdiz dorado, Buff, Moteado, Salmón), Colombiano Gigante, Orpington, Plymouth Rock, Cochinchino, Silkie.
- **Modalidades de entrega reales:**
  - `ESTABLECIMIENTO`: Retiro directo en Jumbilla, Amazonas.
  - `ETSA`: Envíos dentro de Amazonas.
  - `FRAMEL`: Envíos a Lima.
- **Contacto oficial:**
  - WhatsApp / Yape base: `+51 928 311 309`
  - Horario: `Domingo a Viernes: 8:00 a.m. – 8:00 p.m.`
  - Correo: `Janinejara15@gmail.com`
  - Redes activas: Facebook y TikTok (**no hay Instagram**).

---

## 2. Identidad visual y UX

- **Paleta oficial:**
  - Verde bosque (`forest-900`): `#264d32`
  - Amarillo yema (`yolk-500`): `#FFB200`
  - Crema cálido (`cream-100`): `#F9F7F2` / arena (`cream-200`): `#F2ECE0`
- **Tipografías:** `Lora` (títulos / serif) + `Plus Jakarta Sans` (interfaz / sans).
- **Logo oficial:** `/images/logo-granja-jara.png` mediante `<BrandLogo />` (`frontend/components/ui/BrandLogo.tsx`). Favicons e íconos PWA generados desde la misma marca.
- **Reglas UI:**
  - Usar íconos vectoriales (`lucide-react`) y **no usar emojis** en la interfaz.
  - Diseño **mobile-first** y completamente funcional en **PC / escritorio**.
  - No repetir imágenes en páginas públicas.
  - El panel `/admin` debe permanecer visualmente aislado (sin `Navbar`, `Footer`, `WhatsAppFloat` ni `SplashScreen` públicos).

---

## 3. Flujo de ramas Git y despliegues

- **`main` (Producción):** Despliegue público en Vercel (`https://granja-jara.vercel.app`). **NUNCA empujar directo a `main` sin aprobación explícita del dueño.**
- **`dev` (Desarrollo / Preview):** Rama activa de trabajo. Cada push genera una preview automática en Vercel.
- **`archive/sistema-completo`:** Respaldo intacto del MVP NestJS + Prisma anterior. No modificar.
- **Root Directory en Vercel:** `frontend`.

---

## 4. Arquitectura técnica (rama `dev`)

- **Frontend:** Next.js 16 (App Router, Turbopack), React 19, TypeScript, Tailwind CSS 4.
- **Backend / Datos:** Supabase (PostgreSQL + Auth + Storage privado `vouchers`) consumido a través de cliente tipado sin dependencias externas en `frontend/lib/supabase.ts` (`fetch` nativo).
- **Variables de entorno** (en `frontend/.env.local`, gitignored, y configuradas en Vercel):
  - `NEXT_PUBLIC_SUPABASE_URL`
  - `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
  - `NEXT_PUBLIC_SITE_URL` *(opcional para dominio propio)*
  - **Regla de seguridad:** Nunca exponer `service_role` key en el frontend ni subir `.env.local` al repositorio.

### Seguridad RLS en Supabase (obligatorio preservar)
- **RLS habilitado en las 7 tablas:** `admin_users`, `business_settings`, `products`, `orders`, `order_items`, `order_messages`, `ledger_entries`.
- **Bucket `vouchers`:** `public = false` (máx. 5 MB, imágenes).
- **Acceso de clientes sin cuenta:** Cada pedido genera un `tracking_token` (UUIDv4) enviado en el header `x-order-token`. Las políticas RLS garantizan que un cliente solo vea/edite su propio pedido, nunca los de terceros y nunca pueda autoaprobar su pago.
- **Acceso de administradores (`/admin`):** Verificado mediante JWT de Supabase Auth contra la tabla `public.admin_users` (`public.is_admin()`).

---

## 5. Convenciones de código y validación

- React 19 + `eslint-config-next` 16.3.0: **no usar `setState` síncrono dentro de `useEffect`** (`react-hooks/set-state-in-effect`). Preferir estado derivado, mapas de borradores por ID, `key` al cambiar contexto o actualizaciones en manejadores de eventos.
- **Checklist obligatorio antes de hacer commit en `dev`:**
  ```powershell
  Push-Location frontend
  npx tsc --noEmit
  npm run lint
  npm run build
  Pop-Location
  ```
- Antes de desarrollar un módulo nuevo mediano/grande, actualizar o redactar primero la especificación en `docs/SPECS.md`.
