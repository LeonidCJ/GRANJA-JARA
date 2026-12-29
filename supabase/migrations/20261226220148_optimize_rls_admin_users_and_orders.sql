DROP POLICY IF EXISTS admin_users_select_own ON public.admin_users;
CREATE POLICY admin_users_select_own
  ON public.admin_users
  FOR SELECT
  TO authenticated
  USING (lower(email) = lower(((select auth.jwt()) ->> 'email'::text)));

DROP POLICY IF EXISTS orders_customer_update_own_voucher ON public.orders;
CREATE POLICY orders_customer_update_own_voucher
  ON public.orders
  FOR UPDATE
  TO authenticated
  USING (
    ((select auth.uid()) = customer_user_id)
    AND (payment_status = ANY (ARRAY['quote_requested'::text, 'pending'::text, 'observed'::text]))
    AND (order_status = 'new'::text)
  )
  WITH CHECK (
    ((select auth.uid()) = customer_user_id)
    AND (payment_status = ANY (ARRAY['quote_requested'::text, 'pending'::text]))
    AND (order_status = 'new'::text)
  );
