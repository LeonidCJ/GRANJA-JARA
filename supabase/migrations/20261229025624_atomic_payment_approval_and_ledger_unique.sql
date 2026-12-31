-- ============================================================
-- [C-07] Aprobación atómica e idempotente de pagos + índice único
-- en ledger_entries (una sola venta automática por pedido).
-- ============================================================

CREATE UNIQUE INDEX IF NOT EXISTS ledger_entries_order_venta_uidx
  ON public.ledger_entries (order_id)
  WHERE order_id IS NOT NULL AND entry_type = 'venta';

CREATE OR REPLACE FUNCTION public.admin_approve_order_payment(p_order_id uuid)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_order public.orders%ROWTYPE;
  v_already_approved boolean := false;
  v_next_order_status text;
  v_entry_date date;
  v_ledger_entry_id uuid;
  v_ledger_created boolean := false;
  v_notified_customer boolean := false;
BEGIN
  IF NOT public.is_admin() THEN
    RAISE EXCEPTION 'admin_only: Solo un administrador verificado puede aprobar pagos.'
      USING ERRCODE = '42501';
  END IF;

  IF p_order_id IS NULL THEN
    RAISE EXCEPTION 'order_not_found: El pedido indicado no existe.'
      USING ERRCODE = 'P0001';
  END IF;

  SELECT *
  INTO v_order
  FROM public.orders
  WHERE id = p_order_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'order_not_found: El pedido indicado no existe.'
      USING ERRCODE = 'P0001';
  END IF;

  IF v_order.order_status = 'cancelled' THEN
    RAISE EXCEPTION 'order_cancelled: No se puede aprobar el pago de un pedido cancelado.'
      USING ERRCODE = 'P0001';
  END IF;

  IF v_order.total_amount IS NULL OR v_order.total_amount <= 0 THEN
    RAISE EXCEPTION 'invalid_order_amount: Define un monto total válido mayor a S/ 0.00 antes de aprobar el pago.'
      USING ERRCODE = 'P0001';
  END IF;

  v_already_approved := (v_order.payment_status = 'approved');
  v_next_order_status := CASE
    WHEN v_order.order_status = 'new' THEN 'to_dispatch'
    ELSE v_order.order_status
  END;

  IF NOT v_already_approved
    OR v_order.order_status = 'new'
    OR v_order.observation_reason IS NOT NULL
    OR v_order.unread_admin
  THEN
    UPDATE public.orders
    SET
      payment_status = 'approved',
      order_status = v_next_order_status,
      observation_reason = NULL,
      unread_admin = false
    WHERE id = v_order.id;
  END IF;

  v_entry_date := (now() AT TIME ZONE 'America/Lima')::date;

  INSERT INTO public.ledger_entries (
    entry_type,
    concept,
    payment_method,
    amount,
    order_id,
    notes,
    entry_date
  )
  VALUES (
    'venta',
    'Pedido #' || v_order.code || ' · ' || v_order.client_name,
    coalesce(nullif(btrim(v_order.payment_method), ''), 'YAPE'),
    v_order.total_amount,
    v_order.id,
    CASE
      WHEN v_order.operation_number IS NOT NULL AND btrim(v_order.operation_number) <> ''
        THEN 'Op. ' || btrim(v_order.operation_number)
      ELSE ''
    END,
    v_entry_date
  )
  ON CONFLICT (order_id) WHERE order_id IS NOT NULL AND entry_type = 'venta'
  DO NOTHING
  RETURNING id INTO v_ledger_entry_id;

  IF v_ledger_entry_id IS NOT NULL THEN
    v_ledger_created := true;
  ELSE
    v_ledger_created := false;
    SELECT id
    INTO v_ledger_entry_id
    FROM public.ledger_entries
    WHERE order_id = v_order.id
      AND entry_type = 'venta'
    LIMIT 1;
  END IF;

  IF NOT v_already_approved THEN
    INSERT INTO public.order_messages (
      order_id,
      sender,
      body,
      read_by_admin
    )
    VALUES (
      v_order.id,
      'admin',
      '¡Pago verificado y aprobado! Ya estamos preparando tu pedido para la entrega.',
      true
    );

    IF v_order.customer_user_id IS NOT NULL THEN
      INSERT INTO public.customer_notifications (
        user_id,
        order_id,
        order_code,
        kind,
        title,
        body
      )
      VALUES (
        v_order.customer_user_id,
        v_order.id,
        v_order.code,
        'payment_approved',
        'Pago aprobado · Pedido #' || v_order.code,
        'Tu comprobante fue validado por Granja Jara. Estamos preparando tu entrega.'
      );
      v_notified_customer := true;
    END IF;
  END IF;

  RETURN jsonb_build_object(
    'order_id', v_order.id,
    'order_code', v_order.code,
    'payment_status', 'approved',
    'order_status', v_next_order_status,
    'already_approved', v_already_approved,
    'ledger_entry_id', v_ledger_entry_id,
    'ledger_created', v_ledger_created,
    'notified_customer', v_notified_customer
  );
END;
$$;

REVOKE ALL ON FUNCTION public.admin_approve_order_payment(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_approve_order_payment(uuid) TO authenticated, service_role;
