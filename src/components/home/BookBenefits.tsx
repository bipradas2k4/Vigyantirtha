import Link from "next/link";
import { ArrowRight, BookOpenCheck, RefreshCw, Target } from "lucide-react";

const PILLARS = [
  {
    icon: Target,
    title: "Board-Focused Content",
    description:
      "Every chapter highlights high-weightage concepts, important formulas, diagrams, and frequently asked CBSE & ICSE exam questions.",
    accent: "bg-[#FEF2F2] text-[#E31E24]",
  },
  {
    icon: RefreshCw,
    title: "Latest Syllabus & Pattern",
    description:
      "Strictly revised for the 2026–27 academic session including competency-based MCQs, assertion-reason, and case-study problems.",
    accent: "bg-[#F0FDF4] text-[#16A34A]",
  },
  {
    icon: BookOpenCheck,
    title: "Practice, Analyze, Improve",
    description:
      "Pair crisp concept eBooks with solved chapter-wise test papers so students learn faster, check mistakes, and build real exam confidence.",
    accent: "bg-[#EFF6FF] text-[#2563EB]",
  },
];

export function BookBenefits() {
  return (
    <section className="border-t border-[#E5E7EB] bg-[#F7F8FA] py-12 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-extrabold uppercase tracking-wider text-[#E31E24]">
            Why Students &amp; Parents Choose Us
          </p>
          <h2 className="mt-1 font-heading text-2xl font-extrabold tracking-tight text-[#111827] sm:text-3xl">
            Prepare Smarter with Vigyan Tirtha eBooks
          </h2>
          <p className="mt-2 text-sm text-[#4B5563]">
            Structured study packs built to reduce exam stress and boost scores — all at one honest price of ₹149.
          </p>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-3">
          {PILLARS.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <div
                key={pillar.title}
                className="rounded-xl border border-[#E5E7EB] bg-white p-6 shadow-sm transition hover:shadow-md"
              >
                <div
                  className={`flex h-12 w-12 items-center justify-center rounded-xl ${pillar.accent}`}
                >
                  <Icon className="h-6 w-6" />
                </div>
                <h3 className="mt-4 font-heading text-lg font-extrabold text-[#111827]">
                  {pillar.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#4B5563]">
                  {pillar.description}
                </p>
              </div>
            );
          })}
        </div>

        <div className="mt-8 text-center">
          <Link
            href="/ebooks"
            className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-[#E31E24] px-6 text-sm font-bold text-white shadow-sm transition hover:bg-[#C4161C]"
          >
            Explore eBooks Store
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}
