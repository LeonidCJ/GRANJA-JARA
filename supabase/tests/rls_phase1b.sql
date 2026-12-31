-- ============================================================
-- Granja Jara — Suite Determinista de Regresión RLS (Fase 1B)
-- Envuelta en BEGIN ... ROLLBACK para 0 mutaciones permanentes.
-- Restaura public.orders_code_seq si public.orders estaba vacía.
--
-- Ejecución local/staging:
--   psql "$STAGING_DATABASE_URL" -v ON_ERROR_STOP=1 -f supabase/tests/rls_phase1b.sql
-- ============================================================

BEGIN;

DO $$
DECLARE
  v_had_empty_orders boolean;
  v_seq_last_value bigint;
  v_seq_is_called boolean;

  v_customer_uid uuid := '11111111-1111-4111-8111-111111111101'::uuid;
  v_customer_email text := 'rls-customer-phase1b@example.test';
  v_admin_uid uuid := '11111111-1111-4111-8111-111111111102'::uuid;
  v_admin_email text := 'rls-admin-phase1b@example.test';
  v_factor_id uuid := '11111111-1111-4111-8111-111111111103'::uuid;
  v_tracking_token uuid := '11111111-1111-4111-8111-111111111104'::uuid;

  v_order_id uuid;
  v_admin_msg_id uuid;
  v_device_id uuid;
  v_mixed_order_id uuid;

  v_obs_reason text;
  v_pay_status text;
  v_read_by_client boolean;
  v_is_admin boolean;
  v_res1 jsonb;
  v_res2 jsonb;
  v_mixed_res jsonb;
  v_ledger_count integer;
  v_failed_as_expected boolean;
  v_sqlstate text;
