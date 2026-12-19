"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ChevronDown,
  Menu,
  Phone,
  Search,
  User,
  X,
  ArrowRight,
  BookOpen,
  FileText,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  CLASSES,
  ENQUIRY_PHONE,
  ENQUIRY_PHONE_DISPLAY,
  PRODUCTS,
} from "@/data/products";

export function Navbar() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [classesOpen, setClassesOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [loginModalOpen, setLoginModalOpen] = useState(false);

  const searchRef = useRef<HTMLDivElement>(null);
  const classesRef = useRef<HTMLDivElement>(null);

  const liveResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return PRODUCTS.slice(0, 4);
    return PRODUCTS.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.board.toLowerCase().includes(q) ||
        p.subject.toLowerCase().includes(q) ||
        `class ${p.classLevel}`.includes(q) ||
        p.typeLabel.toLowerCase().includes(q)
    ).slice(0, 5);
  }, [searchQuery]);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setSearchOpen(false);
      }
      if (classesRef.current && !classesRef.current.contains(event.target as Node)) {
        setClassesOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSearchOpen(false);
    const trimmed = searchQuery.trim();
    router.push(trimmed ? `/store?q=${encodeURIComponent(trimmed)}` : "/store");
  }

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-[#E5E7EB] bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/90">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:gap-5">
          {/* Brand Logo */}
          <Link href="/" className="flex shrink-0 items-center gap-2.5">
            <div className="relative h-9 w-9 overflow-hidden rounded-lg border border-[#E5E7EB] bg-white shadow-xs">
              <Image
                src="/images/logo.png"
                alt="Vigyan Tirtha Logo"
                fill
                className="object-contain p-0.5"
                sizes="36px"
              />
            </div>
            <div className="flex flex-col leading-none">
              <div className="flex items-center gap-1.5">
                <span className="font-heading text-lg font-extrabold tracking-tight text-[#111827] sm:text-xl">
                  Vigyan <span className="text-[#E31E24]">Tirtha</span>
                </span>
                <span className="hidden rounded bg-[#FEF2F2] px-1.5 py-0.5 text-[10px] font-extrabold text-[#E31E24] sm:inline-block">
                  ₹149
                </span>
              </div>
              <span className="text-[10px] font-semibold tracking-wide text-[#4B5563]">
                Science Academy
              </span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden items-center gap-1 lg:flex">
            <Link
              href="/ebooks"
              className="rounded-lg px-3 py-2 text-sm font-semibold text-[#111827] transition hover:bg-[#F7F8FA] hover:text-[#E31E24]"
            >
              eBooks
            </Link>
            <Link
              href="/test-papers"
              className="rounded-lg px-3 py-2 text-sm font-semibold text-[#111827] transition hover:bg-[#F7F8FA] hover:text-[#E31E24]"
            >
              Test Papers
            </Link>

            {/* Classes 5-10 Dropdown */}
            <div ref={classesRef} className="relative">
              <button
                type="button"
                onClick={() => setClassesOpen((prev) => !prev)}
                className="flex items-center gap-1 rounded-lg px-3 py-2 text-sm font-semibold text-[#111827] transition hover:bg-[#F7F8FA] hover:text-[#E31E24]"
                aria-expanded={classesOpen}
              >
                Classes 5–10
                <ChevronDown
                  className={`h-4 w-4 transition-transform ${
                    classesOpen ? "rotate-180 text-[#E31E24]" : "text-[#4B5563]"
                  }`}
                />
              </button>
              {classesOpen && (
                <div className="absolute left-0 top-full mt-2 w-60 rounded-xl border border-[#E5E7EB] bg-white p-2 shadow-lg animate-vt-slide-up">
                  <p className="px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider text-[#6B7280]">
                    Select Class (CBSE &amp; ICSE)
                  </p>
                  <div className="grid grid-cols-2 gap-1">
                    {CLASSES.map((cls) => (
                      <Link
                        key={cls}
                        href={`/store?class=${cls}`}
                        onClick={() => setClassesOpen(false)}
                        className="flex items-center justify-between rounded-lg px-3 py-2 text-sm font-semibold text-[#111827] transition hover:bg-[#FEF2F2] hover:text-[#E31E24]"
                      >
                        Class {cls}
                        <ArrowRight className="h-3.5 w-3.5 opacity-50" />
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <Link
              href="/store?type=combo"
              className="rounded-lg px-3 py-2 text-sm font-semibold text-[#111827] transition hover:bg-[#F7F8FA] hover:text-[#E31E24]"
            >
              Combos
            </Link>
            <Link
              href="/#classes-banner"
              className="rounded-lg px-3 py-2 text-sm font-semibold text-[#111827] transition hover:bg-[#F7F8FA] hover:text-[#E31E24]"
            >
              Offline &amp; Online Classes
            </Link>
          </nav>

          {/* Desktop Search Bar */}
          <div ref={searchRef} className="relative hidden max-w-sm flex-1 md:block">
            <form onSubmit={handleSearchSubmit} className="relative">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6B7280]" />
              <input
                type="text"
                value={searchQuery}
                onFocus={() => setSearchOpen(true)}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setSearchOpen(true);
                }}
                placeholder="Search Class 10 Science, ICSE Maths..."
                className="h-10 w-full rounded-full border border-[#E5E7EB] bg-[#F7F8FA] pl-10 pr-4 text-sm text-[#111827] placeholder:text-[#6B7280] transition focus:border-[#E31E24] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#E31E24]/15"
              />
            </form>

            {searchOpen && (
              <div className="absolute left-0 right-0 top-full mt-2 overflow-hidden rounded-xl border border-[#E5E7EB] bg-white shadow-xl animate-vt-slide-up">
                <div className="flex items-center justify-between border-b border-[#E5E7EB] bg-[#F7F8FA] px-3.5 py-2">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#4B5563]">
                    {searchQuery.trim() ? "Matching Packs" : "Popular ₹149 Packs"}
                  </span>
                  <Link
                    href={searchQuery.trim() ? `/store?q=${encodeURIComponent(searchQuery.trim())}` : "/store"}
                    onClick={() => setSearchOpen(false)}
                    className="text-xs font-bold text-[#E31E24] hover:underline"
                  >
                    View all
                  </Link>
                </div>
                {liveResults.length === 0 ? (
                  <p className="px-4 py-5 text-center text-sm text-[#6B7280]">
                    No packs found for &ldquo;{searchQuery}&rdquo;
                  </p>
                ) : (
                  <ul className="divide-y divide-[#F3F4F6]">
                    {liveResults.map((item) => (
                      <li key={item.id}>
                        <Link
                          href={`/product/${item.slug}`}
                          onClick={() => setSearchOpen(false)}
                          className="flex items-center gap-3 px-3.5 py-2.5 transition hover:bg-[#FEF2F2]/60"
                        >
                          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#FEF2F2] text-[#E31E24]">
                            {item.type === "ebook" ? (
                              <BookOpen className="h-4 w-4" />
                            ) : (
                              <FileText className="h-4 w-4" />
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

          {/* Right Actions */}
          <div className="flex shrink-0 items-center gap-2">
            <a
              href={`tel:${ENQUIRY_PHONE}`}
              className="hidden items-center gap-1.5 rounded-full border border-[#E5E7EB] bg-[#F7F8FA] px-3 py-1.5 text-xs font-bold text-[#111827] transition hover:border-[#E31E24] hover:text-[#E31E24] xl:inline-flex"
            >
              <Phone className="h-3.5 w-3.5 text-[#E31E24]" />
              <span className="tabular-nums">{ENQUIRY_PHONE_DISPLAY}</span>
            </a>

            <button
              type="button"
              onClick={() => setLoginModalOpen(true)}
              className="hidden items-center gap-1.5 rounded-lg border border-[#E31E24] bg-white px-3.5 py-2 text-xs font-bold text-[#E31E24] transition hover:bg-[#E31E24] hover:text-white sm:inline-flex"
            >
              <User className="h-3.5 w-3.5" />
              Login
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label="Toggle menu"
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#E5E7EB] text-[#111827] transition hover:bg-[#F7F8FA] lg:hidden"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Search Bar */}
        <div className="border-t border-[#F3F4F6] px-4 py-2 md:hidden">
          <form onSubmit={handleSearchSubmit} className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6B7280]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search Class 10 Science, ICSE Maths..."
              className="h-9 w-full rounded-full border border-[#E5E7EB] bg-[#F7F8FA] pl-9 pr-4 text-sm text-[#111827] placeholder:text-[#6B7280] focus:border-[#E31E24] focus:bg-white focus:outline-none"
            />
          </form>
        </div>

        {/* Mobile Menu Drawer */}
        {mobileMenuOpen && (
          <div className="border-t border-[#E5E7EB] bg-white px-4 py-4 shadow-lg lg:hidden animate-vt-slide-up">
            <nav className="flex flex-col gap-1">
              <Link
                href="/store"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-lg px-3 py-2.5 text-sm font-bold text-[#111827] hover:bg-[#FEF2F2] hover:text-[#E31E24]"
              >
                All ₹149 Store
              </Link>
              <Link
                href="/ebooks"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-lg px-3 py-2.5 text-sm font-semibold text-[#111827] hover:bg-[#F7F8FA]"
              >
                eBooks
              </Link>
              <Link
                href="/test-papers"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-lg px-3 py-2.5 text-sm font-semibold text-[#111827] hover:bg-[#F7F8FA]"
              >
                Test Papers
              </Link>
              <Link
                href="/store?type=combo"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-lg px-3 py-2.5 text-sm font-semibold text-[#111827] hover:bg-[#F7F8FA]"
              >
                Combo Packs
              </Link>
              <Link
                href="/#classes-banner"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-lg px-3 py-2.5 text-sm font-semibold text-[#111827] hover:bg-[#F7F8FA]"
              >
                Offline &amp; Online Classes
              </Link>
            </nav>

            <div className="mt-4 border-t border-[#E5E7EB] pt-4">
              <p className="mb-2 text-xs font-bold uppercase tracking-wider text-[#6B7280]">
                Quick Select Class
              </p>
              <div className="flex flex-wrap gap-2">
                {CLASSES.map((cls) => (
                  <Link
                    key={cls}
                    href={`/store?class=${cls}`}
                    onClick={() => setMobileMenuOpen(false)}
                    className="rounded-full border border-[#E5E7EB] bg-[#F7F8FA] px-3 py-1 text-xs font-bold text-[#111827] hover:border-[#E31E24] hover:text-[#E31E24]"
                  >
                    Class {cls}
                  </Link>
                ))}
              </div>
            </div>

            <div className="mt-4 flex flex-col gap-2 border-t border-[#E5E7EB] pt-4 sm:flex-row">
              <a
                href={`tel:${ENQUIRY_PHONE}`}
                className="flex items-center justify-center gap-2 rounded-lg border border-[#E5E7EB] bg-[#F7F8FA] px-4 py-2.5 text-sm font-bold text-[#111827]"
              >
                <Phone className="h-4 w-4 text-[#E31E24]" />
                Call {ENQUIRY_PHONE_DISPLAY}
              </a>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  setLoginModalOpen(true);
                }}
                className="flex items-center justify-center gap-2 rounded-lg bg-[#E31E24] px-4 py-2.5 text-sm font-bold text-white"
              >
                <User className="h-4 w-4" />
                Student Login
              </button>
            </div>
          </div>
        )}
      </header>

      {/* Clean Phase-2 Ready Login Modal */}
      {loginModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#111827]/60 p-4 backdrop-blur-xs"
          onClick={() => setLoginModalOpen(false)}
        >
          <div
            className="w-full max-w-md rounded-2xl border border-[#E5E7EB] bg-white p-6 shadow-2xl animate-vt-slide-up"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between">
              <div>
                <span className="inline-block rounded-full bg-[#FEF2F2] px-2.5 py-0.5 text-[11px] font-bold text-[#E31E24]">
                  Student Portal
                </span>
                <h3 className="mt-2 font-heading text-xl font-extrabold text-[#111827]">
                  Login to Vigyan Tirtha
                </h3>
                <p className="mt-1 text-sm text-[#4B5563]">
                  Student account sign-in &amp; My Library downloads will be enabled in Phase 2.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setLoginModalOpen(false)}
                className="rounded-lg p-1.5 text-[#6B7280] hover:bg-[#F3F4F6] hover:text-[#111827]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-5 space-y-3">
              <div>
                <label className="mb-1 block text-xs font-bold text-[#374151]">
                  Mobile Number or Email
                </label>
                <input
                  type="text"
                  placeholder="Enter your 10-digit mobile number"
                  className="h-11 w-full rounded-lg border border-[#E5E7EB] px-3.5 text-sm focus:border-[#E31E24] focus:outline-none focus:ring-2 focus:ring-[#E31E24]/15"
                />
              </div>
              <button
                type="button"
                onClick={() => setLoginModalOpen(false)}
                className="h-11 w-full rounded-lg bg-[#E31E24] text-sm font-bold text-white transition hover:bg-[#C4161C]"
              >
                Continue (Coming Soon in Phase 2)
              </button>
              <a
                href={`tel:${ENQUIRY_PHONE}`}
                className="flex h-10 w-full items-center justify-center gap-2 rounded-lg border border-[#E5E7EB] text-xs font-bold text-[#111827] hover:bg-[#F7F8FA]"
              >
                <Phone className="h-3.5 w-3.5 text-[#E31E24]" />
                Need Help? Call {ENQUIRY_PHONE_DISPLAY}
              </a>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
