import { StoreShell } from "@/components/layout/StoreShell";
import { BestsellingProducts } from "@/components/home/BestsellingProducts";
import { CategoryExplorer } from "@/components/home/CategoryExplorer";
import { FaqSection } from "@/components/home/FaqSection";
import { FloatingEdgeWidgets } from "@/components/home/FloatingEdgeWidgets";
import { FoundersNote } from "@/components/home/FoundersNote";
import { HeroSection } from "@/components/home/HeroSection";
import { StatsStrip } from "@/components/home/StatsStrip";

export default function HomePage() {
  return (
    <StoreShell hideAnnouncement>
      <HeroSection />
      <StatsStrip />
      <CategoryExplorer />
      <BestsellingProducts />
      <FoundersNote />
      <FaqSection />
      <FloatingEdgeWidgets />
    </StoreShell>
  );
}
