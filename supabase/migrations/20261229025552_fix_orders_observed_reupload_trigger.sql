-- ============================================================
-- [C-03] Reparar re-subida de comprobante en pedidos observed
-- Limpia observation_reason automáticamente solo cuando el cliente
-- transiciona observed -> pending adjuntando una nueva voucher_path.
-- ============================================================

CREATE OR REPLACE FUNCTION public.orders_protect_client_columns()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_recalc text;
  v_role text;
  v_is_observed_reupload boolean;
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
