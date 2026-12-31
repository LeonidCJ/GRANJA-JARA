# Spec: Remediación Fase 1A — Pedidos Atómicos, Hardening de Superficie `anon`/Admin y Protección de Tokens/Archivos (`audit-phase-1a`)

- **Slug:** `audit-phase-1a`
- **Created:** 2026-12-31
- **Status:** Verified
- **Approved Decisions:** **1A** (`#token=<uuid>` + limpieza retrocompatible de `?token=` vía `history.replaceState` + cabeceras `Referrer-Policy: no-referrer` y `X-Robots-Tag: noindex, nofollow, noarchive`) y **2A** (eliminar `orders_guest_insert` y `order_items_guest_insert_own` para `anon`, conservando acceso acotado por `x-order-token` en `/pedido/[code]`).
- **Source Audit:** Informe de Auditoría Integral (`dev` @ `804d1cb`) — Fase 1A
- **Predecessor Spec:** `.ai-eng/specs/audit-phase-0/spec.md` (`Verified` — 18 migraciones aplicadas hasta `20261229025624_atomic_payment_approval_and_ledger_unique.sql`)
- **Target Branch:** `dev` (preview Vercel; **prohibido** empujar a `main` sin aprobación explícita del dueño)

---

## 1. Problem & Goal

Tras cerrar las emergencias críticas de Fase 0, la auditoría sobre `frontend/` y el proyecto vivo de Supabase (`hyrpcesnhclpnhjjipus`) mantiene **6 hallazgos Altos (`[A-02]` parte rápida, `[A-03]`, `[A-04]`, `[A-06]`, `[A-07]`, `[A-08]`)** y **2 hallazgos Medios acoplados (`[M-03]`, `[M-06]`)** que afectan la integridad transaccional de los pedidos, la seguridad de archivos/parámetros y la superficie expuesta de `/admin` y PostgREST:

1. **Pedidos no atómicos, stock `AGOTADO` y bug `forcePayNow` (`[A-04]`, `[M-03]`):** `customerCreateOrder` encadena 5–6 peticiones REST independientes (riesgo de pedidos huérfanos de 0 ítems), ni el carrito ni PostgreSQL bloquean productos marcados `AGOTADO`, y en carritos mixtos donde el cliente elige *"Subir pago por Yape ahora"* (`forcePayNow`), el trigger `order_items_recalculate_order_total()` sobrescribe `payment_status = 'quote_requested'`, ocultando el pago en `/admin` (`pendingPaymentsCount`) y mostrando *"Aún no necesitas realizar ningún pago"* encima del comprobante ya subido en `/pedido/[code]`.
2. **Superficie `anon`, `/admin` y Supabase Advisors (`[A-02]` parte rápida, `[A-08]`):** `orders_guest_insert` sigue permitiendo crear pedidos spam sin cuenta (rotando teléfonos), `manifest.ts` expone `/admin` como shortcut PWA a todos los clientes, `AdminLogin.tsx` expone auto-registro abierto (*"Primera vez"*), `verifyIsAdmin()` no contrasta el email del JWT, y Supabase reporta 1 FK sin índice (`site_feedback.user_id`), 1 `auth_rls_initplan` (`trusted_mfa_devices_insert_own`) y 7 advertencias `multiple_permissive_policies` en `orders`, `order_items` y `order_messages`.
3. **Privacidad de token, sanitización de parámetros, validación estricta de imágenes y CSP/Auth (`[A-03]`, `[A-06]`, `[A-07]`, `[M-06]`):** `tracking_token` viaja en querystring sin `no-referrer` ni `noindex`, múltiples interpolaciones PostgREST/Storage/Auth carecen de validación UUID/`encodeURIComponent`, la validación de imágenes acepta videos MP4/MOV como HEIC, verifica solo 4 bytes de PNG y omite recodificación canvas en archivos `<= 220 KB` o ante `decode_failed`, y el CSP usa `*.supabase.co` mientras `next.config.ts` fija la IP LAN `'192.168.0.4'`.

**Objetivo:** Cerrar de forma atómica, verificable y 100 % compatible con Fase 0 los **3 bloques de Fase 1A** mediante **2 migraciones SQL forward-only** en `supabase/migrations/` y cambios focalizados en `frontend/`, sin romper `public.is_admin()` (`aal2`), el flujo de re-subida `observed` ni los enlaces de seguimiento existentes.

---

## 2. Non-Goals (Out of Scope)

Esta especificación **NO** incluye ninguno de los siguientes elementos (reservados para fases posteriores):

- **Excluidos — Fase 1B:**
  - Migración de tokens JWT / 2FA fuera de `localStorage` hacia cookies `HttpOnly` (`[A-01]`).
  - Creación de `proxy.ts` / guarda server-side de `/admin` (parte server-side de `[A-02]`).
  - Instalación de Vitest / React Testing Library / Playwright y pipeline `.github/workflows/ci.yml` (`[A-09]`).
- **Excluidos — Fase 2:**
  - Paginación server-side de `orders` y `ledger_entries`, migración a Supabase Realtime o reducción de polling (`[A-05]`).
  - Límite > 6 pedidos en `ChatFloatWidget`, `AbortController`, TTL en `signedCache`, `navigator.locks` en refresh multi-pestaña y `error.tsx` / `global-error.tsx` (`[M-04]` ChatFloatWidget, `[M-05]`).
  - Descomposición de archivos monolíticos (`CuentaPortal.tsx`, `supabase.ts`, `CheckoutPageClient.tsx`, `AdminPedidosView.tsx`, `AdminApp.tsx`) y activación de `noUncheckedIndexedAccess` en `tsconfig.json` (`[M-01]`, `[B-06]`).
- **Excluidos — Fase 3:**
  - Filtro `/catalogo?categoria=SERVICIOS` en `CatalogoGrid` (`[M-02]`).
  - Ajuste offline de `public/sw.js` (`[M-07]`).
  - Reactivación de `next/image` (`images.unoptimized: false`) (`[M-08]`).
  - Corrección de fallback `getSiteUrl()`, `robots.ts` y actualización documental de `docs/SPECS.md` (`[M-09]`).
  - Pulido visual en navegador y limpieza de código muerto fuera de Fase 1A (`[B-01]`..`[B-06]`).
- **Excluido de SQL (acción manual operativa):**
  - Activación de *Leaked Password Protection* (`auth_leaked_password_protection`) en Supabase Dashboard → *Authentication → Attack Protection* (configuración de plataforma no migrable vía SQL; documentada en sección 4.1.4).

---

## 3. User Flows & Functional Requirements

### 3.1 Bloque 1 — Creación atómica de pedidos, disponibilidad `AGOTADO` y `forcePayNow` (`[A-04]`, `[M-03]`)

1. **Hidratación y sincronización en vivo de carrito (`CartContext`, `CartDrawer`, `CheckoutPageClient`):**
   - Mientras `CartContext` lee `localStorage` (`hydrated === false`), `/checkout` renderiza un esqueleto de carga en lugar de mostrar brevemente *"Tu carrito está vacío"*.
   - Al abrir `CartDrawer` (si hay ítems) y al montar `CheckoutPageClient`, se consulta `fetchProducts()` y se sincronizan en el carrito tanto `precio_referencial` como `disponibilidad` (`syncCatalog`).
   - Cualquier ítem cuya `disponibilidad === 'AGOTADO'` se resalta con etiqueta **"Agotado"** y botón directo **"Quitar"**. Tanto `CartDrawer` como `CheckoutPageClient` bloquean el avance/confirmación del pedido hasta que el cliente retire los productos agotados.
2. **Pre-validación del comprobante ANTES de crear el pedido (cero pedidos huérfanos por archivo inválido):**
   - Si el cliente adjuntó una captura en `/checkout` (y `effectivePaymentMethod !== 'POR_DEFINIR'`), `customerCreateOrder` ejecuta `prepareVoucherUpload(file)` **antes** de llamar a PostgreSQL (`validateImageMagicBytes` + recodificación `<canvas>` obligatoria para JPG/PNG/WebP).
   - Si el archivo excede 5 MB, falla magic bytes/brand HEIC o falla decodificación canvas (`decode_failed`), la operación aborta **antes** del RPC: **0 pedidos creados y 0 archivos subidos**.
