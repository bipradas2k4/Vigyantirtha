"use client";

import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Calculator,
  Cpu,
  FileText,
  FlaskConical,
  Layers,
} from "lucide-react";
import { useState } from "react";

type ExplorerTab =
  | "All"
  | "CBSE Board"
  | "ICSE Board"
  | "WBBSE Board"
  | "Mathematics"
  | "Science"
  | "Computer / IT";

const TABS: ExplorerTab[] = [
  "All",
  "CBSE Board",
  "ICSE Board",
  "WBBSE Board",
  "Mathematics",
  "Science",
  "Computer / IT",
];

interface CategoryCardItem {
  title: string;
  subtitle: string;
  tags: string[];
  href: string;
  icon: typeof Calculator;
  iconBg: string;
  iconColor: string;
  groups: ExplorerTab[];
}

const CATEGORY_CARDS: CategoryCardItem[] = [
  {
    title: "CBSE Class 10 Board",
    subtitle: "Science, Maths & IT (402) eBooks + Test Papers",
    tags: ["CBSE", "Class 10"],
    href: "/store?board=CBSE&class=10",
    icon: FlaskConical,
    iconBg: "bg-[#FEF2F2]",
    iconColor: "text-[#E31E24]",
    groups: ["All", "CBSE Board", "Science", "Mathematics"],
  },
  {
    title: "ICSE Class 10 Board",
    subtitle: "Maths, Science & Java Computer Applications",
    tags: ["ICSE", "Class 10"],
    href: "/store?board=ICSE&class=10",
    icon: Calculator,
    iconBg: "bg-[#EFF6FF]",
    iconColor: "text-[#2563EB]",
    groups: ["All", "ICSE Board", "Mathematics", "Computer / IT"],
  },
  {
    title: "WBBSE Madhyamik (10)",
    subtitle: "Physical Science, Life Science & Maths Mock Packs",
    tags: ["WBBSE", "Class 10"],
    href: "/store?board=WBBSE&class=10",
    icon: FlaskConical,
    iconBg: "bg-[#FEF2F2]",
    iconColor: "text-[#E31E24]",
    groups: ["All", "WBBSE Board", "Science", "Mathematics"],
  },
  {
    title: "WBBSE Class 8 & 9",
    subtitle: "Poribesh O Vigyan, Gonit Prova & Computer",
    tags: ["WBBSE", "Bilingual"],
    href: "/store?board=WBBSE",
    icon: BookOpen,
    iconBg: "bg-[#F0FDF4]",
    iconColor: "text-[#16A34A]",
    groups: ["All", "WBBSE Board", "Science", "Mathematics", "Computer / IT"],
  },
  {
    title: "Class 9 Foundation",
    subtitle: "Physics, Chemistry, Biology & Maths Prep",
    tags: ["All Boards", "Class 9"],
    href: "/store?class=9",
    icon: Layers,
    iconBg: "bg-[#F0FDF4]",
    iconColor: "text-[#16A34A]",
    groups: ["All", "CBSE Board", "ICSE Board", "WBBSE Board", "Science", "Mathematics"],
  },
  {
    title: "Mathematics Mastery",
    subtitle: "Chapter-wise Formulas, Proofs & Mock Papers",
    tags: ["Classes 5–10", "₹149"],
    href: "/store?subject=Mathematics",
    icon: Calculator,
    iconBg: "bg-[#FFF7ED]",
    iconColor: "text-[#EA580C]",
    groups: ["All", "CBSE Board", "ICSE Board", "Mathematics"],
  },
  {
    title: "Science (Phy, Chem, Bio)",
    subtitle: "Diagrams, Numericals & Competency Tests",
    tags: ["Classes 5–10", "₹149"],
    href: "/store?subject=Science",
    icon: FlaskConical,
    iconBg: "bg-[#FEF2F2]",
    iconColor: "text-[#E31E24]",
    groups: ["All", "CBSE Board", "ICSE Board", "Science"],
  },
  {
    title: "Computer / IT & Java",
    subtitle: "CBSE IT 402, SQL, LibreOffice & ICSE BlueJ",
    tags: ["Classes 5–10", "₹149"],
    href: "/store?subject=Computer+%2F+IT",
    icon: Cpu,
    iconBg: "bg-[#F3F4F6]",
    iconColor: "text-[#1E293B]",
    groups: ["All", "CBSE Board", "ICSE Board", "Computer / IT"],
  },
  {
    title: "Classes 6, 7 & 8 Prep",
    subtitle: "Concept eBooks, Bilingual Tips & Term Papers",
    tags: ["Middle School", "₹149"],
    href: "/store?class=8",
    icon: BookOpen,
    iconBg: "bg-[#ECFDF5]",
    iconColor: "text-[#059669]",
    groups: ["All", "CBSE Board", "ICSE Board", "Mathematics", "Science"],
  },
  {
    title: "Board Test Paper Packs",
    subtitle: "Full-length mock tests with marking scheme",
    tags: ["Test Series", "Instant PDF"],
    href: "/test-papers",
    icon: FileText,
    iconBg: "bg-[#FFF7ED]",
    iconColor: "text-[#EA580C]",
    groups: ["All", "CBSE Board", "ICSE Board", "Mathematics", "Science"],
  },
];

