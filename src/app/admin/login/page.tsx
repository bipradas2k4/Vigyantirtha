import React from "react";
import { redirect } from "next/navigation";
import { AdminLoginForm } from "@/components/AdminLoginForm";
import { DecorativeBackdrop } from "@/components/DecorativeBackdrop";
import { getVerifiedAdminSession } from "@/lib/admin-auth";

export const dynamic = "force-dynamic";

export default async function AdminLoginPage() {
  let existingSession = null;
  try {
    existingSession = await getVerifiedAdminSession();
  } catch {
    existingSession = null;
  }
  if (existingSession) {
    redirect("/admin/dashboard");
  }

  const turnstileSiteKey =
    process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY?.trim() || undefined;

  return (
    <div className="relative flex min-h-screen items-center justify-center px-4 py-10">
      <DecorativeBackdrop />
      <main className="relative z-10 flex w-full justify-center">
        <AdminLoginForm turnstileSiteKey={turnstileSiteKey} />
      </main>
    </div>
  );
}
