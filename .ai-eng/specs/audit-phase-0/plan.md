# Implementation Plan: Auditoría Fase 0 — Seguridad y Bugs Críticos (`audit-phase-0`)

- **Spec:** `./spec.md` (`Status: Verified` — Opción B)
- **Status:** Complete
- **Branch:** `dev` (nunca empujar a `main` sin aprobación explícita del dueño)
- **Supabase Project:** `hyrpcesnhclpnhjjipus`

---

## 1. Architecture & Execution Strategy

El trabajo se divide en **dos zonas estrictamente disjuntas** (cero archivos compartidos entre subagentes) ejecutadas en orden bottom-up para que la app compile en cada paso y no existan conflictos de escritura:

| Zona | Agente responsable | Archivos exactos (propiedad exclusiva) | Dependencias |
| --- | --- | --- | --- |
| **Zona A — Base de datos, Dependencias, Config HTTP y Capa de Datos** | `backend-builder` | • `supabase/migrations/<ts>_harden_mfa_aal2_and_is_admin.sql` *(crear + aplicar)*<br>• `supabase/migrations/<ts>_fix_orders_observed_reupload_trigger.sql` *(crear + aplicar)*<br>• `supabase/migrations/<ts>_harden_support_messages_update_rls.sql` *(crear + aplicar)*<br>• `supabase/migrations/<ts>_atomic_payment_approval_and_ledger_unique.sql` *(crear + aplicar)*<br>• `frontend/package.json` y `frontend/package-lock.json` *(modificar)*<br>• `frontend/next.config.ts` *(modificar)*<br>• `frontend/lib/types.ts` *(modificar)*<br>• `frontend/lib/supabase.ts` *(modificar)*<br>• `frontend/lib/customer-auth-context.tsx` *(modificar)* | Ninguna (se ejecuta primero) |
| **Zona B — Componentes UI y Resiliencia de Rutas** | `frontend-builder` | • `frontend/components/admin/AdminLogin.tsx` *(modificar)*<br>• `frontend/components/admin/AdminApp.tsx` *(modificar)*<br>• `frontend/components/admin/AdminPagosView.tsx` *(modificar)*<br>• `frontend/components/cuenta/CuentaPortal.tsx` *(modificar)*<br>• `frontend/app/pedido/[code]/page.tsx` *(modificar)* | Consume los nuevos exports de `frontend/lib/types.ts` y `frontend/lib/supabase.ts` de Zona A |
| **Verificación y Auditoría Independiente** | `code-reviewer` + `qa-verifier` + `browser` | Solo lectura (auditoría de diff contra `spec.md`, pruebas SQL/RLS, OSV scan, `ai-eng verify --record` y QA en navegador `390×844` / `1280×800`) | Tras completar Zona A + Zona B |

> **Regla de no-solapamiento:** `backend-builder` **NO** toca ningún archivo dentro de `frontend/components/` ni `frontend/app/`. `frontend-builder` **NO** toca `supabase/migrations/`, `frontend/lib/`, `frontend/next.config.ts` ni `frontend/package*.json`.

---

## 2. Atomic Task Breakdown

### Fase A — `backend-builder` (Migraciones SQL, Dependencias, Config y `frontend/lib/`)

#### Paso A.1 — `[DB / Migraciones SQL]` Aplicar 4 migraciones versionadas en orden estricto
Crear y aplicar (vía `supabase_mcp:apply_migration` + guardar archivos sincronizados en `supabase/migrations/` con el mismo timestamp/nombre devuelto por `list_migrations`):

