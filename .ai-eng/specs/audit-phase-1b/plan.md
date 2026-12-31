# Implementation Plan: Fase 1B — Sesiones `HttpOnly`, `proxy.ts` en `/admin`, Suite de Tests y CI (`audit-phase-1b`)

- **Spec:** [`./spec.md`](./spec.md) (`Status: Approved` — Decisiones **1A** + **2A** + 3 Guardrails)
- **Status:** Complete
- **Branch:** `fix/audit-phase-1b` (desde `dev` @ `bde7c68`; prohibido tocar `main`)
- **Migraciones SQL nuevas:** **0** (solo suite de pruebas read-only `supabase/tests/rls_phase1b.sql` envuelta en `BEGIN ... ROLLBACK`)

---

## 1. Arquitectura y Estrategia por Zonas

Para respetar el principio de **división estricta por zona sin solapamiento de archivos** y optimizar cuota, la ejecución se divide en **3 zonas secuenciales**:

| Orden | Zona | Agente y Modelo | Responsabilidad |
| :---: | --- | --- | --- |
| **1** | **Zona A — Backend BFF, `proxy.ts`, Capa HTTP y RLS SQL** | `backend-builder` (`Model: inherit` — toca Auth, criptografía de cookies y protección de `/admin`) | Módulos `frontend/lib/server/*`, `frontend/proxy.ts`, Route Handlers `/api/auth/*`, `/api/supabase/[scope]/[...path]`, `/api/storage/vouchers/*`, actualización de `frontend/lib/{types,supabase,customer-auth-context}.*` y `supabase/tests/rls_phase1b.sql`. |
| **2** | **Zona B — Rutas `/admin/login` y Consumidores UI** | `frontend-builder` (`Model: Gemini Helium (High)`) | Creación de `/admin/login` aislada, adaptación de `AdminApp`, `AdminLogin`, `AdminFinanzasView`, `CuentaPortal` y `CheckoutPageClient` al contrato token-free (`AuthSession` con `aal`, sin `access_token` ni `localStorage`). |
| **3** | **Zona C — Tests (Vitest/RTL + Playwright), Harness y CI** | `qa-verifier` (`Model: Gemini Helium (High)`) | Instalación TLS-segura de devDependencies en `frontend/package.json`, `vitest.config.ts`, `playwright.config.ts`, 4 suites unitarias P0 (incluyendo verificación cookie AES-256-GCM `< 3,800 B`), E2E smoke desktop+móvil, `.ai-eng/harness.config.json` (`test: enabled`) y `.github/workflows/ci.yml`. |

> **Regla de coordinación estricta:** Ningún archivo se edita en dos zonas. Al cierre de **Zona A**, el repo debe compilar limpio con `npm --prefix frontend run typecheck` (para ello Zona A puede dejar firmas compatibles o coordinar que Zona B actualice inmediatamente los 5 consumidores UI antes de cerrar `build`). En el flujo real, ejecutamos **Zona A → Zona B → Zona C → `sdd-verify`** en orden estricto.

---

## 2. Desglose Atómico de Tareas por Zona

### ZONA A — `backend-builder` (`Model: inherit`)

> **Archivos permitidos (exclusivos de Zona A):**
> - **Crear:**
>   - `frontend/lib/server/auth-cookies.ts`
>   - `frontend/lib/server/bff-security.ts`
>   - `frontend/lib/server/supabase-server.ts`
>   - `frontend/proxy.ts`
>   - `frontend/app/api/auth/session/route.ts`
>   - `frontend/app/api/auth/login/route.ts`
>   - `frontend/app/api/auth/mfa/verify/route.ts`
>   - `frontend/app/api/auth/mfa/cancel/route.ts`
>   - `frontend/app/api/auth/signup/route.ts`
>   - `frontend/app/api/auth/logout/route.ts`
>   - `frontend/app/api/auth/mfa/factors/route.ts`
>   - `frontend/app/api/auth/mfa/enroll/route.ts`
>   - `frontend/app/api/auth/mfa/factors/[factorId]/route.ts`
>   - `frontend/app/api/auth/mfa/trusted-devices/route.ts`
>   - `frontend/app/api/auth/password/route.ts`
>   - `frontend/app/api/auth/email/route.ts`
>   - `frontend/app/api/supabase/[scope]/[...path]/route.ts`
>   - `frontend/app/api/storage/vouchers/upload/route.ts`
>   - `frontend/app/api/storage/vouchers/sign/route.ts`
>   - `supabase/tests/rls_phase1b.sql`
> - **Modificar:**
>   - `frontend/lib/types.ts`
>   - `frontend/lib/supabase.ts`
>   - `frontend/lib/customer-auth-context.tsx`
> - **Prohibido en Zona A:** `frontend/components/*`, `frontend/app/admin/*`, `frontend/package.json`, `.ai-eng/harness.config.json`, `.github/*`, `.env*`.

#### Paso A1 — Tipos cliente y helpers puros exportables
- **Archivo:** `frontend/lib/types.ts` (modificar)
- **Cambios:**
  - Redefinir `AuthSession` eliminando `access_token`, `refresh_token` y `session_created_at`:
    ```ts
    export interface AuthSession {
      user: { id: string; email: string };
      aal: 'aal1' | 'aal2' | null;
      expires_at: number;
    }
    ```
  - Exportar `getPreviousMonthPrefix(todayIso: string): string` (aritmética sobre año/mes `YYYY-MM`, sin bugs de TZ UTC) y `toSafeLocalImageUrl(url: string | null | undefined): string | null` para reutilización directa en Zona B y pruebas unitarias en Zona C.
