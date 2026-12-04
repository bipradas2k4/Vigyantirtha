"use client";

import React from "react";
import { Printer } from "lucide-react";

export function PrintButton() {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="no-print inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[#7298B5] bg-white px-5 py-2.5 font-heading text-sm font-extrabold text-[#14253D] shadow-xs transition hover:bg-[#FFF8F0]"
    >
      <Printer className="h-4 w-4 text-[#7298B5]" />
      Print Admission Receipt
    </button>
  );
}
