# Spec: Remediación Fase 0 — Seguridad Crítica y Bugs Rotos en Producción (`audit-phase-0`)

- **Slug:** `audit-phase-0`
- **Created:** 2026-12-29
- **Status:** Verified
- **Approved Decision:** **Opción B (`[C-02]`)** — `aal2` estricto en `/admin` (nativo de Supabase, sin cabecera custom `x-mfa-device-token`), retirando el checkbox de 30 días en `AdminLogin.tsx`, y exigiendo `aal2` en `public.is_admin()` únicamente cuando el admin tenga un factor TOTP `verified` en `auth.mfa_factors`.
- **Source Audit:** Informe de Auditoría Integral (`dev` @ `804d1cb`) — Fase 0
- **Target Branch:** `dev` (preview Vercel; **prohibido** empujar a `main` sin aprobación explícita del dueño)

---

## 1. Problem & Goal

La auditoría integral sobre el repositorio (`frontend/`) y el proyecto real de Supabase (`hyrpcesnhclpnhjjipus`, PostgreSQL 17.12) identificó **7 hallazgos Críticos (`[C-01]`..`[C-07]`)** y **1 defecto de resiliencia acoplado (`[M-04]` en `/pedido/[code]`)** que exponen la aplicación a vulnerabilidades RCE/bypass de 2FA/falsificación de soporte, impiden flujos reales de clientes en producción (re-subida de comprobantes observados y sugerencia de envío por ubicación) y ponen en riesgo la integridad contable y operativa de `/admin`.

**Objetivo:** Cerrar los 8 ítems de emergencia de forma atómica, verificable y backward-compatible con los datos existentes en producción, mediante migraciones SQL versionadas en `supabase/migrations/` y cambios focalizados en `frontend/`, sin introducir refactors arquitectónicos ni cambios de alcance fuera de Fase 0.

### Ítems incluidos en este alcance
1. **`[C-01]`** Actualizar `next` y `eslint-config-next` a `>= 16.4.5` y `sharp` a `>= 0.35.5` en `frontend/package-lock.json` para cerrar 5 CVEs Críticas (RCE) y 2 Altas detectadas contra OSV.
2. **`[C-02]`** Endurecer 2FA TOTP (**Opción B aprobada**): eliminar `fail-open` en cliente y `authListMfaFactors`, exigir `aal2` nativo en servidor para `trusted_mfa_devices` y para `public.is_admin()` (cuando el admin tenga TOTP verificado), retirar el checkbox *"Confiar por 30 días"* de `AdminLogin.tsx`, impedir que un admin con TOTP omita 2FA desde el login unificado de `/cuenta` o reutilice una sesión `aal1` previa en `/admin`, resolver la fricción de desactivación 2FA desde `aal1` en `CuentaPortal.tsx`, y eliminar funciones muertas sin 2FA (`signInWithPassword`, `customerSignIn`).
3. **`[C-03]`** Reparar la re-subida de comprobantes en pedidos `observed` actualizando el trigger `public.orders_protect_client_columns()` y `uploadGuestVoucher`.
4. **`[M-04]` (parcial — solo error fatal `/pedido/[code]`):** Separar `loadError` (pantalla *"Pedido no encontrado"*) de errores transitorios `uploadError` y `chatError` (banners inline recuperables).
5. **`[C-04]`** Cerrar la brecha RLS `UPDATE` en `public.support_messages` mediante trigger `BEFORE UPDATE` + endurecimiento de política `support_messages_client_mark_read`.
6. **`[C-05]`** Desbloquear geolocalización en `Permissions-Policy` cambiando `geolocation=()` a `geolocation=(self)` en `frontend/next.config.ts`.
7. **`[C-06]`** Corregir truncamiento invertido (`> 500` filas) en `adminFetchSupportMessages` consultando en orden descendente y reordenando ascendente en cliente.
8. **`[C-07]`** Aprobación atómica e idempotente de pagos con índice único parcial en `public.ledger_entries` y RPC `public.admin_approve_order_payment(p_order_id uuid)`, eliminando `.catch(() => {})` en `AdminPagosView.tsx`.