export function CategoryExplorer() {
  const [activeTab, setActiveTab] = useState<ExplorerTab>("All");

  const filteredCards = CATEGORY_CARDS.filter((card) =>
    card.groups.includes(activeTab)
  );

  return (
    <section className="bg-white py-12 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-wider text-[#E31E24]">
              Explore by Board &amp; Subject
            </p>
            <h2 className="mt-1 font-heading text-2xl font-extrabold tracking-tight text-[#111827] sm:text-3xl">
              What are you preparing for?
            </h2>
          </div>
          <Link
            href="/store"
            className="inline-flex items-center gap-1 text-sm font-bold text-[#E31E24] hover:underline"
          >
            Browse Full Catalog
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {/* Category Tabs */}
        <div className="no-scrollbar mt-6 flex gap-2 overflow-x-auto pb-1">
          {TABS.map((tab) => {
            const active = tab === activeTab;
            return (
              <button
                key={tab}
                type="button"
                onClick={() => setActiveTab(tab)}
                className={`shrink-0 rounded-full border px-4 py-2 text-xs font-bold transition sm:text-sm ${
                  active
                    ? "border-[#E31E24] bg-[#E31E24] text-white shadow-sm"
                    : "border-[#E5E7EB] bg-[#F7F8FA] text-[#374151] hover:border-[#E31E24]/40 hover:bg-[#FEF2F2] hover:text-[#E31E24]"
                }`}
              >
                {tab}
              </button>
            );
          })}
        </div>

        {/* Cards Grid */}
        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {filteredCards.map((card) => {
            const Icon = card.icon;
            return (
              <Link
                key={card.title}
                href={card.href}
                className="group flex flex-col rounded-lg border border-[#E5E7EB] bg-white p-4 shadow-xs transition-shadow duration-150 hover:border-[#D1D5DB] hover:shadow-sm"
              >
                <div className="flex items-start justify-between gap-2">
                  <div
                    className={`flex h-11 w-11 items-center justify-center rounded-xl ${card.iconBg} ${card.iconColor}`}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                  <div className="flex flex-wrap justify-end gap-1">
                    {card.tags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-full bg-[#F3F4F6] px-2 py-0.5 text-[10px] font-bold text-[#4B5563]"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>

                <h3 className="mt-4 font-heading text-base font-extrabold text-[#111827] transition group-hover:text-[#E31E24]">
                  {card.title}
                </h3>
                <p className="mt-1 flex-1 text-xs leading-relaxed text-[#4B5563]">
                  {card.subtitle}
                </p>

                <div className="mt-4 flex items-center gap-1 text-xs font-extrabold text-[#E31E24]">
                  Explore
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
