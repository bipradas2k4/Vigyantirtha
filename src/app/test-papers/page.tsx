import type { Metadata } from "next";
import { StoreShell } from "@/components/layout/StoreShell";
import { StoreCatalog } from "@/components/store/StoreCatalog";

export const metadata: Metadata = {
  title: "Test Papers @ Flat ₹149 | CBSE, ICSE & WBBSE Class 5–10 | Vigyan Tirtha",
  description:
    "Practice chapter-wise unit tests and full-length board mock papers for CBSE, ICSE & WBBSE (Madhyamik) Classes 5 to 10 with stepwise solutions at a flat ₹149.",
};

export default function TestPapersPage() {
  return (
    <StoreShell>
      <StoreCatalog
        title="Board & Chapter-Wise Test Papers (Flat ₹149)"
        subtitle="Latest 2026–27 pattern test series with detailed marking scheme solutions and printable A4 PDF format."
        breadcrumbLabel="Test Papers"
        initialType="test-paper"
      />
    </StoreShell>
  );
}
