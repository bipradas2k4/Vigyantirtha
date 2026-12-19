"use client";

import Link from "next/link";
import { Tag, X } from "lucide-react";
import { useState } from "react";

export function AnnouncementBar() {
  const [visible, setVisible] = useState(true);

  if (!visible) return null;

  return (
    <div className="relative bg-[#E31E24] text-white">
      <div className="mx-auto flex max-w-7xl items-center justify-center gap-2 px-9 py-2 text-center text-xs font-medium sm:text-[13px]">
        <Tag className="hidden h-3.5 w-3.5 shrink-0 text-white sm:inline-block" strokeWidth={1.75} />
        <p className="leading-snug">
          <span className="font-bold">Flat ₹149 Store:</span> All CBSE, ICSE &amp; WBBSE eBooks &amp; Test Papers (Class 5–10) | Instant PDF Access{" "}
          <Link
            href="/store"
            className="ml-1.5 inline-block rounded border border-white/40 bg-white/10 px-2 py-0.5 text-[11px] font-semibold text-white transition-colors duration-150 hover:bg-white hover:text-[#E31E24]"
          >
            Shop Now
          </Link>
        </p>
        <button
          type="button"
          onClick={() => setVisible(false)}
          aria-label="Close announcement"
          className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-white/80 transition-colors duration-150 hover:bg-white/15 hover:text-white"
        >
          <X className="h-3.5 w-3.5" strokeWidth={1.75} />
        </button>
      </div>
    </div>
  );
}
