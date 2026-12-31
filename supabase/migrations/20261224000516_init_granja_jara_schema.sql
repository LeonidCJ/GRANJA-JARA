-- ============================================================
-- Granja Jara — Esquema inicial, RLS estricto y Storage privado
-- ============================================================

-- 1. Administradores autorizados
create table public.admin_users (
  email text primary key,
  nombre text not null,
  created_at timestamptz not null default now()
);

alter table public.admin_users enable row level security;

create policy "admin_users_select_own"
on public.admin_users
for select
to authenticated
using (lower(email) = lower((select auth.jwt() ->> 'email')));

insert into public.admin_users (email, nombre)
values ('leonidcalongos@gmail.com', 'Administrador Granja Jara')
on conflict (email) do nothing;

-- Helper SECURITY INVOKER para validar si el usuario autenticado es admin
create or replace function public.is_admin()
returns boolean
language sql
stable
security invoker
set search_path = ''
as $$
  select exists (
    select 1
    from public.admin_users
    where lower(email) = lower((select auth.jwt() ->> 'email'))
  );
$$;

-- Helper SECURITY INVOKER para leer el token de seguimiento del header HTTP
create or replace function public.request_order_token()
returns text
language sql
stable
security invoker
set search_path = ''
as $$
  select nullif(
    (coalesce(current_setting('request.headers', true), '{}')::jsonb ->> 'x-order-token'),
    ''
  );
$$;

-- Trigger helper para updated_at
create or replace function public.touch_updated_at()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- 2. Configuración del negocio (datos de Yape / transferencia editables por el dueño)
create table public.business_settings (
  id smallint primary key default 1 check (id = 1),
  yape_number text not null default '+51 928 311 309',
  yape_holder text not null default 'Granja Jara',
  bank_name text not null default 'BCP',
  bank_account text not null default '',
  bank_cci text not null default '',
  bank_holder text not null default 'Granja Jara',
  payment_notes text not null default 'Después de yapea o transferir, sube la captura de tu comprobante aquí para aprobar tu pedido.',
  updated_at timestamptz not null default now()
);

alter table public.business_settings enable row level security;

create trigger business_settings_updated_at
before update on public.business_settings
for each row execute function public.touch_updated_at();

create policy "business_settings_public_read"
on public.business_settings
for select
to anon, authenticated
using (true);

create policy "business_settings_admin_update"
on public.business_settings
for update
to authenticated
using ((select public.is_admin()))
with check ((select public.is_admin()));

create policy "business_settings_admin_insert"
on public.business_settings
for insert
to authenticated
with check ((select public.is_admin()));

insert into public.business_settings (id) values (1)
on conflict (id) do nothing;

-- 3. Catálogo editable de productos
create table public.products (
  id text primary key,
  nombre text not null,
  categoria text not null check (categoria in ('POLLOS', 'HUEVOS', 'SERVICIOS')),
  categoria_etiqueta text not null,
  subtitulo text not null,
  resumen text not null,
  dato_clave text not null,
  precio_referencial numeric(10, 2) check (precio_referencial is null or precio_referencial >= 0),
  unidad_medida text not null,
  disponibilidad text not null default 'DISPONIBLE' check (disponibilidad in ('DISPONIBLE', 'BAJO_PEDIDO', 'AGOTADO')),
  stock_cantidad integer not null default 10 check (stock_cantidad >= 0),
  destacado boolean not null default false,
  solo_destacado boolean not null default false,
  imagen text,
  object_position text not null default 'object-center',
  sort_order integer not null default 0,
  updated_at timestamptz not null default now()
);

alter table public.products enable row level security;

create trigger products_updated_at
before update on public.products
for each row execute function public.touch_updated_at();

create index products_sort_order_idx on public.products (sort_order asc, id asc);

create policy "products_public_read"
on public.products
for select
to anon, authenticated
using (true);

create policy "products_admin_insert"
on public.products
for insert
to authenticated
with check ((select public.is_admin()));

