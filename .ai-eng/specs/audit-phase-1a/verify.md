# Verification Report: Auditoría Fase 1A — Pedidos Atómicos, Hardening RLS y Seguridad de Entradas (`audit-phase-1a`)

- **Spec:** `./spec.md` (`Status: Verified` — Decisiones **1A** y **2A**)
- **Plan:** `./plan.md` (`Status: Complete`)
- **Branch:** `fix/audit-phase-1a` (sin commit/push/merge aún, pendiente de aprobación)
- **Verified At:** 2026-12-31
- **Supabase Project:** `hyrpcesnhclpnhjjipus` (**21 migraciones** sincronizadas 1:1 con `supabase/migrations/`)

---

## 1. Deterministic Harness (`ai-eng verify --record --spec audit-phase-1a`)

- **Última corrida (post-correcciones Ronda 1 de `code-reviewer`):**
  - `[PASS] typecheck` (`5493ms`) — `npm --prefix frontend run typecheck`
  - `[PASS] lint` (`12021ms`) — `npm --prefix frontend run lint`
  - `[SKIPPED] test [optional]`
  - `[PASS] build` (`15341ms`) — `npm --prefix frontend run build`
  - **Overall:** **`PASS`** (exit `0`), registrado en `.ai-eng/evaluations/history.jsonl`.

---

## 2. Subagents Invoked, Disk Write Capability (v1.2.3) & Verdicts

| Subagente | Modelo | Escritura directa en disco (v1.2.3) | Zona / Rol | Veredicto |
| --- | --- | :---: | --- | --- |
| `spec-architect` | `inherit` | **Sí** (`spec.md` escrito directo) | Autoría SDD `.ai-eng/specs/audit-phase-1a/spec.md` | **Completado** |
| `backend-builder` | `inherit` | **Sí** (2 `.sql` + 5 archivos `frontend/` escritos directo) | Zona A — 2 migraciones SQL en Supabase + `BEGIN ... ROLLBACK` + `next.config.ts`, `manifest.ts`, `lib/` | **Completado** (0 residuos, `orders_code_seq` intacta en `101`, `0` warnings performance advisors) |
| `frontend-builder` | `Gemini Helium (High)` | **Sí** (10 archivos UI editados directo) | Zona B — `CartDrawer`, `CheckoutPageClient`, `AdminLogin`, `AdminApp`, `AdminInicioView`, `AdminPagosView`, `AdminPedidosView`, `CuentaPortal`, `ChatFloatWidget`, `app/pedido/[code]/page.tsx` | **Completado** (`typecheck` + `lint` exit `0`) |
| `code-reviewer` | `inherit` | Solo lectura (por diseño) | Revisión adversarial con ojos frescos (solo objetivo, `spec.md`, `git diff`) | **Ronda 1:** `REQUEST CHANGES` (1 Alto en `order_items_authenticated_insert`, 1 Medio en `/pedido/[code]`, 2 Bajos) → migración correctiva `20261231031814` + 2 ajustes → **Ronda 2:** **`APPROVE`** |
| `qa-verifier` | `Gemini Helium (High)` | Solo lectura (por diseño) | Verificación independiente `AC-01`..`AC-11` + pruebas SQL `BEGIN ... ROLLBACK` | **`PASS`** (`AC-01`..`AC-11` todos en verde, 0 residuos) |
| `browser` | `flash` | N/A (navegador) | Verificación en vivo `390×844` y `1280×800` sobre `http://localhost:3000` (`AC-06`, `AC-08`, `AC-11`, `AC-12`) | **`PASS`** (0 errores consola/red, 0 overflow, headers y migración `#token=` verificados) |

---

## 3. Acceptance Criteria Traceability (`AC-01` .. `AC-12`)

