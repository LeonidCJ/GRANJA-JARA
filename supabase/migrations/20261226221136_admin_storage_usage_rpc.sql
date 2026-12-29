CREATE OR REPLACE FUNCTION public.admin_get_storage_usage()
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, storage
AS $$
DECLARE
  v_voucher_count bigint := 0;
  v_voucher_bytes bigint := 0;
  v_db_bytes bigint := 0;
BEGIN
  IF NOT public.is_admin() THEN
    RAISE EXCEPTION 'permission denied: admin only';
  END IF;

  SELECT
    count(*),
    coalesce(sum(coalesce((metadata->>'size')::bigint, 0)), 0)
  INTO v_voucher_count, v_voucher_bytes
  FROM storage.objects
  WHERE bucket_id = 'vouchers';

  SELECT pg_database_size(current_database()) INTO v_db_bytes;

  RETURN jsonb_build_object(
    'voucher_files', v_voucher_count,
    'voucher_bytes', v_voucher_bytes,
    'voucher_limit_bytes', 1073741824,
    'db_bytes', v_db_bytes,
    'db_limit_bytes', 524288000
  );
END;
$$;

REVOKE ALL ON FUNCTION public.admin_get_storage_usage() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_get_storage_usage() TO authenticated;
