# Verification Report: Fase 1B — Sesiones `HttpOnly`, `proxy.ts` en `/admin`, Suite de Tests y CI (`audit-phase-1b`)

- **Spec:** [`./spec.md`](./spec.md)
- **Plan:** [`./plan.md`](./plan.md)
- **Branch:** `fix/audit-phase-1b` (desde `dev` @ `bde7c68`)
- **Verified At:** 2026-12-31
- **Status:** **PASS — Verified**

---

## 1. Deterministic Harness & Automated Checks

| Gate / Comando | Resultado | Detalle real observado |
| --- | :---: | --- |
| `ai-eng verify --record --spec audit-phase-1b` | **PASS** | `typecheck` (6.2s) + `lint` (9.3s, 0 warnings) + `test` (3.5s) + `build` (15.2s, `ƒ Proxy (Middleware)` activo). Registrado en `.ai-eng/evaluations/history.jsonl`. |
| `npm --prefix frontend run test` (Vitest + RTL) | **PASS** | **4/4 suites, 48/48 tests PASS** (`bff-auth-and-proxy.test.ts`: 22, `types-dates.test.ts`: 9, `validation-and-files.test.ts`: 10, `cart-context.test.tsx`: 7). |
| `npm --prefix frontend run test:e2e` (Playwright) | **PASS** | **8/8 tests PASS** (`desktop-1280x800`: 4/4, `mobile-390x844`: 4/4) en 8.8s contra `next start`. |
| `supabase/tests/rls_phase1b.sql` (`hyrpcesnhclpnhjjipus`) | **PASS** | Ejecutado en `BEGIN; ... ROLLBACK;` cubriendo los 4 bloques P0 (`observed`, `support_messages`, `aal2`/`trusted_mfa_devices`, `admin_approve_order_payment` idempotente + `forcePayNow` `P0001` + bloqueo `order_items` `42501`). 0 filas residuales (`orders_count = 0`, `orders_code_seq = 101 / false`). |
| Escaneo `SUPABASE_SERVICE_ROLE_KEY` en `frontend/` | **PASS** | **0 apariciones**. |
| Escaneo tokens legados en `frontend/components` y `frontend/app` (excl. `api/`) | **PASS** | **0 apariciones**. |
| Presupuesto de cookie cifrada AES-256-GCM (JWT 1,200 chars + refresh 64 chars) | **PASS** | **`1,977 bytes`** (`< 3,800 B` y `< 4,096 B`) tanto con secreto base64url de 43 chars como hex de 64 chars. |

---

## 2. Subagent Verdicts

- **Zona A (`backend-builder`, `inherit`):** Implementó `frontend/lib/server/{auth-cookies,bff-security,supabase-server}.ts`, `frontend/proxy.ts`, 15 Route Handlers BFF, `frontend/lib/{types,supabase,customer-auth-context}.*` y `supabase/tests/rls_phase1b.sql`.
- **Zona B (`frontend-builder`, `Gemini Helium (High)`):** Implementó `/admin/login` aislado (`AdminLoginPageClient`) y migró `AdminApp`, `AdminLogin`, `AdminFinanzasView`, `CuentaPortal` y `CheckoutPageClient` al contrato token-free.
- **Zona C (`qa-verifier`, `Gemini Helium (High)`):** Instaló Vitest/RTL/Playwright bajo TLS estricto (`NODE_EXTRA_CA_CERTS`), creó las 4 suites unitarias P0 + Playwright E2E smoke, habilitó `checks.test` en `.ai-eng/harness.config.json` y creó `.github/workflows/ci.yml`.
- **Revisión adversaria con ojos frescos (`code-reviewer`, `inherit`):**
  - *Ronda 1:* `CHANGES REQUESTED` — 1 hallazgo **Alto** (`POST /auth/v1/logout` sin `?scope=local` en `revokeSupabaseTokenBestEffort`) y 2 **Medios** (persistencia de cookie refrescada en errores no-401 de `/api/auth/*` y TTL server-side de 5 min en `readMfaPendingCookie`).
  - *Ronda 2 (tras correcciones + 4 tests de regresión):* **`APPROVE`** — 0 hallazgos Críticos, Altos ni Medios abiertos.
