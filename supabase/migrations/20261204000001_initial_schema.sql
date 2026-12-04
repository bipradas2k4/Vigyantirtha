-- Vigyan Tirtha Science Academy - Initial Database Schema
-- Primary Tables: students, registrations, payments, coupons, coupon_redemptions,
-- admin_profiles, admin_audit_logs, razorpay_webhook_events, auth_rate_limits

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- 1. Students table
CREATE TABLE IF NOT EXISTS public.students (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  student_name text NOT NULL CHECK (char_length(btrim(student_name)) >= 2),
  date_of_birth date,
  gender text NOT NULL CHECK (gender IN ('Male', 'Female', 'Other', 'Prefer not to say')),
  student_phone text NOT NULL CHECK (student_phone ~ '^[6-9][0-9]{9}$'),
  parent_name text NOT NULL CHECK (char_length(btrim(parent_name)) >= 2),
  parent_phone text NOT NULL CHECK (parent_phone ~ '^[6-9][0-9]{9}$'),
  email text CHECK (email IS NULL OR email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  school_name text NOT NULL CHECK (char_length(btrim(school_name)) >= 2),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- 2. Registrations table
CREATE TABLE IF NOT EXISTS public.registrations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  registration_code text NOT NULL UNIQUE,
  student_id uuid NOT NULL REFERENCES public.students(id) ON DELETE RESTRICT,
  board text NOT NULL CHECK (board IN ('CBSE', 'ICSE')),
  standard text NOT NULL CHECK (standard IN ('Class 5', 'Class 6', 'Class 7', 'Class 8', 'Class 9', 'Class 10')),
  selected_subjects text[] NOT NULL CHECK (cardinality(selected_subjects) >= 1),
  learning_mode text NOT NULL CHECK (learning_mode IN ('online', 'offline')),
  service_region text NOT NULL,
  city text,
  locality text,
  address text,
  pin_code text CHECK (pin_code IS NULL OR pin_code ~ '^[1-9][0-9]{5}$'),
  preferred_timing text NOT NULL,
  preferred_days text[] NOT NULL CHECK (cardinality(preferred_days) >= 1),
  previous_performance text,
  additional_message text,
  parent_consent boolean NOT NULL CHECK (parent_consent = true),
  terms_accepted boolean NOT NULL CHECK (terms_accepted = true),
  course_fee_paise integer CHECK (course_fee_paise IS NULL OR course_fee_paise > 0),
  coupon_code text,
  discount_paise integer NOT NULL DEFAULT 0 CHECK (discount_paise >= 0),
  final_amount_paise integer CHECK (final_amount_paise IS NULL OR final_amount_paise >= 0),
  registration_status text NOT NULL DEFAULT 'pending_payment' CHECK (
    registration_status IN ('pending_payment', 'fee_discussion_pending', 'confirmed', 'cancelled')
  ),
  payment_status text NOT NULL DEFAULT 'pending' CHECK (
    payment_status IN ('pending', 'paid', 'failed', 'refunded')
  ),
  razorpay_order_id text,
  razorpay_payment_id text,
  excel_sync_status text NOT NULL DEFAULT 'pending' CHECK (
    excel_sync_status IN ('pending', 'synced', 'failed')
  ),
  excel_last_error text,
  excel_synced_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT valid_board_standard CHECK (
    board = 'CBSE' OR (board = 'ICSE' AND standard <> 'Class 10')
  ),
  CONSTRAINT valid_mode_location CHECK (
    (learning_mode = 'online' AND city IS NOT NULL AND char_length(btrim(city)) >= 2)
    OR
    (learning_mode = 'offline' AND locality IS NOT NULL AND address IS NOT NULL AND pin_code IS NOT NULL)
  )
);

-- 3. Payments table
CREATE TABLE IF NOT EXISTS public.payments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  registration_id uuid NOT NULL REFERENCES public.registrations(id) ON DELETE RESTRICT,
  razorpay_order_id text NOT NULL UNIQUE,
  razorpay_payment_id text UNIQUE,
  razorpay_signature text,
  amount_paise integer NOT NULL CHECK (amount_paise > 0),
  currency text NOT NULL DEFAULT 'INR' CHECK (currency = 'INR'),
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'paid', 'failed', 'refunded')),
  payment_method text,
  failure_reason text,
  verified_by text CHECK (verified_by IS NULL OR verified_by IN ('checkout_signature_and_api', 'razorpay_webhook', 'reconciliation')),
  raw_metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
  paid_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- 4. Coupons table
