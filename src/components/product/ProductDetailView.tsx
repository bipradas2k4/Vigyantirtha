"use client";

import Link from "next/link";
import {
  Award,
  BookOpenCheck,
  CheckCircle2,
  ChevronRight,
  Clock,
  FileText,
  Phone,
  Smartphone,
  Sparkles,
  Star,
  Zap,
} from "lucide-react";
import { useState } from "react";
import {
  ENQUIRY_PHONE,
  ENQUIRY_PHONE_DISPLAY,
  getRelatedProducts,
  type Product,
} from "@/data/products";
import { ProductCard } from "@/components/store/ProductCard";
import { PurchaseModal } from "./PurchaseModal";
import { StickyBuyCard } from "./StickyBuyCard";

type SectionTab = "Overview" | "What's Included" | "Chapters / Syllabus" | "FAQs";

const SECTION_TABS: SectionTab[] = [
  "Overview",
  "What's Included",
  "Chapters / Syllabus",
  "FAQs",
];

const SALIENT_FEATURES = [
  {
    icon: Award,
    title: "Best-in-Class Material",
    desc: "Crafted by Vigyan Tirtha Science Academy educators",
    color: "bg-[#FEF2F2] text-[#E31E24]",
  },
  {
    icon: Sparkles,
    title: "Latest Board Pattern",
    desc: "Aligned with 2026–27 CBSE & ICSE syllabus",
    color: "bg-[#F0FDF4] text-[#16A34A]",
  },
  {
    icon: Clock,
    title: "Self-Paced Learning",
    desc: "Revise chapters & attempt tests anytime",
    color: "bg-[#FFF7ED] text-[#EA580C]",
  },
  {
    icon: Smartphone,
    title: "Mobile & Print Friendly",
    desc: "Crisp A4 PDFs ready for phones or printouts",
    color: "bg-[#EFF6FF] text-[#2563EB]",
  },
];

