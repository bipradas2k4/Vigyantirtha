import { describe, expect, it, vi } from "vitest";
import { buildGoogleFormFields } from "@/lib/google-form";

vi.mock("server-only", () => ({}));

describe("Google Form Field Mapping", () => {
  it("maps paid registration, student, coupon VT05, and Razorpay IDs accurately", () => {
    const fields = buildGoogleFormFields({
      id: "11111111-1111-1111-1111-111111111111",
      registration_code: "VT2026-GFORM001",
      board: "CBSE",
      standard: "Class 10",
      selected_subjects: ["Science", "Mathematics"],
      learning_mode: "online",
      service_region: "Nadia District, West Bengal",
      city: "Krishnanagar",
      locality: null,
      address: null,
      pin_code: null,
      preferred_timing: "Evening (5:00 PM - 7:00 PM)",
      preferred_days: ["Mon - Wed - Fri"],
      previous_performance: "92%",
      additional_message: "Needs board exam practice",
      course_fee_paise: 49900,
      coupon_code: "VT05",
      discount_paise: 2495,
      final_amount_paise: 47405,
      payment_status: "paid",
      razorpay_order_id: "order_test_001",
      razorpay_payment_id: "pay_test_001",
      google_form_sync_status: "pending",
      created_at: "2026-12-04T09:00:00.000Z",
      students: {
        student_name: "Anirudh Sen",
        date_of_birth: "2011-03-15",
        gender: "Male",
        student_phone: "9876543210",
        parent_name: "Debashis Sen",
        parent_phone: "9830011223",
        email: "anirudh@example.com",
        school_name: "Krishnanagar High School",
      },
    });

    expect(fields["Registration ID"]).toBe("VT2026-GFORM001");
    expect(fields["Student Name"]).toBe("Anirudh Sen");
    expect(fields["Education Board"]).toBe("CBSE");
    expect(fields["Current Standard / Class"]).toBe("Class 10");
    expect(fields["Course Fee (INR)"]).toBe("499.00");
    expect(fields["Coupon Code"]).toBe("VT05");
    expect(fields["Discount (INR)"]).toBe("24.95");
    expect(fields["Final Paid Amount (INR)"]).toBe("474.05");
    expect(fields["Payment Status"]).toBe("PAID");
    expect(fields["Razorpay Payment ID"]).toBe("pay_test_001");
    expect(fields["Razorpay Order ID"]).toBe("order_test_001");
  });
});
