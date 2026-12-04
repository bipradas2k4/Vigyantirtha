-- Enforce VT05 as the single universal online promotional coupon (5% OFF)
-- Remove any proposed VT06-VT10 coupons cleanly while preserving existing student & payment records

DELETE FROM public.coupons
WHERE code IN ('VT06', 'VT07', 'VT08', 'VT09', 'VT10')
  AND NOT EXISTS (
    SELECT 1 FROM public.coupon_redemptions cr WHERE cr.coupon_id = public.coupons.id
  );

UPDATE public.coupons
SET is_active = false
WHERE code <> 'VT05';

INSERT INTO public.coupons (code, discount_percent, is_active, applies_to_mode)
VALUES ('VT05', 5, true, 'online')
ON CONFLICT (code) DO UPDATE
SET discount_percent = 5,
    is_active = true,
    applies_to_mode = 'online';

-- Harden apply_coupon_atomic to enforce VT05 online-only universal eligibility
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

  IF v_reg.learning_mode <> 'online' THEN
    ok := false; error_message := 'Promotional coupon VT05 applies to online classes only, not offline home tuition.'; RETURN NEXT; RETURN;
  END IF;

  IF v_reg.course_fee_paise IS NULL OR v_reg.course_fee_paise <= 0 THEN
    ok := false; error_message := 'Fee has not been finalized yet for this registration.'; RETURN NEXT; RETURN;
  END IF;

  IF v_reg.coupon_code IS NOT NULL OR EXISTS (
    SELECT 1 FROM public.coupon_redemptions cr WHERE cr.registration_id = p_registration_id
  ) THEN
    ok := false; error_message := 'A coupon has already been applied to this registration.'; RETURN NEXT; RETURN;
  END IF;

  IF v_normalized <> 'VT05' THEN
    ok := false; error_message := 'Invalid coupon code. Only VT05 is active for online classes.'; RETURN NEXT; RETURN;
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

  IF v_coupon.applies_to_mode <> 'online' THEN
    ok := false; error_message := 'This coupon is only valid for online classes.'; RETURN NEXT; RETURN;
  END IF;

  IF v_coupon.max_redemptions IS NOT NULL THEN
    SELECT count(*) INTO v_used_count FROM public.coupon_redemptions WHERE coupon_id = v_coupon.id;
    IF v_used_count >= v_coupon.max_redemptions THEN
      ok := false; error_message := 'Coupon redemption limit reached.'; RETURN NEXT; RETURN;
    END IF;
  END IF;

  -- Integer paise arithmetic: 49900 * 5 / 100 = 2495 paise (Rs 24.95), final = 47405 (Rs 474.05)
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