export function ProductDetailView({ product }: { product: Product }) {
  const [activeTab, setActiveTab] = useState<SectionTab>("Overview");
  const [modalMode, setModalMode] = useState<"buy" | "sample" | null>(null);

  const related = getRelatedProducts(product, 4);

  return (
    <div className="min-h-screen bg-[#F7F8FA] pb-24 lg:pb-16">
      {/* Breadcrumb Bar */}
      <div className="border-b border-[#E5E7EB] bg-white">
        <div className="mx-auto max-w-7xl px-4 py-3 sm:px-6">
          <nav className="flex flex-wrap items-center gap-1.5 text-xs font-medium text-[#6B7280]">
            <Link href="/" className="hover:text-[#E31E24]">
              Home
            </Link>
            <ChevronRight className="h-3.5 w-3.5" />
            <Link href="/store" className="hover:text-[#E31E24]">
              Store
            </Link>
            <ChevronRight className="h-3.5 w-3.5" />
            <span className="line-clamp-1 font-bold text-[#111827]">
              {product.shortTitle}
            </span>
          </nav>
        </div>
      </div>

      {/* Main 65% / 35% Split */}
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:gap-8">
          {/* Left Content Column (65%) */}
          <div className="space-y-6 lg:col-span-8">
            {/* Hero Product Summary */}
            <div className="rounded-2xl border border-[#E5E7EB] bg-white p-5 shadow-xs sm:p-7">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-[#FEF2F2] px-2.5 py-0.5 text-[11px] font-extrabold text-[#E31E24]">
                  {product.typeLabel}
                </span>
                <span className="rounded-full bg-[#111827] px-2.5 py-0.5 text-[11px] font-bold text-white">
                  {product.board}
                </span>
                <span className="rounded-full bg-[#F3F4F6] px-2.5 py-0.5 text-[11px] font-bold text-[#374151]">
                  Class {product.classLevel}
                </span>
                <span className="rounded-full bg-[#F0FDF4] px-2.5 py-0.5 text-[11px] font-bold text-[#16A34A]">
                  {product.medium}
                </span>
              </div>

              <h1 className="mt-3 font-heading text-2xl font-extrabold leading-tight tracking-tight text-[#111827] sm:text-3xl">
                {product.title}
              </h1>

              <p className="mt-2.5 text-sm leading-relaxed text-[#4B5563]">
                {product.description}
              </p>

              <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs font-semibold text-[#374151]">
                <span className="inline-flex items-center gap-1 text-[#EA580C]">
                  <Star className="h-4 w-4 fill-[#F97316] text-[#F97316]" />
                  {product.rating} Rating
                </span>
                <span>{product.studentsCount} Students Enrolled</span>
                <span className="text-[#16A34A]">• {product.edition}</span>
              </div>

              {/* Quick Stats Bar */}
              <div className="mt-5 grid grid-cols-2 gap-3 border-t border-[#F3F4F6] pt-5 sm:grid-cols-4">
                <div className="rounded-xl bg-[#F7F8FA] p-3">
                  <FileText className="h-4 w-4 text-[#E31E24]" />
                  <p className="mt-1.5 text-xs font-extrabold text-[#111827]">
                    {product.testPapersCount > 0
                      ? `${product.testPapersCount} Test Papers`
                      : product.pagesCount}
                  </p>
                  <p className="text-[10px] text-[#6B7280]">Structured Practice</p>
                </div>
                <div className="rounded-xl bg-[#F7F8FA] p-3">
                  <BookOpenCheck className="h-4 w-4 text-[#2563EB]" />
                  <p className="mt-1.5 text-xs font-extrabold text-[#111827]">
                    Detailed Solutions
                  </p>
                  <p className="text-[10px] text-[#6B7280]">Stepwise Marking</p>
                </div>
                <div className="rounded-xl bg-[#F7F8FA] p-3">
                  <Sparkles className="h-4 w-4 text-[#16A34A]" />
                  <p className="mt-1.5 text-xs font-extrabold text-[#111827]">
                    Latest Pattern
                  </p>
                  <p className="text-[10px] text-[#6B7280]">2026–27 Syllabus</p>
                </div>
                <div className="rounded-xl bg-[#F7F8FA] p-3">
                  <Zap className="h-4 w-4 text-[#F97316]" />
                  <p className="mt-1.5 text-xs font-extrabold text-[#111827]">
                    Instant PDF
                  </p>
                  <p className="text-[10px] text-[#6B7280]">Mobile &amp; Print</p>
                </div>
              </div>
            </div>

            {/* Salient Features 4-Card Icon Grid */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {SALIENT_FEATURES.map((feat) => {
                const Icon = feat.icon;
                return (
                  <div
                    key={feat.title}
                    className="rounded-xl border border-[#E5E7EB] bg-white p-4 shadow-2xs"
                  >
                    <div
                      className={`flex h-9 w-9 items-center justify-center rounded-lg ${feat.color}`}
                    >
                      <Icon className="h-4 w-4" />
                    </div>
                    <h2 className="mt-2.5 font-heading text-xs font-extrabold text-[#111827]">
                      {feat.title}
                    </h2>
                    <p className="mt-0.5 text-[11px] leading-snug text-[#4B5563]">
                      {feat.desc}
                    </p>
                  </div>
                );
              })}
            </div>

            {/* Sticky In-Page Section Tabs */}
            <div className="rounded-2xl border border-[#E5E7EB] bg-white shadow-xs">
              <div className="no-scrollbar flex overflow-x-auto border-b border-[#E5E7EB] px-2 pt-2">
                {SECTION_TABS.map((tab) => {
                  const active = activeTab === tab;
                  return (
                    <button
                      key={tab}
                      type="button"
                      onClick={() => setActiveTab(tab)}
                      className={`shrink-0 border-b-2 px-4 py-3 text-xs font-bold transition sm:text-sm ${
                        active
                          ? "border-[#E31E24] text-[#E31E24]"
                          : "border-transparent text-[#4B5563] hover:text-[#111827]"
                      }`}
                    >
                      {tab}
                    </button>
                  );
                })}
              </div>

              <div className="p-5 sm:p-6">
                {activeTab === "Overview" && (
                  <div className="space-y-4">
                    <h2 className="font-heading text-lg font-extrabold text-[#111827]">
                      Product Highlights
                    </h2>
                    <ul className="space-y-2.5">
                      {product.highlights.map((item) => (
                        <li
                          key={item}
                          className="flex items-start gap-2.5 text-sm text-[#374151]"
                        >
                          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#16A34A]" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {activeTab === "What's Included" && (
                  <div className="space-y-4">
                    <h2 className="font-heading text-lg font-extrabold text-[#111827]">
                      What&apos;s Inside This ₹149 Pack
                    </h2>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      {product.includedItems.map((item) => (
                        <div
                          key={item}
                          className="flex items-start gap-2.5 rounded-xl border border-[#E5E7EB] bg-[#F7F8FA] p-3.5 text-sm font-semibold text-[#111827]"
                        >
                          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#E31E24]" />
                          <span>{item}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {activeTab === "Chapters / Syllabus" && (
                  <div className="space-y-3">
                    <h2 className="font-heading text-lg font-extrabold text-[#111827]">
                      Chapter-Wise Coverage
                    </h2>
                    <div className="divide-y divide-[#E5E7EB] rounded-xl border border-[#E5E7EB]">
                      {product.chapters.map((ch) => (
                        <div
                          key={ch.number}
                          className="flex flex-col justify-between gap-2 p-4 sm:flex-row sm:items-center"
                        >
                          <div className="flex items-start gap-3">
                            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#FEF2F2] text-xs font-extrabold text-[#E31E24] tabular-nums">
                              {ch.number}
                            </span>
                            <div>
                              <p className="text-sm font-bold text-[#111827]">
                                {ch.title}
                              </p>
                              <p className="text-xs text-[#4B5563]">{ch.topics}</p>
                            </div>
                          </div>
                          <span className="self-start rounded-full bg-[#F3F4F6] px-2.5 py-0.5 text-[11px] font-bold text-[#374151] sm:self-center">
                            {ch.testsCount} Practice Set{ch.testsCount > 1 ? "s" : ""}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {activeTab === "FAQs" && (
                  <div className="space-y-3">
                    <h2 className="font-heading text-lg font-extrabold text-[#111827]">
                      Frequently Asked Questions
                    </h2>
                    {product.faqs.map((faq) => (
                      <div
                        key={faq.question}
                        className="rounded-xl border border-[#E5E7EB] bg-[#F7F8FA] p-4"
                      >
                        <p className="text-sm font-bold text-[#111827]">
                          {faq.question}
                        </p>
                        <p className="mt-1 text-xs leading-relaxed text-[#4B5563]">
                          {faq.answer}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Admission / Enquiry Callout Strip */}
            <div className="flex flex-col items-start justify-between gap-4 rounded-2xl bg-[#111827] p-5 text-white sm:flex-row sm:items-center sm:p-6">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#F97316]">
                  Vigyan Tirtha Enquiry Desk
                </p>
                <p className="mt-1 font-heading text-lg font-extrabold">
                  Have a question? Call{" "}
                  <span className="tabular-nums">{ENQUIRY_PHONE_DISPLAY}</span>
                </p>
                <p className="text-xs text-gray-400">
                  Offline classes in Santipur, Nadia • Live Online across Nadia District
                </p>
              </div>
              <a
                href={`tel:${ENQUIRY_PHONE}`}
                className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-lg bg-[#E31E24] px-5 text-sm font-bold text-white transition hover:bg-[#C4161C]"
              >
                <Phone className="h-4 w-4" />
                Call Now
              </a>
            </div>
          </div>

          {/* Right Sticky Buy Card (35%) */}
          <div className="lg:col-span-4">
            <StickyBuyCard
              product={product}
              onBuyClick={() => setModalMode("buy")}
              onSampleClick={() => setModalMode("sample")}
            />
          </div>
        </div>

        {/* Related Packs */}
        {related.length > 0 && (
          <section className="mt-12">
            <div className="flex items-end justify-between gap-4">
              <div>
                <p className="text-xs font-extrabold uppercase tracking-wider text-[#E31E24]">
                  Students Also Viewed
                </p>
                <h2 className="mt-1 font-heading text-xl font-extrabold text-[#111827] sm:text-2xl">
                  More ₹149 Study Packs
                </h2>
              </div>
              <Link
                href="/store"
                className="text-xs font-bold text-[#E31E24] hover:underline sm:text-sm"
              >
                View All →
              </Link>
            </div>
            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {related.map((item) => (
                <ProductCard key={item.id} product={item} />
              ))}
            </div>
          </section>
        )}
      </div>

      {/* Mobile Sticky Bottom Purchase Bar */}
      <div className="fixed bottom-0 left-0 right-0 z-30 flex items-center justify-between gap-4 border-t border-[#E5E7EB] bg-white px-4 py-3 shadow-[0_-4px_20px_rgba(17,24,39,0.08)] lg:hidden">
        <div>
          <div className="flex items-baseline gap-1.5">
            <span className="font-heading text-xl font-extrabold text-[#111827] tabular-nums">
              ₹{product.price}
            </span>
            <span className="text-xs text-[#9CA3AF] line-through tabular-nums">
              ₹{product.mrp}
            </span>
          </div>
          <p className="text-[10px] font-bold text-[#16A34A]">
            {product.discountPercent}% OFF • Instant PDF
          </p>
        </div>
        <button
          type="button"
          onClick={() => setModalMode("buy")}
          className="h-11 rounded-lg bg-[#E31E24] px-7 text-sm font-extrabold text-white shadow-sm active:bg-[#C4161C]"
        >
          Buy Now
        </button>
      </div>

      {/* Phase-2 Ready Purchase / Sample Preview Modal */}
      <PurchaseModal
        mode={modalMode}
        product={product}
        onClose={() => setModalMode(null)}
      />
    </div>
  );
}
