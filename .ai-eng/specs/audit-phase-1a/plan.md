# Implementation Plan: Auditoría Fase 1A — Pedidos Atómicos, Hardening RLS y Seguridad de Entradas (`audit-phase-1a`)

- **Spec:** `./spec.md` (`Status: Verified` — Decisiones **1A** y **2A**)
- **Status:** Complete
- **Branch:** `fix/audit-phase-1a` (creada desde `dev`; **nunca** empujar a `main` sin aprobación explícita del dueño)
- **Supabase Project:** `hyrpcesnhclpnhjjipus` (18 migraciones actuales → 20 tras Fase 1A)

---

## 1. Architecture & Execution Strategy

El plan divide los cambios en **dos zonas estrictamente disjuntas** (cero archivos compartidos), ejecutadas en orden bottom-up (**Zona A → Zona B → `sdd-verify`**) para que la app compile en todo momento:

| Zona | Agente responsable | Modelo sugerido | Archivos exactos (propiedad exclusiva) | Dependencias |
| --- | --- | --- | --- | --- |
| **Zona A — SQL/RLS, Config HTTP, Manifiesto y Capa de Datos** | `backend-builder` | `inherit` *(toca RLS, triggers y RPC transaccional crítico)* | • `supabase/migrations/<ts1>_atomic_create_customer_order_and_availability.sql` *(crear + aplicar)*<br>• `supabase/migrations/<ts2>_retire_anon_order_insert_and_consolidate_rls_advisors.sql` *(crear + aplicar)*<br>• `frontend/next.config.ts` *(modificar)*<br>• `frontend/app/manifest.ts` *(modificar)*<br>• `frontend/lib/types.ts` *(modificar)*<br>• `frontend/lib/supabase.ts` *(modificar)*<br>• `frontend/lib/cart-context.tsx` *(modificar)* | Ninguna (se ejecuta primero) |
| **Zona B — Componentes UI y Rutas de Tienda/Admin/Tracking** | `frontend-builder` | `Gemini Helium (High)` | • `frontend/components/tienda/CartDrawer.tsx` *(modificar)*<br>• `frontend/components/tienda/CheckoutPageClient.tsx` *(modificar)*<br>• `frontend/components/admin/AdminLogin.tsx` *(modificar)*<br>• `frontend/components/admin/AdminApp.tsx` *(modificar)*<br>• `frontend/components/admin/AdminInicioView.tsx` *(modificar)*<br>• `frontend/components/admin/AdminPagosView.tsx` *(modificar)*<br>• `frontend/components/admin/AdminPedidosView.tsx` *(modificar)*<br>• `frontend/components/cuenta/CuentaPortal.tsx` *(modificar)*<br>• `frontend/components/layout/ChatFloatWidget.tsx` *(modificar)*<br>• `frontend/app/pedido/[code]/page.tsx` *(modificar)* | Consume nuevos exports de Zona A (`CreateCustomerOrderResult`, `isValidUuid`, `syncCatalog`, `hydrated`, `hasUnavailableItems`, `customerCreateOrder` con `payNow`) |
| **Verificación (`sdd-verify`)** | `code-reviewer` (`inherit`) + `qa-verifier` (`Gemini Helium (High)`) + `browser` (`flash`) | Según tabla de cuotas | Solo lectura: `ai-eng verify --record --spec audit-phase-1a`, diff review con ojos frescos, pruebas SQL `BEGIN ... ROLLBACK` y QA en navegador `390×844` / `1280×800` | Tras completar Zona A + Zona B |

> **Regla de no-solapamiento:** `backend-builder` **NO** toca ningún archivo en `frontend/components/` ni `frontend/app/pedido/`. `frontend-builder` **NO** toca `supabase/migrations/`, `frontend/lib/`, `frontend/next.config.ts` ni `frontend/app/manifest.ts`.
> **Nota de compatibilidad intermedia:** Al terminar Zona A, antes de que Zona B actualice `CheckoutPageClient.tsx` y `AdminLogin.tsx`, pueden existir temporalmente referencias a `syncPrices` o `signUpAdminAccount` hasta completar Zona B — o bien Zona A puede verificar primero los archivos de `lib/` y correr `ai-eng verify --record` inmediatamente al concluir Zona B (paso obligatorio).

