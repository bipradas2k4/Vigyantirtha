import React from "react";
import { BookOpen, CheckCircle2, Home, Laptop, ShieldCheck } from "lucide-react";
import { AcademyHeader } from "@/components/AcademyHeader";
import { DecorativeBackdrop } from "@/components/DecorativeBackdrop";
import { RegistrationForm } from "@/components/RegistrationForm";
import { SiteFooter } from "@/components/SiteFooter";

export default function HomePage() {
  const turnstileSiteKey =
    process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY?.trim() || undefined;

  return (
    <div className="relative min-h-screen overflow-x-hidden pb-16 pt-6 sm:pt-10">
      <DecorativeBackdrop />

      <main className="relative z-10 px-4 sm:px-6">
        <AcademyHeader />
        <RegistrationForm turnstileSiteKey={turnstileSiteKey} />

        {/* Public Course, Pricing & Verification Overview (for parents & Razorpay compliance) */}
        <section
          aria-label="Course & Fee Structure"
          className="relative z-10 mx-auto mt-8 max-w-3xl rounded-[24px] border border-[#7298B5]/60 bg-[#FFFCF8]/95 p-5 shadow-sm sm:p-7"
        >
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-[#7298B5]/20 pb-3">
            <div>
              <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#7198B5]">
                Transparent Fee Structure &amp; Course Eligibility
              </p>
              <h2 className="font-heading text-xl font-extrabold text-[#14253D]">
                Vigyan Tirtha Science Academy &bull; Programs &amp; Fees
              </h2>
            </div>
            <span className="inline-flex items-center gap-1 rounded-full bg-[#6B9B72]/12 px-3 py-1 text-xs font-extrabold text-[#2E5E35]">
              <ShieldCheck className="h-3.5 w-3.5" />
              Verified INR Pricing
            </span>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="rounded-2xl border border-[#6B9B72]/40 bg-[#FFF8F0]/80 p-4 text-xs">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 font-heading text-base font-extrabold text-[#14253D]">
                  <Laptop className="h-4 w-4 text-[#6B9B72]" />
                  Online Classes
                </span>
                <span className="rounded-full bg-[#6B9B72] px-2.5 py-0.5 text-[11px] font-extrabold text-white">
                  ₹499.00
                </span>
              </div>
              <ul className="mt-2.5 space-y-1.5 font-semibold text-[#14253D]/85">
                <li className="flex items-start gap-1.5">
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#6B9B72]" />
                  <span>
                    One-time fee for 1 complete academic session (5 days/week)
                  </span>
                </li>
                <li className="flex items-start gap-1.5">
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#6B9B72]" />
                  <span>Service area: Nadia District, West Bengal</span>
                </li>
                <li className="flex items-start gap-1.5">
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#6B9B72]" />
                  <span>
                    Universal Coupon <strong>VT05</strong>: 5% OFF (₹474.05)
                  </span>
                </li>
              </ul>
            </div>

            <div className="rounded-2xl border border-[#7298B5]/45 bg-[#FFF8F0]/80 p-4 text-xs">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 font-heading text-base font-extrabold text-[#14253D]">
                  <Home className="h-4 w-4 text-[#7298B5]" />
                  Offline Home Tuition
                </span>
                <span className="rounded-full bg-[#F3CB68]/50 px-2.5 py-0.5 text-[11px] font-extrabold text-[#14253D]">
                  ~₹1,500/mo
                </span>
              </div>
              <ul className="mt-2.5 space-y-1.5 font-semibold text-[#14253D]/85">
                <li className="flex items-start gap-1.5">
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#7298B5]" />
                  <span>Indicative ₹1,500/month (Negotiable • 3 days/week)</span>
                </li>
                <li className="flex items-start gap-1.5">
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#7298B5]" />
                  <span>Location: Shantipur, West Bengal only (PIN 741404)</span>
                </li>
                <li className="flex items-start gap-1.5">
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#7298B5]" />
                  <span>Payment permitted only after administrator approval</span>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-4 flex items-start gap-2 rounded-xl bg-[#EEF5FA]/75 px-3.5 py-2.5 text-xs font-semibold text-[#14253D]/85">
            <BookOpen className="mt-0.5 h-4 w-4 shrink-0 text-[#5A83A6]" />
            <span>
              <strong>Eligible Classes &amp; Subjects:</strong> CBSE (Classes
              5–10) &amp; ICSE (Classes 5–9). Class 5 covers All Subjects except
              Bengali; Classes 6+ cover Science, Mathematics, and Basic
              Computer.
            </span>
          </div>
        </section>

        <SiteFooter />
      </main>
    </div>
  );
}
