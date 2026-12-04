import Link from "next/link";
import { AcademyHeader } from "@/components/AcademyHeader";
import { DecorativeBackdrop } from "@/components/DecorativeBackdrop";
import { SiteFooter } from "@/components/SiteFooter";

export default function RefundPolicyPage() {
  const contactEmail =
    process.env.NEXT_PUBLIC_CONTACT_EMAIL?.trim() || "bimandas2k7@gmail.com";

  return (
    <div className="relative min-h-screen pb-16 pt-8">
      <DecorativeBackdrop />
      <main className="relative z-10 px-4 sm:px-6">
        <AcademyHeader
          title="Cancellation & Refund Policy"
          showInstructorBadge={false}
        />
        <div className="mx-auto max-w-3xl space-y-5 rounded-[28px] border-2 border-[#7298B5] bg-[#FFFCF8]/95 p-6 text-sm leading-relaxed text-[#14253D] shadow-[0_14px_40px_rgba(20,37,61,0.08)] sm:p-8">
          <p className="font-bold text-[#7198B5]">
            Vigyan Tirtha Science Academy &bull; Effective for Academic Session
            Admissions
          </p>

          <section className="space-y-2">
            <h3 className="font-heading text-lg font-bold">
              1. Online Class Registration Fee (₹499 Session Fee)
            </h3>
            <p>
              If a parent or student requests cancellation within{" "}
              <strong>7 calendar days</strong> of payment and before attending
              scheduled live/recorded classes for that batch, a full refund of
              the paid amount (₹499.00 or ₹474.05 if coupon VT05 was applied) is
              eligible upon written request with the Registration ID.
            </p>
          </section>

          <section className="space-y-2">
            <h3 className="font-heading text-lg font-bold">
              2. Offline Home Tuition (Shantipur Only)
            </h3>
            <p>
              Offline home tuition registrations do not charge any fee upfront.
              Payments are accepted only after the parent/guardian discusses and
              agrees to the tuition fee with Vigyan Tirtha Science Academy. Any
              approved refund prior to commencement of home tuition sessions is
              processed in full.
            </p>
          </section>

          <section className="space-y-2">
            <h3 className="font-heading text-lg font-bold">
              3. Failed or Duplicate Transactions
            </h3>
            <p>
              If an amount is debited from your bank/UPI/card due to a network
              error without admission confirmation, or if a duplicate payment
              occurs for the same Registration ID, the excess/failed amount is
              automatically refunded or reversed via Razorpay.
            </p>
          </section>

          <section className="space-y-2">
            <h3 className="font-heading text-lg font-bold">
              4. Refund Processing Timeline
            </h3>
            <p>
              All approved refunds are initiated through Razorpay and credited
              back to the original payment method (UPI, bank account, or card)
              within <strong>5&ndash;7 business days</strong>, subject to your
              issuing bank&apos;s settlement cycle.
            </p>
          </section>

          <section className="space-y-2">
            <h3 className="font-heading text-lg font-bold">
              5. How to Request a Cancellation or Refund
            </h3>
            <p>
              Email{" "}
              <a
                href={`mailto:${contactEmail}`}
                className="text-[#5A83A6] underline"
              >
                {contactEmail}
              </a>{" "}
              with your <strong>Registration ID</strong>,{" "}
              <strong>Student Name</strong>, and{" "}
              <strong>Razorpay Payment ID</strong>.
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