---

## 2. Atomic Task Breakdown

### Fase A — `backend-builder` (`inherit`)

#### Paso A.1 — `[DB / Migraciones SQL]` Aplicar 2 migraciones en orden estricto + validar en `BEGIN ... ROLLBACK`
Aplicar vía `supabase_mcp:apply_migration` en orden estricto, consultar `list_migrations` y guardar los `.sql` verbatim sincronizados en `supabase/migrations/`:

1. **`<ts1>_atomic_create_customer_order_and_availability.sql`** (`[A-04]`, `[M-03]`, `[M-06]`):
   - Actualizar `public.orders_protect_client_columns()` para aceptar `current_setting('app.creating_order', true) = '1'` además de `app.recalculating_total`, preservando íntegramente `agency_receipt_path`, `observation_reason` y la re-subida `observed` de Fase 0.
   - Actualizar `public.order_items_enforce_server_price()` para rechazar con `P0001` (`product_unavailable:`) si `product_id IS NULL`, no existe o `disponibilidad = 'AGOTADO'`, y fijar server-side `product_name`, `unit_price`, `unit_label` e **`image_url := v_prod.imagen`**.
   - Actualizar `public.order_items_recalculate_order_total()` para retornar `NULL` si `app.creating_order = '1'` y, fuera del RPC, preservar `payment_status = 'pending'` en pedidos mixtos cuando `voucher_path IS NOT NULL` o `(payment_status = 'pending' AND payment_method IN ('YAPE', 'TRANSFERENCIA'))`.
   - Crear RPC `public.create_customer_order(p_client_name, p_client_phone, p_client_address, p_delivery_method, p_payment_method, p_client_note, p_operation_number, p_pay_now, p_items)` (`SECURITY DEFINER`, `SET search_path = ''`, `REVOKE ALL FROM PUBLIC, anon; GRANT EXECUTE TO authenticated, service_role`) exactamente según contrato de `spec.md` §4.1.1.
2. **`<ts2>_retire_anon_order_insert_and_consolidate_rls_advisors.sql`** (`[A-08]` — Decisión 2A):
   - `DROP POLICY IF EXISTS orders_guest_insert ON public.orders;` y `DROP POLICY IF EXISTS order_items_guest_insert_own ON public.order_items;` (conservando las 8 políticas `anon` acotadas por `x-order-token` en `/pedido/[code]`).
   - `CREATE INDEX IF NOT EXISTS idx_site_feedback_user_id ON public.site_feedback (user_id);`.
   - Corregir `auth_rls_initplan` en `trusted_mfa_devices_insert_own` (`((SELECT auth.jwt()) ->> 'aal') = 'aal2'`).
   - Consolidar las 7 políticas permisivas duplicadas para `authenticated` en `public.orders`, `public.order_items` y `public.order_messages` preservando 100 % `public.is_admin()` (`aal2`) y la re-subida `observed`.