---

## 2. Non-Goals (Out of Scope)

Para evitar expansión de alcance, esta especificación **NO** incluye ninguno de los siguientes elementos (reservados para fases posteriores):

- **Excluidos de Fase 1:**
  - Migración de tokens JWT fuera de `localStorage` hacia cookies `HttpOnly` (`[A-01]`).
  - Creación de `proxy.ts` / guarda server-side para `/admin`, retiro de `/admin` en `manifest.ts` o eliminación de pestaña *"Primera vez"* en `AdminLogin.tsx` (`[A-02]`).
  - Movimiento de `tracking_token` a fragmento `#token=` o cabeceras `Referrer-Policy`/`X-Robots-Tag` en `/pedido/[code]` (`[A-03]`).
  - RPC `create_customer_order(...)`, bug `forcePayNow` en carrito mixto o validación de `AGOTADO` en BD (`[A-04]`, `[M-03]`).
  - Retiro de políticas `anon` heredadas (`orders_guest_insert`, etc.), activación de *Leaked Password Protection*, fusión de políticas permisivas duplicadas o índice de `site_feedback(user_id)` (`[A-08]`).
  - Endurecimiento de magic bytes PNG/HEIC, recodificación canvas obligatoria o restricción CSP `*.supabase.co` / `192.168.0.4` (`[A-06]`, `[A-07]`, `[M-06]`).
  - Instalación de Vitest / RTL / Playwright o pipeline `.github/workflows/ci.yml` (`[A-09]`).
- **Excluidos de Fase 2:**
  - Paginación server-side de `orders`/`ledger_entries`, migración a Supabase Realtime, reducción de polling o límite de 6 pedidos en `ChatFloatWidget` (`[A-05]`, parte restante de `[M-04]`).
  - `AbortController`, TTL en `signedCache`, `navigator.locks` en refresh multi-pestaña o `error.tsx`/`global-error.tsx` (`[M-05]`).
  - Descomposición de monolitos (`CuentaPortal.tsx`, `supabase.ts`, `CheckoutPageClient.tsx`, `AdminPedidosView.tsx`, `AdminApp.tsx`) o `noUncheckedIndexedAccess` (`[M-01]`, `[B-06]`).
- **Excluidos de Fase 3:**
  - Pulido UX/copy en navegador, filtro `/catalogo?categoria=SERVICIOS`, `sw.js`, reactivación de `next/image` (`unoptimized: false`), corrección de `getSiteUrl()`/`robots.ts` ni actualización de `docs/SPECS.md` (`[M-02]`, `[M-07]`, `[M-08]`, `[M-09]`, `[B-01]`..`[B-06]`).

---

## 3. User Flows & Functional Requirements

### 3.1 Autenticación y 2FA — Opción B (`[C-02]`)
1. **Login admin (`/admin`):**
   - Tras `authSignInRaw` + `verifyIsAdmin`, la app consulta `authListMfaFactors(accessToken)`.
   - Si `/auth/v1/user` falla (red, 5xx, 401, 429), la app **aborta el login (`fail-closed`)**, revoca la sesión `aal1` (`signOutSession`), no guarda nada en `localStorage` y muestra error claro.
   - Si el admin tiene un factor TOTP `verified`, **siempre** solicita el código de 6 dígitos (`authVerifyTotp` → JWT `aal2`), **sin checkbox *"Confiar por 30 días"*** ni llamada a `isCurrentDeviceTrustedForMfa`/`trustCurrentDeviceForMfa`.
   - Mientras el admin no cierre sesión, el auto-refresh de Supabase preserva `aal2`.
2. **Bootstrap de sesión en `/admin` (`AdminApp.tsx`):**
   - Si `gj_admin_session_v1` contiene una sesión previa en `aal1` para un admin que sí tiene factor TOTP `verified`, `bootstrapAuth` la descarta (`saveStoredSession(null)`) y muestra `AdminLogin` para elevar a `aal2` limpiamente.
