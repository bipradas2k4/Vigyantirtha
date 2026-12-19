import type { Metadata } from "next";
import { StoreShell } from "@/components/layout/StoreShell";
import { StoreCatalog } from "@/components/store/StoreCatalog";

export const metadata: Metadata = {
  title: "eBooks @ Flat ₹149 | CBSE, ICSE & WBBSE Class 5–10 | Vigyan Tirtha",
  description:
    "Download crisp chapter-wise Mathematics, Science & Computer/IT eBooks for CBSE, ICSE, and WBBSE (West Bengal Board) Classes 5 to 10 at a flat ₹149.",
};

export default function EbooksPage() {
  return (
    <StoreShell>
      <StoreCatalog
        title="CBSE, ICSE & WBBSE eBooks (Flat ₹149)"
        subtitle="Concise chapter-wise notes, solved numericals, diagrams, and quick revision handbooks — instant PDF access."
        breadcrumbLabel="eBooks"
        initialType="ebook"
      />
    </StoreShell>
  );
}
