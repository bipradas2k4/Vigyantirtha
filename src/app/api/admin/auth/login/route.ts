import { NextResponse } from "next/server";
import { z } from "zod";
import { ADMIN_CSRF_COOKIE, writeAdminAuditLog } from "@/lib/admin-auth";
import { getAdminAuthEnv } from "@/lib/env";
import {
  generateCsrfToken,
  getClientIp,
  verifySameOriginRequest,
  verifyTurnstileIfConfigured,
} from "@/lib/security";
import { getSupabaseAdminClient } from "@/lib/supabase/admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const runtime = "nodejs";

const loginSchema = z.object({
  username: z.string().trim().min(1, "Username is required.").max(120),
  password: z.string().min(1, "Password is required.").max(200),
  turnstileToken: z.string().optional(),
});

function tooManyRequestsResponse(retryAfterSeconds: number) {
  const retry = Math.max(1, retryAfterSeconds);
  return NextResponse.json(
    {
      ok: false,
      error: `Too many failed login attempts. Please try again in ${retry} seconds.`,
      retryAfterSeconds: retry,
    },
    {
      status: 429,
      headers: {
        "Retry-After": String(retry),
        "X-RateLimit-Remaining": "0",
      },
    }
  );
}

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

  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: "Username and password are required." },
      { status: 400 }
    );
  }

  const clientIp = getClientIp(request);
  const userAgent = request.headers.get("user-agent");
  const identifier = parsed.data.username.trim().toLowerCase();

  const turnstileResult = await verifyTurnstileIfConfigured(
    parsed.data.turnstileToken,
    clientIp
  );
  if (!turnstileResult.success) {
    return NextResponse.json(
      { ok: false, error: turnstileResult.error || "Verification failed." },
      { status: 400 }
    );
  }

  let adminClient;
  try {
    adminClient = getSupabaseAdminClient();
  } catch (envErr) {
    console.error("Admin login server config error:", envErr);
    return NextResponse.json(
      {
        ok: false,
        error:
          "Server authentication is not configured yet (missing SUPABASE_SECRET_KEY).",
      },
      { status: 503 }
    );
  }

  // 1. Atomic rate-limit check BEFORE checking credentials (5 failed attempts / 60s)
  const { data: limitCheck, error: limitError } = await adminClient.rpc(
    "check_login_rate_limit",
    {
      p_ip: clientIp,
      p_identifier: identifier,
    }
  );

  if (limitError) {
    console.error("Rate limit check error:", limitError.message);
    return NextResponse.json(
      { ok: false, error: "Authentication service unavailable." },
      { status: 503 }
    );
  }

  const rateStatus = (limitCheck?.[0] || {
    allowed: true,
    retry_after_seconds: 0,
  }) as { allowed: boolean; retry_after_seconds: number };

  if (!rateStatus.allowed) {
    await writeAdminAuditLog({
      action: "admin_login_rate_limited",
      ipAddress: clientIp,
      userAgent,
      metadata: { retry_after_seconds: rateStatus.retry_after_seconds },
    });
    return tooManyRequestsResponse(rateStatus.retry_after_seconds);
  }

  // 2. Server-side username -> admin auth email mapping (never leaked to browser)
  const { adminEmail, adminUsername } = getAdminAuthEnv();
  const isRecognizedAdminIdentifier =
    identifier === adminUsername || identifier === adminEmail;

  const recordFailureAndRespond = async () => {
    const { data: failRows } = await adminClient.rpc("record_failed_login", {
      p_ip: clientIp,
      p_identifier: identifier,
    });
    const failState = (failRows?.[0] || {
      blocked: false,
      retry_after_seconds: 0,
      attempts: 1,
    }) as {
      blocked: boolean;
      retry_after_seconds: number;
      attempts: number;
    };

    await writeAdminAuditLog({
      action: "admin_login_failed",
      ipAddress: clientIp,
      userAgent,
      metadata: {
        attempts: failState.attempts,
        blocked: failState.blocked,
      },
    });

    if (failState.blocked && failState.attempts > 5) {
      return tooManyRequestsResponse(failState.retry_after_seconds);
    }

    return NextResponse.json(
      { ok: false, error: "Invalid credentials." },
      { status: 401 }
    );
  };

  if (!isRecognizedAdminIdentifier) {
    return recordFailureAndRespond();
  }

  // 3. Authenticate with Supabase Auth
  const supabase = await createSupabaseServerClient();
  const { data: authData, error: authError } =
    await supabase.auth.signInWithPassword({
      email: adminEmail,
      password: parsed.data.password,
    });

  if (authError || !authData.user) {
    return recordFailureAndRespond();
  }

  const user = authData.user;

  // 4. Strictly verify trusted server-set app_metadata.role and active admin_profiles row
  const hasAdminRole = user.app_metadata?.role === "admin";
  const { data: profile } = await adminClient
    .from("admin_profiles")
    .select("id, display_name, is_active, role")
    .eq("id", user.id)
    .eq("is_active", true)
    .eq("role", "admin")
    .maybeSingle();

  if (!hasAdminRole || !profile) {
    await supabase.auth.signOut();
    return recordFailureAndRespond();
  }

  // 5. Check MFA enrollment (AAL2 if verified TOTP factor is configured)
  const { data: factorsData } = await supabase.auth.mfa.listFactors();
  const verifiedTotp = (factorsData?.totp || []).find(
    (f) => f.status === "verified"
  );

  if (verifiedTotp) {
    const { data: challengeData, error: challengeError } =
      await supabase.auth.mfa.challenge({ factorId: verifiedTotp.id });

    if (challengeError || !challengeData) {
      await supabase.auth.signOut();
      return NextResponse.json(
        { ok: false, error: "Could not initialize MFA verification." },
        { status: 500 }
      );
    }

    await writeAdminAuditLog({
      adminUserId: user.id,
      action: "admin_mfa_challenge_issued",
      ipAddress: clientIp,
      userAgent,
    });

    return NextResponse.json({
      ok: true,
      mfaRequired: true,
      factorId: verifiedTotp.id,
      challengeId: challengeData.id,
    });
  }

  // 6. Successful login without pending MFA -> clear rate limit & issue CSRF token
  await adminClient.rpc("reset_login_rate_limit", {
    p_ip: clientIp,
    p_identifier: identifier,
  });

  await adminClient
    .from("admin_profiles")
    .update({ last_login_at: new Date().toISOString() })
    .eq("id", user.id);

  await writeAdminAuditLog({
    adminUserId: user.id,
    action: "admin_login_success",
    ipAddress: clientIp,
    userAgent,
  });

  const csrfToken = generateCsrfToken();
  const response = NextResponse.json({
    ok: true,
    mfaRequired: false,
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