- **Verificación:** Revisión de tipos exportados en `frontend/lib/types.ts`.

#### Paso A2 — Cifrado AES-256-GCM y cookies `HttpOnly` (Decisión 2A + Guardrail #3)
- **Archivo:** `frontend/lib/server/auth-cookies.ts` (crear)
- **Cambios:**
  - Constantes: `COOKIE_CUSTOMER_SESSION = 'gj_customer_session'`, `COOKIE_ADMIN_SESSION = 'gj_admin_session'`, `COOKIE_MFA_PENDING = 'gj_mfa_pending'`, `COOKIE_MFA_DEVICE = 'gj_mfa_device'`, `SESSION_MAX_AGE_DAYS = 30`, `SESSION_MAX_AGE_MS = 30 * 86_400_000`, `MAX_SEALED_COOKIE_BYTES = 3800`.
  - Interfaz server-only `ServerAuthSession { access_token, refresh_token, expires_at, session_created_at, user: { id, email } }` y `MfaPendingCookiePayload { session: ServerAuthSession; factorId: string; scope: 'customer' | 'admin' }`.
  - **Guardrail #3 (Fail-closed en producción/Vercel):** Función `resolveSessionCookieSecret()`:
    - Lee `process.env.SESSION_COOKIE_SECRET?.trim() ?? ''`.
    - Calcula longitud en bytes UTF-8 (`new TextEncoder().encode(secret).byteLength`).
    - Si `process.env.NODE_ENV === 'production' || Boolean(process.env.VERCEL)`: si el secreto falta o tiene `< 32` bytes → lanza `SessionSecretConfigError` (**fail-closed**; jamás genera clave efímera ni usa fallback en serverless/producción).
    - Solo si `process.env.NODE_ENV !== 'production' && !process.env.VERCEL`: si falta o `< 32` bytes, usa una constante determinista exclusiva de desarrollo local (`DEV_ONLY_SESSION_COOKIE_SECRET`).
  - `sealCookiePayload<T>(payload: T): Promise<string>` usando `crypto.subtle` (`AES-GCM`, clave SHA-256 de 32 bytes, IV aleatorio de 12 bytes, formato `v1.<base64url(iv||ciphertext+tag)>`). Valida `Buffer.byteLength(sealed, 'utf8') <= MAX_SEALED_COOKIE_BYTES` (3,800 B); si excede, lanza error controlado antes de emitir `Set-Cookie`.
  - `unsealCookiePayload<T>(raw: string | undefined | null): Promise<T | null>` con manejo fail-closed (devuelve `null` ante formato inválido, tag manipulado o secreto distinto; relanza `SessionSecretConfigError` si falta secreto en prod/Vercel).
  - `isSessionWithinMaxAge(session: ServerAuthSession, nowMs?: number): boolean` aplicando `SESSION_MAX_AGE_DAYS = 30` en servidor.
  - `toPublicAuthSession(session: ServerAuthSession): AuthSession` (extrae `aal` del JWT en servidor sin exponer el JWT).
  - `isSecureCookieRequest(request: NextRequest | Request): boolean`: `true` cuando `x-forwarded-proto === 'https'`, URL `https:`, o (`NODE_ENV === 'production'` y host no es `localhost`/`127.0.0.1`).
  - Helpers `applyCookie(response, name, value, options)` y `clearCookie(response, name, path, request)` fijando siempre `httpOnly: true`, `sameSite: 'lax'`, `secure: isSecureCookieRequest(request)`.

