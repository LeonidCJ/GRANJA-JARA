-- ============================================================
-- [A-04], [M-03], [M-06] Creación atómica de pedidos de clientes,
-- validación server-side de disponibilidad AGOTADO e image_url,
-- y preservación de payment_status = 'pending' en carritos mixtos forcePayNow.
-- ============================================================

-- 1. Actualizar orders_protect_client_columns() respetando app.creating_order = '1'
--    y preservando íntegros agency_receipt_path, observation_reason y re-subida observed.
CREATE OR REPLACE FUNCTION public.orders_protect_client_columns()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_recalc text;
  v_creating text;
  v_role text;
  v_is_observed_reupload boolean;
BEGIN
  v_recalc := current_setting('app.recalculating_total', true);
  v_creating := current_setting('app.creating_order', true);
  IF v_recalc = '1' OR v_creating = '1' THEN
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
    NEW.agency_receipt_path := NULL;
    NEW.observation_reason := NULL;
    NEW.unread_admin := true;
    NEW.total_amount := NULL;
    IF NEW.payment_status NOT IN ('quote_requested', 'pending') THEN
      NEW.payment_status := 'pending';
    END IF;
    RETURN NEW;
  END IF;

  IF TG_OP = 'UPDATE' THEN
    v_is_observed_reupload := (
      OLD.payment_status = 'observed'
      AND NEW.payment_status = 'pending'
      AND NEW.voucher_path IS NOT NULL
      AND btrim(NEW.voucher_path) <> ''
      AND NEW.voucher_path IS DISTINCT FROM OLD.voucher_path
    );

    IF NEW.total_amount IS DISTINCT FROM OLD.total_amount
      OR NEW.order_status IS DISTINCT FROM OLD.order_status
      OR NEW.agency_guide IS DISTINCT FROM OLD.agency_guide
      OR NEW.agency_note IS DISTINCT FROM OLD.agency_note
      OR NEW.agency_receipt_path IS DISTINCT FROM OLD.agency_receipt_path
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

    IF v_is_observed_reupload THEN
      IF NEW.observation_reason IS NOT NULL
        AND NEW.observation_reason IS DISTINCT FROM OLD.observation_reason
      THEN
        RAISE EXCEPTION 'order_immutable_field: No tienes permiso para modificar la observación del pedido.'
          USING ERRCODE = '42501';
      END IF;
      NEW.observation_reason := NULL;
    ELSE
      IF NEW.observation_reason IS DISTINCT FROM OLD.observation_reason THEN
        RAISE EXCEPTION 'order_immutable_field: No tienes permiso para modificar la observación del pedido.'
          USING ERRCODE = '42501';
      END IF;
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

REVOKE ALL ON FUNCTION public.orders_protect_client_columns() FROM PUBLIC, anon, authenticated;

-- 2. Actualizar order_items_enforce_server_price(): rechazar AGOTADO/inexistente y forzar image_url server-side
CREATE OR REPLACE FUNCTION public.order_items_enforce_server_price()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_prod record;
  v_role text;
BEGIN
  v_role := coalesce(current_setting('role', true), '');
  IF v_role NOT IN ('anon', 'authenticated') OR public.is_admin() THEN
    RETURN NEW;
  END IF;

  IF NEW.product_id IS NULL OR btrim(NEW.product_id) = '' THEN
    RAISE EXCEPTION 'product_unavailable: El producto seleccionado ya no está disponible o se encuentra agotado.'
      USING ERRCODE = 'P0001';
  END IF;

  SELECT nombre, precio_referencial, unidad_medida, disponibilidad, imagen
  INTO v_prod
  FROM public.products
  WHERE id = NEW.product_id;

  IF NOT FOUND OR v_prod.disponibilidad = 'AGOTADO' THEN
    RAISE EXCEPTION 'product_unavailable: El producto seleccionado ya no está disponible o se encuentra agotado.'
      USING ERRCODE = 'P0001';
  END IF;

  NEW.product_name := v_prod.nombre;
  NEW.unit_price := v_prod.precio_referencial;
  NEW.unit_label := v_prod.unidad_medida;
  NEW.image_url := v_prod.imagen;
  RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION public.order_items_enforce_server_price() FROM PUBLIC, anon, authenticated;

-- 3. Actualizar order_items_recalculate_order_total(): omitir durante app.creating_order='1'
--    y preservar payment_status = 'pending' en pedidos mixtos con pago adelantado.
CREATE OR REPLACE FUNCTION public.order_items_recalculate_order_total()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_order_id uuid;
  v_has_unpriced boolean;
  v_item_count integer;
  v_sum numeric(12, 2);
  v_role text;
