import crypto from "crypto";
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

// Shared in-memory state mimicking Supabase + Razorpay
const db = {
  students: [] as Array<Record<string, unknown>>,
  registrations: [] as Array<Record<string, unknown>>,
  payments: [] as Array<Record<string, unknown>>,
  couponRedemptions: [] as Array<Record<string, unknown>>,
  webhookEvents: [] as Array<Record<string, unknown>>,
  auditLogs: [] as Array<Record<string, unknown>>,
  rateLimits: new Map<
    string,
    { attempts: number; windowStart: number; blockedUntil: number }
  >(),
  adminProfiles: [
    {
      id: "admin-uuid-1",
      display_name: "Bipra Das",
      username: "bipradas",
      role: "admin",
      is_active: true,
    },
  ],
  excelUploadShouldFail: false,
  storageFiles: new Map<string, Uint8Array>(),
};

let currentCookieVal: string | undefined;
let currentAdminCsrf: string | undefined;
let currentAuthUser: {
  id: string;
  email: string;
  app_metadata: Record<string, unknown>;
} | null = null;

vi.mock("next/headers", () => ({
  cookies: async () => ({
    get: (name: string) => {
      if (name === "vt_checkout_access" && currentCookieVal) {
        return { value: currentCookieVal };
      }
      if (name === "vt_admin_csrf" && currentAdminCsrf) {
        return { value: currentAdminCsrf };
      }
      return undefined;
    },
    getAll: () => [],
    set: () => {},
  }),
}));

function buildQueryBuilder(table: string) {
  const filters: Array<(row: Record<string, unknown>) => boolean> = [];
  let pendingUpdate: Record<string, unknown> | null = null;
  let pendingInsert: unknown = null;
  let isSingle = false;
  let isMaybeSingle = false;

  const exec = async () => {
    const getList = (): Array<Record<string, unknown>> => {
      if (table === "students") return db.students;
      if (table === "registrations") return db.registrations;
      if (table === "payments") return db.payments;
      if (table === "admin_profiles") return db.adminProfiles;
      if (table === "admin_audit_logs") return db.auditLogs;
      if (table === "razorpay_webhook_events") return db.webhookEvents;
      return [];
    };

    const list = getList();

    if (pendingInsert !== null) {
      const items = Array.isArray(pendingInsert)
        ? pendingInsert
        : [pendingInsert];
      const inserted: Array<Record<string, unknown>> = [];
      for (const rawItem of items) {
        const item = { ...(rawItem as Record<string, unknown>) };
        if (table === "razorpay_webhook_events") {
          const dup = list.find((r) => r.event_id === item.event_id);
          if (dup) {
            return {
              data: null,
              error: { code: "23505", message: "duplicate event_id" },
            };
          }
        }
        if (!item.id) item.id = crypto.randomUUID();
        if (!item.created_at) item.created_at = new Date().toISOString();
        list.push(item);
        inserted.push(item);
      }
      return {
        data: isSingle || isMaybeSingle ? inserted[0] : inserted,
        error: null,
      };
    }

    const matched = list.filter((row) => filters.every((fn) => fn(row)));

    if (pendingUpdate !== null) {
      for (const row of matched) {
        Object.assign(row, pendingUpdate);
      }
      return { data: matched, error: null };
    }

    // Hydrate relations for registrations
    const hydrated = matched.map((row) => {
      if (table !== "registrations") return row;
      return {
        ...row,
        students: db.students.find((s) => s.id === row.student_id) || null,
        payments: db.payments.filter((p) => p.registration_id === row.id),
      };
    });

    if (isSingle || isMaybeSingle) {
      return { data: hydrated[0] || null, error: null };
    }
    return { data: hydrated, error: null };
  };

  const builder = {
    select: () => builder,
    insert: (payload: unknown) => {
      pendingInsert = payload;
      return builder;
    },
    update: (payload: Record<string, unknown>) => {
      pendingUpdate = payload;
      return builder;
    },
    delete: () => builder,
    eq: (col: string, val: unknown) => {
      filters.push((row) => row[col] === val);
      return builder;
    },
    neq: (col: string, val: unknown) => {
      filters.push((row) => row[col] !== val);
      return builder;
    },
    order: () => builder,
    limit: () => builder,
    single: () => {
      isSingle = true;
      return exec();
    },
    maybeSingle: () => {
      isMaybeSingle = true;
      return exec();
    },
    then: (
      onFulfilled?: (value: unknown) => unknown,
      onRejected?: (reason: unknown) => unknown
    ) => exec().then(onFulfilled, onRejected),
  };
  return builder;
}

