import { NextResponse } from "next/server";
import { z } from "zod";
import {
  getVerifiedAdminSession,
  verifyAdminCsrf,
  writeAdminAuditLog,
} from "@/lib/admin-auth";
import { getClientIp } from "@/lib/security";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const session = await getVerifiedAdminSession();
  if (!session) {
    return NextResponse.json(
      { ok: false, error: "Unauthorized." },
      { status: 401 }
    );
  }

  if (!(await verifyAdminCsrf(request))) {
    return NextResponse.json(
      { ok: false, error: "Invalid CSRF token." },
      { status: 403 }
    );
  }

  let body: unknown = {};
  try {
    body = await request.json();
  } catch {
    body = {};
  }

  const supabase = await createSupabaseServerClient();
  const payload = body as { action?: string; factorId?: string; code?: string };

  if (payload.action === "verify" && payload.factorId && payload.code) {
    const codeParsed = z
      .string()
      .regex(/^\d{6}$/)
      .safeParse(payload.code.trim());
    if (!codeParsed.success) {
      return NextResponse.json(
        { ok: false, error: "Enter a 6-digit authenticator code." },
        { status: 400 }
      );
    }

    const { error } = await supabase.auth.mfa.challengeAndVerify({
      factorId: payload.factorId,
      code: codeParsed.data,
    });

    if (error) {
      return NextResponse.json(
        { ok: false, error: error.message || "Invalid verification code." },
        { status: 400 }
      );
    }

    await writeAdminAuditLog({
      adminUserId: session.userId,
      action: "admin_mfa_enrolled",
      ipAddress: getClientIp(request),
      userAgent: request.headers.get("user-agent"),
    });

    return NextResponse.json({ ok: true, enrolled: true });
  }

  // Start TOTP enrollment
  const { data, error } = await supabase.auth.mfa.enroll({
    factorType: "totp",
    friendlyName: "Vigyan Tirtha Admin Authenticator",
  });

  if (error || !data) {
    return NextResponse.json(
      { ok: false, error: error?.message || "Could not start MFA enrollment." },
      { status: 400 }
    );
  }

  return NextResponse.json({
    ok: true,
    factorId: data.id,
    qrCode: data.totp.qr_code,
    secret: data.totp.secret,
  });
}