create policy "products_admin_update"
on public.products
for update
to authenticated
using ((select public.is_admin()))
with check ((select public.is_admin()));

create policy "products_admin_delete"
on public.products
for delete
to authenticated
using ((select public.is_admin()));

-- Seed con el catálogo real de Granja Jara
insert into public.products (
  id, nombre, categoria, categoria_etiqueta, subtitulo, resumen, dato_clave,
  precio_referencial, unidad_medida, disponibilidad, stock_cantidad,
  destacado, solo_destacado, imagen, object_position, sort_order
) values
  ('huevos-fertiles', 'Huevos fértiles', 'HUEVOS', 'Huevos', 'Varias razas disponibles', 'Seleccionados de nuestros reproductores y separados para incubación.', 'Consultar raza y disponibilidad', null, 'unidad', 'DISPONIBLE', 30, true, false, '/images/productos/huevos-fertiles.jpg', 'object-center', 1),
  ('pollos-brahma', 'Pollos Brahma', 'POLLOS', 'Pollos', '5 líneas de color', 'Armiñado negro, perdiz dorado, buff, moteado y salmón.', 'Porte grande · Carácter dócil', null, 'unidad', 'BAJO_PEDIDO', 10, true, true, '/images/razas/brahma-arminado-negro.jpg', 'object-[center_12%]', 2),
  ('servicio-incubacion', 'Servicio de incubación', 'SERVICIOS', 'Servicios', 'Incubadora propia', 'Realizamos el servicio de incubación en un ambiente separado dedicado.', 'Coordinación previa', null, 'huevo', 'DISPONIBLE', 100, true, false, '/images/productos/servicio-incubacion.jpg', 'object-center', 3),
  ('pollos-colombiano-gigante', 'Colombiano Gigante', 'POLLOS', 'Pollos', 'Raza de gran porte', 'Ave de gran altura y presencia imponente, ideal para quienes buscan ejemplares grandes.', 'Porte grande · Tranquilo', null, 'unidad', 'BAJO_PEDIDO', 6, false, false, '/images/razas/colombiano-gigante.jpg', 'object-[center_10%]', 4),
  ('pollos-orpington', 'Orpington', 'POLLOS', 'Pollos', 'Plumaje denso', 'Cuerpo redondeado, plumaje abundante y carácter muy dócil en corral.', 'Porte grande · Muy dócil', null, 'unidad', 'BAJO_PEDIDO', 6, false, false, '/images/razas/orpington.jpg', 'object-[center_35%]', 5),
  ('pollos-plymouth-rock', 'Plymouth Rock', 'POLLOS', 'Pollos', 'Raza resistente', 'Aves equilibradas, apreciadas por su buena adaptación y manejo familiar.', 'Porte mediano-grande · Dócil', null, 'unidad', 'BAJO_PEDIDO', 8, false, false, '/images/razas/plymouth-rock.jpg', 'object-[center_22%]', 6),
  ('pollos-cochinchino', 'Cochinchino', 'POLLOS', 'Pollos', 'Plumaje frondoso', 'Sobresale por su plumaje abundante hasta las patas y temperamento calmado.', 'Porte grande · Calmado', null, 'unidad', 'BAJO_PEDIDO', 6, false, false, '/images/razas/cochinchino.jpg', 'object-[center_20%]', 7),
  ('pollos-silkie', 'Silkie', 'POLLOS', 'Pollos', 'Plumaje sedoso', 'Famosa por su plumaje suave y sedoso de aspecto ornamental y trato manso.', 'Porte compacto · Muy manso', null, 'unidad', 'BAJO_PEDIDO', 6, false, false, '/images/razas/silkie.jpg', 'object-[center_25%]', 8),
  ('huevos-consumo', 'Huevos de consumo', 'HUEVOS', 'Huevos', 'Venta directa', 'Huevos frescos de gallinas alimentadas con comida especial.', 'Recolección frecuente', null, 'unidad', 'DISPONIBLE', 40, false, false, '/images/productos/huevos-consumo.jpg', 'object-center', 9)
on conflict (id) do nothing;

