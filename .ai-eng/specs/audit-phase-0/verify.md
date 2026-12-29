# Verification Report: Auditoría Fase 0 — Seguridad y Bugs Críticos (`audit-phase-0`)

- **Spec:** `./spec.md` (`Status: Verified` — Opción B)
- **Plan:** `./plan.md` (`Status: Complete`)
- **Branch:** `fix/audit-phase-0`
- **Verified At:** 2026-12-29
- **Supabase Project:** `hyrpcesnhclpnhjjipus` (18 migraciones sincronizadas 1:1 con `supabase/migrations/`)

---

## 1. Deterministic Harness (`ai-eng verify --record --spec audit-phase-0`)

- **Última corrida (post-correcciones Ronda 2 de `code-reviewer`):**
  - `[PASS] typecheck` (`4878ms`) — `npm --prefix frontend run typecheck`
  - `[PASS] lint` (`7801ms`) — `npm --prefix frontend run lint`
  - `[SKIPPED] test [optional]`
  - `[PASS] build` (`15060ms`) — `npm --prefix frontend run build`
  - **Overall:** **`PASS`** (exit `0`), registrado en `.ai-eng/evaluations/history.jsonl`.

---

## 2. Subagents Invoked & Verdicts

| Subagente | Modelo | Rol / Zona | Veredicto |
| --- | --- | --- | --- |
| `backend-builder` | `inherit` | Zona A — 4 migraciones SQL en Supabase (`hyrpcesnhclpnhjjipus`) + pruebas `BEGIN ... ROLLBACK` | **Completado** (4 migraciones aplicadas, 0 residuos; archivos locales sincronizados por el coordinador) |
| `frontend-builder` | `Gemini Helium (High)` | Zona B — Diseño y parches exactos de los 5 archivos UI (`/admin`, `/cuenta`, `/pedido/[code]`) | **Completado** (parches exactos aplicados por el coordinador) |
| `code-reviewer` | `inherit` | Revisión adversarial con ojos frescos (solo objetivo, `spec.md` y `git diff`, sin explicaciones de builders) | **Ronda 1:** `REQUEST CHANGES` (2 Altos en `customer-auth-context.tsx`, 1 Medio en `CuentaPortal.tsx`, 1 Bajo) → **Ronda 2:** **`APPROVE`** (todos resueltos) |
| `qa-verifier` | `Gemini Helium (High)` | Verificación independiente `AC-01`..`AC-10` + pruebas SQL `BEGIN ... ROLLBACK` en Supabase | **`PASS`** (`AC-01`..`AC-10` todos en verde, 0 datos residuales) |
| `browser` | `flash` | Verificación en navegador `390×844` y `1280×800` sobre `http://localhost:3000` (`AC-08`, `AC-12`) | **`PASS`** (0 errores de consola, 0 HTTP 4xx/5xx, 0 overflow horizontal, `Permissions-Policy` verificado) |

---

## 3. Acceptance Criteria Traceability (`AC-01` .. `AC-12`)

| AC | Ítem | Estado | Evidencia |
| --- | --- | :---: | --- |
| **AC-01** | `[C-01]` | **PASS** | `next=16.5.3`, `eslint-config-next=16.5.3`, `sharp=0.35.6`; OSV API devuelve `0` vulnerabilidades para `next@16.5.3` y `0` para `sharp@0.35.6`. |
| **AC-02** | `[C-02]` | **PASS** | `authListMfaFactors` lanza error en `!res.ok`; `AdminLogin.tsx`, `AdminApp.tsx`, `customer-auth-context.tsx` y `CuentaPortal.tsx` operan en modo `fail-closed` revocando sesión `aal1` en fallo. |
| **AC-03** | `[C-02]` | **PASS** | Migración `20261229025539_harden_mfa_aal2_and_is_admin.sql` validada en `BEGIN ... ROLLBACK`: `trusted_mfa_devices` INSERT/UPDATE en `aal1` → `42501`; `is_admin()` devuelve `false` en `aal1` y `true` en `aal2` para admin con TOTP, `true` en `aal1` para admin sin TOTP; sin checkbox de 30 días en `AdminLogin.tsx`. |
| **AC-04** | `[C-02]` | **PASS** | `signInWithPassword` y `customerSignIn` eliminados (`0` referencias); modal de desactivación 2FA en `CuentaPortal.tsx` solicita TOTP de 6 dígitos en `aal1`, eleva a `aal2`, desenrola y revoca dispositivos sin parpadeo ni carrera de estado. |
| **AC-05** | `[C-03]` | **PASS** | Migración `20261229025552_fix_orders_observed_reupload_trigger.sql` + `uploadGuestVoucher`: `observed → pending` con nuevo `voucher_path` limpia `observation_reason = NULL`; intentos sin nuevo `voucher_path` o con texto arbitrario fallan con `42501`. |
| **AC-06** | `[M-04]` | **PASS** | `frontend/app/pedido/[code]/page.tsx` separa `loadError`, `uploadError` y `chatError`; solo `loadError \|\| !order` renderiza *"Pedido no encontrado"*; errores de comprobante y chat se muestran en banners `role="alert"` inline. |
| **AC-07** | `[C-04]` | **PASS** | Migración `20261229025610_harden_support_messages_update_rls.sql`: cliente puede poner `read_by_client = true` en mensajes `sender = 'admin'` de su hilo; alterar `body`/`sender`/`read_by_admin`/`read_by_client=false` falla con `42501`. |
| **AC-08** | `[C-05]` | **PASS** | `frontend/next.config.ts` y verificación en navegador confirman `Permissions-Policy: camera=(), microphone=(), geolocation=(self)` en todas las rutas. |
| **AC-09** | `[C-06]` | **PASS** | `adminFetchSupportMessages()` consulta `support_messages?select=*&order=created_at.desc,id.desc&limit=500` y retorna `[...rows].reverse()`. |
| **AC-10** | `[C-07]` | **PASS** | Migración `20261229025624_atomic_payment_approval_and_ledger_unique.sql` + `AdminPagosView.tsx`: `ledger_entries_order_venta_uidx` creado; doble invocación de `admin_approve_order_payment` crea 1 fila `ledger_entries`, 1 mensaje y 1 notificación (`already_approved: true` en 2.ª llamada); monto `NULL`/cancelado/inexistente → `P0001`; `.catch(() => {})` eliminado. |
| **AC-11** | Harness | **PASS** | `ai-eng verify --record --spec audit-phase-0` = `Overall: PASS` (`typecheck`, `lint`, `build`). |
| **AC-12** | Browser | **PASS** | Verificado por host en `http://localhost:3000` (`390×844` y `1280×800`) sobre `/admin`, `/cuenta`, `/checkout` y `/pedido/GJ-999`: HTTP `200`, `0` errores de consola, `0` HTTP 4xx/5xx, `0` overflow horizontal. |
