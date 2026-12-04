import { NextResponse } from "next/server";
import { z } from "zod";
import { syncMasterExcelWorkbook } from "@/lib/excel";
import { syncRegistrationToGoogleForm } from "@/lib/google-form";
import { fetchRazorpayOrder, fetchRazorpayPayment } from "@/lib/razorpay";
import {
  hasAuthorizedCheckoutAccess,
  verifySameOriginRequest,
} from "@/lib/security";
import { getSupabaseAdminClient } from "@/lib/supabase/admin";

export const runtime = "nodejs";

const reconcileSchema = z.object({
  registrationCode: z.string().trim().min(5).max(32),
  accessToken: z.string().trim().optional(),
});

/**
 * Reconciles pending payment state directly with Razorpay API in case
 * the student refreshed during checkout or a webhook was delayed.
 */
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

  const parsed = reconcileSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: "Invalid reconcile request." },
      { status: 400 }
    );
  }

  const { registrationCode, accessToken } = parsed.data;
  const authorized = await hasAuthorizedCheckoutAccess(
    registrationCode,
    accessToken
  );
  if (!authorized) {
    return NextResponse.json(
      { ok: false, error: "Unauthorized checkout session." },
      { status: 403 }
    );
  }

  const supabase = getSupabaseAdminClient();
  const { data: reg } = await supabase
    .from("registrations")
    .select("id, payment_status, razorpay_order_id")
    .eq("registration_code", registrationCode)
    .maybeSingle();

  if (!reg) {
    return NextResponse.json(
      { ok: false, error: "Registration not found." },
      { status: 404 }
    );
  }

  if (reg.payment_status === "paid") {
    return NextResponse.json({ ok: true, status: "paid" });
  }

  if (!reg.razorpay_order_id) {
    return NextResponse.json({ ok: true, status: reg.payment_status });
  }

  try {
    const rzpOrder = await fetchRazorpayOrder(reg.razorpay_order_id);
    if (rzpOrder.status === "paid") {
      // Fetch order payments via Razorpay REST or mark via order amount verification
      const { data: paymentRow } = await supabase
        .from("payments")
        .select("id, amount_paise, razorpay_payment_id")
        .eq("razorpay_order_id", reg.razorpay_order_id)
        .eq("registration_id", reg.id)
        .maybeSingle();

      if (paymentRow && Number(rzpOrder.amount_paid) === paymentRow.amount_paise) {
        if (paymentRow.razorpay_payment_id) {
          await fetchRazorpayPayment(paymentRow.razorpay_payment_id);
        }
        const nowIso = new Date().toISOString();
        await supabase
          .from("payments")
          .update({
            status: "paid",
            verified_by: "reconciliation",
            paid_at: nowIso,
          })
          .eq("id", paymentRow.id);

        await supabase
          .from("registrations")
          .update({
            payment_status: "paid",
            registration_status: "confirmed",
          })
          .eq("id", reg.id);

        await Promise.all([
          syncMasterExcelWorkbook(reg.id),
          syncRegistrationToGoogleForm(reg.id),
        ]);
        return NextResponse.json({ ok: true, status: "paid" });
      }
    }
    return NextResponse.json({ ok: true, status: reg.payment_status });
  } catch {
    return NextResponse.json({ ok: true, status: reg.payment_status });
  }
}
