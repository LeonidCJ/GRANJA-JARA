# Architecture — Granja Jara

> Keep this concise and accurate. Update via `context-hygiene` whenever module
> boundaries, external integrations, or data flows change.

## High-Level System Overview

- **Frontend:** Next.js 16.5.3 (App Router, Turbopack), React 19.2.8, TypeScript 5.9.3 (strict), Tailwind CSS 4.3.3, PWA (`app/manifest.ts` + `public/sw.js`).
- **Backend / Datos:** Supabase (`hyrpcesnhclpnhjjipus`) — PostgreSQL + GoTrue Auth (Email/Password + TOTP 2FA) + Storage privado (`vouchers`), consumido desde `frontend/lib/supabase.ts` mediante `fetch` nativo sin SDK externo.
- **Hosting & Deploy:** Vercel (Root Directory: `frontend`). Rama `dev` genera previews; rama `main` despliega en `https://granja-jara.vercel.app`.
- **Integraciones externas:** Enlaces directos a WhatsApp (`+51 928 311 309`) para soporte de pedidos grandes y coordinación complementaria; geolocalización opcional del navegador (`frontend/lib/geo-delivery.ts`).

## Module Map

| Path | Responsibility | Key Boundaries |
| :--- | :--- | :--- |
| `frontend/app/` | Rutas App Router (`/`, `/catalogo`, `/aves`, `/nosotros`, `/contacto`, `/cuenta`, `/checkout`, `/pedido/[code]`, `/admin`), `layout.tsx`, `not-found.tsx`, `manifest.ts`, `robots.ts`, `sitemap.ts` | Entrypoints de rutas y metadatos |
| `frontend/components/admin/` | Panel privado `/admin` aislado (`AdminApp`, `AdminLogin`, `AdminInicioView`, `AdminPedidosView`, `AdminPagosView`, `AdminCatalogoView`, `AdminFinanzasView`, `AdminSupportInbox`) | Solo administradores validados contra `public.admin_users` |
| `frontend/components/cuenta/` | Portal de clientes `/cuenta` (`CuentaPortal.tsx`: pedidos, notificaciones, perfil/envíos, seguridad y 2FA) | Sesión de cliente autenticado |
| `frontend/components/tienda/` | Tienda y carrito inteligente (`CatalogoGrid`, `ProductCard`, `ProductosDestacadosLive`, `CartDrawer`, `CheckoutPageClient`) | Fusión catálogo estático + datos vivos de Supabase |
| `frontend/components/layout/` | Shell global (`SiteShell`, `Navbar`, `Footer`, `ChatFloatWidget`, `WhatsAppFloat`, `ScrollToTop`, `SplashScreen`) | Oculta chrome público cuando `pathname.startsWith('/admin')` |
| `frontend/components/interactivo/` | Secciones interactivas de storefront (`HeroCarrusel`, `SelectorBrahma`, `ComoTrabajamosInteractivo`, `MapaEnviosInteractivo`, `AppInstallShowcase`, `FaqAcordeon`, etc.) | Islas cliente sobre páginas públicas |
| `frontend/components/ui/` | Primitivas reutilizables (`BrandLogo`, `AlertDialog`, `FeedbackModal`, `Skeleton`, `FarmDecorations`, `FarmIcons`, etc.) | Presentación compartida |
| `frontend/lib/` | Cliente REST/Auth/Storage/MFA (`supabase.ts`), tipos y fechas Perú (`types.ts`), contextos (`cart-context.tsx`, `customer-auth-context.tsx`, `pwa-install-context.tsx`), validación (`form-validation.ts`), geo (`geo-delivery.ts`) | Capa de datos, sesión y reglas cliente |
| `frontend/data/` | Datos base del negocio (`site.ts`) y catálogo semilla (`productos.ts`) | Fallback estático y constantes de marca |
| `supabase/migrations/` | **21 migraciones SQL versionadas** (esquema, RLS consolidado, triggers, índices, RPCs, bucket `vouchers`) | Fuente de verdad de la base de datos |

## Supabase Schema Overview (13 tablas `public`, 100 % RLS habilitado)

