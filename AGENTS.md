# AGENTS.md — Guía Operativa de Granja Jara

**Granja Jara** es una tienda web + PWA administrativa para una granja avícola familiar en **Jumbilla, Bongará, Amazonas, Perú**, construida con **Next.js 16 (App Router) + Tailwind CSS 4** en `frontend/` y **Supabase (PostgreSQL + Auth + Storage privado)** con migraciones versionadas en `supabase/migrations/`.

## Contexto Detallado (`.ai-eng/`)

- Arquitectura, mapa de módulos y esquema real de las **13 tablas Supabase**: `.ai-eng/context/architecture.md`
- Stack, versiones verificadas y variables de entorno (solo nombres): `.ai-eng/context/stack.md`
- Convenciones de código, React 19, RLS y reglas de marca: `.ai-eng/context/conventions.md`
- Configuración del harness de verificación: `.ai-eng/harness.config.json`
- Especificación funcional histórica y specs SDD: `docs/SPECS.md` y `.ai-eng/specs/`

---

## Comandos Verificados (desde raíz del repo)

| Acción | Comando |
| --- | --- |
| Diagnóstico del harness | `ai-eng doctor` |
| Verificación completa (`typecheck` + `lint` + `build`) | `ai-eng verify --record` |
| Typecheck (`frontend/`) | `npm --prefix frontend run typecheck` |
| Lint (`frontend/`) | `npm --prefix frontend run lint` |
| Build producción (`frontend/`) | `npm --prefix frontend run build` |
| Servidor local (`http://localhost:3000`) | `npm --prefix frontend run dev` |

---

## Mapa Real del Repositorio

- `frontend/app/`: rutas públicas (`/`, `/catalogo`, `/aves`, `/nosotros`, `/contacto`), cliente (`/cuenta`, `/checkout`, `/pedido/[code]`) y panel aislado (`/admin`), más `manifest.ts`, `robots.ts`, `sitemap.ts`.
- `frontend/components/`: `admin/`, `cuenta/`, `tienda/`, `layout/` (`SiteShell`, `ChatFloatWidget`, `Navbar`, `Footer`), `interactivo/`, `contacto/`, `ui/`.
- `frontend/lib/`: `supabase.ts` (`fetch` nativo), `types.ts`, `cart-context.tsx`, `customer-auth-context.tsx`, `pwa-install-context.tsx`, `form-validation.ts`, `geo-delivery.ts`.
- `frontend/data/`: `site.ts` y `productos.ts` (9 productos reales).
- `supabase/migrations/`: 14 migraciones SQL versionadas sincronizadas con el proyecto remoto `hyrpcesnhclpnhjjipus`.

---

## Reglas del Negocio e Identidad (No Negociables)

- **100 % honestidad:** Espacio dedicado para gallinas + ambiente separado con incubadora **Brinsea Ova-Easy**, comida especial y vacunas correspondientes. *Nunca afirmar crianza libre en campo abierto ni certificaciones inexistentes.*
- **Terminología obligatoria:** Usar siempre **"aves ornamentales"** / **"pollos ornamentales"** (no *"aves de raza"*).
- **Catálogo real (9 ítems):** Huevos fértiles, Huevos de consumo, Servicio de incubación, Brahma (5 líneas: Armiñado negro, Perdiz dorado, Buff, Moteado, Salmón), Colombiano Gigante, Orpington, Plymouth Rock, Cochinchino, Silkie.
- **Entregas reales:** `ESTABLECIMIENTO` (Jumbilla), `ETSA` (Amazonas), `FRAMEL` (Lima).
- **Contacto oficial:** WhatsApp/Yape `+51 928 311 309` · `Domingo a Viernes: 8:00 a.m. – 8:00 p.m.` · `Janinejara15@gmail.com` · Facebook y TikTok (**no hay Instagram**).
- **Identidad visual:** `forest-900` (`#264d32`), `yolk-500` (`#FFB200`), `cream-100` (`#F9F7F2`), `cream-200` (`#F2ECE0`); tipografías `Lora` + `Plus Jakarta Sans`; `<BrandLogo />` (`/images/logo-granja-jara.png`); íconos solo con `lucide-react` (**sin emojis**); mobile-first + PC; sin fotos repetidas en páginas públicas.
- **Aislamiento de `/admin`:** Sin `Navbar`, `Footer`, `WhatsAppFloat`, `ChatFloatWidget`, `CartDrawer` ni `SplashScreen` públicos.

---

## Invariantes Técnicos, Seguridad y Git

- **Ramas Git:** Trabajar en `dev` (preview Vercel). **NUNCA empujar a `main` (`https://granja-jara.vercel.app`) sin aprobación explícita del dueño.** No tocar `archive/sistema-completo`. Root Directory en Vercel: `frontend`.
- **Secretos:** Variables en `frontend/.env.local` (gitignored) y Vercel (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `NEXT_PUBLIC_SITE_URL`). Jamás exponer `service_role` en el frontend ni subir `.env*`.
- **Seguridad Supabase (13 tablas con RLS):** `admin_users`, `audit_logs`, `business_settings`, `customer_notifications`, `customer_profiles`, `ledger_entries`, `order_items`, `order_messages`, `orders`, `products`, `site_feedback`, `support_messages`, `trusted_mfa_devices`. Bucket `vouchers` privado (`public = false`, máx. 5 MB). Checkout autenticado obligatorio; `/admin` protegido por `public.is_admin()`.
- **React 19 / ESLint:** No usar `setState` síncrono dentro de `useEffect` (`react-hooks/set-state-in-effect`).
- **Validación previa a commit:** Ejecutar `ai-eng verify --record` antes de hacer commit en `dev`.