3. **Login unificado en `/cuenta` y `/checkout` (`customer-auth-context.tsx`):**
   - `authListMfaFactors` es estrictamente `fail-closed` (si falla, revoca la sesión `aal1` y propaga el error).
   - Si el usuario tiene TOTP `verified`:
     - **Si es admin (`verifyIsAdmin === true`):** **no** aplica el atajo de dispositivo confiable; siempre dispara el reto TOTP de 6 dígitos para obtener `aal2` (y en `completeMfaSignIn` no registra confianza de bypass para `/admin`).
     - **Si es cliente normal (`verifyIsAdmin === false`):** conserva la UX de dispositivo confiable por 30 días en `/cuenta` y `/checkout`.
   - `finalizeSession` solo copia la sesión a `gj_admin_session_v1` si `adminRole === true` y (`!hasVerifiedTotp || getJwtAal(next.access_token) === 'aal2'`).
4. **Acceso API administrativo directo con JWT `aal1` (flujo de ataque bloqueado):**
   - Para cualquier admin con factor TOTP `verified`, toda llamada directa a PostgREST (`orders`, `ledger_entries`, `products`, `business_settings`, `rpc/admin_approve_order_payment`) o Storage (`vouchers`) con un JWT `aal1` es rechazada porque `public.is_admin()` devuelve `false`.
   - Para admins que aún no han enrolado TOTP verificado, `public.is_admin()` sigue devolviendo `true` para no perder acceso.
   - Todo `INSERT` o `UPDATE` de columnas críticas (`token_hash`, `expires_at`, `user_id`, etc.) en `public.trusted_mfa_devices` desde `aal1` es rechazado con `42501`.
5. **Desactivar 2FA en `/cuenta` (`CuentaPortal.tsx`) desde sesión `aal1` (dispositivo confiable de cliente):**
   - Si `getJwtAal(session.access_token) === 'aal2'`, confirma y desenrola el factor directamente.
   - Si `getJwtAal(session.access_token) !== 'aal2'`, el diálogo pide el código TOTP de 6 dígitos, eleva con `authVerifyTotp`, actualiza la sesión con `updateSession(upgraded)`, desenrola con `authUnenrollFactor` y limpia `trusted_mfa_devices`.

### 3.2 Re-subida de comprobante en pago `observed` y resiliencia de `/pedido/[code]` (`[C-03]`, `[M-04]`)
1. **Flujo feliz:** Sobre un pedido `observed`, el cliente sube nueva imagen; `uploadGuestVoucher` omite `observation_reason` en el `PATCH` y el trigger `orders_protect_client_columns()` limpia `NEW.observation_reason := NULL` automáticamente al validar `OLD.payment_status = 'observed'`, `NEW.payment_status = 'pending'` y `NEW.voucher_path IS DISTINCT FROM OLD.voucher_path`.
2. **Flujos de error recuperables (`[M-04]`):** Fallos en subida de comprobante (`uploadError`) o en envío de mensaje (`chatError`) se muestran en banners inline `role="alert"` dentro de su respectiva tarjeta sin desmontar `/pedido/[code]`. Solo `loadError` (o `!order`) renderiza *"Pedido no encontrado"*.

### 3.3 Soporte general sin manipulación RLS y sin pérdida > 500 filas (`[C-04]`, `[C-06]`)
- Trigger `support_messages_protect_update()` + política `support_messages_client_mark_read` restringen a clientes no-admin exclusivamente a poner `read_by_client = true` en mensajes `sender = 'admin'` de su propio hilo.
- `adminFetchSupportMessages()` consulta `order=created_at.desc,id.desc&limit=500` y revierte el arreglo para presentación cronológica ascendente.

### 3.4 Geolocalización en `/checkout` y `/cuenta` (`[C-05]`)
- `Permissions-Policy: camera=(), microphone=(), geolocation=(self)` en `frontend/next.config.ts`.

