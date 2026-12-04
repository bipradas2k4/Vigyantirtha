import { NextResponse } from "next/server";
import { getVerifiedAdminSession } from "@/lib/admin-auth";
import { getAppBaseUrl } from "@/lib/env";
import { signCheckoutAccessToken } from "@/lib/security";
import { getSupabaseAdminClient } from "@/lib/supabase/admin";

export const runtime = "nodejs";

export interface AdminRegistrationRecord {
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
  registration_status: string;
  payment_status: string;
  razorpay_order_id: string | null;
  razorpay_payment_id: string | null;
  excel_sync_status: string;
  excel_last_error: string | null;
  excel_synced_at: string | null;
  google_form_sync_status?: string;
  google_form_last_error?: string | null;
  google_form_synced_at?: string | null;
  created_at: string;
  students: {
    id: string;
    student_name: string;
    date_of_birth: string | null;
    gender: string;
    student_phone: string;
    parent_name: string;
    parent_phone: string;
    email: string | null;
    school_name: string;
  } | null;
  payments: Array<{
    id: string;
    razorpay_order_id: string;
    razorpay_payment_id: string | null;
    amount_paise: number;
    status: string;
    payment_method: string | null;
    verified_by: string | null;
    paid_at: string | null;
    created_at: string;
  }>;
  signedCheckoutUrl?: string;
}

export async function GET(request: Request) {
  const session = await getVerifiedAdminSession();
  if (!session) {
    return NextResponse.json(
      { ok: false, error: "Unauthorized." },
      { status: 401 }
    );
  }

  const url = new URL(request.url);
  const query = (url.searchParams.get("q") || "").trim().toLowerCase();
  const board = (url.searchParams.get("board") || "").trim();
  const standard = (url.searchParams.get("standard") || "").trim();
  const mode = (url.searchParams.get("learningMode") || "").trim();
  const paymentStatus = (url.searchParams.get("paymentStatus") || "").trim();

  const supabase = getSupabaseAdminClient();

  const [regsResult, auditResult] = await Promise.all([
    supabase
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
        registration_status,
        payment_status,
        razorpay_order_id,
        razorpay_payment_id,
        excel_sync_status,
        excel_last_error,
        excel_synced_at,
        google_form_sync_status,
        google_form_last_error,
        google_form_synced_at,
        created_at,
        students (
          id,
          student_name,
          date_of_birth,
          gender,
          student_phone,
          parent_name,
          parent_phone,
          email,
          school_name
        ),
        payments (
          id,
          razorpay_order_id,
          razorpay_payment_id,
          amount_paise,
          status,
          payment_method,
          verified_by,
          paid_at,
          created_at
        )
      `
      )
      .order("created_at", { ascending: false }),
    supabase
      .from("admin_audit_logs")
      .select("id, action, target_type, target_id, ip_address, metadata, created_at")
      .order("created_at", { ascending: false })
      .limit(25),
  ]);

  if (regsResult.error) {
    console.error("Admin fetch registrations error:", regsResult.error.message);
    return NextResponse.json(
      { ok: false, error: "Could not load student records." },
      { status: 500 }
    );
  }

  const allRecords = (regsResult.data ||
    []) as unknown as AdminRegistrationRecord[];
  const baseUrl = getAppBaseUrl();

  const kpis = {
    totalRegistrations: allRecords.length,
    totalPaidStudents: allRecords.filter((r) => r.payment_status === "paid")
      .length,
    pendingPayments: allRecords.filter(
      (r) =>
        r.payment_status === "pending" &&
        r.final_amount_paise !== null &&
        r.final_amount_paise > 0
    ).length,
    pendingOfflineDiscussions: allRecords.filter(
      (r) =>
        r.learning_mode === "offline" &&
        (r.course_fee_paise === null ||
          r.registration_status === "fee_discussion_pending")
    ).length,
    failedPayments: allRecords.filter((r) => r.payment_status === "failed")
      .length,
    totalCollectedRevenuePaise: allRecords
      .filter((r) => r.payment_status === "paid" && r.final_amount_paise)
      .reduce((acc, r) => acc + (r.final_amount_paise || 0), 0),
    excelFailedCount: allRecords.filter(
      (r) => r.excel_sync_status !== "synced"
    ).length,
  };

  const filtered = allRecords
    .filter((r) => {
      if (board && r.board !== board) return false;
      if (standard && r.standard !== standard) return false;
      if (mode && r.learning_mode !== mode) return false;
      if (paymentStatus && r.payment_status !== paymentStatus) return false;
      if (query) {
        const haystack = [
          r.registration_code,
          r.students?.student_name,
          r.students?.parent_name,
          r.students?.student_phone,
          r.students?.parent_phone,
          r.students?.school_name,
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();
        if (!haystack.includes(query)) return false;
      }
      return true;
    })
    .map((r) => ({
      ...r,
      signedCheckoutUrl: `${baseUrl}/checkout/${r.registration_code}?token=${signCheckoutAccessToken(
        r.registration_code
      )}`,
    }));

  return NextResponse.json(
    {
      ok: true,
      admin: {
        displayName: session.displayName,
        username: session.username,
        hasMfaEnrolled: session.hasMfaEnrolled,
      },
      kpis,
      registrations: filtered,
      auditLogs: auditResult.data || [],
    },
    {
      headers: { "Cache-Control": "no-store" },
    }
  );
}
