CREATE TABLE IF NOT EXISTS public.trusted_mfa_devices (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  token_hash text NOT NULL CHECK (char_length(token_hash) = 64),
  device_label text NOT NULL DEFAULT 'Dispositivo web',
  created_at timestamptz NOT NULL DEFAULT now(),
  expires_at timestamptz NOT NULL,
  last_used_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT trusted_mfa_devices_unique_hash UNIQUE (user_id, token_hash),
  CONSTRAINT trusted_mfa_devices_max_ttl CHECK (expires_at <= created_at + interval '31 days')
);

CREATE INDEX IF NOT EXISTS trusted_mfa_devices_user_expires_idx
  ON public.trusted_mfa_devices (user_id, expires_at DESC);

ALTER TABLE public.trusted_mfa_devices ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON public.trusted_mfa_devices FROM anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.trusted_mfa_devices TO authenticated;

DROP POLICY IF EXISTS trusted_mfa_devices_select_own ON public.trusted_mfa_devices;
CREATE POLICY trusted_mfa_devices_select_own
  ON public.trusted_mfa_devices
  FOR SELECT
  TO authenticated
  USING (user_id = (SELECT auth.uid()));

DROP POLICY IF EXISTS trusted_mfa_devices_insert_own ON public.trusted_mfa_devices;
CREATE POLICY trusted_mfa_devices_insert_own
  ON public.trusted_mfa_devices
  FOR INSERT
  TO authenticated
  WITH CHECK (user_id = (SELECT auth.uid()));

DROP POLICY IF EXISTS trusted_mfa_devices_update_own ON public.trusted_mfa_devices;
CREATE POLICY trusted_mfa_devices_update_own
  ON public.trusted_mfa_devices
  FOR UPDATE
  TO authenticated
  USING (user_id = (SELECT auth.uid()))
  WITH CHECK (user_id = (SELECT auth.uid()));

DROP POLICY IF EXISTS trusted_mfa_devices_delete_own ON public.trusted_mfa_devices;
CREATE POLICY trusted_mfa_devices_delete_own
  ON public.trusted_mfa_devices
  FOR DELETE
  TO authenticated
  USING (user_id = (SELECT auth.uid()));
