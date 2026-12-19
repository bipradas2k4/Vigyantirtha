import Image from "next/image";
import { BookOpen, FileText } from "lucide-react";
import type { Product } from "@/data/products";

interface ProductCoverProps {
  product: Product;
  size?: "card" | "detail";
}

function getCoverImage(product: Product): string {
  if (product.type === "test-paper") {
    return "/images/products/test-paper-cover.jpg";
  }
  if (product.subject === "Mathematics") {
    return "/images/products/maths-cover.jpg";
  }
  if (product.subject === "Computer / IT") {
    return "/images/products/computer-cover.jpg";
  }
  return "/images/products/science-cover.jpg";
}

export function ProductCover({ product, size = "card" }: ProductCoverProps) {
  const isEbook = product.type === "ebook";
  const topStripeColor = product.coverTheme.from;
  const coverSrc = getCoverImage(product);

  return (
    <div
      className={`relative aspect-video w-full overflow-hidden border-b border-[#E5E7EB] bg-[#FAFAFA] ${
        size === "detail" ? "rounded-lg border" : "rounded-t-lg"
      }`}
    >
      {/* Real 16:9 Studio Editorial Backdrop */}
      <Image
        src={coverSrc}
        alt={`${product.board} Class ${product.classLevel} ${product.subject}`}
        fill
        quality={95}
        sizes={
          size === "detail"
            ? "(max-width: 1024px) 100vw, 420px"
            : "(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 320px"
        }
        className="object-cover object-center"
      />

      {/* Subtle left-side readability veil over the open desk space only */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "linear-gradient(90deg, rgba(255,255,255,0.92) 0%, rgba(255,255,255,0.82) 52%, rgba(255,255,255,0.08) 100%)",
        }}
      />

      {/* Solid Editorial Top Spine Band */}
      <div
        className="relative z-10 flex h-7 items-center justify-between px-3 text-white"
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

      {/* Left-Aligned Crisp Editorial Typography */}
      <div className="relative z-10 flex h-[calc(100%-1.75rem)] items-center px-4 py-3">
        <div className="max-w-[65%] border-l-[3px] border-[#E31E24] pl-3">
          <p className="text-[10px] font-semibold uppercase tracking-wide text-[#4B5563]">
            Vigyan Tirtha • {product.subject}
          </p>
          <p
            className={`mt-1 font-heading font-extrabold leading-tight tracking-tight text-[#111827] ${
              size === "detail"
                ? "text-base sm:text-lg"
                : "text-[14px] sm:text-[15px]"
            }`}
          >
            {product.shortTitle}
          </p>
          <p className="mt-1.5 text-[10px] font-semibold uppercase tracking-wide text-[#16A34A]">
            Latest 2026–27 Pattern
          </p>
        </div>

        {/* Crisp Corner Price Ribbon */}
        <div className="absolute bottom-2.5 right-2.5 rounded bg-[#E31E24] px-2 py-0.5 text-[10px] font-bold tracking-wide text-white tabular-nums shadow-xs">
          FLAT ₹{product.price}
        </div>
      </div>
    </div>
  );
}
