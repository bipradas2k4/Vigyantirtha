"use client";

import Link from "next/link";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Download,
  ShieldCheck,
  FileText,
} from "lucide-react";
import { useEffect, useState } from "react";
import { CLASSES, HERO_BANNERS } from "@/data/products";

export function HeroSection() {
  const [activeSlide, setActiveSlide] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % HERO_BANNERS.length);
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  const banner = HERO_BANNERS[activeSlide];

  return (
    <section className="border-b border-[#E5E7EB] bg-white">
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-9 lg:py-10">
        <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-12 lg:gap-8">
          {/* Left Column */}
          <div className="lg:col-span-6">
            <div className="inline-flex items-center gap-1.5 rounded border border-[#E5E7EB] bg-[#F7F8FA] px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide text-[#374151]">
              <ShieldCheck className="h-3.5 w-3.5 text-[#16A34A]" strokeWidth={1.75} />
              Trusted by CBSE &amp; ICSE Students (Classes 5–10)
            </div>

            <h1 className="mt-3 font-heading text-2xl font-extrabold leading-[1.18] tracking-tight text-[#111827] sm:text-3xl lg:text-[40px]">
              Master Science, Maths &amp; Computer —{" "}
              <span className="text-[#E31E24]">eBooks &amp; Test Papers</span> at Only{" "}
              <span className="inline-block rounded bg-[#FFF7ED] px-1.5 py-0.5 text-[#C2410C] tabular-nums">
                ₹149
              </span>
            </h1>

            <p className="mt-2.5 max-w-xl text-sm leading-relaxed text-[#4B5563]">
              Chapter-wise notes, board pattern test papers, and step-by-step solutions prepared by Vigyan Tirtha Science Academy. Download PDF immediately after purchase.
            </p>

            {/* Quick Select Class Pills */}
            <div className="mt-4">
              <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wide text-[#6B7280]">
                Select Your Class
              </p>
              <div className="flex flex-wrap gap-1.5">
                {CLASSES.map((cls) => (
                  <Link
                    key={cls}
                    href={`/store?class=${cls}`}
                    className="rounded-md border border-[#E5E7EB] bg-[#F7F8FA] px-3 py-1.5 text-xs font-bold text-[#111827] transition-colors duration-150 hover:border-[#E31E24] hover:bg-[#FEF2F2] hover:text-[#E31E24]"
                  >
                    Class {cls}
                  </Link>
                ))}
              </div>
            </div>

            {/* CTAs */}
            <div className="mt-5 flex flex-col gap-2.5 sm:flex-row sm:items-center">
              <Link
                href="/store"
                className="inline-flex h-11 items-center justify-center gap-2 rounded-md bg-[#E31E24] px-5 text-sm font-bold text-white transition-colors duration-150 hover:bg-[#C4161C]"
              >
                Explore ₹149 Store
                <ArrowRight className="h-4 w-4" strokeWidth={1.75} />
              </Link>
              <Link
                href="/product/cbse-class-10-science-board-test-papers-2026-27"
                className="inline-flex h-11 items-center justify-center gap-2 rounded-md border border-[#D1D5DB] bg-white px-5 text-sm font-bold text-[#111827] transition-colors duration-150 hover:border-[#111827] hover:bg-[#F7F8FA]"
              >
                <Download className="h-4 w-4 text-[#E31E24]" strokeWidth={1.75} />
                View Free Sample
              </Link>
            </div>
          </div>

          {/* Right Column: Flat Editorial Banner Carousel */}
          <div className="lg:col-span-6">
            <div className="relative overflow-hidden rounded-lg border border-[#1E293B] shadow-xs">
              <div
                className={`h-1.5 w-full ${banner.accentBar}`}
              />
              <div
                className={`relative flex min-h-[240px] flex-col justify-between p-6 text-white transition-colors duration-200 sm:min-h-[268px] sm:p-7 ${banner.bgClass}`}
                style={{
                  backgroundImage:
                    "linear-gradient(to right, rgba(255,255,255,0.04) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.04) 1px, transparent 1px)",
                  backgroundSize: "24px 24px",
                }}
              >
                <div>
                  <span className="inline-flex items-center gap-1.5 rounded bg-white/10 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide text-white border border-white/15">
                    <FileText className="h-3 w-3 text-[#F97316]" strokeWidth={1.75} />
                    {banner.badge}
                  </span>

                  <h2 className="mt-4 font-heading text-2xl font-extrabold leading-tight tracking-tight sm:text-[28px]">
                    {banner.title}
                  </h2>
                  <p className="mt-2 max-w-md text-sm text-gray-300">
                    {banner.subtitle}
                  </p>
                </div>

                <div className="mt-6 flex flex-wrap items-end justify-between gap-3 border-t border-white/15 pt-4">
                  <div className="flex items-baseline gap-2.5">
                    <span className="rounded bg-[#E31E24] px-2.5 py-1 font-heading text-lg font-extrabold text-white tabular-nums sm:text-xl">
                      {banner.priceText}
                    </span>
                    <span className="text-xs font-medium text-gray-400 line-through tabular-nums">
                      MRP {banner.mrpText}
                    </span>
                    <span className="rounded bg-[#16A34A] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white">
                      70% OFF
                    </span>
                  </div>

                  <Link
                    href={banner.href}
                    className="inline-flex items-center gap-1.5 rounded-md bg-white px-4 py-2 text-xs font-bold text-[#111827] transition-colors duration-150 hover:bg-[#FEF2F2] hover:text-[#E31E24]"
                  >
                    {banner.cta}
                    <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.75} />
                  </Link>
                </div>
              </div>

              {/* Prev/Next Controls */}
              <button
                type="button"
                onClick={() =>
                  setActiveSlide(
                    (prev) => (prev - 1 + HERO_BANNERS.length) % HERO_BANNERS.length
                  )
                }
                aria-label="Previous banner"
                className="absolute left-2 top-1/2 -translate-y-1/2 rounded border border-white/20 bg-[#111827]/80 p-1 text-white transition-colors duration-150 hover:bg-[#E31E24]"
              >
                <ChevronLeft className="h-4 w-4" strokeWidth={1.75} />
              </button>
              <button
                type="button"
                onClick={() =>
                  setActiveSlide((prev) => (prev + 1) % HERO_BANNERS.length)
                }
                aria-label="Next banner"
                className="absolute right-2 top-1/2 -translate-y-1/2 rounded border border-white/20 bg-[#111827]/80 p-1 text-white transition-colors duration-150 hover:bg-[#E31E24]"
              >
                <ChevronRight className="h-4 w-4" strokeWidth={1.75} />
              </button>

              {/* Pagination Indicators */}
              <div className="flex items-center justify-center gap-1.5 border-t border-white/10 bg-[#0F172A] py-2">
                {HERO_BANNERS.map((b, idx) => (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => setActiveSlide(idx)}
                    aria-label={`Go to slide ${idx + 1}`}
                    className={`h-1.5 rounded-sm transition-all duration-150 ${
                      idx === activeSlide ? "w-6 bg-[#E31E24]" : "w-2 bg-white/30"
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
