-- Vigyan Tirtha Science Academy - RLS Policies, Least-Privilege Grants & Atomic RPC Functions

-- Enable Row Level Security on all tables
ALTER TABLE public.students ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.registrations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.coupons ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.coupon_redemptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.razorpay_webhook_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.auth_rate_limits ENABLE ROW LEVEL SECURITY;

-- Force RLS even for table owners where applicable (service_role bypasses RLS in Supabase)
ALTER TABLE public.students FORCE ROW LEVEL SECURITY;
ALTER TABLE public.registrations FORCE ROW LEVEL SECURITY;
ALTER TABLE public.payments FORCE ROW LEVEL SECURITY;
ALTER TABLE public.coupons FORCE ROW LEVEL SECURITY;
ALTER TABLE public.coupon_redemptions FORCE ROW LEVEL SECURITY;
ALTER TABLE public.admin_profiles FORCE ROW LEVEL SECURITY;
ALTER TABLE public.admin_audit_logs FORCE ROW LEVEL SECURITY;
ALTER TABLE public.razorpay_webhook_events FORCE ROW LEVEL SECURITY;
ALTER TABLE public.auth_rate_limits FORCE ROW LEVEL SECURITY;

-- Revoke all public/anon privileges; grant only authenticated SELECT where guarded by is_admin()
REVOKE ALL ON public.students FROM PUBLIC, anon, authenticated;
REVOKE ALL ON public.registrations FROM PUBLIC, anon, authenticated;
REVOKE ALL ON public.payments FROM PUBLIC, anon, authenticated;
REVOKE ALL ON public.coupons FROM PUBLIC, anon, authenticated;
REVOKE ALL ON public.coupon_redemptions FROM PUBLIC, anon, authenticated;
REVOKE ALL ON public.admin_profiles FROM PUBLIC, anon, authenticated;
REVOKE ALL ON public.admin_audit_logs FROM PUBLIC, anon, authenticated;
REVOKE ALL ON public.razorpay_webhook_events FROM PUBLIC, anon, authenticated;
REVOKE ALL ON public.auth_rate_limits FROM PUBLIC, anon, authenticated;

GRANT SELECT ON public.students TO authenticated;
GRANT SELECT ON public.registrations TO authenticated;
GRANT SELECT ON public.payments TO authenticated;
GRANT SELECT ON public.coupons TO authenticated;
GRANT SELECT ON public.coupon_redemptions TO authenticated;
GRANT SELECT ON public.admin_profiles TO authenticated;
GRANT SELECT ON public.admin_audit_logs TO authenticated;

