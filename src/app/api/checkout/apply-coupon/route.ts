import { NextResponse } from "next/server";
import { z } from "zod";
import { UNIVERSAL_ONLINE_COUPON } from "@/lib/curriculum";
import { syncMasterExcelWorkbook } from "@/lib/excel";
import {
  hasAuthorizedCheckoutAccess,
  verifySameOriginRequest,
} from "@/lib/security";
import { getSupabaseAdminClient } from "@/lib/supabase/admin";

export const runtime = "nodejs";

const applyCouponSchema = z.object({
  registrationCode: z.string().trim().min(5).max(32),
  couponCode: z
    .string()
    .trim()
    .min(2, "Please enter a coupon code.")
    .max(32, "Invalid coupon code."),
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

  const parsed = applyCouponSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        ok: false,
        error: parsed.error.issues[0]?.message || "Invalid coupon request.",
      },
      { status: 400 }
    );
  }

  const { registrationCode, couponCode, accessToken } = parsed.data;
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

  if (couponCode.trim().toUpperCase() !== UNIVERSAL_ONLINE_COUPON) {
    return NextResponse.json(
      {
        ok: false,
        error: "Invalid coupon code. Only VT05 (5% OFF) is valid for online classes.",
      },
      { status: 400 }
    );
  }

  const supabase = getSupabaseAdminClient();
  const { data: reg, error: regError } = await supabase
    .from("registrations")
    .select("id")
    .eq("registration_code", registrationCode)
    .maybeSingle();

  if (regError || !reg) {
    return NextResponse.json(
      { ok: false, error: "Registration not found." },
      { status: 404 }
    );
  }

  const { data: rpcRows, error: rpcError } = await supabase.rpc(
    "apply_coupon_atomic",
    {
      p_registration_id: reg.id,
      p_coupon_code: couponCode,
    }
  );

  if (rpcError || !rpcRows || rpcRows.length === 0) {
    console.error("Coupon RPC error:", rpcError?.message);
    return NextResponse.json(
      { ok: false, error: "Could not validate coupon. Please try again." },
      { status: 500 }
    );
  }

  const result = rpcRows[0] as {
    ok: boolean;
    error_message: string | null;
    coupon_code: string | null;
    course_fee_paise: number | null;
    discount_paise: number | null;
    final_amount_paise: number | null;
  };

  if (!result.ok) {
    return NextResponse.json(
      {
        ok: false,
        error: result.error_message || "Coupon could not be applied.",
      },
      { status: 400 }
    );
  }

  await syncMasterExcelWorkbook(reg.id);

  return NextResponse.json({
    ok: true,
    couponCode: result.coupon_code,
    courseFeePaise: result.course_fee_paise,
    discountPaise: result.discount_paise,
    finalAmountPaise: result.final_amount_paise,
  });
}
