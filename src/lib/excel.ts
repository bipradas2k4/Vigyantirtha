import "server-only";
import crypto from "crypto";
import ExcelJS from "exceljs";
import { getSupabaseAdminClient } from "@/lib/supabase/admin";

export const EXCEL_BUCKET = "student-exports";
export const EXCEL_MASTER_PATH = "latest/vigyantirtha-students.xlsx";

export interface ExcelRegistrationRow {
  id: string;
  registration_code: string;
  board: string;
  standard: string;
  selected_subjects: string[];
  learning_mode: "online" | "offline";
  city: string | null;
  locality: string | null;
  address: string | null;
  pin_code: string | null;
  course_fee_paise: number | null;
  coupon_code: string | null;
  discount_paise: number;
  final_amount_paise: number | null;
  payment_status: string;
  created_at: string;
  students: {
    student_name: string;
    parent_name: string;
    student_phone: string;
    parent_phone: string;
    email: string | null;
    school_name: string;
  } | null;
}

function sanitizeSpreadsheetCell(value: string | null | undefined): string {
  if (!value) return "";
  const str = String(value);
  // Neutralize spreadsheet formula injection vectors
  if (/^[=+\-@\t\r]/.test(str)) {
    return `'${str}`;
  }
  return str;
}

function formatAmountOrDiscussable(paise: number | null | undefined): string {
  if (paise === null || paise === undefined) {
    return "To Be Discussed";
  }
  return (paise / 100).toFixed(2);
}

export async function buildStudentExcelBuffer(
  rows: ExcelRegistrationRow[]
): Promise<Buffer> {
  const workbook = new ExcelJS.Workbook();
  workbook.creator = "Vigyan Tirtha Science Academy";
  workbook.created = new Date();

  const sheet = workbook.addWorksheet("Student Registrations", {
    views: [{ state: "frozen", ySplit: 1 }],
  });

  sheet.columns = [
    { header: "Registration ID", key: "registrationId", width: 20 },
    { header: "Student Name", key: "studentName", width: 24 },
    { header: "Parent Name", key: "parentName", width: 24 },
    { header: "Student Phone", key: "studentPhone", width: 16 },
    { header: "Parent Phone", key: "parentPhone", width: 16 },
    { header: "Email", key: "email", width: 28 },
    { header: "School", key: "school", width: 28 },
    { header: "Board", key: "board", width: 10 },
    { header: "Standard", key: "standard", width: 12 },
    { header: "Subjects", key: "subjects", width: 32 },
    { header: "Online / Offline", key: "mode", width: 18 },
    { header: "City", key: "city", width: 18 },
    { header: "Address", key: "address", width: 36 },
    { header: "Course Fee", key: "courseFee", width: 16 },
    { header: "Coupon Code", key: "couponCode", width: 14 },
    { header: "Discount", key: "discount", width: 14 },
    { header: "Final Amount", key: "finalAmount", width: 16 },
    { header: "Payment Status", key: "paymentStatus", width: 16 },
    { header: "Registration Date", key: "registrationDate", width: 22 },
  ];

  const headerRow = sheet.getRow(1);
  headerRow.font = { bold: true, color: { argb: "FFFFFFFF" }, size: 11 };
  headerRow.fill = {
    type: "pattern",
    pattern: "solid",
    fgColor: { argb: "FF14253D" },
  };
  headerRow.alignment = { vertical: "middle", horizontal: "left" };
  headerRow.height = 24;

  for (const row of rows) {
    const student = row.students;
    const isOnline = row.learning_mode === "online";
    const cityDisplay = isOnline
      ? row.city || "Nadia District"
      : "Shantipur, West Bengal";
    const addressDisplay = isOnline
      ? `${row.city || ""}, Nadia District, West Bengal`
      : [row.locality, row.address, row.pin_code ? `PIN ${row.pin_code}` : ""]
          .filter(Boolean)
          .join(", ");

    const regDate = new Date(row.created_at).toLocaleString("en-IN", {
      timeZone: "Asia/Kolkata",
      dateStyle: "medium",
      timeStyle: "short",
    });

    sheet.addRow({
      registrationId: sanitizeSpreadsheetCell(row.registration_code),
      studentName: sanitizeSpreadsheetCell(student?.student_name),
      parentName: sanitizeSpreadsheetCell(student?.parent_name),
      studentPhone: sanitizeSpreadsheetCell(student?.student_phone),
      parentPhone: sanitizeSpreadsheetCell(student?.parent_phone),
      email: sanitizeSpreadsheetCell(student?.email || ""),
      school: sanitizeSpreadsheetCell(student?.school_name),
      board: sanitizeSpreadsheetCell(row.board),
      standard: sanitizeSpreadsheetCell(row.standard),
      subjects: sanitizeSpreadsheetCell((row.selected_subjects || []).join(", ")),
      mode: isOnline ? "Online Classes" : "Offline Home Tuition",
      city: sanitizeSpreadsheetCell(cityDisplay),
      address: sanitizeSpreadsheetCell(addressDisplay),
      courseFee: formatAmountOrDiscussable(row.course_fee_paise),
      couponCode: sanitizeSpreadsheetCell(row.coupon_code || ""),
      discount:
        row.course_fee_paise !== null
          ? ((row.discount_paise || 0) / 100).toFixed(2)
          : "0.00",
      finalAmount: formatAmountOrDiscussable(row.final_amount_paise),
      paymentStatus: sanitizeSpreadsheetCell(row.payment_status.toUpperCase()),
      registrationDate: sanitizeSpreadsheetCell(regDate),
    });
  }

  sheet.eachRow((excelRow, rowNumber) => {
    if (rowNumber > 1) {
      excelRow.alignment = { vertical: "middle", wrapText: true };
      if (rowNumber % 2 === 0) {
        excelRow.fill = {
          type: "pattern",
          pattern: "solid",
          fgColor: { argb: "FFFFF8F0" },
        };
      }
    }
  });

  const arrayBuffer = await workbook.xlsx.writeBuffer();
  return Buffer.from(arrayBuffer);
}

