import React from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { CheckCircle2 } from "lucide-react";
import { AcademyHeader } from "@/components/AcademyHeader";
import { DecorativeBackdrop } from "@/components/DecorativeBackdrop";
import { PrintButton } from "@/components/PrintButton";
import { SiteFooter } from "@/components/SiteFooter";
import { formatInrFromPaise } from "@/lib/pricing";
import { hasAuthorizedCheckoutAccess } from "@/lib/security";
import { getSupabaseAdminClient } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

export default async function AdmissionSuccessPage({
  params,
  searchParams,
}: {
  params: Promise<{ registrationId: string }>;
  searchParams: Promise<{ token?: string }>;
}) {
  const { registrationId } = await params;
  const { token } = await searchParams;

  const authorized = await hasAuthorizedCheckoutAccess(registrationId, token);
  if (!authorized) {
    redirect(`/checkout/${registrationId}`);
  }

  const supabase = getSupabaseAdminClient();
  const { data: reg } = await supabase
    .from("registrations")
    .select(
      `
      registration_code,
      board,
      standard,
      selected_subjects,
      learning_mode,
      final_amount_paise,
      payment_status,
      razorpay_order_id,
      razorpay_payment_id,
      updated_at,
      students (
        student_name,
        parent_name
      )
    `
    )
    .eq("registration_code", registrationId)
    .maybeSingle();

  if (!reg || reg.payment_status !== "paid") {
    const suffix = token ? `?token=${encodeURIComponent(token)}` : "";
    redirect(`/checkout/${registrationId}${suffix}`);
  }

  const student = reg.students as unknown as {
    student_name: string;
    parent_name: string;
  } | null;

  return (
    <div className="relative min-h-screen pb-16 pt-8">
      <DecorativeBackdrop />
      <main className="relative z-10 px-4 sm:px-6">
        <AcademyHeader
          title="Admission Confirmed!"
          showInstructorBadge={false}
        />

        <div className="mx-auto max-w-2xl rounded-[28px] border-2 border-[#6B9B72] bg-[#FFFCF8]/95 p-6 shadow-[0_14px_40px_rgba(20,37,61,0.08)] sm:p-8">
          <div className="flex flex-col items-center text-center">
            <div className="mb-3 flex h-16 w-16 items-center justify-center rounded-full bg-[#6B9B72]/15 text-[#6B9B72]">
              <CheckCircle2 className="h-10 w-10" />
            </div>
            <h2 className="font-heading text-2xl font-extrabold text-[#14253D]">
              Payment Successful &amp; Admission Confirmed
            </h2>
            <p className="mt-1.5 text-sm font-medium text-[#14253D]/80">
              Welcome to Vigyan Tirtha Science Academy! Your seat is confirmed.
            </p>
          </div>

          <dl className="mt-6 grid grid-cols-1 gap-4 rounded-2xl border border-[#7298B5]/30 bg-[#FFF8F0]/80 p-5 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-xs font-bold uppercase tracking-wider text-[#7198B5]">
                Registration ID
              </dt>
              <dd className="mt-0.5 font-extrabold text-[#14253D]">
                {reg.registration_code}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-bold uppercase tracking-wider text-[#7198B5]">
                Amount Paid
              </dt>
              <dd className="mt-0.5 font-extrabold text-[#3B6B42]">
                {formatInrFromPaise(reg.final_amount_paise || 0)}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-bold uppercase tracking-wider text-[#7198B5]">
                Student Name
              </dt>
              <dd className="mt-0.5 font-bold text-[#14253D]">
                {student?.student_name}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-bold uppercase tracking-wider text-[#7198B5]">
                Parent / Guardian
              </dt>
              <dd className="mt-0.5 font-bold text-[#14253D]">
                {student?.parent_name}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-bold uppercase tracking-wider text-[#7198B5]">
                Course
              </dt>
              <dd className="mt-0.5 font-bold text-[#14253D]">
                {reg.board} &bull; {reg.standard} (
                {(reg.selected_subjects || []).join(", ")})
              </dd>
            </div>
            <div>
              <dt className="text-xs font-bold uppercase tracking-wider text-[#7198B5]">
                Learning Mode
              </dt>
              <dd className="mt-0.5 font-bold text-[#14253D]">
                {reg.learning_mode === "online"
                  ? "Online Classes"
                  : "Offline Home Tuition"}
              </dd>
            </div>
            {reg.razorpay_payment_id && (
              <div>
                <dt className="text-xs font-bold uppercase tracking-wider text-[#7198B5]">
                  Razorpay Payment ID
                </dt>
                <dd className="mt-0.5 font-mono text-xs font-bold text-[#14253D]">
                  {reg.razorpay_payment_id}
                </dd>
              </div>
            )}
            {reg.razorpay_order_id && (
              <div>
                <dt className="text-xs font-bold uppercase tracking-wider text-[#7198B5]">
                  Razorpay Order ID
                </dt>
                <dd className="mt-0.5 font-mono text-xs font-bold text-[#14253D]">
                  {reg.razorpay_order_id}
                </dd>
              </div>
            )}
          </dl>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <PrintButton />
            <Link
              href="/"
              className="no-print rounded-xl bg-[#6B9B72] px-5 py-2.5 font-heading text-sm font-extrabold text-white hover:bg-[#5E8D65]"
            >
              Back to Home
            </Link>
          </div>
        </div>
        <SiteFooter />
      </main>
    </div>
  );
}