CREATE TABLE IF NOT EXISTS public.coupons (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code text NOT NULL UNIQUE CHECK (code = upper(btrim(code))),
  discount_percent integer NOT NULL CHECK (discount_percent > 0 AND discount_percent <= 100),
  is_active boolean NOT NULL DEFAULT true,
  applies_to_mode text NOT NULL DEFAULT 'online' CHECK (applies_to_mode IN ('online', 'offline', 'all')),
  max_redemptions integer,
  valid_from timestamptz,
  valid_until timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- 5. Coupon Redemptions table (enforces single coupon application per registration)
CREATE TABLE IF NOT EXISTS public.coupon_redemptions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  coupon_id uuid NOT NULL REFERENCES public.coupons(id) ON DELETE RESTRICT,
  registration_id uuid NOT NULL UNIQUE REFERENCES public.registrations(id) ON DELETE RESTRICT,
  coupon_code text NOT NULL,
  original_fee_paise integer NOT NULL CHECK (original_fee_paise > 0),
  discount_paise integer NOT NULL CHECK (discount_paise >= 0),
  final_amount_paise integer NOT NULL CHECK (final_amount_paise >= 0),
  redeemed_at timestamptz NOT NULL DEFAULT now()
);

-- 6. Admin Profiles table
CREATE TABLE IF NOT EXISTS public.admin_profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  display_name text NOT NULL DEFAULT 'Bipra Das',
  username text NOT NULL UNIQUE,
  role text NOT NULL DEFAULT 'admin' CHECK (role IN ('admin')),
  is_active boolean NOT NULL DEFAULT true,
  last_login_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- 7. Admin Audit Logs table
CREATE TABLE IF NOT EXISTS public.admin_audit_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  admin_user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  action text NOT NULL,
  target_type text,
  target_id text,
  ip_address text,
  user_agent text,
  metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- 8. Razorpay Webhook Events table (idempotent processing)
CREATE TABLE IF NOT EXISTS public.razorpay_webhook_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id text NOT NULL UNIQUE,
  event_type text NOT NULL,
  razorpay_order_id text,
  razorpay_payment_id text,
  signature_verified boolean NOT NULL DEFAULT false,
  processing_status text NOT NULL DEFAULT 'received' CHECK (
    processing_status IN ('received', 'processed', 'ignored', 'failed')
  ),
  payload jsonb NOT NULL,
  error_message text,
  received_at timestamptz NOT NULL DEFAULT now(),
  processed_at timestamptz
);

-- 9. Auth Rate Limits table (atomic IP + account brute-force defense)
CREATE TABLE IF NOT EXISTS public.auth_rate_limits (
  bucket_key text PRIMARY KEY,
  attempt_count integer NOT NULL DEFAULT 0,
  window_started_at timestamptz NOT NULL DEFAULT now(),
  blocked_until timestamptz,
  strike_count integer NOT NULL DEFAULT 0,
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_students_phone ON public.students(student_phone);
CREATE INDEX IF NOT EXISTS idx_students_parent_phone ON public.students(parent_phone);
CREATE INDEX IF NOT EXISTS idx_registrations_student_id ON public.registrations(student_id);
CREATE INDEX IF NOT EXISTS idx_registrations_code ON public.registrations(registration_code);
CREATE INDEX IF NOT EXISTS idx_registrations_payment_status ON public.registrations(payment_status);
CREATE INDEX IF NOT EXISTS idx_registrations_mode ON public.registrations(learning_mode);
CREATE INDEX IF NOT EXISTS idx_registrations_created_at ON public.registrations(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_payments_registration_id ON public.payments(registration_id);
CREATE INDEX IF NOT EXISTS idx_payments_order_id ON public.payments(razorpay_order_id);
CREATE INDEX IF NOT EXISTS idx_audit_logs_created_at ON public.admin_audit_logs(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_webhook_events_order ON public.razorpay_webhook_events(razorpay_order_id);

-- Updated_at trigger helper
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_students_updated_at ON public.students;
CREATE TRIGGER trg_students_updated_at
  BEFORE UPDATE ON public.students
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_registrations_updated_at ON public.registrations;
CREATE TRIGGER trg_registrations_updated_at
  BEFORE UPDATE ON public.registrations
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_payments_updated_at ON public.payments;
CREATE TRIGGER trg_payments_updated_at
  BEFORE UPDATE ON public.payments
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_admin_profiles_updated_at ON public.admin_profiles;
CREATE TRIGGER trg_admin_profiles_updated_at
  BEFORE UPDATE ON public.admin_profiles
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- Seed VT05 coupon (5% OFF on online classes)
INSERT INTO public.coupons (code, discount_percent, is_active, applies_to_mode)
VALUES ('VT05', 5, true, 'online')
ON CONFLICT (code) DO UPDATE
SET discount_percent = EXCLUDED.discount_percent,
    is_active = EXCLUDED.is_active,
    applies_to_mode = EXCLUDED.applies_to_mode;

-- Private storage bucket for Excel student exports
INSERT INTO storage.buckets (id, name, public)
VALUES ('student-exports', 'student-exports', false)
ON CONFLICT (id) DO UPDATE SET public = false;
