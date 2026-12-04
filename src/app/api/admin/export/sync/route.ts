import { NextResponse } from "next/server";
import {
  getVerifiedAdminSession,
  verifyAdminCsrf,
  writeAdminAuditLog,
} from "@/lib/admin-auth";
import { syncMasterExcelWorkbook } from "@/lib/excel";
import { getClientIp } from "@/lib/security";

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
      { ok: false, error: "Invalid CSRF token or request origin." },
      { status: 403 }
    );
  }

  const result = await syncMasterExcelWorkbook();

  await writeAdminAuditLog({
    adminUserId: session.userId,
    action: "manual_excel_resync",
    ipAddress: getClientIp(request),
    userAgent: request.headers.get("user-agent"),
    metadata: { ok: result.ok, count: result.count, error: result.error },
  });

  if (!result.ok) {
    return NextResponse.json(
      { ok: false, error: result.error || "Excel sync failed." },
      { status: 500 }
    );
  }

  return NextResponse.json({ ok: true, count: result.count });
}