- **Pruebas obligatorias `BEGIN ... ROLLBACK` (cero datos basura):**
  - `AC-01` / `AC-02`: `create_customer_order` crea pedido + ítems + nota + notificación en 1 transacción; falla y revierte con `0` filas en `orders` si un ítem es `AGOTADO` o inexistente (`P0001` `product_unavailable:`); `image_url`/`unit_price` se toman 100 % de `public.products`; `anon` recibe `42501` al llamar al RPC.
  - **`AC-03` (verificación explícita solicitada por el dueño):** Crear un pedido mixto (ej. `huevos-fertiles` + `pollos-brahma`) con `p_pay_now = true` y `p_payment_method = 'YAPE'` → confirmar `payment_status = 'pending'` y `total_amount IS NULL`. Luego, como admin `aal2`, invocar `public.admin_approve_order_payment(v_order_id)` mientras `total_amount IS NULL` → confirmar que **rechaza con `P0001` (`invalid_order_amount:`)** y **no inserta filas en `public.ledger_entries`**. Después, fijar `total_amount = 90.00` como admin `aal2` y volver a invocar `admin_approve_order_payment(v_order_id)` → confirmar aprobación limpia y exactamente `1` fila en `ledger_entries` por `90.00`.
  - `AC-05`: `INSERT` en `public.orders` y `public.order_items` como `anon` falla con `42501`; `SELECT` / `UPDATE` voucher / `INSERT` mensaje con `x-order-token` válido sigue funcionando.
  - `AC-07`: `supabase_mcp:get_advisors(type: 'performance')` reporta **0** `multiple_permissive_policies`, **0** `auth_rls_initplan` y **0** `unindexed_foreign_keys`; `is_admin()` sigue devolviendo `false` en `aal1` y `true` en `aal2` para admin con TOTP verificado.

#### Paso A.2 — `[Config HTTP y Manifiesto]` `frontend/next.config.ts` y `frontend/app/manifest.ts`
- **`frontend/next.config.ts`** (`[A-03]`, `[M-06]`):
  - Parsear `process.env.NEXT_PUBLIC_SUPABASE_URL` con `new URL(...)` para derivar `https://<host>` y `wss://<host>` en `img-src` y `connect-src` (sin wildcards `*.supabase.co`, con fallback seguro a `'self'` si no estuviera definida).
  - Añadir `"upgrade-insecure-requests"` al CSP cuando `!isDev`.
  - Quitar `'192.168.0.4'` fijo de `allowedDevOrigins` (leer `process.env.DEV_ALLOWED_ORIGINS` opcional separado por comas + `'localhost:3000'`).
  - Añadir bloque de cabeceras específico para `source: '/pedido/:path*'` (después de `/(.*)`) con `Referrer-Policy: no-referrer` y `X-Robots-Tag: noindex, nofollow, noarchive`.
- **`frontend/app/manifest.ts`** (`[A-02]`):
  - Eliminar el shortcut `{ name: 'Panel administrativo', short_name: 'Admin', url: '/admin' }`.

#### Paso A.3 — `[Tipos, Cliente Supabase y CartContext]` `frontend/lib/types.ts`, `frontend/lib/supabase.ts`, `frontend/lib/cart-context.tsx`
1. **`frontend/lib/types.ts`:**
   - Añadir `disponibilidad?: EstadoDisponibilidad` a `CartItem`.
   - Eliminar `SavedGuestOrderRef`.
   - Exportar `CreateCustomerOrderResult` (`{ code, trackingToken, orderId, paymentStatus, totalAmount, voucherUploaded, voucherError? }`).
