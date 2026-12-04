import Link from "next/link";
import React from "react";

export function SiteFooter() {
  return (
    <footer className="relative z-20 mx-auto mt-10 max-w-4xl rounded-2xl border border-[#7298B5]/30 bg-[#FFF8F0]/95 px-5 py-4 text-xs font-semibold text-[#14253D]/80 shadow-xs backdrop-blur-xs">
      <div className="flex flex-col items-center justify-between gap-3 sm:flex-row">
        <div className="text-center sm:text-left">
          <p className="font-extrabold text-[#14253D]">
            &copy; {new Date().getFullYear()} Vigyan Tirtha Science Academy
          </p>
          <p className="mt-0.5 text-[11px] text-[#14253D]/70">
            Educator: Bipra Das &bull; Shantipur, Nadia District, West Bengal
            &ndash; 741404, India
          </p>
        </div>

        <nav
          aria-label="Legal and Compliance Policies"
          className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5"
        >
          <Link
            href="/contact"
            className="underline-offset-2 hover:text-[#14253D] hover:underline"
          >
            Contact Us
          </Link>
          <Link
            href="/terms"
            className="underline-offset-2 hover:text-[#14253D] hover:underline"
          >
            Terms &amp; Conditions
          </Link>
          <Link
            href="/privacy"
            className="underline-offset-2 hover:text-[#14253D] hover:underline"
          >
            Privacy Policy
          </Link>
          <Link
            href="/refund-policy"
            className="underline-offset-2 hover:text-[#14253D] hover:underline"
          >
            Refund &amp; Cancellation
          </Link>
          <Link
            href="/shipping-policy"
            className="underline-offset-2 hover:text-[#14253D] hover:underline"
          >
            Service Delivery
          </Link>
          <Link
            href="/admin/login"
            className="text-[#5A83A6] underline-offset-2 hover:text-[#14253D] hover:underline"
          >
            Admin Portal
          </Link>
        </nav>
      </div>
    </footer>
  );
}
