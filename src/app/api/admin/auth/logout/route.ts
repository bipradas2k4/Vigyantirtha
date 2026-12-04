import { NextResponse } from "next/server";
import {
  ADMIN_CSRF_COOKIE,
  getVerifiedAdminSession,
  writeAdminAuditLog,
} from "@/lib/admin-auth";
import { getClientIp, verifySameOriginRequest } from "@/lib/security";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const runtime = "nodejs";

export async function POST(request: Request) {
  if (!verifySameOriginRequest(request)) {
    return NextResponse.json(
      { ok: false, error: "Invalid request origin." },
      { status: 403 }
    );
  }

  const session = await getVerifiedAdminSession();
  const supabase = await createSupabaseServerClient();
  await supabase.auth.signOut();

  if (session) {
    await writeAdminAuditLog({
      adminUserId: session.userId,
      action: "admin_logout",
      ipAddress: getClientIp(request),
      userAgent: request.headers.get("user-agent"),
    });
  }

  const response = NextResponse.json({ ok: true });
  response.cookies.set(ADMIN_CSRF_COOKIE, "", {
    path: "/",
    maxAge: 0,
  });
  return response;
}
