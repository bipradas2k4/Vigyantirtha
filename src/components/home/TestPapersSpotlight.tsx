import Link from "next/link";
import { ArrowRight, CheckCircle2, FileCheck2, FileText, Layers } from "lucide-react";

const HIGHLIGHTS = [
  {
    icon: Layers,
    title: "Chapter-Wise Tests",
    desc: "Targeted concept drills for every unit",
  },
  {
    icon: FileText,
    title: "Full-Length Board Papers",
    desc: "Real 80-mark CBSE & ICSE exam format",
  },
  {
    icon: FileCheck2,
    title: "Step-by-Step Solutions",
    desc: "Complete marking scheme & diagrams",
  },
];

export function TestPapersSpotlight() {
  return (
    <section className="bg-white py-12 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#111827] via-[#1E2022] to-[#7F1D1D] p-6 text-white shadow-xl sm:p-10 lg:p-12">
          {/* Subtle Accent Glow */}
          <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-[#E31E24]/30 blur-3xl" />

          <div className="relative z-10 grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
            {/* Left Copy */}
            <div className="lg:col-span-7">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E31E24] px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-white">
                Test Papers Spotlight
              </span>
              <h2 className="mt-4 font-heading text-2xl font-extrabold leading-tight sm:text-3xl lg:text-4xl">
                One Pack, Every Chapter Test You Need —{" "}
                <span className="text-[#FDE047] tabular-nums">Only ₹149</span>
              </h2>
              <p className="mt-3 max-w-xl text-sm leading-relaxed text-gray-300 sm:text-base">
                Stop searching across random websites. Practice structured, board-aligned test papers with detailed stepwise answers for Science, Mathematics &amp; Computer / IT.
              </p>

              <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
                {HIGHLIGHTS.map((item) => {
                  const Icon = item.icon;
                  return (
                    <div
                      key={item.title}
                      className="rounded-xl border border-white/10 bg-white/5 p-3.5 backdrop-blur-xs"
                    >
                      <Icon className="h-5 w-5 text-[#F97316]" />
                      <p className="mt-2 font-heading text-sm font-bold text-white">
                        {item.title}
                      </p>
                      <p className="mt-0.5 text-[11px] text-gray-300">
                        {item.desc}
                      </p>
                    </div>
                  );
                })}
              </div>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <Link
                  href="/test-papers"
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-[#E31E24] px-6 text-sm font-bold text-white shadow-md transition hover:bg-[#C4161C]"
                >
                  Explore Test Papers
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-gray-300">
                  <CheckCircle2 className="h-4 w-4 text-[#4ADE80]" />
                  Instant PDF Download • Print Ready
                </span>
              </div>
            </div>

            {/* Right Value Card */}
            <div className="lg:col-span-5">
              <div className="rounded-2xl border border-white/15 bg-white p-6 text-[#111827] shadow-2xl">
                <div className="flex items-center justify-between">
                  <span className="rounded bg-[#FEF2F2] px-2.5 py-1 text-[11px] font-extrabold text-[#E31E24]">
                    BOARD SPECIAL 2026–27
                  </span>
                  <span className="rounded bg-[#F0FDF4] px-2.5 py-1 text-[11px] font-extrabold text-[#16A34A]">
                    70% OFF
                  </span>
                </div>

                <h3 className="mt-3 font-heading text-xl font-extrabold text-[#111827]">
                  CBSE &amp; ICSE Test Series
                </h3>
                <p className="mt-1 text-xs text-[#4B5563]">
                  Classes 5 to 10 • Maths, Science &amp; Computer / IT
                </p>

                <ul className="mt-4 space-y-2.5 text-xs font-semibold text-[#374151]">
                  {[
                    "Assertion-Reason & Case-Based Questions",
                    "Solved Numericals & Labelled Diagrams",
                    "Real Board Marking Scheme Answers",
                    "Reusable A4 Printable Format",
                  ].map((point) => (
                    <li key={point} className="flex items-start gap-2">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#16A34A]" />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-5 flex items-baseline gap-2 border-t border-dashed border-[#E5E7EB] pt-4">
                  <span className="font-heading text-3xl font-extrabold text-[#111827] tabular-nums">
                    ₹149
                  </span>
                  <span className="text-sm font-medium text-[#9CA3AF] line-through tabular-nums">
                    ₹499
                  </span>
                  <span className="ml-auto rounded bg-[#FFF7ED] px-2 py-0.5 text-[11px] font-extrabold text-[#EA580C]">
                    Flat Price
                  </span>
                </div>

                <Link
                  href="/test-papers"
                  className="mt-4 flex h-11 w-full items-center justify-center rounded-lg bg-[#111827] text-sm font-bold text-white transition hover:bg-[#E31E24]"
                >
                  Browse All Test Papers →
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