-- 4. Pedidos
create sequence public.orders_code_seq start with 101;

create table public.orders (
  id uuid primary key default gen_random_uuid(),
  code text not null unique default ('GJ-' || nextval('public.orders_code_seq')::text),
  tracking_token uuid not null unique default gen_random_uuid(),
  client_name text not null check (char_length(trim(client_name)) >= 2),
  client_phone text not null check (char_length(trim(client_phone)) >= 6),
  client_address text not null default '',
  delivery_method text not null check (delivery_method in ('ESTABLECIMIENTO', 'ETSA', 'FRAMEL')),
  payment_method text not null check (payment_method in ('YAPE', 'TRANSFERENCIA', 'POR_DEFINIR')),
  payment_status text not null default 'pending' check (payment_status in ('quote_requested', 'pending', 'approved', 'observed')),
  order_status text not null default 'new' check (order_status in ('new', 'to_dispatch', 'dispatched', 'cancelled')),
  total_amount numeric(10, 2) check (total_amount is null or total_amount >= 0),
  voucher_path text,
  operation_number text,
  observation_reason text,
  agency_guide text not null default '',
  agency_note text not null default '',
  client_note text not null default '',
  unread_admin boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.orders enable row level security;

create trigger orders_updated_at
before update on public.orders
for each row execute function public.touch_updated_at();

create index orders_created_at_idx on public.orders (created_at desc);
create index orders_payment_status_idx on public.orders (payment_status);
create index orders_order_status_idx on public.orders (order_status);

-- Admin: control total sobre pedidos
create policy "orders_admin_select"
on public.orders for select to authenticated
using ((select public.is_admin()));

create policy "orders_admin_insert"
on public.orders for insert to authenticated
with check ((select public.is_admin()));

create policy "orders_admin_update"
on public.orders for update to authenticated
using ((select public.is_admin()))
with check ((select public.is_admin()));

create policy "orders_admin_delete"
on public.orders for delete to authenticated
using ((select public.is_admin()));

-- Cliente (anon): solo ve su propio pedido vía header x-order-token
create policy "orders_guest_select_own"
on public.orders for select to anon
using (tracking_token::text = (select public.request_order_token()));

-- Cliente (anon): puede crear pedido (nunca auto-aprobado ni enviado)
create policy "orders_guest_insert"
on public.orders for insert to anon
with check (
  tracking_token::text = (select public.request_order_token())
  and payment_status in ('quote_requested', 'pending')
  and order_status = 'new'
);

-- Cliente (anon): puede subir o corregir comprobante en su propio pedido (nunca auto-aprobar)
create policy "orders_guest_update_voucher"
on public.orders for update to anon
using (
  tracking_token::text = (select public.request_order_token())
  and payment_status in ('quote_requested', 'pending', 'observed')
  and order_status = 'new'
)
with check (
  tracking_token::text = (select public.request_order_token())
  and payment_status = 'pending'
  and order_status = 'new'
);

-- 5. Ítems del pedido
create table public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id text references public.products(id) on delete set null,
  product_name text not null,
  variant_label text not null default '',
  quantity integer not null check (quantity > 0),
  unit_label text not null,
  unit_price numeric(10, 2) check (unit_price is null or unit_price >= 0),
  image_url text
);

alter table public.order_items enable row level security;

create index order_items_order_id_idx on public.order_items (order_id);

create policy "order_items_admin_all"
on public.order_items for all to authenticated
using ((select public.is_admin()))
with check ((select public.is_admin()));

create policy "order_items_guest_select_own"
on public.order_items for select to anon
using (
  exists (
    select 1 from public.orders o
    where o.id = order_id
      and o.tracking_token::text = (select public.request_order_token())
  )
);

create policy "order_items_guest_insert_own"
on public.order_items for insert to anon
with check (
  exists (
    select 1 from public.orders o
    where o.id = order_id
      and o.tracking_token::text = (select public.request_order_token())
  )
);