BEGIN
  IF current_setting('app.creating_order', true) = '1' THEN
    RETURN NULL;
  END IF;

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
      WHEN v_item_count = 0 THEN 'quote_requested'
      WHEN v_has_unpriced THEN
        CASE
          WHEN voucher_path IS NOT NULL
            OR (payment_status = 'pending' AND payment_method IN ('YAPE', 'TRANSFERENCIA'))
            THEN 'pending'
          ELSE 'quote_requested'
        END
      WHEN payment_status = 'quote_requested' AND payment_method IN ('YAPE', 'TRANSFERENCIA') THEN 'pending'
      ELSE payment_status
    END
  WHERE id = v_order_id;

  PERFORM set_config('app.recalculating_total', '0', true);
  RETURN NULL;
END;
$$;

REVOKE ALL ON FUNCTION public.order_items_recalculate_order_total() FROM PUBLIC, anon, authenticated;

-- 4. RPC transaccional public.create_customer_order(...)
CREATE OR REPLACE FUNCTION public.create_customer_order(
  p_client_name text,
  p_client_phone text,
  p_client_address text,
  p_delivery_method text,
  p_payment_method text,
  p_client_note text DEFAULT '',
  p_operation_number text DEFAULT NULL,
  p_pay_now boolean DEFAULT false,
  p_items jsonb DEFAULT '[]'::jsonb
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_uid uuid;
  v_client_name text;
  v_client_phone text;
  v_client_address text;
  v_delivery_method text;
  v_payment_method text;
  v_client_note text;
  v_operation_number text;
  v_pay_now boolean;
  v_item jsonb;
  v_product_id text;
  v_variant_label text;
  v_qty_text text;
  v_qty integer;
  v_prod record;
  v_has_unpriced boolean := false;
  v_sum numeric(12, 2) := 0;
  v_total_amount numeric(12, 2);
  v_payment_status text;
  v_order public.orders%ROWTYPE;
BEGIN
  v_uid := auth.uid();
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'auth_required: Inicia sesión con tu cuenta para registrar tu pedido.'
      USING ERRCODE = '42501';
  END IF;

  v_client_name := btrim(coalesce(p_client_name, ''));
  v_client_phone := btrim(coalesce(p_client_phone, ''));
  v_client_address := left(btrim(coalesce(p_client_address, '')), 300);
  v_delivery_method := btrim(coalesce(p_delivery_method, ''));
  v_payment_method := btrim(coalesce(p_payment_method, ''));
  v_client_note := left(btrim(coalesce(p_client_note, '')), 2000);
  v_operation_number := nullif(left(btrim(coalesce(p_operation_number, '')), 60), '');
  v_pay_now := coalesce(p_pay_now, false);

  IF char_length(v_client_name) < 2 OR char_length(v_client_name) > 120 THEN
    RAISE EXCEPTION 'invalid_order_input: Ingresa tu nombre completo válido.'
      USING ERRCODE = 'P0001';
  END IF;

  IF char_length(regexp_replace(v_client_phone, '[^0-9]', '', 'g')) < 6
    OR char_length(v_client_phone) > 30
  THEN
    RAISE EXCEPTION 'invalid_order_input: Ingresa un número de teléfono válido.'
      USING ERRCODE = 'P0001';
  END IF;

  IF v_delivery_method NOT IN ('ESTABLECIMIENTO', 'ETSA', 'FRAMEL') THEN
    RAISE EXCEPTION 'invalid_order_input: Modalidad de entrega no válida.'
      USING ERRCODE = 'P0001';
  END IF;

  IF v_delivery_method IN ('ETSA', 'FRAMEL') AND char_length(v_client_address) < 4 THEN
    RAISE EXCEPTION 'invalid_order_input: Indica la ciudad y agencia de recojo para el envío.'
      USING ERRCODE = 'P0001';
  END IF;

  IF v_payment_method NOT IN ('YAPE', 'TRANSFERENCIA', 'POR_DEFINIR') THEN
    RAISE EXCEPTION 'invalid_order_input: Método de pago no válido.'
      USING ERRCODE = 'P0001';
  END IF;

  IF p_items IS NULL
    OR jsonb_typeof(p_items) <> 'array'
    OR jsonb_array_length(p_items) < 1
    OR jsonb_array_length(p_items) > 50
  THEN
    RAISE EXCEPTION 'invalid_order_items: Tu carrito debe tener entre 1 y 50 productos válidos.'
      USING ERRCODE = 'P0001';
  END IF;

  -- Primera pasada: validar cada producto, disponibilidad y calcular total en servidor
  FOR v_item IN SELECT value FROM jsonb_array_elements(p_items)
  LOOP
    IF jsonb_typeof(v_item) <> 'object' THEN
      RAISE EXCEPTION 'invalid_order_items: Formato de producto no válido.'
        USING ERRCODE = 'P0001';
    END IF;

    v_product_id := btrim(coalesce(v_item ->> 'product_id', ''));
    v_qty_text := btrim(coalesce(v_item ->> 'quantity', ''));

    IF v_product_id = '' OR v_qty_text !~ '^[0-9]{1,4}$' THEN
      RAISE EXCEPTION 'invalid_order_items: Revisa los productos y cantidades del carrito.'
        USING ERRCODE = 'P0001';
    END IF;

    v_qty := v_qty_text::integer;
    IF v_qty < 1 OR v_qty > 300 THEN
      RAISE EXCEPTION 'invalid_order_items: La cantidad por producto debe estar entre 1 y 300.'
        USING ERRCODE = 'P0001';
    END IF;

    SELECT id, nombre, precio_referencial, unidad_medida, disponibilidad, imagen
    INTO v_prod
    FROM public.products
    WHERE id = v_product_id;

    IF NOT FOUND THEN
      RAISE EXCEPTION 'product_unavailable: Uno de los productos de tu carrito ya no existe en el catálogo.'
        USING ERRCODE = 'P0001';
    END IF;

    IF v_prod.disponibilidad = 'AGOTADO' THEN
      RAISE EXCEPTION 'product_unavailable: "%" se encuentra agotado en este momento. Quítalo del carrito para continuar.', v_prod.nombre
        USING ERRCODE = 'P0001';
    END IF;

    IF v_prod.precio_referencial IS NULL THEN
      v_has_unpriced := true;
    ELSE
      v_sum := v_sum + (v_prod.precio_referencial * v_qty);
    END IF;
  END LOOP;

  v_total_amount := CASE WHEN v_has_unpriced THEN NULL ELSE v_sum END;

  IF v_payment_method = 'POR_DEFINIR' THEN
    v_payment_status := 'quote_requested';
  ELSIF NOT v_has_unpriced THEN
    v_payment_status := 'pending';
  ELSIF v_pay_now THEN
    v_payment_status := 'pending';
  ELSE
    v_payment_status := 'quote_requested';
    v_payment_method := 'POR_DEFINIR';
  END IF;

  PERFORM set_config('app.creating_order', '1', true);

  INSERT INTO public.orders (
    customer_user_id,
    client_name,
    client_phone,
    client_address,
    delivery_method,
    payment_method,
    payment_status,
    order_status,
    total_amount,
    operation_number,
    client_note,
    unread_admin
  )
  VALUES (
    v_uid,
    v_client_name,
    v_client_phone,
    v_client_address,
    v_delivery_method,
    v_payment_method,
    v_payment_status,
    'new',
    v_total_amount,
    CASE WHEN v_payment_status = 'pending' THEN v_operation_number ELSE NULL END,
    v_client_note,
    true
  )
  RETURNING * INTO v_order;

  -- Segunda pasada: insertar order_items con metadatos 100% server-side
  FOR v_item IN SELECT value FROM jsonb_array_elements(p_items)
  LOOP
    v_product_id := btrim(coalesce(v_item ->> 'product_id', ''));
    v_variant_label := left(btrim(coalesce(v_item ->> 'variant_label', '')), 120);
    v_qty := (btrim(coalesce(v_item ->> 'quantity', '0')))::integer;

    SELECT nombre, precio_referencial, unidad_medida, imagen
    INTO v_prod
    FROM public.products
    WHERE id = v_product_id;

    INSERT INTO public.order_items (
      order_id,
      product_id,
      product_name,
      variant_label,
      quantity,
      unit_label,
      unit_price,
      image_url
    )
    VALUES (
      v_order.id,
      v_product_id,
      v_prod.nombre,
      v_variant_label,
      v_qty,
      v_prod.unidad_medida,
      v_prod.precio_referencial,
      v_prod.imagen
    );
  END LOOP;

  IF v_client_note <> '' THEN
    INSERT INTO public.order_messages (
      order_id,
      sender,
      body,
      read_by_admin
    )
    VALUES (
      v_order.id,
      'client',
      v_client_note,
      false
    );
  END IF;

  INSERT INTO public.customer_notifications (
    user_id,
    order_id,
    order_code,
    kind,
    title,
    body,
    is_read
  )
  VALUES (
    v_uid,
    v_order.id,
    v_order.code,
    'order_created',
    'Pedido #' || v_order.code || ' registrado',
    CASE
      WHEN v_payment_status = 'pending'
        THEN 'Tu pedido fue recibido. Validaremos tu pago apenas recibamos la captura.'
      ELSE 'Tu solicitud fue recibida por Granja Jara. Revisa aquí los avisos y mensajes.'
    END,
    false
  );

  PERFORM set_config('app.creating_order', '0', true);

  RETURN jsonb_build_object(
    'order_id', v_order.id,
    'code', v_order.code,
    'tracking_token', v_order.tracking_token,
    'payment_status', v_order.payment_status,
    'total_amount', v_order.total_amount
  );
END;
$$;

REVOKE ALL ON FUNCTION public.create_customer_order(text, text, text, text, text, text, text, boolean, jsonb) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.create_customer_order(text, text, text, text, text, text, text, boolean, jsonb) TO authenticated, service_role;
