-- ============================================================
-- [A-08] Decisión 2A:
-- 1. Retirar INSERT de anon en orders y order_items (conservando las 8 políticas anon acotadas por x-order-token).
-- 2. Crear índice de cobertura en site_feedback(user_id) (unindexed_foreign_keys).
-- 3. Corregir auth_rls_initplan en trusted_mfa_devices_insert_own preservando aal2.
-- 4. Consolidar las 7 políticas permisivas duplicadas para authenticated en orders, order_items y order_messages.
-- ============================================================

-- 1. Retirar INSERT de anon en pedidos e ítems
DROP POLICY IF EXISTS orders_guest_insert ON public.orders;
DROP POLICY IF EXISTS order_items_guest_insert_own ON public.order_items;

-- 2. Índice FK faltante en public.site_feedback
CREATE INDEX IF NOT EXISTS idx_site_feedback_user_id
  ON public.site_feedback (user_id);

-- 3. Corregir auth_rls_initplan en public.trusted_mfa_devices preservando aal2
DROP POLICY IF EXISTS trusted_mfa_devices_insert_own ON public.trusted_mfa_devices;
CREATE POLICY trusted_mfa_devices_insert_own
  ON public.trusted_mfa_devices
  FOR INSERT
  TO authenticated
  WITH CHECK (
    user_id = (SELECT auth.uid())
    AND ((SELECT auth.jwt()) ->> 'aal') = 'aal2'
  );

-- 4. Consolidar políticas permisivas duplicadas para authenticated en public.orders
DROP POLICY IF EXISTS orders_admin_select ON public.orders;
DROP POLICY IF EXISTS orders_customer_select_own ON public.orders;
CREATE POLICY orders_authenticated_select
  ON public.orders
  FOR SELECT
  TO authenticated
  USING (
    (SELECT public.is_admin())
    OR (SELECT auth.uid()) = customer_user_id
  );

DROP POLICY IF EXISTS orders_admin_insert ON public.orders;
DROP POLICY IF EXISTS orders_customer_insert_own ON public.orders;
CREATE POLICY orders_authenticated_insert
  ON public.orders
  FOR INSERT
  TO authenticated
  WITH CHECK (
    (SELECT public.is_admin())
    OR (
      (SELECT auth.uid()) = customer_user_id
      AND payment_status = ANY (ARRAY['quote_requested'::text, 'pending'::text])
      AND order_status = 'new'::text
    )
  );

DROP POLICY IF EXISTS orders_admin_update ON public.orders;
DROP POLICY IF EXISTS orders_customer_update_own_voucher ON public.orders;
CREATE POLICY orders_authenticated_update
  ON public.orders
  FOR UPDATE
  TO authenticated
  USING (
    (SELECT public.is_admin())
    OR (
      (SELECT auth.uid()) = customer_user_id
      AND payment_status = ANY (ARRAY['quote_requested'::text, 'pending'::text, 'observed'::text])
      AND order_status = 'new'::text
    )
  )
  WITH CHECK (
    (SELECT public.is_admin())
    OR (
      (SELECT auth.uid()) = customer_user_id
      AND payment_status = ANY (ARRAY['quote_requested'::text, 'pending'::text])
      AND order_status = 'new'::text
    )
  );

-- 5. Consolidar políticas permisivas duplicadas para authenticated en public.order_items
DROP POLICY IF EXISTS order_items_admin_all ON public.order_items;
DROP POLICY IF EXISTS order_items_customer_select_own ON public.order_items;
DROP POLICY IF EXISTS order_items_customer_insert_own ON public.order_items;

CREATE POLICY order_items_authenticated_select
  ON public.order_items
  FOR SELECT
  TO authenticated
  USING (
    (SELECT public.is_admin())
    OR EXISTS (
      SELECT 1
      FROM public.orders o
      WHERE o.id = order_items.order_id
        AND o.customer_user_id = (SELECT auth.uid())
    )
  );

CREATE POLICY order_items_authenticated_insert
  ON public.order_items
  FOR INSERT
  TO authenticated
  WITH CHECK (
    (SELECT public.is_admin())
    OR EXISTS (
      SELECT 1
      FROM public.orders o
      WHERE o.id = order_items.order_id
        AND o.customer_user_id = (SELECT auth.uid())
    )
  );

CREATE POLICY order_items_admin_update
  ON public.order_items
  FOR UPDATE
  TO authenticated
  USING ((SELECT public.is_admin()))
  WITH CHECK ((SELECT public.is_admin()));

CREATE POLICY order_items_admin_delete
  ON public.order_items
  FOR DELETE
  TO authenticated
  USING ((SELECT public.is_admin()));

-- 6. Consolidar políticas permisivas duplicadas para authenticated en public.order_messages
DROP POLICY IF EXISTS order_messages_admin_all ON public.order_messages;
DROP POLICY IF EXISTS order_messages_customer_select_own ON public.order_messages;
DROP POLICY IF EXISTS order_messages_customer_insert_own ON public.order_messages;

CREATE POLICY order_messages_authenticated_select
  ON public.order_messages
  FOR SELECT
  TO authenticated
  USING (
    (SELECT public.is_admin())
    OR EXISTS (
      SELECT 1
      FROM public.orders o
      WHERE o.id = order_messages.order_id
        AND o.customer_user_id = (SELECT auth.uid())
    )
  );

CREATE POLICY order_messages_authenticated_insert
  ON public.order_messages
  FOR INSERT
  TO authenticated
  WITH CHECK (
    (SELECT public.is_admin())
    OR (
      sender = 'client'::text
      AND EXISTS (
        SELECT 1
        FROM public.orders o
        WHERE o.id = order_messages.order_id
          AND o.customer_user_id = (SELECT auth.uid())
      )
    )
  );

CREATE POLICY order_messages_admin_update
  ON public.order_messages
  FOR UPDATE
  TO authenticated
  USING ((SELECT public.is_admin()))
  WITH CHECK ((SELECT public.is_admin()));

CREATE POLICY order_messages_admin_delete
  ON public.order_messages
  FOR DELETE
  TO authenticated
  USING ((SELECT public.is_admin()));
