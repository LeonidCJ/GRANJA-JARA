-- 1. Perfil guardado de clientes
create table if not exists public.customer_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  phone text not null default '',
  preferred_delivery text not null default 'ESTABLECIMIENTO'
    check (preferred_delivery in ('ESTABLECIMIENTO', 'ETSA', 'FRAMEL')),
  address text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.customer_profiles enable row level security;

create policy "customer_profiles_select_own_or_admin"
  on public.customer_profiles
  for select
  to authenticated
  using ((select auth.uid()) = user_id or public.is_admin());

create policy "customer_profiles_insert_own"
  on public.customer_profiles
  for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

create policy "customer_profiles_update_own"
  on public.customer_profiles
  for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

-- 2. Vincular pedidos a cuentas de clientes autenticados
alter table public.orders
  add column if not exists customer_user_id uuid references auth.users(id) on delete set null;

create index if not exists orders_customer_user_id_idx
  on public.orders (customer_user_id);

create policy "orders_customer_select_own"
  on public.orders
  for select
  to authenticated
  using ((select auth.uid()) = customer_user_id);

create policy "orders_customer_insert_own"
  on public.orders
  for insert
  to authenticated
  with check (
    (select auth.uid()) = customer_user_id
    and payment_status in ('quote_requested', 'pending')
    and order_status = 'new'
  );

create policy "orders_customer_update_own_voucher"
  on public.orders
  for update
  to authenticated
  using ((select auth.uid()) = customer_user_id)
  with check (
    (select auth.uid()) = customer_user_id
    and payment_status in ('quote_requested', 'pending')
    and order_status in ('new', 'to_dispatch')
  );

-- Permitir a clientes autenticados leer/crear items y mensajes de sus propios pedidos
create policy "order_items_customer_select_own"
  on public.order_items
  for select
  to authenticated
  using (
    exists (
      select 1 from public.orders o
      where o.id = order_items.order_id
        and o.customer_user_id = (select auth.uid())
    )
  );

create policy "order_items_customer_insert_own"
  on public.order_items
  for insert
  to authenticated
  with check (
    exists (
      select 1 from public.orders o
      where o.id = order_items.order_id
        and o.customer_user_id = (select auth.uid())
    )
  );

create policy "order_messages_customer_select_own"
  on public.order_messages
  for select
  to authenticated
  using (
    exists (
      select 1 from public.orders o
      where o.id = order_messages.order_id
        and o.customer_user_id = (select auth.uid())
    )
  );

create policy "order_messages_customer_insert_own"
  on public.order_messages
  for insert
  to authenticated
  with check (
    sender = 'client'
    and exists (
      select 1 from public.orders o
      where o.id = order_messages.order_id
        and o.customer_user_id = (select auth.uid())
    )
  );

-- 3. Notificaciones para clientes (aprobación, observación, envío, mensajes)
create table if not exists public.customer_notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  order_id uuid references public.orders(id) on delete cascade,
  order_code text not null default '',
  kind text not null check (
    kind in (
      'order_created',
      'quote_ready',
      'payment_approved',
      'payment_observed',
      'order_dispatched',
      'admin_message'
    )
  ),
  title text not null,
  body text not null,
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists customer_notifications_user_created_idx
  on public.customer_notifications (user_id, created_at desc);

create index if not exists customer_notifications_order_id_idx
  on public.customer_notifications (order_id);

alter table public.customer_notifications enable row level security;

create policy "customer_notifications_select_own_or_admin"
  on public.customer_notifications
  for select
  to authenticated
  using ((select auth.uid()) = user_id or public.is_admin());

create policy "customer_notifications_insert_own_or_admin"
  on public.customer_notifications
  for insert
  to authenticated
  with check ((select auth.uid()) = user_id or public.is_admin());

create policy "customer_notifications_update_own"
  on public.customer_notifications
  for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

-- 4. Storage vouchers: permitir al cliente autenticado subir/ver/actualizar comprobantes de sus propios pedidos
create policy "vouchers_customer_select_own"
  on storage.objects
  for select
  to authenticated
  using (
    bucket_id = 'vouchers'
    and exists (
      select 1 from public.orders o
      where o.customer_user_id = (select auth.uid())
        and (storage.foldername(name))[1] = o.tracking_token::text
    )
  );

create policy "vouchers_customer_insert_own"
  on storage.objects
  for insert
  to authenticated
  with check (
    bucket_id = 'vouchers'
    and exists (
      select 1 from public.orders o
      where o.customer_user_id = (select auth.uid())
        and (storage.foldername(name))[1] = o.tracking_token::text
    )
  );

create policy "vouchers_customer_update_own"
  on storage.objects
  for update
  to authenticated
  using (
    bucket_id = 'vouchers'
    and exists (
      select 1 from public.orders o
      where o.customer_user_id = (select auth.uid())
        and (storage.foldername(name))[1] = o.tracking_token::text
    )
  )
  with check (
    bucket_id = 'vouchers'
    and exists (
      select 1 from public.orders o
      where o.customer_user_id = (select auth.uid())
        and (storage.foldername(name))[1] = o.tracking_token::text
    )
  );
