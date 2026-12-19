import type { Metadata } from "next";
import { StoreShell } from "@/components/layout/StoreShell";
import { StoreCatalog } from "@/components/store/StoreCatalog";
import type {
  BoardType,
  ClassLevel,
  ProductType,
  SubjectType,
} from "@/data/products";

export const metadata: Metadata = {
  title: "Flat ₹149 Store | CBSE, ICSE & WBBSE eBooks & Test Papers | Vigyan Tirtha",
  description:
    "Browse all Vigyan Tirtha CBSE, ICSE & WBBSE (West Bengal Board) Class 5–10 Mathematics, Science, and Computer/IT eBooks, Test Papers, and Combo Packs at a flat ₹149.",
};

interface StorePageProps {
  searchParams: Promise<{
    type?: string;
    board?: string;
    class?: string;
    subject?: string;
    q?: string;
  }>;
}

function parseType(value?: string): ProductType | undefined {
  if (value === "ebook" || value === "ebooks") return "ebook";
  if (value === "test-paper" || value === "test-papers") return "test-paper";
  if (value === "combo" || value === "combos") return "combo";
  return undefined;
}

function parseBoard(value?: string): BoardType | undefined {
  const upper = value?.toUpperCase();
  if (upper === "CBSE" || upper === "ICSE" || upper === "WBBSE") return upper;
  if (upper === "WB" || upper === "WEST-BENGAL") return "WBBSE";
  return undefined;
}

function parseClass(value?: string): ClassLevel | undefined {
  const num = Number(value);
  if ([5, 6, 7, 8, 9, 10].includes(num)) return num as ClassLevel;
  return undefined;
}

function parseSubject(value?: string): SubjectType | undefined {
  if (value === "Mathematics" || value === "Science" || value === "Computer / IT") {
    return value;
  }
  return undefined;
}

export default async function StorePage({ searchParams }: StorePageProps) {
  const params = await searchParams;
  const initialType = parseType(params.type);
  const initialBoard = parseBoard(params.board);
  const initialClass = parseClass(params.class);
  const initialSubject = parseSubject(params.subject);
  const initialQuery = params.q ?? "";

  const key = `${initialType ?? ""}-${initialBoard ?? ""}-${initialClass ?? ""}-${initialSubject ?? ""}-${initialQuery}`;

  return (
    <StoreShell>
      <StoreCatalog
        key={key}
        title="Vigyan Tirtha ₹149 Digital Store"
        subtitle="Explore CBSE, ICSE & WBBSE (West Bengal Board) Class 5–10 eBooks, chapter-wise test papers, and combo packs with instant PDF access."
        breadcrumbLabel="Store"
        initialType={initialType}
        initialBoard={initialBoard}
        initialClass={initialClass}
        initialSubject={initialSubject}
        initialQuery={initialQuery}
      />
    </StoreShell>
  );
}
