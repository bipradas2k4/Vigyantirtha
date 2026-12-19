"use client";

import { CheckCircle2, FileText, Phone, ShieldCheck, X } from "lucide-react";
import { ENQUIRY_PHONE, ENQUIRY_PHONE_DISPLAY, type Product } from "@/data/products";

interface PurchaseModalProps {
  mode: "buy" | "sample" | null;
  product: Product;
  onClose: () => void;
}

export function PurchaseModal({ mode, product, onClose }: PurchaseModalProps) {
  if (!mode) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#111827]/60 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-2xl border border-[#E5E7EB] bg-white p-6 shadow-2xl animate-vt-slide-up"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <span
              className={`inline-block rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                mode === "buy"
                  ? "bg-[#FEF2F2] text-[#E31E24]"
                  : "bg-[#EFF6FF] text-[#2563EB]"
              }`}
            >
              {mode === "buy" ? "Phase 2 Checkout Ready" : "Free Sample Preview"}
            </span>
            <h3 className="mt-2 font-heading text-lg font-extrabold leading-snug text-[#111827]">
              {product.title}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-[#6B7280] hover:bg-[#F3F4F6] hover:text-[#111827]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {mode === "buy" ? (
          <div className="mt-4 space-y-4">
            <div className="flex items-center justify-between rounded-xl border border-[#E5E7EB] bg-[#F7F8FA] p-4">
              <div>
                <p className="text-xs font-semibold text-[#4B5563]">
                  Flat Offer Price (Instant PDF)
                </p>
                <div className="mt-0.5 flex items-baseline gap-2">
                  <span className="font-heading text-2xl font-extrabold text-[#111827] tabular-nums">
                    ₹{product.price}
                  </span>
                  <span className="text-xs text-[#9CA3AF] line-through tabular-nums">
                    ₹{product.mrp}
                  </span>
                  <span className="text-xs font-extrabold text-[#16A34A]">
                    ({product.discountPercent}% OFF)
                  </span>
                </div>
              </div>
              <ShieldCheck className="h-8 w-8 text-[#16A34A]" />
            </div>

            <p className="text-xs leading-relaxed text-[#4B5563]">
              Online payment gateway checkout will be connected in Phase 2 without changing this UI. To request instant access right now, call or WhatsApp our enquiry desk directly.
            </p>

            <a
              href={`tel:${ENQUIRY_PHONE}`}
              className="flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#E31E24] text-sm font-bold text-white transition hover:bg-[#C4161C]"
            >
              <Phone className="h-4 w-4" />
              Call Enquiry: +91 {ENQUIRY_PHONE_DISPLAY}
            </a>
          </div>
        ) : (
          <div className="mt-4 space-y-4">
            <p className="text-xs text-[#4B5563]">
              Included topics in the free preview PDF for this pack:
            </p>
            <ul className="space-y-2 rounded-xl border border-[#E5E7EB] bg-[#F7F8FA] p-4">
              {product.samplePreviewTopics.map((topic) => (
                <li
                  key={topic}
                  className="flex items-start gap-2 text-xs font-semibold text-[#111827]"
                >
                  <FileText className="mt-0.5 h-4 w-4 shrink-0 text-[#E31E24]" />
                  <span>{topic}</span>
                </li>
              ))}
            </ul>
            <div className="flex items-center gap-2 text-[11px] font-semibold text-[#16A34A]">
              <CheckCircle2 className="h-4 w-4" />
              <span>Formatted for mobile reading &amp; crisp A4 printing</span>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="flex h-11 w-full items-center justify-center rounded-lg bg-[#111827] text-sm font-bold text-white transition hover:bg-[#E31E24]"
            >
              Close Preview
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
