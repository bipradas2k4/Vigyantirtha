import { NextResponse } from "next/server";
import { getVerifiedAdminSession, writeAdminAuditLog } from "@/lib/admin-auth";
import {
  buildStudentExcelBuffer,
  EXCEL_BUCKET,
  EXCEL_MASTER_PATH,
  type ExcelRegistrationRow,
  syncMasterExcelWorkbook,
} from "@/lib/excel";
import { getClientIp } from "@/lib/security";
import { getSupabaseAdminClient } from "@/lib/supabase/admin";

export const runtime = "nodejs";

export async function GET(request: Request) {
  const session = await getVerifiedAdminSession();
  if (!session) {
    return NextResponse.json(
      { ok: false, error: "Unauthorized." },
      { status: 401 }
    );
  }

  const url = new URL(request.url);
  const q = (url.searchParams.get("q") || "").trim().toLowerCase();
  const board = (url.searchParams.get("board") || "").trim();
  const standard = (url.searchParams.get("standard") || "").trim();
  const mode = (url.searchParams.get("learningMode") || "").trim();
  const paymentStatus = (url.searchParams.get("paymentStatus") || "").trim();
  const hasFilters = Boolean(q || board || standard || mode || paymentStatus);

  const supabase = getSupabaseAdminClient();

  if (!hasFilters) {
    // Master workbook download from private Storage bucket (auto-generate if absent)
    let { data: blob, error } = await supabase.storage
      .from(EXCEL_BUCKET)
      .download(EXCEL_MASTER_PATH);

    if (error || !blob) {
      await syncMasterExcelWorkbook();
      const retry = await supabase.storage
        .from(EXCEL_BUCKET)
        .download(EXCEL_MASTER_PATH);
      blob = retry.data;
      error = retry.error;
    }

    if (error || !blob) {
      return NextResponse.json(
        { ok: false, error: "Could not retrieve student Excel workbook." },
        { status: 500 }
      );
    }

    const arrayBuffer = await blob.arrayBuffer();

    await writeAdminAuditLog({
      adminUserId: session.userId,
      action: "master_excel_downloaded",
      ipAddress: getClientIp(request),
      userAgent: request.headers.get("user-agent"),
    });

    return new NextResponse(new Uint8Array(arrayBuffer), {
      status: 200,
      headers: {
        "Content-Type":
          "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        "Content-Disposition":
          'attachment; filename="vigyantirtha-students.xlsx"',
        "Cache-Control": "no-store",
      },
    });
  }

  // Filtered Excel export built dynamically from Supabase
  const { data: rows, error: fetchError } = await supabase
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
    .order("created_at", { ascending: false });

  if (fetchError) {
    return NextResponse.json(
      { ok: false, error: "Could not generate filtered Excel export." },
      { status: 500 }
    );
  }

  const typedRows = ((rows || []) as unknown as ExcelRegistrationRow[]).filter(
    (r) => {
      if (board && r.board !== board) return false;
      if (standard && r.standard !== standard) return false;
      if (mode && r.learning_mode !== mode) return false;
      if (paymentStatus && r.payment_status !== paymentStatus) return false;
      if (q) {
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
        if (!haystack.includes(q)) return false;
      }
      return true;
    }
  );

  const buffer = await buildStudentExcelBuffer(typedRows);

  await writeAdminAuditLog({
    adminUserId: session.userId,
    action: "filtered_excel_downloaded",
    ipAddress: getClientIp(request),
    userAgent: request.headers.get("user-agent"),
    metadata: { count: typedRows.length, board, standard, mode, paymentStatus },
  });

  return new NextResponse(new Uint8Array(buffer), {
    status: 200,
    headers: {
      "Content-Type":
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition":
        'attachment; filename="vigyantirtha-students-filtered.xlsx"',
      "Cache-Control": "no-store",
    },
  });
}