| AC | Ítem | Estado | Evidencia verificada |
| --- | --- | :---: | --- |
| **AC-01** | `[A-04]` | **PASS** | `public.create_customer_order(...)` (`SECURITY DEFINER`, `SET search_path = ''`, solo `authenticated`/`service_role`) crea `orders` + `order_items` + `order_messages` + `customer_notifications` en 1 transacción; fallos revierten con `0` huérfanos; `anon` → `42501`. |
| **AC-02** | `[M-03]`+`[M-06]` | **PASS** | `AGOTADO` e inexistente rechazados con `P0001` (`product_unavailable:`) tanto en RPC como en `INSERT` directo; `product_name`, `unit_price`, `unit_label` e `image_url` forzados 100 % desde `public.products`. Además, `20261231031814` bloquea con `42501` cualquier `INSERT` directo en `order_items` sobre pedidos ya aprobados/cerrados. |
| **AC-03** | `[A-04]`+Fase 0 | **PASS** | Pedido mixto con `p_pay_now => true` guarda `payment_status='pending'` y `total_amount IS NULL`; `admin_approve_order_payment` con `total_amount IS NULL` rechaza controladamente con `P0001` (`invalid_order_amount:`) y `0` filas en `ledger_entries`; tras fijar monto > 0 aprueba y crea `1` fila válida; UI `/admin` y `/pedido/[code]` alineadas. |
| **AC-04** | `[M-03]` | **PASS** | `CartContext` (`hydrated`, `hasUnavailableItems`, `syncCatalog`), `CartDrawer` y `CheckoutPageClient` sincronizan `disponibilidad`, marcan *"Agotado"* + *"Quitar"*, bloquean avance/submit y evitan flash de carrito vacío en `/checkout`. |
| **AC-05** | `[A-08]` (2A) | **PASS** | `orders_guest_insert` y `order_items_guest_insert_own` eliminadas (`anon` → `42501`), 8 políticas `anon` acotadas por `x-order-token` conservadas y verificadas (`SELECT` + `observed -> pending`); código muerto (`createGuestOrder`, `SavedGuestOrderRef`, `saveGuestOrderRef`, `recentOrders`) eliminado. |
| **AC-06** | `[A-02]` rápido | **PASS** | `/manifest.webmanifest` verificado en navegador sin `/admin`; `/admin` verificado sin *"Primera vez"* ni `signUpAdminAccount`; `verifyIsAdmin` valida coincidencia exacta entre claim `email` del JWT y `admin_users`. |
| **AC-07** | `[A-08]` Advisors | **PASS** | `get_advisors(type: 'performance')`: **0** `multiple_permissive_policies`, **0** `auth_rls_initplan`, **0** `unindexed_foreign_keys` (`idx_site_feedback_user_id` creado); `is_admin()` `aal2` intacto (`aal1=false`, `aal2=true`). |
| **AC-08** | `[A-03]` (1A) | **PASS** | Verificado en navegador sobre `/pedido/GJ-999`: `Referrer-Policy: no-referrer`, `X-Robots-Tag: noindex, nofollow, noarchive`; enlaces nuevos usan `#token=`; `/pedido/GJ-999?token=<uuid>` limpia automáticamente a `#token=<uuid>` vía `history.replaceState` sin doble fetch ni fuga entre rutas. |
| **AC-09** | `[A-06]` | **PASS** | `isValidUuid`, `assertValidUuid`, `assertValidVoucherPath` y `encodeURIComponent` aplicados en `supabase.ts` y `/pedido/[code]`; `getSignedVoucherUrl` exige `signedURL.startsWith('/') && !signedURL.startsWith('//')`. |
| **AC-10** | `[A-07]`+HEIC | **PASS** | PNG 8 bytes exactos, HEIC por major brand (`heic|heix|hevc|hevx|mif1|msf1`, rechazando MP4/MOV/M4A), recodificación `<canvas>` obligatoria incluso `<= 220 KB` sin fallback al crudo, mensaje claro en español para `decode_failed` HEIC pidiendo JPG/PNG/WebP, límite 5 MB inmediato en `/pedido/[code]`. |
| **AC-11** | `[M-06]` | **PASS** | CSP verificado con host exacto `hyrpcesnhclpnhjjipus.supabase.co` (sin `*.supabase.co`) + `upgrade-insecure-requests` en producción + sin `192.168.0.4`; `translateAuthError` y MFA 100 % en español; `toSafeLocalImageUrl` en `CuentaPortal.tsx`. |
| **AC-12** | Harness+Browser | **PASS** | `ai-eng verify --record --spec audit-phase-1a` = `PASS`; navegador (`390×844` y `1280×800`) = `0` errores consola/red y `0` overflow. |

---

## 4. Acción Manual Pendiente (Supabase Dashboard)

- **`auth_leaked_password_protection`:** Supabase Dashboard (`hyrpcesnhclpnhjjipus`) → **Authentication** → **Attack Protection** → activar **"Prevent use of leaked passwords"** (*HaveIBeenPwned*, sujeto al plan activo de Supabase).
