import Image from "next/image";
import React from "react";

interface AcademyHeaderProps {
  title?: string;
  bengaliTitle?: string;
  showInstructorBadge?: boolean;
}

export function AcademyHeader({
  title = "Student Registration Form",
  bengaliTitle = "শিক্ষার্থী নিবন্ধন ও ভর্তি ফর্ম",
  showInstructorBadge = true,
}: AcademyHeaderProps) {
  return (
    <header className="relative z-10 mx-auto mb-6 max-w-3xl text-center">
      {/* Original Logo + Academy Identity */}
      <div className="mb-3 flex flex-col items-center justify-center gap-3 sm:flex-row sm:gap-5">
        <div className="relative h-24 w-24 shrink-0 sm:h-28 sm:w-28">
          <Image
            src="/images/logo.png"
            alt="Vigyan Tirtha Science Academy Official Logo"
            fill
            sizes="(max-width: 640px) 96px, 112px"
            className="object-contain drop-shadow-sm"
            priority
          />
        </div>

        <div className="text-center sm:text-left">
          <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#7198B5]">
            CBSE &bull; ICSE &bull; B.Sc. (Botany)
          </p>
          <h2 className="mt-0.5 font-heading text-lg font-extrabold tracking-wide text-[#14253D] sm:text-xl">
            VIGYAN TIRTHA SCIENCE ACADEMY
          </h2>
          <p className="font-bengali mt-0.5 text-base font-semibold text-[#6B9B72] sm:text-lg">
            বিজ্ঞানের সাধনায়, উৎকর্ষের সন্ধানে।
          </p>
        </div>

        {showInstructorBadge && (
          <div className="flex items-center gap-2.5 rounded-2xl border border-[#7298B5]/45 bg-[#FFFCF8]/95 px-3 py-2 text-left shadow-sm">
            <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-full border-2 border-[#6B9B72]/60 bg-[#FFF8F0]">
              <Image
                src="/images/instructor.png"
                alt="Bipra Das - Instructor at Vigyan Tirtha Science Academy"
                fill
                sizes="48px"
                className="object-cover object-top scale-110"
              />
            </div>
            <div className="leading-tight">
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#7198B5]">
                Lead Mentor
              </p>
              <p className="text-sm font-extrabold text-[#14253D]">Bipra Das</p>
              <p className="text-[11px] font-medium text-[#14253D]/75">
                B.Sc. (Botany)
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Main Heading with Reference Sparkles & Wavy Underline */}
      <div className="relative inline-flex items-center justify-center px-6 pt-1">
        <svg
          aria-hidden="true"
          className="mr-2 hidden h-7 w-7 text-[#F3CB68] sm:inline-block"
          viewBox="0 0 32 32"
          fill="none"
        >
          <path
            d="M16 3C17 11 21 15 29 16C21 17 17 21 16 29C15 21 11 17 3 16C11 15 15 11 16 3Z"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
        </svg>

        <h1 className="font-heading text-3xl font-extrabold tracking-tight text-[#14253D] sm:text-4xl md:text-[42px]">
          {title}
        </h1>

        <svg
          aria-hidden="true"
          className="ml-2 hidden h-6 w-6 text-[#F3CB68] sm:inline-block"
          viewBox="0 0 32 32"
          fill="none"
        >
          <path
            d="M16 4C17 11 21 15 28 16C21 17 17 21 16 28C15 21 11 17 4 16C11 15 15 11 16 4Z"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
        </svg>
      </div>

      {/* Wavy Coral Underline matching reference form */}
      <div className="mx-auto mt-1 flex justify-center">
        <svg
          aria-hidden="true"
          className="h-3 w-36 text-[#F4B4A6]"
          viewBox="0 0 160 16"
          fill="none"
        >
          <path
            d="M4 9C18 3 32 13 46 8C60 3 74 13 88 8C102 3 116 13 130 8C140 5 148 8 156 9"
            stroke="currentColor"
            strokeWidth="3.5"
            strokeLinecap="round"
          />
        </svg>
      </div>

      {bengaliTitle && (
        <p className="font-bengali mt-1.5 text-sm font-bold text-[#14253D]/75 sm:text-base">
          {bengaliTitle}
        </p>
      )}
    </header>
  );
}
