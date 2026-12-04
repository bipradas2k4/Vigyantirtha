import React from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Lock } from "lucide-react";
import { AcademyHeader } from "@/components/AcademyHeader";
import { CheckoutClient } from "@/components/CheckoutClient";
import { DecorativeBackdrop } from "@/components/DecorativeBackdrop";
import { SiteFooter } from "@/components/SiteFooter";
import { hasAuthorizedCheckoutAccess } from "@/lib/security";
import { getSupabaseAdminClient } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

export default async function CheckoutPage({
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
    return (
      <div className="relative min-h-screen pb-16 pt-8">
        <DecorativeBackdrop />
        <main className="relative z-10 px-4 sm:px-6">
          <AcademyHeader title="Admission Checkout" showInstructorBadge={false} />
          <div className="mx-auto max-w-xl rounded-[28px] border-2 border-[#7298B5] bg-[#FFFCF8]/95 p-7 text-center shadow-[0_14px_40px_rgba(20,37,61,0.08)]">
            <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#7298B5]/15 text-[#7298B5]">
              <Lock className="h-6 w-6" />
            </div>
            <h2 className="font-heading text-2xl font-extrabold text-[#14253D]">
              Protected Checkout Session
            </h2>
            <p className="mt-2 text-sm font-medium text-[#14253D]/80">
              For student privacy, this checkout page can only be opened from
              your active registration session or an official payment link sent
              by Vigyan Tirtha Science Academy.
            </p>
            <Link
              href="/"
              className="mt-5 inline-block rounded-xl bg-[#6B9B72] px-6 py-2.5 font-heading text-sm font-extrabold text-white hover:bg-[#5E8D65]"
            >
              Go to Student Registration
            </Link>
          </div>
        </main>
      </div>
    );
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
      city,
      locality,
      course_fee_paise,
      coupon_code,
      discount_paise,
      final_amount_paise,
      payment_status,
      razorpay_order_id,
      students (
        student_name
      )
    `
    )
    .eq("registration_code", registrationId)
    .maybeSingle();

  if (!reg) {
    return (
      <div className="relative min-h-screen pb-16 pt-8">
        <DecorativeBackdrop />
        <main className="relative z-10 px-4 sm:px-6">
          <AcademyHeader title="Admission Checkout" showInstructorBadge={false} />
          <div className="mx-auto max-w-xl rounded-[28px] border-2 border-[#7298B5] bg-[#FFFCF8]/95 p-7 text-center shadow-md">
            <h2 className="font-heading text-2xl font-extrabold text-[#14253D]">
              Registration Not Found
            </h2>
            <p className="mt-2 text-sm text-[#14253D]/80">
              We could not locate this registration reference.
            </p>
            <Link
              href="/"
              className="mt-5 inline-block rounded-xl bg-[#6B9B72] px-6 py-2.5 font-heading text-sm font-extrabold text-white"
            >
              Return to Registration
            </Link>
          </div>
        </main>
      </div>
    );
  }

  if (reg.payment_status === "paid") {
    const suffix = token ? `?token=${encodeURIComponent(token)}` : "";
    redirect(`/checkout/${reg.registration_code}/success${suffix}`);
  }

  const student = reg.students as unknown as { student_name: string } | null;
  const locationLabel =
    reg.learning_mode === "online"
      ? `${reg.city || "Nadia"}, Nadia District`
      : `${reg.locality || "Shantipur"}, Shantipur`;

  return (
    <div className="relative min-h-screen pb-16 pt-8">
      <DecorativeBackdrop />
      <main className="relative z-10 px-4 sm:px-6">
        <AcademyHeader title="Admission Checkout" showInstructorBadge={false} />
        <CheckoutClient
          registrationCode={reg.registration_code}
          accessToken={token}
          studentName={student?.student_name || "Student"}
          board={reg.board}
          standard={reg.standard}
          selectedSubjects={reg.selected_subjects || []}
          learningMode={reg.learning_mode as "online" | "offline"}
          locationLabel={locationLabel}
          courseFeePaise={reg.course_fee_paise}
          couponCode={reg.coupon_code}
          discountPaise={reg.discount_paise || 0}
          finalAmountPaise={reg.final_amount_paise}
          paymentStatus={reg.payment_status}
          hasPendingOrder={Boolean(reg.razorpay_order_id)}
        />
        <SiteFooter />
      </main>
    </div>
  );
}
