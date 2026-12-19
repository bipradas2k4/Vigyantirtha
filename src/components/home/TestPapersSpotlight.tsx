import Link from "next/link";
import { ArrowRight, CheckCircle2, FileCheck2, FileText, Layers } from "lucide-react";

const HIGHLIGHTS = [
  {
    icon: Layers,
    title: "Chapter-Wise Tests",
    desc: "Unit-by-unit practice sets for every chapter",
  },
  {
    icon: FileText,
    title: "Full-Length Board Papers",
    desc: "80-mark CBSE & ICSE exam format papers",
  },
  {
    icon: FileCheck2,
    title: "Step-by-Step Solutions",
    desc: "Complete marking scheme and diagrams",
  },
];

export function TestPapersSpotlight() {
  return (
    <section className="bg-white py-10 sm:py-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div
          className="overflow-hidden rounded-lg border border-[#1E293B] bg-[#111827] p-6 text-white sm:p-8 lg:p-10"
          style={{
            backgroundImage:
              "linear-gradient(to right, rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.03) 1px, transparent 1px)",
            backgroundSize: "24px 24px",
          }}
        >
          <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-12 lg:gap-8">
            {/* Left Copy */}
            <div className="lg:col-span-7">
              <span className="inline-block rounded bg-[#E31E24] px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide text-white">
                Test Papers Spotlight
              </span>
              <h2 className="mt-3 font-heading text-2xl font-extrabold leading-tight tracking-tight sm:text-3xl">
                One Pack, Every Chapter Test You Need —{" "}
                <span className="text-[#F97316] tabular-nums">Only ₹149</span>
              </h2>
              <p className="mt-2.5 max-w-xl text-sm leading-relaxed text-gray-300">
                Practice board-aligned test papers with complete stepwise solutions for Science, Mathematics &amp; Computer / IT — ready to download and print.
              </p>

              <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
                {HIGHLIGHTS.map((item) => {
                  const Icon = item.icon;
                  return (
                    <div
                      key={item.title}
                      className="rounded-md border border-white/15 bg-[#1E293B] p-3.5"
                    >
                      <Icon className="h-4 w-4 text-[#F97316]" strokeWidth={1.75} />
                      <p className="mt-2 font-heading text-xs font-bold text-white">
                        {item.title}
                      </p>
                      <p className="mt-0.5 text-[11px] text-gray-300">
                        {item.desc}
                      </p>
                    </div>
                  );
                })}
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <Link
                  href="/test-papers"
                  className="inline-flex h-10 items-center justify-center gap-2 rounded-md bg-[#E31E24] px-5 text-sm font-bold text-white transition-colors duration-150 hover:bg-[#C4161C]"
                >
                  Explore Test Papers
                  <ArrowRight className="h-4 w-4" strokeWidth={1.75} />
                </Link>
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-gray-300">
                  <CheckCircle2 className="h-4 w-4 text-[#16A34A]" strokeWidth={1.75} />
                  Download PDF immediately after purchase
                </span>
              </div>
            </div>

            {/* Right Value Card */}
            <div className="lg:col-span-5">
              <div className="rounded-lg border border-[#E5E7EB] bg-white p-5 text-[#111827] shadow-xs">
                <div className="flex items-center justify-between">
                  <span className="rounded bg-[#FEF2F2] px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-[#E31E24]">
                    Board Series 2026–27
                  </span>
                  <span className="rounded bg-[#F0FDF4] px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-[#16A34A]">
                    70% OFF
                  </span>
                </div>

                <h3 className="mt-3 font-heading text-lg font-extrabold text-[#111827]">
                  CBSE &amp; ICSE Test Paper Packs
                </h3>
                <p className="mt-0.5 text-xs text-[#4B5563]">
                  Classes 5 to 10 • Maths, Science &amp; Computer / IT
                </p>

                <ul className="mt-4 space-y-2 text-xs font-medium text-[#374151]">
                  {[
                    "Assertion-Reason & Case-Based Questions",
                    "Solved Numericals & Labelled Diagrams",
                    "Board Marking Scheme Answer Keys",
                    "Clean A4 Printable PDF Format",
                  ].map((point) => (
                    <li key={point} className="flex items-start gap-2">
                      <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#16A34A]" strokeWidth={1.75} />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-4 flex items-baseline gap-2 border-t border-[#E5E7EB] pt-3.5">
                  <span className="font-heading text-2xl font-extrabold text-[#111827] tabular-nums">
                    ₹149
                  </span>
                  <span className="text-xs font-medium text-[#9CA3AF] line-through tabular-nums">
                    ₹499
                  </span>
                  <span className="ml-auto rounded bg-[#FFF7ED] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-[#C2410C]">
                    Flat Price
                  </span>
                </div>

                <Link
                  href="/test-papers"
                  className="mt-3.5 flex h-10 w-full items-center justify-center rounded-md bg-[#111827] text-xs font-bold text-white transition-colors duration-150 hover:bg-[#E31E24]"
                >
                  Browse All Test Papers
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