vi.mock("@/lib/supabase/admin", () => ({
  getSupabaseAdminClient: () => ({
    from: (table: string) => buildQueryBuilder(table),
    storage: {
      from: () => ({
        upload: async (path: string, buf: Buffer) => {
          if (db.excelUploadShouldFail) {
            return { error: { message: "Simulated storage outage" } };
          }
          db.storageFiles.set(path, new Uint8Array(buf));
          return { error: null };
        },
        download: async (path: string) => {
          const data = db.storageFiles.get(path);
          if (!data) return { data: null, error: { message: "Not found" } };
          return {
            data: new Blob([Uint8Array.from(data)]),
            error: null,
          };
        },
      }),
    },
    rpc: async (fn: string, args: Record<string, unknown>) => {
      if (fn === "acquire_excel_export_lock") return { data: true, error: null };
      if (fn === "release_excel_export_lock") return { data: true, error: null };
      if (fn === "apply_coupon_atomic") {
        const reg = db.registrations.find(
          (r) => r.id === args.p_registration_id
        );
        if (!reg) {
          return {
            data: [{ ok: false, error_message: "Registration not found." }],
            error: null,
          };
        }
        if (reg.coupon_code) {
          return {
            data: [
              {
                ok: false,
                error_message: "A coupon has already been applied to this registration.",
              },
            ],
            error: null,
          };
        }
        const normalized = String(args.p_coupon_code || "")
          .trim()
          .toUpperCase();
        if (normalized !== "VT05") {
          return {
            data: [
              { ok: false, error_message: "Invalid or inactive coupon code." },
            ],
            error: null,
          };
        }
        if (reg.learning_mode !== "online") {
          return {
            data: [
              {
                ok: false,
                error_message: "This coupon is only valid for online classes.",
              },
            ],
            error: null,
          };
        }
        const fee = Number(reg.course_fee_paise);
        const discount = Math.floor((fee * 5) / 100);
        const finalAmt = fee - discount;
        reg.coupon_code = "VT05";
        reg.discount_paise = discount;
        reg.final_amount_paise = finalAmt;
        db.couponRedemptions.push({
          registration_id: reg.id,
          coupon_code: "VT05",
        });
        return {
          data: [
            {
              ok: true,
              error_message: null,
              coupon_code: "VT05",
              course_fee_paise: fee,
              discount_paise: discount,
              final_amount_paise: finalAmt,
            },
          ],
          error: null,
        };
      }
      if (fn === "check_login_rate_limit") {
        const now = Date.now();
        const ipKey = `ip:${args.p_ip}`;
        const rec = db.rateLimits.get(ipKey);
        if (rec && rec.blockedUntil > now) {
          return {
            data: [
              {
                allowed: false,
                retry_after_seconds: Math.ceil((rec.blockedUntil - now) / 1000),
              },
            ],
            error: null,
          };
        }
        return { data: [{ allowed: true, retry_after_seconds: 0 }], error: null };
      }
      if (fn === "record_failed_login") {
        const now = Date.now();
        const ipKey = `ip:${args.p_ip}`;
        const rec = db.rateLimits.get(ipKey) || {
          attempts: 0,
          windowStart: now,
          blockedUntil: 0,
        };
        if (now - rec.windowStart > 60_000) {
          rec.attempts = 1;
          rec.windowStart = now;
          rec.blockedUntil = 0;
        } else {
          rec.attempts += 1;
          if (rec.attempts >= 5) {
            rec.blockedUntil = now + 60_000;
          }
        }
        db.rateLimits.set(ipKey, rec);
        return {
          data: [
            {
              blocked: rec.blockedUntil > now,
              retry_after_seconds: rec.blockedUntil > now ? 60 : 0,
              attempts: rec.attempts,
            },
          ],
          error: null,
        };
      }
      if (fn === "reset_login_rate_limit") {
        db.rateLimits.delete(`ip:${args.p_ip}`);
        return { data: null, error: null };
      }
      return { data: null, error: null };
    },
  }),
}));