3. **Creación transaccional en PostgreSQL (`public.create_customer_order`):**
   - Una sola llamada `POST /rest/v1/rpc/create_customer_order` inserta atómicamente:
     1. Fila en `public.orders` (con `customer_user_id = auth.uid()`, `order_status = 'new'`, `unread_admin = true`),
     2. Todas las filas en `public.order_items` tomando `product_name = nombre`, `unit_price = precio_referencial`, `unit_label = unidad_medida` e `image_url = imagen` **exclusivamente desde `public.products`**,
     3. Primer mensaje en `public.order_messages` si `client_note` no está vacío,
     4. Notificación `kind = 'order_created'` en `public.customer_notifications`.
   - Si algún `product_id` no existe o tiene `disponibilidad = 'AGOTADO'`, la cantidad está fuera de `1..300`, los datos son inválidos o se dispara `orders_rate_limit()`, PostgreSQL revierte la transacción completa (**0 pedidos huérfanos de 0 ítems**).
4. **Resolución del flujo mixto / cotizable con `forcePayNow` (`p_pay_now = true`):**
   - **Caso A — Carrito 100 % precio fijo:**
     - `total_amount` = suma calculada en servidor (`SUM(precio_referencial * quantity)`).
     - `payment_status = 'pending'` si `payment_method IN ('YAPE', 'TRANSFERENCIA')`, o `'quote_requested'` si `payment_method = 'POR_DEFINIR'`.
   - **Caso B — Carrito mixto o 100 % cotizable SIN `forcePayNow` (`p_pay_now = false`):**
     - `total_amount = NULL`, `payment_method = 'POR_DEFINIR'`, `payment_status = 'quote_requested'`.
   - **Caso C — Carrito mixto o cotizable CON *"Subir pago por Yape ahora"* (`p_pay_now = true` y `payment_method IN ('YAPE', 'TRANSFERENCIA')`):**
     - `total_amount = NULL` (el servidor nunca inventa un monto parcial como total final para no corromper `ledger_entries` al aprobar).
     - `payment_status = 'pending'` (tanto `create_customer_order` como `order_items_recalculate_order_total()` preservan `'pending'` y **jamás** lo degradan a `'quote_requested'`).
     - El pedido aparece de inmediato en `AdminApp` (`pendingPaymentsCount`), `AdminInicioView` (`pendingPaymentsCount`) y `AdminPagosView` (`pendientes`), donde el dueño ve la captura y el aviso de definir el monto final en **Pedidos** antes de aprobar.
     - **Verificación de integración con `admin_approve_order_payment` (Fase 0):** Mientras un pedido mixto con `forcePayNow` tenga `total_amount = NULL`, invocar `public.admin_approve_order_payment(p_order_id)` debe rechazar controladamente con `P0001` (`invalid_order_amount:`) sin fallar por `NOT NULL` ni registrar montos nulos en `ledger_entries`; y `AdminPagosView` mantiene deshabilitado *"Aprobar pago"* hasta que el dueño fije el monto final en **Pedidos**. Una vez fijado `total_amount > 0`, `admin_approve_order_payment` lo aprueba y registra el asiento contable sin errores.
5. **Subida del comprobante tras creación atómica y recuperación ante fallo de red:**
   - Como la política RLS de Storage `vouchers_customer_insert_own` exige que `orders` exista con `(customer_user_id, tracking_token)`, `customerCreateOrder` sube el blob ya pre-validado a `vouchers/<tracking_token>/voucher-<ts>.<ext>` y ejecuta `PATCH orders?id=eq.<order_id>` con `{ voucher_path, payment_status: 'pending', payment_method, operation_number, unread_admin: true }`.
   - Si ocurriera un corte de red exclusivamente durante el upload/PATCH posterior al RPC: el pedido ya quedó creado atómicamente con todos sus ítems; `customerCreateOrder` devuelve `{ code, trackingToken, orderId, voucherUploaded: false }`, `CheckoutPageClient` limpia el carrito y redirige a `/pedido/<code>?voucher_retry=1#token=<trackingToken>` (evitando que el usuario reenvíe `/checkout` y duplique el pedido), donde `/pedido/[code]` muestra una alerta ámbar inline invitándole a subir su captura en el formulario ya habilitado.

### 3.2 Bloque 2 — Superficie `anon`, `/admin` y Advisors de Supabase (`[A-02]` parte rápida, `[A-08]`)

1. **Bloqueo de creación `anon` de pedidos:**
   - Se eliminan las políticas RLS `orders_guest_insert` y `order_items_guest_insert_own` para el rol `anon`, así como el código muerto `createGuestOrder`, `SavedGuestOrderRef`, `recentOrders` y `saveGuestOrderRef`.
   - Se conservan (y documentan) las políticas `anon` estrictamente acotadas por `x-order-token` para enlaces compartidos `/pedido/[code]` (detalle exacto en sección 4.1.2).
2. **Hardening rápido de `/admin`:**
   - `manifest.ts` deja de listar `/admin` en `shortcuts` (solo quedan `/catalogo` y `/cuenta`).
   - `AdminLogin.tsx` elimina la pestaña *"Primera vez"* y el auto-registro abierto; `signUpAdminAccount` se elimina de `supabase.ts`.
   - `verifyIsAdmin(accessToken)` decodifica el claim `email` del JWT y exige coincidencia exacta (case-insensitive) contra la fila devuelta por `admin_users?select=email`.
3. **Limpieza de Supabase Performance Advisors:**
   - Índice de cobertura `idx_site_feedback_user_id` en `public.site_feedback (user_id)`.
   - Corrección de `auth_rls_initplan` en `trusted_mfa_devices_insert_own` manteniendo 100 % la exigencia `aal2` de Fase 0.
   - Consolidación de las 7 advertencias `multiple_permissive_policies` para `authenticated` en `public.orders`, `public.order_items` y `public.order_messages` fusionando las políticas de `admin` y `customer` en una única política por acción (`SELECT`, `INSERT`, `UPDATE`, `DELETE`) usando `(SELECT public.is_admin())` y `(SELECT auth.uid())`.

### 3.3 Bloque 3 — Privacidad de token, validación de entradas/imágenes y CSP/Auth (`[A-03]`, `[A-06]`, `[A-07]`, `[M-06]`)

1. **Privacidad en `/pedido/[code]` (`[A-03]`):**
   - Cabeceras dedicadas en `next.config.ts` para `/pedido/:path*`: `Referrer-Policy: no-referrer` y `X-Robots-Tag: noindex, nofollow, noarchive`.
   - **Estrategia aprobada (Decisión 1A):** Todos los enlaces internos nuevos apuntan a `/pedido/${code}#token=${trackingToken}` (el fragmento `#` jamás viaja en peticiones HTTP ni logs de servidor). `/pedido/[code]` lee primero `window.location.hash` y mantiene fallback retrocompatible para enlaces antiguos `?token=<uuid>`, limpiando el querystring con `window.history.replaceState` hacia `#token=<uuid>`.
