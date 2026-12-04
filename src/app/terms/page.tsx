import Link from "next/link";
import { AcademyHeader } from "@/components/AcademyHeader";
import { DecorativeBackdrop } from "@/components/DecorativeBackdrop";
import { SiteFooter } from "@/components/SiteFooter";

export default function TermsPage() {
  const contactEmail =
    process.env.NEXT_PUBLIC_CONTACT_EMAIL?.trim() || "bimandas2k7@gmail.com";

  return (
    <div className="relative min-h-screen pb-16 pt-8">
      <DecorativeBackdrop />
      <main className="relative z-10 px-4 sm:px-6">
        <AcademyHeader title="Terms & Conditions" showInstructorBadge={false} />
        <div className="mx-auto max-w-3xl space-y-5 rounded-[28px] border-2 border-[#7298B5] bg-[#FFFCF8]/95 p-6 text-sm leading-relaxed text-[#14253D] shadow-[0_14px_40px_rgba(20,37,61,0.08)] sm:p-8">
          <p className="font-bold text-[#7198B5]">
            Vigyan Tirtha Science Academy &bull; Shantipur, Nadia, West Bengal
          </p>
          <section className="space-y-2">
            <h3 className="font-heading text-lg font-bold">
              1. Course &amp; Eligibility
            </h3>
            <p>
              Online classes (5 days per week) are offered across Nadia District,
              West Bengal for CBSE (Classes 5–10) and ICSE (Classes 5–9)
              students. ICSE Class 10 is not offered. Offline home tuition (3
              classes per week) is exclusively available within Shantipur, West
              Bengal (PIN 741404).
            </p>
          </section>
          <section className="space-y-2">
            <h3 className="font-heading text-lg font-bold">
              2. Pricing, Coupons &amp; Payments
            </h3>
            <p>
              The online session fee is <strong>₹499.00</strong> (one-time
              payment for one complete academic session). Eligible online
              registrations may apply promotional coupon <strong>VT05</strong>{" "}
              (5% OFF, final payable ₹474.05). Offline home tuition has an
              indicative fee of ₹1,500/month (final fee negotiable) and payment
              is permitted only after administrator approval. All online
              payments are processed securely in INR via Razorpay.
            </p>
          </section>
          <section className="space-y-2">
            <h3 className="font-heading text-lg font-bold">
              3. Accurate Details &amp; Parental Consent
            </h3>
            <p>
              Parents/guardians must verify all student details, mobile numbers,
              board, class, and Shantipur address before submission. Vigyan
              Tirtha Science Academy reserves the right to reject inaccurate or
              out-of-area offline tuition requests.
            </p>
          </section>
          <section className="space-y-2">
            <h3 className="font-heading text-lg font-bold">
              4. Intellectual Property &amp; Governing Law
            </h3>
            <p>
              Study materials and class recordings provided during the academic
              session are strictly for enrolled students&apos; personal study
              and may not be redistributed. These terms are governed by the laws
              of India, with jurisdiction in Nadia District, West Bengal. For
              assistance, write to{" "}
              <a
                href={`mailto:${contactEmail}`}
                className="text-[#5A83A6] underline"
              >
                {contactEmail}
              </a>
              .
            </p>
          </section>
          <div className="pt-2">
            <Link
              href="/"
              className="inline-block rounded-xl bg-[#6B9B72] px-5 py-2.5 font-heading text-sm font-bold text-white hover:bg-[#5E8D65]"
            >
              Back to Registration Form
            </Link>
          </div>
        </div>
        <SiteFooter />
      </main>
    </div>
  );
}