### 3.5 Aprobación atómica e idempotente de pagos (`[C-07]`)
- Índice único parcial `ledger_entries_order_venta_uidx` + RPC `public.admin_approve_order_payment(p_order_id uuid)` ejecutan en una sola transacción: `FOR UPDATE`, validaciones (`is_admin()`, no cancelado, `total_amount > 0`), `UPDATE orders`, `INSERT ledger_entries ... ON CONFLICT DO NOTHING` (fecha `America/Lima`), `INSERT order_messages` e `INSERT customer_notifications`. `AdminPagosView.tsx` invoca este RPC sin `.catch(() => {})`.

---

## 4. Contracts (Data, API, Schema, UI)

### 4.1 Database / Supabase Schema, Migrations & RLS

Última migración sincronizada en `supabase/migrations/`: `20261227042315_add_agency_receipt_path_to_orders.sql`.

Se aplicarán **4 migraciones forward-only** en orden estricto:

#### Migración 1 (`<ts>_harden_mfa_aal2_and_is_admin.sql`) — `[C-02]` (Opción B)
1. `trusted_mfa_devices_insert_own`: exigir `(SELECT auth.jwt() ->> 'aal') = 'aal2'`.
2. `public.trusted_mfa_devices_protect_columns()` + trigger `trg_trusted_mfa_devices_protect_columns` (`BEFORE UPDATE`): en `aal1`, solo permite refrescar `last_used_at` sobre una fila no expirada (`OLD.expires_at > now()`); bloquea con `42501` cualquier modificación a `id`, `user_id`, `token_hash`, `device_label`, `created_at`, `expires_at` o fila expirada.
3. `public.is_admin()` (`SECURITY DEFINER`, `STABLE`, `SET search_path = ''`, sin cabecera custom):
   ```sql
   CREATE OR REPLACE FUNCTION public.is_admin()
   RETURNS boolean
   LANGUAGE plpgsql
   STABLE
   SECURITY DEFINER
   SET search_path = ''
   AS $$
   DECLARE
     v_uid uuid;
     v_email text;
     v_has_verified_totp boolean;
   BEGIN
     v_uid := auth.uid();
     v_email := lower(coalesce(auth.jwt() ->> 'email', ''));

     IF v_uid IS NULL OR v_email = '' THEN
       RETURN false;
     END IF;

     IF NOT EXISTS (
       SELECT 1
       FROM public.admin_users
       WHERE lower(email) = v_email
     ) THEN
       RETURN false;
     END IF;

     SELECT EXISTS (
       SELECT 1
       FROM auth.mfa_factors
       WHERE user_id = v_uid
         AND factor_type = 'totp'
         AND status = 'verified'
     ) INTO v_has_verified_totp;

     IF NOT v_has_verified_totp THEN
       RETURN true;
     END IF;

     RETURN coalesce(auth.jwt() ->> 'aal', '') = 'aal2';
   END;
   $$;

   REVOKE ALL ON FUNCTION public.is_admin() FROM PUBLIC, anon;
   GRANT EXECUTE ON FUNCTION public.is_admin() TO authenticated, service_role;
   ```

#### Migración 2 (`<ts>_fix_orders_observed_reupload_trigger.sql`) — `[C-03]`
- Reemplaza `public.orders_protect_client_columns()` preservando todas las columnas inmutables (incluida `agency_receipt_path`).
- Cuando `OLD.payment_status = 'observed'`, `NEW.payment_status = 'pending'`, `NEW.voucher_path` no vacío y distinto de `OLD.voucher_path`, rechaza texto arbitrario en `observation_reason` y fuerza `NEW.observation_reason := NULL`. En cualquier otro `UPDATE`, mantiene `observation_reason` estrictamente inmutable (`42501`).
- `REVOKE ALL ON FUNCTION public.orders_protect_client_columns() FROM PUBLIC, anon, authenticated;`.

#### Migración 3 (`<ts>_harden_support_messages_update_rls.sql`) — `[C-04]`
- Trigger `BEFORE UPDATE` `trg_support_messages_protect_update` (`public.support_messages_protect_update()`, `SECURITY DEFINER`, `SET search_path = ''`, `REVOKE ALL FROM PUBLIC, anon, authenticated`): para no-admin, solo permite `OLD.customer_user_id = auth.uid()`, `OLD.sender = 'admin'`, `NEW.read_by_client = true` y todas las demás columnas idénticas (`42501` en caso contrario).
- Política `support_messages_client_mark_read` actualizada a `USING ((customer_user_id = (SELECT auth.uid()) AND sender = 'admin') OR (SELECT public.is_admin()))` y `WITH CHECK ((customer_user_id = (SELECT auth.uid()) AND sender = 'admin' AND read_by_client = true) OR (SELECT public.is_admin()))`.

