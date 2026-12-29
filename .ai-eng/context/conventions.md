# Engineering Conventions — Granja Jara

## Reglas de Negocio y Marca (No Negociables)

- **Honestidad 100 %:** Negocio familiar en Jumbilla, Bongará, Amazonas, Perú. Espacio dedicado para gallinas + ambiente separado con incubadora **Brinsea Ova-Easy**, alimento especial y vacunas correspondientes. No afirmar crianza libre en campo abierto ni certificaciones inexistentes.
- **Terminología:** Usar siempre **"aves ornamentales"** / **"pollos ornamentales"** (nunca *"aves de raza"*).
- **Contacto y canales:** WhatsApp/Yape `+51 928 311 309`, correo `Janinejara15@gmail.com`, horario `Domingo a Viernes: 8:00 a.m. – 8:00 p.m.`, redes **Facebook y TikTok** (sin Instagram).
- **Entregas:** Únicamente `ESTABLECIMIENTO` (Jumbilla), `ETSA` (Amazonas) y `FRAMEL` (Lima).
- **UI y diseño:** Paleta oficial (`forest-900` `#264d32`, `yolk-500` `#FFB200`, `cream-100` `#F9F7F2`, `cream-200` `#F2ECE0`), tipografías `Lora` + `Plus Jakarta Sans`, íconos solo con `lucide-react` (**cero emojis en la UI**), diseño mobile-first + PC, sin repetir fotos en páginas públicas y `/admin` visualmente aislado del shell público.

## TypeScript, React 19 y Next.js 16

- `tsconfig.json` tiene `strict: true`: evitar `any` y `@ts-ignore`.
- **Regla React 19 (`react-hooks/set-state-in-effect`):** Prohibido llamar `setState` de forma síncrona dentro de `useEffect`. Usar estado derivado, mapas por ID, prop `key` al cambiar de contexto o actualizaciones dentro de handlers/callbacks asíncronos.
- Mantener `'use client'` en componentes interactivos y manejar siempre estados `loading`, `error`, `empty` y `populated`.
- **Caché Turbopack en Windows:** Antes de correr `npm run build` si `npm run dev` estuvo activo, detener el dev server y limpiar `frontend/.next` si aparece error de fuente Google (`@vercel/turbopack-next/internal/font/google/font`).
- **Fechas y moneda:** Formatear montos en soles (`S/`) con `formatPEN` y fechas de negocio en zona horaria `America/Lima` (`getPeruDateIso`, `getPeruTodayIso` en `frontend/lib/types.ts`).

## Supabase, RLS y Migraciones

- **RLS obligatorio** en el 100 % de las tablas en `public` (actualmente 13 tablas) y bucket `vouchers` siempre privado (`public = false`).
- **Migraciones versionadas:** Todo cambio de esquema, política RLS, trigger o RPC debe guardarse como migración forward-only en `supabase/migrations/<YYYYMMDDHHMMSS>_<slug>.sql` y aplicarse de forma sincronizada con Supabase remoto.
- **Integridad en servidor:** Precios, límites de tasa y protección de columnas inmutables se hacen cumplir en PostgreSQL (triggers/RPCs), no solo en la UI.
- **Errores seguros:** Sanitizar mensajes de PostgREST y Auth antes de mostrarlos al usuario; nunca filtrar stack traces ni secretos.

## Flujo Git, Specs y Verificación

- **Ramas:** Trabajar en `dev` (preview en Vercel). **Nunca empujar a `main`** sin aprobación explícita del dueño. No modificar `archive/sistema-completo`.
- **SDD:** Para módulos medianos/grandes, documentar primero en `.ai-eng/specs/<slug>/` y mantener actualizado `docs/SPECS.md`.
- **Verificación antes de commit:** Ejecutar `ai-eng verify --record` (que valida `typecheck`, `lint` y `build` en `frontend/`).
