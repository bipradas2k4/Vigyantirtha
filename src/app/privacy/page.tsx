import Link from "next/link";
import { AcademyHeader } from "@/components/AcademyHeader";
import { DecorativeBackdrop } from "@/components/DecorativeBackdrop";

export default function PrivacyPage() {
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
              We collect student and parent/guardian contact details, school,
              board, class, subjects, and service location solely to process
              admission, coordinate schedules, and manage fee payments.
            </p>
          </section>
          <section className="space-y-2">
            <h3 className="font-heading text-lg font-bold">
              2. Payment Security
            </h3>
            <p>
              All online payments are processed via Razorpay. Vigyan Tirtha
              Science Academy never stores card numbers, CVVs, or UPI PINs on
              its servers.
            </p>
          </section>
          <section className="space-y-2">
            <h3 className="font-heading text-lg font-bold">
              3. Restricted Access
            </h3>
            <p>
              Student and parent records are protected by strict access controls
              and are accessible only to authorized academy administration for
              admission, communication, and academic purposes.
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
