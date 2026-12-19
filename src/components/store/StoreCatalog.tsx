"use client";

import Link from "next/link";
import { ChevronRight, Search, X } from "lucide-react";
import { useMemo, useState } from "react";
import {
  PRODUCTS,
  type BoardType,
  type ClassLevel,
  type ProductType,
  type SubjectType,
} from "@/data/products";
import { FilterSidebar, type FilterState } from "./FilterSidebar";
import { MobileFilterBar, type SortOption } from "./MobileFilterBar";
import { ProductCard } from "./ProductCard";

interface StoreCatalogProps {
  title: string;
  subtitle: string;
  breadcrumbLabel: string;
  initialType?: ProductType;
  initialBoard?: BoardType;
  initialClass?: ClassLevel;
  initialSubject?: SubjectType;
  initialQuery?: string;
}

export function StoreCatalog({
  title,
  subtitle,
  breadcrumbLabel,
  initialType,
  initialBoard,
  initialClass,
  initialSubject,
  initialQuery = "",
}: StoreCatalogProps) {
  const [searchQuery, setSearchQuery] = useState(initialQuery);
  const [sortBy, setSortBy] = useState<SortOption>("relevance");
  const [filters, setFilters] = useState<FilterState>({
    types: initialType ? [initialType] : [],
    boards: initialBoard ? [initialBoard] : [],
    classes: initialClass ? [initialClass] : [],
    subjects: initialSubject ? [initialSubject] : [],
    mediums: [],
  });

  function toggleValue<T>(list: T[], value: T): T[] {
    return list.includes(value)
      ? list.filter((item) => item !== value)
      : [...list, value];
  }

  const activeCount =
    filters.types.length +
    filters.boards.length +
    filters.classes.length +
    filters.subjects.length +
    filters.mediums.length;

  function clearAllFilters() {
    setFilters({
      types: [],
      boards: [],
      classes: [],
      subjects: [],
      mediums: [],
    });
    setSearchQuery("");
  }

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const matched = PRODUCTS.filter((p) => {
      if (filters.types.length && !filters.types.includes(p.type)) return false;
      if (filters.boards.length && !filters.boards.includes(p.board)) return false;
      if (filters.classes.length && !filters.classes.includes(p.classLevel)) return false;
      if (filters.subjects.length && !filters.subjects.includes(p.subject)) return false;
      if (filters.mediums.length && !filters.mediums.includes(p.medium)) return false;
      if (q) {
        const hay = `${p.title} ${p.board} class ${p.classLevel} ${p.subject} ${p.typeLabel} ${p.medium}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (sortBy === "newest") {
      return [...matched].sort((a, b) => Number(!!b.isNew) - Number(!!a.isNew));
    }
    if (sortBy === "class-desc") {
      return [...matched].sort((a, b) => b.classLevel - a.classLevel);
    }
    return [...matched].sort(
      (a, b) => Number(!!b.bestseller) - Number(!!a.bestseller)
    );
  }, [filters, searchQuery, sortBy]);

  return (
    <div className="min-h-screen bg-[#F7F8FA] pb-20 lg:pb-14">
      {/* Top Header Strip */}
      <div className="border-b border-[#E5E7EB] bg-white">
        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
          <nav className="flex items-center gap-1.5 text-xs font-medium text-[#6B7280]">
            <Link href="/" className="hover:text-[#E31E24]">
              Home
            </Link>
            <ChevronRight className="h-3.5 w-3.5" />
            <span className="font-bold text-[#111827]">{breadcrumbLabel}</span>
          </nav>

          <div className="mt-2 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <div>
              <h1 className="font-heading text-2xl font-extrabold tracking-tight text-[#111827] sm:text-3xl">
                {title}
              </h1>
              <p className="mt-1 text-sm text-[#4B5563]">{subtitle}</p>
            </div>
            <div className="inline-flex items-center gap-1.5 self-start rounded-full border border-[#FDBA74] bg-[#FFF7ED] px-3 py-1 text-xs font-extrabold text-[#EA580C]">
              Flat ₹149 • Instant PDF Access
            </div>
          </div>
        </div>
      </div>

      {/* Main 2-Column Catalog */}
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-start">
          {/* Left Filter Sidebar (Desktop 260px) */}
          <aside className="hidden w-[260px] shrink-0 lg:sticky lg:top-20 lg:block">
            <FilterSidebar
              filters={filters}
              onToggleType={(v) =>
                setFilters((prev) => ({ ...prev, types: toggleValue(prev.types, v) }))
              }
              onToggleBoard={(v) =>
                setFilters((prev) => ({ ...prev, boards: toggleValue(prev.boards, v) }))
              }
              onToggleClass={(v) =>
                setFilters((prev) => ({ ...prev, classes: toggleValue(prev.classes, v) }))
              }
              onToggleSubject={(v) =>
                setFilters((prev) => ({
                  ...prev,
                  subjects: toggleValue(prev.subjects, v),
                }))
              }
              onToggleMedium={(v) =>
                setFilters((prev) => ({ ...prev, mediums: toggleValue(prev.mediums, v) }))
              }
              onClearAll={clearAllFilters}
              activeCount={activeCount}
            />
          </aside>

          {/* Right Catalog Area */}
          <div className="min-w-0 flex-1">
            {/* Quick Filter Pills + Search + Sort Bar */}
            <div className="rounded-xl border border-[#E5E7EB] bg-white p-3.5 shadow-xs">
              <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                <div className="relative flex-1 sm:max-w-xs">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6B7280]" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Filter by keyword..."
                    className="h-9 w-full rounded-lg border border-[#E5E7EB] bg-[#F9FAFB] pl-9 pr-8 text-sm text-[#111827] placeholder:text-[#6B7280] focus:border-[#E31E24] focus:bg-white focus:outline-none"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery("")}
                      className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-0.5 text-[#6B7280] hover:text-[#111827]"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>

                <div className="flex items-center justify-between gap-3 sm:justify-end">
                  <p className="text-xs font-bold text-[#4B5563]">
                    Showing{" "}
                    <span className="text-[#111827] tabular-nums">
                      {filteredProducts.length}
                    </span>{" "}
                    pack{filteredProducts.length === 1 ? "" : "s"}
                  </p>
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as SortOption)}
                    aria-label="Sort products"
                    className="hidden h-9 rounded-lg border border-[#E5E7EB] bg-white px-3 text-xs font-bold text-[#111827] focus:border-[#E31E24] focus:outline-none lg:block"
                  >
                    <option value="relevance">Sort: Relevance</option>
                    <option value="newest">Sort: Newest</option>
                    <option value="class-desc">Sort: Class High to Low</option>
                  </select>
                </div>
              </div>

              {/* Quick Horizontal Filter Pills */}
              <div className="no-scrollbar mt-3 flex items-center gap-2 overflow-x-auto pb-0.5">
                {[
                  {
                    label: "CBSE",
                    active: filters.boards.includes("CBSE"),
                    onClick: () =>
                      setFilters((prev) => ({
                        ...prev,
                        boards: toggleValue(prev.boards, "CBSE"),
                      })),
                  },
                  {
                    label: "ICSE",
                    active: filters.boards.includes("ICSE"),
                    onClick: () =>
                      setFilters((prev) => ({
                        ...prev,
                        boards: toggleValue(prev.boards, "ICSE"),
                      })),
                  },
                  {
                    label: "WBBSE",
                    active: filters.boards.includes("WBBSE"),
                    onClick: () =>
                      setFilters((prev) => ({
                        ...prev,
                        boards: toggleValue(prev.boards, "WBBSE"),
                      })),
                  },
                  {
                    label: "Class 10",
                    active: filters.classes.includes(10),
                    onClick: () =>
                      setFilters((prev) => ({
                        ...prev,
                        classes: toggleValue(prev.classes, 10),
                      })),
                  },
                  {
                    label: "Class 9",
                    active: filters.classes.includes(9),
                    onClick: () =>
                      setFilters((prev) => ({
                        ...prev,
                        classes: toggleValue(prev.classes, 9),
                      })),
                  },
                  {
                    label: "eBooks",
                    active: filters.types.includes("ebook"),
                    onClick: () =>
                      setFilters((prev) => ({
                        ...prev,
                        types: toggleValue(prev.types, "ebook"),
                      })),
                  },
                  {
                    label: "Test Papers",
                    active: filters.types.includes("test-paper"),
                    onClick: () =>
                      setFilters((prev) => ({
                        ...prev,
                        types: toggleValue(prev.types, "test-paper"),
                      })),
                  },
                  {
                    label: "Bilingual",
                    active: filters.mediums.includes("Bilingual"),
                    onClick: () =>
                      setFilters((prev) => ({
                        ...prev,
                        mediums: toggleValue(prev.mediums, "Bilingual"),
                      })),
                  },
                ].map((pill) => (
                  <button
                    key={pill.label}
                    type="button"
                    onClick={pill.onClick}
                    className={`shrink-0 rounded-full border px-3 py-1 text-xs font-bold transition ${
                      pill.active
                        ? "border-[#E31E24] bg-[#E31E24] text-white"
                        : "border-[#E5E7EB] bg-[#F9FAFB] text-[#374151] hover:border-[#E31E24]/50 hover:text-[#E31E24]"
                    }`}
                  >
                    {pill.label}
                  </button>
                ))}
                {(activeCount > 0 || searchQuery) && (
                  <button
                    type="button"
                    onClick={clearAllFilters}
                    className="shrink-0 text-xs font-bold text-[#E31E24] hover:underline"
                  >
                    Reset
                  </button>
                )}
              </div>
            </div>

            {/* Product Grid */}
            {filteredProducts.length === 0 ? (
              <div className="mt-6 rounded-lg border border-dashed border-[#D1D5DB] bg-white p-10 text-center">
                <p className="font-heading text-lg font-extrabold text-[#111827]">
                  No packs match your filters
                </p>
                <p className="mt-1 text-sm text-[#6B7280]">
                  Try clearing a filter or searching for another class or subject.
                </p>
                <button
                  type="button"
                  onClick={clearAllFilters}
                  className="mt-4 rounded-lg bg-[#E31E24] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#C4161C]"
                >
                  Clear All Filters
                </button>
              </div>
            ) : (
              <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {filteredProducts.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Sticky Bottom Sort / Filter Bar */}
      <MobileFilterBar
        sortBy={sortBy}
        onSortChange={setSortBy}
        filters={filters}
        onToggleType={(v) =>
          setFilters((prev) => ({ ...prev, types: toggleValue(prev.types, v) }))
        }
        onToggleBoard={(v) =>
          setFilters((prev) => ({ ...prev, boards: toggleValue(prev.boards, v) }))
        }
        onToggleClass={(v) =>
          setFilters((prev) => ({ ...prev, classes: toggleValue(prev.classes, v) }))
        }
        onToggleSubject={(v) =>
          setFilters((prev) => ({
            ...prev,
            subjects: toggleValue(prev.subjects, v),
          }))
        }
        onToggleMedium={(v) =>
          setFilters((prev) => ({ ...prev, mediums: toggleValue(prev.mediums, v) }))
        }
        onClearAll={clearAllFilters}
        activeCount={activeCount}
        resultCount={filteredProducts.length}
      />
    </div>
  );
}
