# Spec: Remediación Fase 1B — Sesiones `HttpOnly` + `proxy.ts` en `/admin`, Suite de Tests (Vitest/RTL/Playwright/RLS) y CI (`audit-phase-1b`)

- **Slug:** `audit-phase-1b`
- **Created:** 2026-12-31
- **Status:** Verified (Decisiones 1A + 2A + 3 guardrails verificados; `code-reviewer` APPROVE)
- **Source Audit:** Informe de Auditoría Integral (`dev` @ `804d1cb`) — Fase 1B (`[A-01]`, `[A-02]` parte server-side, `[A-09]`)
- **Predecessor Specs:**
  - `.ai-eng/specs/audit-phase-0/spec.md` (`Verified`)
  - `.ai-eng/specs/audit-phase-1a/spec.md` (`Verified` — 21 migraciones aplicadas hasta `20261231031814_harden_order_items_insert_and_toctou.sql`)
- **Target Branch:** `dev` (preview Vercel; **prohibido** empujar a `main` sin aprobación explícita del dueño)

---

## 1. Problem & Goal

Tras completar Fase 0 y Fase 1A, persisten **3 brechas Altas (`[A-01]`, `[A-02]` parte server-side y `[A-09]`)** en `frontend/` y en la gobernanza de calidad del repositorio:

1. **Tokens de sesión y bypass 2FA expuestos a JavaScript (`[A-01]`):** `frontend/lib/supabase.ts` persiste `access_token`, `refresh_token` y `session_created_at` en `localStorage` (`gj_admin_session_v1`, `gj_customer_session_v1`), así como el secreto de dispositivo confiable de 30 días (`gj_mfa_device_token_v1`). Combinado con `script-src 'self' 'unsafe-inline'` en `frontend/next.config.ts`, cualquier XSS futuro o extensión maliciosa puede exfiltrar credenciales activas por 30+ días o alterar `session_created_at` en el navegador.
2. **Ausencia de protección server-side para `/admin` (`[A-02]` parte server-side):** `frontend/app/admin/page.tsx` renderiza directamente `<AdminApp />` sin guarda previa en servidor (`frontend/proxy.ts` en Next.js 16.5.3). Esto entrega el HTML y el árbol cliente de `/admin` a visitantes no autenticados antes de validar la sesión en el navegador.
3. **Cobertura de tests automatizados al 0 % y sin CI (`[A-09]`):** `frontend/package.json` solo tiene `typecheck`, `lint` y `build`; `.ai-eng/harness.config.json` mantiene `checks.test.enabled = false`, y no existe `.github/workflows/ci.yml`, Vitest, Playwright ni una suite SQL reproducible para validar regresiones de RLS en PostgreSQL.

**Objetivo:**
1. Migrar las sesiones (`admin` y `customer`) y el token de dispositivo confiable 2FA fuera de `localStorage` hacia **cookies `HttpOnly; SameSite=Lax; Path=/` (`Secure` en HTTPS/producción)** mediante una capa BFF en Route Handlers de Next.js (`/api/auth/*`, `/api/supabase/*`, `/api/storage/*`), sin exponer jamás `access_token`, `refresh_token` ni `mfa_device_token` al JavaScript del navegador y sin introducir `SUPABASE_SERVICE_ROLE_KEY`.
2. Proteger `/admin` desde el servidor con **`frontend/proxy.ts`** (convención oficial de Next.js `16.5.3`), separando `/admin/login` (pública y ligera) de `/admin` (redirigiendo `307` antes de servir el bundle administrativo si no existe cookie válida o si un admin con TOTP verificado está en `aal1`), preservando el **100 % de los invariantes de Fase 0 y Fase 1A**.
3. Incorporar la **base de calidad y pruebas automatizadas**: Vitest + React Testing Library (tests unitarios P0), suite SQL determinista de RLS (`supabase/tests/rls_phase1b.sql`), Playwright E2E smoke (desktop + móvil), activación del check `test` en `.ai-eng/harness.config.json` y pipeline `.github/workflows/ci.yml`.

---

## 2. Non-Goals (Out of Scope)

Para mantener el alcance estrictamente acotado y evitar regresiones:

- **Excluidos — Fase 2:**
  - Refactorización o división de archivos monolíticos (`CuentaPortal.tsx`, `supabase.ts`, `CheckoutPageClient.tsx`, `AdminPedidosView.tsx`, `AdminApp.tsx`) (`[M-01]`). *(Solo se permiten exports puros mínimos de helpers existentes para testabilidad.)*
  - Paginación server-side de `orders` y `ledger_entries`, migración a Supabase Realtime o reducción de intervalos de polling (`[A-05]`).
  - Límite > 6 pedidos en `ChatFloatWidget` (`[M-04]` restante), `AbortController`, TTL en `signedCache`, `navigator.locks`, `error.tsx`/`global-error.tsx` (`[M-05]`) y `noUncheckedIndexedAccess` en `tsconfig.json` (`[B-06]`).
- **Excluidos — Fase 3:**
  - Filtro `/catalogo?categoria=SERVICIOS` (`[M-02]`), ajuste offline de `public/sw.js` (`[M-07]`), reactivación de `next/image` (`[M-08]`), corrección de `getSiteUrl()`/`robots.ts`, actualización de `docs/SPECS.md` (`[M-09]`) y pulido visual/copy en navegador (`[B-01]`..`[B-06]`).
- **Excluidos por invariante de seguridad y BD:**
  - **Cero migraciones destructivas** de esquema PostgreSQL ni cambios en reglas de negocio o catálogo.
  - **Cero uso de `SUPABASE_SERVICE_ROLE_KEY`** en `frontend/` ni en Route Handlers; todas las llamadas a Supabase siguen usando `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` + JWT del usuario respetando 100 % RLS.
  - No se elimina `script-src 'unsafe-inline'` (requerido por Next.js sin nonces dinámicos por request; el cierre real del impacto XSS sobre credenciales se logra sacando los tokens de `localStorage` hacia cookies `HttpOnly`).

---

## 3. Análisis Arquitectónico — Bloque 1 (`[A-01]` + `[A-02]` server-side)

### 3.1 Comparación de Alternativas: Opción A (BFF Propio) vs Opción B (`@supabase/ssr`)