vi.mock("@/lib/supabase/server", () => ({
  createSupabaseServerClient: async () => ({
    auth: {
      getUser: async () => ({ data: { user: currentAuthUser }, error: null }),
      signInWithPassword: async ({
        email,
        password,
      }: {
        email: string;
        password: string;
      }) => {
        if (
          email === "admin@vigyantirtha.test" &&
          password === "CorrectStrongPass!123"
        ) {
          currentAuthUser = {
            id: "admin-uuid-1",
            email,
            app_metadata: { role: "admin" },
          };
          return { data: { user: currentAuthUser }, error: null };
        }
        return { data: { user: null }, error: { message: "Invalid login" } };
      },
      signOut: async () => {
        currentAuthUser = null;
        return { error: null };
      },
      mfa: {
        listFactors: async () => ({ data: { totp: [] } }),
        getAuthenticatorAssuranceLevel: async () => ({
          data: { currentLevel: "aal1" },
        }),
      },
    },
  }),
}));

let mockPaymentStatus = "captured";
vi.mock("@/lib/razorpay", () => ({
  createRazorpayOrder: async ({ amountPaise }: { amountPaise: number }) => ({
    id: `order_${crypto.randomBytes(4).toString("hex")}`,
    amount: amountPaise,
    currency: "INR",
    status: "created",
  }),
  fetchRazorpayPayment: async (paymentId: string) => {
    const order = db.payments[db.payments.length - 1];
    return {
      id: paymentId,
      order_id: order?.razorpay_order_id,
      amount: order?.amount_paise,
      currency: "INR",
      status: mockPaymentStatus,
      method: "upi",
      error_description: mockPaymentStatus === "failed" ? "Bank declined" : null,
    };
  },
  fetchRazorpayOrder: async (orderId: string) => {
    const order = db.payments.find((p) => p.razorpay_order_id === orderId);
    return {
      id: orderId,
      amount: order?.amount_paise,
      amount_paid: mockPaymentStatus === "captured" ? order?.amount_paise : 0,
      status: mockPaymentStatus === "captured" ? "paid" : "attempted",
    };
  },
}));

process.env.NEXT_PUBLIC_SUPABASE_URL = "https://iervigjbzycmuifnjgdx.supabase.co";
process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY = "sb_publishable_test";
process.env.SUPABASE_SECRET_KEY = "sb_secret_test_key_32bytes_1234567890";
process.env.RAZORPAY_KEY_ID = "rzp_test_vigyantirtha";
process.env.RAZORPAY_KEY_SECRET = "rzp_test_secret_1234567890";
process.env.RAZORPAY_WEBHOOK_SECRET = "whsec_test_secret_1234567890";
process.env.ADMIN_AUTH_EMAIL = "admin@vigyantirtha.test";
process.env.ADMIN_LOGIN_USERNAME = "bipradas";
process.env.APP_BASE_URL = "https://vigyantirtha.vercel.app";
process.env.CHECKOUT_SESSION_SECRET = "checkout_secret_32_bytes_test_123456";