1. **`<ts1>_harden_mfa_aal2_and_is_admin.sql`** (`[C-02]` Opción B):
   - Reemplazar política `trusted_mfa_devices_insert_own` exigiendo `user_id = (SELECT auth.uid()) AND (SELECT auth.jwt() ->> 'aal') = 'aal2'`.
   - Crear función `public.trusted_mfa_devices_protect_columns()` (`SECURITY DEFINER`, `SET search_path = ''`, `REVOKE ALL FROM PUBLIC, anon, authenticated`) + trigger `BEFORE UPDATE` `trg_trusted_mfa_devices_protect_columns`.
   - Reemplazar `public.is_admin()` (`SECURITY DEFINER`, `STABLE`, `SET search_path = ''`, `REVOKE ALL FROM PUBLIC, anon; GRANT EXECUTE TO authenticated, service_role`): verifica `admin_users`, consulta `auth.mfa_factors` (`factor_type = 'totp' AND status = 'verified'`) y exige `auth.jwt() ->> 'aal' = 'aal2'` solo si existe factor TOTP verificado.
2. **`<ts2>_fix_orders_observed_reupload_trigger.sql`** (`[C-03]`):
   - Reemplazar `public.orders_protect_client_columns()` preservando todas las columnas inmutables (incluida `agency_receipt_path`) y limpiando `NEW.observation_reason := NULL` únicamente cuando `OLD.payment_status = 'observed'`, `NEW.payment_status = 'pending'` y `NEW.voucher_path` es nuevo y no vacío.
   - `REVOKE ALL ON FUNCTION public.orders_protect_client_columns() FROM PUBLIC, anon, authenticated;`.
3. **`<ts3>_harden_support_messages_update_rls.sql`** (`[C-04]`):
   - Crear función `public.support_messages_protect_update()` (`SECURITY DEFINER`, `SET search_path = ''`, `REVOKE ALL FROM PUBLIC, anon, authenticated`) + trigger `BEFORE UPDATE` `trg_support_messages_protect_update`.
   - Reemplazar política `support_messages_client_mark_read` restringiendo a `(customer_user_id = (SELECT auth.uid()) AND sender = 'admin')` con `WITH CHECK (read_by_client = true)` para clientes no-admin.
4. **`<ts4>_atomic_payment_approval_and_ledger_unique.sql`** (`[C-07]`):
   - Crear índice único parcial `ledger_entries_order_venta_uidx` sobre `public.ledger_entries (order_id) WHERE order_id IS NOT NULL AND entry_type = 'venta'`.
   - Crear RPC `public.admin_approve_order_payment(p_order_id uuid) RETURNS jsonb` (`SECURITY DEFINER`, `SET search_path = ''`, `REVOKE ALL FROM PUBLIC, anon; GRANT EXECUTE TO authenticated, service_role`) con `is_admin()`, `SELECT ... FOR UPDATE`, validaciones (`P0001`), `UPDATE orders`, `INSERT ledger_entries ... ON CONFLICT DO NOTHING` (fecha `America/Lima`), `INSERT order_messages` e `INSERT customer_notifications`.

- **Check inmediato Paso A.1:**
  - `supabase_mcp:list_migrations` muestra 18 migraciones sincronizadas 1:1 con `supabase/migrations/`.
  - `supabase_mcp:execute_sql` confirma `ledger_entries_order_venta_uidx`, triggers (`trg_trusted_mfa_devices_protect_columns`, `trg_orders_protect_client_columns`, `trg_support_messages_protect_update`) y definiciones actualizadas de `is_admin` y `admin_approve_order_payment`.
  - `supabase_mcp:get_advisors(security)` sin nuevos avisos `ERROR` ni nuevas exposiciones no justificadas.

#### Paso A.2 — `[Dependencias y Config HTTP]` Upgrade `next` / `sharp` y `Permissions-Policy`
- **Archivos:** `frontend/package.json`, `frontend/package-lock.json`, `frontend/next.config.ts`
- **Cambios:**
  1. Detener cualquier `next dev` y limpiar `frontend/.next` si existe.
  2. Instalar la última versión estable `16.x >= 16.4.5` exacta para `next` y `eslint-config-next` en `frontend/` (verificar también `sharp >= 0.35.5` en `frontend/package-lock.json`). *Nota Windows TLS:* si `npm install` falla por el almacén de certificados de Windows, reportar el error exacto antes de intentar cualquier workaround (no desactivar TLS).
  3. En `frontend/next.config.ts:40`, cambiar `Permissions-Policy` a `'camera=(), microphone=(), geolocation=(self)'`.
