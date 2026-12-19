import Image from "next/image";
import Link from "next/link";
import { Home, Laptop, MapPin, Phone, Quote } from "lucide-react";
import { ENQUIRY_PHONE, ENQUIRY_PHONE_DISPLAY } from "@/data/products";

export function FoundersNote() {
  return (
    <section
      id="offline-classes"
      className="scroll-mt-20 border-t border-[#E5E7EB] bg-white py-12 sm:py-16"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left: Offline & Online Classes Card */}
          <div className="flex flex-col justify-between rounded-lg border border-[#E5E7EB] bg-[#F7F8FA] p-5 sm:p-7 lg:col-span-7">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FEF2F2] px-3 py-1 text-[11px] font-extrabold text-[#E31E24]">
                <MapPin className="h-3.5 w-3.5" />
                Santipur &amp; Nadia District Coaching
              </span>
              <h2 className="mt-3 font-heading text-2xl font-extrabold tracking-tight text-[#111827] sm:text-3xl">
                Offline Classes in Santipur &amp; Live Online Classes Across Nadia
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[#4B5563]">
                Along with our Flat ₹149 digital library, Vigyan Tirtha Science Academy offers personalized Mathematics, Science &amp; Computer coaching for CBSE, ICSE, and WBBSE (West Bengal Board) students (Classes 5–10).
              </p>

              <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="rounded-xl border border-[#E5E7EB] bg-white p-4 shadow-2xs">
                  <div className="flex items-center gap-2">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#FEF2F2] text-[#E31E24]">
                      <Home className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="font-heading text-sm font-extrabold text-[#111827]">
                        Offline Classes
                      </p>
                      <p className="text-[11px] font-semibold text-[#16A34A]">
                        Santipur, Nadia (WB)
                      </p>
                    </div>
                  </div>
                  <p className="mt-2.5 text-xs leading-relaxed text-[#4B5563]">
                    Small-batch in-person guidance in Santipur (PIN 741404) with regular class tests and parent updates.
                  </p>
                </div>

                <div className="rounded-xl border border-[#E5E7EB] bg-white p-4 shadow-2xs">
                  <div className="flex items-center gap-2">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#EFF6FF] text-[#2563EB]">
                      <Laptop className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="font-heading text-sm font-extrabold text-[#111827]">
                        Live Online Classes
                      </p>
                      <p className="text-[11px] font-semibold text-[#2563EB]">
                        Across Nadia District
                      </p>
                    </div>
                  </div>
                  <p className="mt-2.5 text-xs leading-relaxed text-[#4B5563]">
                    Interactive live sessions with doubt solving, digital notes, and scheduled board-pattern assessments.
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <a
                href={`tel:${ENQUIRY_PHONE}`}
                className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-[#E31E24] px-5 text-sm font-bold text-white shadow-sm transition hover:bg-[#C4161C]"
              >
                <Phone className="h-4 w-4" />
                Enquire Now: {ENQUIRY_PHONE_DISPLAY}
              </a>
              <Link
                href="/contact"
                className="inline-flex h-11 items-center justify-center rounded-lg border border-[#D1D5DB] bg-white px-5 text-sm font-bold text-[#111827] transition hover:border-[#111827]"
              >
                Contact Academy
              </Link>
            </div>
          </div>

          {/* Right: Founder's Note (Adda247 Style) */}
          <div className="relative flex flex-col justify-between rounded-lg border border-[#E5E7EB] bg-white p-5 shadow-xs sm:p-7 lg:col-span-5">
            <div>
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold uppercase tracking-wider text-[#E31E24]">
                  Founder&apos;s Note
                </span>
                <Quote className="h-7 w-7 text-[#FEF2F2] fill-[#FEF2F2]" />
              </div>

              <p className="mt-4 text-sm leading-relaxed text-[#374151]">
                &ldquo;Every student deserves clear, well-structured Science, Maths, and Computer study material — without expensive books or confusing notes. At <strong className="text-[#111827]">Vigyan Tirtha</strong>, we built our <strong className="text-[#E31E24]">Flat ₹149</strong> digital library so CBSE &amp; ICSE students can revise smarter, practice real exam papers, and walk into every test with confidence.&rdquo;
              </p>
            </div>

            <div className="mt-6 flex items-center gap-3.5 border-t border-[#F3F4F6] pt-5">
              <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-full border-2 border-[#E31E24]/25 bg-[#F7F8FA]">
                <Image
                  src="/images/instructor.png"
                  alt="Bipra Das - Founder, Vigyan Tirtha Science Academy"
                  fill
                  className="object-cover object-top"
                  sizes="56px"
                />
              </div>
              <div>
                <p className="font-heading text-base font-extrabold text-[#111827]">
                  Bipra Das
                </p>
                <p className="text-xs font-semibold text-[#4B5563]">
                  Founder &amp; Lead Educator, Vigyan Tirtha Science Academy
                </p>
                <p className="text-[11px] font-medium text-[#6B7280]">
                  B.Sc. Botany • Santipur, Nadia
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
