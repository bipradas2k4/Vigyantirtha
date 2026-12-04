import { NextResponse } from "next/server";
import { z } from "zod";
import {
  getVerifiedAdminSession,
  verifyAdminCsrf,
  writeAdminAuditLog,
} from "@/lib/admin-auth";
import { syncRegistrationToGoogleForm } from "@/lib/google-form";
import { getClientIp } from "@/lib/security";
import { getSupabaseAdminClient } from "@/lib/supabase/admin";

export const runtime = "nodejs";

const syncRequestSchema = z.object({
  registrationId: z.string().uuid().optional(),
  forceResync: z.boolean().optional(),
});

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

  let body: unknown = {};
  try {
    body = await request.json();
  } catch {
    body = {};
  }

  const parsed = syncRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: "Invalid Google Form sync request." },
      { status: 400 }
    );
  }

  const { registrationId, forceResync } = parsed.data;
  const supabase = getSupabaseAdminClient();

  if (registrationId) {
    const result = await syncRegistrationToGoogleForm(registrationId, {
      forceResync: Boolean(forceResync),
    });

    await writeAdminAuditLog({
      adminUserId: session.userId,
      action: "manual_google_form_sync",
      targetType: "registration",
      targetId: registrationId,
      ipAddress: getClientIp(request),
      userAgent: request.headers.get("user-agent"),
      metadata: { ...result },
    });

    if (!result.ok) {
      return NextResponse.json(
        { ok: false, error: result.error || "Google Form sync failed." },
        { status: 502 }
      );
    }

    return NextResponse.json({
      ok: true,
      skipped: result.skipped,
      alreadySynced: result.alreadySynced,
    });
  }

  // Batch sync all paid registrations not yet synced
  const { data: pendingPaid } = await supabase
    .from("registrations")
    .select("id")
    .eq("payment_status", "paid")
    .neq("google_form_sync_status", "synced");

  let syncedCount = 0;
  let failedCount = 0;
  for (const row of pendingPaid || []) {
    const r = await syncRegistrationToGoogleForm(row.id);
    if (r.ok && !r.skipped) syncedCount++;
    if (!r.ok) failedCount++;
  }

  return NextResponse.json({ ok: true, syncedCount, failedCount });
}
