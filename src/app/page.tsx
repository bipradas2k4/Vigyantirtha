import { StoreShell } from "@/components/layout/StoreShell";
import { BestsellingProducts } from "@/components/home/BestsellingProducts";
import { BookBenefits } from "@/components/home/BookBenefits";
import { CategoryExplorer } from "@/components/home/CategoryExplorer";
import { FaqSection } from "@/components/home/FaqSection";
import { FloatingEdgeWidgets } from "@/components/home/FloatingEdgeWidgets";
import { FoundersNote } from "@/components/home/FoundersNote";
import { HeroSection } from "@/components/home/HeroSection";
import { StatsStrip } from "@/components/home/StatsStrip";
import { TestPapersSpotlight } from "@/components/home/TestPapersSpotlight";

export default function HomePage() {
  return (
    <StoreShell hideAnnouncement>
      <HeroSection />
      <StatsStrip />
      <CategoryExplorer />
      <BestsellingProducts />
      <TestPapersSpotlight />
      <BookBenefits />
      <FoundersNote />
      <FaqSection />
      <FloatingEdgeWidgets />
    </StoreShell>
  );
}