#### Migración 4 (`<ts>_atomic_payment_approval_and_ledger_unique.sql`) — `[C-07]`
- `CREATE UNIQUE INDEX IF NOT EXISTS ledger_entries_order_venta_uidx ON public.ledger_entries (order_id) WHERE order_id IS NOT NULL AND entry_type = 'venta';`
- `public.admin_approve_order_payment(p_order_id uuid) RETURNS jsonb` (`SECURITY DEFINER`, `SET search_path = ''`, `REVOKE ALL FROM PUBLIC, anon; GRANT EXECUTE TO authenticated, service_role`): valida `public.is_admin()` (`42501`), bloquea con `SELECT ... FOR UPDATE`, valida existencia/no cancelado/`total_amount > 0` (`P0001`), aprueba pedido, inserta en `ledger_entries` con fecha `(now() AT TIME ZONE 'America/Lima')::date` y `ON CONFLICT DO NOTHING`, inserta mensaje en `order_messages` y notificación en `customer_notifications` solo si `NOT v_already_approved`, y retorna `{ order_id, order_code, payment_status, order_status, already_approved, ledger_entry_id, ledger_created, notified_customer }`.

---

### 4.2 API / Frontend Client Contracts (`frontend/`)

| Archivo | Cambio exacto | Ítem |
| --- | --- | --- |
| `frontend/package.json` + `frontend/package-lock.json` | Actualizar `next` y `eslint-config-next` a `>= 16.4.5` (misma versión exacta) y asegurar `sharp >= 0.35.5` en lockfile. | `[C-01]` |
| `frontend/next.config.ts` | Cambiar `Permissions-Policy` a `camera=(), microphone=(), geolocation=(self)`. | `[C-05]` |
| `frontend/lib/types.ts` | Exportar interfaz `AdminApprovePaymentResult`. | `[C-07]` |
| `frontend/lib/supabase.ts` | 1. Eliminar `signInWithPassword` y `customerSignIn`.<br>2. `authListMfaFactors`: lanzar `Error` en `!res.ok` (fail-closed).<br>3. Exportar `getJwtAal(accessToken: string): 'aal1' \| 'aal2' \| null`.<br>4. `uploadGuestVoucher`: omitir `observation_reason` del `PATCH`.<br>5. `adminFetchSupportMessages`: `order=created_at.desc,id.desc&limit=500` y devolver `[...rows].reverse()`.<br>6. Exportar `adminApproveOrderPayment(orderId: string): Promise<AdminApprovePaymentResult>` invocando `rpc/admin_approve_order_payment`.<br>7. Actualizar `sanitizeRestError` con los códigos `support_message_immutable_field:`, `mfa_aal2_required:`, `admin_only:`, `order_not_found:`, `order_cancelled:`, `invalid_order_amount:`. | `[C-02]`, `[C-03]`, `[C-04]`, `[C-06]`, `[C-07]` |
| `frontend/lib/customer-auth-context.tsx` | 1. En `signIn`: quitar `.catch(() => [])` en `authListMfaFactors` (si falla, llamar `customerSignOut` y lanzar error). Si existe TOTP verificado y `verifyIsAdmin(next.access_token)` es `true`, exigir siempre `mfaChallenge` sin saltar por dispositivo confiable.<br>2. En `completeMfaSignIn`: si la cuenta elevada es admin, no llamar `trustCurrentDeviceForMfa`.<br>3. En `finalizeSession`: solo copiar a `saveStoredSession(next)` si `adminRole` y el nivel de sesión satisface `aal2` (cuando tenga TOTP). | `[C-02]` |
| `frontend/components/admin/AdminLogin.tsx` | 1. Quitar `.catch(() => [])` en `authListMfaFactors`; en error revocar `rawSession` y mostrar alerta (`fail-closed`).<br>2. Retirar checkbox *"Confiar por 30 días"* (`trustDevice`) y llamadas a `isCurrentDeviceTrustedForMfa` / `trustCurrentDeviceForMfa` en `/admin`. | `[C-02]` |
| `frontend/components/admin/AdminApp.tsx` | En `bootstrapAuth`: tras `verifyIsAdmin(valid.access_token)`, consultar `authListMfaFactors(valid.access_token)` (fail-closed); si existe factor TOTP `verified` y `getJwtAal(valid.access_token) !== 'aal2'`, limpiar `saveStoredSession(null)` y dejar `session = null` para forzar reingreso TOTP en `AdminLogin`. | `[C-02]` |
| `frontend/components/cuenta/CuentaPortal.tsx` | 1. Estado `mfaLoadError` en `loadMfaFactors` con botón *"Reintentar"*.<br>2. Al desactivar 2FA: si `getJwtAal(session.access_token) !== 'aal2'`, pedir código TOTP de 6 dígitos en el modal, elevar con `authVerifyTotp` + `updateSession(upgraded)`, desenrolar con `authUnenrollFactor` y revocar dispositivos confiables. | `[C-02]` |
| `frontend/components/admin/AdminPagosView.tsx` | Reemplazar las 4 llamadas + `.catch(() => {})` en `handleApprove` por `adminApproveOrderPayment(activeOrder.id)`; mostrar error real (`role="alert"`) en fallo, diferenciar `already_approved` en banner de éxito, y deshabilitar aprobación si `total_amount === null \|\| Number(total_amount) <= 0`. | `[C-07]` |
| `frontend/app/pedido/[code]/page.tsx` | Separar `loadError` (pantalla *"Pedido no encontrado"*) de `uploadError` y `chatError` (banners inline `role="alert"` recuperables dentro de sus tarjetas). | `[M-04]` |