- **Check inmediato Paso A.2:**
  - `npm --prefix frontend run typecheck` y `npm --prefix frontend run lint` = exit `0`.
  - Escaneo OSV sobre `next` y `sharp` del nuevo `frontend/package-lock.json` = **0 Críticas, 0 Altas**.

#### Paso A.3 — `[Capa de Datos y Auth]` Tipos, Cliente Supabase y Contexto de Cliente
- **Archivos:** `frontend/lib/types.ts`, `frontend/lib/supabase.ts`, `frontend/lib/customer-auth-context.tsx`
- **Cambios:**
  1. **`frontend/lib/types.ts`:** exportar `AdminApprovePaymentResult`.
  2. **`frontend/lib/supabase.ts`:**
     - Eliminar código muerto sin 2FA: `signInWithPassword` y `customerSignIn`.
     - En `authListMfaFactors`: lanzar `Error('No pudimos verificar el estado de seguridad 2FA de tu cuenta. Intenta nuevamente.')` cuando `!res.ok` (quitar `return []`).
     - Exportar `getJwtAal(accessToken: string): 'aal1' | 'aal2' | null` (decodificación Base64URL segura con `try/catch`).
     - En `uploadGuestVoucher`: eliminar `observation_reason: null` del objeto `body` enviado en `PATCH`.
     - En `adminFetchSupportMessages`: cambiar query a `'support_messages?select=*&order=created_at.desc,id.desc&limit=500'` y devolver `Array.isArray(rows) ? [...rows].reverse() : []`.
     - Exportar `adminApproveOrderPayment(orderId: string): Promise<AdminApprovePaymentResult>` invocando `restFetch<AdminApprovePaymentResult>('rpc/admin_approve_order_payment', { method: 'POST', accessToken, body: { p_order_id: orderId } })`.
     - En `sanitizeRestError`: agregar traducciones claras para `support_message_immutable_field:`, `mfa_aal2_required:`, `admin_only:`, `order_not_found:`, `order_cancelled:`, `invalid_order_amount:`.
  3. **`frontend/lib/customer-auth-context.tsx`:**
     - En `signIn`: quitar `.catch(() => [])` de `authListMfaFactors(next.access_token)`. Si lanza error, revocar la sesión (`await customerSignOut(next.access_token).catch(() => {})`) y relanzar (`fail-closed`).
     - Si existe `verifiedTotp`: comprobar `const adminRole = await verifyIsAdmin(next.access_token).catch(() => false);`. Si `adminRole` es `true`, **no** consultar `isCurrentDeviceTrustedForMfa`; retornar siempre `mfaChallenge` para exigir TOTP (`aal2`). Si `adminRole` es `false`, mantener flujo de dispositivo confiable para clientes.
     - En `completeMfaSignIn`: verificar si el usuario elevado es admin; solo llamar `trustCurrentDeviceForMfa` cuando `trustDevice && !adminRole`.
     - En `finalizeSession`: solo escribir `saveStoredSession(next)` cuando `adminRole` sea `true` y (`!hasVerifiedTotp || getJwtAal(next.access_token) === 'aal2'`).
- **Check inmediato Paso A.3:**
  - `npm --prefix frontend run typecheck` y `npm --prefix frontend run lint` = exit `0`.

---

### Fase B — `frontend-builder` (Componentes `/admin`, `/cuenta` y `/pedido/[code]`)