BEGIN
  -- 0. Guardar estado inicial de orders y orders_code_seq para restaurar si orders está vacía
  SELECT (count(*) = 0) INTO v_had_empty_orders FROM public.orders;
  SELECT last_value, is_called INTO v_seq_last_value, v_seq_is_called
  FROM public.orders_code_seq;

  -- Sembrar usuarios sintéticos, admin y factor TOTP verificado (solo dentro de la transacción)
  INSERT INTO auth.users (id, email, aud, role)
  VALUES
    (v_customer_uid, v_customer_email, 'authenticated', 'authenticated'),
    (v_admin_uid, v_admin_email, 'authenticated', 'authenticated')
  ON CONFLICT (id) DO NOTHING;

  INSERT INTO public.admin_users (email, nombre)
  VALUES (v_admin_email, 'Admin RLS Test Phase 1B')
  ON CONFLICT (email) DO NOTHING;

  INSERT INTO auth.mfa_factors (id, user_id, friendly_name, factor_type, status, created_at, updated_at)
  VALUES (v_factor_id, v_admin_uid, 'Test TOTP', 'totp', 'verified', now(), now())
  ON CONFLICT (id) DO NOTHING;

  -- ============================================================
  -- CASO 1: Re-subida de comprobante en payment_status = 'observed'
  -- ============================================================
  INSERT INTO public.orders (
    code,
    tracking_token,
    customer_user_id,
    client_name,
    client_phone,
    client_address,
    delivery_method,
    payment_method,
    payment_status,
    order_status,
    total_amount,
    voucher_path,
    observation_reason,
    unread_admin
  )
  VALUES (
    'GJ-RLS-TEST-01',
    v_tracking_token,
    v_customer_uid,
    'Cliente Prueba RLS',
    '999888777',
    'Jumbilla, Amazonas',
    'ESTABLECIMIENTO',
    'YAPE',
    'observed',
    'new',
    30.00,
    v_tracking_token::text || '/voucher-old.jpg',
    'Captura borrosa',
    false
  )
  RETURNING id INTO v_order_id;

  -- Cambiar contexto a cliente autenticado (aal1)
  PERFORM set_config(
    'request.jwt.claims',
    jsonb_build_object(
      'sub', v_customer_uid::text,
      'email', v_customer_email,
      'role', 'authenticated',
      'aal', 'aal1'
    )::text,
    true
  );
  SET LOCAL ROLE authenticated;

  -- 1a. Intentar pasar a pending/limpiar observation_reason SIN subir nueva voucher_path -> 42501
  v_failed_as_expected := false;
  BEGIN
    UPDATE public.orders
    SET payment_status = 'pending', observation_reason = NULL
    WHERE id = v_order_id;
  EXCEPTION WHEN OTHERS THEN
    GET STACKED DIAGNOSTICS v_sqlstate = RETURNED_SQLSTATE;
    IF v_sqlstate = '42501' THEN
      v_failed_as_expected := true;
    ELSE
      RAISE EXCEPTION 'Caso 1a esperaba SQLSTATE 42501 y recibió % (%)', v_sqlstate, SQLERRM;
    END IF;
  END;
  IF NOT v_failed_as_expected THEN
    RAISE EXCEPTION 'Caso 1a FALLÓ: se permitió limpiar observation_reason sin nueva voucher_path.';
  END IF;

  -- 1b. Intentar alterar columna inmutable total_amount -> 42501
  v_failed_as_expected := false;
  BEGIN
    UPDATE public.orders
    SET total_amount = 1.00
    WHERE id = v_order_id;
  EXCEPTION WHEN OTHERS THEN
    GET STACKED DIAGNOSTICS v_sqlstate = RETURNED_SQLSTATE;
    IF v_sqlstate = '42501' THEN
      v_failed_as_expected := true;
    ELSE
      RAISE EXCEPTION 'Caso 1b esperaba SQLSTATE 42501 y recibió % (%)', v_sqlstate, SQLERRM;
    END IF;
  END;
  IF NOT v_failed_as_expected THEN
    RAISE EXCEPTION 'Caso 1b FALLÓ: se permitió al cliente alterar total_amount.';
  END IF;

  -- 1c. Intentar auto-aprobar pago -> 42501
  v_failed_as_expected := false;
  BEGIN
    UPDATE public.orders
    SET payment_status = 'approved'
    WHERE id = v_order_id;
  EXCEPTION WHEN OTHERS THEN
    GET STACKED DIAGNOSTICS v_sqlstate = RETURNED_SQLSTATE;
    IF v_sqlstate = '42501' THEN
      v_failed_as_expected := true;
    ELSE
      RAISE EXCEPTION 'Caso 1c esperaba SQLSTATE 42501 y recibió % (%)', v_sqlstate, SQLERRM;
    END IF;
  END;
  IF NOT v_failed_as_expected THEN
    RAISE EXCEPTION 'Caso 1c FALLÓ: se permitió al cliente auto-aprobar payment_status.';
  END IF;

  -- 1d. Re-subida legítima con nueva voucher_path -> debe limpiar observation_reason = NULL
  UPDATE public.orders
  SET
    voucher_path = v_tracking_token::text || '/voucher-new.jpg',
    payment_status = 'pending'
  WHERE id = v_order_id;

  SELECT payment_status, observation_reason
  INTO v_pay_status, v_obs_reason
  FROM public.orders
  WHERE id = v_order_id;

  IF v_pay_status <> 'pending' OR v_obs_reason IS NOT NULL THEN
    RAISE EXCEPTION 'Caso 1d FALLÓ: payment_status=%, observation_reason=%', v_pay_status, v_obs_reason;
  END IF;

  -- ============================================================
  -- CASO 2: Protección UPDATE en public.support_messages
  -- ============================================================
  RESET ROLE;

  INSERT INTO public.support_messages (
    customer_user_id,
    customer_name,
    customer_email,
    sender,
    body,
    read_by_admin,
    read_by_client
  )
  VALUES (
    v_customer_uid,
    'Cliente Prueba RLS',
    v_customer_email,
    'admin',
    'Hola, tu consulta fue recibida.',
    true,
    false
  )
  RETURNING id INTO v_admin_msg_id;

  SET LOCAL ROLE authenticated;

  -- 2a. Alterar body -> 42501
  v_failed_as_expected := false;
  BEGIN
    UPDATE public.support_messages
    SET body = 'Mensaje alterado', read_by_client = true
    WHERE id = v_admin_msg_id;
  EXCEPTION WHEN OTHERS THEN
    GET STACKED DIAGNOSTICS v_sqlstate = RETURNED_SQLSTATE;
    IF v_sqlstate = '42501' THEN
      v_failed_as_expected := true;
    ELSE
      RAISE EXCEPTION 'Caso 2a esperaba SQLSTATE 42501 y recibió % (%)', v_sqlstate, SQLERRM;
    END IF;
  END;
  IF NOT v_failed_as_expected THEN
    RAISE EXCEPTION 'Caso 2a FALLÓ: cliente pudo alterar body en support_messages.';
  END IF;

  -- 2b. Alterar sender o read_by_admin -> 42501
  v_failed_as_expected := false;
  BEGIN
    UPDATE public.support_messages
    SET read_by_admin = false, read_by_client = true
    WHERE id = v_admin_msg_id;
  EXCEPTION WHEN OTHERS THEN
    GET STACKED DIAGNOSTICS v_sqlstate = RETURNED_SQLSTATE;
    IF v_sqlstate = '42501' THEN
      v_failed_as_expected := true;
    ELSE
      RAISE EXCEPTION 'Caso 2b esperaba SQLSTATE 42501 y recibió % (%)', v_sqlstate, SQLERRM;
    END IF;
  END;
  IF NOT v_failed_as_expected THEN
    RAISE EXCEPTION 'Caso 2b FALLÓ: cliente pudo alterar read_by_admin en support_messages.';
  END IF;

  -- 2c. Dejar read_by_client = false -> 42501
  v_failed_as_expected := false;
  BEGIN
    UPDATE public.support_messages
    SET read_by_client = false
    WHERE id = v_admin_msg_id;
  EXCEPTION WHEN OTHERS THEN
    GET STACKED DIAGNOSTICS v_sqlstate = RETURNED_SQLSTATE;
    IF v_sqlstate = '42501' THEN
      v_failed_as_expected := true;
    ELSE
      RAISE EXCEPTION 'Caso 2c esperaba SQLSTATE 42501 y recibió % (%)', v_sqlstate, SQLERRM;
    END IF;
  END;
  IF NOT v_failed_as_expected THEN
    RAISE EXCEPTION 'Caso 2c FALLÓ: cliente pudo fijar read_by_client = false.';
  END IF;

  -- 2d. Marcar read_by_client = true en mensaje de admin -> permitido
  UPDATE public.support_messages
  SET read_by_client = true
  WHERE id = v_admin_msg_id;

  SELECT read_by_client INTO v_read_by_client
  FROM public.support_messages
  WHERE id = v_admin_msg_id;

  IF v_read_by_client IS DISTINCT FROM true THEN
    RAISE EXCEPTION 'Caso 2d FALLÓ: read_by_client no se actualizó a true.';
  END IF;

  -- ============================================================
  -- CASO 3: aal2 en public.is_admin() y public.trusted_mfa_devices
  -- ============================================================
  -- 3a. Admin con TOTP verificado en aal1 -> is_admin() = false y admin_approve_order_payment falla 42501
  PERFORM set_config(
    'request.jwt.claims',
    jsonb_build_object(
      'sub', v_admin_uid::text,
      'email', v_admin_email,
      'role', 'authenticated',
      'aal', 'aal1'
    )::text,
    true
  );

  SELECT public.is_admin() INTO v_is_admin;
  IF v_is_admin IS DISTINCT FROM false THEN
    RAISE EXCEPTION 'Caso 3a FALLÓ: is_admin() devolvió % para admin con TOTP en aal1.', v_is_admin;
  END IF;

  v_failed_as_expected := false;
  BEGIN
    PERFORM public.admin_approve_order_payment(v_order_id);
  EXCEPTION WHEN OTHERS THEN
    GET STACKED DIAGNOSTICS v_sqlstate = RETURNED_SQLSTATE;
    IF v_sqlstate = '42501' THEN
      v_failed_as_expected := true;
    ELSE
      RAISE EXCEPTION 'Caso 3a RPC esperaba SQLSTATE 42501 y recibió % (%)', v_sqlstate, SQLERRM;
    END IF;
  END;
  IF NOT v_failed_as_expected THEN
    RAISE EXCEPTION 'Caso 3a FALLÓ: admin en aal1 pudo ejecutar admin_approve_order_payment.';
  END IF;

  -- 3b. Admin con TOTP verificado en aal2 -> is_admin() = true
  PERFORM set_config(
    'request.jwt.claims',
    jsonb_build_object(
      'sub', v_admin_uid::text,
      'email', v_admin_email,
      'role', 'authenticated',
      'aal', 'aal2'
    )::text,
    true
  );

  SELECT public.is_admin() INTO v_is_admin;
  IF v_is_admin IS DISTINCT FROM true THEN
    RAISE EXCEPTION 'Caso 3b FALLÓ: is_admin() devolvió % para admin en aal2.', v_is_admin;
  END IF;

  -- 3c. Cliente en aal1 en trusted_mfa_devices -> INSERT bloqueado con 42501
  PERFORM set_config(
    'request.jwt.claims',
    jsonb_build_object(
      'sub', v_customer_uid::text,
      'email', v_customer_email,
      'role', 'authenticated',
      'aal', 'aal1'
    )::text,
    true
  );

  v_failed_as_expected := false;
  BEGIN
    INSERT INTO public.trusted_mfa_devices (user_id, token_hash, device_label, expires_at)
    VALUES (
      v_customer_uid,
      repeat('a', 64),
      'Test Browser',
      now() + interval '15 days'
    );
  EXCEPTION WHEN OTHERS THEN
    GET STACKED DIAGNOSTICS v_sqlstate = RETURNED_SQLSTATE;
    IF v_sqlstate = '42501' THEN
      v_failed_as_expected := true;
    ELSE
      RAISE EXCEPTION 'Caso 3c esperaba SQLSTATE 42501 y recibió % (%)', v_sqlstate, SQLERRM;
    END IF;
  END;
  IF NOT v_failed_as_expected THEN
    RAISE EXCEPTION 'Caso 3c FALLÓ: cliente en aal1 pudo insertar en trusted_mfa_devices.';
  END IF;

  -- 3d. Cliente en aal2 -> INSERT permitido
  PERFORM set_config(
    'request.jwt.claims',
    jsonb_build_object(
      'sub', v_customer_uid::text,
      'email', v_customer_email,
      'role', 'authenticated',
      'aal', 'aal2'
    )::text,
    true
  );

  INSERT INTO public.trusted_mfa_devices (user_id, token_hash, device_label, expires_at)
  VALUES (
    v_customer_uid,
    repeat('b', 64),
    'Test Browser AAL2',
    now() + interval '15 days'
  )
  RETURNING id INTO v_device_id;

  -- 3e. Volver a aal1: UPDATE de token_hash o expires_at -> 42501; UPDATE last_used_at -> permitido
  PERFORM set_config(
    'request.jwt.claims',
    jsonb_build_object(
      'sub', v_customer_uid::text,
      'email', v_customer_email,
      'role', 'authenticated',
      'aal', 'aal1'
    )::text,
    true
  );

  v_failed_as_expected := false;
  BEGIN
    UPDATE public.trusted_mfa_devices
    SET token_hash = repeat('c', 64)
    WHERE id = v_device_id;
  EXCEPTION WHEN OTHERS THEN
    GET STACKED DIAGNOSTICS v_sqlstate = RETURNED_SQLSTATE;
    IF v_sqlstate = '42501' THEN
      v_failed_as_expected := true;
    ELSE
      RAISE EXCEPTION 'Caso 3e (token_hash) esperaba 42501 y recibió % (%)', v_sqlstate, SQLERRM;
    END IF;
  END;
  IF NOT v_failed_as_expected THEN
    RAISE EXCEPTION 'Caso 3e FALLÓ: cliente en aal1 pudo modificar token_hash.';
  END IF;

  v_failed_as_expected := false;
  BEGIN
    UPDATE public.trusted_mfa_devices
    SET expires_at = now() + interval '25 days'
    WHERE id = v_device_id;
  EXCEPTION WHEN OTHERS THEN
    GET STACKED DIAGNOSTICS v_sqlstate = RETURNED_SQLSTATE;
    IF v_sqlstate = '42501' THEN
      v_failed_as_expected := true;
    ELSE
      RAISE EXCEPTION 'Caso 3e (expires_at) esperaba 42501 y recibió % (%)', v_sqlstate, SQLERRM;
    END IF;
  END;
  IF NOT v_failed_as_expected THEN
    RAISE EXCEPTION 'Caso 3e FALLÓ: cliente en aal1 pudo extender expires_at.';
  END IF;

  UPDATE public.trusted_mfa_devices
  SET last_used_at = now()
  WHERE id = v_device_id;

  -- ============================================================
  -- CASO 4: Idempotencia ledger_entries, forcePayNow sin monto y bloqueo order_items
  -- ============================================================
  -- 4a. Doble llamada a admin_approve_order_payment en aal2 -> 1 solo asiento contable
  PERFORM set_config(
    'request.jwt.claims',
    jsonb_build_object(
      'sub', v_admin_uid::text,
      'email', v_admin_email,
      'role', 'authenticated',
      'aal', 'aal2'
    )::text,
    true
  );

  v_res1 := public.admin_approve_order_payment(v_order_id);
  v_res2 := public.admin_approve_order_payment(v_order_id);

  IF (v_res1 ->> 'already_approved')::boolean IS DISTINCT FROM false
    OR (v_res1 ->> 'ledger_created')::boolean IS DISTINCT FROM true
  THEN
    RAISE EXCEPTION 'Caso 4a (1ra llamada) FALLÓ: %', v_res1;
  END IF;

  IF (v_res2 ->> 'already_approved')::boolean IS DISTINCT FROM true
    OR (v_res2 ->> 'ledger_created')::boolean IS DISTINCT FROM false
  THEN
    RAISE EXCEPTION 'Caso 4a (2da llamada) FALLÓ: %', v_res2;
  END IF;

  SELECT count(*) INTO v_ledger_count
  FROM public.ledger_entries
  WHERE order_id = v_order_id AND entry_type = 'venta';

  IF v_ledger_count <> 1 THEN
    RAISE EXCEPTION 'Caso 4a FALLÓ: se esperaban 1 asiento en ledger_entries y hubo %.', v_ledger_count;
  END IF;

  -- 4b. Pedido mixto forcePayNow con producto sin precio (total_amount IS NULL) -> P0001 y 0 asientos
  PERFORM set_config(
    'request.jwt.claims',
    jsonb_build_object(
      'sub', v_customer_uid::text,
      'email', v_customer_email,
      'role', 'authenticated',
      'aal', 'aal1'
    )::text,
    true
  );

  v_mixed_res := public.create_customer_order(
    'Cliente Prueba Mixto',
    '999777666',
    'Jumbilla, Amazonas',
    'ESTABLECIMIENTO',
    'YAPE',
    'Pedido mixto de prueba',
    'OP-12345',
    true,
    jsonb_build_array(
      jsonb_build_object('product_id', 'pollos-brahma', 'variant_label', 'Buff', 'quantity', 1)
    )
  );
  v_mixed_order_id := (v_mixed_res ->> 'order_id')::uuid;

  IF (v_mixed_res ->> 'payment_status') <> 'pending'
    OR (v_mixed_res -> 'total_amount') <> 'null'::jsonb
  THEN
    RAISE EXCEPTION 'Caso 4b setup FALLÓ: %', v_mixed_res;
  END IF;

  PERFORM set_config(
    'request.jwt.claims',
    jsonb_build_object(
      'sub', v_admin_uid::text,
      'email', v_admin_email,
      'role', 'authenticated',
      'aal', 'aal2'
    )::text,
    true
  );

  v_failed_as_expected := false;
  BEGIN
    PERFORM public.admin_approve_order_payment(v_mixed_order_id);
  EXCEPTION WHEN OTHERS THEN
    GET STACKED DIAGNOSTICS v_sqlstate = RETURNED_SQLSTATE;
    IF v_sqlstate = 'P0001' THEN
      v_failed_as_expected := true;
    ELSE
      RAISE EXCEPTION 'Caso 4b esperaba SQLSTATE P0001 y recibió % (%)', v_sqlstate, SQLERRM;
    END IF;
  END;
  IF NOT v_failed_as_expected THEN
    RAISE EXCEPTION 'Caso 4b FALLÓ: se permitió aprobar pedido con total_amount IS NULL.';
  END IF;

  SELECT count(*) INTO v_ledger_count
  FROM public.ledger_entries
  WHERE order_id = v_mixed_order_id;

  IF v_ledger_count <> 0 THEN
    RAISE EXCEPTION 'Caso 4b FALLÓ: se crearon % asientos para pedido sin monto.', v_ledger_count;
  END IF;

  -- 4c. INSERT directo de cliente en order_items sobre pedido ya aprobado -> 42501
  PERFORM set_config(
    'request.jwt.claims',
    jsonb_build_object(
      'sub', v_customer_uid::text,
      'email', v_customer_email,
      'role', 'authenticated',
      'aal', 'aal1'
    )::text,
    true
  );

  v_failed_as_expected := false;
  BEGIN
    INSERT INTO public.order_items (
      order_id,
      product_id,
      product_name,
      variant_label,
      quantity,
      unit_label,
      unit_price
    )
    VALUES (
      v_order_id,
      'huevos-fertiles',
      'Huevos fértiles',
      '',
      2,
      'unidad',
      15.00
    );
  EXCEPTION WHEN OTHERS THEN
    GET STACKED DIAGNOSTICS v_sqlstate = RETURNED_SQLSTATE;
    IF v_sqlstate = '42501' THEN
      v_failed_as_expected := true;
    ELSE
      RAISE EXCEPTION 'Caso 4c esperaba SQLSTATE 42501 y recibió % (%)', v_sqlstate, SQLERRM;
    END IF;
  END;
  IF NOT v_failed_as_expected THEN
    RAISE EXCEPTION 'Caso 4c FALLÓ: cliente pudo insertar en order_items de pedido aprobado.';
  END IF;

  -- Restaurar orders_code_seq si la tabla orders estaba inicialmente vacía
  RESET ROLE;
  IF v_had_empty_orders THEN
    PERFORM setval('public.orders_code_seq', v_seq_last_value, v_seq_is_called);
  END IF;

  RAISE NOTICE 'RLS_PHASE1B_SUITE_PASS: 4/4 bloques P0 verificados correctamente.';
END $$;

ROLLBACK;