---

## 5. Edge Cases & Security Considerations

1. **Cero CORS nuevo (`[C-02]` Opción B):** Al usar exclusivamente el claim `aal` nativo del JWT de Supabase sin cabeceras custom, no hay cambios de CORS preflight en PostgREST ni Storage.
2. **Sesión `aal1` preexistente en navegador del admin:** `AdminApp.tsx` (`bootstrapAuth`) detecta `verifiedTotp && getJwtAal !== 'aal2'`, limpia `gj_admin_session_v1` y presenta `AdminLogin` limpio en lugar de dejar el panel roto con errores `403`.
3. **Refresh de sesión con `aal2`:** GoTrue conserva `aal2` al refrescar `refresh_token`, por lo que el dueño no debe ingresar el código en cada recarga mientras mantenga su sesión abierta.
4. **Concurrencia en aprobación de pagos (`[C-07]`):** `FOR UPDATE` + `ledger_entries_order_venta_uidx` + `ON CONFLICT DO NOTHING` garantizan exactamente 1 asiento contable, 1 mensaje y 1 notificación.
5. **Re-subida tras `observed` (`[C-03]`):** Solo transiciones con nueva `voucher_path` limpia `observation_reason`; intentos sin archivo nuevo o con texto arbitrario siguen fallando con `42501`.
6. **Upgrade `next >= 16.4.5` en Windows/Turbopack (`[C-01]`):** Detener cualquier `next dev` y limpiar `frontend/.next` antes de correr `ai-eng verify --record`.

---

## 6. Measurable Acceptance Criteria