-- 6. Mensajes del negocio por pedido
create table public.order_messages (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  sender text not null check (sender in ('client', 'admin')),
  body text not null check (char_length(trim(body)) > 0 and char_length(body) <= 2000),
  read_by_admin boolean not null default false,
  created_at timestamptz not null default now()
);

alter table public.order_messages enable row level security;

create index order_messages_order_created_idx on public.order_messages (order_id, created_at asc);
create index order_messages_unread_idx on public.order_messages (read_by_admin) where read_by_admin = false;

create policy "order_messages_admin_all"
on public.order_messages for all to authenticated
using ((select public.is_admin()))
with check ((select public.is_admin()));

create policy "order_messages_guest_select_own"
on public.order_messages for select to anon
using (
  exists (
    select 1 from public.orders o
    where o.id = order_id
      and o.tracking_token::text = (select public.request_order_token())
  )
);

create policy "order_messages_guest_insert_own"
on public.order_messages for insert to anon
with check (
  sender = 'client'
  and read_by_admin = false
  and exists (
    select 1 from public.orders o
    where o.id = order_id
      and o.tracking_token::text = (select public.request_order_token())
  )
);

-- 7. Registro financiero (Ventas y Gastos — solo administrador)
create table public.ledger_entries (
  id uuid primary key default gen_random_uuid(),
  entry_type text not null check (entry_type in ('venta', 'gasto')),
  concept text not null check (char_length(trim(concept)) > 0),
  payment_method text not null default 'YAPE',
  amount numeric(10, 2) not null check (amount > 0),
  order_id uuid references public.orders(id) on delete set null,
  notes text not null default '',
  entry_date date not null default current_date,
  created_at timestamptz not null default now()
);

alter table public.ledger_entries enable row level security;

create index ledger_entries_date_idx on public.ledger_entries (entry_date desc, created_at desc);

create policy "ledger_entries_admin_all"
on public.ledger_entries for all to authenticated
using ((select public.is_admin()))
with check ((select public.is_admin()));

-- 8. Permisos de secuencia para que anon pueda insertar pedidos con código automático
grant usage, select on sequence public.orders_code_seq to anon, authenticated;

-- 9. Bucket PRIVADO para comprobantes de Yape / Transferencia
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'vouchers',
  'vouchers',
  false,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp', 'image/heic']
)
on conflict (id) do update
set public = false,
    file_size_limit = 5242880,
    allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp', 'image/heic'];

-- Storage RLS para Admin (acceso completo al bucket vouchers)
create policy "vouchers_admin_all"
on storage.objects for all to authenticated
using (bucket_id = 'vouchers' and (select public.is_admin()))
with check (bucket_id = 'vouchers' and (select public.is_admin()));

-- Storage RLS para Cliente (solo carpeta con su tracking_token; SELECT + INSERT + UPDATE para upsert)
create policy "vouchers_guest_select_own"
on storage.objects for select to anon
using (
  bucket_id = 'vouchers'
  and (storage.foldername(name))[1] = (select public.request_order_token())
  and exists (
    select 1 from public.orders o
    where o.tracking_token::text = (storage.foldername(name))[1]
  )
);

create policy "vouchers_guest_insert_own"
on storage.objects for insert to anon
with check (
  bucket_id = 'vouchers'
  and (storage.foldername(name))[1] = (select public.request_order_token())
  and exists (
    select 1 from public.orders o
    where o.tracking_token::text = (storage.foldername(name))[1]
  )
);

create policy "vouchers_guest_update_own"
on storage.objects for update to anon
using (
  bucket_id = 'vouchers'
  and (storage.foldername(name))[1] = (select public.request_order_token())
  and exists (
    select 1 from public.orders o
    where o.tracking_token::text = (storage.foldername(name))[1]
  )
)
with check (
  bucket_id = 'vouchers'
  and (storage.foldername(name))[1] = (select public.request_order_token())
);

-- 10. Habilitar Realtime para pedidos y mensajes (bandeja en vivo del dueño)
alter publication supabase_realtime add table public.orders;
alter publication supabase_realtime add table public.order_messages;
