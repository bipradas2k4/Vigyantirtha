"use client";

import { ChevronDown, RotateCcw } from "lucide-react";
import { useState } from "react";
import {
  BOARDS,
  CLASSES,
  MEDIUMS,
  PRODUCT_TYPES,
  SUBJECTS,
  type BoardType,
  type ClassLevel,
  type MediumType,
  type ProductType,
  type SubjectType,
} from "@/data/products";

export interface FilterState {
  types: ProductType[];
  boards: BoardType[];
  classes: ClassLevel[];
  subjects: SubjectType[];
  mediums: MediumType[];
}

interface FilterSidebarProps {
  filters: FilterState;
  onToggleType: (value: ProductType) => void;
  onToggleBoard: (value: BoardType) => void;
  onToggleClass: (value: ClassLevel) => void;
  onToggleSubject: (value: SubjectType) => void;
  onToggleMedium: (value: MediumType) => void;
  onClearAll: () => void;
  activeCount: number;
}

function FilterGroup({
  title,
  defaultOpen = true,
  children,
}: {
  title: string;
  defaultOpen?: boolean;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="border-b border-[#E5E7EB] py-3.5 last:border-b-0">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="flex w-full items-center justify-between text-left text-xs font-extrabold uppercase tracking-wider text-[#111827]"
      >
        <span>{title}</span>
        <ChevronDown
          className={`h-4 w-4 text-[#6B7280] transition-transform ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>
      {open && <div className="mt-2.5 space-y-2">{children}</div>}
    </div>
  );
}

export function FilterSidebar({
  filters,
  onToggleType,
  onToggleBoard,
  onToggleClass,
  onToggleSubject,
  onToggleMedium,
  onClearAll,
  activeCount,
}: FilterSidebarProps) {
  return (
    <div className="rounded-xl border border-[#E5E7EB] bg-white p-4 shadow-sm">
      <div className="flex items-center justify-between border-b border-[#E5E7EB] pb-3">
        <div className="flex items-center gap-2">
          <h2 className="font-heading text-sm font-extrabold text-[#111827]">
            Filters
          </h2>
          {activeCount > 0 && (
            <span className="rounded-full bg-[#FEF2F2] px-2 py-0.5 text-[11px] font-bold text-[#E31E24]">
              {activeCount}
            </span>
          )}
        </div>
        <button
          type="button"
          onClick={onClearAll}
          disabled={activeCount === 0}
          className="inline-flex items-center gap-1 text-xs font-bold text-[#E31E24] transition hover:underline disabled:cursor-not-allowed disabled:opacity-40"
        >
          <RotateCcw className="h-3 w-3" />
          Clear All
        </button>
      </div>

      {/* Product Type */}
      <FilterGroup title="Product Type">
        {PRODUCT_TYPES.map((item) => (
          <label
            key={item.value}
            className="flex cursor-pointer items-center gap-2.5 text-sm font-medium text-[#374151] hover:text-[#111827]"
          >
            <input
              type="checkbox"
              checked={filters.types.includes(item.value)}
              onChange={() => onToggleType(item.value)}
              className="h-4 w-4 rounded border-[#D1D5DB] text-[#E31E24] accent-[#E31E24]"
            />
            <span>{item.label}</span>
          </label>
        ))}
      </FilterGroup>

      {/* Board */}
      <FilterGroup title="Board">
        {BOARDS.map((board) => (
          <label
            key={board}
            className="flex cursor-pointer items-center gap-2.5 text-sm font-medium text-[#374151] hover:text-[#111827]"
          >
            <input
              type="checkbox"
              checked={filters.boards.includes(board)}
              onChange={() => onToggleBoard(board)}
              className="h-4 w-4 rounded border-[#D1D5DB] accent-[#E31E24]"
            />
            <span>{board}</span>
          </label>
        ))}
      </FilterGroup>

      {/* Class */}
      <FilterGroup title="Class">
        <div className="grid grid-cols-2 gap-1.5">
          {CLASSES.map((cls) => {
            const checked = filters.classes.includes(cls);
            return (
              <button
                key={cls}
                type="button"
                onClick={() => onToggleClass(cls)}
                className={`rounded-lg border px-2.5 py-1.5 text-xs font-bold transition ${
                  checked
                    ? "border-[#E31E24] bg-[#FEF2F2] text-[#E31E24]"
                    : "border-[#E5E7EB] bg-[#F9FAFB] text-[#374151] hover:border-[#D1D5DB]"
                }`}
              >
                Class {cls}
              </button>
            );
          })}
        </div>
      </FilterGroup>

      {/* Subject */}
      <FilterGroup title="Subject">
        {SUBJECTS.map((subject) => (
          <label
            key={subject}
            className="flex cursor-pointer items-center gap-2.5 text-sm font-medium text-[#374151] hover:text-[#111827]"
          >
            <input
              type="checkbox"
              checked={filters.subjects.includes(subject)}
              onChange={() => onToggleSubject(subject)}
              className="h-4 w-4 rounded border-[#D1D5DB] accent-[#E31E24]"
            />
            <span>{subject}</span>
          </label>
        ))}
      </FilterGroup>

      {/* Medium */}
      <FilterGroup title="Medium" defaultOpen={true}>
        {MEDIUMS.map((medium) => (
          <label
            key={medium}
            className="flex cursor-pointer items-center gap-2.5 text-sm font-medium text-[#374151] hover:text-[#111827]"
          >
            <input
              type="checkbox"
              checked={filters.mediums.includes(medium)}
              onChange={() => onToggleMedium(medium)}
              className="h-4 w-4 rounded border-[#D1D5DB] accent-[#E31E24]"
            />
            <span>{medium}</span>
          </label>
        ))}
      </FilterGroup>
    </div>
  );
}
