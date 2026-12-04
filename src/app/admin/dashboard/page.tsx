import React from "react";
import { redirect } from "next/navigation";
import { AdminDashboardClient } from "@/components/AdminDashboardClient";
import { getVerifiedAdminSession } from "@/lib/admin-auth";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  let session = null;
  try {
    session = await getVerifiedAdminSession();
  } catch {
    session = null;
  }
  if (!session) {
    redirect("/admin/login");
  }

  return (
    <AdminDashboardClient
      adminName={session.displayName}
      initialHasMfa={session.hasMfaEnrolled}
    />
  );
}