- [ ] **AC-01 (`[C-01]`):** `frontend/package.json` fija `next` y `eslint-config-next` en versión idéntica `>= 16.4.5` y `frontend/package-lock.json` resuelve `sharp >= 0.35.5` (0 CVEs Críticas y 0 Altas en `next` y `sharp` en OSV).
- [ ] **AC-02 (`[C-02]` fail-closed):** Bloqueando `GET /auth/v1/user`, ni `/admin` ni `/cuenta` ni `/checkout` completan login ni guardan sesión en `localStorage`.
- [ ] **AC-03 (`[C-02]` server-side `aal2` — Opción B):**
  - `INSERT` en `trusted_mfa_devices` con `aal1` falla con `42501`.
  - `UPDATE` en `trusted_mfa_devices` alterando `token_hash`/`expires_at` con `aal1` falla con `42501`.
  - Para un admin con TOTP `verified`, `public.is_admin()` devuelve `false` en `aal1` (denegando `orders`, `ledger_entries` y `admin_approve_order_payment`) y `true` en `aal2`.
  - Para un admin sin TOTP `verified`, `public.is_admin()` sigue devolviendo `true`.
  - `AdminLogin.tsx` no muestra checkbox de 30 días y un admin con TOTP no puede saltar 2FA al iniciar sesión desde `/cuenta` ni restaurar una sesión `aal1` en `/admin`.
- [ ] **AC-04 (`[C-02]` desactivar 2FA y código muerto):** En `/cuenta` desde sesión `aal1`, desactivar 2FA solicita código TOTP, eleva a `aal2`, desenrola el factor y revoca dispositivos confiables. `signInWithPassword` y `customerSignIn` eliminados de `supabase.ts`.
- [ ] **AC-05 (`[C-03]` re-subida `observed`):** Re-subir nueva captura sobre pedido `observed` responde `200/204`, cambia `payment_status = 'pending'`, actualiza `voucher_path` y limpia `observation_reason = NULL`. `PATCH` sin nuevo `voucher_path` intentando alterar `observation_reason` falla con `42501`.
- [ ] **AC-06 (`[M-04]` resiliencia `/pedido/[code]`):** Un fallo al subir comprobante o enviar mensaje muestra alerta inline `role="alert"` y mantiene montada la página; solo `!token` o fallo de carga inicial muestra *"Pedido no encontrado"*.
- [ ] **AC-07 (`[C-04]` `support_messages` RLS):** Cliente puede poner `read_by_client = true` en mensajes `sender = 'admin'` de su hilo (`200/204`); cualquier intento de alterar `body`, `sender`, `customer_name`, `customer_email`, `read_by_admin`, `created_at` o `read_by_client = false` falla con `42501`.
- [ ] **AC-08 (`[C-05]` `Permissions-Policy`):** Cabecera HTTP devuelve `Permissions-Policy: camera=(), microphone=(), geolocation=(self)` y *"Usar mi ubicación"* invoca `navigator.geolocation.getCurrentPosition` sin bloqueo de política.
- [ ] **AC-09 (`[C-06]` `adminFetchSupportMessages`):** Consulta `order=created_at.desc,id.desc&limit=500` y entrega los 500 mensajes más recientes en orden cronológico ascendente.
- [ ] **AC-10 (`[C-07]` aprobación atómica e idempotente):** `ledger_entries_order_venta_uidx` existe; doble ejecución de `admin_approve_order_payment` crea exactamente 1 asiento en `ledger_entries`, 1 mensaje y 1 notificación; monto `NULL`/`<= 0` o pedido cancelado devuelve `P0001` sin asiento contable y muestra alerta en `AdminPagosView`.
- [ ] **AC-11 (Harness):** `ai-eng verify --record` pasa completo (`typecheck`, `lint`, `build` = PASS).
- [ ] **AC-12 (Navegador):** Verificación en `390×844` y `1280×800` sobre `/admin`, `/cuenta`, `/checkout` y `/pedido/[code]` con 0 errores de consola JS/React y 0 errores HTTP inesperados.

---

## 7. Decisiones Aprobadas

- **2026-12-29 (Dueño):** Aprobada la **Opción B** para `[C-02]` (`aal2` nativo estricto en `public.is_admin()` solo cuando el admin tiene factor TOTP `verified`, sin cabecera custom `x-mfa-device-token`, retirando el checkbox de 30 días en `AdminLogin.tsx`) y alcance cerrado de Fase 0 (`[C-01]`..`[C-07]` + error fatal `[M-04]` en `/pedido/[code]`).
