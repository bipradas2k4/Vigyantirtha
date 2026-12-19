import Link from "next/link";
import { ArrowRight, Flame } from "lucide-react";
import { PRODUCTS } from "@/data/products";
import { ProductCard } from "@/components/store/ProductCard";

export function BestsellingProducts() {
  const bestsellers = PRODUCTS.filter((p) => p.bestseller).slice(0, 4);

  return (
    <section className="border-t border-[#E5E7EB] bg-[#F7F8FA] py-12 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="flex items-end justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1 rounded-full bg-[#FFF7ED] px-2.5 py-0.5 text-[11px] font-extrabold text-[#EA580C]">
              <Flame className="h-3.5 w-3.5" />
              Most Loved by Students
            </div>
            <h2 className="mt-2 font-heading text-2xl font-extrabold tracking-tight text-[#111827] sm:text-3xl">
              Bestselling ₹149 eBooks &amp; Test Papers
            </h2>
          </div>

          <Link
            href="/store"
            className="hidden shrink-0 items-center gap-1 rounded-lg border border-[#E31E24] bg-white px-4 py-2 text-xs font-bold text-[#E31E24] transition hover:bg-[#E31E24] hover:text-white sm:inline-flex"
          >
            View All
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {/* Scrollable on mobile/tablet, 4-col grid on desktop */}
        <div className="no-scrollbar mt-6 flex gap-4 overflow-x-auto pb-2 lg:grid lg:grid-cols-4 lg:overflow-visible lg:pb-0">
          {bestsellers.map((product) => (
            <ProductCard key={product.id} product={product} compact />
          ))}
        </div>

        <div className="mt-5 sm:hidden">
          <Link
            href="/store"
            className="flex h-10 w-full items-center justify-center gap-1.5 rounded-lg border border-[#E31E24] bg-white text-xs font-bold text-[#E31E24]"
          >
            View All 16 Packs
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </section>
  );
}