- **Verificación visual/funcional en vivo (`browser`, `flash`, `1280×800` y `390×844`):**
  - `GET /admin` → redirección automática a `/admin/login` completamente aislado (sin `Navbar`, `Footer` público, WhatsApp, chat, carrito, pestaña *"Primera vez"* ni checkbox de 30 días), sin overflow horizontal.
  - `/cuenta`, `/checkout` vacío y `/pedido/GJ-999#token=...` limpios en ambos viewports, **0 errores de consola JS/React**, **0 respuestas `>= 500`**.
  - La purga en vivo de `localStorage` legado + ausencia de tokens en `document.cookie` quedó verificada además en Chromium real dentro de `frontend/tests/e2e/smoke.spec.ts` (desktop + móvil).

---

## 3. Acceptance Criteria Traceability (`AC-01` .. `AC-11`)

| AC | Estado | Evidencia |
| --- | :---: | --- |
| **AC-01** | **PASS** | `bff-auth-and-proxy.test.ts` (`POST /api/auth/login` 0 tokens en JSON + cookie `HttpOnly; SameSite=Lax`), `smoke.spec.ts` (`document.cookie` limpio) y escaneo estático `0` referencias en cliente. |
| **AC-02** | **PASS** | `validation-and-files.test.ts` (`purgeLegacyAuthStorage`) + `smoke.spec.ts` en Chromium real (`desktop-1280x800` y `mobile-390x844`): elimina las claves legadas preservando `gj_cart_v1`. |
| **AC-03** | **PASS** | `bff-auth-and-proxy.test.ts`: CSRF `403`, allowlist explícita `(scope, recurso, método)` `403`, upload `>= 4 MB` → HTTP `413` en español, fail-closed `SESSION_COOKIE_SECRET` en `NODE_ENV=production` / `VERCEL=1`, cookie AES-256-GCM = `1,977 B` (`< 3,800 B`). |
| **AC-04** | **PASS** | `bff-auth-and-proxy.test.ts` (`isSessionWithinMaxAge` 29d vs 31d + TTL 5m `gj_mfa_pending`), `rls_phase1b.sql` (`aal2`/`trusted_mfa_devices`), revisión `code-reviewer` (`gj_mfa_device` jamás para admins). |
| **AC-05** | **PASS** | `bff-auth-and-proxy.test.ts` (`proxy.ts`: `307` sin cookie / vencida / `aal1` con TOTP / fallo `/auth/v1/user`; `200` `private, no-store` en `aal2`; `/admin/login` `noindex, nofollow`) + `smoke.spec.ts` + `browser`. |
| **AC-06** | **PASS** | 0 ocurrencias de `SUPABASE_SERVICE_ROLE_KEY` en `frontend/`; flujo `/pedido/GJ-999?token=...` → `#token=...` verificado en `smoke.spec.ts` y `browser`. |
| **AC-07** | **PASS** | `npm --prefix frontend run test` → **4/4 archivos, 48/48 tests PASS**. |
| **AC-08** | **PASS** | `.ai-eng/harness.config.json` con `checks.test.enabled = true`; `ai-eng verify --record --spec audit-phase-1b` → **Overall: PASS**. |
| **AC-09** | **PASS** | `supabase/tests/rls_phase1b.sql` verificado limpio en `BEGIN ... ROLLBACK` contra `hyrpcesnhclpnhjjipus` (0 filas residuales). |
| **AC-10** | **PASS** | `npm --prefix frontend run test:e2e` → **8/8 PASS** (`desktop-1280x800` y `mobile-390x844`). |
| **AC-11** | **PASS** | `.github/workflows/ci.yml` (`push`/`pull_request` en `dev` y `main`, `permissions: { contents: read }`, `quality` + `e2e-smoke`, cero secretos de producción). |
