import "server-only";
import { getSupabaseAdminClient } from "@/lib/supabase/admin";

export interface GoogleFormSyncResult {
  ok: boolean;
  skipped?: boolean;
  alreadySynced?: boolean;
  error?: string;
}

export interface RegistrationForGoogleForm {
  id: string;
  registration_code: string;
  board: string;
  standard: string;
  selected_subjects: string[];
  learning_mode: "online" | "offline";
  service_region: string;
  city: string | null;
  locality: string | null;
  address: string | null;
  pin_code: string | null;
  preferred_timing: string;
  preferred_days: string[];
  previous_performance: string | null;
  additional_message: string | null;
  course_fee_paise: number | null;
  coupon_code: string | null;
  discount_paise: number;
  final_amount_paise: number | null;
  payment_status: string;
  razorpay_order_id: string | null;
  razorpay_payment_id: string | null;
  google_form_sync_status: string;
  created_at: string;
  students: {
    student_name: string;
    date_of_birth: string | null;
    gender: string;
    student_phone: string;
    parent_name: string;
    parent_phone: string;
    email: string | null;
    school_name: string;
  } | null;
}

export function buildGoogleFormFields(
  reg: RegistrationForGoogleForm
): Record<string, string> {
  const s = reg.students;
  const isOnline = reg.learning_mode === "online";
  const locationAddress = isOnline
    ? `${reg.city || ""}, ${reg.service_region}`
    : [reg.locality, reg.address, reg.pin_code ? `PIN ${reg.pin_code}` : "", "Shantipur, West Bengal"]
        .filter(Boolean)
        .join(", ");

  const formatPaise = (paise: number | null | undefined) =>
    paise === null || paise === undefined
      ? "To Be Discussed"
      : (paise / 100).toFixed(2);

  const istDate = new Date(reg.created_at).toLocaleString("en-IN", {
    timeZone: "Asia/Kolkata",
    dateStyle: "medium",
    timeStyle: "short",
  });

  return {
    "Registration ID": reg.registration_code,
    "Student Name": s?.student_name || "",
    "Date of Birth": s?.date_of_birth || "",
    Gender: s?.gender || "",
    "Student Mobile": s?.student_phone || "",
    "Parent / Guardian Name": s?.parent_name || "",
    "Parent / Guardian Mobile": s?.parent_phone || "",
    "Email Address": s?.email || "",
    "School Name": s?.school_name || "",
    "Education Board": reg.board,
    "Current Standard / Class": reg.standard,
    "Selected Subjects": (reg.selected_subjects || []).join(", "),
    "Learning Mode": isOnline ? "Online Classes" : "Offline Home Tuition",
    "Service Location / Address": locationAddress,
    "Preferred Timing": reg.preferred_timing,
    "Preferred Days": (reg.preferred_days || []).join(", "),
    "Previous Academic Performance": reg.previous_performance || "",
    "Additional Message": reg.additional_message || "",
    "Course Fee (INR)": formatPaise(reg.course_fee_paise),
    "Coupon Code": reg.coupon_code || "",
    "Discount (INR)": ((reg.discount_paise || 0) / 100).toFixed(2),
    "Final Paid Amount (INR)": formatPaise(reg.final_amount_paise),
    "Payment Status": reg.payment_status.toUpperCase(),
    "Razorpay Payment ID": reg.razorpay_payment_id || "",
    "Razorpay Order ID": reg.razorpay_order_id || "",
    "Registration Timestamp (IST)": istDate,
  };
}

/**
 * Automatically submits a paid/confirmed registration to the configured Google Form
 * (via Apps Script Web App webhook OR direct Google Forms formResponse endpoint).
 * Idempotent: skips if already synced unless forceResync is true.
 * Never throws; records status & errors on Supabase for admin visibility/retry.
 */