#### Paso B.1 — `[UI Admin Auth]` Fail-closed + Opción B estricta en `/admin`
- **Archivos:** `frontend/components/admin/AdminLogin.tsx`, `frontend/components/admin/AdminApp.tsx`
- **Cambios:**
  1. **`frontend/components/admin/AdminLogin.tsx`:**
     - Quitar `.catch(() => [])` de `authListMfaFactors(rawSession.access_token)`. En caso de fallo, revocar `rawSession` (`await signOutSession(rawSession.access_token).catch(() => {})`) y mostrar el error (`fail-closed`).
     - Retirar estado/checkbox `trustDevice` (*"Confiar por 30 días"*), la consulta `isCurrentDeviceTrustedForMfa` y la llamada `trustCurrentDeviceForMfa` (Opción B aprobada). Limpiar imports sin uso para mantener `lint` en 0 warnings.
     - Al existir `verifiedTotp`, pasar directo al reto TOTP (`setMfaChallenge`) y al completar `authVerifyTotp` guardar la sesión `aal2`.
  2. **`frontend/components/admin/AdminApp.tsx`:**
     - En `bootstrapAuth`: tras `verifyIsAdmin(valid.access_token)`, consultar `authListMfaFactors(valid.access_token)` (fail-closed). Si existe un factor `totp` con `status === 'verified'` y `getJwtAal(valid.access_token) !== 'aal2'`, ejecutar `saveStoredSession(null)` y `setSession(null)` para que el dueño complete TOTP en `AdminLogin`.
- **Check inmediato Paso B.1:**
  - `npm --prefix frontend run typecheck` y `npm --prefix frontend run lint` = exit `0`.

#### Paso B.2 — `[UI Admin Pagos]` Aprobación atómica RPC sin `.catch(() => {})`
- **Archivo:** `frontend/components/admin/AdminPagosView.tsx`
- **Cambios:**
  - En `handleApprove`: reemplazar `adminUpdateOrder` + `adminCreateLedgerEntry(...).catch(() => {})` + `adminSendMessage` + `adminNotifyCustomer` por `const result = await adminApproveOrderPayment(activeOrder.id);`.
  - Si `result.already_approved`, mostrar feedback *"El pago de #... ya figuraba aprobado en Finanzas."*; si no, *"Pago de #... aprobado y registrado en Finanzas."*.
  - En el `catch`, cerrar `setApproveDialogOpen(false)` y asignar `setErrorMsg(...)` con el error real (sin mostrar `feedback` de éxito).
  - Deshabilitar el botón *"Aprobar pago"* cuando `activeOrder.total_amount === null || Number(activeOrder.total_amount) <= 0` con texto orientativo claro (sin emojis, usando `lucide-react`).
  - Limpiar imports que queden sin uso (`adminCreateLedgerEntry` si solo se usaba en `handleApprove`).
- **Check inmediato Paso B.2:**
  - `npm --prefix frontend run typecheck` y `npm --prefix frontend run lint` = exit `0`.

#### Paso B.3 — `[UI Cuenta 2FA]` Estado `mfaLoadError` y elevación `aal2` al desactivar 2FA
- **Archivo:** `frontend/components/cuenta/CuentaPortal.tsx`
- **Cambios:**
  - En `loadMfaFactors`: capturar errores en `mfaLoadError` (en vez de asumir silencio = sin 2FA) y mostrar aviso con botón *"Reintentar"*.
  - En el flujo de desactivar 2FA (`disableMfaDialog` / `handleConfirmDisableMfa`): comprobar `const needsAal2StepUp = getJwtAal(session.access_token) !== 'aal2'`.
    - Si `needsAal2StepUp`: renderizar dentro del diálogo de desactivación un campo de código TOTP de 6 dígitos (`inputMode="numeric"`, `autoComplete="one-time-code"`, `maxLength={6}`), error inline `disableMfaError` y botón deshabilitado hasta tener 6 dígitos. Al confirmar, ejecutar `authVerifyTotp` → `updateSession(upgraded)` → `authUnenrollFactor(upgraded.access_token, factor.id)` → `revokeAllTrustedMfaDevices(upgraded.access_token, upgraded.user.id).catch(() => {})`.
    - Si ya es `aal2`: mantener confirmación directa actual.
  - Respetar estrictamente React 19 (`react-hooks/set-state-in-effect`: cero `setState` síncronos en `useEffect`).
