create index if not exists ledger_entries_order_id_idx on public.ledger_entries (order_id);
create index if not exists order_items_product_id_idx on public.order_items (product_id);

drop policy if exists "admin_users_select_own" on public.admin_users;
create policy "admin_users_select_own"
on public.admin_users
for select
to authenticated
using (lower(email) = (select lower(auth.jwt() ->> 'email')));
