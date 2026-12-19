"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  BookOpen,
  FileText,
  Search,
  User,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { PRODUCTS } from "@/data/products";

const QUICK_CHIPS = [
  "Class 10 Maths",
  "Class 10 Science",
  "ICSE Class 9",
  "CBSE Class 8",
  "Computer / IT",
];

const SLIDES = [
  {
    id: "offer-149",
    src: "/banners/offer-149.png",
    alt: "Vigyan Tirtha Flat ₹149 eBooks & Test Papers Store",
    href: "/store",
    fallbackTag: "FLAT ₹149 STORE • CBSE & ICSE",
    fallbackTitle: "All Class 5–10 eBooks & Test Papers at One Flat Price",
    fallbackSub:
      "Mathematics, Science (Physics, Chemistry, Biology) & Computer / IT with instant PDF download.",
    fallbackBg: "bg-[#111827]",
    fallbackAccent: "bg-[#E31E24]",
  },
  {
    id: "board-test-papers",
    src: "/banners/board-test-papers.png",
    alt: "Board Exam 2026–27 Test Papers with Step-by-Step Solutions",
    href: "/store?type=test-papers",
    fallbackTag: "BOARD EXAM 2026–27 TEST PAPERS",
    fallbackTitle: "Chapter-Wise Tests & Full-Length Board Sample Papers",
    fallbackSub:
      "Step-by-step marking scheme solutions, assertion-reason sets, and printable A4 PDFs.",
    fallbackBg: "bg-[#7F1D1D]",
    fallbackAccent: "bg-[#F97316]",
  },
  {
    id: "offline-online-classes",
    src: "/banners/offline-online-classes.png",
    alt: "Offline Coaching in Santipur & Live Online Classes Across Nadia",
    href: "#offline-classes",
    fallbackTag: "SANTIPUR OFFLINE & NADIA ONLINE",
    fallbackTitle: "Small-Batch Science, Maths & Computer Coaching",
    fallbackSub:
      "In-person batches in Santipur, Nadia (741404) & interactive live online classes across Nadia district.",
    fallbackBg: "bg-[#1E293B]",
    fallbackAccent: "bg-[#16A34A]",
  },
];

