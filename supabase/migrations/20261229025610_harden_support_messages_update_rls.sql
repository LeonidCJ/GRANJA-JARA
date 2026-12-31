-- ============================================================
-- [C-04] Endurecer UPDATE en public.support_messages
-- Clientes no-admin solo pueden marcar read_by_client = true en
-- mensajes sender = 'admin' de su propio hilo, sin alterar ninguna
-- otra columna.
-- ============================================================

CREATE OR REPLACE FUNCTION public.support_messages_protect_update()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_role text;
BEGIN
  v_role := coalesce(current_setting('role', true), '');
  IF v_role NOT IN ('anon', 'authenticated') OR public.is_admin() THEN
    RETURN NEW;
  END IF;

  IF OLD.customer_user_id IS DISTINCT FROM auth.uid()
    OR OLD.sender IS DISTINCT FROM 'admin'
    OR NEW.read_by_client IS DISTINCT FROM true
    OR NEW.id IS DISTINCT FROM OLD.id
    OR NEW.customer_user_id IS DISTINCT FROM OLD.customer_user_id
    OR NEW.customer_name IS DISTINCT FROM OLD.customer_name
    OR NEW.customer_email IS DISTINCT FROM OLD.customer_email
    OR NEW.sender IS DISTINCT FROM OLD.sender
    OR NEW.body IS DISTINCT FROM OLD.body
    OR NEW.read_by_admin IS DISTINCT FROM OLD.read_by_admin
    OR NEW.created_at IS DISTINCT FROM OLD.created_at
  THEN
    RAISE EXCEPTION 'support_message_immutable_field: Solo puedes marcar como leídos los mensajes enviados por Granja Jara.'
      USING ERRCODE = '42501';
  END IF;

  RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION public.support_messages_protect_update() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS trg_support_messages_protect_update ON public.support_messages;
CREATE TRIGGER trg_support_messages_protect_update
  BEFORE UPDATE ON public.support_messages
  FOR EACH ROW
  EXECUTE FUNCTION public.support_messages_protect_update();

DROP POLICY IF EXISTS support_messages_client_mark_read ON public.support_messages;
CREATE POLICY support_messages_client_mark_read
  ON public.support_messages
  FOR UPDATE
  TO authenticated
  USING (
    (customer_user_id = (SELECT auth.uid()) AND sender = 'admin')
    OR (SELECT public.is_admin())
  )
  WITH CHECK (
    (customer_user_id = (SELECT auth.uid()) AND sender = 'admin' AND read_by_client = true)
    OR (SELECT public.is_admin())
  );
