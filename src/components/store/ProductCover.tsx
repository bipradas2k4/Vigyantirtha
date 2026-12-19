import { BookOpen, Cpu, FileText, FlaskConical, Calculator, Sparkles } from "lucide-react";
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

  return (
    <div
      className={`relative aspect-video w-full overflow-hidden ${
        size === "detail" ? "rounded-xl" : "rounded-t-xl"
      }`}
      style={{
        background: `linear-gradient(135deg, ${product.coverTheme.from} 0%, ${product.coverTheme.via} 55%, ${product.coverTheme.to} 100%)`,
      }}
    >
      {/* Subtle geometric pattern overlay */}
      <div
        className="pointer-events-none absolute inset-0 opacity-15"
        style={{
          backgroundImage:
            "radial-gradient(circle at 20% 20%, rgba(255,255,255,0.45) 1px, transparent 1px), radial-gradient(circle at 80% 70%, rgba(255,255,255,0.3) 1px, transparent 1px)",
          backgroundSize: "20px 20px",
        }}
      />

      {/* Top Corner Badges */}
      <div className="absolute left-2.5 right-2.5 top-2.5 flex items-center justify-between gap-1.5">
        <div className="flex items-center gap-1.5">
          <span className="inline-flex items-center gap-1 rounded bg-white px-2 py-0.5 text-[10px] font-extrabold tracking-wide text-[#111827] shadow-sm">
            {product.type === "ebook" ? (
              <BookOpen className="h-2.5 w-2.5 text-[#E31E24]" />
            ) : (
              <FileText className="h-2.5 w-2.5 text-[#E31E24]" />
            )}
            {product.typeLabel}
          </span>
          <span className="rounded bg-black/45 px-2 py-0.5 text-[10px] font-bold text-white backdrop-blur-xs">
            {product.board}
          </span>
        </div>
        <span className="inline-flex items-center gap-0.5 rounded bg-[#16A34A] px-2 py-0.5 text-[10px] font-bold text-white shadow-sm">
          <Sparkles className="h-2.5 w-2.5" />
          Latest Pattern
        </span>
      </div>

      {/* Center Book/Pack Mockup Graphic */}
      <div className="absolute inset-0 flex items-center justify-between px-4 pt-6 pb-3">
        <div className="max-w-[68%] text-white">
          <p className="text-[10px] font-bold uppercase tracking-widest text-white/80">
            Vigyan Tirtha • Class {product.classLevel}
          </p>
          <p
            className={`mt-1 font-heading font-extrabold leading-tight tracking-tight text-white drop-shadow-sm ${
              size === "detail" ? "text-lg sm:text-xl" : "text-sm sm:text-[15px]"
            }`}
          >
            {product.shortTitle}
          </p>
          <div className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-white/15 px-2.5 py-0.5 text-[10px] font-bold text-white backdrop-blur-xs">
            <span>{product.subject}</span>
            <span>•</span>
            <span>{product.edition.split(" ")[0]}</span>
          </div>
        </div>

        {/* Mini Stylized Icon Book Card */}
        <div className="flex h-16 w-14 shrink-0 flex-col items-center justify-center rounded-lg border border-white/30 bg-white/15 text-white shadow-lg backdrop-blur-sm sm:h-20 sm:w-16">
          <SubjectIcon className="h-7 w-7 text-white drop-shadow" />
          <span className="mt-1 text-[9px] font-extrabold tracking-wider uppercase text-white/95 tabular-nums">
            ₹{product.price}
          </span>
        </div>
      </div>

      {/* Bottom Corner Offer Strip */}
      <div className="absolute bottom-2 right-2.5">
        <span
          className="rounded px-2 py-0.5 text-[10px] font-extrabold text-white shadow-sm"
          style={{ backgroundColor: product.coverTheme.badgeBg }}
        >
          FLAT ₹149
        </span>
      </div>
    </div>
  );
}