export function HeroSection() {
  const router = useRouter();
  const [activeSlide, setActiveSlide] = useState(0);
  const [paused, setPaused] = useState(false);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const [searchQuery, setSearchQuery] = useState("");
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const touchStartX = useRef<number | null>(null);
  const searchBoxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (paused) return;
    const timer = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % SLIDES.length);
    }, 4500);
    return () => clearInterval(timer);
  }, [paused]);

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (searchBoxRef.current && !searchBoxRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  const liveSuggestions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return PRODUCTS.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.board.toLowerCase().includes(q) ||
        p.subject.toLowerCase().includes(q) ||
        `class ${p.classLevel}`.includes(q) ||
        p.typeLabel.toLowerCase().includes(q)
    ).slice(0, 5);
  }, [searchQuery]);

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    setDropdownOpen(false);
    const trimmed = searchQuery.trim();
    router.push(trimmed ? `/store?q=${encodeURIComponent(trimmed)}` : "/store");
  }

  function handleTouchStart(e: React.TouchEvent) {
    touchStartX.current = e.touches[0].clientX;
  }

  function handleTouchEnd(e: React.TouchEvent) {
    if (touchStartX.current === null) return;
    const diff = touchStartX.current - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 40) {
      setActiveSlide((prev) =>
        diff > 0
          ? (prev + 1) % SLIDES.length
          : (prev - 1 + SLIDES.length) % SLIDES.length
      );
    }
    touchStartX.current = null;
  }

  const currentSlide = SLIDES[activeSlide];
  const imgFailed = !!failedImages[currentSlide.id];

  return (
    <section
      className="bg-white"
      style={{
        backgroundImage:
          "linear-gradient(to right, rgba(17, 24, 39, 0.045) 1px, transparent 1px), linear-gradient(to bottom, rgba(17, 24, 39, 0.045) 1px, transparent 1px)",
        backgroundSize: "28px 28px",
      }}
    >
      <div className="mx-auto max-w-[1280px] px-4 py-10 sm:px-6 lg:py-14">
        <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-12">
          {/* Desktop Left Column / Mobile Split via order */}
          <div className="flex flex-col items-start lg:col-span-5">
            {/* 1. Warm Cream Trust Pill */}
            <div className="order-1 mb-5 inline-flex items-center gap-2.5 rounded-full bg-[#FDF5E6] px-3 py-1.5">
              <div className="flex -space-x-2">
                {["A", "S", "R"].map((initial) => (
                  <span
                    key={initial}
                    className="flex h-6 w-6 items-center justify-center rounded-full bg-[#E31E24]/10 text-[#111827] ring-2 ring-white"
                  >
                    <User className="h-3.5 w-3.5 text-[#8A6116]" strokeWidth={1.75} />
                  </span>
                ))}
              </div>
              <span className="text-[13px] font-semibold text-[#8A6116]">
                500+ CBSE &amp; ICSE Students Trust Us
              </span>
            </div>

            {/* 2. Bold Editorial Headline */}
            <h1 className="order-2 mb-7 text-[32px] font-bold leading-[1.16] tracking-[-0.02em] text-[#111827] sm:text-[36px] lg:text-[44px]">
              Nadia&apos;s <span className="text-[#E31E24]">Most Trusted</span>{" "}
              Platform for CBSE &amp; ICSE eBooks &amp; Test Papers
            </h1>

            {/* 3. Floating Pill Search Bar */}
            <div ref={searchBoxRef} className="relative order-3 mb-4 w-full max-w-[460px]">
              <form
                onSubmit={handleSearchSubmit}
                className="flex h-[52px] w-full items-center gap-3 rounded-full border border-[#E5E7EB] bg-white px-5 shadow-[0_4px_20px_rgba(0,0,0,0.06)] transition-colors duration-150 focus-within:border-[#E31E24]"
              >
                <Search className="h-[18px] w-[18px] shrink-0 text-[#9CA3AF]" strokeWidth={1.75} />
                <input
                  type="text"
                  value={searchQuery}
                  onFocus={() => {
                    if (searchQuery.trim()) setDropdownOpen(true);
                  }}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setDropdownOpen(true);
                  }}
                  placeholder="Find Class 5–10 eBooks, Test Papers & Solutions (₹149)"
                  className="w-full bg-transparent text-sm text-[#111827] placeholder:text-[#9CA3AF] focus:outline-none"
                />
              </form>

              {dropdownOpen && searchQuery.trim().length > 0 && (
                <div className="absolute left-0 right-0 top-full z-30 mt-2 overflow-hidden rounded-lg border border-[#E5E7EB] bg-white shadow-md">
                  {liveSuggestions.length === 0 ? (
                    <p className="px-4 py-4 text-center text-xs text-[#6B7280]">
                      No packs found for &ldquo;{searchQuery}&rdquo;. Press Enter to search store.
                    </p>
                  ) : (
                    <ul className="divide-y divide-[#F3F4F6]">
                      {liveSuggestions.map((item) => (
                        <li key={item.id}>
                          <Link
                            href={`/product/${item.slug}`}
                            onClick={() => setDropdownOpen(false)}
                            className="flex items-center gap-3 px-4 py-2.5 transition-colors hover:bg-[#F9FAFB]"
                          >
                            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-[#F3F4F6]">
                              {item.type === "ebook" ? (
                                <BookOpen className="h-4 w-4 text-[#E31E24]" strokeWidth={1.75} />
                              ) : (
                                <FileText className="h-4 w-4 text-[#E31E24]" strokeWidth={1.75} />
                              )}
                            </div>
                            <div className="min-w-0 flex-1">
                              <p className="truncate text-xs font-bold text-[#111827]">
                                {item.title}
                              </p>
                              <p className="text-[11px] text-[#6B7280]">
                                {item.board} • Class {item.classLevel} • {item.subject}
                              </p>
                            </div>
                            <span className="shrink-0 text-xs font-extrabold text-[#111827] tabular-nums">
                              ₹{item.price}
                            </span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}
            </div>

            {/* 4. Quick-Search Pill Chips (Desktop inside left col) */}
            <div className="order-5 hidden max-w-[460px] flex-wrap gap-2.5 lg:flex">
              {QUICK_CHIPS.map((chip) => (
                <Link
                  key={chip}
                  href={`/store?q=${encodeURIComponent(chip)}`}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#E5E7EB] bg-white px-3.5 py-1.5 text-xs font-medium text-[#4B5563] transition-colors duration-150 hover:border-[#E31E24] hover:text-[#E31E24]"
                >
                  <Search className="h-3 w-3 text-[#9CA3AF]" strokeWidth={1.75} />
                  {chip}
                </Link>
              ))}
            </div>
          </div>

          {/* Right Column: 16:9 Promotional Banner Carousel */}
          <div className="lg:col-span-7">
            <div
              className="relative aspect-[16/9] w-full overflow-hidden rounded-2xl border border-[#E5E7EB] bg-white shadow-[0_8px_30px_rgba(0,0,0,0.08)]"
              onMouseEnter={() => setPaused(true)}
              onMouseLeave={() => setPaused(false)}
              onTouchStart={handleTouchStart}
              onTouchEnd={handleTouchEnd}
            >
              <Link href={currentSlide.href} className="block h-full w-full">
                {!imgFailed ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={currentSlide.src}
                    alt={currentSlide.alt}
                    onError={() =>
                      setFailedImages((prev) => ({
                        ...prev,
                        [currentSlide.id]: true,
                      }))
                    }
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div
                    className={`flex h-full w-full flex-col justify-between p-6 text-white sm:p-9 ${currentSlide.fallbackBg}`}
                    style={{
                      backgroundImage:
                        "linear-gradient(to right, rgba(255,255,255,0.04) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.04) 1px, transparent 1px)",
                      backgroundSize: "24px 24px",
                    }}
                  >
                    <div className="flex items-center justify-between">
                      <span className="inline-flex items-center gap-1.5 rounded bg-white/10 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide text-white border border-white/15">
                        {currentSlide.fallbackTag}
                      </span>
                      <span className="rounded bg-[#E31E24] px-2.5 py-1 text-xs font-bold text-white tabular-nums">
                        ₹149 ONLY
                      </span>
                    </div>

                    <div className="max-w-lg">
                      <h2 className="font-heading text-2xl font-extrabold leading-tight tracking-tight sm:text-3xl">
                        {currentSlide.fallbackTitle}
                      </h2>
                      <p className="mt-2 text-xs text-gray-200 sm:text-sm">
                        {currentSlide.fallbackSub}
                      </p>
                    </div>

                    <div className="flex items-center justify-between border-t border-white/15 pt-4">
                      <span className="text-xs font-semibold text-gray-300">
                        Vigyan Tirtha Science Academy
                      </span>
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-1.5 text-xs font-bold text-[#111827]">
                        Explore Now
                        <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.75} />
                      </span>
                    </div>
                  </div>
                )}
              </Link>
            </div>

            {/* Exact Adda247 Carousel Pagination Bar */}
            <div className="mt-4 flex items-center justify-center gap-1.5">
              {SLIDES.map((slide, idx) => (
                <button
                  key={slide.id}
                  type="button"
                  onClick={() => setActiveSlide(idx)}
                  aria-label={`Show slide ${idx + 1}`}
                  className={
                    idx === activeSlide
                      ? "h-1.5 w-8 rounded-full bg-[#1F2937] transition-all duration-150"
                      : "h-1.5 w-1.5 cursor-pointer rounded-full bg-[#D1D5DB] transition-colors duration-150 hover:bg-[#9CA3AF]"
                  }
                />
              ))}
            </div>

            {/* Quick-Search Pill Chips (Mobile only — appears below carousel) */}
            <div className="mt-6 flex flex-wrap gap-2 lg:hidden">
              {QUICK_CHIPS.map((chip) => (
                <Link
                  key={chip}
                  href={`/store?q=${encodeURIComponent(chip)}`}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#E5E7EB] bg-white px-3.5 py-1.5 text-xs font-medium text-[#4B5563] transition-colors duration-150 hover:border-[#E31E24] hover:text-[#E31E24]"
                >
                  <Search className="h-3 w-3 text-[#9CA3AF]" strokeWidth={1.75} />
                  {chip}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
