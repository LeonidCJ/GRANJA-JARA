CREATE TABLE IF NOT EXISTS public.support_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  customer_name text NOT NULL DEFAULT '',
  customer_email text NOT NULL DEFAULT '',
  sender text NOT NULL CHECK (sender IN ('client', 'admin')),
  body text NOT NULL CHECK (char_length(btrim(body)) >= 1 AND char_length(body) <= 1500),
  read_by_admin boolean NOT NULL DEFAULT false,
  read_by_client boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS support_messages_user_created_idx
  ON public.support_messages (customer_user_id, created_at ASC);

CREATE INDEX IF NOT EXISTS support_messages_unread_admin_idx
  ON public.support_messages (read_by_admin, created_at DESC)
  WHERE sender = 'client' AND read_by_admin = false;

ALTER TABLE public.support_messages ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE public.support_messages FROM PUBLIC, anon, authenticated;
GRANT SELECT, INSERT, UPDATE ON TABLE public.support_messages TO authenticated;
GRANT ALL ON TABLE public.support_messages TO service_role;

CREATE OR REPLACE FUNCTION public.enforce_support_messages_rate_limit()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  recent_count integer;
BEGIN
  IF NEW.sender = 'client' THEN
    SELECT count(*) INTO recent_count
    FROM public.support_messages
    WHERE customer_user_id = NEW.customer_user_id
      AND sender = 'client'
      AND created_at > now() - interval '15 minutes';

    IF recent_count >= 25 THEN
      RAISE EXCEPTION 'rate_limit_messages: Has enviado muchos mensajes seguidos.';
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION public.enforce_support_messages_rate_limit() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS trg_support_messages_rate_limit ON public.support_messages;
CREATE TRIGGER trg_support_messages_rate_limit
  BEFORE INSERT ON public.support_messages
  FOR EACH ROW
  EXECUTE FUNCTION public.enforce_support_messages_rate_limit();

DROP POLICY IF EXISTS support_messages_client_select ON public.support_messages;
CREATE POLICY support_messages_client_select
  ON public.support_messages
  FOR SELECT
  TO authenticated
  USING (customer_user_id = (SELECT auth.uid()) OR (SELECT public.is_admin()));

DROP POLICY IF EXISTS support_messages_client_insert ON public.support_messages;
CREATE POLICY support_messages_client_insert
  ON public.support_messages
  FOR INSERT
  TO authenticated
  WITH CHECK (
    (
      customer_user_id = (SELECT auth.uid())
      AND sender = 'client'
      AND read_by_admin = false
      AND read_by_client = true
    )
    OR (SELECT public.is_admin())
  );

DROP POLICY IF EXISTS support_messages_client_mark_read ON public.support_messages;
CREATE POLICY support_messages_client_mark_read
  ON public.support_messages
  FOR UPDATE
  TO authenticated
  USING (customer_user_id = (SELECT auth.uid()) OR (SELECT public.is_admin()))
  WITH CHECK (customer_user_id = (SELECT auth.uid()) OR (SELECT public.is_admin()));