#### Paso A3 — Seguridad BFF: CSRF, Allowlist estricta y tope `< 4 MB` (Guardrails #1 y #2)
- **Archivo:** `frontend/lib/server/bff-security.ts` (crear)
- **Cambios:**
  - `verifyCsrfOrigin(request: Request): { ok: true } | { ok: false; reason: string }`:
    - Rechaza inmediatamente si `sec-fetch-site` es `'cross-site'`.
    - Valida `origin` (o `referer` si `origin` ausente) contra el origen real de la petición (considerando `x-forwarded-host` + `x-forwarded-proto` en Vercel o `request.url`). Si no coincide o faltan ambos headers en mutación → `{ ok: false }`.
  - **Guardrail #1 (Allowlist explícita por scope + recurso + método HTTP):**
    - `ADMIN_REST_ALLOWLIST: Record<string, readonly HttpMethod[]>` con exactamente las 12 rutas permitidas en `spec.md §5.3`.
    - `CUSTOMER_REST_ALLOWLIST: Record<string, readonly HttpMethod[]>` con exactamente las 9 rutas permitidas en `spec.md §5.3` (incluyendo `site_feedback: ['POST']` con flag `allowAnonFallback: true`).
    - `validateSupabaseProxyTarget(scope, segments, method)`: bloquea `..`, `\`, control chars, segmentos vacíos, más de 2 segmentos o cualquier combinación `(scope, resource, method)` fuera del allowlist → devuelve `{ ok: false, status: 403 }`.
    - `sanitizePreferHeader(raw: string | null): string | null`: allowlist estricta de directivas PostgREST legítimas (`return=representation`, `return=minimal`, `resolution=merge-duplicates`, `count=exact`).
  - **Guardrail #2 (Upload `< 4 MB` con `413` y magic bytes server-side):**
    - `MAX_BFF_UPLOAD_BYTES = 4 * 1024 * 1024` (4,194,304 B, debajo de los 4.5 MB de Vercel Functions).
    - `UPLOAD_TOO_LARGE_ERROR_ES = 'La imagen supera el límite de 4 MB permitido. Toma una captura más ligera o recórtala e intenta nuevamente.'`.
    - `isUploadTooLarge(byteLength: number): boolean` (`byteLength >= MAX_BFF_UPLOAD_BYTES`).
    - `validateServerImageMagicBytes(bytes: Uint8Array)` (JPG `FF D8 FF`, PNG 8 B exactos, WebP `RIFF..WEBP`, HEIC ftyp `heic/heix/hevc/hevx/mif1/msf1/heim/heis` rechazando MP4/MOV/M4A).
    - `isValidUuidServer(value)` y `isValidVoucherPathServer(path)`.
  - `jsonNoStore(body, init)` helper fijando `Cache-Control: private, no-store` en todas las respuestas BFF.

#### Paso A4 — Capa Supabase Server-Side y Evaluador de `proxy.ts`
- **Archivo:** `frontend/lib/server/supabase-server.ts` (crear)
- **Cambios:**
  - Lee únicamente `NEXT_PUBLIC_SUPABASE_URL` y `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (**cero `SUPABASE_SERVICE_ROLE_KEY`**).
  - Helpers:
    - `getJwtAalServer(accessToken)` y `extractJwtEmailServer(accessToken)`.
    - `refreshSupabaseSession(refreshToken, sessionCreatedAt)` contra `POST /auth/v1/token?grant_type=refresh_token`.
    - `resolveValidServerSession(request, scope)`: lee cookie `HttpOnly` del `scope`, verifica `isSessionWithinMaxAge` (30 d), refresca si `expires_at - 60_000 <= now`, devuelve `{ session, refreshed, expired }`.
    - `verifyIsAdminServer(accessToken)`: consulta `admin_users?select=email` y valida coincidencia exacta en minúsculas contra el email del JWT.
    - `listMfaFactorsServer(accessToken)` (fail-closed: lanza error si `/auth/v1/user` falla).
    - `hasTrustedMfaDeviceServer(accessToken, userId, rawDeviceToken)` y `registerTrustedMfaDeviceServer(accessToken, userId, rawDeviceToken, userAgent)` usando `crypto.subtle.digest('SHA-256', ...)` en servidor (solo clientes no-admin).
    - `evaluateAdminProxyAccess(request: NextRequest)`:
      - Si `pathname === '/admin/login'`: si trae `gj_admin_session` válida (admin confirmado + `aal2` o sin TOTP verificado), devuelve `{ action: 'redirect', destination: '/admin', ... }`; en caso contrario `{ action: 'next', addNoIndex: true }`.
      - Para `/admin` y `/admin/*`: exige `gj_admin_session` válida (< 30 d, con refresh si corresponde), confirma `verifyIsAdminServer`, y si `aal !== 'aal2'` exige que `listMfaFactorsServer` responda OK y **0** factores TOTP verificados (fail-closed ante red/5xx o TOTP verificado → `{ action: 'redirect', destination: '/admin/login', clearAdminCookie: true }`).

#### Paso A5 — Guarda Server-Side Next.js 16 (`frontend/proxy.ts`)
- **Archivo:** `frontend/proxy.ts` (crear)
- **Cambios:**
  - `export async function proxy(request: NextRequest): Promise<NextResponse>` invocando `evaluateAdminProxyAccess(request)`.
  - Redirecciones con status **`307`** hacia `/admin/login` (limpiando `gj_admin_session` si estaba inválida/expirada/`aal1`) o hacia `/admin` desde `/admin/login` si ya tiene sesión admin válida.
  - Respuestas `NextResponse.next()` siempre con `Cache-Control: private, no-store` (y `X-Robots-Tag: noindex, nofollow` en `/admin/login`; `Set-Cookie` si se refrescó token).
  - `export const config = { matcher: ['/admin', '/admin/:path*'] };` (**sin** campo `runtime`, conforme a Next.js 16.5.3).

