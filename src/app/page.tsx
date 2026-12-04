import React from "react";
import Link from "next/link";
import { AcademyHeader } from "@/components/AcademyHeader";
import { DecorativeBackdrop } from "@/components/DecorativeBackdrop";
import { RegistrationForm } from "@/components/RegistrationForm";

export default function HomePage() {
  const turnstileSiteKey =
    process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY?.trim() || undefined;

  return (
    <div className="relative min-h-screen overflow-x-hidden pb-16 pt-6 sm:pt-10">
      <DecorativeBackdrop />

      <main className="relative z-10 px-4 sm:px-6">
        <AcademyHeader />
        <RegistrationForm turnstileSiteKey={turnstileSiteKey} />

        <footer className="relative z-20 mx-auto mt-8 flex max-w-3xl flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#FFF8F0]/90 px-4 py-2.5 text-xs font-semibold text-[#14253D]/70 backdrop-blur-xs">
          <p>
            &copy; {new Date().getFullYear()} Vigyan Tirtha Science Academy &bull;
            Nadia &amp; Shantipur, West Bengal
          </p>
          <nav className="flex items-center gap-4">
            <Link href="/terms" className="hover:text-[#14253D] underline-offset-2 hover:underline">
              Terms
            </Link>
            <Link href="/privacy" className="hover:text-[#14253D] underline-offset-2 hover:underline">
              Privacy Policy
            </Link>
            <Link href="/admin/login" className="text-[#5A83A6] hover:text-[#14253D] underline-offset-2 hover:underline">
              Admin Portal
            </Link>
          </nav>
        </footer>
      </main>
    </div>
  );
}
