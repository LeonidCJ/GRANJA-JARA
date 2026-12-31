# Stack & Tooling — Granja Jara

> Grounded against `frontend/package.json`, `frontend/node_modules/*/package.json`,
> `frontend/tsconfig.json`, `frontend/next.config.ts` and live Supabase project `hyrpcesnhclpnhjjipus`.

## Profile

- **Stack Profile:** `nextjs-supabase` (monorepo ligero con app activa en `frontend/` y migraciones en `supabase/migrations/`)
- **Package Manager:** `npm` (`10.9.2`)
- **Runtime:** Node.js `v22.14.0`
- **Vercel Root Directory:** `frontend`
- **Supabase Project:** `granja-jara` (`hyrpcesnhclpnhjjipus`)

## Verified Dependencies (`frontend/package.json`)

| Package | Spec | Installed Version | Role |
| :--- | :--- | :--- | :--- |
| `next` | `16.5.3` | `16.5.3` | Framework React App Router + Turbopack |
| `react` | `19.2.8` | `19.2.8` | UI runtime |
| `react-dom` | `19.2.8` | `19.2.8` | DOM renderer |
| `lucide-react` | `^1.33.0` | `1.33.0` | Iconografía vectorial (única librería de íconos) |
| `tailwindcss` | `^4` | `4.3.3` | Estilos utility-first (CSS-first config) |
| `@tailwindcss/postcss` | `^4` | `4.3.3` | Integración PostCSS para Tailwind 4 |
| `typescript` | `^5` | `5.9.3` | Tipado estático (`strict: true`) |
| `eslint` | `^9` | `9.39.5` | Linter (flat config en `frontend/eslint.config.mjs`) |
| `eslint-config-next` | `16.5.3` | `16.5.3` | Reglas Core Web Vitals, TS y React 19 hooks |

- **Validación:** Validadores puros en `frontend/lib/form-validation.ts` + `CHECK` constraints y triggers en PostgreSQL (sin dependencia directa de Zod en `frontend/package.json`).
- **Cliente Supabase:** Cliente REST/Auth/Storage tipado en `frontend/lib/supabase.ts` usando `fetch` nativo (sin `@supabase/supabase-js`).
- **Testing automatizado:** Aún no instalado (`test` deshabilitado en `.ai-eng/harness.config.json`).

## Verified Scripts (`frontend/package.json` y raíz)

| Check / Acción | Comando desde raíz del repo |
| :--- | :--- |
| Harness completo | `ai-eng verify` / `ai-eng verify --record` |
| Typecheck | `npm --prefix frontend run typecheck` (`tsc --noEmit`) |
| Lint | `npm --prefix frontend run lint` (`eslint`) |
| Build producción | `npm --prefix frontend run build` (`next build`) |
| Dev server | `npm --prefix frontend run dev` (`http://localhost:3000`) |

## Environment Variables (Names Only — Never Values)

Definidas en `frontend/.env.local` (gitignored) y en Vercel Project Settings:

| Variable | Scope | Required | Purpose |
| :--- | :--- | :--- | :--- |
| `NEXT_PUBLIC_SUPABASE_URL` | Client / Server | Yes | URL del proyecto Supabase (`https://<ref>.supabase.co`) |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Client / Server | Yes | Clave pública/publishable de Supabase (restringida por RLS) |
| `NEXT_PUBLIC_SITE_URL` | Client / Server | Optional | URL canónica para metadatos, sitemap y enlaces (fallback en `frontend/data/site.ts`) |

> **Regla estricta:** Jamás exponer `SUPABASE_SERVICE_ROLE_KEY` en `frontend/` ni commitear `.env*`.
