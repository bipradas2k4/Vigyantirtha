import Link from "next/link";
import { AcademyHeader } from "@/components/AcademyHeader";
import { DecorativeBackdrop } from "@/components/DecorativeBackdrop";

export default function TermsPage() {
  return (
    <div className="relative min-h-screen pb-16 pt-8">
      <DecorativeBackdrop />
      <main className="relative z-10 px-4 sm:px-6">
        <AcademyHeader title="Terms of Admission" showInstructorBadge={false} />
        <div className="mx-auto max-w-3xl space-y-5 rounded-[28px] border-2 border-[#7298B5] bg-[#FFFCF8]/95 p-6 text-sm leading-relaxed text-[#14253D] shadow-[0_14px_40px_rgba(20,37,61,0.08)] sm:p-8">
          <p className="font-bold text-[#7198B5]">
            Vigyan Tirtha Science Academy &bull; Academic Admission Terms
          </p>
          <section className="space-y-2">
            <h3 className="font-heading text-lg font-bold">
              1. Course &amp; Eligibility
            </h3>
            <p>
              Online classes are offered across Nadia District, West Bengal for
              CBSE (Classes 5–10) and ICSE (Classes 5–9) students. Offline home
              tuition is exclusively available within Shantipur, West Bengal.
            </p>
          </section>
          <section className="space-y-2">
            <h3 className="font-heading text-lg font-bold">
              2. Fees &amp; Payments
            </h3>
            <p>
              The online session fee (₹499 one-time for one complete academic
              session) is payable securely through Razorpay. Offline home
              tuition fees are discussed with the parent/guardian prior to
              assigning a payable fee.
            </p>
          </section>
          <section className="space-y-2">
            <h3 className="font-heading text-lg font-bold">
              3. Accurate Details &amp; Conduct
            </h3>
            <p>
              Parents and students must provide accurate contact, board,
              standard, and address details during registration. Vigyan Tirtha
              Science Academy reserves the right to verify location eligibility
              for Shantipur offline home tuition.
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
      </main>
    </div>
  );
}
