"use client";

import { ChevronDown } from "lucide-react";
import { useState } from "react";
import { FAQ_GROUPS, type FaqTabKey } from "@/data/products";

const FAQ_TABS: FaqTabKey[] = [
  "General",
  "eBooks & PDFs",
  "Test Papers",
  "Classes & Support",
];

export function FaqSection() {
  const [activeTab, setActiveTab] = useState<FaqTabKey>("General");
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const items = FAQ_GROUPS[activeTab];

  return (
    <section className="border-t border-[#E5E7EB] bg-[#F7F8FA] py-12 sm:py-16">
      <div className="mx-auto max-w-4xl px-4 sm:px-6">
        <div className="text-center">
          <p className="text-xs font-extrabold uppercase tracking-wider text-[#E31E24]">
            Got Questions?
          </p>
          <h2 className="mt-1 font-heading text-2xl font-extrabold tracking-tight text-[#111827] sm:text-3xl">
            Frequently Asked Questions
          </h2>
        </div>

        {/* Tabs */}
        <div className="no-scrollbar mt-6 flex justify-start gap-2 overflow-x-auto pb-1 sm:justify-center">
          {FAQ_TABS.map((tab) => {
            const active = tab === activeTab;
            return (
              <button
                key={tab}
                type="button"
                onClick={() => {
                  setActiveTab(tab);
                  setOpenIndex(0);
                }}
                className={`shrink-0 rounded-full border px-4 py-1.5 text-xs font-bold transition sm:text-sm ${
                  active
                    ? "border-[#111827] bg-[#111827] text-white"
                    : "border-[#E5E7EB] bg-white text-[#374151] hover:border-[#111827]/40"
                }`}
              >
                {tab}
              </button>
            );
          })}
        </div>

        {/* Accordion */}
        <div className="mt-6 space-y-3">
          {items.map((item, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div
                key={item.q}
                className="overflow-hidden rounded-xl border border-[#E5E7EB] bg-white shadow-2xs"
              >
                <button
                  type="button"
                  onClick={() => setOpenIndex(isOpen ? null : idx)}
                  aria-expanded={isOpen}
                  className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-sm font-bold text-[#111827] transition hover:bg-[#F9FAFB]"
                >
                  <span>{item.q}</span>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 text-[#4B5563] transition-transform duration-200 ${
                      isOpen ? "rotate-180 text-[#E31E24]" : ""
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="border-t border-[#F3F4F6] px-5 pb-4 pt-3 text-sm leading-relaxed text-[#4B5563]">
                    {item.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