- **Check inmediato Paso B.3:**
  - `npm --prefix frontend run typecheck` y `npm --prefix frontend run lint` = exit `0`.

#### Paso B.4 — `[UI Tracking]` Resiliencia de errores inline en `/pedido/[code]`
- **Archivo:** `frontend/app/pedido/[code]/page.tsx`
- **Cambios:**
  - Reemplazar el estado único `error` por `loadError`, `uploadError` y `chatError`.
  - Mantener la pantalla *"Pedido no encontrado"* únicamente para `if (loadError || !order)`.
  - En `handleVoucherUpload`: limpiar `uploadError` al iniciar o cambiar archivo; en `catch` asignar `setUploadError(...)` (nunca `setLoadError`). Renderizar alerta inline `role="alert"` dentro de la tarjeta *"Comprobante de pago"*.
  - En `handleSendMessage`: limpiar `chatError` al iniciar; en `catch` revertir el mensaje optimista, restaurar `msgBody` y asignar `setChatError(...)` (nunca `setLoadError`). Renderizar alerta inline `role="alert"` dentro de la tarjeta *"Mensajes del pedido"*.
- **Check inmediato Paso B.4:**
  - `npm --prefix frontend run typecheck` y `npm --prefix frontend run lint` = exit `0`.

---

## 3. Risks & Rollback Strategy

| Riesgo | Mitigación preventiva | Rollback |
| --- | --- | --- |
| **Lockout de admin en `/admin` tras endurecer `is_admin()`** | `is_admin()` solo exige `aal2` cuando `auth.mfa_factors` tiene `factor_type = 'totp' AND status = 'verified'`; `admin_users_select_own` se mantiene en `aal1` para permitir login + reto TOTP; `AdminApp` detecta `aal1` antiguo y muestra `AdminLogin` limpiamente. | Migración reversa restaurando la definición anterior de `public.is_admin()` (1 query `CREATE OR REPLACE FUNCTION`). |
| **Duplicados al crear `ledger_entries_order_venta_uidx`** | Ya verificado en vivo: 0 duplicados existentes en `public.ledger_entries`. | `DROP INDEX IF EXISTS public.ledger_entries_order_venta_uidx;` + `DROP FUNCTION IF EXISTS public.admin_approve_order_payment(uuid);`. |
| **Rotura de `next build` en Windows tras subir `next >= 16.4.5`** | Limpiar `frontend/.next` con dev server detenido antes de construir; verificar compatibilidad con `react@19.2.8` y `eslint-config-next`. | `git checkout -- frontend/package.json frontend/package-lock.json` + `npm --prefix frontend ci`. |
| **Fallo de TLS en Windows con `npm install`** | Verificar conectividad npm antes de modificar `package.json`; si el almacén CA de Windows bloquea `npm`, escalar al usuario sin deshabilitar TLS ni saltarse verificación. | Sin cambios en disco si falla antes de escribir lockfile. |
| **Rollback de triggers `orders` y `support_messages`** | Todas las funciones SQL son `CREATE OR REPLACE` idempotentes y conservan el mismo nombre/contrato. | Restaurar los cuerpos exactos desde las migraciones previas ya versionadas en `supabase/migrations/` (`20261227034814` y `20261227042315`). |

---

## 4. Verification Plan (Mapa `AC-01` .. `AC-12`)

### 4.1 Harness Determinístico (Obligatorio — `AC-11`)
```powershell
if (Test-Path "frontend\.next") { Remove-Item -Recurse -Force "frontend\.next" }
ai-eng verify --record --spec audit-phase-0 --note "Fase 0 security and critical bugfixes"
```
Debe pasar: `typecheck` (PASS), `lint` (PASS), `build` (PASS).

