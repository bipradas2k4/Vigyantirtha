import { NextResponse } from "next/server";
import { z } from "zod";
import {
  getVerifiedAdminSession,
  verifyAdminCsrf,
  writeAdminAuditLog,
} from "@/lib/admin-auth";
import { syncMasterExcelWorkbook } from "@/lib/excel";
import { getClientIp } from "@/lib/security";
import { getSupabaseAdminClient } from "@/lib/supabase/admin";

export const runtime = "nodejs";

const updateRegistrationSchema = z.object({
  assignedFeeRupees: z
    .number()
    .positive("Fee must be greater than ₹0.")
    .max(200000, "Fee exceeds valid range.")
    .optional(),
  registrationStatus: z
    .enum([
      "pending_payment",
      "fee_discussion_pending",
      "confirmed",
      "cancelled",
    ])
    .optional(),
});

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getVerifiedAdminSession();
  if (!session) {
    return NextResponse.json(
      { ok: false, error: "Unauthorized." },
      { status: 401 }
    );
  }

  if (!(await verifyAdminCsrf(request))) {
    return NextResponse.json(
      { ok: false, error: "Invalid CSRF token or request origin." },
      { status: 403 }
    );
  }

  const { id } = await context.params;
  if (!z.string().uuid().safeParse(id).success) {
    return NextResponse.json(
      { ok: false, error: "Invalid registration ID." },
      { status: 400 }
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

  const parsed = updateRegistrationSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        ok: false,
        error: parsed.error.issues[0]?.message || "Invalid update payload.",
      },
      { status: 400 }
    );
  }

  const supabase = getSupabaseAdminClient();
  const { data: existing, error: fetchError } = await supabase
    .from("registrations")
    .select(
      "id, registration_code, learning_mode, payment_status, course_fee_paise, discount_paise, registration_status"
    )
    .eq("id", id)
    .maybeSingle();

  if (fetchError || !existing) {
    return NextResponse.json(
      { ok: false, error: "Registration not found." },
      { status: 404 }
    );
  }

  const updates: Record<string, unknown> = {};

  if (parsed.data.assignedFeeRupees !== undefined) {
    if (existing.learning_mode !== "offline") {
      return NextResponse.json(
        {
          ok: false,
          error: "Custom tuition fees can only be assigned for offline home tuition.",
        },
        { status: 400 }
      );
    }
    if (existing.payment_status === "paid") {
      return NextResponse.json(
        {
          ok: false,
          error: "Cannot change fee after payment has been completed.",
        },
        { status: 409 }
      );
    }

    const feePaise = Math.round(parsed.data.assignedFeeRupees * 100);
    const discountPaise = existing.discount_paise || 0;
    const finalPaise = Math.max(feePaise - discountPaise, 0);

    updates.course_fee_paise = feePaise;
    updates.final_amount_paise = finalPaise;
    updates.registration_status =
      parsed.data.registrationStatus || "pending_payment";
  } else if (parsed.data.registrationStatus) {
    updates.registration_status = parsed.data.registrationStatus;
  }

  if (Object.keys(updates).length === 0) {
    return NextResponse.json(
      { ok: false, error: "No updates specified." },
      { status: 400 }
    );
  }

  const { error: updateError } = await supabase
    .from("registrations")
    .update(updates)
    .eq("id", id);

  if (updateError) {
    console.error("Admin update registration error:", updateError.message);
    return NextResponse.json(
      { ok: false, error: "Could not update registration." },
      { status: 500 }
    );
  }

  await writeAdminAuditLog({
    adminUserId: session.userId,
    action:
      parsed.data.assignedFeeRupees !== undefined
        ? "offline_fee_assigned"
        : "registration_status_updated",
    targetType: "registration",
    targetId: existing.registration_code,
    ipAddress: getClientIp(request),
    userAgent: request.headers.get("user-agent"),
    metadata: updates,
  });

  await syncMasterExcelWorkbook(id);

  return NextResponse.json({ ok: true });
}
