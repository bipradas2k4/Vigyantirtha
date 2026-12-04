import { NextResponse } from "next/server";
import { z } from "zod";
import { getVerifiedAdminSession, writeAdminAuditLog } from "@/lib/admin-auth";
import {
  buildStudentExcelBuffer,
  type ExcelRegistrationRow,
} from "@/lib/excel";
import { getClientIp } from "@/lib/security";
import { getSupabaseAdminClient } from "@/lib/supabase/admin";

export const runtime = "nodejs";

export async function GET(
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

  const { id } = await context.params;
  if (!z.string().uuid().safeParse(id).success) {
    return NextResponse.json(
      { ok: false, error: "Invalid registration ID." },
      { status: 400 }
    );
  }

  const supabase = getSupabaseAdminClient();
  const { data: row, error } = await supabase
    .from("registrations")
    .select(
      `
      id,
      registration_code,
      board,
      standard,
      selected_subjects,
      learning_mode,
      city,
      locality,
      address,
      pin_code,
      course_fee_paise,
      coupon_code,
      discount_paise,
      final_amount_paise,
      payment_status,
      created_at,
      students (
        student_name,
        parent_name,
        student_phone,
        parent_phone,
        email,
        school_name
      )
    `
    )
    .eq("id", id)
    .maybeSingle();

  if (error || !row) {
    return NextResponse.json(
      { ok: false, error: "Registration not found." },
      { status: 404 }
    );
  }

  const typedRow = row as unknown as ExcelRegistrationRow;
  const buffer = await buildStudentExcelBuffer([typedRow]);

  await writeAdminAuditLog({
    adminUserId: session.userId,
    action: "individual_registration_downloaded",
    targetType: "registration",
    targetId: typedRow.registration_code,
    ipAddress: getClientIp(request),
    userAgent: request.headers.get("user-agent"),
  });

  return new NextResponse(new Uint8Array(buffer), {
    status: 200,
    headers: {
      "Content-Type":
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": `attachment; filename="${typedRow.registration_code}.xlsx"`,
      "Cache-Control": "no-store",
    },
  });
}
