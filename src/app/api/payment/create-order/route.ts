import { NextResponse } from "next/server";
import { z } from "zod";
import { getRazorpayConfig } from "@/lib/env";
import { createRazorpayOrder } from "@/lib/razorpay";
import {
  hasAuthorizedCheckoutAccess,
  verifySameOriginRequest,
} from "@/lib/security";
import { getSupabaseAdminClient } from "@/lib/supabase/admin";

export const runtime = "nodejs";

const createOrderSchema = z.object({
  registrationCode: z.string().trim().min(5).max(32),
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

  const parsed = createOrderSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: "Invalid payment order request." },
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
  const { data: reg, error: regError } = await supabase
    .from("registrations")
    .select(
      `
      id,
      registration_code,
      learning_mode,
      board,
      standard,
      course_fee_paise,
      discount_paise,
      final_amount_paise,
      payment_status,
      razorpay_order_id,
      students (
        student_name,
        student_phone,
        email
      )
    `
    )
    .eq("registration_code", registrationCode)
    .maybeSingle();

  if (regError || !reg) {
    return NextResponse.json(
      { ok: false, error: "Registration not found." },
      { status: 404 }
    );
  }

  if (reg.payment_status === "paid") {
    return NextResponse.json(
      { ok: false, error: "Admission fee has already been paid." },
      { status: 409 }
    );
  }

  if (
    reg.course_fee_paise === null ||
    reg.final_amount_paise === null ||
    reg.final_amount_paise <= 0
  ) {
    return NextResponse.json(
      {
        ok: false,
        error:
          "Home tuition fee is still pending discussion with the academy. Online payment is not enabled yet.",
      },
      { status: 400 }
    );
  }

  // Independently recalculate payable integer paise on the server
  const expectedAmountPaise = reg.course_fee_paise - (reg.discount_paise || 0);
  if (
    expectedAmountPaise <= 0 ||
    expectedAmountPaise !== reg.final_amount_paise
  ) {
    return NextResponse.json(
      { ok: false, error: "Payable amount mismatch detected." },
      { status: 400 }
    );
  }

  const { keyId } = getRazorpayConfig();
  const student = reg.students as unknown as {
    student_name: string;
    student_phone: string;
    email: string | null;
  } | null;

  // Reuse existing unpaid pending order if the exact payable amount matches
  if (reg.razorpay_order_id) {
    const { data: existingOrder } = await supabase
      .from("payments")
      .select("razorpay_order_id, amount_paise, status")
      .eq("razorpay_order_id", reg.razorpay_order_id)
      .eq("registration_id", reg.id)
      .maybeSingle();

    if (
      existingOrder &&
      existingOrder.status === "pending" &&
      existingOrder.amount_paise === expectedAmountPaise
    ) {
      return NextResponse.json({
        ok: true,
        orderId: existingOrder.razorpay_order_id,
        amountPaise: existingOrder.amount_paise,
        currency: "INR",
        keyId,
        prefill: {
          name: student?.student_name || "",
          email: student?.email || "",
          contact: student?.student_phone || "",
        },
      });
    }
  }

  try {
    const order = await createRazorpayOrder({
      amountPaise: expectedAmountPaise,
      receipt: reg.registration_code,
      notes: {
        registration_id: reg.id,
        registration_code: reg.registration_code,
        learning_mode: reg.learning_mode,
        board: reg.board,
        standard: reg.standard,
      },
    });

    const { error: paymentInsertError } = await supabase.from("payments").insert({
      registration_id: reg.id,
      razorpay_order_id: order.id,
      amount_paise: expectedAmountPaise,
      currency: "INR",
      status: "pending",
    });

    if (paymentInsertError) {
      throw new Error(paymentInsertError.message);
    }

    await supabase
      .from("registrations")
      .update({ razorpay_order_id: order.id })
      .eq("id", reg.id);

    return NextResponse.json({
      ok: true,
      orderId: order.id,
      amountPaise: expectedAmountPaise,
      currency: "INR",
      keyId,
      prefill: {
        name: student?.student_name || "",
        email: student?.email || "",
        contact: student?.student_phone || "",
      },
    });
  } catch (err) {
    console.error("Razorpay order creation failed:", err);
    return NextResponse.json(
      {
        ok: false,
        error: "Unable to initialize Razorpay order. Please try again.",
      },
      { status: 502 }
    );
  }
}
