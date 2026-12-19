"use client";

import { ArrowUpDown, Check, SlidersHorizontal, X } from "lucide-react";
import { useState } from "react";
import type {
  BoardType,
  ClassLevel,
  MediumType,
  ProductType,
  SubjectType,
} from "@/data/products";
import { FilterSidebar, type FilterState } from "./FilterSidebar";

export type SortOption = "relevance" | "newest" | "class-desc";

const SORT_OPTIONS: { value: SortOption; label: string }[] = [
  { value: "relevance", label: "Relevance" },
  { value: "newest", label: "Newest First" },
  { value: "class-desc", label: "Class: High to Low" },
];

interface MobileFilterBarProps {
  sortBy: SortOption;
  onSortChange: (sort: SortOption) => void;
  filters: FilterState;
  onToggleType: (value: ProductType) => void;
  onToggleBoard: (value: BoardType) => void;
  onToggleClass: (value: ClassLevel) => void;
  onToggleSubject: (value: SubjectType) => void;
  onToggleMedium: (value: MediumType) => void;
  onClearAll: () => void;
  activeCount: number;
  resultCount: number;
}

export function MobileFilterBar({
  sortBy,
  onSortChange,
  filters,
  onToggleType,
  onToggleBoard,
  onToggleClass,
  onToggleSubject,
  onToggleMedium,
  onClearAll,
  activeCount,
  resultCount,
}: MobileFilterBarProps) {
  const [drawer, setDrawer] = useState<"sort" | "filter" | null>(null);

  return (
    <>
      {/* Sticky Bottom Bar (Mobile Only) */}
      <div className="fixed bottom-0 left-0 right-0 z-30 grid grid-cols-2 border-t border-[#E5E7EB] bg-white shadow-[0_-4px_20px_rgba(17,24,39,0.08)] lg:hidden">
        <button
          type="button"
          onClick={() => setDrawer("sort")}
          className="flex h-13 items-center justify-center gap-2 border-r border-[#E5E7EB] text-sm font-bold text-[#111827] active:bg-[#F3F4F6]"
        >
          <ArrowUpDown className="h-4 w-4 text-[#E31E24]" />
          Sort
        </button>
        <button
          type="button"
          onClick={() => setDrawer("filter")}
          className="flex h-13 items-center justify-center gap-2 text-sm font-bold text-[#111827] active:bg-[#F3F4F6]"
        >
          <SlidersHorizontal className="h-4 w-4 text-[#E31E24]" />
          Filter
          {activeCount > 0 && (
            <span className="rounded-full bg-[#E31E24] px-1.5 py-0.5 text-[10px] font-extrabold text-white">
              {activeCount}
            </span>
          )}
        </button>
      </div>

      {/* Slide-Up Drawer */}
      {drawer && (
        <div
          className="fixed inset-0 z-50 flex items-end bg-[#111827]/60 backdrop-blur-xs lg:hidden"
          onClick={() => setDrawer(null)}
        >
          <div
            className="max-h-[82vh] w-full overflow-y-auto rounded-t-2xl bg-white p-5 shadow-2xl animate-vt-slide-up"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-center justify-between border-b border-[#E5E7EB] pb-3">
              <h3 className="font-heading text-base font-extrabold text-[#111827]">
                {drawer === "sort" ? "Sort Packs" : "Filter Catalog"}
              </h3>
              <button
                type="button"
                onClick={() => setDrawer(null)}
                className="rounded-lg p-1.5 text-[#6B7280] hover:bg-[#F3F4F6]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {drawer === "sort" ? (
              <div className="space-y-1.5">
                {SORT_OPTIONS.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => {
                      onSortChange(opt.value);
                      setDrawer(null);
                    }}
                    className={`flex w-full items-center justify-between rounded-xl px-4 py-3 text-sm font-bold transition ${
                      sortBy === opt.value
                        ? "bg-[#FEF2F2] text-[#E31E24]"
                        : "text-[#374151] hover:bg-[#F7F8FA]"
                    }`}
                  >
                    <span>{opt.label}</span>
                    {sortBy === opt.value && <Check className="h-4 w-4" />}
                  </button>
                ))}
              </div>
            ) : (
              <div>
                <FilterSidebar
                  filters={filters}
                  onToggleType={onToggleType}
                  onToggleBoard={onToggleBoard}
                  onToggleClass={onToggleClass}
                  onToggleSubject={onToggleSubject}
                  onToggleMedium={onToggleMedium}
                  onClearAll={onClearAll}
                  activeCount={activeCount}
                />
                <div className="sticky bottom-0 mt-4 bg-white pt-2">
                  <button
                    type="button"
                    onClick={() => setDrawer(null)}
                    className="flex h-11 w-full items-center justify-center rounded-lg bg-[#E31E24] text-sm font-bold text-white"
                  >
                    Show {resultCount} Result{resultCount === 1 ? "" : "s"}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
