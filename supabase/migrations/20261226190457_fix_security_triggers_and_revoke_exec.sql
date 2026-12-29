-- 1. Corregir detección de rol en funciones SECURITY DEFINER (usar current_setting('role', true), no current_user)
CREATE OR REPLACE FUNCTION public.orders_protect_client_columns()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO ''
AS $$
DECLARE
  v_recalc text;
  v_role text;
BEGIN
  v_recalc := current_setting('app.recalculating_total', true);
  IF v_recalc = '1' THEN
    RETURN NEW;
  END IF;

  v_role := coalesce(current_setting('role', true), '');
  IF v_role NOT IN ('anon', 'authenticated') OR public.is_admin() THEN
    RETURN NEW;
  END IF;

  IF TG_OP = 'INSERT' THEN
    NEW.order_status := 'new';
    NEW.agency_guide := '';
    NEW.agency_note := '';
    NEW.observation_reason := NULL;
    NEW.unread_admin := true;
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

CREATE OR REPLACE FUNCTION public.order_items_enforce_server_price()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO ''
AS $$
DECLARE
  v_prod record;
  v_role text;
BEGIN
  v_role := coalesce(current_setting('role', true), '');
  IF v_role NOT IN ('anon', 'authenticated') OR public.is_admin() THEN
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
  v_role text;
BEGIN
  v_role := coalesce(current_setting('role', true), '');
  IF v_role NOT IN ('anon', 'authenticated') OR public.is_admin() THEN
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
  v_role text;
BEGIN
  v_role := coalesce(current_setting('role', true), '');
  IF v_role NOT IN ('anon', 'authenticated') OR public.is_admin() THEN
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

CREATE OR REPLACE FUNCTION public.order_messages_rate_limit()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO ''
AS $$
DECLARE
  v_msg_count integer;
  v_role text;
BEGIN
  v_role := coalesce(current_setting('role', true), '');
  IF v_role NOT IN ('anon', 'authenticated') OR public.is_admin() THEN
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

-- 2. Corregir record_audit_log() usando JSONB genérico (sin referencias estáticas a campos de otras tablas)
CREATE OR REPLACE FUNCTION public.record_audit_log()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO ''
AS $$
DECLARE
  v_old jsonb;
  v_new jsonb;
  v_row jsonb;
  v_actor_id uuid;
  v_actor_email text;
  v_is_admin boolean;
  v_record_id text;
  v_summary text;
BEGIN
  v_old := CASE WHEN TG_OP IN ('UPDATE', 'DELETE') THEN to_jsonb(OLD) ELSE NULL END;
  v_new := CASE WHEN TG_OP IN ('INSERT', 'UPDATE') THEN to_jsonb(NEW) ELSE NULL END;
  v_row := COALESCE(v_new, v_old);

  -- Evitar ruido si en orders solo cambió unread_admin/updated_at
  IF TG_TABLE_NAME = 'orders' AND TG_OP = 'UPDATE' THEN
    IF (v_new ->> 'payment_status') IS NOT DISTINCT FROM (v_old ->> 'payment_status')
      AND (v_new ->> 'order_status') IS NOT DISTINCT FROM (v_old ->> 'order_status')
      AND (v_new ->> 'total_amount') IS NOT DISTINCT FROM (v_old ->> 'total_amount')
      AND (v_new ->> 'voucher_path') IS NOT DISTINCT FROM (v_old ->> 'voucher_path')
      AND (v_new ->> 'agency_guide') IS NOT DISTINCT FROM (v_old ->> 'agency_guide')
      AND (v_new ->> 'delivery_method') IS NOT DISTINCT FROM (v_old ->> 'delivery_method')
      AND (v_new ->> 'observation_reason') IS NOT DISTINCT FROM (v_old ->> 'observation_reason')
    THEN
      RETURN NULL;
    END IF;
  END IF;

  v_actor_id := auth.uid();
  v_actor_email := coalesce(auth.jwt() ->> 'email', current_setting('role', true), 'system');
  v_is_admin := public.is_admin();
  v_record_id := coalesce(v_row ->> 'id', '');

  v_summary := CASE TG_TABLE_NAME
    WHEN 'orders' THEN TG_OP || ' pedido #' || coalesce(v_row ->> 'code', v_record_id)
    WHEN 'products' THEN TG_OP || ' producto ' || coalesce(v_row ->> 'nombre', v_record_id)
    WHEN 'business_settings' THEN TG_OP || ' datos de cobro'
    WHEN 'ledger_entries' THEN TG_OP || ' movimiento ' || coalesce(v_row ->> 'concept', v_record_id)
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
    v_old,
    v_new
  );

  RETURN NULL;
END;
$$;

-- 3. Revocar EXECUTE público sobre funciones trigger SECURITY DEFINER (elimina alertas 0028 y 0029 de Supabase)
REVOKE ALL ON FUNCTION public.orders_protect_client_columns() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.order_items_enforce_server_price() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.order_items_recalculate_order_total() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.orders_rate_limit() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.order_messages_rate_limit() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.record_audit_log() FROM PUBLIC, anon, authenticated;
