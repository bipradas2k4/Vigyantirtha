import "server-only";
import { cookies } from "next/headers";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getSupabaseAdminClient } from "@/lib/supabase/admin";
import { timingSafeEqualHexOrUtf8, verifySameOriginRequest } from "@/lib/security";

export const ADMIN_CSRF_COOKIE = "vt_admin_csrf";

export async function verifyAdminCsrf(request: Request): Promise<boolean> {
  if (!verifySameOriginRequest(request)) {
    return false;
  }
  const headerToken = request.headers.get("x-csrf-token")?.trim();
  const cookieStore = await cookies();
  const cookieToken = cookieStore.get(ADMIN_CSRF_COOKIE)?.value?.trim();
  if (!headerToken || !cookieToken) {
    return false;
  }
  return timingSafeEqualHexOrUtf8(headerToken, cookieToken);
}

export interface VerifiedAdminSession {
  userId: string;
  email: string;
  displayName: string;
  username: string;
  aal: string | null;
  hasMfaEnrolled: boolean;
}

/**
 * Verifies the current authenticated user is a genuine Vigyan Tirtha administrator:
 * 1. Valid Supabase Auth session (`getUser()` verified server-side against Auth API).
 * 2. `app_metadata.role === 'admin'` (only settable server-side via service_role).
 * 3. Active record in `public.admin_profiles`.
 * 4. If TOTP MFA factors are verified/enrolled on the account, requires AAL2.
 */
export async function getVerifiedAdminSession(): Promise<VerifiedAdminSession | null> {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    return null;
  }

  if (user.app_metadata?.role !== "admin") {
    return null;
  }

  const adminClient = getSupabaseAdminClient();
  const { data: profile, error: profileError } = await adminClient
    .from("admin_profiles")
    .select("id, display_name, username, role, is_active")
    .eq("id", user.id)
    .eq("is_active", true)
    .eq("role", "admin")
    .maybeSingle();

  if (profileError || !profile) {
    return null;
  }

  // Enforce AAL2 if the administrator has verified MFA factors enrolled
  const { data: aalData } =
    await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
  const { data: factorsData } = await supabase.auth.mfa.listFactors();

  const verifiedTotpFactors = (factorsData?.totp || []).filter(
    (f) => f.status === "verified"
  );
  const hasMfaEnrolled = verifiedTotpFactors.length > 0;

  if (hasMfaEnrolled && aalData?.currentLevel !== "aal2") {
    return null;
  }

  return {
    userId: user.id,
    email: user.email || "",
    displayName: profile.display_name || "Bipra Das",
    username: profile.username,
    aal: aalData?.currentLevel || null,
    hasMfaEnrolled,
  };
}

export async function writeAdminAuditLog(params: {
  adminUserId?: string | null;
  action: string;
  targetType?: string;
  targetId?: string;
  ipAddress?: string;
  userAgent?: string | null;
  metadata?: Record<string, unknown>;
}) {
  const adminClient = getSupabaseAdminClient();
  await adminClient.from("admin_audit_logs").insert({
    admin_user_id: params.adminUserId ?? null,
    action: params.action,
    target_type: params.targetType ?? null,
    target_id: params.targetId ?? null,
    ip_address: params.ipAddress ?? null,
    user_agent: params.userAgent ?? null,
    metadata: params.metadata ?? {},
  });
}
