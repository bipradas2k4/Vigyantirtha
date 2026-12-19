"use client";

import Link from "next/link";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Download,
  ShieldCheck,
  Sparkles,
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
    <section className="relative overflow-hidden border-b border-[#E5E7EB] bg-gradient-to-b from-[#FEF2F2]/55 via-white to-white">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12 lg:py-14">
        <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-10">
          {/* Left Column */}
          <div className="lg:col-span-6">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-[#E31E24]/20 bg-[#FEF2F2] px-3 py-1 text-xs font-bold text-[#E31E24]">
              <ShieldCheck className="h-3.5 w-3.5" />
              Trusted by CBSE &amp; ICSE Students (Classes 5–10)
            </div>

            <h1 className="mt-4 font-heading text-3xl font-extrabold leading-[1.15] tracking-tight text-[#111827] sm:text-4xl lg:text-[44px]">
              Master Science, Maths &amp; Computer —{" "}
              <span className="text-[#E31E24]">eBooks &amp; Test Papers</span> at Only{" "}
              <span className="inline-block rounded-lg bg-[#FFF7ED] px-2 py-0.5 text-[#EA580C] tabular-nums">
                ₹149
              </span>
            </h1>

            <p className="mt-3.5 max-w-xl text-sm leading-relaxed text-[#4B5563] sm:text-base">
              Exam-ready chapter-wise notes, board pattern test papers, and step-by-step solutions prepared by Vigyan Tirtha Science Academy. Instant PDF delivery, mobile &amp; print friendly.
            </p>

            {/* Quick Select Class Pills */}
            <div className="mt-5">
              <p className="mb-2 text-[11px] font-bold uppercase tracking-wider text-[#6B7280]">
                Quick Select Your Class
              </p>
              <div className="flex flex-wrap gap-2">
                {CLASSES.map((cls) => (
                  <Link
                    key={cls}
                    href={`/store?class=${cls}`}
                    className="rounded-full border border-[#E5E7EB] bg-white px-3.5 py-1.5 text-xs font-bold text-[#111827] shadow-2xs transition hover:border-[#E31E24] hover:bg-[#FEF2F2] hover:text-[#E31E24]"
                  >
                    Class {cls}
                  </Link>
                ))}
              </div>
            </div>

            {/* CTAs */}
            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
              <Link
                href="/store"
                className="inline-flex h-12 items-center justify-center gap-2 rounded-lg bg-[#E31E24] px-6 text-sm font-bold text-white shadow-sm transition hover:bg-[#C4161C] hover:shadow-md"
              >
                Explore ₹149 Store
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/product/cbse-class-10-science-board-test-papers-2026-27"
                className="inline-flex h-12 items-center justify-center gap-2 rounded-lg border border-[#D1D5DB] bg-white px-6 text-sm font-bold text-[#111827] transition hover:border-[#111827] hover:bg-[#F7F8FA]"
              >
                <Download className="h-4 w-4 text-[#E31E24]" />
                View Free Sample
              </Link>
            </div>
          </div>

          {/* Right Column: Auto-Playing Adda247-style Promotional Carousel */}
          <div className="lg:col-span-6">
            <div className="relative overflow-hidden rounded-2xl shadow-lg">
              <div
                className={`relative flex min-h-[260px] flex-col justify-between bg-gradient-to-br ${banner.bgClass} p-6 text-white transition-all duration-500 sm:min-h-[300px] sm:p-8`}
              >
                {/* Decorative Glow */}
                <div className="pointer-events-none absolute -right-12 -top-12 h-48 w-48 rounded-full bg-white/10 blur-2xl" />
                <div className="pointer-events-none absolute -bottom-10 -left-10 h-40 w-40 rounded-full bg-[#F97316]/25 blur-2xl" />

                <div className="relative z-10">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-[11px] font-extrabold tracking-wider text-[#FDE047] backdrop-blur-xs">
                    <Sparkles className="h-3 w-3" />
                    {banner.badge}
                  </span>

                  <h2 className="mt-4 font-heading text-2xl font-extrabold leading-tight sm:text-3xl">
                    {banner.title}
                  </h2>
                  <p className="mt-2 max-w-md text-sm text-white/85">
                    {banner.subtitle}
                  </p>
                </div>

                <div className="relative z-10 mt-6 flex flex-wrap items-end justify-between gap-4">
                  <div className="flex items-baseline gap-2.5">
                    <span className="rounded-lg bg-[#F97316] px-3 py-1 font-heading text-xl font-extrabold text-white shadow-sm tabular-nums sm:text-2xl">
                      {banner.priceText}
                    </span>
                    <span className="text-sm font-semibold text-white/70 line-through tabular-nums">
                      MRP {banner.mrpText}
                    </span>
                    <span className="rounded bg-[#16A34A] px-2 py-0.5 text-[11px] font-extrabold text-white">
                      70%+ OFF
                    </span>
                  </div>

                  <Link
                    href={banner.href}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-white px-4 py-2 text-xs font-extrabold text-[#111827] shadow-sm transition hover:bg-[#FEF2F2] hover:text-[#E31E24] sm:text-sm"
                  >
                    {banner.cta}
                    <ArrowRight className="h-4 w-4" />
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
                className="absolute left-2.5 top-1/2 -translate-y-1/2 rounded-full bg-black/30 p-1.5 text-white backdrop-blur-xs transition hover:bg-black/55"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() =>
                  setActiveSlide((prev) => (prev + 1) % HERO_BANNERS.length)
                }
                aria-label="Next banner"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full bg-black/30 p-1.5 text-white backdrop-blur-xs transition hover:bg-black/55"
              >
                <ChevronRight className="h-4 w-4" />
              </button>

              {/* Dots */}
              <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 items-center gap-1.5">
                {HERO_BANNERS.map((b, idx) => (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => setActiveSlide(idx)}
                    aria-label={`Go to slide ${idx + 1}`}
                    className={`h-1.5 rounded-full transition-all ${
                      idx === activeSlide ? "w-6 bg-white" : "w-1.5 bg-white/45"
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
