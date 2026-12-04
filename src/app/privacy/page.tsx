import Link from "next/link";
import { AcademyHeader } from "@/components/AcademyHeader";
import { DecorativeBackdrop } from "@/components/DecorativeBackdrop";
import { SiteFooter } from "@/components/SiteFooter";

export default function PrivacyPage() {
  const contactEmail =
    process.env.NEXT_PUBLIC_CONTACT_EMAIL?.trim() || "bimandas2k7@gmail.com";

  return (
    <div className="relative min-h-screen pb-16 pt-8">
      <DecorativeBackdrop />
      <main className="relative z-10 px-4 sm:px-6">
        <AcademyHeader title="Privacy Policy" showInstructorBadge={false} />
        <div className="mx-auto max-w-3xl space-y-5 rounded-[28px] border-2 border-[#7298B5] bg-[#FFFCF8]/95 p-6 text-sm leading-relaxed text-[#14253D] shadow-[0_14px_40px_rgba(20,37,61,0.08)] sm:p-8">
          <p className="font-bold text-[#7198B5]">
            Vigyan Tirtha Science Academy &bull; Student &amp; Parent Privacy
          </p>
          <section className="space-y-2">
            <h3 className="font-heading text-lg font-bold">
              1. Information We Collect
            </h3>
            <p>
              We collect student and parent/guardian names, phone numbers,
              optional email/date of birth, school, board, class, subjects, and
              service location solely for admission processing, batch
              coordination, academic communication, and fee receipts.
            </p>
          </section>
          <section className="space-y-2">
            <h3 className="font-heading text-lg font-bold">
              2. Payment Security (Razorpay)
            </h3>
            <p>
              All online fee payments are processed securely through Razorpay.
              Vigyan Tirtha Science Academy never collects or stores debit/credit
              card numbers, CVVs, netbanking passwords, or UPI PINs.
            </p>
          </section>
          <section className="space-y-2">
            <h3 className="font-heading text-lg font-bold">
              3. Data Protection &amp; Grievance Contact
            </h3>
            <p>
              Student and parent records are protected by strict server-side
              access controls and row-level database security, accessible only
              to authorized academy administration (Bipra Das). We never sell or
              share student data with third-party marketers. For data queries or
              corrections, contact{" "}
              <a
                href={`mailto:${contactEmail}`}
                className="text-[#5A83A6] underline"
              >
                {contactEmail}
              </a>{" "}
              (Shantipur, Nadia District, West Bengal &ndash; 741404).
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
