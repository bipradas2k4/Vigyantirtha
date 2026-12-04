import Link from "next/link";
import { AcademyHeader } from "@/components/AcademyHeader";
import { DecorativeBackdrop } from "@/components/DecorativeBackdrop";
import { SiteFooter } from "@/components/SiteFooter";

export default function ShippingPolicyPage() {
  return (
    <div className="relative min-h-screen pb-16 pt-8">
      <DecorativeBackdrop />
      <main className="relative z-10 px-4 sm:px-6">
        <AcademyHeader
          title="Service Delivery Policy"
          showInstructorBadge={false}
        />
        <div className="mx-auto max-w-3xl space-y-5 rounded-[28px] border-2 border-[#7298B5] bg-[#FFFCF8]/95 p-6 text-sm leading-relaxed text-[#14253D] shadow-[0_14px_40px_rgba(20,37,61,0.08)] sm:p-8">
          <p className="font-bold text-[#7198B5]">
            Vigyan Tirtha Science Academy &bull; Educational Coaching Service
            Delivery
          </p>

          <section className="space-y-2">
            <h3 className="font-heading text-lg font-bold">
              1. Nature of Services (No Physical Shipping)
            </h3>
            <p>
              Vigyan Tirtha Science Academy provides academic coaching and
              tuition services for CBSE (Classes 5–10) and ICSE (Classes 5–9).
              We do not ship physical merchandise through courier services; all
              registration confirmations, study schedules, and batch details are
              delivered digitally or in person at the student&apos;s residence
              (for Shantipur offline tuition).
            </p>
          </section>

          <section className="space-y-2">
            <h3 className="font-heading text-lg font-bold">
              2. Online Classes Delivery (Nadia District, West Bengal)
            </h3>
            <p>
              Immediately upon successful payment verification through Razorpay,
              an Admission Confirmation Receipt with your Registration ID and
              Payment ID is displayed. Class timetable, batch link, and study
              instructions (5 days per week for one complete academic session)
              are shared via the registered mobile number/email within{" "}
              <strong>24&ndash;48 hours</strong>.
            </p>
          </section>

          <section className="space-y-2">
            <h3 className="font-heading text-lg font-bold">
              3. Offline Home Tuition Delivery (Shantipur Only)
            </h3>
            <p>
              After registration, our lead mentor contacts the parent/guardian
              within <strong>1&ndash;2 business days</strong> to finalize
              schedule (3 classes per week) and tuition fee. Following
              administrator approval and fee payment, home tuition sessions
              commence within <strong>2&ndash;3 business days</strong> within
              Shantipur, West Bengal (PIN 741404).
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
