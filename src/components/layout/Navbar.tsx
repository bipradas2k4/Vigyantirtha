"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  BookOpen,
  ChevronDown,
  FileText,
  Menu,
  Phone,
  Search,
  X,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  CLASSES,
  ENQUIRY_PHONE,
  ENQUIRY_PHONE_DISPLAY,
  PRODUCTS,
} from "@/data/products";

type DropdownKey = "cbse" | "icse" | "wbbse" | "ebooks" | "tests" | null;

export function Navbar() {
  const router = useRouter();
  const [activeDropdown, setActiveDropdown] = useState<DropdownKey>(null);
  const [searchModalOpen, setSearchModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [loginModalOpen, setLoginModalOpen] = useState(false);

  const navRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const liveResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return PRODUCTS.slice(0, 5);
    return PRODUCTS.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.board.toLowerCase().includes(q) ||
        p.subject.toLowerCase().includes(q) ||
        `class ${p.classLevel}`.includes(q) ||
        p.typeLabel.toLowerCase().includes(q)
    ).slice(0, 6);
  }, [searchQuery]);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (navRef.current && !navRef.current.contains(event.target as Node)) {
        setActiveDropdown(null);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    if (searchModalOpen) {
      setTimeout(() => searchInputRef.current?.focus(), 50);
    }
  }, [searchModalOpen]);

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSearchModalOpen(false);
    const trimmed = searchQuery.trim();
    router.push(trimmed ? `/store?q=${encodeURIComponent(trimmed)}` : "/store");
  }

  function toggleDropdown(key: DropdownKey) {
    setActiveDropdown((prev) => (prev === key ? null : key));
  }

  return (
    <>
      <header className="sticky top-0 z-40 h-[72px] border-b border-[#F1F3F5] bg-white">
        <div
          ref={navRef}
          className="mx-auto flex h-full max-w-[1280px] items-center justify-between gap-4 px-4 sm:px-6"
        >
          {/* Left: Brand Logo (Adda247 Red Wordmark + Bordered Box) */}
          <Link
            href="/"
            className="inline-flex shrink-0 items-center gap-1"
            aria-label="Vigyan Tirtha Home"
          >
            <span className="font-heading text-[22px] font-extrabold tracking-tight text-[#E31E24] leading-none">
              Vigyan
            </span>
            <span className="rounded-[4px] border-[1.5px] border-[#E31E24] px-1.5 py-[3px] font-heading text-[12px] font-extrabold uppercase tracking-[0.06em] text-[#E31E24] leading-none">
              TIRTHA
            </span>
          </Link>

          {/* Center-Left: 4 Clean Dropdown Links */}
          <nav className="hidden items-center gap-1 lg:flex">
            {/* CBSE Board */}
            <div className="relative">
              <button
                type="button"
                onClick={() => toggleDropdown("cbse")}
                aria-expanded={activeDropdown === "cbse"}
                className="inline-flex items-center gap-1 rounded-md px-3 py-2 text-[14px] font-medium text-[#1F2937] transition-colors duration-150 hover:text-[#E31E24]"
              >
                CBSE Board
                <ChevronDown
                  className={`h-3.5 w-3.5 text-[#6B7280] transition-transform duration-150 ${
                    activeDropdown === "cbse" ? "rotate-180 text-[#E31E24]" : ""
                  }`}
                  strokeWidth={1.75}
                />
              </button>
              {activeDropdown === "cbse" && (
                <div className="absolute left-0 top-full mt-2 w-56 rounded-lg border border-[#E5E7EB] bg-white p-2 shadow-sm">
                  <p className="px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide text-[#6B7280]">
                    CBSE Classes
                  </p>
                  <div className="grid grid-cols-2 gap-1">
                    {CLASSES.map((cls) => (
                      <Link
                        key={cls}
                        href={`/store?board=CBSE&class=${cls}`}
                        onClick={() => setActiveDropdown(null)}
                        className="rounded-md px-2.5 py-1.5 text-[13px] font-medium text-[#1F2937] transition-colors hover:bg-[#FEF2F2] hover:text-[#E31E24]"
                      >
                        Class {cls}
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* ICSE Board */}
            <div className="relative">
              <button
                type="button"
                onClick={() => toggleDropdown("icse")}
                aria-expanded={activeDropdown === "icse"}
                className="inline-flex items-center gap-1 rounded-md px-3 py-2 text-[14px] font-medium text-[#1F2937] transition-colors duration-150 hover:text-[#E31E24]"
              >
                ICSE Board
                <ChevronDown
                  className={`h-3.5 w-3.5 text-[#6B7280] transition-transform duration-150 ${
                    activeDropdown === "icse" ? "rotate-180 text-[#E31E24]" : ""
                  }`}
                  strokeWidth={1.75}
                />
              </button>
              {activeDropdown === "icse" && (
                <div className="absolute left-0 top-full mt-2 w-56 rounded-lg border border-[#E5E7EB] bg-white p-2 shadow-sm">
                  <p className="px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide text-[#6B7280]">
                    ICSE Classes
                  </p>
                  <div className="grid grid-cols-2 gap-1">
                    {CLASSES.map((cls) => (
                      <Link
                        key={cls}
                        href={`/store?board=ICSE&class=${cls}`}
                        onClick={() => setActiveDropdown(null)}
                        className="rounded-md px-2.5 py-1.5 text-[13px] font-medium text-[#1F2937] transition-colors hover:bg-[#FEF2F2] hover:text-[#E31E24]"
                      >
                        Class {cls}
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* WB Board (WBBSE) */}
            <div className="relative">
              <button
                type="button"
                onClick={() => toggleDropdown("wbbse")}
                aria-expanded={activeDropdown === "wbbse"}
                className="inline-flex items-center gap-1 rounded-md px-3 py-2 text-[14px] font-medium text-[#1F2937] transition-colors duration-150 hover:text-[#E31E24]"
              >
                WB Board
                <ChevronDown
                  className={`h-3.5 w-3.5 text-[#6B7280] transition-transform duration-150 ${
                    activeDropdown === "wbbse" ? "rotate-180 text-[#E31E24]" : ""
                  }`}
                  strokeWidth={1.75}
                />
              </button>
              {activeDropdown === "wbbse" && (
                <div className="absolute left-0 top-full mt-2 w-56 rounded-lg border border-[#E5E7EB] bg-white p-2 shadow-sm">
                  <p className="px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide text-[#6B7280]">
                    WBBSE Classes
                  </p>
                  <div className="grid grid-cols-2 gap-1">
                    {CLASSES.map((cls) => (
                      <Link
                        key={cls}
                        href={`/store?board=WBBSE&class=${cls}`}
                        onClick={() => setActiveDropdown(null)}
                        className="rounded-md px-2.5 py-1.5 text-[13px] font-medium text-[#1F2937] transition-colors hover:bg-[#FEF2F2] hover:text-[#E31E24]"
                      >
                        Class {cls}
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* eBooks (₹149) */}
            <div className="relative">
              <button
                type="button"
                onClick={() => toggleDropdown("ebooks")}
                aria-expanded={activeDropdown === "ebooks"}
                className="inline-flex items-center gap-1 rounded-md px-3 py-2 text-[14px] font-medium text-[#1F2937] transition-colors duration-150 hover:text-[#E31E24]"
              >
                eBooks (₹149)
                <ChevronDown
                  className={`h-3.5 w-3.5 text-[#6B7280] transition-transform duration-150 ${
                    activeDropdown === "ebooks" ? "rotate-180 text-[#E31E24]" : ""
                  }`}
                  strokeWidth={1.75}
                />
              </button>
              {activeDropdown === "ebooks" && (
                <div className="absolute left-0 top-full mt-2 w-56 rounded-lg border border-[#E5E7EB] bg-white p-2 shadow-sm">
                  <p className="px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide text-[#6B7280]">
                    By Subject
                  </p>
                  <Link
                    href="/store?type=ebook&subject=Mathematics"
                    onClick={() => setActiveDropdown(null)}
                    className="block rounded-md px-2.5 py-1.5 text-[13px] font-medium text-[#1F2937] hover:bg-[#FEF2F2] hover:text-[#E31E24]"
                  >
                    Mathematics eBooks
                  </Link>
                  <Link
                    href="/store?type=ebook&subject=Science"
                    onClick={() => setActiveDropdown(null)}
                    className="block rounded-md px-2.5 py-1.5 text-[13px] font-medium text-[#1F2937] hover:bg-[#FEF2F2] hover:text-[#E31E24]"
                  >
                    Science eBooks
                  </Link>
                  <Link
                    href="/store?type=ebook&subject=Computer+%2F+IT"
                    onClick={() => setActiveDropdown(null)}
                    className="block rounded-md px-2.5 py-1.5 text-[13px] font-medium text-[#1F2937] hover:bg-[#FEF2F2] hover:text-[#E31E24]"
                  >
                    Computer / IT eBooks
                  </Link>
                  <Link
                    href="/ebooks"
                    onClick={() => setActiveDropdown(null)}
                    className="mt-1 block border-t border-[#F3F4F6] px-2.5 pt-2 pb-1 text-[12px] font-bold text-[#E31E24] hover:underline"
                  >
                    View All eBooks
                  </Link>
                </div>
              )}
            </div>

            {/* Test Papers (₹149) */}
            <div className="relative">
              <button
                type="button"
                onClick={() => toggleDropdown("tests")}
                aria-expanded={activeDropdown === "tests"}
                className="inline-flex items-center gap-1 rounded-md px-3 py-2 text-[14px] font-medium text-[#1F2937] transition-colors duration-150 hover:text-[#E31E24]"
              >
                Test Papers (₹149)
                <ChevronDown
                  className={`h-3.5 w-3.5 text-[#6B7280] transition-transform duration-150 ${
                    activeDropdown === "tests" ? "rotate-180 text-[#E31E24]" : ""
                  }`}
                  strokeWidth={1.75}
                />
              </button>
              {activeDropdown === "tests" && (
                <div className="absolute left-0 top-full mt-2 w-60 rounded-lg border border-[#E5E7EB] bg-white p-2 shadow-sm">
                  <p className="px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide text-[#6B7280]">
                    Test Series
                  </p>
                  <Link
                    href="/test-papers"
                    onClick={() => setActiveDropdown(null)}
                    className="block rounded-md px-2.5 py-1.5 text-[13px] font-medium text-[#1F2937] hover:bg-[#FEF2F2] hover:text-[#E31E24]"
                  >
                    Chapter-Wise Test Papers
                  </Link>
                  <Link
                    href="/store?type=test-paper&class=10"
                    onClick={() => setActiveDropdown(null)}
                    className="block rounded-md px-2.5 py-1.5 text-[13px] font-medium text-[#1F2937] hover:bg-[#FEF2F2] hover:text-[#E31E24]"
                  >
                    Full Board Papers (Class 10)
                  </Link>
                  <Link
                    href="/store?type=combo"
                    onClick={() => setActiveDropdown(null)}
                    className="block rounded-md px-2.5 py-1.5 text-[13px] font-medium text-[#1F2937] hover:bg-[#FEF2F2] hover:text-[#E31E24]"
                  >
                    eBook + Test Combo Packs
                  </Link>
                </div>
              )}
            </div>
          </nav>

          {/* Right Action Cluster */}
          <div className="flex shrink-0 items-center gap-2.5 sm:gap-3">
            <button
              type="button"
              onClick={() => setSearchModalOpen(true)}
              aria-label="Search eBooks and Test Papers"
              className="flex h-10 w-10 items-center justify-center rounded-full bg-[#F3F4F6] text-[#111827] transition-colors duration-150 hover:bg-[#E5E7EB]"
            >
              <Search className="h-[18px] w-[18px]" strokeWidth={1.75} />
            </button>

            <Link
              href="/#offline-classes"
              className="hidden rounded-full border border-[#E5E7EB] bg-white px-5 py-2.5 text-sm font-semibold text-[#111827] transition-colors duration-150 hover:border-[#D1D5DB] hover:bg-[#F9FAFB] sm:inline-flex"
            >
              Offline Centre
            </Link>

            <button
              type="button"
              onClick={() => setLoginModalOpen(true)}
              className="hidden rounded-full bg-[#2B2D30] px-6 py-2.5 text-sm font-semibold text-white transition-colors duration-150 hover:bg-[#111827] sm:inline-flex"
            >
              Login
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label="Toggle menu"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#E5E7EB] text-[#111827] transition-colors hover:bg-[#F3F4F6] lg:hidden"
            >
              {mobileMenuOpen ? (
                <X className="h-5 w-5" strokeWidth={1.75} />
              ) : (
                <Menu className="h-5 w-5" strokeWidth={1.75} />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Menu Drawer */}
        {mobileMenuOpen && (
          <div className="border-t border-[#E5E7EB] bg-white px-4 py-4 shadow-sm lg:hidden">
            <nav className="flex flex-col gap-1">
              <Link
                href="/store"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-md px-3 py-2 text-sm font-bold text-[#111827] hover:bg-[#FEF2F2] hover:text-[#E31E24]"
              >
                All ₹149 Store
              </Link>
              <Link
                href="/store?board=CBSE"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-md px-3 py-2 text-sm font-medium text-[#1F2937] hover:bg-[#F7F8FA]"
              >
                CBSE Board (Classes 5–10)
              </Link>
              <Link
                href="/store?board=ICSE"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-md px-3 py-2 text-sm font-medium text-[#1F2937] hover:bg-[#F7F8FA]"
              >
                ICSE Board (Classes 5–10)
              </Link>
              <Link
                href="/store?board=WBBSE"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-md px-3 py-2 text-sm font-medium text-[#1F2937] hover:bg-[#F7F8FA]"
              >
                WB Board / WBBSE (Classes 5–10)
              </Link>
              <Link
                href="/ebooks"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-md px-3 py-2 text-sm font-medium text-[#1F2937] hover:bg-[#F7F8FA]"
              >
                eBooks (₹149)
              </Link>
              <Link
                href="/test-papers"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-md px-3 py-2 text-sm font-medium text-[#1F2937] hover:bg-[#F7F8FA]"
              >
                Test Papers (₹149)
              </Link>
              <Link
                href="/#offline-classes"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-md px-3 py-2 text-sm font-medium text-[#1F2937] hover:bg-[#F7F8FA]"
              >
                Offline Centre (Santipur)
              </Link>
            </nav>

            <div className="mt-4 flex flex-col gap-2 border-t border-[#E5E7EB] pt-4 sm:flex-row">
              <a
                href={`tel:${ENQUIRY_PHONE}`}
                className="flex h-10 items-center justify-center gap-2 rounded-full border border-[#E5E7EB] bg-[#F7F8FA] px-4 text-xs font-semibold text-[#111827]"
              >
                <Phone className="h-3.5 w-3.5 text-[#E31E24]" strokeWidth={1.75} />
                Call {ENQUIRY_PHONE_DISPLAY}
              </a>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  setLoginModalOpen(true);
                }}
                className="flex h-10 items-center justify-center rounded-full bg-[#2B2D30] px-5 text-xs font-semibold text-white"
              >
                Login
              </button>
            </div>
          </div>
        )}
      </header>

      {/* Quick Search Modal (triggered by circular search button) */}
      {searchModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center bg-[#111827]/50 px-4 pt-20"
          onClick={() => setSearchModalOpen(false)}
        >
          <div
            className="w-full max-w-xl overflow-hidden rounded-lg border border-[#E5E7EB] bg-white shadow-md"
            onClick={(e) => e.stopPropagation()}
          >
            <form
              onSubmit={handleSearchSubmit}
              className="flex items-center gap-3 border-b border-[#E5E7EB] px-4 py-3"
            >
              <Search className="h-[18px] w-[18px] shrink-0 text-[#9CA3AF]" strokeWidth={1.75} />
              <input
                ref={searchInputRef}
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search Class 5–10 eBooks, Test Papers, CBSE, ICSE or WBBSE..."
                className="flex-1 text-sm text-[#111827] placeholder:text-[#9CA3AF] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setSearchModalOpen(false)}
                className="rounded p-1 text-[#6B7280] hover:bg-[#F3F4F6] hover:text-[#111827]"
                aria-label="Close search"
              >
                <X className="h-4 w-4" strokeWidth={1.75} />
              </button>
            </form>

            <div className="max-h-80 overflow-y-auto">
              <div className="flex items-center justify-between bg-[#F7F8FA] px-4 py-2">
                <span className="text-[11px] font-semibold uppercase tracking-wide text-[#6B7280]">
                  {searchQuery.trim() ? "Matching Packs" : "Popular ₹149 Packs"}
                </span>
                <Link
                  href={
                    searchQuery.trim()
                      ? `/store?q=${encodeURIComponent(searchQuery.trim())}`
                      : "/store"
                  }
                  onClick={() => setSearchModalOpen(false)}
                  className="text-xs font-semibold text-[#E31E24] hover:underline"
                >
                  View all
                </Link>
              </div>
              {liveResults.length === 0 ? (
                <p className="px-4 py-6 text-center text-sm text-[#6B7280]">
                  No packs found for &ldquo;{searchQuery}&rdquo;.
                </p>
              ) : (
                <ul className="divide-y divide-[#F3F4F6]">
                  {liveResults.map((item) => (
                    <li key={item.id}>
                      <Link
                        href={`/product/${item.slug}`}
                        onClick={() => setSearchModalOpen(false)}
                        className="flex items-center gap-3 px-4 py-2.5 transition-colors hover:bg-[#F9FAFB]"
                      >
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-[#F3F4F6] text-[#111827]">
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
          </div>
        </div>
      )}

      {/* Phase-2 Ready Login Modal */}
      {loginModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#111827]/55 p-4"
          onClick={() => setLoginModalOpen(false)}
        >
          <div
            className="w-full max-w-md rounded-lg border border-[#E5E7EB] bg-white p-6 shadow-md"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between">
              <div>
                <span className="inline-block rounded bg-[#FEF2F2] px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-[#E31E24]">
                  Student Portal
                </span>
                <h3 className="mt-2 font-heading text-xl font-bold text-[#111827]">
                  Login to Vigyan Tirtha
                </h3>
                <p className="mt-1 text-sm text-[#4B5563]">
                  Account sign-in and downloaded PDF library will be enabled in Phase 2.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setLoginModalOpen(false)}
                className="rounded p-1.5 text-[#6B7280] hover:bg-[#F3F4F6] hover:text-[#111827]"
                aria-label="Close login modal"
              >
                <X className="h-5 w-5" strokeWidth={1.75} />
              </button>
            </div>

            <div className="mt-5 space-y-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#374151]">
                  Mobile Number or Email
                </label>
                <input
                  type="text"
                  placeholder="Enter your 10-digit mobile number"
                  className="h-11 w-full rounded-md border border-[#E5E7EB] px-3.5 text-sm focus:border-[#E31E24] focus:outline-none"
                />
              </div>
              <button
                type="button"
                onClick={() => setLoginModalOpen(false)}
                className="h-11 w-full rounded-full bg-[#2B2D30] text-sm font-semibold text-white transition-colors hover:bg-[#111827]"
              >
                Continue (Phase 2)
              </button>
              <a
                href={`tel:${ENQUIRY_PHONE}`}
                className="flex h-10 w-full items-center justify-center gap-2 rounded-full border border-[#E5E7EB] text-xs font-semibold text-[#111827] hover:bg-[#F7F8FA]"
              >
                <Phone className="h-3.5 w-3.5 text-[#E31E24]" strokeWidth={1.75} />
                Call Enquiry: {ENQUIRY_PHONE_DISPLAY}
              </a>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
