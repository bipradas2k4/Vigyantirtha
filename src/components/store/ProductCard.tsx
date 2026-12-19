import Link from "next/link";
import { BookOpen, FileText, Download } from "lucide-react";
import type { Product } from "@/data/products";
import { ProductCover } from "./ProductCover";

interface ProductCardProps {
  product: Product;
  compact?: boolean;
}

export function ProductCard({ product, compact = false }: ProductCardProps) {
  return (
    <article
      className={`group flex h-full flex-col overflow-hidden rounded-lg border border-[#E5E7EB] bg-white shadow-xs transition-shadow duration-150 hover:border-[#D1D5DB] hover:shadow-sm ${
        compact ? "w-[276px] shrink-0 sm:w-[290px] lg:w-auto" : "w-full"
      }`}
    >
      <Link href={`/product/${product.slug}`} className="block">
        <ProductCover product={product} />
      </Link>

      <div className="flex flex-1 flex-col p-3.5">
        {/* Tag Row */}
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="rounded bg-[#F3F4F6] px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-[#374151]">
            {product.medium}
          </span>
          <span className="rounded bg-[#FEF2F2] px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-[#E31E24]">
            Class {product.classLevel}
          </span>
          {product.bestseller && (
            <span className="rounded bg-[#FFF7ED] px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-[#C2410C]">
              Bestseller
            </span>
          )}
        </div>

        {/* Title */}
        <Link href={`/product/${product.slug}`} className="mt-2 block">
          <h3 className="line-clamp-2 min-h-[2.5rem] font-heading text-[14px] font-bold leading-snug text-[#111827] transition-colors duration-150 group-hover:text-[#E31E24]">
            {product.title}
          </h3>
        </Link>

        {/* Meta Row */}
        <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] font-medium text-[#4B5563]">
          {product.ebooksCount > 0 && (
            <span className="inline-flex items-center gap-1">
              <BookOpen className="h-3.5 w-3.5 text-[#4B5563]" strokeWidth={1.75} />
              {product.ebooksCount} eBook{product.ebooksCount > 1 ? "s" : ""}
            </span>
          )}
          {product.testPapersCount > 0 && (
            <span className="inline-flex items-center gap-1">
              <FileText className="h-3.5 w-3.5 text-[#4B5563]" strokeWidth={1.75} />
              {product.testPapersCount} Test{product.testPapersCount > 1 ? "s" : ""}
            </span>
          )}
          <span className="inline-flex items-center gap-1">
            <Download className="h-3.5 w-3.5 text-[#16A34A]" strokeWidth={1.75} />
            Instant PDF
          </span>
        </div>

        {/* Divider & Pricing */}
        <div className="mt-auto pt-3">
          <div className="border-t border-[#E5E7EB] pt-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-baseline gap-1.5">
                <span className="font-heading text-lg font-extrabold text-[#111827] tabular-nums">
                  ₹{product.price}
                </span>
                <span className="text-xs font-medium text-[#9CA3AF] line-through tabular-nums">
                  ₹{product.mrp}
                </span>
                <span className="text-xs font-bold text-[#16A34A]">
                  ({product.discountPercent}% OFF)
                </span>
              </div>
              <span className="rounded bg-[#FFF7ED] px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-[#C2410C]">
                Flat ₹149
              </span>
            </div>

            <Link
              href={`/product/${product.slug}`}
              className="mt-2.5 flex h-9 w-full items-center justify-center rounded-md bg-[#E31E24] text-xs font-bold text-white transition-colors duration-150 hover:bg-[#C4161C]"
            >
              View Details
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}