function makeReq(
  url: string,
  method: string,
  body?: unknown,
  headers: Record<string, string> = {}
) {
  return new Request(url, {
    method,
    headers: {
      "Content-Type": "application/json",
      origin: "https://vigyantirtha.vercel.app",
      "x-forwarded-for": "203.0.113.10",
      ...headers,
    },
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
}

describe("API Routes End-to-End Integration", () => {
  beforeEach(() => {
    db.students = [];
    db.registrations = [];
    db.payments = [];
    db.couponRedemptions = [];
    db.webhookEvents = [];
    db.auditLogs = [];
    db.rateLimits.clear();
    db.excelUploadShouldFail = false;
    db.storageFiles.clear();
    currentCookieVal = undefined;
    currentAdminCsrf = undefined;
    currentAuthUser = null;
    mockPaymentStatus = "captured";
  });

  it("registers an online student, applies VT05 once, prevents double coupon & amount tampering, and verifies Razorpay + webhook idempotency", async () => {
    const { POST: registerPost } = await import("@/app/api/registrations/route");
    const { POST: couponPost } = await import(
      "@/app/api/checkout/apply-coupon/route"
    );
    const { POST: createOrderPost } = await import(
      "@/app/api/payment/create-order/route"
    );
    const { POST: verifyPost } = await import("@/app/api/payment/verify/route");
    const { POST: webhookPost } = await import(
      "@/app/api/payment/webhook/route"
    );
    const { buildSignedCheckoutCookieValue } = await import("@/lib/security");

    // 1. Register online student
    const regRes = await registerPost(
      makeReq("https://vigyantirtha.vercel.app/api/registrations", "POST", {
        studentName: "Soham Ghosh",
        gender: "Male",
        studentPhone: "9876543210",
        parentName: "Partha Ghosh",
        parentPhone: "9830011223",
        email: "soham@example.com",
        schoolName: "Santipur Hindu High School",
        board: "CBSE",
        standard: "Class 10",
        selectedSubjects: ["Science", "Mathematics"],
        learningMode: "online",
        city: "Shantipur",
        preferredTiming: "Evening (5:00 PM - 7:00 PM)",
        preferredDays: ["Mon - Wed - Fri"],
        parentConsent: true,
        termsAccepted: true,
      })
    );
    expect(regRes.status).toBe(201);
    const regJson = (await regRes.json()) as {
      ok: boolean;
      registrationCode: string;
    };
    expect(regJson.ok).toBe(true);
    const code = regJson.registrationCode;
    currentCookieVal = buildSignedCheckoutCookieValue(code);
    expect(db.storageFiles.has("latest/vigyantirtha-students.xlsx")).toBe(true);

    // 2. Reject invalid coupon
    const badCoupon = await couponPost(
      makeReq(
        "https://vigyantirtha.vercel.app/api/checkout/apply-coupon",
        "POST",
        { registrationCode: code, couponCode: "FAKE99" }
      )
    );
    expect(badCoupon.status).toBe(400);

    // 3. Apply lowercase vt05 -> exact 5% OFF (₹474.05 = 47405 paise)
    const okCoupon = await couponPost(
      makeReq(
        "https://vigyantirtha.vercel.app/api/checkout/apply-coupon",
        "POST",
        { registrationCode: code, couponCode: "vt05", discountPaise: 49800 }
      )
    );
    expect(okCoupon.status).toBe(200);
    const couponJson = (await okCoupon.json()) as {
      discountPaise: number;
      finalAmountPaise: number;
    };
    expect(couponJson.discountPaise).toBe(2495);
    expect(couponJson.finalAmountPaise).toBe(47405);

    // 4. Reject repeated coupon application
    const repeatCoupon = await couponPost(
      makeReq(
        "https://vigyantirtha.vercel.app/api/checkout/apply-coupon",
        "POST",
        { registrationCode: code, couponCode: "VT05" }
      )
    );
    expect(repeatCoupon.status).toBe(400);

    // 5. Create order ignores any frontend amount tampering
    const orderRes = await createOrderPost(
      makeReq(
        "https://vigyantirtha.vercel.app/api/payment/create-order",
        "POST",
        { registrationCode: code, amountPaise: 100 }
      )
    );
    expect(orderRes.status).toBe(200);
    const orderJson = (await orderRes.json()) as {
      orderId: string;
      amountPaise: number;
    };
    expect(orderJson.amountPaise).toBe(47405);

    // 6. Invalid Razorpay signature is rejected
    const badVerify = await verifyPost(
      makeReq("https://vigyantirtha.vercel.app/api/payment/verify", "POST", {
        registrationCode: code,
        razorpay_order_id: orderJson.orderId,
        razorpay_payment_id: "pay_test_001",
        razorpay_signature: "00000000000000000000",
      })
    );
    expect(badVerify.status).toBe(400);
    expect(db.registrations[0].payment_status).toBe("pending");

    // 7. Valid Razorpay signature + captured payment confirms admission & auto-submits Google Form once
    process.env.GOOGLE_FORM_WEBHOOK_URL =
      "https://script.google.com/macros/s/mock_exec/exec";
    process.env.GOOGLE_FORM_WEBHOOK_SECRET = "gform_secret_test_123";
    const gformCalls: Array<{ url: string; body: Record<string, unknown> }> =
      [];
    const originalFetch = global.fetch;
    global.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
      const urlStr = String(input);
      if (urlStr.includes("script.google.com")) {
        gformCalls.push({
          url: urlStr,
          body: JSON.parse(String(init?.body || "{}")) as Record<
            string,
            unknown
          >,
        });
        return new Response(JSON.stringify({ ok: true, responseId: "resp_1" }), {
          status: 200,
        });
      }
      return originalFetch(input, init);
    }) as typeof fetch;

    const validSig = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET!)
      .update(`${orderJson.orderId}|pay_test_001`)
      .digest("hex");

    try {
      const okVerify = await verifyPost(
        makeReq("https://vigyantirtha.vercel.app/api/payment/verify", "POST", {
          registrationCode: code,
          razorpay_order_id: orderJson.orderId,
          razorpay_payment_id: "pay_test_001",
          razorpay_signature: validSig,
        })
      );
      expect(okVerify.status).toBe(200);
      expect(db.registrations[0].payment_status).toBe("paid");
      expect(db.registrations[0].registration_status).toBe("confirmed");
      expect(db.registrations[0].google_form_sync_status).toBe("synced");
      expect(gformCalls.length).toBe(1);
      expect(
        (gformCalls[0].body.fields as Record<string, string>)[
          "Final Paid Amount (INR)"
        ]
      ).toBe("474.05");
      expect(
        (gformCalls[0].body.fields as Record<string, string>)[
          "Razorpay Payment ID"
        ]
      ).toBe("pay_test_001");

      // 8. Webhook signature verification & duplicate idempotency (and no duplicate Google Form submit)
      const webhookBody = JSON.stringify({
        event: "payment.captured",
        payload: {
          payment: {
            entity: {
              id: "pay_test_001",
              order_id: orderJson.orderId,
              amount: 47405,
              currency: "INR",
              status: "captured",
              method: "upi",
            },
          },
        },
      });
      const whSig = crypto
        .createHmac("sha256", process.env.RAZORPAY_WEBHOOK_SECRET!)
        .update(webhookBody)
        .digest("hex");

      const wh1 = await webhookPost(
        new Request("https://vigyantirtha.vercel.app/api/payment/webhook", {
          method: "POST",
          headers: {
            "x-razorpay-signature": whSig,
            "x-razorpay-event-id": "evt_unique_1",
          },
          body: webhookBody,
        })
      );
      expect(wh1.status).toBe(200);
      expect(gformCalls.length).toBe(1);

      const wh2 = await webhookPost(
        new Request("https://vigyantirtha.vercel.app/api/payment/webhook", {
          method: "POST",
          headers: {
            "x-razorpay-signature": whSig,
            "x-razorpay-event-id": "evt_unique_1",
          },
          body: webhookBody,
        })
      );
      expect(wh2.status).toBe(200);
      expect((await wh2.json()).duplicate).toBe(true);
      expect(gformCalls.length).toBe(1);
    } finally {
      global.fetch = originalFetch;
      delete process.env.GOOGLE_FORM_WEBHOOK_URL;
      delete process.env.GOOGLE_FORM_WEBHOOK_SECRET;
    }
  });

  it("preserves registration in DB even if Excel export fails", async () => {
    const { POST: registerPost } = await import("@/app/api/registrations/route");
    db.excelUploadShouldFail = true;

    const regRes = await registerPost(
      makeReq("https://vigyantirtha.vercel.app/api/registrations", "POST", {
        studentName: "Ananya Roy",
        gender: "Female",
        studentPhone: "9876543211",
        parentName: "Subrata Roy",
        parentPhone: "9830011224",
        schoolName: "Santipur Girls High School",
        board: "ICSE",
        standard: "Class 5",
        selectedSubjects: ["All subjects except Bengali"],
        learningMode: "offline",
        locality: "Baganchra",
        address: "45 Netaji Subhas Road, Shantipur",
        pinCode: "741404",
        preferredTiming: "Morning (9:00 AM - 11:00 AM)",
        preferredDays: ["Tue - Thu - Sat"],
        parentConsent: true,
        termsAccepted: true,
      })
    );

    expect(regRes.status).toBe(201);
    expect(db.registrations.length).toBe(1);
    expect(db.registrations[0].excel_sync_status).toBe("failed");
    expect(db.registrations[0].course_fee_paise).toBeNull();
  });

  it("enforces admin rate limiting (5 failed attempts allowed, 6th blocked with 429) and blocks unauthorized access", async () => {
    const { POST: loginPost } = await import(
      "@/app/api/admin/auth/login/route"
    );
    const { GET: adminRegsGet } = await import(
      "@/app/api/admin/registrations/route"
    );
    const { GET: adminExcelGet } = await import(
      "@/app/api/admin/export/excel/route"
    );

    // Unauthenticated admin access rejected
    const unauthRegs = await adminRegsGet(
      new Request("https://vigyantirtha.vercel.app/api/admin/registrations")
    );
    expect(unauthRegs.status).toBe(401);

    const unauthExcel = await adminExcelGet(
      new Request("https://vigyantirtha.vercel.app/api/admin/export/excel")
    );
    expect(unauthExcel.status).toBe(401);

    // Non-admin authenticated user rejected
    currentAuthUser = {
      id: "student-uuid-99",
      email: "student@example.com",
      app_metadata: { role: "student" },
    };
    const nonAdminRegs = await adminRegsGet(
      new Request("https://vigyantirtha.vercel.app/api/admin/registrations")
    );
    expect(nonAdminRegs.status).toBe(401);
    currentAuthUser = null;

    // 5 failed login attempts return 401
    for (let i = 1; i <= 5; i++) {
      const res = await loginPost(
        makeReq(
          "https://vigyantirtha.vercel.app/api/admin/auth/login",
          "POST",
          { username: "bipradas", password: "WrongPassword!" }
        )
      );
      expect(res.status).toBe(401);
    }

    // 6th attempt within 60s is blocked with 429 + Retry-After
    const blockedRes = await loginPost(
      makeReq("https://vigyantirtha.vercel.app/api/admin/auth/login", "POST", {
        username: "bipradas",
        password: "CorrectStrongPass!123",
      })
    );
    expect(blockedRes.status).toBe(429);
    expect(Number(blockedRes.headers.get("Retry-After"))).toBeGreaterThan(0);

    // After rate limit window resets, valid admin login succeeds
    db.rateLimits.clear();
    const okRes = await loginPost(
      makeReq("https://vigyantirtha.vercel.app/api/admin/auth/login", "POST", {
        username: "bipradas",
        password: "CorrectStrongPass!123",
      })
    );
    expect(okRes.status).toBe(200);

    const authedRegs = await adminRegsGet(
      new Request("https://vigyantirtha.vercel.app/api/admin/registrations")
    );
    expect(authedRegs.status).toBe(200);
  });

  it("applies universal VT05 (₹474.05) across CBSE Class 5/6/10 and ICSE Class 5/6/9, rejects VT06-VT10, and blocks VT05 on offline tuition", async () => {
    const { POST: registerPost } = await import("@/app/api/registrations/route");
    const { POST: couponPost } = await import(
      "@/app/api/checkout/apply-coupon/route"
    );
    const { POST: createOrderPost } = await import(
      "@/app/api/payment/create-order/route"
    );
    const { buildSignedCheckoutCookieValue } = await import("@/lib/security");

    const eligibleCases = [
      {
        board: "CBSE",
        standard: "Class 5",
        selectedSubjects: ["All subjects except Bengali"],
      },
      {
        board: "CBSE",
        standard: "Class 6",
        selectedSubjects: ["Science", "Mathematics", "Basic Computer"],
      },
      {
        board: "CBSE",
        standard: "Class 10",
        selectedSubjects: ["Science", "Mathematics"],
      },
      {
        board: "ICSE",
        standard: "Class 5",
        selectedSubjects: ["All subjects except Bengali"],
      },
      {
        board: "ICSE",
        standard: "Class 6",
        selectedSubjects: ["Science", "Basic Computer"],
      },
      {
        board: "ICSE",
        standard: "Class 9",
        selectedSubjects: ["Mathematics", "Science"],
      },
    ];

    for (const testCase of eligibleCases) {
      const regRes = await registerPost(
        makeReq("https://vigyantirtha.vercel.app/api/registrations", "POST", {
          studentName: `Student ${testCase.board} ${testCase.standard}`,
          gender: "Female",
          studentPhone: "9876543210",
          parentName: "Guardian Name",
          parentPhone: "9830011223",
          schoolName: "Nadia Academy",
          board: testCase.board,
          standard: testCase.standard,
          selectedSubjects: testCase.selectedSubjects,
          learningMode: "online",
          city: "Krishnanagar",
          preferredTiming: "Evening (5:00 PM - 7:00 PM)",
          preferredDays: ["Mon - Wed - Fri"],
          parentConsent: true,
          termsAccepted: true,
        })
      );
      expect(regRes.status).toBe(201);
      const { registrationCode } = (await regRes.json()) as {
        registrationCode: string;
      };
      currentCookieVal = buildSignedCheckoutCookieValue(registrationCode);

      // Rejected deprecated codes VT06..VT10
      for (const oldCode of ["VT06", "VT07", "VT08", "VT09", "VT10"]) {
        const rejectedOld = await couponPost(
          makeReq(
            "https://vigyantirtha.vercel.app/api/checkout/apply-coupon",
            "POST",
            { registrationCode, couponCode: oldCode }
          )
        );
        expect(rejectedOld.status).toBe(400);
      }

      // Universal VT05 yields 5% off ₹499.00 = ₹474.05 (47405 paise)
      const okCoupon = await couponPost(
        makeReq(
          "https://vigyantirtha.vercel.app/api/checkout/apply-coupon",
          "POST",
          { registrationCode, couponCode: "VT05" }
        )
      );
      expect(okCoupon.status).toBe(200);
      const couponJson = (await okCoupon.json()) as {
        courseFeePaise: number;
        discountPaise: number;
        finalAmountPaise: number;
      };
      expect(couponJson.courseFeePaise).toBe(49900);
      expect(couponJson.discountPaise).toBe(2495);
      expect(couponJson.finalAmountPaise).toBe(47405);

      const orderRes = await createOrderPost(
        makeReq(
          "https://vigyantirtha.vercel.app/api/payment/create-order",
          "POST",
          { registrationCode }
        )
      );
      expect(orderRes.status).toBe(200);
      const orderJson = (await orderRes.json()) as { amountPaise: number };
      expect(orderJson.amountPaise).toBe(47405);
    }

    // ICSE Class 10 must remain rejected
    const icse10Res = await registerPost(
      makeReq("https://vigyantirtha.vercel.app/api/registrations", "POST", {
        studentName: "Blocked ICSE 10",
        gender: "Male",
        studentPhone: "9876543210",
        parentName: "Guardian Name",
        parentPhone: "9830011223",
        schoolName: "Nadia Academy",
        board: "ICSE",
        standard: "Class 10",
        selectedSubjects: ["Science"],
        learningMode: "online",
        city: "Krishnanagar",
        preferredTiming: "Evening (5:00 PM - 7:00 PM)",
        preferredDays: ["Mon - Wed - Fri"],
        parentConsent: true,
        termsAccepted: true,
      })
    );
    expect(icse10Res.status).toBe(400);

    // Offline Shantipur home tuition must NOT accept VT05 even after fee is assigned
    const offlineRegRes = await registerPost(
      makeReq("https://vigyantirtha.vercel.app/api/registrations", "POST", {
        studentName: "Offline Shantipur Student",
        gender: "Male",
        studentPhone: "9876543210",
        parentName: "Parent Shantipur",
        parentPhone: "9830011223",
        schoolName: "Santipur Municipal High School",
        board: "CBSE",
        standard: "Class 8",
        selectedSubjects: ["Science", "Mathematics"],
        learningMode: "offline",
        locality: "Babla",
        address: "18 Station Para, Shantipur",
        pinCode: "741404",
        preferredTiming: "Morning (9:00 AM - 11:00 AM)",
        preferredDays: ["Tue - Thu - Sat"],
        parentConsent: true,
        termsAccepted: true,
      })
    );
    expect(offlineRegRes.status).toBe(201);
    const { registrationCode: offlineCode } = (await offlineRegRes.json()) as {
      registrationCode: string;
    };
    currentCookieVal = buildSignedCheckoutCookieValue(offlineCode);
    // Simulate admin approving offline fee ₹1500
    const offlineRow = db.registrations.find(
      (r) => r.registration_code === offlineCode
    )!;
    offlineRow.course_fee_paise = 150000;
    offlineRow.final_amount_paise = 150000;

    const offlineCouponRes = await couponPost(
      makeReq(
        "https://vigyantirtha.vercel.app/api/checkout/apply-coupon",
        "POST",
        { registrationCode: offlineCode, couponCode: "VT05" }
      )
    );
    expect(offlineCouponRes.status).toBe(400);
  });
});