| Tabla | Propósito | Política RLS / Acceso principal |
| :--- | :--- | :--- |
| `admin_users` | Correos autorizados para `/admin` (`email` PK, `nombre`) | Lectura solo del propio correo (`auth.jwt() ->> 'email'`) |
| `business_settings` | Singleton (`id = 1`) con datos de Yape, banco y notas de pago | Lectura pública (`anon`, `authenticated`); escritura solo `is_admin()` |
| `products` | Catálogo editable de 9 productos reales (precio, stock, disponibilidad) | Lectura pública; CRUD solo `is_admin()` |
| `orders` | Pedidos (`GJ-101+`), `tracking_token`, `customer_user_id`, pago/envío, `voucher_path`, `agency_receipt_path` | Admin todo; cliente dueño (`auth.uid() = customer_user_id`) o `x-order-token` lectura/subida de voucher (protegido por trigger) |
| `order_items` | Líneas de producto y variante por pedido | Admin todo; cliente dueño o `x-order-token` lectura/inserción; precios forzados por trigger desde `products` |
| `order_messages` | Chat cliente ↔ dueño por pedido (rate limit: 15 msgs / 5 min) | Admin todo; cliente dueño o `x-order-token` lectura/envío como `client` |
| `ledger_entries` | Libro diario de ventas y gastos (`entry_date` en zona `America/Lima`) | 100 % privado (solo `is_admin()`) |
| `customer_profiles` | Perfil guardado del cliente (`full_name`, `nickname`, `phone`, `preferred_delivery`, `address`) | Propio cliente (`auth.uid() = user_id`) o lectura `is_admin()` |
| `customer_notifications` | Avisos al cliente por pedido, pago, despacho y mensajes | Lectura/update propio cliente; inserción propio cliente o `is_admin()` |
| `audit_logs` | Bitácora automática (`INSERT`/`UPDATE`/`DELETE`) vía triggers en `orders`, `products`, `business_settings`, `ledger_entries` | Lectura exclusiva `is_admin()` |
| `trusted_mfa_devices` | Dispositivos confiables 2FA (hash SHA-256 del token, TTL 30 días) | CRUD solo del propio `user_id = auth.uid()` |
| `site_feedback` | Reportes de fallos y sugerencias enviados desde `FeedbackModal` | Inserción pública/autenticada con rate limit; gestión solo `is_admin()` |
| `support_messages` | Chat web general (`ChatFloatWidget` ↔ `AdminSupportInbox`) | Propio cliente (`customer_user_id = auth.uid()`) o `is_admin()` |

### Storage y RPCs activos
- **Bucket privado `vouchers`:** `public = false`, máx. `5 MB`, MIME `image/jpeg`, `image/png`, `image/webp`, `image/heic`. Acceso mediante URLs firmadas temporales; carpeta por `tracking_token` (comprobantes de pago y boletas de agencia).
- **RPC `public.admin_get_storage_usage()`:** `SECURITY DEFINER` con validación interna `is_admin()`; reporta tamaño de BD y uso del bucket `vouchers` en `/admin → Inicio`.
- **RPC `public.admin_approve_order_payment(p_order_id uuid)`:** `SECURITY DEFINER` con validación `is_admin()` (`aal2` si el admin tiene TOTP); aprueba pago, inserta ingreso idempotente en `ledger_entries` (índice único `ledger_entries_order_venta_uidx`, fecha `America/Lima`), registra mensaje y notifica al cliente en una sola transacción.
- **RPC `public.create_customer_order(...)`:** `SECURITY DEFINER` solo para `authenticated`/`service_role`; valida disponibilidad (`<> 'AGOTADO'`), calcula precios e `image_url` desde `public.products`, crea atómicamente `orders` + `order_items` + nota inicial + `customer_notifications`, y soporta pedidos mixtos con `p_pay_now`.
- **Realtime:** Publicación `supabase_realtime` incluye `public.orders` y `public.order_messages` (la UI actualmente usa polling periódico).

## Data & Auth Flow

1. **Tienda pública y catálogo:** Páginas App Router renderizan contenido base y componentes cliente sincronizan `products` y `business_settings` desde Supabase PostgREST (`anon` key).
2. **Autenticación y 2FA:** Clientes (`/cuenta`, `/checkout`) y administradores (`/admin`) autentican vía Supabase GoTrue (`/auth/v1/token`). Los factores TOTP se consultan en `/auth/v1/user` y se desafían/verifican con `/auth/v1/factors/*`, con soporte de dispositivos confiables en `trusted_mfa_devices`.
3. **RBAC:** `public.is_admin()` valida el email del JWT contra `public.admin_users`. `CustomerAuthProvider` sincroniza sesión con `/admin` solo si `verifyIsAdmin()` resulta verdadero.
4. **Checkout y seguimiento:** `/checkout` exige cuenta autenticada, crea `orders` + `order_items`, sube comprobante privado a `vouchers/<tracking_token>/...` y redirige a `/pedido/[code]?token=...`. Triggers SQL fuerzan precios unitarios desde `products`, recalculan totales, aplican rate limiting y registran `audit_logs`.
5. **Gestión admin:** `/admin` aprueba/observa pagos (registrando ventas en `ledger_entries`), fija precios personalizados en cotizaciones, despacha por `ESTABLECIMIENTO`/`ETSA`/`FRAMEL` (con foto opcional de boleta) y responde `order_messages` y `support_messages`.
