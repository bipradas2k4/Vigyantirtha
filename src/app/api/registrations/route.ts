import { NextResponse } from "next/server";
import {
  normalizeIndianMobile,
  OFFLINE_SERVICE_REGION,
  ONLINE_COURSE_FEE_PAISE,
  ONLINE_SERVICE_REGION,
  registrationInputSchema,
} from "@/lib/curriculum";
import { syncMasterExcelWorkbook } from "@/lib/excel";
import {
  buildSignedCheckoutCookieValue,
  CHECKOUT_COOKIE_NAME,
  generateRegistrationCode,
  getClientIp,
  verifySameOriginRequest,
  verifyTurnstileIfConfigured,
} from "@/lib/security";
import { getSupabaseAdminClient } from "@/lib/supabase/admin";

export const runtime = "nodejs";

export async function POST(request: Request) {
  if (!verifySameOriginRequest(request)) {
    return NextResponse.json(
      { ok: false, error: "Invalid request origin." },
      { status: 403 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid JSON payload." },
      { status: 400 }
    );
  }

  const parsed = registrationInputSchema.safeParse(body);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0];
    return NextResponse.json(
      {
        ok: false,
        error: firstIssue?.message || "Please check all required form fields.",
        fieldErrors: parsed.error.flatten().fieldErrors,
      },
      { status: 400 }
    );
  }

  const input = parsed.data;
  const clientIp = getClientIp(request);

  const turnstileResult = await verifyTurnstileIfConfigured(
    input.turnstileToken,
    clientIp
  );
  if (!turnstileResult.success) {
    return NextResponse.json(
      { ok: false, error: turnstileResult.error || "Verification failed." },
      { status: 400 }
    );
  }

  const normalizedStudentPhone = normalizeIndianMobile(input.studentPhone);
  const normalizedParentPhone = normalizeIndianMobile(input.parentPhone);
  if (!normalizedStudentPhone || !normalizedParentPhone) {
    return NextResponse.json(
      { ok: false, error: "Valid Indian mobile numbers are required." },
      { status: 400 }
    );
  }

  let supabase;
  try {
    supabase = getSupabaseAdminClient();
  } catch (envErr) {
    console.error("Supabase server config error:", envErr);
    return NextResponse.json(
      {
        ok: false,
        error:
          "Database connection is not configured yet on the server (missing SUPABASE_SECRET_KEY).",
      },
      { status: 503 }
    );
  }

  const { data: studentRow, error: studentError } = await supabase
    .from("students")
    .insert({
      student_name: input.studentName,
      date_of_birth: input.dateOfBirth || null,
      gender: input.gender,
      student_phone: normalizedStudentPhone,
      parent_name: input.parentName,
      parent_phone: normalizedParentPhone,
      email: input.email || null,
      school_name: input.schoolName,
    })
    .select("id")
    .single();

  if (studentError || !studentRow) {
    console.error("Student insert failed:", studentError?.message);
    return NextResponse.json(
      {
        ok: false,
        error: studentError?.message?.includes("does not exist")
          ? "Database tables have not been created yet. Please run the Supabase SQL migrations."
          : "Could not save student details. Please try again.",
      },
      { status: 500 }
    );
  }

  const isOnline = input.learningMode === "online";
  const courseFeePaise = isOnline ? ONLINE_COURSE_FEE_PAISE : null;
  const finalAmountPaise = isOnline ? ONLINE_COURSE_FEE_PAISE : null;
  const registrationStatus = isOnline
    ? "pending_payment"
    : "fee_discussion_pending";

  let registrationRow: { id: string; registration_code: string } | null = null;
  let lastInsertError: string | null = null;

  for (let attempt = 0; attempt < 3; attempt++) {
    const code = generateRegistrationCode();
    const { data, error } = await supabase
      .from("registrations")
      .insert({
        registration_code: code,
        student_id: studentRow.id,
        board: input.board,
        standard: input.standard,
        selected_subjects: input.selectedSubjects,
        learning_mode: input.learningMode,
        service_region: isOnline
          ? ONLINE_SERVICE_REGION
          : OFFLINE_SERVICE_REGION,
        city: isOnline ? input.city?.trim() : "Shantipur",
        locality: isOnline ? null : input.locality?.trim(),
        address: isOnline ? null : input.address?.trim(),
        pin_code: isOnline ? null : input.pinCode?.trim(),
        preferred_timing: input.preferredTiming,
        preferred_days: input.preferredDays,
        previous_performance: input.previousPerformance || null,
        additional_message: input.additionalMessage || null,
        parent_consent: true,
        terms_accepted: true,
        course_fee_paise: courseFeePaise,
        coupon_code: null,
        discount_paise: 0,
        final_amount_paise: finalAmountPaise,
        registration_status: registrationStatus,
        payment_status: "pending",
        excel_sync_status: "pending",
      })
      .select("id, registration_code")
      .single();

    if (!error && data) {
      registrationRow = data;
      break;
    }
    lastInsertError = error?.message || "Unknown registration error";
  }

  if (!registrationRow) {
    console.error("Registration insert failed:", lastInsertError);
    await supabase.from("students").delete().eq("id", studentRow.id);
    return NextResponse.json(
      { ok: false, error: "Could not create registration. Please try again." },
      { status: 500 }
    );
  }

  // Trigger Excel export cleanly; never fail the registration if Excel export errors
  const excelResult = await syncMasterExcelWorkbook(registrationRow.id);
  if (!excelResult.ok) {
    console.warn("Excel sync deferred:", excelResult.error);
  }

  const response = NextResponse.json(
    {
      ok: true,
      registrationCode: registrationRow.registration_code,
      checkoutUrl: `/checkout/${registrationRow.registration_code}`,
    },
    { status: 201 }
  );

  response.cookies.set(
    CHECKOUT_COOKIE_NAME,
    buildSignedCheckoutCookieValue(registrationRow.registration_code),
    {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    }
  );

  return response;
}
