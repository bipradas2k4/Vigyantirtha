"use client";

import Link from "next/link";
import { ChevronLeft, MessageSquare, Phone, X } from "lucide-react";
import { useState } from "react";
import { ENQUIRY_PHONE, ENQUIRY_PHONE_DISPLAY } from "@/data/products";

export function FloatingEdgeWidgets() {
  const [enquiryOpen, setEnquiryOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);

  return (
    <>
      {/* Left-Edge Sticky Enquiry Tab (Desktop / Tablet) */}
      <div className="fixed left-0 top-1/2 z-40 hidden -translate-y-1/2 md:flex items-center">
        <button
          type="button"
          onClick={() => setEnquiryOpen((prev) => !prev)}
          aria-label="Vigyan Tirtha Enquiry Desk"
          className="flex cursor-pointer items-center gap-1 rounded-r-lg bg-[#E31E24] px-2 py-2.5 text-white shadow-md transition-colors duration-150 hover:bg-[#C4161C]"
        >
          <ChevronLeft
            className={`h-4 w-4 transition-transform duration-150 ${
              enquiryOpen ? "" : "rotate-180"
            }`}
            strokeWidth={1.75}
          />
          <Phone className="h-4 w-4" strokeWidth={1.75} />
        </button>

        {enquiryOpen && (
          <div className="ml-2 w-72 rounded-lg border border-[#E5E7EB] bg-white p-4 shadow-md">
            <div className="flex items-start justify-between gap-2">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-[#E31E24]">
                Vigyan Tirtha Enquiry
              </p>
              <button
                type="button"
                onClick={() => setEnquiryOpen(false)}
                aria-label="Close enquiry card"
                className="rounded p-0.5 text-[#6B7280] hover:bg-[#F3F4F6] hover:text-[#111827]"
              >
                <X className="h-3.5 w-3.5" strokeWidth={1.75} />
              </button>
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-[#374151]">
              Call Vigyan Tirtha Enquiry:{" "}
              <strong className="text-[#111827] tabular-nums">
                {ENQUIRY_PHONE_DISPLAY}
              </strong>{" "}
              (Offline in Santipur &amp; Online Across Nadia)
            </p>
            <a
              href={`tel:${ENQUIRY_PHONE}`}
              className="mt-3 flex h-9 w-full items-center justify-center gap-1.5 rounded-md bg-[#E31E24] text-xs font-bold text-white transition-colors hover:bg-[#C4161C]"
            >
              <Phone className="h-3.5 w-3.5" strokeWidth={1.75} />
              Call +91 {ENQUIRY_PHONE_DISPLAY}
            </a>
          </div>
        )}
      </div>

      {/* Bottom-Right Floating Help Button */}
      <div className="fixed bottom-5 right-5 z-40">
        {helpOpen && (
          <div className="mb-3 w-64 rounded-lg border border-[#E5E7EB] bg-white p-4 shadow-md">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs font-bold text-[#111827]">Need Help?</p>
                <p className="mt-0.5 text-[11px] text-[#6B7280]">
                  Vigyan Tirtha Support Desk
                </p>
              </div>
              <button
                type="button"
                onClick={() => setHelpOpen(false)}
                aria-label="Close help card"
                className="rounded p-0.5 text-[#6B7280] hover:bg-[#F3F4F6]"
              >
                <X className="h-3.5 w-3.5" strokeWidth={1.75} />
              </button>
            </div>
            <div className="mt-3 space-y-2">
              <a
                href={`tel:${ENQUIRY_PHONE}`}
                className="flex h-9 w-full items-center justify-center gap-1.5 rounded-md bg-[#111827] text-xs font-semibold text-white transition-colors hover:bg-[#E31E24]"
              >
                <Phone className="h-3.5 w-3.5" strokeWidth={1.75} />
                Call {ENQUIRY_PHONE_DISPLAY}
              </a>
              <Link
                href="/store"
                onClick={() => setHelpOpen(false)}
                className="flex h-9 w-full items-center justify-center rounded-md border border-[#E5E7EB] bg-white text-xs font-semibold text-[#111827] transition-colors hover:border-[#E31E24] hover:text-[#E31E24]"
              >
                Browse ₹149 Store
              </Link>
            </div>
          </div>
        )}

        <button
          type="button"
          onClick={() => setHelpOpen((prev) => !prev)}
          aria-label="Open help menu"
          className="relative ml-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#111827] text-white shadow-lg ring-2 ring-white transition-colors duration-150 hover:bg-[#E31E24]"
        >
          <MessageSquare className="h-5 w-5" strokeWidth={1.75} />
          <span className="absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-white bg-[#22C55E]" />
        </button>
      </div>
    </>
  );
}
