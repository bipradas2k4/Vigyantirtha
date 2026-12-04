import ExcelJS from "exceljs";
import { describe, expect, it, vi } from "vitest";
import { buildStudentExcelBuffer } from "@/lib/excel";

vi.mock("server-only", () => ({}));

describe("Excel Workbook Export", () => {
  it("generates a valid .xlsx workbook with all 19 columns and sanitizes formula injection", async () => {
    const buffer = await buildStudentExcelBuffer([
      {
        id: "11111111-1111-1111-1111-111111111111",
        registration_code: "VT2026-TEST0001",
        board: "CBSE",
        standard: "Class 10",
        selected_subjects: ["Science", "Mathematics"],
        learning_mode: "online",
        city: "Krishnanagar",
        locality: null,
        address: null,
        pin_code: null,
        course_fee_paise: 49900,
        coupon_code: "VT05",
        discount_paise: 2495,
        final_amount_paise: 47405,
        payment_status: "paid",
        created_at: "2026-12-04T06:00:00.000Z",
        students: {
          student_name: "=CMD('calc')",
          parent_name: "Anirban Sen",
          student_phone: "9876543210",
          parent_phone: "9830011223",
          email: "sen@example.com",
          school_name: "Krishnanagar Collegiate School",
        },
      },
      {
        id: "22222222-2222-2222-2222-222222222222",
        registration_code: "VT2026-TEST0002",
        board: "ICSE",
        standard: "Class 5",
        selected_subjects: ["All subjects except Bengali"],
        learning_mode: "offline",
        city: "Shantipur",
        locality: "Babla",
        address: "10 College Road",
        pin_code: "741404",
        course_fee_paise: null,
        coupon_code: null,
        discount_paise: 0,
        final_amount_paise: null,
        payment_status: "pending",
        created_at: "2026-12-04T07:00:00.000Z",
        students: {
          student_name: "Riya Das",
          parent_name: "Tapas Das",
          student_phone: "9123456789",
          parent_phone: "9123456780",
          email: null,
          school_name: "St. Xavier School",
        },
      },
    ]);

    const wb = new ExcelJS.Workbook();
    await wb.xlsx.load(buffer as unknown as Parameters<typeof wb.xlsx.load>[0]);
    const sheet = wb.getWorksheet("Student Registrations");
    expect(sheet).toBeDefined();

    const headers = sheet!.getRow(1).values as Array<string | undefined>;
    expect(headers.slice(1)).toEqual([
      "Registration ID",
      "Student Name",
      "Parent Name",
      "Student Phone",
      "Parent Phone",
      "Email",
      "School",
      "Board",
      "Standard",
      "Subjects",
      "Online / Offline",
      "City",
      "Address",
      "Course Fee",
      "Coupon Code",
      "Discount",
      "Final Amount",
      "Payment Status",
      "Registration Date",
    ]);

    const row1 = sheet!.getRow(2).values as Array<string | undefined>;
    expect(row1[1]).toBe("VT2026-TEST0001");
    expect(row1[2]).toBe("'=CMD('calc')"); // formula neutralized
    expect(row1[14]).toBe("499.00");
    expect(row1[15]).toBe("VT05");
    expect(row1[16]).toBe("24.95");
    expect(row1[17]).toBe("474.05");
    expect(row1[18]).toBe("PAID");

    const row2 = sheet!.getRow(3).values as Array<string | undefined>;
    expect(row2[1]).toBe("VT2026-TEST0002");
    expect(row2[11]).toBe("Offline Home Tuition");
    expect(row2[14]).toBe("To Be Discussed");
    expect(row2[17]).toBe("To Be Discussed");
  });
});
