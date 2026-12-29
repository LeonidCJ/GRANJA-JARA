-- ============================================================
-- [C-02] Opción B: Endurecimiento 2FA aal2 nativo en servidor
-- - trusted_mfa_devices: INSERT exige aal2; UPDATE en aal1 solo permite last_used_at en filas vigentes
-- - public.is_admin(): exige aal2 cuando el admin tiene factor TOTP verificado en auth.mfa_factors
-- ============================================================

DROP POLICY IF EXISTS trusted_mfa_devices_insert_own ON public.trusted_mfa_devices;
CREATE POLICY trusted_mfa_devices_insert_own
  ON public.trusted_mfa_devices
  FOR INSERT
  TO authenticated
  WITH CHECK (
    user_id = (SELECT auth.uid())
    AND (SELECT auth.jwt() ->> 'aal') = 'aal2'
  );

CREATE OR REPLACE FUNCTION public.trusted_mfa_devices_protect_columns()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_role text;
  v_aal text;
BEGIN
  v_role := coalesce(current_setting('role', true), '');
  IF v_role NOT IN ('anon', 'authenticated') THEN
    RETURN NEW;
  END IF;

  v_aal := coalesce(auth.jwt() ->> 'aal', '');

  IF v_aal <> 'aal2' THEN
    IF OLD.expires_at <= now() THEN
      RAISE EXCEPTION 'mfa_aal2_required: Tu dispositivo confiable expiró. Verifica tu código 2FA nuevamente.'
        USING ERRCODE = '42501';
    END IF;

    IF NEW.id IS DISTINCT FROM OLD.id
      OR NEW.user_id IS DISTINCT FROM OLD.user_id
      OR NEW.token_hash IS DISTINCT FROM OLD.token_hash
      OR NEW.device_label IS DISTINCT FROM OLD.device_label
      OR NEW.created_at IS DISTINCT FROM OLD.created_at
      OR NEW.expires_at IS DISTINCT FROM OLD.expires_at
    THEN
      RAISE EXCEPTION 'mfa_aal2_required: Se requiere verificación 2FA activa para modificar este dispositivo.'
        USING ERRCODE = '42501';
    END IF;
  ELSE
    IF NEW.id IS DISTINCT FROM OLD.id
      OR NEW.user_id IS DISTINCT FROM OLD.user_id
      OR NEW.created_at IS DISTINCT FROM OLD.created_at
    THEN
      RAISE EXCEPTION 'mfa_aal2_required: No se pueden alterar los identificadores del dispositivo.'
        USING ERRCODE = '42501';
    END IF;
  END IF;

  RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION public.trusted_mfa_devices_protect_columns() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS trg_trusted_mfa_devices_protect_columns ON public.trusted_mfa_devices;
CREATE TRIGGER trg_trusted_mfa_devices_protect_columns
  BEFORE UPDATE ON public.trusted_mfa_devices
  FOR EACH ROW
  EXECUTE FUNCTION public.trusted_mfa_devices_protect_columns();

CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_uid uuid;
  v_email text;
  v_has_verified_totp boolean;
BEGIN
  v_uid := auth.uid();
  v_email := lower(coalesce(auth.jwt() ->> 'email', ''));

  IF v_uid IS NULL OR v_email = '' THEN
    RETURN false;
  END IF;

  IF NOT EXISTS (
    SELECT 1
    FROM public.admin_users
    WHERE lower(email) = v_email
  ) THEN
    RETURN false;
  END IF;

  SELECT EXISTS (
    SELECT 1
    FROM auth.mfa_factors
    WHERE user_id = v_uid
      AND factor_type = 'totp'
      AND status = 'verified'
  ) INTO v_has_verified_totp;

  IF NOT v_has_verified_totp THEN
    RETURN true;
  END IF;

  RETURN coalesce(auth.jwt() ->> 'aal', '') = 'aal2';
END;
$$;

REVOKE ALL ON FUNCTION public.is_admin() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.is_admin() TO authenticated, service_role;