2. **Parámetros validados y codificados (`[A-06]`):**
   - Todas las funciones de `frontend/lib/supabase.ts` y `/pedido/[code]/page.tsx` validan UUIDs con `isValidUuid` y codifican con `encodeURIComponent`.
   - `getSignedVoucherUrl` valida `voucherPath` con regex estricto `<uuid>/<filename>` (rechazando `..`, `//`, `\`) y exige `data.signedURL.startsWith('/') && !data.signedURL.startsWith('//')`.
3. **Imágenes estrictas sin bypass (`[A-07]`):**
   - PNG exige los 8 bytes completos (`89 50 4E 47 0D 0A 1A 0A`).
   - HEIC/HEIF exige `ftyp` + brand exacto (`heic`, `heix`, `hevc`, `hevx`, `mif1`, `msf1`), rechazando MP4/MOV/M4A/3GP.
   - Todas las imágenes válidas (JPG, PNG, WebP y HEIC) pasan por decodificación y recodificación obligatoria en `<canvas>` (eliminando la exención `<= 220 KB` para purgar EXIF/GPS/políglotas y sin fallback jamás al archivo crudo):
     - Si `decode_failed` ocurre sobre un archivo `image/heic` (p. ej. navegadores de escritorio/Android que no decodifican HEIC en `<canvas>`), se rechaza con mensaje claro en español: *"Tu navegador no puede procesar fotos HEIC directamente. Toma una captura o guárdala en JPG, PNG o WebP e intenta nuevamente."*
     - Si `decode_failed` ocurre sobre JPG/PNG/WebP corrupto o políglota, se rechaza con mensaje claro en español: *"La imagen está dañada o no es válida. Sube una captura real en JPG, PNG o WebP."*
   - El selector de archivo en `/pedido/[code]/page.tsx` valida `<= 5 MB` inmediatamente al seleccionar.
4. **CSP exacto, `allowedDevOrigins`, `image_url` y errores Auth (`[M-06]`):**
   - `next.config.ts` deriva `https://<host>` y `wss://<host>` desde `NEXT_PUBLIC_SUPABASE_URL` (sin wildcard `*.supabase.co`), añade `upgrade-insecure-requests` en producción y elimina `'192.168.0.4'` fijo leyendo `DEV_ALLOWED_ORIGINS` opcional.
   - `translateAuthError` y los endpoints MFA nunca devuelven cadenas crudas en inglés de GoTrue.
   - `order_items.image_url` se fija server-side desde `public.products.imagen` y se sanitiza defensivamente en `CuentaPortal.tsx` para aceptar solo `/images/...`.

---

## 4. Contracts (Data, API, Schema, UI)

### 4.1 Database / Supabase Schema, Migrations & RLS

**Esquema real verificado contra `hyrpcesnhclpnhjjipus`:**
- `public.products` **NO** posee columna `activo`. Sus columnas reales son: `id` (`text` PK), `nombre`, `categoria`, `categoria_etiqueta`, `subtitulo`, `resumen`, `dato_clave`, `precio_referencial` (`numeric` nullable), `unidad_medida` (`text`), `disponibilidad` (`text` CHECK `DISPONIBLE | BAJO_PEDIDO | AGOTADO`), `stock_cantidad` (`integer >= 0`), `destacado`, `solo_destacado`, `imagen` (`text` nullable — los 9 productos reales tienen rutas `/images/...`), `object_position`, `sort_order`, `updated_at`.
- Última migración aplicada en `supabase/migrations/`: `20261229025624_atomic_payment_approval_and_ledger_unique.sql`.

Se aplicarán **2 migraciones forward-only** en orden estricto:

---

#### 4.1.1 Migración 1 (`<ts>_atomic_create_customer_order_and_availability.sql`) — `[A-04]`, `[M-03]`, `[M-06]`

1. **Actualizar `public.orders_protect_client_columns()`:**
   - Respetar `current_setting('app.creating_order', true) = '1'` además de `current_setting('app.recalculating_total', true) = '1'` (ambas variables locales de transacción fijadas únicamente por funciones `SECURITY DEFINER`), preservando íntegramente la lógica de re-subida `observed` y todas las columnas inmutables de Fase 0 (`agency_receipt_path`, `observation_reason`, etc.).
   - `REVOKE ALL ON FUNCTION public.orders_protect_client_columns() FROM PUBLIC, anon, authenticated;`

2. **Actualizar `public.order_items_enforce_server_price()`:**
   - Para no-admin (`v_role IN ('anon', 'authenticated') AND NOT public.is_admin()`):
     - Si `NEW.product_id IS NULL` o no existe en `public.products` o `v_prod.disponibilidad = 'AGOTADO'`: lanzar `RAISE EXCEPTION 'product_unavailable: El producto seleccionado ya no está disponible o se encuentra agotado.' USING ERRCODE = 'P0001';`
     - Fijar desde servidor:
       ```sql
       NEW.product_name := v_prod.nombre;
       NEW.unit_price := v_prod.precio_referencial;
       NEW.unit_label := v_prod.unidad_medida;
       NEW.image_url := v_prod.imagen;
       ```
   - `REVOKE ALL ON FUNCTION public.order_items_enforce_server_price() FROM PUBLIC, anon, authenticated;`

3. **Actualizar `public.order_items_recalculate_order_total()`:**
   - Si `current_setting('app.creating_order', true) = '1'`, retornar `NULL` inmediatamente (evita recálculos redundantes fila por fila y evita sobrescribir `payment_status` decidido por `create_customer_order`).
   - En ejecuciones fuera del RPC (defensa en profundidad): preservar `payment_status = 'pending'` cuando el pedido tiene ítems cotizables (`v_has_unpriced`) **y** ya cuenta con `voucher_path IS NOT NULL` o `(payment_status = 'pending' AND payment_method IN ('YAPE', 'TRANSFERENCIA'))`:
     ```sql
     UPDATE public.orders
     SET
       total_amount = CASE
         WHEN v_item_count = 0 OR v_has_unpriced THEN NULL
         ELSE v_sum
       END,
       payment_status = CASE
         WHEN v_item_count = 0 THEN 'quote_requested'
         WHEN v_has_unpriced THEN
           CASE
             WHEN voucher_path IS NOT NULL
               OR (payment_status = 'pending' AND payment_method IN ('YAPE', 'TRANSFERENCIA'))
               THEN 'pending'
             ELSE 'quote_requested'
           END
         WHEN payment_status = 'quote_requested' AND payment_method IN ('YAPE', 'TRANSFERENCIA') THEN 'pending'
         ELSE payment_status
       END
     WHERE id = v_order_id;
     ```
   - `REVOKE ALL ON FUNCTION public.order_items_recalculate_order_total() FROM PUBLIC, anon, authenticated;`

4. **Crear RPC transaccional `public.create_customer_order(...)`:**
   ```sql
   CREATE OR REPLACE FUNCTION public.create_customer_order(
     p_client_name text,
     p_client_phone text,
     p_client_address text,
     p_delivery_method text,
     p_payment_method text,
     p_client_note text DEFAULT '',
     p_operation_number text DEFAULT NULL,
     p_pay_now boolean DEFAULT false,
     p_items jsonb DEFAULT '[]'::jsonb
   )
   RETURNS jsonb
   LANGUAGE plpgsql
   SECURITY DEFINER
   SET search_path = ''
   AS $$
   DECLARE
     v_uid uuid;
     v_client_name text;
     v_client_phone text;
     v_client_address text;
     v_delivery_method text;
     v_payment_method text;
     v_client_note text;
     v_operation_number text;
     v_pay_now boolean;
     v_item jsonb;
     v_product_id text;
     v_variant_label text;
     v_qty_text text;
     v_qty integer;
     v_prod record;
     v_has_unpriced boolean := false;
     v_sum numeric(12, 2) := 0;
     v_total_amount numeric(12, 2);
     v_payment_status text;
     v_order public.orders%ROWTYPE;
   BEGIN
     v_uid := auth.uid();
     IF v_uid IS NULL THEN
       RAISE EXCEPTION 'auth_required: Inicia sesión con tu cuenta para registrar tu pedido.'
         USING ERRCODE = '42501';
     END IF;

     v_client_name := btrim(coalesce(p_client_name, ''));
     v_client_phone := btrim(coalesce(p_client_phone, ''));
     v_client_address := left(btrim(coalesce(p_client_address, '')), 300);
     v_delivery_method := btrim(coalesce(p_delivery_method, ''));
     v_payment_method := btrim(coalesce(p_payment_method, ''));
     v_client_note := left(btrim(coalesce(p_client_note, '')), 2000);
     v_operation_number := nullif(left(btrim(coalesce(p_operation_number, '')), 60), '');
     v_pay_now := coalesce(p_pay_now, false);

     IF char_length(v_client_name) < 2 OR char_length(v_client_name) > 120 THEN
       RAISE EXCEPTION 'invalid_order_input: Ingresa tu nombre completo válido.'
         USING ERRCODE = 'P0001';
     END IF;

     IF char_length(regexp_replace(v_client_phone, '[^0-9]', '', 'g')) < 6
       OR char_length(v_client_phone) > 30
     THEN
       RAISE EXCEPTION 'invalid_order_input: Ingresa un número de teléfono válido.'
         USING ERRCODE = 'P0001';
     END IF;

     IF v_delivery_method NOT IN ('ESTABLECIMIENTO', 'ETSA', 'FRAMEL') THEN
       RAISE EXCEPTION 'invalid_order_input: Modalidad de entrega no válida.'
         USING ERRCODE = 'P0001';
     END IF;

     IF v_delivery_method IN ('ETSA', 'FRAMEL') AND char_length(v_client_address) < 4 THEN
       RAISE EXCEPTION 'invalid_order_input: Indica la ciudad y agencia de recojo para el envío.'
         USING ERRCODE = 'P0001';
     END IF;

     IF v_payment_method NOT IN ('YAPE', 'TRANSFERENCIA', 'POR_DEFINIR') THEN
       RAISE EXCEPTION 'invalid_order_input: Método de pago no válido.'
         USING ERRCODE = 'P0001';
     END IF;

     IF p_items IS NULL
       OR jsonb_typeof(p_items) <> 'array'
       OR jsonb_array_length(p_items) < 1
       OR jsonb_array_length(p_items) > 50
     THEN
       RAISE EXCEPTION 'invalid_order_items: Tu carrito debe tener entre 1 y 50 productos válidos.'
         USING ERRCODE = 'P0001';
     END IF;

     -- Primera pasada: validar cada producto, disponibilidad y calcular total en servidor
     FOR v_item IN SELECT value FROM jsonb_array_elements(p_items)
     LOOP
       IF jsonb_typeof(v_item) <> 'object' THEN
         RAISE EXCEPTION 'invalid_order_items: Formato de producto no válido.'
           USING ERRCODE = 'P0001';
       END IF;

       v_product_id := btrim(coalesce(v_item ->> 'product_id', ''));
       v_qty_text := btrim(coalesce(v_item ->> 'quantity', ''));

       IF v_product_id = '' OR v_qty_text !~ '^[0-9]+$' THEN
         RAISE EXCEPTION 'invalid_order_items: Revisa los productos y cantidades del carrito.'
           USING ERRCODE = 'P0001';
       END IF;

       v_qty := v_qty_text::integer;
       IF v_qty < 1 OR v_qty > 300 THEN
         RAISE EXCEPTION 'invalid_order_items: La cantidad por producto debe estar entre 1 y 300.'
           USING ERRCODE = 'P0001';
       END IF;

       SELECT id, nombre, precio_referencial, unidad_medida, disponibilidad, imagen
       INTO v_prod
       FROM public.products
       WHERE id = v_product_id;

       IF NOT FOUND THEN
         RAISE EXCEPTION 'product_unavailable: Uno de los productos de tu carrito ya no existe en el catálogo.'
           USING ERRCODE = 'P0001';
       END IF;

       IF v_prod.disponibilidad = 'AGOTADO' THEN
         RAISE EXCEPTION 'product_unavailable: "%" se encuentra agotado en este momento. Quítalo del carrito para continuar.', v_prod.nombre
           USING ERRCODE = 'P0001';
       END IF;

       IF v_prod.precio_referencial IS NULL THEN
         v_has_unpriced := true;
       ELSE
         v_sum := v_sum + (v_prod.precio_referencial * v_qty);
       END IF;
     END LOOP;

     v_total_amount := CASE WHEN v_has_unpriced THEN NULL ELSE v_sum END;

     IF v_payment_method = 'POR_DEFINIR' THEN
       v_payment_status := 'quote_requested';
     ELSIF NOT v_has_unpriced THEN
       v_payment_status := 'pending';
     ELSIF v_pay_now THEN
       v_payment_status := 'pending';
     ELSE
       v_payment_status := 'quote_requested';
       v_payment_method := 'POR_DEFINIR';
     END IF;

     PERFORM set_config('app.creating_order', '1', true);

     INSERT INTO public.orders (
       customer_user_id,
       client_name,
       client_phone,
       client_address,
       delivery_method,
       payment_method,
       payment_status,
       order_status,
       total_amount,
       operation_number,
       client_note,
       unread_admin
     )
     VALUES (
       v_uid,
       v_client_name,
       v_client_phone,
       v_client_address,
       v_delivery_method,
       v_payment_method,
       v_payment_status,
       'new',
       v_total_amount,
       CASE WHEN v_payment_status = 'pending' THEN v_operation_number ELSE NULL END,
       v_client_note,
       true
     )
     RETURNING * INTO v_order;

     -- Segunda pasada: insertar order_items con metadatos 100% server-side
     FOR v_item IN SELECT value FROM jsonb_array_elements(p_items)
     LOOP
       v_product_id := btrim(coalesce(v_item ->> 'product_id', ''));
       v_variant_label := left(btrim(coalesce(v_item ->> 'variant_label', '')), 120);
       v_qty := (btrim(coalesce(v_item ->> 'quantity', '0')))::integer;

       SELECT nombre, precio_referencial, unidad_medida, imagen
       INTO v_prod
       FROM public.products
       WHERE id = v_product_id;

       INSERT INTO public.order_items (
         order_id,
         product_id,
         product_name,
         variant_label,
         quantity,
         unit_label,
         unit_price,
         image_url
       )
       VALUES (
         v_order.id,
         v_product_id,
         v_prod.nombre,
         v_variant_label,
         v_qty,
         v_prod.unidad_medida,
         v_prod.precio_referencial,
         v_prod.imagen
       );
     END LOOP;

     IF v_client_note <> '' THEN
       INSERT INTO public.order_messages (
         order_id,
         sender,
         body,
         read_by_admin
       )
       VALUES (
         v_order.id,
         'client',
         v_client_note,
         false
       );
     END IF;

     INSERT INTO public.customer_notifications (
       user_id,
       order_id,
       order_code,
       kind,
       title,
       body,
       is_read
     )
     VALUES (
       v_uid,
       v_order.id,
       v_order.code,
       'order_created',
       'Pedido #' || v_order.code || ' registrado',
       CASE
         WHEN v_payment_status = 'pending'
           THEN 'Tu pedido fue recibido. Validaremos tu pago apenas recibamos la captura.'
         ELSE 'Tu solicitud fue recibida por Granja Jara. Revisa aquí los avisos y mensajes.'
       END,
       false
     );

     PERFORM set_config('app.creating_order', '0', true);

     RETURN jsonb_build_object(
       'order_id', v_order.id,
       'code', v_order.code,
       'tracking_token', v_order.tracking_token,
       'payment_status', v_order.payment_status,
       'total_amount', v_order.total_amount
     );
   END;
   $$;

   REVOKE ALL ON FUNCTION public.create_customer_order(text, text, text, text, text, text, text, boolean, jsonb) FROM PUBLIC, anon;
   GRANT EXECUTE ON FUNCTION public.create_customer_order(text, text, text, text, text, text, text, boolean, jsonb) TO authenticated, service_role;
   ```

   **Códigos de error estandarizados del RPC (`create_customer_order`):**
   - `42501` — `auth_required:` (sin `auth.uid()`)
   - `P0001` — `invalid_order_input:` (nombre, teléfono, dirección o método de entrega/pago inválido)
   - `P0001` — `invalid_order_items:` (carrito vacío, > 50 líneas o cantidad fuera de `1..300`)
   - `P0001` — `product_unavailable:` (producto inexistente o `disponibilidad = 'AGOTADO'`)
   - `P0001` — `rate_limit_orders:` (disparado por trigger `trg_orders_rate_limit` al insertar en `public.orders`)

---

#### 4.1.2 Migración 2 (`<ts>_retire_anon_order_insert_and_consolidate_rls_advisors.sql`) — `[A-08]`

##### A. Auditoría explícita de políticas `anon` (qué se elimina vs qué se conserva y por qué)

*Hallazgo clave verificado en `frontend/app/pedido/[code]/page.tsx` y `frontend/lib/supabase.ts`:* las funciones `fetchGuestOrder`, `uploadGuestVoucher` y `sendGuestMessage` consultan PostgREST y Storage con la publishable key (`anon`) + cabecera `x-order-token` (sin requerir sesión iniciada), de modo que cualquier cliente puede abrir su enlace de seguimiento desde WhatsApp o navegador externo.

| Tabla | Política `anon` actual | Acción | Justificación |
| --- | --- | :---: | --- |
| `public.orders` | `orders_guest_insert` (`INSERT`) | **ELIMINAR** | `/checkout` exige cuenta (`auth.uid()`). Mantener `INSERT` para `anon` permite crear pedidos spam ilimitados rotando teléfonos aleatorios. |
| `public.order_items` | `order_items_guest_insert_own` (`INSERT`) | **ELIMINAR** | Código muerto tras retirar `createGuestOrder` y `orders_guest_insert`. |
| `public.orders` | `orders_guest_select_own` (`SELECT`) | **CONSERVAR** | Permite seguimiento en `/pedido/[code]` con `tracking_token` (UUID v4 122 bits) sin login. |
| `public.orders` | `orders_guest_update_voucher` (`UPDATE`) | **CONSERVAR** | Permite subir/re-subir comprobante (tras cotización lista o pago `observed`) desde `/pedido/[code]` con `x-order-token`, protegido por `orders_protect_client_columns`. |
| `public.order_items` | `order_items_guest_select_own` (`SELECT`) | **CONSERVAR** | Muestra los productos del pedido en `/pedido/[code]` con `x-order-token`. |
| `public.order_messages` | `order_messages_guest_select_own` (`SELECT`) | **CONSERVAR** | Muestra el historial de mensajes del pedido en `/pedido/[code]`. |
| `public.order_messages` | `order_messages_guest_insert_own` (`INSERT`) | **CONSERVAR** | Permite enviar mensajes de cliente desde `/pedido/[code]` (sujeto a `sender = 'client'`, `read_by_admin = false` y rate limit 15 msgs/5 min). |
| `storage.objects` | `vouchers_guest_select_own` (`SELECT`) | **CONSERVAR** | Firma URLs temporales del comprobante y boleta de agencia en `/pedido/[code]`. |
| `storage.objects` | `vouchers_guest_insert_own` (`INSERT`) | **CONSERVAR** | Permite subir/re-subir comprobante desde `/pedido/[code]` únicamente en la carpeta `<tracking_token>/` de un pedido existente cuyo token coincida con `x-order-token`. |
| `storage.objects` | `vouchers_guest_update_own` (`UPDATE`) | **CONSERVAR** | Necesaria junto a `x-upsert: true` en re-subida de comprobantes desde `/pedido/[code]`. |

*(Confirmado en Decisión 2A: se eliminan `orders_guest_insert` y `order_items_guest_insert_own` y se conservan las 8 políticas `anon` de seguimiento/re-subida/chat acotadas por `x-order-token`.)*

##### B. SQL exacto de Migración 2

1. **Retirar `INSERT` de `anon` en pedidos e ítems:**
   ```sql
   DROP POLICY IF EXISTS orders_guest_insert ON public.orders;
   DROP POLICY IF EXISTS order_items_guest_insert_own ON public.order_items;
   ```
2. **Índice FK faltante en `public.site_feedback` (resuelve `unindexed_foreign_keys`):**
   ```sql
   CREATE INDEX IF NOT EXISTS idx_site_feedback_user_id
     ON public.site_feedback (user_id);
   ```
3. **Corregir `auth_rls_initplan` en `public.trusted_mfa_devices` (preservando 100 % `aal2` de Fase 0):**
   ```sql
   DROP POLICY IF EXISTS trusted_mfa_devices_insert_own ON public.trusted_mfa_devices;
   CREATE POLICY trusted_mfa_devices_insert_own
     ON public.trusted_mfa_devices
     FOR INSERT
     TO authenticated
     WITH CHECK (
       user_id = (SELECT auth.uid())
       AND ((SELECT auth.jwt()) ->> 'aal') = 'aal2'
     );
   ```
4. **Consolidar las 7 advertencias `multiple_permissive_policies` para `authenticated`** (preservando 100 % `public.is_admin()` con `aal2`, reglas de `observed` y acceso de dueño):
   - **`public.orders`:**
     ```sql
     DROP POLICY IF EXISTS orders_admin_select ON public.orders;
     DROP POLICY IF EXISTS orders_customer_select_own ON public.orders;
     CREATE POLICY orders_authenticated_select
       ON public.orders
       FOR SELECT
       TO authenticated
       USING (
         (SELECT public.is_admin())
         OR (SELECT auth.uid()) = customer_user_id
       );

     DROP POLICY IF EXISTS orders_admin_insert ON public.orders;
     DROP POLICY IF EXISTS orders_customer_insert_own ON public.orders;
     CREATE POLICY orders_authenticated_insert
       ON public.orders
       FOR INSERT
       TO authenticated
       WITH CHECK (
         (SELECT public.is_admin())
         OR (
           (SELECT auth.uid()) = customer_user_id
           AND payment_status = ANY (ARRAY['quote_requested'::text, 'pending'::text])
           AND order_status = 'new'::text
         )
       );

     DROP POLICY IF EXISTS orders_admin_update ON public.orders;
     DROP POLICY IF EXISTS orders_customer_update_own_voucher ON public.orders;
     CREATE POLICY orders_authenticated_update
       ON public.orders
       FOR UPDATE
       TO authenticated
       USING (
         (SELECT public.is_admin())
         OR (
           (SELECT auth.uid()) = customer_user_id
           AND payment_status = ANY (ARRAY['quote_requested'::text, 'pending'::text, 'observed'::text])
           AND order_status = 'new'::text
         )
       )
       WITH CHECK (
         (SELECT public.is_admin())
         OR (
           (SELECT auth.uid()) = customer_user_id
           AND payment_status = ANY (ARRAY['quote_requested'::text, 'pending'::text])
           AND order_status = 'new'::text
         )
       );
     -- Se mantiene intacta orders_admin_delete (FOR DELETE TO authenticated)
     ```
   - **`public.order_items`:**
     ```sql
     DROP POLICY IF EXISTS order_items_admin_all ON public.order_items;
     DROP POLICY IF EXISTS order_items_customer_select_own ON public.order_items;
     DROP POLICY IF EXISTS order_items_customer_insert_own ON public.order_items;

     CREATE POLICY order_items_authenticated_select
       ON public.order_items
       FOR SELECT
       TO authenticated
       USING (
         (SELECT public.is_admin())
         OR EXISTS (
           SELECT 1
           FROM public.orders o
           WHERE o.id = order_items.order_id
             AND o.customer_user_id = (SELECT auth.uid())
         )
       );

     CREATE POLICY order_items_authenticated_insert
       ON public.order_items
       FOR INSERT
       TO authenticated
       WITH CHECK (
         (SELECT public.is_admin())
         OR EXISTS (
           SELECT 1
           FROM public.orders o
           WHERE o.id = order_items.order_id
             AND o.customer_user_id = (SELECT auth.uid())
         )
       );

     CREATE POLICY order_items_admin_update
       ON public.order_items
       FOR UPDATE
       TO authenticated
       USING ((SELECT public.is_admin()))
       WITH CHECK ((SELECT public.is_admin()));

     CREATE POLICY order_items_admin_delete
       ON public.order_items
       FOR DELETE
       TO authenticated
       USING ((SELECT public.is_admin()));
     ```
   - **`public.order_messages`:**
     ```sql
     DROP POLICY IF EXISTS order_messages_admin_all ON public.order_messages;
     DROP POLICY IF EXISTS order_messages_customer_select_own ON public.order_messages;
     DROP POLICY IF EXISTS order_messages_customer_insert_own ON public.order_messages;

     CREATE POLICY order_messages_authenticated_select
       ON public.order_messages
       FOR SELECT
       TO authenticated
       USING (
         (SELECT public.is_admin())
         OR EXISTS (
           SELECT 1
           FROM public.orders o
           WHERE o.id = order_messages.order_id
             AND o.customer_user_id = (SELECT auth.uid())
         )
       );

     CREATE POLICY order_messages_authenticated_insert
       ON public.order_messages
       FOR INSERT
       TO authenticated
       WITH CHECK (
         (SELECT public.is_admin())
         OR (
           sender = 'client'::text
           AND EXISTS (
             SELECT 1
             FROM public.orders o
             WHERE o.id = order_messages.order_id
               AND o.customer_user_id = (SELECT auth.uid())
           )
         )
       );

     CREATE POLICY order_messages_admin_update
       ON public.order_messages
       FOR UPDATE
       TO authenticated
       USING ((SELECT public.is_admin()))
       WITH CHECK ((SELECT public.is_admin()));

     CREATE POLICY order_messages_admin_delete
       ON public.order_messages
       FOR DELETE
       TO authenticated
       USING ((SELECT public.is_admin()));
     ```

##### C. Acción operativa manual en Supabase Dashboard (fuera de SQL)
- **`auth_leaked_password_protection`:** En Supabase Dashboard (`hyrpcesnhclpnhjjipus`) → *Authentication → Attack Protection*, habilitar **"Prevent use of leaked passwords"** (verificación contra HaveIBeenPwned; disponible en plan elegible de Supabase, no editable por migración SQL).
- **`authenticated_security_definer_function_executable`:** Aviso informativo esperado para `is_admin()`, `admin_get_storage_usage()`, `admin_approve_order_payment()` y `create_customer_order()`; todas validan `public.is_admin()` o `auth.uid()` internamente con `SET search_path = ''` y `REVOKE ALL FROM PUBLIC, anon`.

---

### 4.2 API & Frontend Contracts (`frontend/`)

| Archivo | Cambios exactos | Hallazgos |
| --- | --- | --- |
| `frontend/next.config.ts` | 1. Parsear `process.env.NEXT_PUBLIC_SUPABASE_URL` con `new URL(...)` para construir `supabaseOrigin` (`https://<host>`) y `supabaseWsOrigin` (`wss://<host>`), eliminando wildcards `https://*.supabase.co` y `wss://*.supabase.co` de `img-src` y `connect-src`.<br>2. Añadir `"upgrade-insecure-requests"` al CSP cuando `!isDev`.<br>3. Reemplazar `allowedDevOrigins: ['192.168.0.4', 'localhost:3000']` por `['localhost:3000', ...parseDevAllowedOrigins(process.env.DEV_ALLOWED_ORIGINS)]`.<br>4. Añadir bloque de cabeceras específico para `source: '/pedido/:path*'` (tras `/(.*)`) con `Referrer-Policy: no-referrer` y `X-Robots-Tag: noindex, nofollow, noarchive`. | `[A-03]`, `[M-06]` |
| `frontend/app/manifest.ts` | Eliminar el shortcut `{ name: 'Panel administrativo', short_name: 'Admin', url: '/admin' }`. | `[A-02]` |
| `frontend/lib/types.ts` | 1. Añadir `disponibilidad?: EstadoDisponibilidad` a `CartItem`.<br>2. Eliminar la interfaz muerta `SavedGuestOrderRef`.<br>3. Exportar `CreateCustomerOrderResult` (`{ code: string; trackingToken: string; orderId: string; paymentStatus: PaymentStatus; totalAmount: number | null; voucherUploaded: boolean; voucherError?: string }`). | `[A-04]`, `[A-08]`, `[M-03]` |
| `frontend/lib/supabase.ts` | 1. **Helpers `[A-06]`:** Exportar `isValidUuid(v)`, helpers `assertValidUuid(v, label)` y `assertValidVoucherPath(path)` (`/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\/[a-z0-9._-]+$/i`, rechazando `..`, `//`, `\`). Aplicar `assertValidUuid` + `encodeURIComponent` en **todas** las interpolaciones PostgREST, Storage y Auth (`orderId`, `entryId`, `factorId`, `userId`, `productId`, `trackingToken`, `id`, `itemId`, `customerUserId`). En `getSignedVoucherUrl`: validar `voucherPath`, codificar cada segmento y validar `data.signedURL.startsWith('/') && !data.signedURL.startsWith('//')`.<br>2. **Imágenes `[A-07]`:** En `validateImageMagicBytes`: validar `file.size > 0 && <= 5 MB`, 8 bytes completos de PNG (`89 50 4E 47 0D 0A 1A 0A`), y major brands exactos de HEIC/HEIF (`heic`, `heix`, `hevc`, `hevx`, `mif1`, `msf1`) tras `ftyp` en bytes 8–11. En `compressVoucherImage`: recodificar **siempre** vía `<canvas>` (quitar exención `<= 220 KB` y la omisión cruda de HEIC) y **lanzar error sin fallback al crudo** ante `decode_failed` / `!ctx` / blob inválido; cuando el MIME detectado sea `image/heic` y falle `decode_failed`, devolver el mensaje claro en español pidiendo JPG, PNG o WebP. Exportar helper interno `prepareVoucherUpload(file)` usado antes del RPC.<br>3. **Auth & Admin `[A-02]`, `[M-06]`:** Eliminar `signUpAdminAccount` y `createGuestOrder`. Renombrar `CreateGuestOrderInput` → `CreateCustomerOrderInput` (añadiendo `payNow?: boolean`). Endurecer `verifyIsAdmin(accessToken)` comparando el claim `email` del JWT (`getJwtEmail`) contra las filas de `admin_users`. Endurecer `translateAuthError(raw, fallback)` para que **jamás** devuelva `raw` crudo en inglés de GoTrue, y usarlo en `authEnrollTotp`, `authVerifyTotp` y `authUnenrollFactor`.<br>4. **Pedidos atómicos `[A-04]`, `[M-03]`:** Reescribir `customerCreateOrder` para: (a) si hay `voucherFile` y `paymentMethod !== 'POR_DEFINIR'`, ejecutar `prepareVoucherUpload(voucherFile)` antes del RPC; (b) invocar `rpc/create_customer_order`; (c) si hay voucher pre-validado, subirlo a Storage y ejecutar `PATCH orders` (si este paso falla por red, capturar y devolver `voucherUploaded: false, voucherError` en lugar de perder/duplicar el pedido); (d) actualizar `customer_profiles` en best-effort.<br>5. **Errores REST:** Añadir mapeo en `sanitizeRestError` para `product_unavailable:`, `invalid_order_input:`, `invalid_order_items:`, `auth_required:`. | `[A-02]`, `[A-04]`, `[A-06]`, `[A-07]`, `[A-08]`, `[M-03]`, `[M-06]` |
| `frontend/lib/cart-context.tsx` | 1. Eliminar estado/código muerto `recentOrders`, `saveGuestOrderRef`, `ORDERS_STORAGE_KEY`.<br>2. Exponer `hydrated: boolean` y `hasUnavailableItems: boolean`.<br>3. Reemplazar `syncPrices` por `syncCatalog(catalogById: Record<string, { unitPrice: number | null; disponibilidad: EstadoDisponibilidad }>)` que actualiza tanto precio como `disponibilidad` en `items`.<br>4. En `addItem`: aceptar `disponibilidad?: EstadoDisponibilidad` (rechazando no-op si es `'AGOTADO'`). | `[A-08]`, `[M-03]` |
| `frontend/components/tienda/CartDrawer.tsx` | 1. Al abrir el drawer con `items.length > 0`, invocar `fetchProducts()` y `syncCatalog(...)` (con cleanup de montaje).<br>2. Mostrar badge `"Agotado"` + aviso inline sobre ítems con `disponibilidad === 'AGOTADO'`.<br>3. Deshabilitar el botón hacia `/checkout` mientras `hasUnavailableItems` sea `true` mostrando indicación clara para quitar el producto agotado. | `[M-03]` |
| `frontend/components/tienda/CheckoutPageClient.tsx` | 1. Leer `hydrated`, `hasUnavailableItems` y `syncCatalog` de `useCart()`. Mientras `!hydrated`, renderizar skeleton de checkout (sin flash de carrito vacío).<br>2. En `useEffect` de `fetchProducts()`, sincronizar `unitPrice` y `disponibilidad` vía `syncCatalog`.<br>3. Marcar ítems `AGOTADO` en el resumen sticky con badge `"Agotado"` + acción rápida `"Quitar"`, agregar `'Quitar productos agotados del carrito'` a `missingRequirements` y bloquear el submit si `hasUnavailableItems`.<br>4. Pasar `payNow: effectivePaymentMethod !== 'POR_DEFINIR'` a `customerCreateOrder`.<br>5. Al completar `customerCreateOrder`: limpiar carrito y navegar a `/pedido/${result.code}${result.voucherUploaded ? '' : '?voucher_retry=1'}#token=${result.trackingToken}` *(o `?token=...` si en Decisión #1 se opta por querystring)*. | `[A-03]`, `[A-04]`, `[M-03]` |
| `frontend/components/admin/AdminLogin.tsx` | Eliminar la pestaña/selector *"Primera vez"*, el estado `mode`, `info`, el ícono `UserPlus` y el import/uso de `signUpAdminAccount`; mantener únicamente el acceso de administrador + reto 2FA TOTP. | `[A-02]` |
| `frontend/components/admin/AdminApp.tsx` y `AdminInicioView.tsx` | Alinear el cómputo de `pendingPaymentsCount` excluyendo explícitamente `o.order_status !== 'cancelled'` (`o.order_status !== 'cancelled' && o.payment_status === 'pending' && Boolean(o.voucher_path)`), garantizando conteo consistente para pedidos mixtos `forcePayNow`. | `[A-04]` |
| `frontend/components/admin/AdminPagosView.tsx` | Cuando `activeOrder.total_amount === null` (p. ej. pedido mixto `forcePayNow` con comprobante subido), mostrar además el subtotal referencial de ítems con precio fijo si existe (`fixedSubtotal > 0`) junto al aviso existente de definir el monto final en **Pedidos** antes de aprobar. | `[A-04]` |
| `frontend/components/cuenta/CuentaPortal.tsx` | 1. Añadir helper `toSafeLocalImageUrl(url)` que acepte únicamente rutas `/images/...` sin `..` ni `//` antes de renderizar `<img src={...}>` en la lista de ítems de cada pedido.<br>2. Actualizar los 2 `<Link href=...>` hacia `/pedido/[code]` para usar `#token=${order.tracking_token}` *(según Decisión #1)*. | `[A-03]`, `[M-06]` |
| `frontend/components/admin/AdminPedidosView.tsx` y `frontend/components/layout/ChatFloatWidget.tsx` | Actualizar sus enlaces hacia `/pedido/[code]` para usar `#token=${...}` *(según Decisión #1)*. | `[A-03]` |
| `frontend/app/pedido/[code]/page.tsx` | 1. Resolver `token` leyendo primero `window.location.hash` (`#token=<uuid>`) con fallback a `searchParams.get('token')`; si llegó por `?token=`, migrar la URL en sitio con `window.history.replaceState` hacia `#token=<uuid>` (sin violar `react-hooks/set-state-in-effect`). Validar `isValidUuid(token)` antes de consultar.<br>2. Mostrar aviso ámbar recuperable si `searchParams.get('voucher_retry') === '1'` y `!order.voucher_path`.<br>3. Corregir `isQuotePending` y `canUploadVoucher` para pedidos mixtos `forcePayNow`: `isQuotePending = order.order_status !== 'cancelled' && order.payment_status === 'quote_requested' && !order.voucher_path`; mostrar estado claro *"Comprobante recibido · En validación"* cuando haya `voucher_path` y `total_amount === null`.<br>4. Validar tamaño `<= 5 MB` inmediatamente en `onChange` del `<input type="file">` mostrando error inline `uploadError` y limpiando el input. | `[A-03]`, `[A-04]`, `[A-06]`, `[A-07]` |

---

### 4.3 UI / UX States & Accessibility

- **Loading:** `/checkout` muestra skeleton mientras `!hydrated` (sin flash de carrito vacío); `/pedido/[code]` conserva su skeleton inicial mientras resuelve token y carga el pedido.
- **Unavailable / Error:**
  - En `CartDrawer` y `CheckoutPageClient`, productos `AGOTADO` muestran badge rojo/piedra legible + botón *"Quitar"* con `aria-label` claro y bloquean el envío con alerta `role="status"` / `role="alert"`.
  - En `/pedido/[code]`, archivos > 5 MB o imágenes corruptas/MP4 muestran banner `role="alert"` inline sin desmontar la vista del pedido.
- **Mixed `forcePayNow` state:** En `/pedido/[code]` nunca coexisten el mensaje *"Aún no necesitas realizar ningún pago"* y una imagen de comprobante ya subida.
- **Responsive & Marca:** Cero emojis, solo íconos `lucide-react`, paleta oficial (`forest-900`, `yolk-500`, `cream-100`), sin overflow horizontal en `390×844` y `1280×800`, y `/admin` completamente aislado del shell público.

---

## 5. Edge Cases & Security Considerations

1. **Invariante de Fase 0 intacto (`aal2` y `observed`):**
   - La consolidación de políticas RLS en `orders`, `order_items`, `order_messages` y la corrección `auth_rls_initplan` en `trusted_mfa_devices_insert_own` conservan intactos `public.is_admin()` (`aal2` estricto cuando el admin tiene TOTP), el trigger `orders_protect_client_columns()` (re-subida `observed` limpia `observation_reason`), `support_messages_protect_update()` y `admin_approve_order_payment()`.
2. **Aislamiento de variables GUC (`app.creating_order`, `app.recalculating_total`):**
   - Se fijan únicamente dentro de funciones `SECURITY DEFINER` con `is_local = true` y se restablecen a `'0'` antes de retornar; un cliente PostgREST no puede inyectarlas en una petición REST directa.
3. **Resistencia ante bypass del RPC:**
   - Si un cliente autenticado llama directamente a `POST /rest/v1/order_items`, el trigger `order_items_enforce_server_price()` rechaza `product_id` inexistente o `AGOTADO` (`P0001`), fuerza `precio_referencial`/`unidad_medida`/`nombre` y sobrescribe `image_url` desde `public.products.imagen`.
4. **Concurrencia / cambio de stock entre carrito y submit:**
   - Si el dueño marca un producto `AGOTADO` mientras el cliente llena `/checkout`, el RPC `create_customer_order` aborta atómicamente con `product_unavailable:` y devuelve el mensaje sanitizado en español; no se crea pedido ni se sube archivo.
5. **No-degradación de errores de red en upload post-RPC:**
   - Al pre-validar/recodificar el voucher antes del RPC, el único fallo posible tras crear el pedido es un corte de red o timeout de Storage; en ese caso el pedido ya es válido y completo, y redirigir a `/pedido/<code>?voucher_retry=1#token=...` impide pedidos duplicados y permite reintentar la subida al instante.
6. **Compatibilidad HEIC en iOS y navegadores sin decodificador HEIC:**
   - La validación por major brand (`heic`, `heix`, `hevc`, `hevx`, `mif1`, `msf1`) bloquea videos `.mp4`/`.mov`/`.m4a` (`isom`, `mp41`, `mp42`, `qt  `, `M4A `). En Safari/iOS, `<canvas>` decodifica HEIC y lo recodifica como JPEG limpio (visible también en PC dentro de `AdminPagosView`). En navegadores que no decodifican HEIC en `<canvas>`, `decode_failed` rechaza sin fallback al archivo crudo y devuelve el mensaje claro en español pidiendo JPG, PNG o WebP.
7. **CSP en build sin `NEXT_PUBLIC_SUPABASE_URL`:**
   - Si `NEXT_PUBLIC_SUPABASE_URL` no está definida o es inválida en un entorno de build aislado, `next.config.ts` no debe lanzar excepción ni abrir `*.supabase.co`; emite directivas restrictivas a `'self'`.
8. **React 19 (`react-hooks/set-state-in-effect`):**
   - En `/pedido/[code]/page.tsx`, la lectura de `window.location.hash` debe evitar `setState` síncrono dentro de `useEffect` (usar inicialización controlada o `useSyncExternalStore` / callback asíncrono) para pasar `npm --prefix frontend run lint` sin desactivar reglas.

---

## 6. Measurable Acceptance Criteria

- [ ] **AC-01 (`[A-04]` RPC atómico):** `public.create_customer_order(...)` existe con `SECURITY DEFINER`, `SET search_path = ''`, ejecutable solo por `authenticated` y `service_role` (denegado a `anon`). Crea `orders` + `order_items` + `order_messages` (si hay nota) + `customer_notifications` (`order_created`) en una sola transacción; un fallo en cualquier ítem revierte toda la transacción dejando **0** filas huérfanas en `orders`.
- [ ] **AC-02 (`[M-03]` + `[M-06]` disponibilidad e `image_url` en servidor):** Enviar un ítem con `disponibilidad = 'AGOTADO'` o `product_id` inexistente al RPC (o por `INSERT` directo en `order_items`) falla con `P0001` (`product_unavailable:`). `order_items.product_name`, `unit_price`, `unit_label` e `image_url` provienen 100 % de `public.products` ignorando valores manipulados del cliente.
- [ ] **AC-03 (`[A-04]` caso mixto `forcePayNow` + compatibilidad `admin_approve_order_payment`):** Crear un pedido mixto (ítem precio fijo + ítem a cotizar) con `p_pay_now = true` y `payment_method = 'YAPE'` guarda `payment_status = 'pending'` y `total_amount = NULL` (no sobrescrito a `'quote_requested'`); tras adjuntar voucher aparece en `pendingPaymentsCount` de `AdminApp`/`AdminInicioView` y en `AdminPagosView` (`pendientes`), y en `/pedido/[code]` muestra el comprobante sin el texto *"Aún no necesitas realizar ningún pago"*. Además, invocar `public.admin_approve_order_payment(order_id)` mientras `total_amount IS NULL` rechaza controladamente con `P0001` (`invalid_order_amount:`) sin registrar montos nulos en `ledger_entries`, y tras fijar `total_amount > 0` aprueba e inserta 1 asiento contable válido.
- [ ] **AC-04 (`[M-03]` carrito y checkout UI):** En `CartDrawer` y `CheckoutPageClient`, un producto marcado `AGOTADO` se sincroniza en vivo, muestra badge *"Agotado"* y bloquea el avance/confirmación hasta quitarlo. `/checkout` muestra skeleton mientras `!hydrated` (sin flash de *"Tu carrito está vacío"*).
- [ ] **AC-05 (`[A-08]` superficie `anon` y código muerto):** `orders_guest_insert` y `order_items_guest_insert_own` eliminadas (`INSERT` en `orders`/`order_items` como `anon` falla con `42501`). `createGuestOrder`, `SavedGuestOrderRef`, `recentOrders` y `saveGuestOrderRef` eliminados del repositorio. Seguimiento, chat y re-subida en `/pedido/[code]` con `x-order-token` válido siguen funcionando.
- [ ] **AC-06 (`[A-02]` parte rápida):** `frontend/app/manifest.ts` no contiene `/admin`; `AdminLogin.tsx` no muestra pestaña *"Primera vez"* y `signUpAdminAccount` fue eliminada; `verifyIsAdmin(accessToken)` retorna `false` si el email devuelto por `admin_users` no coincide con el claim `email` del JWT.
- [ ] **AC-07 (`[A-08]` Supabase Performance Advisors):** Tras aplicar la Migración 2, `get_advisors(type: 'performance')` reporta **0** advertencias `multiple_permissive_policies`, **0** `auth_rls_initplan` y **0** `unindexed_foreign_keys` (`idx_site_feedback_user_id` creado), manteniendo intacta la exigencia `aal2` de `is_admin()` y `trusted_mfa_devices_insert_own`.
- [ ] **AC-08 (`[A-03]` privacidad `/pedido/[code]`):** `GET /pedido/<code_test>` responde con `Referrer-Policy: no-referrer` y `X-Robots-Tag: noindex, nofollow, noarchive`. Los enlaces nuevos generados usan `#token=<uuid>` *(si se confirma Opción A)* y los enlaces heredados `?token=<uuid>` cargan correctamente y se limpian a `#token=<uuid>` vía `history.replaceState`.
- [ ] **AC-09 (`[A-06]` validación UUID y `voucherPath`):** Todas las consultas PostgREST/Storage/Auth en `supabase.ts` validan UUIDs y usan `encodeURIComponent`. `getSignedVoucherUrl` rechaza rutas con `..`, segmentos extra o `signedURL` que no empiece por `'/'`.
- [ ] **AC-10 (`[A-07]` validación estricta de imágenes y `decode_failed` HEIC):** PNG truncado (4 bytes) y archivos MP4/MOV/M4A con header `ftypisom`/`ftypmp42`/`ftypqt  ` son rechazados antes de crear el pedido o subir a Storage; JPG/PNG/WebP `<= 220 KB` se recodifican en `<canvas>` eliminando EXIF; una imagen corrupta (`decode_failed`) se rechaza con error sin subir el archivo crudo; ante `decode_failed` sobre un archivo `image/heic` se devuelve un mensaje claro en español pidiendo JPG, PNG o WebP (sin fallback al crudo); `/pedido/[code]` rechaza archivos > 5 MB al seleccionarlos.
- [ ] **AC-11 (`[M-06]` CSP, `allowedDevOrigins`, `image_url` y Auth):** `next.config.ts` emite `img-src` y `connect-src` con el host exacto de `NEXT_PUBLIC_SUPABASE_URL` (sin `*.supabase.co`), incluye `upgrade-insecure-requests` en producción y no contiene `'192.168.0.4'`. `translateAuthError` y funciones MFA solo devuelven mensajes sanitizados en español. `CuentaPortal.tsx` solo renderiza `image_url` con prefijo seguro `/images/`.
- [ ] **AC-12 (Harness & Navegador):** `ai-eng verify --record` pasa completo (`typecheck`, `lint`, `build` = PASS) y la verificación en navegador (`390×844` y `1280×800`) en `/catalogo`, `/checkout`, `/cuenta`, `/pedido/[code]` y `/admin` arroja 0 errores de consola y 0 regresiones visuales.

---

## 7. Decisiones Aprobadas

- **2026-12-30 (Dueño):** Aprobada `.ai-eng/specs/audit-phase-1a/spec.md` con:
  - **1A (`[A-03]`):** Enlaces nuevos con fragmento `/pedido/[code]#token=<uuid>`, limpieza retrocompatible de `?token=` vía `history.replaceState` y cabeceras `Referrer-Policy: no-referrer` + `X-Robots-Tag: noindex, nofollow, noarchive`.
  - **2A (`[A-08]`):** Eliminar `orders_guest_insert` y `order_items_guest_insert_own` para `anon`, conservando las 8 políticas `anon` acotadas por `x-order-token` en `/pedido/[code]`.
  - **Verificaciones explícitas añadidas:** (1) Mensaje claro en español pidiendo JPG, PNG o WebP ante `decode_failed` en HEIC (cero fallback a archivo crudo); (2) Verificación explícita de que `admin_approve_order_payment` rechaza controladamente con `P0001` (`invalid_order_amount:`) y 0 filas en `ledger_entries` cuando un pedido mixto `forcePayNow` tiene `total_amount = NULL`.
