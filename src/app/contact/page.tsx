import Link from "next/link";
import { Clock, Mail, MapPin, Phone, UserCheck } from "lucide-react";
import { AcademyHeader } from "@/components/AcademyHeader";
import { DecorativeBackdrop } from "@/components/DecorativeBackdrop";
import { SiteFooter } from "@/components/SiteFooter";

export default function ContactPage() {
  const contactEmail =
    process.env.NEXT_PUBLIC_CONTACT_EMAIL?.trim() || "bimandas2k7@gmail.com";
  const contactPhone = process.env.NEXT_PUBLIC_CONTACT_PHONE?.trim();

  return (
    <div className="relative min-h-screen pb-16 pt-8">
      <DecorativeBackdrop />
      <main className="relative z-10 px-4 sm:px-6">
        <AcademyHeader title="Contact Us" showInstructorBadge={false} />
        <div className="mx-auto max-w-3xl space-y-6 rounded-[28px] border-2 border-[#7298B5] bg-[#FFFCF8]/95 p-6 text-sm leading-relaxed text-[#14253D] shadow-[0_14px_40px_rgba(20,37,61,0.08)] sm:p-8">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-wider text-[#7198B5]">
              Official Academy Information
            </p>
            <h2 className="mt-1 font-heading text-2xl font-extrabold text-[#14253D]">
              Vigyan Tirtha Science Academy
            </h2>
            <p className="mt-1 text-[#14253D]/80">
              Dedicated CBSE (Classes 5–10) &amp; ICSE (Classes 5–9) coaching in
              Science, Mathematics, and Basic Computer, led by Bipra Das.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="rounded-2xl border border-[#7298B5]/35 bg-[#FFF8F0] p-4">
              <div className="flex items-center gap-2 font-extrabold text-[#14253D]">
                <UserCheck className="h-4 w-4 text-[#6B9B72]" />
                <span>Proprietor &amp; Lead Educator</span>
              </div>
              <p className="mt-1.5 font-semibold">Bipra Das (B.Sc. Botany)</p>
            </div>

            <div className="rounded-2xl border border-[#7298B5]/35 bg-[#FFF8F0] p-4">
              <div className="flex items-center gap-2 font-extrabold text-[#14253D]">
                <MapPin className="h-4 w-4 text-[#7298B5]" />
                <span>Registered Operating Address</span>
              </div>
              <p className="mt-1.5 font-semibold">
                Shantipur, Nadia District, West Bengal &ndash; 741404, India
              </p>
            </div>

            <div className="rounded-2xl border border-[#7298B5]/35 bg-[#FFF8F0] p-4">
              <div className="flex items-center gap-2 font-extrabold text-[#14253D]">
                <Mail className="h-4 w-4 text-[#D97A73]" />
                <span>Support Email</span>
              </div>
              <p className="mt-1.5 font-semibold">
                <a
                  href={`mailto:${contactEmail}`}
                  className="text-[#5A83A6] underline underline-offset-2 hover:text-[#14253D]"
                >
                  {contactEmail}
                </a>
              </p>
            </div>

            <div className="rounded-2xl border border-[#7298B5]/35 bg-[#FFF8F0] p-4">
              <div className="flex items-center gap-2 font-extrabold text-[#14253D]">
                <Clock className="h-4 w-4 text-[#6B9B72]" />
                <span>Support &amp; Consultation Hours</span>
              </div>
              <p className="mt-1.5 font-semibold">
                Monday &ndash; Saturday, 9:00 AM &ndash; 8:00 PM IST
              </p>
            </div>

            {contactPhone && (
              <div className="rounded-2xl border border-[#7298B5]/35 bg-[#FFF8F0] p-4 sm:col-span-2">
                <div className="flex items-center gap-2 font-extrabold text-[#14253D]">
                  <Phone className="h-4 w-4 text-[#6B9B72]" />
                  <span>Phone / WhatsApp Support</span>
                </div>
                <p className="mt-1.5 font-semibold">{contactPhone}</p>
              </div>
            )}
          </div>

          <div className="rounded-2xl border border-[#7298B5]/30 bg-[#EEF5FA]/70 p-4 text-xs font-semibold text-[#14253D]/85">
            For admission queries, payment assistance, or offline home tuition
            fee discussions in Shantipur (741404), please submit the Student
            Registration Form or write to{" "}
            <a href={`mailto:${contactEmail}`} className="underline">
              {contactEmail}
            </a>{" "}
            with your Registration ID.
          </div>

          <div className="pt-1">
            <Link
              href="/"
              className="inline-block rounded-xl bg-[#6B9B72] px-5 py-2.5 font-heading text-sm font-bold text-white hover:bg-[#5E8D65]"
            >
              Back to Student Registration
            </Link>
          </div>
        </div>
        <SiteFooter />
      </main>
    </div>
  );
}