| Criterio | Opción A — BFF Route Handlers propios (`/api/auth/*`, `/api/supabase/*`, `/api/storage/*`) + `proxy.ts` **(RECOMENDADA)** | Opción B — `@supabase/ssr` + `@supabase/supabase-js` |
| --- | --- | --- |
| **Cookies `HttpOnly` reales** | **Sí (100 %).** `access_token`, `refresh_token`, sesión pendiente MFA y `mfa_device_token` nunca llegan al JS del navegador (`document.cookie` y `localStorage` quedan libres de secretos). | **No con `createBrowserClient`.** `@supabase/ssr` necesita cookies legibles por JS (`HttpOnly: false`) para que el navegador envíe `Bearer <jwt>` directo a `supabase.co`. Un XSS sigue pudiendo leer las cookies. Lograr `HttpOnly` real con `@supabase/ssr` exigiría mover igualmente todas las llamadas a Route Handlers / Server Actions. |
| **Dependencias y peso de bundle** | **0 dependencias nuevas** de Supabase SDK; mantiene el cliente tipado en `frontend/lib/supabase.ts` hablando con endpoints same-origin `/api/*`. | Agrega `@supabase/supabase-js` + `@supabase/ssr` (~45+ KB gzip adicionales en cliente) y reescritura innecesaria de la capa HTTP existente. |
| **Control de `SESSION_MAX_AGE_DAYS = 30` y 2FA** | **100 % server-side.** `session_created_at` y `gj_mfa_device` viven sellados en cookies `HttpOnly`; el servidor aplica el tope de 30 días y valida `trusted_mfa_devices` sin exponer jamás el token plano al cliente. | No cubre el token custom `gj_mfa_device_token_v1` ni el tope absoluto `SESSION_MAX_AGE_DAYS = 30` (GoTrue rota refresh tokens indefinidamente si se usan). |
| **Respeto a RLS (`service_role` = 0)** | **Sí (100 %).** Los Route Handlers reenvían `apikey: NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` + `Authorization: Bearer <jwt_cookie>`. | Sí, cuando usa publishable key. |
| **Latencia y costos Vercel** | Tráfico público (`/`, `/catalogo`, `fetchProducts`, `fetchBusinessSettings`) y enlaces compartidos `/pedido/[code]#token=` siguen yendo directo a Supabase (0 invocaciones extra). Solo sesiones autenticadas pasan por `/api/*`. | Similar si se usara BFF; menor en llamadas directas del browser pero sin protección `HttpOnly`. |

**Decisión recomendada:** **Opción A (BFF Route Handlers propios + `frontend/proxy.ts`)**, única arquitectura que entrega cookies `HttpOnly` verdaderas contra XSS con cero dependencias SDK extra y preservando el 100 % de los invariantes de Fase 0 y Fase 1A.

---

### 3.2 Diseño de Cookies `HttpOnly` y Presupuesto de Tamaño (`< 4,096 B` por cookie)

Cada cookie RFC 6265 tiene un tope práctico de **4,096 bytes** (nombre + valor + atributos). Un JWT de Supabase GoTrue pesa ~900–1,200 bytes; `refresh_token` ~20–64 bytes; metadatos (`expires_at`, `session_created_at`, `user`) ~140 bytes. Con sobrecarga AES-256-GCM + base64url (~1.34×), una sesión completa ocupa **~1,500–2,100 bytes**, siempre holgadamente por debajo de 4 KB al mantener cookies separadas por propósito:

| Cookie | `HttpOnly` | `SameSite` | `Path` | `Max-Age` | `Secure` | Contenido sellado |
| --- | :---: | :---: | :---: | :---: | :---: | --- |
| `gj_customer_session` | `true` | `Lax` | `/` | `2592000` (30 d) | `prod` / HTTPS | `{ access_token, refresh_token, expires_at, session_created_at, user }` |
| `gj_admin_session` | `true` | `Lax` | `/` | `2592000` (30 d) | `prod` / HTTPS | `{ access_token, refresh_token, expires_at, session_created_at, user }` *(Path `/` necesario para enviarse a `/admin`, `/api/auth/*`, `/api/supabase/admin/*` y `/api/storage/*`)* |
| `gj_mfa_pending` | `true` | `Lax` | `/api/auth` | `300` (5 min) | `prod` / HTTPS | `{ access_token, refresh_token, expires_at, session_created_at, user, factorId, scope }` mientras el usuario ingresa los 6 dígitos TOTP |
| `gj_mfa_device` | `true` | `Lax` | `/api/auth` | `2592000` (30 d) | `prod` / HTTPS | Token hex aleatorio de 32 bytes (64 chars) para `public.trusted_mfa_devices` (solo clientes no-admin) |

