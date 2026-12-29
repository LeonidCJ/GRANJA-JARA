-- ============================================================
-- 1. PROTECCIÓN DE MONTOS Y CAMPOS SENSIBLES EN ORDERS (#11)
-- ============================================================

-- Ajustar política RLS de actualización de voucher para clientes (no permitir subir estado a to_dispatch)
DROP POLICY IF EXISTS orders_customer_update_own_voucher ON public.orders;
CREATE POLICY orders_customer_update_own_voucher
ON public.orders
FOR UPDATE
USING (
  (SELECT auth.uid()) = customer_user_id
  AND payment_status IN ('quote_requested', 'pending', 'observed')
  AND order_status = 'new'
)
WITH CHECK (
  (SELECT auth.uid()) = customer_user_id
  AND payment_status IN ('quote_requested', 'pending')
  AND order_status = 'new'
);

CREATE OR REPLACE FUNCTION public.orders_protect_client_columns()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO ''
AS $$
DECLARE
  v_recalc text;
BEGIN
  -- Permitir recálculo interno desde trigger de order_items
  v_recalc := current_setting('app.recalculating_total', true);
  IF v_recalc = '1' THEN
    RETURN NEW;
  END IF;

  -- Administradores autenticados o migraciones SQL directas pueden gestionar libremente
  IF current_user IN ('postgres', 'supabase_admin') OR public.is_admin() THEN
    RETURN NEW;
  END IF;

  IF TG_OP = 'INSERT' THEN
    NEW.order_status := 'new';
    NEW.agency_guide := '';
    NEW.agency_note := '';
    NEW.observation_reason := NULL;
    NEW.unread_admin := true;
    -- El monto siempre se calcula desde public.products al insertar order_items
    NEW.total_amount := NULL;
    IF NEW.payment_status NOT IN ('quote_requested', 'pending') THEN
      NEW.payment_status := 'pending';
    END IF;
    RETURN NEW;
  END IF;

  IF TG_OP = 'UPDATE' THEN
    IF NEW.total_amount IS DISTINCT FROM OLD.total_amount
      OR NEW.order_status IS DISTINCT FROM OLD.order_status
      OR NEW.agency_guide IS DISTINCT FROM OLD.agency_guide
      OR NEW.agency_note IS DISTINCT FROM OLD.agency_note
      OR NEW.observation_reason IS DISTINCT FROM OLD.observation_reason
      OR NEW.customer_user_id IS DISTINCT FROM OLD.customer_user_id
      OR NEW.tracking_token IS DISTINCT FROM OLD.tracking_token
      OR NEW.code IS DISTINCT FROM OLD.code
      OR NEW.client_name IS DISTINCT FROM OLD.client_name
      OR NEW.client_phone IS DISTINCT FROM OLD.client_phone
      OR NEW.client_address IS DISTINCT FROM OLD.client_address
      OR NEW.delivery_method IS DISTINCT FROM OLD.delivery_method
    THEN
      RAISE EXCEPTION 'order_immutable_field: No tienes permiso para modificar estos datos del pedido.'
        USING ERRCODE = '42501';
    END IF;

    IF NEW.payment_status NOT IN ('quote_requested', 'pending') THEN
      RAISE EXCEPTION 'order_immutable_field: No puedes aprobar tu propio pago.'
        USING ERRCODE = '42501';
    END IF;

    NEW.unread_admin := true;
    RETURN NEW;
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_orders_protect_client_columns ON public.orders;
CREATE TRIGGER trg_orders_protect_client_columns
BEFORE INSERT OR UPDATE ON public.orders
FOR EACH ROW
EXECUTE FUNCTION public.orders_protect_client_columns();

-- ============================================================
-- 2. PRECIOS OFICIALES Y RECÁLCULO DE TOTAL EN SERVIDOR (#11)
-- ============================================================

CREATE OR REPLACE FUNCTION public.order_items_enforce_server_price()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO ''
AS $$
DECLARE
  v_prod record;
BEGIN
  IF current_user IN ('postgres', 'supabase_admin') OR public.is_admin() THEN
    RETURN NEW;
  END IF;

  IF NEW.product_id IS NULL THEN
    NEW.unit_price := NULL;
    RETURN NEW;
  END IF;

  SELECT nombre, precio_referencial, unidad_medida
  INTO v_prod
  FROM public.products
  WHERE id = NEW.product_id;

  IF NOT FOUND THEN
    NEW.unit_price := NULL;
    RETURN NEW;
  END IF;

  NEW.product_name := v_prod.nombre;
  NEW.unit_price := v_prod.precio_referencial;
  NEW.unit_label := v_prod.unidad_medida;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_order_items_enforce_server_price ON public.order_items;
CREATE TRIGGER trg_order_items_enforce_server_price
BEFORE INSERT OR UPDATE ON public.order_items
FOR EACH ROW
EXECUTE FUNCTION public.order_items_enforce_server_price();

CREATE OR REPLACE FUNCTION public.order_items_recalculate_order_total()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO ''
AS $$
DECLARE
  v_order_id uuid;
  v_has_unpriced boolean;
  v_item_count integer;
  v_sum numeric(12, 2);
BEGIN
  IF current_user IN ('postgres', 'supabase_admin') OR public.is_admin() THEN
    RETURN NULL;
  END IF;

  v_order_id := COALESCE(NEW.order_id, OLD.order_id);
  IF v_order_id IS NULL THEN
    RETURN NULL;
  END IF;

  SELECT
    count(*),
    bool_or(unit_price IS NULL),
    coalesce(sum(unit_price * quantity), 0)
  INTO v_item_count, v_has_unpriced, v_sum
  FROM public.order_items
  WHERE order_id = v_order_id;

  PERFORM set_config('app.recalculating_total', '1', true);

  UPDATE public.orders
  SET
    total_amount = CASE
      WHEN v_item_count = 0 OR v_has_unpriced THEN NULL
      ELSE v_sum
    END,
    payment_status = CASE
      WHEN v_item_count = 0 OR v_has_unpriced THEN 'quote_requested'
      WHEN payment_status = 'quote_requested' THEN 'pending'
      ELSE payment_status
    END
  WHERE id = v_order_id;

  PERFORM set_config('app.recalculating_total', '0', true);
  RETURN NULL;
END;
$$;

DROP TRIGGER IF EXISTS trg_order_items_recalculate_order_total ON public.order_items;
CREATE TRIGGER trg_order_items_recalculate_order_total
AFTER INSERT OR UPDATE OR DELETE ON public.order_items
FOR EACH ROW
EXECUTE FUNCTION public.order_items_recalculate_order_total();

-- ============================================================
-- 3. RATE LIMITING EN BASE DE DATOS (#19)
-- ============================================================

CREATE OR REPLACE FUNCTION public.orders_rate_limit()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO ''
AS $$
DECLARE
  v_user_count integer;
  v_phone_digits text;
  v_phone_count integer;
BEGIN
  IF current_user IN ('postgres', 'supabase_admin') OR public.is_admin() THEN
    RETURN NEW;
  END IF;

  IF NEW.customer_user_id IS NOT NULL THEN
    SELECT count(*) INTO v_user_count
    FROM public.orders
    WHERE customer_user_id = NEW.customer_user_id
      AND created_at > now() - interval '1 hour';

    IF v_user_count >= 5 THEN
      RAISE EXCEPTION 'rate_limit_orders: Alcanzaste el límite de pedidos por hora. Espera unos minutos antes de enviar otro.'
        USING ERRCODE = 'P0001';
    END IF;
  END IF;

  v_phone_digits := regexp_replace(coalesce(NEW.client_phone, ''), '[^0-9]', '', 'g');
  IF length(v_phone_digits) >= 6 THEN
    SELECT count(*) INTO v_phone_count
    FROM public.orders
    WHERE regexp_replace(coalesce(client_phone, ''), '[^0-9]', '', 'g') = v_phone_digits
      AND created_at > now() - interval '1 hour';

    IF v_phone_count >= 6 THEN
      RAISE EXCEPTION 'rate_limit_orders: Demasiados pedidos registrados con este número en la última hora.'
        USING ERRCODE = 'P0001';
    END IF;
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_orders_rate_limit ON public.orders;
CREATE TRIGGER trg_orders_rate_limit
BEFORE INSERT ON public.orders
FOR EACH ROW
EXECUTE FUNCTION public.orders_rate_limit();

CREATE OR REPLACE FUNCTION public.order_messages_rate_limit()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO ''
AS $$
DECLARE
  v_msg_count integer;
BEGIN
  IF current_user IN ('postgres', 'supabase_admin') OR public.is_admin() THEN
    RETURN NEW;
  END IF;

  SELECT count(*) INTO v_msg_count
  FROM public.order_messages
  WHERE order_id = NEW.order_id
    AND sender = 'client'
    AND created_at > now() - interval '5 minutes';

  IF v_msg_count >= 15 THEN
    RAISE EXCEPTION 'rate_limit_messages: Has enviado demasiados mensajes seguidos. Espera unos minutos.'
      USING ERRCODE = 'P0001';
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_order_messages_rate_limit ON public.order_messages;
CREATE TRIGGER trg_order_messages_rate_limit
BEFORE INSERT ON public.order_messages
FOR EACH ROW
EXECUTE FUNCTION public.order_messages_rate_limit();

-- ============================================================
-- 4. REGISTRO DE ACTIVIDAD / AUDIT LOGS (#21)
-- ============================================================

CREATE TABLE IF NOT EXISTS public.audit_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_user_id uuid,
  actor_email text NOT NULL DEFAULT '',
  actor_is_admin boolean NOT NULL DEFAULT false,
  table_name text NOT NULL,
  record_id text NOT NULL,
  action text NOT NULL CHECK (action IN ('INSERT', 'UPDATE', 'DELETE')),
  summary text NOT NULL DEFAULT '',
  old_data jsonb,
  new_data jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_audit_logs_created_at ON public.audit_logs (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_audit_logs_table_record ON public.audit_logs (table_name, record_id);

ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS audit_logs_admin_select ON public.audit_logs;
CREATE POLICY audit_logs_admin_select
ON public.audit_logs
FOR SELECT
USING ((SELECT public.is_admin()));

CREATE OR REPLACE FUNCTION public.record_audit_log()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO ''
AS $$
DECLARE
  v_actor_id uuid;
  v_actor_email text;
  v_is_admin boolean;
  v_record_id text;
  v_summary text;
BEGIN
  -- Evitar ruido si solo cambió unread_admin/updated_at sin cambios reales de negocio
  IF TG_TABLE_NAME = 'orders' AND TG_OP = 'UPDATE' THEN
    IF NEW.payment_status IS NOT DISTINCT FROM OLD.payment_status
      AND NEW.order_status IS NOT DISTINCT FROM OLD.order_status
      AND NEW.total_amount IS NOT DISTINCT FROM OLD.total_amount
      AND NEW.voucher_path IS NOT DISTINCT FROM OLD.voucher_path
      AND NEW.agency_guide IS NOT DISTINCT FROM OLD.agency_guide
      AND NEW.delivery_method IS NOT DISTINCT FROM OLD.delivery_method
      AND NEW.observation_reason IS NOT DISTINCT FROM OLD.observation_reason
    THEN
      RETURN NULL;
    END IF;
  END IF;

  v_actor_id := auth.uid();
  v_actor_email := coalesce(auth.jwt() ->> 'email', current_user);
  v_is_admin := public.is_admin();

  IF TG_OP = 'DELETE' THEN
    v_record_id := coalesce(to_jsonb(OLD) ->> 'id', '');
  ELSE
    v_record_id := coalesce(to_jsonb(NEW) ->> 'id', '');
  END IF;

  v_summary := CASE TG_TABLE_NAME
    WHEN 'orders' THEN
      TG_OP || ' pedido #' || coalesce(
        CASE WHEN TG_OP = 'DELETE' THEN OLD.code ELSE NEW.code END,
        v_record_id
      )
    WHEN 'products' THEN
      TG_OP || ' producto ' || coalesce(
        CASE WHEN TG_OP = 'DELETE' THEN OLD.nombre ELSE NEW.nombre END,
        v_record_id
      )
    WHEN 'business_settings' THEN
      TG_OP || ' datos de cobro'
    WHEN 'ledger_entries' THEN
      TG_OP || ' movimiento financiero ' || coalesce(
        CASE WHEN TG_OP = 'DELETE' THEN OLD.concept ELSE NEW.concept END,
        v_record_id
      )
    ELSE TG_OP || ' ' || TG_TABLE_NAME
  END;

  INSERT INTO public.audit_logs (
    actor_user_id,
    actor_email,
    actor_is_admin,
    table_name,
    record_id,
    action,
    summary,
    old_data,
    new_data
  ) VALUES (
    v_actor_id,
    v_actor_email,
    v_is_admin,
    TG_TABLE_NAME,
    v_record_id,
    TG_OP,
    v_summary,
    CASE WHEN TG_OP IN ('UPDATE', 'DELETE') THEN to_jsonb(OLD) ELSE NULL END,
    CASE WHEN TG_OP IN ('INSERT', 'UPDATE') THEN to_jsonb(NEW) ELSE NULL END
  );

  RETURN NULL;
END;
$$;

DROP TRIGGER IF EXISTS trg_audit_orders ON public.orders;
CREATE TRIGGER trg_audit_orders
AFTER INSERT OR UPDATE OR DELETE ON public.orders
FOR EACH ROW EXECUTE FUNCTION public.record_audit_log();

DROP TRIGGER IF EXISTS trg_audit_products ON public.products;
CREATE TRIGGER trg_audit_products
AFTER UPDATE OR DELETE ON public.products
FOR EACH ROW EXECUTE FUNCTION public.record_audit_log();

DROP TRIGGER IF EXISTS trg_audit_business_settings ON public.business_settings;
CREATE TRIGGER trg_audit_business_settings
AFTER UPDATE ON public.business_settings
FOR EACH ROW EXECUTE FUNCTION public.record_audit_log();

DROP TRIGGER IF EXISTS trg_audit_ledger_entries ON public.ledger_entries;
CREATE TRIGGER trg_audit_ledger_entries
AFTER INSERT OR UPDATE OR DELETE ON public.ledger_entries
FOR EACH ROW EXECUTE FUNCTION public.record_audit_log();