#### Paso A6 — Route Handlers BFF (`/api/auth/*`, `/api/supabase/*`, `/api/storage/*`)
- **Archivos (15 archivos nuevos):**
  - `frontend/app/api/auth/session/route.ts` (`GET`)
  - `frontend/app/api/auth/login/route.ts` (`POST` — maneja `scope: 'customer' | 'admin'`, TOTP, `gj_mfa_pending`, `gj_mfa_device` solo para no-admin, y sincronización segura de `gj_admin_session` + `gj_customer_session`)
  - `frontend/app/api/auth/mfa/verify/route.ts` (`POST` — modos `login`, `enroll`, `step_up`; jamás emite `gj_mfa_device` si `isAdmin`)
  - `frontend/app/api/auth/mfa/cancel/route.ts` (`POST`)
  - `frontend/app/api/auth/signup/route.ts` (`POST` — incluye upsert inicial de perfil si GoTrue entrega sesión)
  - `frontend/app/api/auth/logout/route.ts` (`POST` — soporta `scope: 'customer' | 'admin' | 'all'`, revoca en GoTrue best-effort y borra cookies)
  - `frontend/app/api/auth/mfa/factors/route.ts` (`GET`)
  - `frontend/app/api/auth/mfa/enroll/route.ts` (`POST`)
  - `frontend/app/api/auth/mfa/factors/[factorId]/route.ts` (`DELETE`)
  - `frontend/app/api/auth/mfa/trusted-devices/route.ts` (`DELETE` — limpia filas BD y borra cookie `gj_mfa_device`)
  - `frontend/app/api/auth/password/route.ts` (`POST` — valida clave actual contra GoTrue, actualiza clave y renueva cookies si es necesario)
  - `frontend/app/api/auth/email/route.ts` (`POST`)
  - `frontend/app/api/supabase/[scope]/[...path]/route.ts` (`GET`, `POST`, `PATCH`, `DELETE` — aplica `verifyCsrfOrigin` en mutaciones, `validateSupabaseProxyTarget` con Guardrail #1, resuelve/refresca cookie `HttpOnly` del `scope`, soporta `anon` únicamente en `customer` + `POST site_feedback`, reenvía query params y `Prefer` sanitizado, devuelve `Set-Cookie` si hubo refresh)
  - `frontend/app/api/storage/vouchers/upload/route.ts` (`POST` — aplica `verifyCsrfOrigin`, chequeo temprano `Content-Length >= 4 MB` → **`413`**, chequeo `file.size >= 4 MB` → **`413`** con `UPLOAD_TOO_LARGE_ERROR_ES`, `validateServerImageMagicBytes`, UUID + `kind ∈ {'voucher','boleta'}`, sube a Supabase Storage con JWT de cookie `HttpOnly`)
  - `frontend/app/api/storage/vouchers/sign/route.ts` (`POST` — aplica `verifyCsrfOrigin`, tope JSON `<= 4 KB`, valida `voucherPath`, solicita signed URL a Supabase Storage)
- **Regla de errores:** Todos los `catch` verifican `SessionSecretConfigError` → `500 { error: 'Error de configuración de seguridad en el servidor.' }` sin filtrar detalles internos ni stack traces.

#### Paso A7 — Cliente HTTP BFF (`frontend/lib/supabase.ts`) y Contexto (`frontend/lib/customer-auth-context.tsx`)
- **Archivos:** `frontend/lib/supabase.ts`, `frontend/lib/customer-auth-context.tsx` (modificar)
- **Cambios en `frontend/lib/supabase.ts`:**
  - Eliminar por completo lectura/escritura de sesiones y tokens MFA en `localStorage` (`getStoredSession`, `saveStoredSession`, `getStoredCustomerSession`, `saveStoredCustomerSession`, `getValidAdminToken`, `getValidCustomerSession`, `getOrCreateLocalMfaDeviceToken`, `trustCurrentDeviceForMfa`, `isCurrentDeviceTrustedForMfa`, `verifyIsAdmin` cliente).
  - Exportar `purgeLegacyAuthStorage()` (elimina `gj_admin_session_v1`, `gj_customer_session_v1`, `gj_mfa_device_token_v1`, `gj_my_orders_v1` de `window.localStorage` preservando `gj_cart_v1` y `gj_pending_customer_profile_v1`).
  - Exportar helpers puros para tests: `validateImageMagicBytes`, `assertValidVoucherPath`, `isValidUuid`, `getJwtAal`.
  - Redirigir todas las funciones autenticadas a `/api/auth/*`, `/api/supabase/[scope]/*` y `/api/storage/vouchers/*` con `credentials: 'same-origin'`.
  - Mantener intactas todas las funciones públicas y `/pedido/[code]#token=` (`fetchProducts`, `fetchBusinessSettings`, `fetchGuestOrder`, `uploadGuestVoucher`, `sendGuestMessage`, `authResendSignupConfirmation`).
- **Cambios en `frontend/lib/customer-auth-context.tsx`:**
  - Ejecutar `purgeLegacyAuthStorage()` al montar.
  - Bootstrap y refresco vía `GET /api/auth/session?scope=customer` (cero lectura de `localStorage`).
  - `signIn` → `POST /api/auth/login` (`scope: 'customer'`), devolviendo `mfaChallenge?: { factorId: string; email: string }` (sin `pendingSession`).
  - `completeMfaSignIn(factorId, code, trustDevice?)` → `POST /api/auth/mfa/verify` (`mode: 'login'`).
  - `cancelMfaSignIn()` → `POST /api/auth/mfa/cancel`.
  - `signUp`, `signOut`, `refreshSession` vía endpoints `/api/auth/*`.

#### Paso A8 — Suite SQL Determinista de RLS (`supabase/tests/rls_phase1b.sql`)
- **Archivo:** `supabase/tests/rls_phase1b.sql` (crear)
- **Cambios:**
  - Script SQL idempotente envuelto en `BEGIN; ... ROLLBACK;` que prueba con usuarios/datos sembrados temporalmente en la misma transacción:
    1. Re-subida de voucher en `payment_status = 'observed'` (permitido con nuevo `voucher_path`, limpia `observation_reason`; bloqueo `42501` sin nuevo `voucher_path` o cambio arbitrario).
    2. `UPDATE` en `support_messages` (solo `read_by_client = true` sobre `sender = 'admin'` propio; bloqueo `42501` si muta `body`, `sender`, `read_by_admin` o `read_by_client = false`).
    3. `aal2` en `public.is_admin()` y `trusted_mfa_devices` (admin con TOTP verificado en `aal1` → `is_admin() = false` y `admin_approve_order_payment` lanza `42501`; en `aal2` → `is_admin() = true`; cliente `aal1` en `trusted_mfa_devices` bloqueado `42501`, en `aal2` permitido).
    4. Idempotencia `admin_approve_order_payment` + `ledger_entries` (1 solo asiento, `already_approved = false → true`), rechazo `P0001` en `forcePayNow` con `total_amount IS NULL`, y rechazo `42501` en `INSERT` directo de cliente en `order_items` sobre pedido `approved`.
  - Si el bloque prueba `create_customer_order` o avanza secuencias, incluye restauración de `orders_code_seq` si la tabla `orders` quedó vacía para no dejar saltos.
- **Check Zona A:** Ejecutar `supabase/tests/rls_phase1b.sql` en transacción read-only contra `hyrpcesnhclpnhjjipus` (vía `supabase_mcp` `execute_sql` o `psql`, verificando 0 filas residuales) y comprobar que todos los módulos server-side compilan sin errores propios.

---

### ZONA B — `frontend-builder` (`Model: Gemini Helium (High)`)

> **Archivos permitidos (exclusivos de Zona B):**
> - **Crear:**
>   - `frontend/app/admin/login/page.tsx`
>   - `frontend/components/admin/AdminLoginPageClient.tsx`
> - **Modificar:**
>   - `frontend/app/admin/page.tsx`
>   - `frontend/components/admin/AdminLogin.tsx`
>   - `frontend/components/admin/AdminApp.tsx`
>   - `frontend/components/admin/AdminFinanzasView.tsx`
>   - `frontend/components/cuenta/CuentaPortal.tsx`
>   - `frontend/components/tienda/CheckoutPageClient.tsx`
> - **Prohibido en Zona B:** `frontend/lib/*`, `frontend/proxy.ts`, `frontend/app/api/*`, `frontend/package.json`, `.ai-eng/*`, `.github/*`, `supabase/*`, `.env*`.

#### Paso B1 — Ruta pública y ligera `/admin/login`
- **Archivos:** `frontend/app/admin/login/page.tsx`, `frontend/components/admin/AdminLoginPageClient.tsx` (crear)
- **Cambios:**
  - `page.tsx`: metadata `title: 'Acceso Administrativo'`, `robots: { index: false, follow: false }`, renderiza `<AdminLoginPageClient />` (sin importar `AdminApp`).
  - `AdminLoginPageClient.tsx`: usa `useRouter()` y `usePwaInstall()`, pasa `onSuccess={() => { router.replace('/admin'); router.refresh(); }}` a `<AdminLogin />`.

#### Paso B2 — Adaptación de `AdminLogin.tsx` y `AdminApp.tsx`
- **Archivos:** `frontend/components/admin/AdminLogin.tsx`, `frontend/components/admin/AdminApp.tsx`, `frontend/app/admin/page.tsx` (modificar)
- **Cambios:**
  - `AdminLogin.tsx`:
    - Llama `purgeLegacyAuthStorage()` en montaje.
    - Usa `adminAuthSignIn(email, password)`, `authVerifyMfaLogin(factorId, code, false)` y `authCancelMfaLogin()`.
    - `mfaChallenge` guarda solo `{ factorId: string; email: string }` (cero tokens en estado React).
    - Mantiene intacta la UI aprobada (sin pestaña *"Primera vez"*, sin checkbox de 30 días, `BrandLogo`, accesibilidad `role="alert"`).
  - `AdminApp.tsx`:
    - Elimina import y render de `<AdminLogin />` como compuerta inicial (ahora `/admin` está protegido por `frontend/proxy.ts`).
    - En montaje, llama `purgeLegacyAuthStorage()` y `fetchAuthSession('admin')`: si `session` llega nulo o una petición responde `401`, redirige con `router.replace('/admin/login')`.
    - En `handleLogout`: llama `authSignOut('admin')` y `router.replace('/admin/login')`.
    - Revisa que no haya `setState` síncrono dentro de `useEffect` (regla React 19 ESLint).

#### Paso B3 — Adaptación de `CuentaPortal.tsx`, `CheckoutPageClient.tsx` y `AdminFinanzasView.tsx`
- **Archivos:** `frontend/components/cuenta/CuentaPortal.tsx`, `frontend/components/tienda/CheckoutPageClient.tsx`, `frontend/components/admin/AdminFinanzasView.tsx` (modificar)
- **Cambios:**
  - `CuentaPortal.tsx`:
    - Eliminar toda lectura de `session.access_token` y `pendingSession.access_token`.
    - Usar `session.aal !== 'aal2'` para `disableMfaNeedsStepUp`.
    - Usar los nuevos wrappers BFF de `frontend/lib/supabase.ts` (`authGetMfaOverview`, `authEnrollTotp`, `authVerifyMfaEnroll`, `authVerifyMfaStepUp`, `authUnenrollTotp`, `revokeAllTrustedMfaDevices`, `authChangePassword`, `authChangeEmail`, `authCancelMfaLogin`).
    - Reemplazar helper local `toSafeImageUrl` por `toSafeLocalImageUrl` importado desde `@/lib/types`.
    - Actualizar estado `mfaChallenge` a `{ factorId: string; email: string }` y llamar `completeMfaSignIn(factorId, code, trustDevice)` / `cancelMfaSignIn()`.
  - `CheckoutPageClient.tsx`:
    - Actualizar `mfaChallenge` a `{ factorId: string; email: string }`, llamadas a `completeMfaSignIn(factorId, code, trustDevice)` y `cancelMfaSignIn()`, eliminando referencias a `access_token`.
  - `AdminFinanzasView.tsx`:
    - Reusar `getPreviousMonthPrefix` desde `@/lib/types` en lugar de cálculo inline duplicado.
- **Check Zona B:**
  ```powershell
  npm --prefix frontend run typecheck; npm --prefix frontend run lint
  ```
  (Ambos deben quedar en **0 errores**; y `rg "access_token|refresh_token|gj_admin_session_v1|gj_customer_session_v1|gj_mfa_device_token_v1" frontend/components frontend/app` sin coincidencias de lectura/escritura en cliente.)

---

### ZONA C — `qa-verifier` (`Model: Gemini Helium (High)`)

> **Archivos permitidos (exclusivos de Zona C):**
> - **Modificar:**
>   - `frontend/package.json` (y `frontend/package-lock.json`)
>   - `.ai-eng/harness.config.json`
> - **Crear:**
>   - `frontend/vitest.config.ts`
>   - `frontend/tests/setup.ts`
>   - `frontend/tests/unit/types-dates.test.ts`
>   - `frontend/tests/unit/cart-context.test.tsx`
>   - `frontend/tests/unit/validation-and-files.test.ts`
>   - `frontend/tests/unit/bff-auth-and-proxy.test.ts`
>   - `frontend/playwright.config.ts`
>   - `frontend/tests/e2e/smoke.spec.ts`
>   - `.github/workflows/ci.yml`
> - **Prohibido en Zona C:** Editar código productivo (`frontend/app/*`, `frontend/components/*`, `frontend/lib/*`, `frontend/proxy.ts`), tocar `.env*`.

#### Paso C1 — Instalación TLS-segura de Vitest + RTL + Playwright
- **Archivos:** `frontend/package.json`, `frontend/package-lock.json`
- **Procedimiento obligatorio en Windows (Node v22.14.0):**
  - Exportar raíces confiables de `Cert:\LocalMachine\Root` y `Cert:\CurrentUser\Root` a `C:\Users\USER\.gemini\antigravity\brain\fbbf567a-08d4-47e3-9a49-70c5203bbea3\scratch\win-root-cas.pem` (nunca dentro del repo ni deshabilitando `strict-ssl`).
  - Ejecutar con `$env:NODE_EXTRA_CA_CERTS`:
    ```powershell
    npm --prefix frontend install -D vitest @vitejs/plugin-react jsdom @testing-library/react @testing-library/jest-dom @testing-library/user-event @playwright/test
    ```
  - Instalar Chromium de Playwright (`npx --prefix frontend playwright install chromium` con `$env:NODE_EXTRA_CA_CERTS`).
  - Agregar scripts a `frontend/package.json`: `"test": "vitest run"`, `"test:watch": "vitest"`, `"test:e2e": "playwright test"`.

#### Paso C2 — Configuración Vitest y 4 Suites Unitarias P0
- **Archivos:**
  - `frontend/vitest.config.ts` (`@vitejs/plugin-react`, alias `@/` → `./`, `environment: 'jsdom'`, `setupFiles: ['./tests/setup.ts']`, `include: ['tests/unit/**/*.test.{ts,tsx}']`)
  - `frontend/tests/setup.ts` (`@testing-library/jest-dom/vitest`, limpieza `cleanup()` + `localStorage.clear()` por test)
  - `frontend/tests/unit/types-dates.test.ts`:
    - `getPeruDateIso` en `00:00–04:59 UTC` vs `>= 05:00 UTC`; `getPeruTodayIso` con `vi.useFakeTimers()` en `2027-01-01T03:30:00Z` → `'2026-12-31'`; `getPreviousMonthPrefix` (`'2027-01-01'` → `'2026-12'`, `'2026-03-10'` → `'2026-02'`, `'2026-11-30'` → `'2026-10'`); `formatPEN`, `getShortDisplayName`, `formatRelativeTime`.
  - `frontend/tests/unit/cart-context.test.tsx`:
    - `hydrated` (`false` → `true`), variantes Brahma (`productId::variant`), tope 300, carrito fijo vs mixto (`hasQuotedItems`, `estimatedTotal === null`), `syncCatalog` actualizando precios y `AGOTADO`, `hasUnavailableItems`, rechazo `addItem` si `AGOTADO`, recuperación ante `localStorage` corrupto.
  - `frontend/tests/unit/validation-and-files.test.ts`:
    - `validateImageMagicBytes`: JPG, PNG 8 B válido vs PNG 4 B truncado, WebP, HEIC (`heic`, `mif1`) válidos vs MP4/MOV/M4A (`ftypisom`, `ftypmp42`, `ftypqt  `, `ftypM4A `), `0 B`, `> 5 MB`.
    - `isValidUuid`, `assertValidVoucherPath` (`..`, `//`, `\`), `toSafeLocalImageUrl`, `form-validation.ts`, `classifyPeruCoordinates` (`geo-delivery.ts`) y `purgeLegacyAuthStorage` (borra las 4 claves legadas y preserva `gj_cart_v1`).
  - `frontend/tests/unit/bff-auth-and-proxy.test.ts` (`// @vitest-environment node`):
    - **Cota de tamaño de cookie cifrada AES-256-GCM (requisito explícito del dueño):** sella una `ServerAuthSession` realista (JWT de ~1,200 B + `refresh_token` de 64 chars + `user` + timestamps) y aserta:
      - `Buffer.byteLength(sealed, 'utf8') < 3800` (cómodamente por debajo de ~3.8 KB y del tope RFC 6265 de 4,096 B).
      - Round-trip `unsealCookiePayload` recupera el payload exacto; mutar 1 byte del ciphertext devuelve `null`.
      - Un payload inflado que supere `3,800 B` es rechazado con error controlado.
    - **Guardrail #3 (Fail-closed):** con `NODE_ENV = 'production'` o `VERCEL = '1'` y `SESSION_COOKIE_SECRET` ausente o `< 32` bytes (`'short-secret'`), `sealCookiePayload` y `unsealCookiePayload` lanzan `SessionSecretConfigError` (sin clave efímera).
    - **Tope 30 días server-side:** `isSessionWithinMaxAge` devuelve `true` a los 29 d y `false` a los 31 d.
    - **Guardrail #1 (Allowlist explícita) + CSRF:** `verifyCsrfOrigin` bloquea `Origin: https://evil.example` y `Sec-Fetch-Site: cross-site`; `validateSupabaseProxyTarget` acepta rutas/métodos permitidos y rechaza `403` ante `customer` → `ledger_entries`, `admin` → `DELETE orders`, `..`, `\`, o RPC no listada.
    - **Guardrail #2 (Upload `< 4 MB` → `413`):** invoca `POST` de `/api/storage/vouchers/upload` con `Content-Length >= 4 * 1024 * 1024` y con `File` de `4 * 1024 * 1024` bytes → verifica HTTP **`413`** y mensaje en español claro.
    - **Guarda `frontend/proxy.ts`:** sin cookie → `307` `/admin/login`; cookie vencida > 30 d → `307` `/admin/login` limpiando cookie; admin `aal1` con TOTP verificado (o fallo `/auth/v1/user`) → `307` `/admin/login`; admin `aal2` válido → `200` (`NextResponse.next()`) con `Cache-Control: private, no-store`; `/admin/login` sin cookie → `200` con `X-Robots-Tag: noindex, nofollow`.
- **Check:** `npm --prefix frontend run test` pasa al 100 %.

#### Paso C3 — Playwright E2E Smoke (`desktop-1280x800` y `mobile-390x844`)
- **Archivos:** `frontend/playwright.config.ts`, `frontend/tests/e2e/smoke.spec.ts`
- **Cambios:**
  - `webServer`: `npm run start` en `http://localhost:3000`, `reuseExistingServer: !process.env.CI`, enviando `SESSION_COOKIE_SECRET` de prueba en el entorno del `webServer` si no está definido en el host (para que `next start` con `NODE_ENV=production` arranque fail-safe en local/CI sin tocar `.env.local`).
  - Proyectos: `desktop-1280x800` y `mobile-390x844`.
  - 4 flujos deterministas (sin mutar producción):
    1. `/catalogo` → agregar producto → `CartDrawer` → `/checkout` (hidratado + vacío).
    2. `GET /admin` sin cookie → redirección `307` a `/admin/login` (verifica status/URL, sin `AdminApp` y sin pestaña *"Primera vez"*).
    3. `/pedido/GJ-999?token=11111111-1111-4111-8111-111111111111` → URL limpia a `#token=...`, headers `Referrer-Policy: no-referrer` + `X-Robots-Tag: noindex, nofollow, noarchive` y estado controlado *"Pedido no encontrado"*.
    4. `/manifest.webmanifest` (JSON válido sin `/admin`) y `/checkout` (`Permissions-Policy: camera=(), microphone=(), geolocation=(self)` y CSP sin wildcard `*.supabase.co`).

#### Paso C4 — Harness `ai-eng` y GitHub Actions CI
- **Archivos:** `.ai-eng/harness.config.json` (modificar), `.github/workflows/ci.yml` (crear)
- **Cambios:**
  - `.ai-eng/harness.config.json`: activar `checks.test = { "enabled": true, "command": "npm --prefix frontend run test", "required": true }`.
  - `.github/workflows/ci.yml`:
    - `on: { push: { branches: [dev, main] }, pull_request: { branches: [dev, main] } }`, `permissions: { contents: read }`.
    - Job `quality`: `actions/checkout@v4`, `actions/setup-node@v4` (Node `22`, caché `frontend/package-lock.json`), `npm --prefix frontend ci`, `typecheck`, `lint`, `test`, `build` (con env vars públicas dummy seguras y `SESSION_COOKIE_SECRET` de prueba de 64 chars para CI).
    - Job `e2e-smoke` (`needs: quality`): instala Chromium Playwright con caché, compila/descarga build y ejecuta `npm --prefix frontend run test:e2e`, subiendo `frontend/playwright-report` solo `if: failure()`.

---

## 3. Riesgos y Estrategia de Rollback

| Riesgo | Impacto | Mitigación | Rollback |
| --- | --- | --- | --- |
| Falta `SESSION_COOKIE_SECRET` en Vercel Preview/Production | Alto (login/sesión y `/admin` devuelven `500` por fail-closed) | Cargar `SESSION_COOKIE_SECRET` en Vercel Preview y Production **antes** de hacer push a `dev`; ver comandos exactos en la entrega del plan. | Configurar la variable en Vercel y re-desplegar; no requiere cambios de código. |
| Sesiones previas en `localStorage` | Bajo (esperado) | `purgeLegacyAuthStorage()` limpia claves viejas al montar sin afectar `gj_cart_v1`; usuarios inician sesión 1 vez. | N/A (comportamiento deseado de seguridad). |
| Error `413` de Vercel Functions si un cliente sube foto sin comprimir | Medio | Cliente sigue comprimiendo a JPEG (~80–450 KB) + BFF valida `< 4 MB` con mensaje `413` claro en español. | Ajustar calidad de compresión cliente si hiciera falta. |
| Caché Turbopack/Google Fonts en Windows al correr `next build` tras `next dev` | Medio | Detener `next dev` y borrar `frontend/.next` antes de `ai-eng verify --record`. | `Remove-Item -Recurse -Force frontend\.next`. |
| Regresión en `/admin` o `/cuenta` | Alto | Todo en rama `fix/audit-phase-1b` (nunca `main`), validado con Vitest + Playwright + `code-reviewer` + `browser` antes del merge a `dev`. | `git revert` del merge en `dev` (0 migraciones SQL que revertir). |

---

## 4. Plan de Verificación (`AC-01` .. `AC-11`)

### Matriz AC → Evidencia

| AC | Verificación |
| --- | --- |
| **AC-01** (`[A-01]` 0 tokens en `localStorage` y `document.cookie`, cookies `HttpOnly`) | Unit (`bff-auth-and-proxy.test.ts`) + inspección en navegador real (`browser` subagent) + grep en `frontend/`. |
| **AC-02** (limpieza `localStorage` legado preservando `gj_cart_v1`) | Unit (`validation-and-files.test.ts` → `purgeLegacyAuthStorage`) + chequeo en navegador. |
| **AC-03** (CSRF `403`, allowlist explícita `403`, upload `>= 4 MB` → `413`, fail-closed `SESSION_COOKIE_SECRET`, cookie AES-256-GCM `< 3,800 B`) | Unit (`bff-auth-and-proxy.test.ts`) con pruebas directas a helpers y Route Handlers. |
| **AC-04** (tope 30 d server-side + 2FA cliente `gj_mfa_device` + admin sin bypass) | Unit (`bff-auth-and-proxy.test.ts`) + RLS SQL (`rls_phase1b.sql`) + auditoría `code-reviewer`. |
| **AC-05** (`frontend/proxy.ts`: `307` `/admin` → `/admin/login`, `aal1` bloqueado, `/admin/login` aislado) | Unit (`bff-auth-and-proxy.test.ts`) + Playwright E2E (`smoke.spec.ts`) + `browser` (`390×844` y `1280×800`). |
| **AC-06** (0 `SUPABASE_SERVICE_ROLE_KEY` + `/pedido/[code]#token=` intacto) | Grep en `frontend/` + Playwright E2E flujo #3. |
| **AC-07** (Vitest + RTL P0 100 % PASS) | `npm --prefix frontend run test`. |
| **AC-08** (Harness `ai-eng` con `test` activo) | `ai-eng verify --record --spec audit-phase-1b` (`typecheck` + `lint` + `test` + `build` = PASS). |
| **AC-09** (RLS SQL Suite determinista `BEGIN ... ROLLBACK`) | Ejecución de `supabase/tests/rls_phase1b.sql` contra `hyrpcesnhclpnhjjipus` verificando 0 filas residuales. |
| **AC-10** (Playwright E2E Smoke desktop + móvil) | `npm --prefix frontend run test:e2e`. |
| **AC-11** (CI `.github/workflows/ci.yml` válido) | Revisión de sintaxis/triggers/permisos/pasos por `code-reviewer` y `qa-verifier`. |

### Comandos Obligatorios de `sdd-verify` (al finalizar Zona C)
1. Limpiar `frontend/.next` si hubo `next dev` abierto.
2. `ai-eng verify --record --spec audit-phase-1b` (ejecuta `typecheck` + `lint` + `test` + `build`).
3. `npm --prefix frontend run test:e2e` (Playwright `desktop-1280x800` y `mobile-390x844`).
4. Revisión adversaria con ojos frescos: `code-reviewer` (`Model: inherit`, pasando únicamente objetivo, `spec.md` y `git diff`).
5. Verificación visual/funcional en vivo: `browser` (`Model: flash`) en `390×844` y `1280×800` probando `/admin` → `307` `/admin/login`, `/cuenta`, `/checkout` y `/pedido/GJ-999?token=...`.
