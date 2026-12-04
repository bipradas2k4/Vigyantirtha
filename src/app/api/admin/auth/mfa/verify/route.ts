import { NextResponse } from "next/server";
import { z } from "zod";
import { ADMIN_CSRF_COOKIE, writeAdminAuditLog } from "@/lib/admin-auth";
import { getAdminAuthEnv } from "@/lib/env";
import {
  generateCsrfToken,
  getClientIp,
  verifySameOriginRequest,
} from "@/lib/security";
import { getSupabaseAdminClient } from "@/lib/supabase/admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const runtime = "nodejs";

const mfaVerifySchema = z.object({
  factorId: z.string().trim().min(1),
  challengeId: z.string().trim().min(1),
  code: z
    .string()
    .trim()
    .regex(/^\d{6}$/, "Enter a valid 6-digit authenticator code."),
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

  const parsed = mfaVerifySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: parsed.error.issues[0]?.message || "Invalid MFA code." },
      { status: 400 }
    );
  }

  const clientIp = getClientIp(request);
  const userAgent = request.headers.get("user-agent");
  const supabase = await createSupabaseServerClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user || user.app_metadata?.role !== "admin") {
    return NextResponse.json(
      { ok: false, error: "Authentication session expired." },
      { status: 401 }
    );
  }

  const { error: verifyError } = await supabase.auth.mfa.verify({
    factorId: parsed.data.factorId,
    challengeId: parsed.data.challengeId,
    code: parsed.data.code,
  });

  if (verifyError) {
    await writeAdminAuditLog({
      adminUserId: user.id,
      action: "admin_mfa_failed",
      ipAddress: clientIp,
      userAgent,
    });
    return NextResponse.json(
      { ok: false, error: "Invalid verification code." },
      { status: 401 }
    );
  }

  const adminClient = getSupabaseAdminClient();
  const { adminUsername } = getAdminAuthEnv();

  await adminClient.rpc("reset_login_rate_limit", {
    p_ip: clientIp,
    p_identifier: adminUsername,
  });

  await adminClient
    .from("admin_profiles")
    .update({ last_login_at: new Date().toISOString() })
    .eq("id", user.id);

  await writeAdminAuditLog({
    adminUserId: user.id,
    action: "admin_login_mfa_success",
    ipAddress: clientIp,
    userAgent,
  });

  const csrfToken = generateCsrfToken();
  const response = NextResponse.json({
    ok: true,
    redirectUrl: "/admin/dashboard",
  });

  response.cookies.set(ADMIN_CSRF_COOKIE, csrfToken, {
    httpOnly: false,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 12,
  });

  return response;
}