async function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Safely regenerates the master Excel workbook from Supabase and uploads it
 * to the private `student-exports` Storage bucket under a concurrency lock.
 * Never throws out of registration submission; records failures for admin retry.
 */
export async function syncMasterExcelWorkbook(
  triggerRegistrationId?: string
): Promise<{ ok: boolean; count: number; error?: string }> {
  const supabase = getSupabaseAdminClient();
  const lockOwner = crypto.randomUUID();
  let acquired = false;

  try {
    for (let attempt = 0; attempt < 6; attempt++) {
      const { data, error } = await supabase.rpc("acquire_excel_export_lock", {
        p_owner: lockOwner,
        p_ttl_seconds: 45,
      });
      if (!error && data === true) {
        acquired = true;
        break;
      }
      await sleep(450 + attempt * 200);
    }

    if (!acquired) {
      const message = "Concurrent Excel export lock busy; queued for admin retry.";
      if (triggerRegistrationId) {
        await supabase
          .from("registrations")
          .update({ excel_sync_status: "failed", excel_last_error: message })
          .eq("id", triggerRegistrationId);
      }
      return { ok: false, count: 0, error: message };
    }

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
      throw new Error(`Failed to fetch registrations: ${fetchError.message}`);
    }

    const typedRows = (rows || []) as unknown as ExcelRegistrationRow[];
    const buffer = await buildStudentExcelBuffer(typedRows);

    const { error: uploadError } = await supabase.storage
      .from(EXCEL_BUCKET)
      .upload(EXCEL_MASTER_PATH, buffer, {
        contentType:
          "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        upsert: true,
        cacheControl: "0",
      });

    if (uploadError) {
      throw new Error(`Storage upload failed: ${uploadError.message}`);
    }

    const nowIso = new Date().toISOString();
    await supabase
      .from("registrations")
      .update({
        excel_sync_status: "synced",
        excel_last_error: null,
        excel_synced_at: nowIso,
      })
      .neq("excel_sync_status", "synced");

    if (triggerRegistrationId) {
      await supabase
        .from("registrations")
        .update({
          excel_sync_status: "synced",
          excel_last_error: null,
          excel_synced_at: nowIso,
        })
        .eq("id", triggerRegistrationId);
    }

    return { ok: true, count: typedRows.length };
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Unknown Excel sync failure";

    if (triggerRegistrationId) {
      await supabase
        .from("registrations")
        .update({
          excel_sync_status: "failed",
          excel_last_error: message.slice(0, 400),
        })
        .eq("id", triggerRegistrationId);
    }

    await supabase.from("admin_audit_logs").insert({
      action: "excel_sync_failed",
      target_type: "registration",
      target_id: triggerRegistrationId || "master",
      metadata: { error: message.slice(0, 400) },
    });

    return { ok: false, count: 0, error: message };
  } finally {
    if (acquired) {
      await supabase.rpc("release_excel_export_lock", { p_owner: lockOwner });
    }
  }
}