export async function syncRegistrationToGoogleForm(
  registrationId: string,
  options: { forceResync?: boolean } = {}
): Promise<GoogleFormSyncResult> {
  const webhookUrl = process.env.GOOGLE_FORM_WEBHOOK_URL?.trim();
  const webhookSecret = process.env.GOOGLE_FORM_WEBHOOK_SECRET?.trim();
  const directFormUrl = process.env.GOOGLE_FORM_RESPONSE_URL?.trim();
  const entryMapRaw = process.env.GOOGLE_FORM_ENTRY_MAP_JSON?.trim();

  const supabase = getSupabaseAdminClient();

  const { data: reg, error: fetchError } = await supabase
    .from("registrations")
    .select(
      `
      id,
      registration_code,
      board,
      standard,
      selected_subjects,
      learning_mode,
      service_region,
      city,
      locality,
      address,
      pin_code,
      preferred_timing,
      preferred_days,
      previous_performance,
      additional_message,
      course_fee_paise,
      coupon_code,
      discount_paise,
      final_amount_paise,
      payment_status,
      razorpay_order_id,
      razorpay_payment_id,
      google_form_sync_status,
      created_at,
      students (
        student_name,
        date_of_birth,
        gender,
        student_phone,
        parent_name,
        parent_phone,
        email,
        school_name
      )
    `
    )
    .eq("id", registrationId)
    .maybeSingle();

  if (fetchError || !reg) {
    return { ok: false, error: "Registration not found for Google Form sync." };
  }

  const typedReg = reg as unknown as RegistrationForGoogleForm;

  if (typedReg.google_form_sync_status === "synced" && !options.forceResync) {
    return { ok: true, alreadySynced: true };
  }

  // Require at least one configured Google Form target
  if (!webhookUrl && !(directFormUrl && entryMapRaw)) {
    await supabase
      .from("registrations")
      .update({
        google_form_sync_status: "skipped",
        google_form_last_error:
          "Google Form integration env variables are not configured yet.",
      })
      .eq("id", registrationId);
    return { ok: true, skipped: true };
  }

  const fields = buildGoogleFormFields(typedReg);

  try {
    if (webhookUrl) {
      if (!webhookSecret) {
        throw new Error(
          "GOOGLE_FORM_WEBHOOK_SECRET must be set alongside GOOGLE_FORM_WEBHOOK_URL."
        );
      }

      const res = await fetch(webhookUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          secret: webhookSecret,
          registrationId: typedReg.id,
          registrationCode: typedReg.registration_code,
          fields,
        }),
        redirect: "follow",
      });

      const text = await res.text();
      let parsed: { ok?: boolean; error?: string } = {};
      try {
        parsed = JSON.parse(text);
      } catch {
        if (!res.ok) {
          throw new Error(`Google Form webhook returned HTTP ${res.status}`);
        }
      }

      if (!res.ok || parsed.ok === false) {
        throw new Error(
          parsed.error || `Google Form webhook failed (HTTP ${res.status})`
        );
      }
    } else if (directFormUrl && entryMapRaw) {
      const entryMap = JSON.parse(entryMapRaw) as Record<string, string>;
      const formBody = new URLSearchParams();
      for (const [fieldTitle, entryKey] of Object.entries(entryMap)) {
        const val = fields[fieldTitle];
        if (entryKey && val !== undefined && val !== "") {
          formBody.append(entryKey, val);
        }
      }

      const res = await fetch(directFormUrl, {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: formBody.toString(),
      });

      if (!res.ok) {
        throw new Error(`Google Form formResponse returned HTTP ${res.status}`);
      }
    }

    await supabase
      .from("registrations")
      .update({
        google_form_sync_status: "synced",
        google_form_last_error: null,
        google_form_synced_at: new Date().toISOString(),
      })
      .eq("id", registrationId);

    await supabase.from("admin_audit_logs").insert({
      action: "google_form_synced",
      target_type: "registration",
      target_id: typedReg.registration_code,
      metadata: {
        method: webhookUrl ? "apps_script_webhook" : "direct_form_response",
      },
    });

    return { ok: true };
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Unknown Google Form sync error";

    await supabase
      .from("registrations")
      .update({
        google_form_sync_status: "failed",
        google_form_last_error: message.slice(0, 400),
      })
      .eq("id", registrationId);

    await supabase.from("admin_audit_logs").insert({
      action: "google_form_sync_failed",
      target_type: "registration",
      target_id: typedReg.registration_code,
      metadata: { error: message.slice(0, 400) },
    });

    return { ok: false, error: message };
  }
}
