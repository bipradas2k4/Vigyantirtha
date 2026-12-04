import { NextResponse } from "next/server";
import crypto from "crypto";
import { getRazorpayConfig } from "@/lib/env";
import { syncMasterExcelWorkbook } from "@/lib/excel";
import { syncRegistrationToGoogleForm } from "@/lib/google-form";
import { verifyRazorpayWebhookSignature } from "@/lib/security";
import { getSupabaseAdminClient } from "@/lib/supabase/admin";

export const runtime = "nodejs";

interface RazorpayWebhookBody {
  event: string;
  created_at?: number;
  payload?: {
    payment?: {
      entity?: {
        id: string;
        order_id?: string;
        amount?: number;
        currency?: string;
        status?: string;
        method?: string;
        error_description?: string | null;
      };
    };
    order?: {
      entity?: {
        id: string;
        amount?: number;
        status?: string;
      };
    };
    refund?: {
      entity?: {
        id: string;
        payment_id?: string;
        amount?: number;
        status?: string;
      };
    };
  };
}

export async function POST(request: Request) {
  const rawBody = await request.text();
  const signature = request.headers.get("x-razorpay-signature") || "";
  const { webhookSecret } = getRazorpayConfig();

  if (!webhookSecret) {
    console.error("RAZORPAY_WEBHOOK_SECRET is not configured.");
    return NextResponse.json(
      { ok: false, error: "Webhook secret is not configured." },
      { status: 500 }
    );
  }

  const isValid = verifyRazorpayWebhookSignature({
    rawBody,
    signature,
    webhookSecret,
  });

  if (!isValid) {
    return NextResponse.json(
      { ok: false, error: "Invalid webhook signature." },
      { status: 401 }
    );
  }

  let parsedBody: RazorpayWebhookBody;
  try {
    parsedBody = JSON.parse(rawBody) as RazorpayWebhookBody;
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid webhook JSON." },
      { status: 400 }
    );
  }

  const headerEventId = request.headers.get("x-razorpay-event-id");
  const bodyHash = crypto.createHash("sha256").update(rawBody).digest("hex");
  const eventId = headerEventId?.trim() || `${parsedBody.event}:${bodyHash}`;

  const paymentEntity = parsedBody.payload?.payment?.entity;
  const orderEntity = parsedBody.payload?.order?.entity;
  const refundEntity = parsedBody.payload?.refund?.entity;

  const orderId = paymentEntity?.order_id || orderEntity?.id || null;
  const paymentId = paymentEntity?.id || refundEntity?.payment_id || null;

  const supabase = getSupabaseAdminClient();

  // Idempotent insert: duplicate event_id is ignored safely
  const { error: insertEventError } = await supabase
    .from("razorpay_webhook_events")
    .insert({
      event_id: eventId,
      event_type: parsedBody.event,
      razorpay_order_id: orderId,
      razorpay_payment_id: paymentId,
      signature_verified: true,
      processing_status: "received",
      payload: parsedBody,
    });

  if (insertEventError) {
    if (insertEventError.code === "23505") {
      return NextResponse.json({ ok: true, duplicate: true });
    }
    console.error("Failed to record webhook event:", insertEventError.message);
    return NextResponse.json(
      { ok: false, error: "Could not record webhook event." },
      { status: 500 }
    );
  }

  try {
    let targetRegistrationId: string | null = null;

    if (
      parsedBody.event === "payment.captured" ||
      parsedBody.event === "order.paid"
    ) {
      if (orderId) {
        const { data: paymentRow } = await supabase
          .from("payments")
          .select("id, registration_id, amount_paise, status")
          .eq("razorpay_order_id", orderId)
          .maybeSingle();

        if (paymentRow) {
          const verifiedAmount =
            paymentEntity?.amount ?? orderEntity?.amount ?? paymentRow.amount_paise;
          if (Number(verifiedAmount) === paymentRow.amount_paise) {
            targetRegistrationId = paymentRow.registration_id;
            const nowIso = new Date().toISOString();

            await supabase
              .from("payments")
              .update({
                razorpay_payment_id: paymentId || undefined,
                status: "paid",
                payment_method: paymentEntity?.method || undefined,
                verified_by: "razorpay_webhook",
                paid_at: nowIso,
              })
              .eq("id", paymentRow.id);

            await supabase
              .from("registrations")
              .update({
                payment_status: "paid",
                registration_status: "confirmed",
                razorpay_order_id: orderId,
                razorpay_payment_id: paymentId || undefined,
              })
              .eq("id", paymentRow.registration_id);
          }
        }
      }
    } else if (parsedBody.event === "payment.failed") {
      if (orderId) {
        const { data: paymentRow } = await supabase
          .from("payments")
          .select("id, registration_id, status")
          .eq("razorpay_order_id", orderId)
          .maybeSingle();

        // Never overwrite an already-paid payment with failed
        if (paymentRow && paymentRow.status !== "paid") {
          targetRegistrationId = paymentRow.registration_id;
          await supabase
            .from("payments")
            .update({
              razorpay_payment_id: paymentId || undefined,
              status: "failed",
              failure_reason:
                paymentEntity?.error_description || "Payment failed at Razorpay",
              verified_by: "razorpay_webhook",
            })
            .eq("id", paymentRow.id);

          await supabase
            .from("registrations")
            .update({ payment_status: "failed" })
            .eq("id", paymentRow.registration_id)
            .neq("payment_status", "paid");
        }
      }
    } else if (
      parsedBody.event === "refund.processed" ||
      parsedBody.event === "refund.created"
    ) {
      if (paymentId) {
        const { data: paymentRow } = await supabase
          .from("payments")
          .select("id, registration_id")
          .eq("razorpay_payment_id", paymentId)
          .maybeSingle();

        if (paymentRow) {
          targetRegistrationId = paymentRow.registration_id;
          await supabase
            .from("payments")
            .update({
              status: "refunded",
              verified_by: "razorpay_webhook",
            })
            .eq("id", paymentRow.id);

          await supabase
            .from("registrations")
            .update({
              payment_status: "refunded",
              registration_status: "cancelled",
            })
            .eq("id", paymentRow.registration_id);
        }
      }
    }

    await supabase
      .from("razorpay_webhook_events")
      .update({
        processing_status: "processed",
        processed_at: new Date().toISOString(),
      })
      .eq("event_id", eventId);

    if (targetRegistrationId) {
      await syncMasterExcelWorkbook(targetRegistrationId);
      if (
        parsedBody.event === "payment.captured" ||
        parsedBody.event === "order.paid"
      ) {
        await syncRegistrationToGoogleForm(targetRegistrationId);
      }
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Webhook processing error";
    await supabase
      .from("razorpay_webhook_events")
      .update({
        processing_status: "failed",
        error_message: message.slice(0, 400),
      })
      .eq("event_id", eventId);

    return NextResponse.json(
      { ok: false, error: "Webhook processing failed." },
      { status: 500 }
    );
  }
}
