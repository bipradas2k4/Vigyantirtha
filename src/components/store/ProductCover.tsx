import { BookOpen, Calculator, Cpu, FileText, FlaskConical } from "lucide-react";
import type { Product } from "@/data/products";

interface ProductCoverProps {
  product: Product;
  size?: "card" | "detail";
}

export function ProductCover({ product, size = "card" }: ProductCoverProps) {
  const SubjectIcon =
    product.subject === "Mathematics"
      ? Calculator
      : product.subject === "Science"
        ? FlaskConical
        : Cpu;

  const isEbook = product.type === "ebook";
  const topStripeColor = product.coverTheme.from;

  return (
    <div
      className={`relative aspect-video w-full overflow-hidden border-b border-[#E5E7EB] bg-[#FAFAFA] ${
        size === "detail" ? "rounded-lg border" : "rounded-t-lg"
      }`}
      style={{
        backgroundImage:
          "linear-gradient(to right, rgba(209,213,219,0.35) 1px, transparent 1px), linear-gradient(to bottom, rgba(209,213,219,0.35) 1px, transparent 1px)",
        backgroundSize: "18px 18px",
      }}
    >
      {/* Solid Editorial Spine / Top Band */}
      <div
        className="flex h-7 items-center justify-between px-3 text-white"
        style={{ backgroundColor: topStripeColor }}
      >
        <div className="flex items-center gap-1.5">
          <span className="inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wide text-white">
            {isEbook ? (
              <BookOpen className="h-3 w-3" strokeWidth={1.75} />
            ) : (
              <FileText className="h-3 w-3" strokeWidth={1.75} />
            )}
            {product.typeLabel}
          </span>
          <span className="text-white/40">|</span>
          <span className="text-[10px] font-semibold uppercase tracking-wide text-white/95">
            {product.board} • CLASS {product.classLevel}
          </span>
        </div>
        <span className="text-[10px] font-semibold uppercase tracking-wide text-white/90">
          {product.medium}
        </span>
      </div>

      {/* Main Editorial Cover Body */}
      <div className="relative flex h-[calc(100%-1.75rem)] items-center justify-between gap-3 px-4 py-3">
        {/* Left: Sharp Editorial Title Block */}
        <div className="min-w-0 flex-1 border-l-[3px] border-[#E31E24] pl-3">
          <p className="text-[10px] font-semibold uppercase tracking-wide text-[#4B5563]">
            Vigyan Tirtha • {product.subject}
          </p>
          <p
            className={`mt-1 font-heading font-extrabold leading-tight tracking-tight text-[#111827] ${
              size === "detail" ? "text-base sm:text-lg" : "text-[14px] sm:text-[15px]"
            }`}
          >
            {product.shortTitle}
          </p>
          <p className="mt-1.5 text-[10px] font-semibold uppercase tracking-wide text-[#16A34A]">
            Latest 2026–27 Pattern
          </p>
        </div>

        {/* Right: Structured Mini Booklet Emblem */}
        <div className="flex h-16 w-14 shrink-0 flex-col items-center justify-center rounded-md border border-[#D1D5DB] bg-white text-[#111827] shadow-xs">
          <SubjectIcon
            className="h-5 w-5"
            style={{ color: topStripeColor }}
            strokeWidth={1.75}
          />
          <span className="mt-1 text-[9px] font-bold uppercase tracking-wide text-[#4B5563]">
            PDF
          </span>
        </div>

        {/* Crisp Corner Price Ribbon */}
        <div className="absolute bottom-2 right-2.5 rounded bg-[#E31E24] px-2 py-0.5 text-[10px] font-bold tracking-wide text-white tabular-nums">
          FLAT ₹{product.price}
        </div>
      </div>
    </div>
  );
}