- **Regla de bandera `Secure`:** Activa siempre cuando `process.env.NODE_ENV === 'production'` **y** el request no proviene de `localhost`/`127.0.0.1` en HTTP (permite que `npm run start` + Playwright en `http://localhost:3000` y `next dev` funcionen sin deshabilitar seguridad en Vercel HTTPS donde `x-forwarded-proto === 'https'`).
- **Regla de tope de tamaño:** El helper `sealCookiePayload` valida `encoded.length <= 3800` antes de emitir `Set-Cookie`, fallando de forma controlada en lugar de emitir cookies truncadas silenciosamente por el navegador.
- **Sellado criptográfico aprobado (Decisión 2A + Guardrail #3 fail-closed):**
  - Cifrado autenticado **AES-256-GCM** (Web Crypto `crypto.subtle`, IV aleatorio de 12 bytes + tag de 16 bytes, formato `v1.<base64url(iv||ciphertext||tag)>`) con clave de 256 bits derivada vía SHA-256 de la variable server-only **`SESSION_COOKIE_SECRET`** (`>= 32` bytes UTF-8).
  - **Guardrail #3 (Fail-closed en producción / Vercel serverless):** Cuando `process.env.NODE_ENV === 'production' || Boolean(process.env.VERCEL)` (cubre tanto Vercel Preview como Production), si `SESSION_COOKIE_SECRET` falta o tiene `< 32` bytes UTF-8, el servidor **debe fallar cerrado** lanzando error controlado (`500` sin detalles internos al cliente). **Prohibido** generar claves efímeras en memoria o usar claves fallback en serverless/producción. Solo se permite una clave fija de desarrollo local cuando `NODE_ENV !== 'production' && !process.env.VERCEL` (dev local / Vitest).

---

### 3.3 Aislamiento y Guarda Server-Side de `/admin` con `frontend/proxy.ts` (Next.js `16.5.3`)

Verificado directamente contra `frontend/node_modules/next/dist/docs/app/api-reference/file-conventions/proxy.md` (`next@16.5.3`):
- Convención oficial: archivo `frontend/proxy.ts` (mismo nivel que `frontend/app/`).
- Firma oficial: `export async function proxy(request: NextRequest): Promise<NextResponse>`.
- Runtime: Next.js 16 ejecuta `proxy.ts` en **Node.js runtime por defecto**; **NO** se debe declarar `runtime` en `export const config` (Next.js 16 lanza error si se configura `runtime` en `proxy.ts`).
- `matcher` estático:
  ```ts
  export const config = {
    matcher: ['/admin', '/admin/:path*'],
  };
  ```
- **Separación de rutas `/admin` y `/admin/login`:**
  - `frontend/app/admin/login/page.tsx` **(nueva ruta pública, sin bundle de `AdminApp`):** renderiza únicamente `<AdminLoginPageClient />` (envuelve `<AdminLogin />` + `usePwaInstall()`). Al completar login (y TOTP si aplica), navega con `router.replace('/admin')` + `router.refresh()`. `SiteShell.tsx` ya verifica `pathname.startsWith('/admin')` (línea 65), por lo que `/admin/login` hereda automáticamente el aislamiento visual completo sin `Navbar`, `Footer`, `WhatsAppFloat`, `ChatFloatWidget`, `CartDrawer` ni `SplashScreen`.
  - `frontend/app/admin/page.tsx` **(protegida server-side por `frontend/proxy.ts`):** renderiza `<AdminApp />`. Si durante una sesión abierta expira el refresh o el usuario cierra sesión, `<AdminApp />` redirige a `/admin/login` (ya no necesita incrustar `<AdminLogin />` como puerta inicial).
- **Flujo exacto de `frontend/proxy.ts`:**
  1. **Rutas `/admin` y `/admin/*` distintas de `/admin/login`:**
     - Lee y valida `gj_admin_session` (formato válido + `Date.now() - session_created_at <= 30 días`). Si no existe o expiró → `NextResponse.redirect(new URL('/admin/login', request.url), 307)` limpiando `gj_admin_session`.
     - Si `Date.now() > expires_at - 60_000` → refresca server-side contra `POST ${SUPABASE_URL}/auth/v1/token?grant_type=refresh_token`. Si falla → `307` a `/admin/login` limpiando cookie.
     - Verifica `admin_users?select=email` contra Supabase con `Bearer <access_token>` exigiendo coincidencia exacta con el email del JWT. Si no coincide o falla → `307` a `/admin/login` limpiando cookie.
     - **Invariante `aal2` de Fase 0 (fail-closed):**
       - Si `getJwtAal(access_token) !== 'aal2'`: consulta `GET ${SUPABASE_URL}/auth/v1/user`. Si falla (error de red/5xx) **o** existe algún factor `totp` con `status === 'verified'` → `307` a `/admin/login` limpiando cookie (**cero bypass de `aal1`**).
       - Si `getJwtAal(access_token) === 'aal2'` (o admin confirmado sin TOTP verificado): retorna `NextResponse.next()` con `Cache-Control: private, no-store` (y actualiza `Set-Cookie` si hubo refresh).
  2. **Ruta `/admin/login`:**
     - Permite renderizar `NextResponse.next()` con `Cache-Control: private, no-store` y `X-Robots-Tag: noindex, nofollow`. Si ya trae `gj_admin_session` válida (confirmada admin + `aal2`/sin TOTP), redirige `307` a `/admin`.

---

### 3.4 Preservación de Invariantes y Migración desde `localStorage`

1. **`aal2` estricto en `/admin`:** `public.is_admin()` no se modifica; `POST /api/auth/login` y `POST /api/auth/mfa/verify` jamás otorgan ni consultan `gj_mfa_device` para cuentas presentes en `admin_users`, y `frontend/proxy.ts` rechaza cualquier cookie `aal1` de admin con TOTP verificado.
2. **Dispositivo confiable 30 días para clientes (`/cuenta`, `/checkout`):** intacto en UX, pero ahora el secreto aleatorio de 32 bytes se genera, guarda y lee exclusivamente en la cookie `HttpOnly` `gj_mfa_device` (`Path=/api/auth`) y se hashea con SHA-256 en servidor contra `public.trusted_mfa_devices`.
3. **Enlaces compartidos `/pedido/[code]#token=<uuid>`:** siguen funcionando 100 % sin iniciar sesión usando `anon` + `x-order-token` (sin pasar por cookies de sesión).
4. **Limpieza de `localStorage` legado:** Un helper idempotente `purgeLegacyAuthStorage()` ejecutado una vez al montar `CustomerAuthProvider`, `AdminApp` y `AdminLogin` borra `gj_admin_session_v1`, `gj_customer_session_v1`, `gj_mfa_device_token_v1` y `gj_my_orders_v1` de `window.localStorage` (conservando `gj_cart_v1` y `gj_pending_customer_profile_v1`). Los usuarios con sesión anterior en `localStorage` iniciarán sesión 1 vez tras el despliegue; nunca se promueven tokens desde `localStorage` hacia cookies `HttpOnly`.

---

## 4. User Flows & Functional Requirements

### 4.1 Bloque 1 — Flujos de Autenticación BFF y `/admin`
1. **Login cliente en `/cuenta` o `/checkout` (con y sin 2FA):**
   - El formulario llama `POST /api/auth/login` (`scope: 'customer'`).
   - Si no tiene TOTP verificado (o si es cliente no-admin en un dispositivo con cookie `HttpOnly` `gj_mfa_device` válida en `trusted_mfa_devices`): el servidor fija `gj_customer_session` (`HttpOnly`) y responde `{ status: 'authenticated', session, isAdmin }`. Si `isAdmin === true` y no tiene TOTP, también fija `gj_admin_session`.
   - Si requiere TOTP: el servidor fija `gj_mfa_pending` (`HttpOnly`, 5 min) y responde `{ status: 'mfa_required', mfaChallenge: { factorId, email } }`. Al ingresar los 6 dígitos, `POST /api/auth/mfa/verify` (`mode: 'login'`) eleva a `aal2`, registra dispositivo confiable si `trustDevice && !isAdmin` (fijando `gj_mfa_device` `HttpOnly`), borra `gj_mfa_pending` y fija `gj_customer_session` (y `gj_admin_session` si `isAdmin`).
   - Si el usuario pulsa *"Volver"*, `POST /api/auth/mfa/cancel` revoca el token pendiente en Supabase y borra `gj_mfa_pending`.
2. **Acceso y login a `/admin`:**
   - Visitante sin sesión solicita `/admin` → `frontend/proxy.ts` responde `307` a `/admin/login` (HTML y bundle de `AdminApp` nunca se sirven).
   - En `/admin/login`, envía credenciales a `POST /api/auth/login` (`scope: 'admin'`). Si no es admin → `403`; si tiene TOTP → reto de 6 dígitos vía `gj_mfa_pending` + `POST /api/auth/mfa/verify` (sin checkbox de 30 días). Al completarse, `gj_admin_session` y `gj_customer_session` quedan fijadas como `HttpOnly` y navega a `/admin`, donde `proxy.ts` autoriza el paso.
3. **Gestión de seguridad en `/cuenta` (enrolar/desactivar 2FA, revocar dispositivos, cambiar correo/clave):**
   - `session` en React expone únicamente `{ user: { id, email }, aal, expires_at }` (sin `access_token` ni `refresh_token`).
   - Desactivar 2FA cuando `session.aal !== 'aal2'` sigue solicitando los 6 dígitos TOTP y llama a `POST /api/auth/mfa/verify` (`mode: 'step_up'`) seguido de `DELETE /api/auth/mfa/factors/[factorId]` y `DELETE /api/auth/mfa/trusted-devices` (que también limpia la cookie `HttpOnly` `gj_mfa_device`).
4. **Subida y firma de comprobantes autenticados:**
   - `customerCreateOrder` y `adminUploadAgencyReceipt` continúan pre-validando y recodificando en `<canvas>` (JPEG ~80–450 KB, muy por debajo del límite de 4.5 MB de Vercel Functions) y suben el blob a `POST /api/storage/vouchers/upload` (límite server-side 4 MB + verificación de magic bytes y UUID).
   - `adminGetSignedVoucherUrl` solicita URL firmada temporal a `POST /api/storage/vouchers/sign`.

### 4.2 Bloque 2 — Suite de Tests (`[A-09]`), RLS SQL y CI
1. **Harness local (`ai-eng verify --record`):** ejecuta en secuencia `typecheck` → `lint` → `test` (Vitest) → `build`, fallando si cualquiera falla.
2. **Tests unitarios + componentes (Vitest + RTL):** cubren fechas `America/Lima`, carrito + `AGOTADO`, validación de imágenes/UUID/paths/formularios/geo y capa BFF + `proxy.ts` (cookies, CSRF, tope 30d, allowlist, redirección `/admin`).
3. **Tests SQL deterministas de RLS (`supabase/tests/rls_phase1b.sql`):** validan en transacción `BEGIN ... ROLLBACK` los 4 casos clave P0 contra PostgreSQL real/staging sin dejar residuos ni exigir credenciales de producción en GitHub Actions.
4. **Playwright E2E smoke:** ejecuta 4 flujos deterministas en `desktop-1280x800` y `mobile-390x844` sobre el build real (`next start` en `http://localhost:3000`) sin mutar datos en producción.
5. **CI GitHub Actions (`.github/workflows/ci.yml`):** corre automáticamente en `push` y `pull_request` sobre `dev` y `main`.

---

## 5. Contracts (Data, API, Schema, UI & Testing)

### 5.1 Database / Supabase Schema & RLS
- **Migraciones SQL nuevas:** **0.** No se modifica el esquema ni las políticas RLS existentes en `supabase/migrations/` (se mantienen intactas las 21 migraciones actuales hasta `20261231031814_harden_order_items_insert_and_toctou.sql`).
- **Archivo SQL de verificación nuevo:** `supabase/tests/rls_phase1b.sql` (solo lectura/transacción `BEGIN; ... ROLLBACK;`).

### 5.2 Shared Types & Server Modules (`frontend/`)

#### Tipo cliente `AuthSession` (`frontend/lib/types.ts`)
```ts
export interface AuthSession {
  user: {
    id: string;
    email: string;
  };
  aal: 'aal1' | 'aal2' | null;
  expires_at: number;
}
```
*(Se eliminan `access_token`, `refresh_token` y `session_created_at` del tipo cliente. Los tokens y `session_created_at` existen únicamente en la interfaz interna server-only `ServerAuthSession` dentro de `frontend/lib/server/`.)*

#### Módulos server-only nuevos (`frontend/lib/server/`)
| Archivo | Responsabilidad exacta |
| --- | --- |
| `frontend/lib/server/auth-cookies.ts` | Constantes de cookies (`gj_admin_session`, `gj_customer_session`, `gj_mfa_pending`, `gj_mfa_device`), `SESSION_MAX_AGE_DAYS = 30`, sellado/lectura (`sealCookiePayload` / `unsealCookiePayload`, límite ≤ 3,800 B), chequeo de expiración server-side de 30 días, `isSecureCookieRequest(request)` y helpers `setSessionCookie` / `clearSessionCookie`. |
| `frontend/lib/server/bff-security.ts` | `verifyCsrfOrigin(request)` (valida `Origin`/`Referer` same-origin y rechaza `Sec-Fetch-Site: cross-site` → `403`), allowlists de recursos PostgREST/RPC por `scope` (`admin` vs `customer`), allowlist de header `Prefer`, validación de `magic bytes` en servidor para uploads y validación de paths/UUID. |
| `frontend/lib/server/supabase-server.ts` | Helpers server-side sobre `fetch` con `NEXT_PUBLIC_SUPABASE_URL` + `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (cero `service_role`): `refreshSupabaseSession`, `resolveValidServerSession(request, scope)`, `verifyIsAdminServer(accessToken)`, `listMfaFactorsServer(accessToken)`, `checkTrustedDeviceServer`, `registerTrustedDeviceServer` y `evaluateAdminProxyAccess(request)` (reutilizado y testeado unitariamente por `frontend/proxy.ts`). |

### 5.3 BFF Route Handlers (`frontend/app/api/`)

Todos los endpoints devuelven `Cache-Control: private, no-store` y mensajes de error sanitizados en español (nunca stack traces ni errores crudos en inglés de GoTrue/PostgREST). Todas las mutaciones (`POST`, `PATCH`, `PUT`, `DELETE`) pasan por `verifyCsrfOrigin(request)` antes de ejecutar lógica (`403` si falla).

| Ruta | Métodos | Entrada | Salida (`200`) | Errores principales |
| --- | --- | --- | --- | --- |
| `/api/auth/session` | `GET` | Query `?scope=customer\|admin` | `{ session: AuthSession \| null, isAdmin: boolean }` (+ `Set-Cookie` si refrescó o limpió cookie vencida) | `400` scope inválido |
| `/api/auth/login` | `POST` | `{ email, password, scope: 'customer' \| 'admin' }` | `{ status: 'authenticated', session, isAdmin }` o `{ status: 'mfa_required', mfaChallenge: { factorId, email } }` | `400` validación, `401` credenciales, `403` CSRF o no-admin en `scope=admin`, `503` fail-closed si `/auth/v1/user` falla |
| `/api/auth/mfa/verify` | `POST` | `{ code, factorId?, trustDevice?, mode: 'login' \| 'enroll' \| 'step_up' }` | `{ session: AuthSession, isAdmin: boolean }` (+ `Set-Cookie` sesión y opcional `gj_mfa_device` para clientes no-admin) | `400` código inválido, `401` sin `gj_mfa_pending`/sesión o código TOTP incorrecto, `403` CSRF |
| `/api/auth/mfa/cancel` | `POST` | `{}` | `{ ok: true }` (revoca token pendiente y borra `gj_mfa_pending`) | `403` CSRF |
| `/api/auth/signup` | `POST` | `{ email, password, fullName, phone, preferredDelivery?, address? }` | `{ session: AuthSession \| null, isAdmin: boolean, needsEmailConfirmation: boolean }` | `400`/`409`/`429` sanitizados, `403` CSRF |
| `/api/auth/logout` | `POST` | `{ scope?: 'customer' \| 'admin' \| 'all' }` | `{ ok: true }` (revoca en GoTrue best-effort y borra cookie(s)) | `403` CSRF |
| `/api/auth/mfa/factors` | `GET` | Cookie `gj_customer_session` | `{ factors: MfaFactor[], trustedDevices: TrustedMfaDevice[] }` | `401` sin sesión, `503` fallo al leer factores |
| `/api/auth/mfa/enroll` | `POST` | `{ friendlyName?: string }` | `MfaEnrollResult` (`{ id, qr_code, secret, uri }`) | `401`, `403` CSRF, `400`/`429` |
| `/api/auth/mfa/factors/[factorId]` | `DELETE` | Param UUID `factorId` | `{ ok: true }` | `400` UUID inválido, `401`, `403` CSRF / `aal2` requerido |
| `/api/auth/mfa/trusted-devices` | `DELETE` | Cookie `gj_customer_session` | `{ ok: true }` (borra filas en BD y borra cookie `gj_mfa_device`) | `401`, `403` CSRF |
| `/api/auth/password` | `POST` | `{ currentPassword, newPassword }` | `{ ok: true }` | `400` clave actual incorrecta o nueva inválida, `401`, `403` CSRF |
| `/api/auth/email` | `POST` | `{ newEmail }` | `{ ok: true }` | `400` correo inválido, `401`, `403` CSRF |
| `/api/supabase/[scope]/[...path]` | `GET`, `POST`, `PATCH`, `DELETE` | `scope ∈ {'admin','customer'}`; path en allowlist + query string | Respuesta JSON/`204` de Supabase PostgREST (+ `Set-Cookie` si hubo refresh automático) | `400` ruta inválida, `401` sin sesión/vencida, `403` CSRF o recurso fuera de allowlist o RLS, `429` rate limit |
| `/api/storage/vouchers/upload` | `POST` | `multipart/form-data`: `file` (`< 4 MB`, `4 * 1024 * 1024` B estricto, JPEG/PNG/WebP/HEIC validado con magic bytes), `trackingToken` (UUID), `scope` (`customer\|admin`), `kind` (`voucher\|boleta`) | `{ path: "<uuid>/<kind>-<ts>.jpg" }` | `400` campos/archivo inválido, `401`, `403` CSRF/RLS, `413` `>= 4 MB` con mensaje claro en español |
| `/api/storage/vouchers/sign` | `POST` | `{ voucherPath: string, scope: 'admin' \| 'customer' }` | `{ signedUrl: string \| null }` | `400` ruta inválida, `401`, `403` CSRF |

#### Guardrail #1 — Allowlist estricto de tablas, RPCs y métodos HTTP en `/api/supabase/[scope]/[...path]`
El endpoint **no es un proxy abierto**: valida exactamente `(scope, resourcePath, httpMethod)` antes de contactar a Supabase:
- **`admin`:**
  - `orders`: `GET`, `PATCH`
  - `order_items`: `GET`, `PATCH`
  - `order_messages`: `GET`, `POST`, `PATCH`
  - `products`: `GET`, `PATCH`
  - `business_settings`: `GET`, `PATCH`
  - `ledger_entries`: `GET`, `POST`, `DELETE`
  - `customer_notifications`: `POST`
  - `site_feedback`: `GET`, `PATCH`, `DELETE`
  - `support_messages`: `GET`, `POST`, `PATCH`
  - `admin_users`: `GET`
  - `rpc/admin_approve_order_payment`: `POST`
  - `rpc/admin_get_storage_usage`: `POST`
- **`customer`:**
  - `orders`: `GET`, `PATCH`
  - `order_items`: `GET`
  - `order_messages`: `GET`, `POST`, `PATCH`
  - `customer_profiles`: `GET`, `POST`, `PATCH`
  - `customer_notifications`: `GET`, `PATCH`
  - `support_messages`: `GET`, `POST`, `PATCH`
  - `site_feedback`: `POST` *(permite fallback `anon` si no hay cookie de sesión)*
  - `trusted_mfa_devices`: `GET`, `DELETE` *(la inserción ocurre solo server-side dentro de `/api/auth/mfa/verify`)*
  - `rpc/create_customer_order`: `POST`
- Cualquier segmento que contenga `..`, `\\`, caracteres de control, segmentos adicionales o una combinación `(scope, recurso, método)` fuera de esta tabla devuelve **`403`** inmediatamente antes de contactar a Supabase.

#### Guardrail #2 — Límite `< 4 MB` con HTTP `413` en `/api/storage/vouchers/*`
- `/api/storage/vouchers/upload` impone tope estricto **`MAX_BFF_UPLOAD_BYTES = 4 * 1024 * 1024` (4 MB)**, por debajo del límite de 4.5 MB de Vercel Functions.
- Verifica tanto el header `Content-Length` (rechazo temprano) como `file.size` tras leer `formData()`; si `>= MAX_BFF_UPLOAD_BYTES` (o `> 4 * 1024 * 1024 - 1`), responde HTTP **`413`** con JSON `{ error: 'La imagen supera el límite de 4 MB permitido. Toma una captura más ligera o recórtala e intenta nuevamente.' }`.
- En `/api/storage/vouchers/sign`, además limita el cuerpo JSON a `<= 4 KB` y valida estrictamente `assertValidVoucherPath(voucherPath)`.

### 5.4 Cambios en Componentes y Cliente (`frontend/`)
- `frontend/proxy.ts`: guarda server-side sobre `/admin` y `/admin/:path*` usando `evaluateAdminProxyAccess`.
- `frontend/app/admin/login/page.tsx` + `frontend/components/admin/AdminLoginPageClient.tsx`: ruta dedicada de login administrativo sin cargar `AdminApp`.
- `frontend/components/admin/AdminApp.tsx`: consulta `GET /api/auth/session?scope=admin` para poblar `session`; en logout o expiración redirige con `router.replace('/admin/login')`; invoca `purgeLegacyAuthStorage()`.
- `frontend/components/admin/AdminLogin.tsx`: usa `POST /api/auth/login` (`scope: 'admin'`), `POST /api/auth/mfa/verify` (`mode: 'login'`) y `POST /api/auth/mfa/cancel`; `mfaChallenge` solo guarda `{ factorId, email }` (sin `pendingSession`); al completar redirige a `/admin`.
- `frontend/lib/customer-auth-context.tsx`: bootstrap vía `GET /api/auth/session?scope=customer` (sin leer `localStorage`), `signIn` vía `/api/auth/login`, `completeMfaSignIn` vía `/api/auth/mfa/verify`, `signUp` vía `/api/auth/signup`, `signOut` vía `/api/auth/logout`, invoca `purgeLegacyAuthStorage()`.
- `frontend/components/cuenta/CuentaPortal.tsx` y `frontend/components/tienda/CheckoutPageClient.tsx`: eliminan toda referencia a `session.access_token` y `pendingSession.access_token`; usan `session.aal !== 'aal2'` para `disableMfaNeedsStepUp` y funciones BFF de `frontend/lib/supabase.ts`.
- `frontend/lib/supabase.ts`:
  - Elimina `getStoredSession`, `saveStoredSession`, `getStoredCustomerSession`, `saveStoredCustomerSession`, `getValidAdminToken`, `getValidCustomerSession`, `getOrCreateLocalMfaDeviceToken`, `trustCurrentDeviceForMfa`, `isCurrentDeviceTrustedForMfa`.
  - Exporta `purgeLegacyAuthStorage()`, `validateImageMagicBytes`, `assertValidVoucherPath`, `isValidUuid`, `getJwtAal`.
  - Redirige todas las funciones autenticadas (`admin*`, `customer*`, `auth*`, `listTrustedMfaDevices`, `revokeAllTrustedMfaDevices`, `submitSiteFeedback`) a `/api/auth/*`, `/api/supabase/[scope]/*` y `/api/storage/vouchers/*` con `credentials: 'same-origin'`.
  - Mantiene intactas las funciones públicas/`x-order-token` (`fetchProducts`, `fetchBusinessSettings`, `fetchGuestOrder`, `uploadGuestVoucher`, `sendGuestMessage`, `authResendSignupConfirmation`).
- `frontend/lib/types.ts`: exporta `getPreviousMonthPrefix(todayIso)` (reusado en `AdminFinanzasView.tsx`) y `toSafeLocalImageUrl(url)` (reusado en `CuentaPortal.tsx`) para pruebas unitarias directas sin refactorizar los monolitos.

### 5.5 UI / UX States & Accessibility
- **`/admin` sin sesión:** redirección server-side `307` instantánea a `/admin/login` (sin parpadeo del dashboard ni carga del bundle `AdminApp`).
- **`/admin/login`:** conserva 100 % la identidad visual actual (`cream-100`, `forest-900`, `yolk-500`, `BrandLogo`, colina curva inferior), sin pestaña *"Primera vez"*, sin checkbox de 30 días, alertas `role="alert"`, responsive `390×844` y `1280×800`.
- **Expiración en sesión activa (`/admin` o `/cuenta`):** si un endpoint BFF devuelve `401` tras fallar el refresh server-side, la UI limpia el estado de sesión y muestra mensaje claro en español (en `/admin` redirige a `/admin/login`; en `/cuenta` muestra pantalla de acceso).

### 5.6 Testing, RLS SQL Suite, Harness & CI Contracts (`[A-09]`)

#### A. DevDependencies (`frontend/package.json`) y scripts
- DevDependencies a instalar en `frontend/`: `vitest`, `@vitejs/plugin-react`, `jsdom`, `@testing-library/react`, `@testing-library/jest-dom`, `@testing-library/user-event`, `@playwright/test`.
- Scripts en `frontend/package.json`:
  - `"test": "vitest run"`
  - `"test:watch": "vitest"`
  - `"test:e2e": "playwright test"`
- **Regla Windows Node TLS (`v22.14.0`):** Al instalar devDependencies en Windows, exportar las raíces confiables de `Cert:\LocalMachine\Root` a un `.pem` local (fuera de Git) y ejecutar `npm` con `NODE_EXTRA_CA_CERTS=<ruta-pem>` manteniendo `strict-ssl=true` (**prohibido** usar `NODE_TLS_REJECT_UNAUTHORIZED=0` o `npm config set strict-ssl false`).

#### B. Harness (`.ai-eng/harness.config.json`)
```json
"test": {
  "enabled": true,
  "command": "npm --prefix frontend run test",
  "required": true
}
```

#### C. Vitest + RTL (`frontend/vitest.config.ts` y `frontend/tests/unit/*.test.ts(x)`)
1. `frontend/tests/unit/types-dates.test.ts`:
   - `getPeruDateIso` en ventana UTC `00:00–04:59` (día anterior en `America/Lima`) y `>= 05:00` (mismo día).
   - `getPeruTodayIso` con reloj simulado en `2027-01-01T03:30:00Z` → `'2026-12-31'`.
   - `getPreviousMonthPrefix`: `'2027-01-01'` → `'2026-12'`, `'2026-03-10'` → `'2026-02'`, `'2026-11-30'` → `'2026-10'`.
   - `formatPEN`, `getShortDisplayName`, `formatRelativeTime`.
2. `frontend/tests/unit/cart-context.test.tsx`:
   - `hydrated` (`false` → `true`), variantes Brahma (`productId::variant`), tope `300`, carrito fijo vs mixto (`hasQuotedItems`, `estimatedTotal === null`), `syncCatalog` actualizando precios y `disponibilidad = 'AGOTADO'`, `hasUnavailableItems`, rechazo de `addItem` cuando `AGOTADO`, y recuperación ante `localStorage` corrupto.
3. `frontend/tests/unit/validation-and-files.test.ts`:
   - `validateImageMagicBytes`: JPG, PNG 8 B válido vs PNG 4 B truncado, WebP, HEIC `heic`/`mif1` válidos vs MP4/MOV/M4A (`ftypisom`, `ftypmp42`, `ftypqt  `, `ftypM4A `), `0 B`, `> 5 MB`.
   - `isValidUuid`, `assertValidVoucherPath` (`..`, `//`, `\`), `toSafeLocalImageUrl`, `form-validation.ts` y `geo-delivery.ts` (`classifyPeruCoordinates`).
4. `frontend/tests/unit/bff-auth-and-proxy.test.ts` (`@vitest-environment node`):
   - Sellado/lectura AES-256-GCM de cookies `HttpOnly`: verifica explícitamente que una sesión realista (JWT Supabase ~1,200 B + `refresh_token` + `user` + `expires_at` + `session_created_at`) cifrada con AES-256-GCM queda cómodamente por debajo de **`3,800 B`** (`< 3800`, muy por debajo del tope RFC 6265 de 4,096 B), que un payload sobredimensionado (`> 3800 B`) es rechazado, y que cualquier manipulación de bytes falla la autenticación GCM.
   - Guardrail #3 fail-closed: verifica que en `NODE_ENV='production'` o `VERCEL='1'` la ausencia de `SESSION_COOKIE_SECRET` o un secreto `< 32` bytes lanza error explícito (sin generar clave efímera).
   - Expiración server-side de 30 días (`SESSION_MAX_AGE_DAYS`).
   - Guardrail #1 & CSRF: verifica `verifyCsrfOrigin` (`403` ante `Origin` externo o `Sec-Fetch-Site: cross-site`) y allowlist por `(scope, recurso, método)` (`403` ante tablas/RPCs o métodos no permitidos y traversal `..`).
   - Guardrail #2 upload `< 4 MB`: verifica respuesta HTTP **`413`** con mensaje claro en español cuando el archivo supera `< 4 MB` en `/api/storage/vouchers/upload`.
   - Guarda de `/admin` en `proxy.ts` (`evaluateAdminProxyAccess` / `proxy`): sin cookie → `307` `/admin/login`; cookie vencida → `307` `/admin/login`; `aal1` con TOTP verificado (o fallo `/auth/v1/user`) → `307` `/admin/login`; `aal2` admin válido → `NextResponse.next()`; `/admin/login` público → `NextResponse.next()`.

#### D. Suite SQL Determinista de RLS (`supabase/tests/rls_phase1b.sql`)
- Envuelta en `BEGIN; ... ROLLBACK;` para **cero mutaciones permanentes**.
- Valida los **4 bloques P0** mediante `DO $$ ... END $$;` con `SET LOCAL role = 'authenticated'` y `SET LOCAL request.jwt.claims = ...`:
  1. **Re-subida en `observed`:** cambio de `voucher_path` + `payment_status = 'pending'` limpia `observation_reason = NULL`; intento sin nuevo `voucher_path` o alteración arbitraria lanza `42501`.
  2. **Protección `UPDATE` en `support_messages`:** solo permite `read_by_client = true` en mensajes `sender = 'admin'` del propio cliente; alterar `body`, `sender`, `read_by_admin` o `read_by_client = false` lanza `42501`.
  3. **`aal2` en `public.is_admin()` y `trusted_mfa_devices`:** admin con TOTP verificado en `aal1` → `is_admin() = false` y `admin_approve_order_payment` lanza `42501`; en `aal2` → `is_admin() = true`. Cliente `aal1` en `trusted_mfa_devices` → `INSERT` falla con `42501`, `UPDATE` de `token_hash`/`expires_at` falla con `42501`; en `aal2` → `INSERT` permitido.
  4. **Idempotencia de `ledger_entries` y bloqueo de `order_items`:** doble llamada a `admin_approve_order_payment` genera exactamente 1 asiento contable (`already_approved = false` luego `true`); pedido `forcePayNow` con `total_amount IS NULL` lanza `P0001` y 0 asientos; `INSERT` directo de cliente en `order_items` sobre pedido `approved` falla con `42501`.
- **Cómo corre en CI:** No requiere credenciales de producción en GitHub Actions; se ejecuta manualmente contra BD local/staging (`psql "$STAGING_DATABASE_URL" -v ON_ERROR_STOP=1 -f supabase/tests/rls_phase1b.sql`) o en un job opcional de CI condicionado a `if: secrets.STAGING_DATABASE_URL != ''` (nunca contra producción).

#### E. Playwright E2E Smoke (`frontend/playwright.config.ts` + `frontend/tests/e2e/smoke.spec.ts`)
- `webServer`: `npm run start` en `http://localhost:3000` (`reuseExistingServer: !process.env.CI`).
- Proyectos: `desktop-1280x800` y `mobile-390x844` (Chromium).
- 4 flujos deterministas (sin mutar Supabase producción; con interceptación de red controlada para datos de catálogo/pedido donde corresponda):
  1. `/catalogo` → agregar producto → `CartDrawer` → `/checkout` (estado hidratado y estado vacío).
  2. `/admin` sin sesión → redirección server-side `307` a `/admin/login` (sin panel admin y sin pestaña *"Primera vez"*).
  3. `/pedido/GJ-999?token=11111111-1111-4111-8111-111111111111` → limpieza a `#token=...`, cabeceras `Referrer-Policy: no-referrer` + `X-Robots-Tag: noindex, nofollow, noarchive` y estado controlado *"Pedido no encontrado"*.
  4. `/manifest.webmanifest` (JSON válido sin `/admin`) y `/checkout` (`Permissions-Policy: camera=(), microphone=(), geolocation=(self)` y CSP sin `*.supabase.co`).

#### F. GitHub Actions CI (`.github/workflows/ci.yml`)
- Disparadores: `push` y `pull_request` sobre `dev` y `main`.
- `permissions: { contents: read }`.
- **Job `quality`:** Node `22`, `npm --prefix frontend ci`, `typecheck`, `lint`, `test`, `build` (con env vars públicas dummy seguras si no existen secrets: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` y `SESSION_COOKIE_SECRET` efímero de CI).
- **Job `e2e-smoke` (`needs: quality`):** instala Chromium de Playwright (con caché), levanta el build generado y ejecuta `npm --prefix frontend run test:e2e`, subiendo `playwright-report` como artifact solo si falla.

---

## 6. Edge Cases & Security Considerations

1. **Límite de tamaño de cookie (< 4,096 B):** Separación en 4 cookies acotadas (`gj_customer_session`, `gj_admin_session`, `gj_mfa_pending`, `gj_mfa_device`) + validación explícita `<= 3,800 B` antes de emitir `Set-Cookie`.
2. **Protección CSRF en BFF:** `SameSite=Lax` + verificación estricta de `Origin` (o `Referer` si `Origin` ausente) contra `request.nextUrl.origin` + rechazo de `Sec-Fetch-Site: cross-site` (`403`) en toda mutación `POST`/`PATCH`/`PUT`/`DELETE`.
3. **Refresh de JWT en Route Handlers y `proxy.ts`:** Si el `access_token` vence durante una sesión activa (< 30 días), el servidor refresca automáticamente con `refresh_token` de la cookie `HttpOnly` y actualiza `Set-Cookie` en la respuesta. Si `refresh_token` ya fue revocado o superó 30 días, limpia la cookie y responde `401` (o `307` a `/admin/login` en `proxy.ts`).
4. **Subida de comprobantes vía Vercel Functions (límite 4.5 MB):** `compressVoucherImage` en cliente produce JPEG ~80–450 KB; `/api/storage/vouchers/upload` impone tope explícito de **4 MB** y valida magic bytes + UUID antes de reenviar a Supabase Storage.
5. **Sesiones viejas en `localStorage` tras despliegue:** `purgeLegacyAuthStorage()` limpia `gj_admin_session_v1`, `gj_customer_session_v1`, `gj_mfa_device_token_v1` y `gj_my_orders_v1` sin borrar el carrito (`gj_cart_v1`).
6. **CSP y cookies en `/pedido/[code]`:** Los enlaces compartidos `#token=<uuid>` no usan cookies ni BFF de sesión; su comportamiento y privacidad de Fase 1A permanecen intactos.
7. **Entorno local Windows (`Node v22.14.0` + Turbopack):** Instalar paquetes con `NODE_EXTRA_CA_CERTS` (TLS estricto) y detener `next dev` / limpiar `frontend/.next` si Turbopack presenta conflicto de caché antes de `next build`.

---

## 7. Measurable Acceptance Criteria

- [x] **AC-01 (`[A-01]` cero tokens en cliente):** Tras iniciar sesión en `/cuenta`, `/checkout` o `/admin/login`, `window.localStorage` y `document.cookie` contienen **0** ocurrencias de `access_token`, `refresh_token`, `gj_admin_session_v1`, `gj_customer_session_v1` y `gj_mfa_device_token_v1`; las cookies de sesión aparecen únicamente con atributos `HttpOnly; SameSite=Lax; Path=/` (y `Secure` en HTTPS/producción).
- [x] **AC-02 (`[A-01]` limpieza de `localStorage` legado):** Sembrando manualmente las claves legadas `gj_admin_session_v1`, `gj_customer_session_v1` y `gj_mfa_device_token_v1` en `localStorage`, al cargar la app se eliminan automáticamente mientras `gj_cart_v1` permanece intacto.
- [x] **AC-03 (`[A-01]` CSRF, allowlist explícita, tope `< 4 MB` y fail-closed `SESSION_COOKIE_SECRET`):**
  - Petición `POST`/`PATCH`/`DELETE` a `/api/auth/*`, `/api/supabase/*` o `/api/storage/*` con `Origin: https://evil.example` o `Sec-Fetch-Site: cross-site` responde `403`.
  - Ruta, método HTTP o path traversal fuera del allowlist en `/api/supabase/[scope]/[...path]` (ej. `GET /api/supabase/customer/ledger_entries` o `DELETE /api/supabase/admin/orders`) responde `403`.
  - Subida `>= 4 MB` a `/api/storage/vouchers/upload` responde HTTP **`413`** con mensaje claro en español.
  - En producción/Vercel (`NODE_ENV === 'production' || Boolean(process.env.VERCEL)`), faltar `SESSION_COOKIE_SECRET` o tener `< 32` bytes falla cerrado sin clave efímera.
  - Test unitario verifica que las cookies cifradas con AES-256-GCM para sesiones realistas quedan cómodamente debajo de **`3,800 B`**.
- [x] **AC-04 (`[A-01]` tope 30 días y 2FA preservados):**
  - El tope `SESSION_MAX_AGE_DAYS = 30` se aplica server-side sobre `session_created_at` sellado en cookie `HttpOnly`.
  - Un cliente no-admin con 2FA puede recordar dispositivo por 30 días mediante cookie `HttpOnly` `gj_mfa_device` + `trusted_mfa_devices`.
  - Un admin con TOTP verificado nunca omite 2FA ni guarda `gj_mfa_device`.
- [x] **AC-05 (`[A-02]` guarda server-side `frontend/proxy.ts`):**
  - `GET /admin` sin cookie responde HTTP `307` hacia `/admin/login` sin servir HTML/bundle de `AdminApp`.
  - `GET /admin` con cookie admin en `aal1` cuyo usuario tiene TOTP verificado responde HTTP `307` hacia `/admin/login` y limpia la cookie.
  - `GET /admin` con cookie admin válida (`aal2` o sin TOTP) responde HTTP `200` con `Cache-Control: private, no-store`.
  - `/admin/login` carga aislado sin `Navbar`, `Footer`, `ChatFloatWidget` ni `CartDrawer`, y sin pestaña *"Primera vez"*.
- [x] **AC-06 (Zero `service_role` y enlaces `/pedido/[code]` intactos):** 0 referencias a `SUPABASE_SERVICE_ROLE_KEY` en `frontend/`; `/pedido/[code]#token=<uuid>` sigue operando sin sesión iniciada.
- [x] **AC-07 (`[A-09]` Vitest + RTL P0):** `npm --prefix frontend run test` pasa al 100 % cubriendo los 4 bloques unitarios (fechas Perú/mes anterior, carrito/`AGOTADO`, validación de imágenes/UUID/paths/forms/geo y BFF/`proxy.ts`).
- [x] **AC-08 (`[A-09]` Harness `ai-eng`):** `.ai-eng/harness.config.json` tiene `checks.test.enabled = true` y `ai-eng verify --record` pasa completo (`typecheck` + `lint` + `test` + `build` = PASS).
- [x] **AC-09 (`[A-09]` RLS SQL Suite):** `supabase/tests/rls_phase1b.sql` ejecuta limpio dentro de `BEGIN ... ROLLBACK` verificando los 4 casos clave P0 (`observed`, `support_messages`, `aal2`/`trusted_mfa_devices`, `admin_approve_order_payment` idempotente + bloqueo `order_items`) con 0 filas residuales.
- [x] **AC-10 (`[A-09]` Playwright E2E Smoke):** `npm --prefix frontend run test:e2e` pasa al 100 % en `desktop-1280x800` y `mobile-390x844` cubriendo los 4 flujos críticos sin errores de consola JS/React ni mutaciones en producción.
- [x] **AC-11 (`[A-09]` CI GitHub Actions):** `.github/workflows/ci.yml` es válido, corre en `push`/`pull_request` sobre `dev` y `main`, ejecuta `typecheck`, `lint`, `test`, `build` y `test:e2e` sin requerir secretos de producción.

---

## 8. Decisiones Aprobadas por el Dueño (2026-12-31)

1. **Decisión #1 — Aprobada Opción 1A:** **BFF Route Handlers propios** (`/api/auth/*`, `/api/supabase/[scope]/[...path]`, `/api/storage/vouchers/*`) + **`frontend/proxy.ts`** (Next.js `16.5.3`).
2. **Decisión #2 — Aprobada Opción 2A:** Cifrado autenticado **AES-256-GCM** con variable server-only **`SESSION_COOKIE_SECRET`** (`>= 32` bytes).
3. **Guardrails obligatorios incorporados:**
   - **Guardrail #1:** Allowlist explícita de tablas/RPCs reales y métodos HTTP permitidos por `scope` en `/api/supabase/[scope]/[...path]` (no proxy abierto).
   - **Guardrail #2:** Tope de subida **`< 4 MB`** (`4 * 1024 * 1024` B) en `/api/storage/vouchers/*` con HTTP **`413`** y mensaje claro en español (debajo del límite de 4.5 MB de Vercel Functions).
   - **Guardrail #3:** **`fail-closed`** en producción y Vercel Preview (`NODE_ENV === 'production' || Boolean(process.env.VERCEL)`) si falta `SESSION_COOKIE_SECRET` o tiene `< 32` bytes — sin clave efímera en serverless.
   - **Verificación de presupuesto de cookie:** Test unitario obligatorio asegurando que las cookies AES-256-GCM con JWT realista quedan cómodamente debajo de `~3.8 KB` (`<= 3,800 B`).

> **Nota operativa:** Los navegadores que tengan sesiones legadas en `localStorage` deberán iniciar sesión 1 vez tras desplegar; `purgeLegacyAuthStorage()` eliminará automáticamente las claves legadas de auth sin tocar `gj_cart_v1`.
