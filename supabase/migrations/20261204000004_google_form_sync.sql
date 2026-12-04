-- Track automatic Google Form submission status per registration (idempotent on paid events)
ALTER TABLE public.registrations
  ADD COLUMN IF NOT EXISTS google_form_sync_status text NOT NULL DEFAULT 'pending'
    CHECK (google_form_sync_status IN ('pending', 'synced', 'failed', 'skipped')),
  ADD COLUMN IF NOT EXISTS google_form_last_error text,
  ADD COLUMN IF NOT EXISTS google_form_synced_at timestamptz;
