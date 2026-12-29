CREATE TABLE IF NOT EXISTS public.site_feedback (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  kind text NOT NULL CHECK (kind IN ('problema', 'sugerencia', 'duda')),
  message text NOT NULL CHECK (char_length(trim(message)) BETWEEN 5 AND 1500),
  page_path text NOT NULL DEFAULT '/' CHECK (char_length(page_path) <= 200),
  user_agent text NOT NULL DEFAULT '' CHECK (char_length(user_agent) <= 300),
  contact_info text NOT NULL DEFAULT '' CHECK (char_length(contact_info) <= 120),
  user_id uuid NULL REFERENCES auth.users(id) ON DELETE SET NULL,
  status text NOT NULL DEFAULT 'nuevo' CHECK (status IN ('nuevo', 'resuelto')),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS site_feedback_status_created_idx
  ON public.site_feedback (status, created_at DESC);

ALTER TABLE public.site_feedback ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON public.site_feedback FROM anon, authenticated;
GRANT INSERT ON public.site_feedback TO anon, authenticated;
GRANT SELECT, UPDATE, DELETE ON public.site_feedback TO authenticated;

CREATE OR REPLACE FUNCTION public.enforce_site_feedback_rate_limit()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  recent_count integer;
BEGIN
  SELECT count(*) INTO recent_count
  FROM public.site_feedback
  WHERE created_at > now() - interval '15 minutes';

  IF recent_count >= 15 THEN
    RAISE EXCEPTION 'rate_limit_feedback: demasiados reportes en pocos minutos';
  END IF;

  NEW.status := 'nuevo';
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_site_feedback_rate_limit ON public.site_feedback;
CREATE TRIGGER trg_site_feedback_rate_limit
  BEFORE INSERT ON public.site_feedback
  FOR EACH ROW
  EXECUTE FUNCTION public.enforce_site_feedback_rate_limit();

DROP POLICY IF EXISTS site_feedback_insert_public ON public.site_feedback;
CREATE POLICY site_feedback_insert_public
  ON public.site_feedback
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (
    status = 'nuevo'
    AND (user_id IS NULL OR user_id = (SELECT auth.uid()))
  );

DROP POLICY IF EXISTS site_feedback_admin_select ON public.site_feedback;
CREATE POLICY site_feedback_admin_select
  ON public.site_feedback
  FOR SELECT
  TO authenticated
  USING (public.is_admin());

DROP POLICY IF EXISTS site_feedback_admin_update ON public.site_feedback;
CREATE POLICY site_feedback_admin_update
  ON public.site_feedback
  FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS site_feedback_admin_delete ON public.site_feedback;
CREATE POLICY site_feedback_admin_delete
  ON public.site_feedback
  FOR DELETE
  TO authenticated
  USING (public.is_admin());