2. **`frontend/lib/supabase.ts`:**
   - **Validación y codificación (`[A-06]`):** exportar `isValidUuid(v)`, helpers `assertValidUuid(v, label)` y `assertValidVoucherPath(path)` (`/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\/[a-z0-9._-]+$/i`, rechazando `..`, `//`, `\`). Aplicar `assertValidUuid` + `encodeURIComponent` en todas las interpolaciones PostgREST/Storage/Auth (`orderId`, `entryId`, `factorId`, `userId`, `productId`, `trackingToken`, `id`, `itemId`, `customerUserId`). En `getSignedVoucherUrl`: validar `voucherPath`, codificar cada segmento y verificar `data.signedURL.startsWith('/') && !data.signedURL.startsWith('//')`.
   - **Imágenes estrictas y `decode_failed` HEIC (`[A-07]` — verificación explícita solicitada por el dueño):**
     - En `validateImageMagicBytes`: validar `file.size > 0 && <= 5 MB`, PNG de **8 bytes completos** (`89 50 4E 47 0D 0A 1A 0A`), y HEIC/HEIF por **major brand exacto** en bytes 8–11 (`heic`, `heix`, `hevc`, `hevx`, `mif1`, `msf1`), rechazando `isom`, `mp41`, `mp42`, `qt  `, `M4A `, `3gp*`.
     - En `compressVoucherImage`: recodificar **siempre** vía `<canvas>` (eliminar exención `<= 220 KB` y eliminar la subida cruda sin decodificar de HEIC). **Nunca hacer fallback al archivo crudo en `catch`**:
       - Si el MIME detectado es `image/heic` y falla `decode_failed`, lanzar error en español: `'Tu navegador no puede procesar fotos HEIC directamente. Toma una captura o guárdala en JPG, PNG o WebP e intenta nuevamente.'`
       - Si falla `decode_failed` en JPG/PNG/WebP (imagen corrupta o políglota), lanzar: `'La imagen está dañada o no es válida. Sube una captura real en JPG, PNG o WebP.'`
     - Implementar `prepareVoucherUpload(file)` que retorna `{ blob, contentType, extension }` listo para subir antes de invocar el RPC.
   - **Auth & Admin (`[A-02]`, `[M-06]`):**
     - Eliminar `signUpAdminAccount` y `createGuestOrder`. Renombrar `CreateGuestOrderInput` → `CreateCustomerOrderInput` (con `payNow?: boolean`).
     - En `verifyIsAdmin(accessToken)`: decodificar claim `email` del JWT (`getJwtEmail`) y exigir `rows.some((r) => r.email.toLowerCase() === jwtEmail)` (nunca `rows.length > 0`).
     - Endurecer `translateAuthError(raw, fallback)` para mapear errores conocidos de GoTrue en español y retornar siempre `fallback` (jamás `raw` en inglés); usarlo en `authEnrollTotp`, `authVerifyTotp` y `authUnenrollFactor`.
   - **Pedidos atómicos (`[A-04]`, `[M-03]`):**
     - Reescribir `customerCreateOrder`: (1) si hay `voucherFile` y `paymentMethod !== 'POR_DEFINIR'`, ejecutar `prepareVoucherUpload(voucherFile)` antes del RPC; (2) invocar `rpc/create_customer_order`; (3) si hay voucher pre-validado, subir a Storage + `PATCH orders` (si falla por red tras el RPC, capturar y retornar `voucherUploaded: false, voucherError`); (4) actualizar `customer_profiles` en best-effort.
     - Mapear en `sanitizeRestError`: `product_unavailable:`, `invalid_order_input:`, `invalid_order_items:`, `auth_required:`.
3. **`frontend/lib/cart-context.tsx`:**
   - Eliminar `recentOrders`, `saveGuestOrderRef`, `ORDERS_STORAGE_KEY`.
   - Exponer `hydrated: boolean`, `hasUnavailableItems: boolean` y `syncCatalog(catalogById)` (reemplazando `syncPrices`).
   - En `addItem`: aceptar `disponibilidad?: EstadoDisponibilidad` (no-op si es `'AGOTADO'`).

---

### Fase B — `frontend-builder` (`Gemini Helium (High)`)

#### Paso B.1 — `[UI Tienda]` `CartDrawer.tsx` y `CheckoutPageClient.tsx` (`[A-03]`, `[A-04]`, `[M-03]`)
- **`frontend/components/tienda/CartDrawer.tsx`:**
  - Al abrir con `items.length > 0`, invocar `fetchProducts()` y `syncCatalog(...)` (con cleanup de montaje).
  - Mostrar badge `"Agotado"` + acción rápida `"Quitar"` en ítems con `disponibilidad === 'AGOTADO'`, y deshabilitar el CTA hacia `/checkout` mientras `hasUnavailableItems` sea `true`.
- **`frontend/components/tienda/CheckoutPageClient.tsx`:**
  - Leer `hydrated`, `hasUnavailableItems`, `syncCatalog` de `useCart()`. Mientras `!hydrated`, mostrar skeleton de checkout (sin flash de carrito vacío).
  - Sincronizar `unitPrice` y `disponibilidad` vía `syncCatalog`.
  - Marcar ítems `AGOTADO` en el resumen sticky, añadir `'Quitar productos agotados del carrito'` a `missingRequirements` y bloquear el submit si `hasUnavailableItems`.
  - Pasar `payNow: effectivePaymentMethod !== 'POR_DEFINIR'` a `customerCreateOrder`.
  - Al completar: limpiar carrito y navegar a `/pedido/${result.code}${result.voucherUploaded ? '' : '?voucher_retry=1'}#token=${result.trackingToken}` (Decisión 1A).

#### Paso B.2 — `[UI Admin]` `AdminLogin.tsx`, `AdminApp.tsx`, `AdminInicioView.tsx`, `AdminPagosView.tsx`, `AdminPedidosView.tsx` (`[A-02]`, `[A-03]`, `[A-04]`)
- **`AdminLogin.tsx`:** Eliminar pestaña/selector *"Primera vez"*, estado `mode`, `info`, ícono `UserPlus` e import/uso de `signUpAdminAccount`.
- **`AdminApp.tsx` y `AdminInicioView.tsx`:** Alinear `pendingPaymentsCount` a `o.order_status !== 'cancelled' && o.payment_status === 'pending' && Boolean(o.voucher_path)`.
- **`AdminPagosView.tsx`:** Cuando `activeOrder.total_amount === null`, mostrar el subtotal referencial de los ítems con precio fijo (`fixedSubtotal > 0`) junto al aviso ámbar existente que pide fijar el monto total en **Pedidos** (manteniendo *"Aprobar pago"* deshabilitado mientras `!hasValidTotal`).
- **`AdminPedidosView.tsx`:** Actualizar enlace de seguimiento hacia `/pedido/${order.code}#token=${order.tracking_token}` (Decisión 1A).

#### Paso B.3 — `[UI Cuenta, Chat y Tracking]` `CuentaPortal.tsx`, `ChatFloatWidget.tsx`, `app/pedido/[code]/page.tsx` (`[A-03]`, `[A-04]`, `[A-06]`, `[A-07]`, `[M-06]`)
- **`CuentaPortal.tsx`:** Añadir `toSafeLocalImageUrl(url)` (solo `/images/...` sin `..` ni `//`) antes de `<img src>` en ítems de pedidos; actualizar los 2 enlaces a `/pedido/${order.code}#token=${order.tracking_token}`.
- **`ChatFloatWidget.tsx`:** Actualizar enlace a `/pedido/${activeOrder.code}#token=${activeOrder.tracking_token}`.
- **`frontend/app/pedido/[code]/page.tsx`:**
  - Resolver `token` leyendo primero `window.location.hash` (`#token=<uuid>`) con fallback retrocompatible a `searchParams.get('token')`; si llegó en `?token=`, reemplazar URL con `window.history.replaceState` hacia `#token=<uuid>` preservando cualquier otro query param útil (ej. `voucher_retry`), sin violar `react-hooks/set-state-in-effect`. Validar `isValidUuid(token)` antes de consultar.
  - Mostrar banner ámbar recuperable cuando `searchParams.get('voucher_retry') === '1'` y `!order.voucher_path`.
  - Corregir `isQuotePending = order.order_status !== 'cancelled' && order.payment_status === 'quote_requested' && !order.voucher_path`; mostrar estado claro *"Comprobante recibido · En validación"* cuando exista `voucher_path` con `total_amount === null` (nunca mostrar *"Aún no necesitas realizar ningún pago"* encima del comprobante).
  - Validar `file.size <= 5 * 1024 * 1024` inmediatamente en `onChange` del selector de archivo, mostrando `uploadError` inline (`role="alert"`) y limpiando el input.

---

## 3. Risks & Rollback Strategy

| Riesgo | Mitigación preventiva | Rollback |
| --- | --- | --- |
| **Regresión en `is_admin()` (`aal2`) o re-subida `observed` de Fase 0 al consolidar políticas RLS** | La Migración 2 conserva exactamente `(SELECT public.is_admin())` y los predicados `payment_status IN ('quote_requested','pending','observed')` / `WITH CHECK (... 'pending')`; se valida en `BEGIN ... ROLLBACK` con los mismos tests de `AC-03` y `AC-05` de Fase 0. | Restaurar políticas anteriores desde `supabase/migrations/20261224000516`..`20261229025624`. |
| **Fallo de lectura `#token=` en hidratación SSR / React 19 ESLint** | Leer `window.location.hash` en inicialización lazy o callback asíncrono dentro de `loadOrder` (cero `setState` síncrono en `useEffect`), y cubrir también el fallback `?token=` con `history.replaceState`. | Revertir generación de enlaces a `?token=` manteniendo intactas las cabeceras `no-referrer` y `noindex`. |
| **Bloqueo accidental de fotos válidas de iPhone (HEIC) en PC/Android** | Safari/iOS decodifica HEIC en `<canvas>` a JPEG limpio; en navegadores sin soporte HEIC, `decode_failed` muestra mensaje explícito en español pidiendo JPG, PNG o WebP en vez de subir un archivo que rompería `AdminPagosView`. | Sin impacto en BD; ajuste aislado en `compressVoucherImage`. |
| **CSP demasiado restrictivo si `NEXT_PUBLIC_SUPABASE_URL` falta en build** | Parseo con `try/catch` en `next.config.ts` que evita crashes y nunca abre wildcards `*.supabase.co`. | Restaurar `next.config.ts` desde `dev` (`e34789e`). |
| **Rollback de Migración 1 (`create_customer_order`)** | Funciones SQL idempotentes (`CREATE OR REPLACE`). | `DROP FUNCTION IF EXISTS public.create_customer_order(...);` + restaurar triggers desde `20261229025552` y `20261226190457`. |

---

## 4. Verification Plan (`AC-01` .. `AC-12`)

### 4.1 Harness Determinístico (`AC-12`)
```powershell
if (Test-Path "frontend\.next") { Remove-Item -Recurse -Force "frontend\.next" }
ai-eng verify --record --spec audit-phase-1a --note "Fase 1A atomic orders, RLS hardening and input security"
```
Debe pasar: `typecheck` (PASS), `lint` (PASS), `build` (PASS).

### 4.2 Matriz de verificación por AC

| AC | Verificación concreta | Evidencia esperada |
| --- | --- | --- |
| **AC-01** (`[A-04]`) | Prueba SQL `BEGIN ... ROLLBACK` sobre `public.create_customer_order(...)` | Crea `orders` + `order_items` + `order_messages` + `customer_notifications` en 1 transacción; fallo en 2.º ítem revierte con `0` filas en `orders`; `anon` → `42501`. |
| **AC-02** (`[M-03]`, `[M-06]`) | Prueba SQL `BEGIN ... ROLLBACK` pasando producto `AGOTADO`, inexistente e `image_url` malicioso | `AGOTADO`/inexistente → `P0001` (`product_unavailable:`); `order_items.image_url`/`unit_price` se toman 100 % de `public.products`. |
| **AC-03** (`[A-04]` + verificación explícita Fase 0) | Prueba SQL `BEGIN ... ROLLBACK`: `create_customer_order(..., p_pay_now => true, p_payment_method => 'YAPE')` con carrito mixto → llamar `admin_approve_order_payment` con `total_amount IS NULL` → fijar `total_amount = 90` → llamar `admin_approve_order_payment` | Pedido queda `payment_status='pending'` y `total_amount IS NULL`; 1.ª llamada a `admin_approve_order_payment` falla limpiamente con `P0001` (`invalid_order_amount:`) y `0` filas en `ledger_entries`; tras fijar `90`, aprueba y crea `1` fila válida en `ledger_entries`. |
| **AC-04** (`[M-03]`) | Inspección de código + navegador en `/catalogo` y `/checkout` | `CartDrawer` y `CheckoutPageClient` sincronizan `disponibilidad`, bloquean `AGOTADO`; `/checkout` muestra skeleton mientras `!hydrated`. |
| **AC-05** (`[A-08]` — 2A) | Prueba SQL `BEGIN ... ROLLBACK` como `anon` + grep en `frontend/` | `INSERT` `anon` en `orders`/`order_items` → `42501`; `SELECT`/`UPDATE` con `x-order-token` OK; 0 referencias a `createGuestOrder`, `SavedGuestOrderRef`, `recentOrders`, `saveGuestOrderRef`. |
| **AC-06** (`[A-02]`) | Inspección `manifest.ts`, `AdminLogin.tsx`, `supabase.ts` + navegador `/manifest.webmanifest` y `/admin` | 0 referencias a `/admin` en manifest, 0 pestaña *"Primera vez"* ni `signUpAdminAccount`, `verifyIsAdmin` valida email exacto del JWT. |
| **AC-07** (`[A-08]`) | `supabase_mcp:get_advisors(type: 'performance')` + prueba SQL `is_admin()` `aal1`/`aal2` | `0` `multiple_permissive_policies`, `0` `auth_rls_initplan`, `0` `unindexed_foreign_keys`; `is_admin()` `aal2` intacto. |
| **AC-08** (`[A-03]` — 1A) | Navegador + inspección de headers en `/pedido/GJ-999` y `/pedido/GJ-999?token=<uuid>` | Headers `Referrer-Policy: no-referrer` y `X-Robots-Tag: noindex, nofollow, noarchive`; `?token=<uuid>` migra en sitio a `#token=<uuid>` vía `history.replaceState`. |
| **AC-09** (`[A-06]`) | Revisión de diff en `supabase.ts` y `/pedido/[code]` | Todas las rutas PostgREST/Storage/Auth usan `assertValidUuid` + `encodeURIComponent`; `assertValidVoucherPath` rechaza `..`/`//`/`\` y `signedURL` no relativo. |
| **AC-10** (`[A-07]` + verificación HEIC) | Revisión de `validateImageMagicBytes` y `compressVoucherImage` + prueba funcional | PNG 8 bytes exactos; HEIC solo `heic/heix/hevc/hevx/mif1/msf1` (rechaza MP4/MOV); recodificación canvas obligatoria incluso `<= 220 KB`; en `decode_failed` para HEIC devuelve mensaje claro en español pidiendo JPG/PNG/WebP sin fallback al crudo; `/pedido/[code]` rechaza > 5 MB al seleccionar. |
| **AC-11** (`[M-06]`) | Headers en vivo en navegador + revisión `next.config.ts`, `supabase.ts`, `CuentaPortal.tsx` | CSP con host exacto `hyrpcesnhclpnhjjipus.supabase.co` (sin `*.supabase.co`), `upgrade-insecure-requests` en producción, sin `192.168.0.4`, `translateAuthError` 100 % en español, `toSafeLocalImageUrl` en `CuentaPortal.tsx`. |
| **AC-12** | `ai-eng verify --record --spec audit-phase-1a` + `code-reviewer` (`inherit`) + `qa-verifier` (`Gemini Helium (High)`) + `browser` (`flash`, `390×844` y `1280×800`) | Harness `PASS`, `code-reviewer` `APPROVE`, `qa-verifier` `PASS`, navegador `0` errores consola/red y `0` overflow. |

---

## 5. Acción Manual en Supabase Dashboard (Al finalizar Fase 1A)

Para cerrar el aviso `auth_leaked_password_protection` (no editable vía SQL):
1. Abrir **Supabase Dashboard** → proyecto **`granja-jara` (`hyrpcesnhclpnhjjipus`)**.
2. Ir al menú izquierdo **Authentication** → **Attack Protection** *(o **Sign In / Providers → Password Security**, según versión del panel)*.
3. Activar el interruptor **"Prevent use of leaked passwords"** (*HaveIBeenPwned*) y guardar cambios.
4. *(Nota: si el proyecto está en plan Free de Supabase, este toggle puede requerir plan Pro; en ese caso dejar constancia en `verify.md`.)*