-- Trusted server-side admin verification helper: checks Supabase Auth app_metadata.role = 'admin'
-- AND active record in public.admin_profiles
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT COALESCE(
    (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'
    AND EXISTS (
      SELECT 1
      FROM public.admin_profiles ap
      WHERE ap.id = auth.uid()
        AND ap.is_active = true
        AND ap.role = 'admin'
    ),
    false
  );
$$;

REVOKE ALL ON FUNCTION public.is_admin() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.is_admin() TO authenticated, service_role;

-- Restrictive RLS policies: ONLY verified admins may SELECT; all mutations via trusted backend service_role
CREATE POLICY admin_read_students ON public.students
  FOR SELECT TO authenticated
  USING (public.is_admin());

CREATE POLICY admin_read_registrations ON public.registrations
  FOR SELECT TO authenticated
  USING (public.is_admin());

CREATE POLICY admin_read_payments ON public.payments
  FOR SELECT TO authenticated
  USING (public.is_admin());

CREATE POLICY admin_read_coupons ON public.coupons
  FOR SELECT TO authenticated
  USING (public.is_admin());

CREATE POLICY admin_read_coupon_redemptions ON public.coupon_redemptions
  FOR SELECT TO authenticated
  USING (public.is_admin());

CREATE POLICY admin_read_own_profile ON public.admin_profiles
  FOR SELECT TO authenticated
  USING (public.is_admin() AND id = auth.uid());

CREATE POLICY admin_read_audit_logs ON public.admin_audit_logs
  FOR SELECT TO authenticated
  USING (public.is_admin());

-- Storage RLS for private bucket 'student-exports'
DROP POLICY IF EXISTS admin_manage_student_exports ON storage.objects;
CREATE POLICY admin_manage_student_exports ON storage.objects
  FOR ALL TO authenticated
  USING (bucket_id = 'student-exports' AND public.is_admin())
  WITH CHECK (bucket_id = 'student-exports' AND public.is_admin());

-- Atomic login rate limiter: max 5 failed attempts per 60s window per IP & account
CREATE OR REPLACE FUNCTION public.check_login_rate_limit(
  p_ip text,
  p_identifier text
)
RETURNS TABLE(allowed boolean, retry_after_seconds integer)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_now timestamptz := now();
  v_ip_key text := 'ip:' || COALESCE(NULLIF(btrim(p_ip), ''), 'unknown');
  v_acct_key text := 'acct:' || lower(COALESCE(NULLIF(btrim(p_identifier), ''), 'unknown'));
  v_max_retry integer := 0;
  v_rec RECORD;
BEGIN
  FOR v_rec IN
    SELECT bucket_key, attempt_count, window_started_at, blocked_until
    FROM public.auth_rate_limits
    WHERE bucket_key IN (v_ip_key, v_acct_key)
  LOOP
    IF v_rec.blocked_until IS NOT NULL AND v_rec.blocked_until > v_now THEN
      v_max_retry := GREATEST(v_max_retry, CEIL(EXTRACT(EPOCH FROM (v_rec.blocked_until - v_now)))::integer);
    ELSIF v_rec.window_started_at > (v_now - interval '60 seconds') AND v_rec.attempt_count >= 5 THEN
      v_max_retry := GREATEST(v_max_retry, CEIL(EXTRACT(EPOCH FROM ((v_rec.window_started_at + interval '60 seconds') - v_now)))::integer);
    END IF;
  END LOOP;

  IF v_max_retry > 0 THEN
    allowed := false;
    retry_after_seconds := v_max_retry;
  ELSE
    allowed := true;
    retry_after_seconds := 0;
  END IF;
  RETURN NEXT;
END;
$$;

CREATE OR REPLACE FUNCTION public.record_failed_login(
  p_ip text,
  p_identifier text
)
RETURNS TABLE(blocked boolean, retry_after_seconds integer, attempts integer)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_now timestamptz := now();
  v_keys text[] := ARRAY[
    'ip:' || COALESCE(NULLIF(btrim(p_ip), ''), 'unknown'),
    'acct:' || lower(COALESCE(NULLIF(btrim(p_identifier), ''), 'unknown'))
  ];
  v_key text;
  v_row public.auth_rate_limits%ROWTYPE;
  v_new_count integer;
  v_new_strikes integer;
  v_cooldown_seconds integer;
  v_max_retry integer := 0;
  v_max_attempts integer := 0;
BEGIN
  FOREACH v_key IN ARRAY v_keys LOOP
    INSERT INTO public.auth_rate_limits (bucket_key, attempt_count, window_started_at, blocked_until, strike_count, updated_at)
    VALUES (v_key, 0, v_now, NULL, 0, v_now)
    ON CONFLICT (bucket_key) DO NOTHING;

    SELECT * INTO v_row
    FROM public.auth_rate_limits
    WHERE bucket_key = v_key
    FOR UPDATE;

    IF v_row.blocked_until IS NOT NULL AND v_row.blocked_until > v_now THEN
      v_max_retry := GREATEST(v_max_retry, CEIL(EXTRACT(EPOCH FROM (v_row.blocked_until - v_now)))::integer);
      v_max_attempts := GREATEST(v_max_attempts, v_row.attempt_count);
      CONTINUE;
    END IF;

    IF v_row.window_started_at <= (v_now - interval '60 seconds') THEN
      v_new_count := 1;
      UPDATE public.auth_rate_limits
      SET attempt_count = 1,
          window_started_at = v_now,
          blocked_until = NULL,
          updated_at = v_now
      WHERE bucket_key = v_key;
    ELSE
      v_new_count := v_row.attempt_count + 1;
      IF v_new_count >= 5 THEN
        v_new_strikes := LEAST(v_row.strike_count + 1, 5);
        -- Progressive cooldown: 60s on first lockout, 180s on second, 600s on repeated abuse
        v_cooldown_seconds := CASE
          WHEN v_new_strikes = 1 THEN 60
          WHEN v_new_strikes = 2 THEN 180
          ELSE 600
        END;
        UPDATE public.auth_rate_limits
        SET attempt_count = v_new_count,
            strike_count = v_new_strikes,
            blocked_until = v_now + make_interval(secs => v_cooldown_seconds),
            updated_at = v_now
        WHERE bucket_key = v_key;
        v_max_retry := GREATEST(v_max_retry, v_cooldown_seconds);
      ELSE
        UPDATE public.auth_rate_limits
        SET attempt_count = v_new_count,
            updated_at = v_now
        WHERE bucket_key = v_key;
      END IF;
    END IF;

    v_max_attempts := GREATEST(v_max_attempts, v_new_count);
  END LOOP;

  blocked := (v_max_retry > 0);
  retry_after_seconds := v_max_retry;
  attempts := v_max_attempts;
  RETURN NEXT;
END;
$$;

CREATE OR REPLACE FUNCTION public.reset_login_rate_limit(
  p_ip text,
  p_identifier text
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  DELETE FROM public.auth_rate_limits
  WHERE bucket_key IN (
    'ip:' || COALESCE(NULLIF(btrim(p_ip), ''), 'unknown'),
    'acct:' || lower(COALESCE(NULLIF(btrim(p_identifier), ''), 'unknown'))
  );
END;
$$;

REVOKE ALL ON FUNCTION public.check_login_rate_limit(text, text) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.record_failed_login(text, text) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.reset_login_rate_limit(text, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.check_login_rate_limit(text, text) TO service_role;
GRANT EXECUTE ON FUNCTION public.record_failed_login(text, text) TO service_role;
GRANT EXECUTE ON FUNCTION public.reset_login_rate_limit(text, text) TO service_role;

-- Atomic coupon redemption RPC (prevents race conditions & repeated coupon application)
CREATE OR REPLACE FUNCTION public.apply_coupon_atomic(
  p_registration_id uuid,
  p_coupon_code text
)
RETURNS TABLE(
  ok boolean,
  error_message text,
  coupon_code text,
  course_fee_paise integer,
  discount_paise integer,
  final_amount_paise integer
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_reg public.registrations%ROWTYPE;
  v_coupon public.coupons%ROWTYPE;
  v_normalized text := upper(btrim(COALESCE(p_coupon_code, '')));
  v_discount integer;
  v_final integer;
  v_used_count integer;
BEGIN
  SELECT * INTO v_reg
  FROM public.registrations
  WHERE id = p_registration_id
  FOR UPDATE;

  IF NOT FOUND THEN
    ok := false; error_message := 'Registration not found.'; RETURN NEXT; RETURN;
  END IF;

  IF v_reg.payment_status = 'paid' THEN
    ok := false; error_message := 'Payment has already been completed for this registration.'; RETURN NEXT; RETURN;
  END IF;

  IF v_reg.course_fee_paise IS NULL OR v_reg.course_fee_paise <= 0 THEN
    ok := false; error_message := 'Fee has not been finalized yet for this registration.'; RETURN NEXT; RETURN;
  END IF;

  IF v_reg.coupon_code IS NOT NULL OR EXISTS (
    SELECT 1 FROM public.coupon_redemptions cr WHERE cr.registration_id = p_registration_id
  ) THEN
    ok := false; error_message := 'A coupon has already been applied to this registration.'; RETURN NEXT; RETURN;
  END IF;

  SELECT * INTO v_coupon
  FROM public.coupons
  WHERE code = v_normalized;

  IF NOT FOUND OR NOT v_coupon.is_active THEN
    ok := false; error_message := 'Invalid or inactive coupon code.'; RETURN NEXT; RETURN;
  END IF;

  IF v_coupon.valid_from IS NOT NULL AND now() < v_coupon.valid_from THEN
    ok := false; error_message := 'This coupon is not active yet.'; RETURN NEXT; RETURN;
  END IF;

  IF v_coupon.valid_until IS NOT NULL AND now() > v_coupon.valid_until THEN
    ok := false; error_message := 'This coupon has expired.'; RETURN NEXT; RETURN;
  END IF;

  IF v_coupon.applies_to_mode <> 'all' AND v_coupon.applies_to_mode <> v_reg.learning_mode THEN
    ok := false; error_message := 'This coupon is only valid for online classes.'; RETURN NEXT; RETURN;
  END IF;

  IF v_coupon.max_redemptions IS NOT NULL THEN
    SELECT count(*) INTO v_used_count FROM public.coupon_redemptions WHERE coupon_id = v_coupon.id;
    IF v_used_count >= v_coupon.max_redemptions THEN
      ok := false; error_message := 'Coupon redemption limit reached.'; RETURN NEXT; RETURN;
    END IF;
  END IF;

  -- Integer paise arithmetic (e.g., 49900 * 5 / 100 = 2495 paise = Rs 24.95)
  v_discount := (v_reg.course_fee_paise * v_coupon.discount_percent) / 100;
  v_final := v_reg.course_fee_paise - v_discount;

  INSERT INTO public.coupon_redemptions (
    coupon_id, registration_id, coupon_code, original_fee_paise, discount_paise, final_amount_paise
  ) VALUES (
    v_coupon.id, p_registration_id, v_coupon.code, v_reg.course_fee_paise, v_discount, v_final
  );

  UPDATE public.registrations
  SET coupon_code = v_coupon.code,
      discount_paise = v_discount,
      final_amount_paise = v_final
  WHERE id = p_registration_id;

  ok := true;
  error_message := NULL;
  coupon_code := v_coupon.code;
  course_fee_paise := v_reg.course_fee_paise;
  discount_paise := v_discount;
  final_amount_paise := v_final;
  RETURN NEXT;
END;
$$;

REVOKE ALL ON FUNCTION public.apply_coupon_atomic(uuid, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.apply_coupon_atomic(uuid, text) TO service_role;

-- Serverless-safe atomic export lock table (prevents concurrent Excel overwrites)
CREATE TABLE IF NOT EXISTS public.export_sync_locks (
  lock_name text PRIMARY KEY,
  lock_owner uuid,
  locked_until timestamptz,
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.export_sync_locks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.export_sync_locks FORCE ROW LEVEL SECURITY;
REVOKE ALL ON public.export_sync_locks FROM PUBLIC, anon, authenticated;

INSERT INTO public.export_sync_locks (lock_name, lock_owner, locked_until)
VALUES ('student_excel_export', NULL, NULL)
ON CONFLICT (lock_name) DO NOTHING;

CREATE OR REPLACE FUNCTION public.acquire_excel_export_lock(
  p_owner uuid,
  p_ttl_seconds integer DEFAULT 45
)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_updated integer;
BEGIN
  UPDATE public.export_sync_locks
  SET lock_owner = p_owner,
      locked_until = now() + make_interval(secs => p_ttl_seconds),
      updated_at = now()
  WHERE lock_name = 'student_excel_export'
    AND (locked_until IS NULL OR locked_until < now() OR lock_owner = p_owner);

  GET DIAGNOSTICS v_updated = ROW_COUNT;
  RETURN v_updated = 1;
END;
$$;

CREATE OR REPLACE FUNCTION public.release_excel_export_lock(p_owner uuid)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_updated integer;
BEGIN
  UPDATE public.export_sync_locks
  SET lock_owner = NULL,
      locked_until = NULL,
      updated_at = now()
  WHERE lock_name = 'student_excel_export'
    AND lock_owner = p_owner;

  GET DIAGNOSTICS v_updated = ROW_COUNT;
  RETURN v_updated = 1;
END;
$$;

REVOKE ALL ON FUNCTION public.acquire_excel_export_lock(uuid, integer) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.release_excel_export_lock(uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.acquire_excel_export_lock(uuid, integer) TO service_role;
GRANT EXECUTE ON FUNCTION public.release_excel_export_lock(uuid) TO service_role;
