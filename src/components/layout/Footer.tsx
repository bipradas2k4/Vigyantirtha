import Image from "next/image";
import Link from "next/link";
import { Mail, MapPin, Phone, ShieldCheck } from "lucide-react";
import {
  ACADEMY_ADDRESS,
  ENQUIRY_EMAIL,
  ENQUIRY_PHONE,
  ENQUIRY_PHONE_DISPLAY,
} from "@/data/products";

export function Footer() {
  return (
    <footer className="bg-[#111827] text-gray-300">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:py-14">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand Summary */}
          <div className="space-y-4">
            <Link href="/" className="inline-flex items-center gap-2.5">
              <div className="relative h-10 w-10 overflow-hidden rounded-lg bg-white p-0.5">
                <Image
                  src="/images/logo.png"
                  alt="Vigyan Tirtha"
                  fill
                  className="object-contain"
                  sizes="40px"
                />
              </div>
              <div>
                <p className="font-heading text-xl font-extrabold leading-none text-white">
                  Vigyan <span className="text-[#E31E24]">Tirtha</span>
                </p>
                <p className="mt-0.5 text-[11px] font-medium text-gray-400">
                  Science Academy • Santipur
                </p>
              </div>
            </Link>
            <p className="text-sm leading-relaxed text-gray-400">
              Dedicated CBSE, ICSE &amp; WBBSE (West Bengal Board) coaching and instant digital study materials for Classes 5 to 10 in Mathematics, Science &amp; Computer / IT — all eBooks &amp; Test Papers at a flat ₹149.
            </p>
            <div className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs font-semibold text-[#4ADE80]">
              <ShieldCheck className="h-3.5 w-3.5" />
              Latest 2026–27 Syllabus Pattern
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="font-heading text-sm font-bold uppercase tracking-wider text-white">
              Quick Links
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link href="/store?board=CBSE&type=ebook" className="transition hover:text-white">
                  CBSE eBooks
                </Link>
              </li>
              <li>
                <Link href="/store?board=ICSE&type=ebook" className="transition hover:text-white">
                  ICSE eBooks
                </Link>
              </li>
              <li>
                <Link href="/store?board=WBBSE" className="transition hover:text-white">
                  WBBSE (WB Board) Packs
                </Link>
              </li>
              <li>
                <Link href="/store?subject=Mathematics&type=test-paper" className="transition hover:text-white">
                  Maths Test Papers
                </Link>
              </li>
              <li>
                <Link href="/store?subject=Science&type=test-paper" className="transition hover:text-white">
                  Science Test Papers
                </Link>
              </li>
              <li>
                <Link href="/store?subject=Computer+%2F+IT" className="transition hover:text-white">
                  Computer / IT Packs
                </Link>
              </li>
              <li>
                <Link href="/store?type=combo" className="transition hover:text-white">
                  All-in-One ₹149 Combos
                </Link>
              </li>
            </ul>
          </div>

          {/* Policies & Support */}
          <div>
            <h3 className="font-heading text-sm font-bold uppercase tracking-wider text-white">
              Information &amp; Policies
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link href="/contact" className="transition hover:text-white">
                  Contact Us
                </Link>
              </li>
              <li>
                <Link href="/terms" className="transition hover:text-white">
                  Terms &amp; Conditions
                </Link>
              </li>
              <li>
                <Link href="/privacy" className="transition hover:text-white">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/refund-policy" className="transition hover:text-white">
                  Refund Policy
                </Link>
              </li>
              <li>
                <Link href="/shipping-policy" className="transition hover:text-white">
                  Digital Delivery Policy
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="font-heading text-sm font-bold uppercase tracking-wider text-white">
              Enquiry &amp; Location
            </h3>
            <ul className="mt-4 space-y-3 text-sm text-gray-400">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#E31E24]" />
                <span>{ACADEMY_ADDRESS}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-[#E31E24]" />
                <a
                  href={`tel:${ENQUIRY_PHONE}`}
                  className="font-bold text-white transition hover:text-[#F97316] tabular-nums"
                >
                  +91 {ENQUIRY_PHONE_DISPLAY}
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-[#E31E24]" />
                <a
                  href={`mailto:${ENQUIRY_EMAIL}`}
                  className="break-all transition hover:text-white"
                >
                  {ENQUIRY_EMAIL}
                </a>
              </li>
            </ul>
            <p className="mt-4 text-xs text-gray-500">
              Offline classes in Santipur, Nadia • Live Online classes across Nadia District.
            </p>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-white/10 pt-6 text-xs text-gray-500 sm:flex-row">
          <p>© {new Date().getFullYear()} Vigyan Tirtha Science Academy. All rights reserved.</p>
          <p>
            Flat ₹149 Store • Led by <span className="font-semibold text-gray-300">Bipra Das</span>
          </p>
        </div>
      </div>
    </footer>
  );
}
