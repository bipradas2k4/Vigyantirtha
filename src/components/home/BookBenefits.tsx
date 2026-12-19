import Image from "next/image";
import Link from "next/link";
import { ArrowRight, BookOpenCheck, RefreshCw, Target } from "lucide-react";

const PILLARS = [
  {
    icon: Target,
    title: "Board-Focused Content",
    description:
      "Every chapter highlights high-weightage concepts, important formulas, diagrams, and frequently asked CBSE & ICSE exam questions.",
  },
  {
    icon: RefreshCw,
    title: "Latest Syllabus & Pattern",
    description:
      "Updated for the 2026–27 academic session including competency-based MCQs, assertion-reason, and case-study problems.",
  },
  {
    icon: BookOpenCheck,
    title: "Practice, Analyze, Improve",
    description:
      "Pair concise concept eBooks with solved chapter-wise test papers so students learn clearly and check mistakes fast.",
  },
];

export function BookBenefits() {
  return (
    <section className="border-t border-[#E5E7EB] bg-[#F7F8FA] py-12 sm:py-16">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6">
        <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-10">
          {/* Left: Real 4:3 Studio Daylight eBooks Showcase Photo */}
          <div className="lg:col-span-5">
            <div className="overflow-hidden rounded-lg border border-[#E5E7EB] bg-white shadow-xs">
              <div className="relative aspect-[4/3] w-full">
                <Image
                  src="/images/banners/ebooks-showcase.jpg"
                  alt="Vigyan Tirtha Mathematics, Science, and Computer study guides beside a tablet PDF"
                  fill
                  quality={95}
                  sizes="(max-width: 1024px) 100vw, 42vw"
                  className="object-cover"
                />
              </div>
            </div>
          </div>

          {/* Right: Structured Editorial Copy & 3 Pillars */}
          <div className="lg:col-span-7">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-[#E31E24]">
              Why Students &amp; Parents Choose Us
            </p>
            <h2 className="mt-1 font-heading text-2xl font-extrabold tracking-tight text-[#111827] sm:text-3xl">
              Prepare Smarter with Vigyan Tirtha eBooks
            </h2>
            <p className="mt-2 text-sm text-[#4B5563]">
              Clear, well-structured PDF study material prepared for real school and board exams — priced honestly at a flat ₹149.
            </p>

            <div className="mt-6 space-y-3">
              {PILLARS.map((pillar) => {
                const Icon = pillar.icon;
                return (
                  <div
                    key={pillar.title}
                    className="flex items-start gap-3.5 rounded-lg border border-[#E5E7EB] bg-white p-4 shadow-xs"
                  >
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-[#E5E7EB] bg-[#F7F8FA] text-[#E31E24]">
                      <Icon className="h-[18px] w-[18px]" strokeWidth={1.75} />
                    </div>
                    <div>
                      <h3 className="font-heading text-sm font-bold text-[#111827]">
                        {pillar.title}
                      </h3>
                      <p className="mt-0.5 text-xs leading-relaxed text-[#4B5563]">
                        {pillar.description}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="mt-6">
              <Link
                href="/ebooks"
                className="inline-flex h-10 items-center justify-center gap-2 rounded-md bg-[#E31E24] px-5 text-sm font-bold text-white transition-colors duration-150 hover:bg-[#C4161C]"
              >
                Explore eBooks Store
                <ArrowRight className="h-4 w-4" strokeWidth={1.75} />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
