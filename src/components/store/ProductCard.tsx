import Link from "next/link";
import { BookOpen, FileText, Zap } from "lucide-react";
import type { Product } from "@/data/products";
import { ProductCover } from "./ProductCover";

interface ProductCardProps {
  product: Product;
  compact?: boolean;
}

export function ProductCard({ product, compact = false }: ProductCardProps) {
  return (
    <article
      className={`group flex h-full flex-col overflow-hidden rounded-xl border border-[#E5E7EB] bg-white shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-[#E31E24]/40 hover:shadow-md ${
        compact ? "w-[280px] shrink-0 sm:w-[295px] lg:w-auto" : "w-full"
      }`}
    >
      <Link href={`/product/${product.slug}`} className="block">
        <ProductCover product={product} />
      </Link>

      <div className="flex flex-1 flex-col p-3.5 sm:p-4">
        {/* Tag Row */}
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="rounded-full bg-[#F3F4F6] px-2.5 py-0.5 text-[11px] font-semibold text-[#374151]">
            {product.medium}
          </span>
          <span className="rounded-full bg-[#FEF2F2] px-2.5 py-0.5 text-[11px] font-bold text-[#E31E24]">
            Class {product.classLevel}
          </span>
          {product.bestseller && (
            <span className="rounded-full bg-[#FFF7ED] px-2 py-0.5 text-[10px] font-bold text-[#EA580C]">
              Bestseller
            </span>
          )}
        </div>

        {/* Title */}
        <Link href={`/product/${product.slug}`} className="mt-2.5 block">
          <h3 className="line-clamp-2 min-h-[2.6rem] font-heading text-[14px] font-bold leading-snug text-[#111827] transition group-hover:text-[#E31E24] sm:text-[15px]">
            {product.title}
          </h3>
        </Link>

        {/* Meta Icons Row */}
        <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] font-medium text-[#4B5563]">
          {product.ebooksCount > 0 && (
            <span className="inline-flex items-center gap-1">
              <BookOpen className="h-3.5 w-3.5 text-[#E31E24]" />
              {product.ebooksCount} eBook{product.ebooksCount > 1 ? "s" : ""}
            </span>
          )}
          {product.testPapersCount > 0 && (
            <span className="inline-flex items-center gap-1">
              <FileText className="h-3.5 w-3.5 text-[#2563EB]" />
              {product.testPapersCount} Test{product.testPapersCount > 1 ? "s" : ""}
            </span>
          )}
          <span className="inline-flex items-center gap-1">
            <Zap className="h-3.5 w-3.5 text-[#F97316]" />
            Instant PDF
          </span>
        </div>

        {/* Divider & Pricing */}
        <div className="mt-auto pt-3">
          <div className="border-t border-dashed border-[#E5E7EB] pt-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-baseline gap-1.5">
                <span className="font-heading text-xl font-extrabold text-[#111827] tabular-nums">
                  ₹{product.price}
                </span>
                <span className="text-xs font-medium text-[#9CA3AF] line-through tabular-nums">
                  ₹{product.mrp}
                </span>
                <span className="text-xs font-extrabold text-[#16A34A]">
                  ({product.discountPercent}% OFF)
                </span>
              </div>
              <span className="rounded bg-[#FFF7ED] px-1.5 py-0.5 text-[10px] font-bold text-[#EA580C]">
                Flat ₹149
              </span>
            </div>

            <Link
              href={`/product/${product.slug}`}
              className="mt-3 flex h-9 w-full items-center justify-center rounded-lg bg-[#E31E24] text-xs font-bold text-white transition hover:bg-[#C4161C]"
            >
              View Details
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}
