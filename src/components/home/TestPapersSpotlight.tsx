import Image from "next/image";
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
    <section className="bg-white py-10 sm:py-14">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6">
        <div className="overflow-hidden rounded-lg border border-[#1E293B] bg-[#111827] text-white">
          <div className="grid grid-cols-1 items-center gap-6 p-6 sm:p-8 lg:grid-cols-12 lg:gap-8 lg:p-10">
            {/* Left Copy */}
            <div className="lg:col-span-6">
              <span className="inline-block rounded bg-[#E31E24] px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide text-white">
                Test Papers Spotlight
              </span>
              <h2 className="mt-3 font-heading text-2xl font-extrabold leading-tight tracking-tight sm:text-3xl">
                One Pack, Every Chapter Test You Need —{" "}
                <span className="text-[#F97316] tabular-nums">Only ₹149</span>
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-gray-300">
                Practice board-aligned test papers with complete stepwise solutions for Science, Mathematics &amp; Computer / IT — ready to download and print immediately.
              </p>

              <div className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                {HIGHLIGHTS.map((item) => {
                  const Icon = item.icon;
                  return (
                    <div
                      key={item.title}
                      className="rounded-md border border-white/15 bg-[#1E293B] p-3"
                    >
                      <Icon className="h-4 w-4 text-[#F97316]" strokeWidth={1.75} />
                      <p className="mt-1.5 font-heading text-xs font-bold text-white">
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
                  A4 printable PDFs included
                </span>
              </div>
            </div>

            {/* Right: Real 16:9 Studio-Lit Editorial Photo */}
            <div className="lg:col-span-6">
              <Link
                href="/test-papers"
                className="block overflow-hidden rounded-lg border border-white/15"
              >
                <div className="relative aspect-[16/9] w-full">
                  <Image
                    src="/images/banners/test-series-spotlight.jpg"
                    alt="Vigyan Tirtha printed CBSE and ICSE board test paper booklets and tablet sheet"
                    fill
                    quality={95}
                    sizes="(max-width: 1024px) 100vw, 50vw"
                    className="object-cover"
                  />
                </div>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
