import { NextResponse } from "next/server";
import { z } from "zod";
import { getRazorpayConfig } from "@/lib/env";
import { syncMasterExcelWorkbook } from "@/lib/excel";
import { syncRegistrationToGoogleForm } from "@/lib/google-form";
import { fetchRazorpayOrder, fetchRazorpayPayment } from "@/lib/razorpay";
import {
  hasAuthorizedCheckoutAccess,
  verifyRazorpayCheckoutSignature,
  verifySameOriginRequest,
} from "@/lib/security";
import { getSupabaseAdminClient } from "@/lib/supabase/admin";

export const runtime = "nodejs";

const verifyPaymentSchema = z.object({
  registrationCode: z.string().trim().min(5).max(32),
  razorpay_order_id: z.string().trim().min(5).max(100),
  razorpay_payment_id: z.string().trim().min(5).max(100),
  razorpay_signature: z.string().trim().min(10).max(200),
  accessToken: z.string().trim().optional(),
});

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

  const parsed = verifyPaymentSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: "Incomplete payment verification parameters." },
      { status: 400 }
    );
  }

  const {
    registrationCode,
    razorpay_order_id,
    razorpay_payment_id,
    razorpay_signature,
    accessToken,
  } = parsed.data;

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

  const { keySecret } = getRazorpayConfig();
  const signatureValid = verifyRazorpayCheckoutSignature({
    orderId: razorpay_order_id,
    paymentId: razorpay_payment_id,
    signature: razorpay_signature,
    keySecret,
  });

  if (!signatureValid) {
    return NextResponse.json(
      { ok: false, error: "Payment signature verification failed." },
      { status: 400 }
    );
  }

  const supabase = getSupabaseAdminClient();
  const { data: reg, error: regError } = await supabase
    .from("registrations")
    .select("id, registration_code, final_amount_paise, payment_status")
    .eq("registration_code", registrationCode)
    .maybeSingle();

  if (regError || !reg) {
    return NextResponse.json(
      { ok: false, error: "Registration not found." },
      { status: 404 }
    );
  }

  const { data: paymentRow, error: payError } = await supabase
    .from("payments")
    .select("id, amount_paise, status")
    .eq("registration_id", reg.id)
    .eq("razorpay_order_id", razorpay_order_id)
    .maybeSingle();

  if (payError || !paymentRow) {
    return NextResponse.json(
      { ok: false, error: "Payment order does not match this registration." },
      { status: 400 }
    );
  }

  // Idempotent return if already verified and paid
  if (reg.payment_status === "paid" && paymentRow.status === "paid") {
    return NextResponse.json({
      ok: true,
      status: "paid",
      redirectUrl: `/checkout/${reg.registration_code}/success`,
    });
  }

  try {
    // Check live payment & order status from Razorpay API before confirming admission
    const [rzpPayment, rzpOrder] = await Promise.all([
      fetchRazorpayPayment(razorpay_payment_id),
      fetchRazorpayOrder(razorpay_order_id),
    ]);

    const amountMatches =
      Number(rzpPayment.amount) === paymentRow.amount_paise &&
      Number(rzpOrder.amount) === paymentRow.amount_paise &&
      rzpPayment.currency === "INR" &&
      rzpPayment.order_id === razorpay_order_id;

    if (!amountMatches) {
      return NextResponse.json(
        { ok: false, error: "Verified Razorpay amount does not match order." },
        { status: 400 }
      );
    }

    const isPaid =
      rzpPayment.status === "captured" || rzpOrder.status === "paid";

    if (!isPaid) {
      const nextStatus = rzpPayment.status === "failed" ? "failed" : "pending";
      await supabase
        .from("payments")
        .update({
          razorpay_payment_id,
          razorpay_signature,
          status: nextStatus,
          payment_method: rzpPayment.method || null,
          failure_reason: rzpPayment.error_description || null,
        })
        .eq("id", paymentRow.id);

      if (nextStatus === "failed") {
        await supabase
          .from("registrations")
          .update({ payment_status: "failed" })
          .eq("id", reg.id);
        await syncMasterExcelWorkbook(reg.id);
      }

      return NextResponse.json(
        {
          ok: false,
          status: nextStatus,
          error:
            nextStatus === "failed"
              ? "Payment failed. Please retry your payment."
              : "Payment is still awaiting capture confirmation from Razorpay.",
        },
        { status: 402 }
      );
    }

    const nowIso = new Date().toISOString();
    await supabase
      .from("payments")
      .update({
        razorpay_payment_id,
        razorpay_signature,
        status: "paid",
        payment_method: rzpPayment.method || null,
        verified_by: "checkout_signature_and_api",
        paid_at: nowIso,
        raw_metadata: {
          rzp_status: rzpPayment.status,
          rzp_order_status: rzpOrder.status,
          method: rzpPayment.method,
        },
      })
      .eq("id", paymentRow.id);

    await supabase
      .from("registrations")
      .update({
        payment_status: "paid",
        registration_status: "confirmed",
        razorpay_order_id,
        razorpay_payment_id,
      })
      .eq("id", reg.id);

    await Promise.all([
      syncMasterExcelWorkbook(reg.id),
      syncRegistrationToGoogleForm(reg.id),
    ]);

    return NextResponse.json({
      ok: true,
      status: "paid",
      redirectUrl: `/checkout/${reg.registration_code}/success`,
    });
  } catch (err) {
    console.error("Razorpay payment verification error:", err);
    return NextResponse.json(
      {
        ok: false,
        error: "Could not confirm payment status with Razorpay. Please retry.",
      },
      { status: 502 }
    );
  }
}