### 4.2 Verificaciones Específicas por Criterio de Aceptación

| AC | Cómo se verifica | Evidencia esperada |
| --- | --- | --- |
| **AC-01** (`[C-01]`) | Revisar `frontend/package.json` + escaneo OSV sobre `frontend/package-lock.json` | `next === eslint-config-next >= 16.4.5`, `sharp >= 0.35.5`, 0 Críticas / 0 Altas en `next` y `sharp`. |
| **AC-02** (`[C-02]`) | Revisión de código + prueba en navegador interceptando/bloqueando `GET /auth/v1/user` | Login aborta sin guardar sesión en `localStorage` y muestra alerta clara. |
| **AC-03** (`[C-02]`) | Pruebas SQL en transacción `BEGIN ... ROLLBACK` simulando JWT `aal1` vs `aal2` (`set_config('request.jwt.claims', ...)`) + inspección de `AdminLogin.tsx` y `AdminApp.tsx` | `trusted_mfa_devices` INSERT/UPDATE en `aal1` → `42501`; `is_admin()` con admin TOTP en `aal1` → `false`, en `aal2` → `true`; admin sin TOTP en `aal1` → `true`. |
| **AC-04** (`[C-02]`) | Grep de `signInWithPassword` / `customerSignIn` + revisión/prueba del modal de desactivación 2FA en `CuentaPortal.tsx` | 0 referencias a funciones muertas; modal solicita 6 dígitos cuando `aal !== 'aal2'` y eleva antes de desenrolar. |
| **AC-05** (`[C-03]`) | Prueba SQL en transacción `BEGIN ... ROLLBACK` simulando `UPDATE orders` como cliente dueño desde `observed` (con y sin nueva `voucher_path`) | Con nuevo `voucher_path` → `payment_status='pending'` y `observation_reason IS NULL`; sin nuevo `voucher_path` o con texto arbitrario → `42501`. |
| **AC-06** (`[M-04]`) | Prueba en navegador sobre `/pedido/[code]` (sin token vs error en upload/chat) | Error de upload/chat muestra banner `role="alert"` manteniendo la página montada; sin token muestra *"Pedido no encontrado"*. |
| **AC-07** (`[C-04]`) | Prueba SQL en transacción `BEGIN ... ROLLBACK` como cliente autenticado sobre `support_messages` | `UPDATE read_by_client = true` en mensaje `admin` propio → OK; intento de cambiar `body`/`sender`/`read_by_admin`/`read_by_client=false` → `42501`. |
| **AC-08** (`[C-05]`) | `Invoke-WebRequest -Method Head http://localhost:3000/checkout` + prueba en navegador | Header `Permissions-Policy: camera=(), microphone=(), geolocation=(self)`. |
| **AC-09** (`[C-06]`) | Inspección de `adminFetchSupportMessages` + verificación SQL de ordenamiento | Query usa `order=created_at.desc,id.desc&limit=500` y resultado se revierte a orden ascendente. |
| **AC-10** (`[C-07]`) | Prueba SQL en transacción `BEGIN ... ROLLBACK` llamando `admin_approve_order_payment` 2 veces sobre mismo pedido y 1 vez sobre pedido sin monto/cancelado | Doble llamada crea 1 sola fila `ledger_entries` (`already_approved=true` en la 2.ª); pedido sin monto/cancelado lanza `P0001`. |
| **AC-11** | `ai-eng verify --record --spec audit-phase-0` | `Overall: PASS`. |
| **AC-12** | Subagente `browser` en `390×844` y `1280×800` sobre `/admin`, `/cuenta`, `/checkout` y `/pedido/[code]` + `code-reviewer` independiente sobre el diff final | 0 errores de consola JS/React, 0 HTTP 4xx/5xx inesperados, 0 hallazgos Críticos/Altos del `code-reviewer`. |
