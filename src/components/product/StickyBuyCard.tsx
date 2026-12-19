"use client";

import { CheckCircle2, ChevronDown, FileText, Lock, Tag, Zap } from "lucide-react";
import { useState } from "react";
import type { Product } from "@/data/products";
import { ProductCover } from "@/components/store/ProductCover";

interface StickyBuyCardProps {
  product: Product;
  onBuyClick: () => void;
  onSampleClick: () => void;
}

export function StickyBuyCard({
  product,
  onBuyClick,
  onSampleClick,
}: StickyBuyCardProps) {
  const [couponOpen, setCouponOpen] = useState(false);
  const [couponCode, setCouponCode] = useState("");
  const [couponMsg, setCouponMsg] = useState<string | null>(null);

  function handleApplyCoupon(e: React.FormEvent) {
    e.preventDefault();
    if (!couponCode.trim()) {
      setCouponMsg("Please enter a coupon code.");
      return;
    }
    setCouponMsg(
      "Already at our lowest Flat ₹149 offer price! Coupon validation connects in Phase 2."
    );
  }

  return (
    <div className="sticky top-24 rounded-2xl border border-[#E5E7EB] bg-white p-4 shadow-md sm:p-5">
      <ProductCover product={product} size="detail" />

      {/* Price Block */}
      <div className="mt-4 flex flex-wrap items-baseline gap-2">
        <span className="font-heading text-3xl font-extrabold text-[#111827] tabular-nums">
          ₹{product.price}
        </span>
        <span className="text-sm font-medium text-[#9CA3AF] line-through tabular-nums">
          ₹{product.mrp}
        </span>
        <span className="rounded-full bg-[#F0FDF4] px-2.5 py-0.5 text-xs font-extrabold text-[#16A34A]">
          {product.discountPercent}% OFF
        </span>
      </div>
      <p className="mt-1 text-xs font-semibold text-[#EA580C]">
        Flat ₹149 Offer • Inclusive of all taxes
      </p>

      {/* Expandable Apply Coupon */}
      <div className="mt-4 rounded-xl border border-dashed border-[#D1D5DB] bg-[#F9FAFB] p-3">
        <button
          type="button"
          onClick={() => setCouponOpen((prev) => !prev)}
          className="flex w-full items-center justify-between text-xs font-bold text-[#111827]"
        >
          <span className="inline-flex items-center gap-1.5">
            <Tag className="h-3.5 w-3.5 text-[#E31E24]" />
            Apply Coupon Code
          </span>
          <ChevronDown
            className={`h-4 w-4 text-[#6B7280] transition-transform ${
              couponOpen ? "rotate-180" : ""
            }`}
          />
        </button>

        {couponOpen && (
          <form onSubmit={handleApplyCoupon} className="mt-2.5 space-y-2">
            <div className="flex gap-2">
              <input
                type="text"
                value={couponCode}
                onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                placeholder="e.g. VT05"
                className="h-9 flex-1 rounded-lg border border-[#E5E7EB] bg-white px-3 text-xs font-bold uppercase tracking-wider focus:border-[#E31E24] focus:outline-none"
              />
              <button
                type="submit"
                className="rounded-lg bg-[#111827] px-3.5 text-xs font-bold text-white transition hover:bg-[#E31E24]"
              >
                Apply
              </button>
            </div>
            {couponMsg && (
              <p className="text-[11px] font-medium text-[#4B5563]">{couponMsg}</p>
            )}
          </form>
        )}
      </div>

      {/* CTAs */}
      <div className="mt-4 space-y-2.5">
        <button
          type="button"
          onClick={onBuyClick}
          className="flex h-12 w-full items-center justify-center rounded-lg bg-[#E31E24] text-sm font-extrabold text-white shadow-sm transition hover:bg-[#C4161C] hover:shadow-md tabular-nums"
        >
          Buy Now — ₹{product.price}
        </button>

        <button
          type="button"
          onClick={onSampleClick}
          className="flex h-11 w-full items-center justify-center gap-2 rounded-lg border border-[#D1D5DB] bg-white text-xs font-bold text-[#111827] transition hover:border-[#111827] hover:bg-[#F7F8FA]"
        >
          <FileText className="h-4 w-4 text-[#E31E24]" />
          View Free Sample PDF
        </button>
      </div>

      {/* Mini Trust Row */}
      <div className="mt-4 flex items-center justify-center gap-3 border-t border-[#F3F4F6] pt-3 text-[11px] font-semibold text-[#4B5563]">
        <span className="inline-flex items-center gap-1">
          <Zap className="h-3.5 w-3.5 text-[#F97316]" />
          Instant PDF Delivery
        </span>
        <span>•</span>
        <span className="inline-flex items-center gap-1">
          <Lock className="h-3.5 w-3.5 text-[#16A34A]" />
          100% Secure Payment
        </span>
      </div>

      <ul className="mt-3 space-y-1.5 rounded-lg bg-[#F0FDF4] p-3 text-[11px] font-semibold text-[#166534]">
        <li className="flex items-center gap-1.5">
          <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
          Mobile, Tablet &amp; Print Friendly PDF
        </li>
        <li className="flex items-center gap-1.5">
          <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
          {product.edition} • Updated Syllabus
        </li>
      </ul>
    </div>
  );
}
