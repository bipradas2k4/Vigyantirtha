export type ProductType = "ebook" | "test-paper" | "combo";
export type BoardType = "CBSE" | "ICSE" | "WBBSE";
export type ClassLevel = 5 | 6 | 7 | 8 | 9 | 10;
export type SubjectType = "Mathematics" | "Science" | "Computer / IT";
export type MediumType = "English" | "Bilingual";

export interface ChapterItem {
  number: string;
  title: string;
  topics: string;
  testsCount: number;
}

export interface ProductFaq {
  question: string;
  answer: string;
}

export interface Product {
  id: string;
  slug: string;
  title: string;
  shortTitle: string;
  type: ProductType;
  typeLabel: "EBOOK" | "TEST PAPER" | "COMBO PACK";
  board: BoardType;
  classLevel: ClassLevel;
  subject: SubjectType;
  medium: MediumType;
  price: 149;
  mrp: number;
  discountPercent: number;
  bestseller?: boolean;
  isNew?: boolean;
  edition: string;
  rating: number;
  studentsCount: string;
  pagesCount: string;
  testPapersCount: number;
  ebooksCount: number;
  delivery: "Instant PDF";
  description: string;
  coverTheme: {
    from: string;
    via: string;
    to: string;
    accent: string;
    badgeBg: string;
  };
  includedItems: string[];
  highlights: string[];
  chapters: ChapterItem[];
  faqs: ProductFaq[];
  samplePreviewTopics: string[];
}

export const ENQUIRY_PHONE = "+917001008912";
export const ENQUIRY_PHONE_DISPLAY = "7001008912";
export const ENQUIRY_EMAIL = "bimandas2k7@gmail.com";
export const ACADEMY_ADDRESS =
  "Santipur, Nadia District, West Bengal – 741404, India";

export const CLASSES: ClassLevel[] = [10, 9, 8, 7, 6, 5];
export const BOARDS: BoardType[] = ["CBSE", "ICSE", "WBBSE"];
export const SUBJECTS: SubjectType[] = [
  "Mathematics",
  "Science",
  "Computer / IT",
];
export const MEDIUMS: MediumType[] = ["English", "Bilingual"];
export const PRODUCT_TYPES: { value: ProductType; label: string }[] = [
  { value: "ebook", label: "eBooks" },
  { value: "test-paper", label: "Test Papers" },
  { value: "combo", label: "Combo Packs" },
];

export const PRODUCTS: Product[] = [
  {
    id: "vt-01",
    slug: "cbse-class-10-science-board-test-papers-2026-27",
    title: "CBSE Class 10 Science Chapter-Wise Test Papers & Solutions (2026–27)",
    shortTitle: "Class 10 Science Test Series",
    type: "test-paper",
    typeLabel: "TEST PAPER",
    board: "CBSE",
    classLevel: 10,
    subject: "Science",
    medium: "English",
    price: 149,
    mrp: 499,
    discountPercent: 70,
    bestseller: true,
    isNew: true,
    edition: "2026–27 Board Edition",
    rating: 4.9,
    studentsCount: "1,420+",
    pagesCount: "210 Pages",
    testPapersCount: 20,
    ebooksCount: 0,
    delivery: "Instant PDF",
    description:
      "Master Physics, Chemistry & Biology with 15 chapter-wise tests and 5 full-length CBSE Board pattern sample papers featuring step-by-step marking scheme solutions.",
    coverTheme: {
      from: "#991B1B",
      via: "#DC2626",
      to: "#111827",
      accent: "#FEF2F2",
      badgeBg: "#F97316",
    },
    includedItems: [
      "15 Chapter-Wise Practice Test Papers",
      "5 Full-Length CBSE Board Sample Papers (80 Marks each)",
      "Detailed Step-by-Step Marking Scheme Solutions",
      "Important Assertion-Reason & Case-Based Questions",
      "Printable High-Resolution A4 PDF Format",
    ],
    highlights: [
      "Strictly aligned with the latest CBSE 2026–27 syllabus & blueprint",
      "Covers Physics numericals, Chemistry equations & Biology diagrams",
      "Includes competency-based questions worth 50% board weightage",
      "Download once and practice anytime on mobile, tablet, or print",
      "Prepared by Bipra Das & Vigyan Tirtha Science Academy faculty",
    ],
    chapters: [
      {
        number: "01",
        title: "Chemical Reactions & Equations",
        topics: "Balancing, Types of Reactions, Corrosion & Rancidity",
        testsCount: 2,
      },
      {
        number: "02",
        title: "Acids, Bases and Salts",
        topics: "pH Scale, Indicators, Important Industrial Salts",
        testsCount: 1,
      },
      {
        number: "03",
        title: "Life Processes & Control",
        topics: "Nutrition, Respiration, Circulation, Nervous System",
        testsCount: 2,
      },
      {
        number: "04",
        title: "Light – Reflection & Refraction",
        topics: "Mirror & Lens Formulas, Ray Diagrams, Sign Convention",
        testsCount: 2,
      },
      {
        number: "05",
        title: "Electricity & Magnetic Effects",
        topics: "Ohm's Law, Series/Parallel Circuits, Fleming's Rules",
        testsCount: 2,
      },
      {
        number: "06",
        title: "Full-Length Board Mock Papers",
        topics: "Complete 80-mark papers with CBSE marking rubric",
        testsCount: 5,
      },
    ],
    faqs: [
      {
        question: "Are solutions included for every question?",
        answer:
          "Yes, every chapter test and full-length mock paper includes complete step-by-step answers following CBSE marking guidelines.",
      },
      {
        question: "Can I print these test papers?",
        answer:
          "Absolutely. The PDFs are formatted cleanly for A4 printing so students can practice in real exam conditions.",
      },
    ],
    samplePreviewTopics: [
      "Solved Ray Diagram Numerical (5 Marks)",
      "Assertion-Reason Set: Chemical Equations",
      "Board Paper Blueprint & Weightage Chart",
    ],
  },
  {
    id: "vt-02",
    slug: "icse-class-10-mathematics-chapter-wise-test-papers",
    title: "ICSE Class 10 Mathematics Chapter-Wise Test Papers & Solutions",
    shortTitle: "ICSE 10 Maths Test Papers",
    type: "test-paper",
    typeLabel: "TEST PAPER",
    board: "ICSE",
    classLevel: 10,
    subject: "Mathematics",
    medium: "English",
    price: 149,
    mrp: 499,
    discountPercent: 70,
    bestseller: true,
    edition: "2026–27 Board Edition",
    rating: 4.9,
    studentsCount: "1,180+",
    pagesCount: "195 Pages",
    testPapersCount: 18,
    ebooksCount: 0,
    delivery: "Instant PDF",
    description:
      "Score 95+ in ICSE Class 10 Mathematics with structured chapter-wise tests covering Commercial Maths, Algebra, Geometry, Trigonometry, Mensuration & Statistics.",
    coverTheme: {
      from: "#0F172A",
      via: "#1E3A8A",
      to: "#111827",
      accent: "#EFF6FF",
      badgeBg: "#E31E24",
    },
    includedItems: [
      "14 Chapter-Wise ICSE Pattern Tests",
      "4 Full-Length Board Specimen Mock Papers",
      "Complete Formula Sheet & Quick Revision Mind-Map",
      "Step-by-step solved answers with theorem references",
    ],
    highlights: [
      "100% aligned with CISCE Class 10 latest exam pattern",
      "Includes GST, Banking, Shares & Dividends solved sets",
      "Special focus on Geometry proofs & Trigonometry identities",
      "Instant PDF access right after purchase confirmation",
    ],
    chapters: [
      {
        number: "01",
        title: "Commercial Mathematics",
        topics: "GST, Recurring Deposit Accounts, Shares & Dividends",
        testsCount: 3,
      },
      {
        number: "02",
        title: "Algebra & Quadratic Equations",
        topics: "Linear Inequations, Factorization, Matrices, AP/GP",
        testsCount: 4,
      },
      {
        number: "03",
        title: "Geometry & Circles",
        topics: "Similarity, Loci, Tangents & Chord Properties",
        testsCount: 4,
      },
      {
        number: "04",
        title: "Trigonometry & Mensuration",
        topics: "Identities, Heights & Distances, Cylinder/Cone/Sphere",
        testsCount: 3,
      },
      {
        number: "05",
        title: "Full Specimen Mock Papers",
        topics: "Complete 80-mark Section A & Section B papers",
        testsCount: 4,
      },
    ],
    faqs: [
      {
        question: "Does it cover Section A MCQs as well?",
        answer:
          "Yes, every mock paper strictly follows the latest ICSE Section A (compulsory MCQs & short questions) and Section B structure.",
      },
    ],
    samplePreviewTopics: [
      "GST & Banking Problem Set (Solved)",
      "Trigonometric Identities Quick Sheet",
      "Specimen Mock Paper 1 – Section A Preview",
    ],
  },
  {
    id: "vt-03",
    slug: "cbse-class-10-mathematics-master-ebook-notes",
    title: "CBSE Class 10 Mathematics Standard & Basic Master eBook + Solved Notes",
    shortTitle: "Class 10 Maths Master eBook",
    type: "ebook",
    typeLabel: "EBOOK",
    board: "CBSE",
    classLevel: 10,
    subject: "Mathematics",
    medium: "Bilingual",
    price: 149,
    mrp: 499,
    discountPercent: 70,
    bestseller: true,
    edition: "2026–27 Revised",
    rating: 4.8,
    studentsCount: "1,650+",
    pagesCount: "240 Pages",
    testPapersCount: 5,
    ebooksCount: 1,
    delivery: "Instant PDF",
    description:
      "Crystal-clear chapter summaries, NCERT exemplar questions, bilingual concept hints (English + easy Bengali tips), and solved previous-year board problems.",
    coverTheme: {
      from: "#065F46",
      via: "#059669",
      to: "#111827",
      accent: "#ECFDF5",
      badgeBg: "#F97316",
    },
    includedItems: [
      "1 Complete Chapter-Wise Concept eBook (240 Pages)",
      "5 Bonus Self-Assessment Practice Sets",
      "All-in-One Formula & Theorem Handbook",
      "Bilingual concept tips for difficult topics",
    ],
    highlights: [
      "Covers both Mathematics Standard (041) & Basic (241)",
      "Clear visual steps for every theorem and proof",
      "Ideal for self-study and last-minute board revision",
      "Mobile-friendly layout with crisp typography",
    ],
    chapters: [
      {
        number: "01",
        title: "Real Numbers & Polynomials",
        topics: "Prime Factorization, Irrationality Proofs, Zeroes",
        testsCount: 1,
      },
      {
        number: "02",
        title: "Linear & Quadratic Equations",
        topics: "Word Problems, Elimination, Nature of Roots",
        testsCount: 1,
      },
      {
        number: "03",
        title: "Triangles & Coordinate Geometry",
        topics: "BPT Theorem, Similarity, Distance & Section Formula",
        testsCount: 1,
      },
      {
        number: "04",
        title: "Trigonometry & Applications",
        topics: "Ratios, Identities, Heights and Distances",
        testsCount: 1,
      },
      {
        number: "05",
        title: "Statistics & Probability",
        topics: "Mean, Median, Mode, Card/Dice/Coin Problems",
        testsCount: 1,
      },
    ],
    faqs: [
      {
        question: "What does Bilingual mean?",
        answer:
          "All questions, formulas, and exams remain in standard English while tricky concept explanations include simple Bengali hints for better clarity.",
      },
    ],
    samplePreviewTopics: [
      "BPT Theorem Visual Proof",
      "Quadratic Word Problems Shortcut",
      "Trigonometry Formula Table",
    ],
  },
  {
    id: "vt-04",
    slug: "cbse-class-10-science-maths-combo-pack",
    title: "CBSE Class 10 Science + Maths Complete Revision eBook & Test Combo",
    shortTitle: "Class 10 Board Combo Pack",
    type: "combo",
    typeLabel: "COMBO PACK",
    board: "CBSE",
    classLevel: 10,
    subject: "Science",
    medium: "English",
    price: 149,
    mrp: 599,
    discountPercent: 75,
    bestseller: true,
    isNew: true,
    edition: "2026–27 Power Pack",
    rating: 5.0,
    studentsCount: "2,100+",
    pagesCount: "310 Pages",
    testPapersCount: 15,
    ebooksCount: 2,
    delivery: "Instant PDF",
    description:
      "The highest-value board prep combo at Vigyan Tirtha — Science & Maths revision eBooks combined with 15 crisp chapter-wise test papers, all at a flat ₹149.",
    coverTheme: {
      from: "#7C2D12",
      via: "#E31E24",
      to: "#111827",
      accent: "#FFF7ED",
      badgeBg: "#16A34A",
    },
    includedItems: [
      "2 Concise Revision eBooks (Science + Mathematics)",
      "15 Chapter-Wise Mixed Practice Test Papers",
      "Top 100 Most Expected Board Questions Sheet",
      "Answer Keys with Stepwise Marking Tips",
    ],
    highlights: [
      "Best value starter kit for CBSE Class 10 board aspirants",
      "Saves hours of note-making with ready-to-revise tables",
      "Designed for 30-day rapid revision before pre-boards & finals",
      "Instant digital download — no waiting, no shipping fees",
    ],
    chapters: [
      {
        number: "01",
        title: "Physics Power Notes & Tests",
        topics: "Light, Human Eye, Electricity, Magnetism",
        testsCount: 4,
      },
      {
        number: "02",
        title: "Chemistry Equations & Reactions",
        topics: "Acids/Bases, Metals, Carbon & Its Compounds",
        testsCount: 4,
      },
      {
        number: "03",
        title: "Biology Diagram Booster",
        topics: "Life Processes, Reproduction, Heredity",
        testsCount: 3,
      },
      {
        number: "04",
        title: "Maths Formula & Mock Sprint",
        topics: "Algebra, Geometry, Trigonometry, Mensuration",
        testsCount: 4,
      },
    ],
    faqs: [
      {
        question: "Is the entire combo really only ₹149?",
        answer:
          "Yes! Under Vigyan Tirtha's Flat ₹149 Store initiative, every eBook, test paper pack, and starter combo is priced at ₹149 with no hidden charges.",
      },
    ],
    samplePreviewTopics: [
      "Top 20 Carbon Compounds Reactions",
      "Electricity Numericals Cheat Sheet",
      "Rapid Maths Mock Set 1",
    ],
  },
  {
    id: "vt-05",
    slug: "icse-class-9-physics-chemistry-biology-ebook",
    title: "ICSE Class 9 Science (Physics, Chemistry & Biology) Complete eBook",
    shortTitle: "ICSE 9 Science eBook",
    type: "ebook",
    typeLabel: "EBOOK",
    board: "ICSE",
    classLevel: 9,
    subject: "Science",
    medium: "English",
    price: 149,
    mrp: 499,
    discountPercent: 70,
    edition: "2026–27 Edition",
    rating: 4.8,
    studentsCount: "890+",
    pagesCount: "225 Pages",
    testPapersCount: 6,
    ebooksCount: 1,
    delivery: "Instant PDF",
    description:
      "Build a rock-solid Class 10 ICSE foundation with clear Physics derivations, Chemistry balancing drills, and neatly labelled Biology notes.",
    coverTheme: {
      from: "#1E293B",
      via: "#1E293B",
      to: "#0F172A",
      accent: "#F1F5F9",
      badgeBg: "#E31E24",
    },
    includedItems: [
      "1 Complete ICSE Class 9 Science eBook",
      "6 Unit Test Practice Papers with Solutions",
      "Important Scientific Terms & Definitions Glossary",
    ],
    highlights: [
      "Covers Measurements, Motion, Laws of Motion & Sound",
      "Includes Atomic Structure, Periodic Table & Gas Laws",
      "Biology cell diagrams and tissue comparison tables",
    ],
    chapters: [
      {
        number: "01",
        title: "Physics Core Concepts",
        topics: "Motion in 1D, Newton's Laws, Pressure & Light",
        testsCount: 2,
      },
      {
        number: "02",
        title: "Chemistry Foundations",
        topics: "Language of Chemistry, Atomic Structure, Water",
        testsCount: 2,
      },
      {
        number: "03",
        title: "Biology Essentials",
        topics: "Cell, Plant & Animal Tissues, Human Health",
        testsCount: 2,
      },
    ],
    faqs: [
      {
        question: "Does this include numericals from Motion and Laws of Motion?",
        answer:
          "Yes, each Physics chapter includes graded solved numericals from basic to exam level.",
      },
    ],
    samplePreviewTopics: [
      "Equations of Motion Solved Set",
      "Valency & Formula Writing Guide",
      "Plant vs Animal Tissue Chart",
    ],
  },
  {
    id: "vt-06",
    slug: "cbse-class-9-mathematics-chapter-wise-notes-tests",
    title: "CBSE Class 9 Mathematics Concept eBook & Chapter-Wise Test Series",
    shortTitle: "CBSE 9 Maths Notes & Tests",
    type: "combo",
    typeLabel: "COMBO PACK",
    board: "CBSE",
    classLevel: 9,
    subject: "Mathematics",
    medium: "Bilingual",
    price: 149,
    mrp: 499,
    discountPercent: 70,
    bestseller: true,
    edition: "2026–27 Edition",
    rating: 4.9,
    studentsCount: "980+",
    pagesCount: "185 Pages",
    testPapersCount: 12,
    ebooksCount: 1,
    delivery: "Instant PDF",
    description:
      "Master Class 9 Geometry, Number Systems, Polynomials, and Mensuration with easy-to-follow bilingual hints and 12 exam-ready chapter tests.",
    coverTheme: {
      from: "#0C4A6E",
      via: "#0284C7",
      to: "#111827",
      accent: "#F0F9FF",
      badgeBg: "#E31E24",
    },
    includedItems: [
      "1 Complete Chapter-Wise Concept Notes eBook",
      "12 Chapter-Wise Test Papers with Solutions",
      "Geometry Proof Writing Templates",
    ],
    highlights: [
      "Zero confusion in Lines, Angles, Triangles & Circles proofs",
      "Bilingual concept tips help students grasp fast",
      "Includes Surface Areas & Volumes formula workbook",
    ],
    chapters: [
      {
        number: "01",
        title: "Number Systems & Polynomials",
        topics: "Rationalization, Factor Theorem, Identities",
        testsCount: 3,
      },
      {
        number: "02",
        title: "Lines, Angles & Triangles",
        topics: "Congruence Rules (SAS, ASA, SSS, RHS)",
        testsCount: 3,
      },
      {
        number: "03",
        title: "Quadrilaterals & Circles",
        topics: "Mid-Point Theorem, Cyclic Quadrilaterals",
        testsCount: 3,
      },
      {
        number: "04",
        title: "Heron's Formula & Mensuration",
        topics: "Triangles, Cones, Spheres & Hemispheres",
        testsCount: 3,
      },
    ],
    faqs: [
      {
        question: "Is it useful for school half-yearly & annual exams?",
        answer:
          "Yes, the tests are structured to help students excel in periodic tests, half-yearly, and annual exams.",
      },
    ],
    samplePreviewTopics: [
      "Rationalization Practice Drills",
      "Triangle Congruence Checklist",
      "Mensuration Formula Card",
    ],
  },
  {
    id: "vt-07",
    slug: "cbse-class-10-computer-it-402-ebook-test-papers",
    title: "CBSE Class 10 IT (Code 402) & Computer Applications eBook + Tests",
    shortTitle: "Class 10 Computer / IT 402",
    type: "ebook",
    typeLabel: "EBOOK",
    board: "CBSE",
    classLevel: 10,
    subject: "Computer / IT",
    medium: "English",
    price: 149,
    mrp: 499,
    discountPercent: 70,
    isNew: true,
    edition: "2026–27 Latest",
    rating: 4.9,
    studentsCount: "760+",
    pagesCount: "160 Pages",
    testPapersCount: 8,
    ebooksCount: 1,
    delivery: "Instant PDF",
    description:
      "Boost your overall board percentage with scoring IT (402) notes covering Digital Documentation, Spreadsheets, DBMS, SQL queries, and Web Security.",
    coverTheme: {
      from: "#111827",
      via: "#374151",
      to: "#E31E24",
      accent: "#FEF2F2",
      badgeBg: "#F97316",
    },
    includedItems: [
      "1 Complete Theory & Practical eBook (IT 402)",
      "8 Board Pattern Sample Test Papers",
      "SQL Queries & Calc Formula Cheat Sheet",
    ],
    highlights: [
      "Covers both Employability Skills & Subject Specific Skills",
      "Step-by-step screenshots and SQL output examples",
      "High-scoring MCQs and short-answer question bank",
    ],
    chapters: [
      {
        number: "01",
        title: "Digital Documentation (Advanced)",
        topics: "Styles, Templates, Mail Merge, Images",
        testsCount: 2,
      },
      {
        number: "02",
        title: "Electronic Spreadsheet",
        topics: "Consolidation, Goal Seek, Macros & Linking",
        testsCount: 2,
      },
      {
        number: "03",
        title: "Database Management System",
        topics: "RDBMS, Keys, Tables, Forms, Reports & SQL",
        testsCount: 2,
      },
      {
        number: "04",
        title: "Web Applications & Security",
        topics: "Networking, Cyber Safety, Workplace Safety",
        testsCount: 2,
      },
    ],
    faqs: [
      {
        question: "Does this cover LibreOffice commands?",
        answer:
          "Yes, all steps and commands align with the latest CBSE LibreOffice Writer, Calc, and Base curriculum.",
      },
    ],
    samplePreviewTopics: [
      "Top 25 SQL Output Questions",
      "LibreOffice Calc Goal Seek Guide",
      "IT 402 Sample Paper 1",
    ],
  },
  {
    id: "vt-08",
    slug: "icse-class-10-computer-applications-java-test-papers",
    title: "ICSE Class 10 Computer Applications (Java) Test Papers & Programs",
    shortTitle: "ICSE 10 Java Test Papers",
    type: "test-paper",
    typeLabel: "TEST PAPER",
    board: "ICSE",
    classLevel: 10,
    subject: "Computer / IT",
    medium: "English",
    price: 149,
    mrp: 499,
    discountPercent: 70,
    edition: "2026–27 Board Edition",
    rating: 4.8,
    studentsCount: "640+",
    pagesCount: "175 Pages",
    testPapersCount: 12,
    ebooksCount: 0,
    delivery: "Instant PDF",
    description:
      "Master BlueJ Java programming, output prediction, string handling, arrays, and constructor logic with 12 solved board-level test papers.",
    coverTheme: {
      from: "#1E293B",
      via: "#0F766E",
      to: "#111827",
      accent: "#F0FDFA",
      badgeBg: "#E31E24",
    },
    includedItems: [
      "12 Full-Length & Topic-Wise Java Test Papers",
      "50 Solved BlueJ Programs with Variable Description Tables",
      "Output-Based MCQ Drill Bank",
    ],
    highlights: [
      "Variable Description Table (VDT) included with every program",
      "Covers Strings, 1D/2D Arrays, Sorting, Searching & Overloading",
      "Ideal for scoring 95+ in ICSE Group III Computer Applications",
    ],
    chapters: [
      {
        number: "01",
        title: "OOP Concepts & Tokens",
        topics: "Encapsulation, Polymorphism, Operators, Expressions",
        testsCount: 3,
      },
      {
        number: "02",
        title: "Conditionals & Looping",
        topics: "Number Programs, Series, Menu-Driven Switch Cases",
        testsCount: 3,
      },
      {
        number: "03",
        title: "Arrays & String Handling",
        topics: "Bubble Sort, Binary Search, String Methods",
        testsCount: 3,
      },
      {
        number: "04",
        title: "Full Board Mock Papers",
        topics: "100-mark Section A + Section B BlueJ papers",
        testsCount: 3,
      },
    ],
    faqs: [
      {
        question: "Do programs include comments and variable description tables?",
        answer:
          "Yes, every solved program follows the exact CISCE board presentation format with comments and VDT.",
      },
    ],
    samplePreviewTopics: [
      "Binary Search Program + VDT",
      "String Manipulation Solved Set",
      "Tricky Post-Increment Output Quiz",
    ],
  },
  {
    id: "vt-09",
    slug: "cbse-class-9-science-chapter-wise-test-papers",
    title: "CBSE Class 9 Science Chapter-Wise Test Papers & Solutions Pack",
    shortTitle: "CBSE 9 Science Tests",
    type: "test-paper",
    typeLabel: "TEST PAPER",
    board: "CBSE",
    classLevel: 9,
    subject: "Science",
    medium: "English",
    price: 149,
    mrp: 499,
    discountPercent: 70,
    edition: "2026–27 Edition",
    rating: 4.8,
    studentsCount: "810+",
    pagesCount: "168 Pages",
    testPapersCount: 15,
    ebooksCount: 0,
    delivery: "Instant PDF",
    description:
      "Targeted chapter-wise tests for CBSE Class 9 Physics, Chemistry & Biology with competency-based questions and crisp stepwise solutions.",
    coverTheme: {
      from: "#7F1D1D",
      via: "#B91C1C",
      to: "#1F2937",
      accent: "#FEF2F2",
      badgeBg: "#F97316",
    },
    includedItems: [
      "12 Chapter-Wise Unit Tests",
      "3 Full-Syllabus Annual Exam Sample Papers",
      "Complete Answer Key & Diagram Checklist",
    ],
    highlights: [
      "Strong focus on Motion, Force, Gravitation & Work-Energy numericals",
      "Covers Atoms, Molecules & Mole Concept basics",
      "Includes Assertion-Reason & Case-Study questions",
    ],
    chapters: [
      {
        number: "01",
        title: "Matter & Atomic Structure",
        topics: "States of Matter, Pure Substances, Isotopes & Isobars",
        testsCount: 4,
      },
      {
        number: "02",
        title: "Cell & Tissues",
        topics: "Organelles, Plant & Animal Tissues, Food Resources",
        testsCount: 3,
      },
      {
        number: "03",
        title: "Motion, Force & Energy",
        topics: "Graphs, Newton's Laws, Gravitation, Sound",
        testsCount: 5,
      },
      {
        number: "04",
        title: "Annual Exam Mock Papers",
        topics: "80-mark full-syllabus papers",
        testsCount: 3,
      },
    ],
    faqs: [
      {
        question: "Are graph-based Motion questions included?",
        answer:
          "Yes, distance-time and velocity-time graph interpretation questions are thoroughly covered.",
      },
    ],
    samplePreviewTopics: [
      "Velocity-Time Graph Problems",
      "Tissues Difference Table",
      "Gravitation Numericals Set",
    ],
  },
  {
    id: "vt-10",
    slug: "cbse-class-8-science-maths-foundation-ebook",
    title: "CBSE Class 8 Science & Mathematics Foundation eBook + Practice Sets",
    shortTitle: "Class 8 Sci + Maths eBook",
    type: "ebook",
    typeLabel: "EBOOK",
    board: "CBSE",
    classLevel: 8,
    subject: "Science",
    medium: "Bilingual",
    price: 149,
    mrp: 499,
    discountPercent: 70,
    bestseller: true,
    edition: "2026–27 Revised",
    rating: 4.9,
    studentsCount: "1,050+",
    pagesCount: "200 Pages",
    testPapersCount: 6,
    ebooksCount: 1,
    delivery: "Instant PDF",
    description:
      "Make Class 8 concepts effortless and prepare early for high school boards with structured notes, diagrams, and bilingual concept clarity.",
    coverTheme: {
      from: "#14532D",
      via: "#16A34A",
      to: "#111827",
      accent: "#F0FDF4",
      badgeBg: "#F97316",
    },
    includedItems: [
      "1 Combined Science & Maths Foundation eBook",
      "6 Term-Wise Practice Question Papers",
      "Visual Diagram & Formula Flashcards",
    ],
    highlights: [
      "Covers Linear Equations, Algebraic Identities & Mensuration",
      "Covers Force, Friction, Sound, Chemical Effects & Cell Basics",
      "Easy Bengali tips alongside crisp English notes",
    ],
    chapters: [
      {
        number: "01",
        title: "Rational Numbers & Algebra",
        topics: "Exponents, Factorization, Linear Equations",
        testsCount: 2,
      },
      {
        number: "02",
        title: "Geometry & Mensuration",
        topics: "Quadrilaterals, Area, Volume & Surface Area",
        testsCount: 1,
      },
      {
        number: "03",
        title: "Physics & Chemistry Basics",
        topics: "Force, Pressure, Friction, Light, Sound",
        testsCount: 2,
      },
      {
        number: "04",
        title: "Biology & Environment",
        topics: "Microorganisms, Reproduction, Adolescence",
        testsCount: 1,
      },
    ],
    faqs: [
      {
        question: "Is this helpful for school Olympiad basics too?",
        answer:
          "Yes, the concept builders and challenge questions strengthen analytical thinking for school exams and Olympiads.",
      },
    ],
    samplePreviewTopics: [
      "Factorization Shortcut Guide",
      "Force & Pressure Concept Map",
      "Microorganisms Summary Chart",
    ],
  },
  {
    id: "vt-11",
    slug: "icse-class-8-mathematics-practice-test-papers",
    title: "ICSE Class 8 Mathematics Chapter-Wise Practice Test Papers",
    shortTitle: "ICSE 8 Maths Test Papers",
    type: "test-paper",
    typeLabel: "TEST PAPER",
    board: "ICSE",
    classLevel: 8,
    subject: "Mathematics",
    medium: "English",
    price: 149,
    mrp: 499,
    discountPercent: 70,
    edition: "2026–27 Edition",
    rating: 4.7,
    studentsCount: "530+",
    pagesCount: "145 Pages",
    testPapersCount: 12,
    ebooksCount: 0,
    delivery: "Instant PDF",
    description:
      "Boost speed and accuracy in ICSE Class 8 Maths with graded worksheets covering Percentage, Profit & Loss, Algebraic Expressions, Geometry & Data Handling.",
    coverTheme: {
      from: "#0F172A",
      via: "#1E3A5F",
      to: "#0F172A",
      accent: "#F1F5F9",
      badgeBg: "#E31E24",
    },
    includedItems: [
      "12 Chapter-Wise Test Papers",
      "Step-by-Step Solved Answer Key",
      "Mental Maths & Speed Calculation Sheet",
    ],
    highlights: [
      "Tailored for leading ICSE school term assessments",
      "Strengthens core arithmetic and algebraic manipulation",
      "Clean printable PDF format for regular practice",
    ],
    chapters: [
      {
        number: "01",
        title: "Commercial Arithmetic",
        topics: "Percentage, Profit & Loss, Simple & Compound Interest",
        testsCount: 3,
      },
      {
        number: "02",
        title: "Algebra & Factorisation",
        topics: "Identities, Linear Equations & Inequations",
        testsCount: 3,
      },
      {
        number: "03",
        title: "Geometry & Constructions",
        topics: "Polygons, Quadrilaterals, Circles, Symmetry",
        testsCount: 3,
      },
      {
        number: "04",
        title: "Mensuration & Statistics",
        topics: "Area, Volume, Bar Graphs & Pie Charts",
        testsCount: 3,
      },
    ],
    faqs: [
      {
        question: "Are word problems included?",
        answer:
          "Yes, every commercial arithmetic and algebra test includes real-world word problems with step-by-step workings.",
      },
    ],
    samplePreviewTopics: [
      "Compound Interest Word Problems",
      "Algebraic Factorisation Drill",
      "Perimeter & Area Challenge",
    ],
  },
  {
    id: "vt-12",
    slug: "cbse-class-7-science-chapter-wise-ebook-notes",
    title: "CBSE Class 7 Science Concept Notes eBook & Diagram Workbook",
    shortTitle: "CBSE 7 Science eBook",
    type: "ebook",
    typeLabel: "EBOOK",
    board: "CBSE",
    classLevel: 7,
    subject: "Science",
    medium: "Bilingual",
    price: 149,
    mrp: 499,
    discountPercent: 70,
    edition: "2026–27 Edition",
    rating: 4.8,
    studentsCount: "670+",
    pagesCount: "155 Pages",
    testPapersCount: 4,
    ebooksCount: 1,
    delivery: "Instant PDF",
    description:
      "Engaging, easy-to-understand Class 7 Science notes with neat diagrams, simple experiments, key definitions, and bilingual concept support.",
    coverTheme: {
      from: "#0F766E",
      via: "#0D9488",
      to: "#111827",
      accent: "#F0FDFA",
      badgeBg: "#F97316",
    },
    includedItems: [
      "1 Complete Chapter-Wise Science eBook",
      "Diagram Labeling Practice Sheets",
      "4 Term Test Papers with Solutions",
    ],
    highlights: [
      "Makes Heat, Acids/Bases, Respiration & Electric Current fun",
      "Simple Bengali hints for tricky science terms",
      "Includes NCERT exercise key points",
    ],
    chapters: [
      {
        number: "01",
        title: "Nutrition & Respiration",
        topics: "Plants, Animals, Digestive System, Breathing",
        testsCount: 1,
      },
      {
        number: "02",
        title: "Heat, Acids & Bases",
        topics: "Temperature Scales, Indicators, Neutralization",
        testsCount: 1,
      },
      {
        number: "03",
        title: "Motion, Time & Electricity",
        topics: "Speed-Time Graphs, Circuits, Electromagnets",
        testsCount: 1,
      },
      {
        number: "04",
        title: "Light & Forests",
        topics: "Mirrors, Lenses, Ecosystem & Conservation",
        testsCount: 1,
      },
    ],
    faqs: [
      {
        question: "Is it suitable for both parents and students?",
        answer:
          "Yes, parents can easily use the Q&A summary and diagrams to revise chapters with their child at home.",
      },
    ],
    samplePreviewTopics: [
      "Human Digestive System Diagram",
      "Natural Indicators Quick Table",
      "Simple Electric Circuit Worksheet",
    ],
  },
  {
    id: "vt-13",
    slug: "icse-class-7-mathematics-foundation-workbook",
    title: "ICSE Class 7 Mathematics Foundation eBook & Solved Test Papers",
    shortTitle: "ICSE 7 Maths Workbook",
    type: "combo",
    typeLabel: "COMBO PACK",
    board: "ICSE",
    classLevel: 7,
    subject: "Mathematics",
    medium: "English",
    price: 149,
    mrp: 499,
    discountPercent: 70,
    edition: "2026–27 Edition",
    rating: 4.8,
    studentsCount: "490+",
    pagesCount: "150 Pages",
    testPapersCount: 10,
    ebooksCount: 1,
    delivery: "Instant PDF",
    description:
      "Clear step-by-step explanations and 10 practice test papers covering Integers, Fractions, Ratio & Proportion, Unitary Method, Algebra & Triangles.",
    coverTheme: {
      from: "#1E3A8A",
      via: "#2563EB",
      to: "#111827",
      accent: "#EFF6FF",
      badgeBg: "#16A34A",
    },
    includedItems: [
      "1 Concept & Example eBook",
      "10 Chapter-Wise Practice Papers",
      "Complete Worked-Out Solutions",
    ],
    highlights: [
      "Builds strong number sense and calculation accuracy",
      "Covers practical word problems step by step",
      "Suitable for weekly home practice",
    ],
    chapters: [
      {
        number: "01",
        title: "Integers, Fractions & Decimals",
        topics: "BODMAS, Operations & Word Problems",
        testsCount: 3,
      },
      {
        number: "02",
        title: "Ratio, Proportion & Percentage",
        topics: "Unitary Method, Simple Interest",
        testsCount: 3,
      },
      {
        number: "03",
        title: "Algebra & Lines/Angles",
        topics: "Expressions, Linear Equations, Parallel Lines",
        testsCount: 2,
      },
      {
        number: "04",
        title: "Triangles & Mensuration",
        topics: "Angle Sum, Area & Perimeter",
        testsCount: 2,
      },
    ],
    faqs: [
      {
        question: "Does it cover BODMAS and Integers?",
        answer:
          "Yes, the opening chapters focus heavily on building rock-solid fundamentals in Integers, BODMAS, and Fractions.",
      },
    ],
    samplePreviewTopics: [
      "Integers Sign Rules Poster",
      "Unitary Method Solved Set",
      "Parallel Lines Angle Quiz",
    ],
  },
  {
    id: "vt-14",
    slug: "cbse-class-6-maths-science-starter-ebook",
    title: "CBSE Class 6 Maths & Science Smart Revision eBook (Latest Pattern)",
    shortTitle: "CBSE 6 Maths + Science",
    type: "ebook",
    typeLabel: "EBOOK",
    board: "CBSE",
    classLevel: 6,
    subject: "Mathematics",
    medium: "Bilingual",
    price: 149,
    mrp: 499,
    discountPercent: 70,
    isNew: true,
    edition: "2026–27 NCERT Edition",
    rating: 4.9,
    studentsCount: "720+",
    pagesCount: "162 Pages",
    testPapersCount: 5,
    ebooksCount: 1,
    delivery: "Instant PDF",
    description:
      "Friendly, visual, and concept-rich revision notes aligned with the latest Class 6 NCERT curriculum for both Mathematics and Science.",
    coverTheme: {
      from: "#9A3412",
      via: "#EA580C",
      to: "#111827",
      accent: "#FFF7ED",
      badgeBg: "#16A34A",
    },
    includedItems: [
      "1 Complete Dual-Subject Revision eBook",
      "5 Fun Practice Test Papers",
      "Quick Activity & Diagram Guide",
    ],
    highlights: [
      "Updated for the latest NCERT Class 6 syllabus",
      "Simple English + supportive Bengali explanations",
      "Perfect for building curiosity and exam confidence",
    ],
    chapters: [
      {
        number: "01",
        title: "Patterns, Numbers & Fractions",
        topics: "Whole Numbers, Factors, Multiples, Basic Geometry",
        testsCount: 2,
      },
      {
        number: "02",
        title: "Mensuration & Ratio",
        topics: "Perimeter, Area, Data Handling Basics",
        testsCount: 1,
      },
      {
        number: "03",
        title: "Living World & Materials",
        topics: "Food, Diversity, Magnets, Measurement",
        testsCount: 2,
      },
    ],
    faqs: [
      {
        question: "Is it updated for the new NCERT textbooks?",
        answer:
          "Yes, all chapters and exercises follow the latest updated CBSE/NCERT Class 6 curriculum.",
      },
    ],
    samplePreviewTopics: [
      "Factors & Multiples Visual Chart",
      "Magnets & Poles Fun Notes",
      "Perimeter & Area Practice Sheet",
    ],
  },
  {
    id: "vt-15",
    slug: "cbse-class-5-maths-science-computer-foundation-pack",
    title: "CBSE & ICSE Class 5 Maths, Science & Computer Starter Combo Pack",
    shortTitle: "Class 5 All-in-One Combo",
    type: "combo",
    typeLabel: "COMBO PACK",
    board: "CBSE",
    classLevel: 5,
    subject: "Computer / IT",
    medium: "Bilingual",
    price: 149,
    mrp: 499,
    discountPercent: 70,
    edition: "2026–27 Junior Edition",
    rating: 4.9,
    studentsCount: "610+",
    pagesCount: "140 Pages",
    testPapersCount: 6,
    ebooksCount: 1,
    delivery: "Instant PDF",
    description:
      "A joyful, structured starter pack for Class 5 students covering core Arithmetic, everyday Science concepts, and Basic Computer fundamentals.",
    coverTheme: {
      from: "#1E293B",
      via: "#334155",
      to: "#0F172A",
      accent: "#F8FAFC",
      badgeBg: "#F97316",
    },
    includedItems: [
      "1 Illustrated Junior Foundation eBook",
      "6 Bite-Sized Weekly Practice Sheets",
      "Basic Computer Parts & MS Office Quick Guide",
    ],
    highlights: [
      "Designed to make learning stress-free for Class 5 students",
      "Clear large fonts and friendly layout for easy reading",
      "Covers Number Sense, Fractions, Plants, Solar System & PC Basics",
    ],
    chapters: [
      {
        number: "01",
        title: "Junior Maths Essentials",
        topics: "Large Numbers, LCM/HCF, Fractions, Geometry",
        testsCount: 2,
      },
      {
        number: "02",
        title: "Everyday Science",
        topics: "Plants, Human Body, Force, Solar System",
        testsCount: 2,
      },
      {
        number: "03",
        title: "Computer Basics",
        topics: "Hardware/Software, Keyboard Shortcuts, MS Word",
        testsCount: 2,
      },
    ],
    faqs: [
      {
        question: "Is it good for ICSE Class 5 students too?",
        answer:
          "Yes! The core topics in Maths, Science, and Basic Computer strongly overlap for both CBSE and ICSE Class 5 students.",
      },
    ],
    samplePreviewTopics: [
      "LCM & HCF Easy Method",
      "Solar System Fact Sheet",
      "Computer Input/Output Chart",
    ],
  },
  {
    id: "vt-16",
    slug: "icse-class-9-computer-applications-basics-ebook",
    title: "ICSE Class 9 Computer Applications & Basic Java eBook + Tests",
    shortTitle: "ICSE 9 Computer eBook",
    type: "ebook",
    typeLabel: "EBOOK",
    board: "ICSE",
    classLevel: 9,
    subject: "Computer / IT",
    medium: "English",
    price: 149,
    mrp: 499,
    discountPercent: 70,
    edition: "2026–27 Edition",
    rating: 4.7,
    studentsCount: "420+",
    pagesCount: "138 Pages",
    testPapersCount: 6,
    ebooksCount: 1,
    delivery: "Instant PDF",
    description:
      "Start coding in Java with zero fear! Covers OOP principles, BlueJ environment, data types, operators, conditional logic, and basic loops.",
    coverTheme: {
      from: "#1F2937",
      via: "#E31E24",
      to: "#0F172A",
      accent: "#FEF2F2",
      badgeBg: "#16A34A",
    },
    includedItems: [
      "1 Beginner-Friendly Java & OOP eBook",
      "30 Solved Starter BlueJ Programs",
      "6 Chapter-Wise Assessment Papers",
    ],
    highlights: [
      "Step-by-step dry run tables for beginners",
      "Explains if-else, switch-case, for & while loops clearly",
      "Prepares students smoothly for ICSE Class 10 board coding",
    ],
    chapters: [
      {
        number: "01",
        title: "Introduction to OOP & Java",
        topics: "Objects, Classes, Bytecode, JVM, BlueJ",
        testsCount: 2,
      },
      {
        number: "02",
        title: "Values, Data Types & Operators",
        topics: "Literals, Type Conversion, Precedence",
        testsCount: 2,
      },
      {
        number: "03",
        title: "Decision Making & Loops",
        topics: "if-else, switch, for, while & Pattern Programs",
        testsCount: 2,
      },
    ],
    faqs: [
      {
        question: "Do I need prior coding knowledge?",
        answer:
          "No! This eBook starts from absolute basics with dry runs and simple analogies.",
      },
    ],
    samplePreviewTopics: [
      "Dry Run Table Example",
      "Data Types Memory Chart",
      "Simple Number Loop Programs",
    ],
  },
  {
    id: "vt-17",
    slug: "wbbse-class-10-madhyamik-science-test-papers",
    title: "WBBSE Class 10 Madhyamik Physical & Life Science Test Papers & Solutions",
    shortTitle: "WBBSE 10 Science Tests",
    type: "test-paper",
    typeLabel: "TEST PAPER",
    board: "WBBSE",
    classLevel: 10,
    subject: "Science",
    medium: "Bilingual",
    price: 149,
    mrp: 499,
    discountPercent: 70,
    bestseller: true,
    isNew: true,
    edition: "2026–27 Madhyamik Edition",
    rating: 4.9,
    studentsCount: "1,120+",
    pagesCount: "215 Pages",
    testPapersCount: 18,
    ebooksCount: 0,
    delivery: "Instant PDF",
    description:
      "Targeted Madhyamik Class 10 Physical Science & Life Science chapter-wise tests and full-length 90-mark mock papers with step-by-step bilingual solutions.",
    coverTheme: {
      from: "#991B1B",
      via: "#DC2626",
      to: "#111827",
      accent: "#FEF2F2",
      badgeBg: "#E31E24",
    },
    includedItems: [
      "12 Chapter-Wise Physical & Life Science Tests",
      "6 Full-Length 90-Mark Madhyamik Mock Papers",
      "Important Diagrams & Ray Diagram Checklist",
      "Stepwise Answer Keys (English + Bengali Hints)",
    ],
    highlights: [
      "Strictly aligned with latest WBBSE Madhyamik blueprint",
      "Covers Gas Laws, Light, Electricity, Organic Chemistry & Genetics",
      "High-scoring short & analytical question sets",
      "Printable crisp A4 PDF format",
    ],
    chapters: [
      {
        number: "01",
        title: "Physical Science Core Chapters",
        topics: "Behaviour of Gases, Light, Current Electricity, Periodic Table",
        testsCount: 6,
      },
      {
        number: "02",
        title: "Life Science Core Chapters",
        topics: "Control & Coordination, Heredity, Evolution & Environment",
        testsCount: 6,
      },
      {
        number: "03",
        title: "Full Madhyamik Mock Papers",
        topics: "Complete 90-mark written exam sets with solutions",
        testsCount: 6,
      },
    ],
    faqs: [
      {
        question: "Does this cover both Physical Science and Life Science?",
        answer:
          "Yes, both WBBSE Class 10 Physical Science and Life Science chapters and mock papers are included in this single ₹149 pack.",
      },
    ],
    samplePreviewTopics: [
      "Light Numericals Solved Set",
      "Heredity & Mendel Cross Chart",
      "90-Mark Madhyamik Sample Paper 1",
    ],
  },
  {
    id: "vt-18",
    slug: "wbbse-class-10-madhyamik-mathematics-ebook-notes",
    title: "WBBSE Class 10 Madhyamik Mathematics Master eBook & Theorem Notes",
    shortTitle: "WBBSE 10 Maths eBook",
    type: "ebook",
    typeLabel: "EBOOK",
    board: "WBBSE",
    classLevel: 10,
    subject: "Mathematics",
    medium: "Bilingual",
    price: 149,
    mrp: 499,
    discountPercent: 70,
    bestseller: true,
    isNew: true,
    edition: "2026–27 Madhyamik Edition",
    rating: 4.9,
    studentsCount: "940+",
    pagesCount: "230 Pages",
    testPapersCount: 5,
    ebooksCount: 1,
    delivery: "Instant PDF",
    description:
      "Complete WBBSE Class 10 Maths revision eBook covering Arithmetic, Quadratic Equations, Geometry Theorems, Trigonometry, Mensuration & Statistics with clear Bengali tips.",
    coverTheme: {
      from: "#0F172A",
      via: "#1E293B",
      to: "#111827",
      accent: "#F1F5F9",
      badgeBg: "#F97316",
    },
    includedItems: [
      "1 Complete Madhyamik Maths eBook (230 Pages)",
      "All Important Geometry Theorems & Proofs",
      "5 Bonus Madhyamik Mock Test Papers",
    ],
    highlights: [
      "Includes Simple & Compound Interest and Partnership word problems",
      "Dedicated theorem proof templates for full marks in geometry",
      "Bilingual concept hints for quick understanding",
    ],
    chapters: [
      {
        number: "01",
        title: "Arithmetic & Algebra",
        topics: "Interest, Partnership, Quadratic Equations, Surds & Variation",
        testsCount: 2,
      },
      {
        number: "02",
        title: "Geometry Theorems",
        topics: "Circle Theorems, Similarity, Tangents & Constructions",
        testsCount: 1,
      },
      {
        number: "03",
        title: "Trigonometry & Mensuration",
        topics: "Identities, Heights & Distances, Cylinder, Cone & Sphere",
        testsCount: 2,
      },
    ],
    faqs: [
      {
        question: "Are all important Madhyamik geometry theorems included?",
        answer:
          "Yes, every high-probability WBBSE Class 10 geometry theorem is presented with clean diagrams and step-by-step proofs.",
      },
    ],
    samplePreviewTopics: [
      "Circle Theorem Proof Guide",
      "Heights & Distances Solved Problems",
      "Mensuration Formula Sheet",
    ],
  },
  {
    id: "vt-19",
    slug: "wbbse-class-9-science-maths-foundation-ebook",
    title: "WBBSE Class 9 Science & Mathematics Foundation eBook + Practice Sets",
    shortTitle: "WBBSE 9 Sci + Maths",
    type: "combo",
    typeLabel: "COMBO PACK",
    board: "WBBSE",
    classLevel: 9,
    subject: "Science",
    medium: "Bilingual",
    price: 149,
    mrp: 499,
    discountPercent: 70,
    isNew: true,
    edition: "2026–27 WBBSE Edition",
    rating: 4.8,
    studentsCount: "680+",
    pagesCount: "195 Pages",
    testPapersCount: 10,
    ebooksCount: 1,
    delivery: "Instant PDF",
    description:
      "Build a strong base before Madhyamik Class 10 with WBBSE Class 9 Physical Science, Life Science & Maths notes paired with 10 unit test papers.",
    coverTheme: {
      from: "#14532D",
      via: "#166534",
      to: "#111827",
      accent: "#F0FDF4",
      badgeBg: "#16A34A",
    },
    includedItems: [
      "1 Combined Science & Maths Revision eBook",
      "10 Chapter-Wise Practice Test Papers",
      "Stepwise Solutions & Formula Reference",
    ],
    highlights: [
      "Covers Measurement, Force & Motion, Atomic Structure & Mole Concept",
      "Includes Real Numbers, Linear Equations, Triangles & Area Theorems",
      "Simple English notes with easy Bengali explanations",
    ],
    chapters: [
      {
        number: "01",
        title: "Physical Science & Chemistry",
        topics: "Motion, Work & Energy, Sound, Atomic Structure & Solutions",
        testsCount: 4,
      },
      {
        number: "02",
        title: "Life Science Basics",
        topics: "Diversity, Cell & Tissues, Photosynthesis & Respiration",
        testsCount: 2,
      },
      {
        number: "03",
        title: "Mathematics Core",
        topics: "Polynomials, Factorization, Parallelograms & Statistics",
        testsCount: 4,
      },
    ],
    faqs: [
      {
        question: "Is it useful for all three summative evaluations?",
        answer:
          "Yes, the chapters and unit tests map neatly to WBBSE 1st, 2nd, and 3rd Summative school evaluations.",
      },
    ],
    samplePreviewTopics: [
      "Mole Concept Numericals",
      "Laws of Motion Practice Sheet",
      "Factorization Quick Revision",
    ],
  },
  {
    id: "vt-20",
    slug: "wbbse-class-8-maths-science-computer-combo",
    title: "WBBSE Class 8 Maths, Science & Computer Starter Combo Pack",
    shortTitle: "WBBSE 8 All-in-One Combo",
    type: "combo",
    typeLabel: "COMBO PACK",
    board: "WBBSE",
    classLevel: 8,
    subject: "Computer / IT",
    medium: "Bilingual",
    price: 149,
    mrp: 499,
    discountPercent: 70,
    isNew: true,
    edition: "2026–27 WBBSE Edition",
    rating: 4.8,
    studentsCount: "510+",
    pagesCount: "160 Pages",
    testPapersCount: 8,
    ebooksCount: 1,
    delivery: "Instant PDF",
    description:
      "Clear, student-friendly West Bengal Board Class 8 notes for Poribesh O Vigyan, Gonit Prova, and Basic Computer fundamentals at a flat ₹149.",
    coverTheme: {
      from: "#1E293B",
      via: "#334155",
      to: "#0F172A",
      accent: "#F8FAFC",
      badgeBg: "#E31E24",
    },
    includedItems: [
      "1 Complete Class 8 Concept Revision eBook",
      "8 Term-Wise Practice Test Papers",
      "Answer Keys & Basic Computer Guide",
    ],
    highlights: [
      "Aligned with WBBSE Class 8 summative exam pattern",
      "Easy Bengali concept hints alongside clean English formatting",
      "Ready to read on mobile or print in A4 size",
    ],
    chapters: [
      {
        number: "01",
        title: "Gonit Prova Essentials",
        topics: "Rational Numbers, Percentage, Algebraic Identities & Geometry",
        testsCount: 3,
      },
      {
        number: "02",
        title: "Poribesh O Vigyan",
        topics: "Force, Pressure, Heat, Light, Chemical Reactions & Cell",
        testsCount: 3,
      },
      {
        number: "03",
        title: "Basic Computer Skills",
        topics: "Operating Systems, Office Tools & Safe Internet Basics",
        testsCount: 2,
      },
    ],
    faqs: [
      {
        question: "Are the notes aligned with West Bengal Board textbooks?",
        answer:
          "Yes, every chapter follows the latest WBBSE Class 8 syllabus and summative evaluation structure.",
      },
    ],
    samplePreviewTopics: [
      "Algebraic Identities Summary",
      "Force & Pressure Worksheet",
      "Summative Practice Set 1",
    ],
  },
];

export const HERO_BANNERS = [
  {
    id: "banner-1",
    badge: "BOARD EXAM 2026–27",
    title: "Class 10 Science & Maths Test Papers",
    subtitle: "Chapter-wise tests and full-length mock papers with step-by-step solutions",
    priceText: "Only ₹149",
    mrpText: "₹499",
    href: "/test-papers",
    cta: "Explore Test Papers",
    bgClass: "bg-[#111827]",
    accentBar: "bg-[#E31E24]",
  },
  {
    id: "banner-2",
    badge: "INSTANT PDF DOWNLOAD",
    title: "Chapter-Wise Science & Maths eBooks",
    subtitle: "CBSE & ICSE Classes 5–10 notes, diagrams, and solved numericals",
    priceText: "Flat ₹149",
    mrpText: "₹499",
    href: "/ebooks",
    cta: "Browse All eBooks",
    bgClass: "bg-[#1E293B]",
    accentBar: "bg-[#F97316]",
  },
  {
    id: "banner-3",
    badge: "VALUE COMBO PACKS",
    title: "eBooks + Test Papers Together",
    subtitle: "Complete chapter revision and mock test practice at one flat price",
    priceText: "Only ₹149",
    mrpText: "₹599",
    href: "/store?type=combo",
    cta: "View Combo Packs",
    bgClass: "bg-[#7F1D1D]",
    accentBar: "bg-[#111827]",
  },
];

export type FaqTabKey = "General" | "eBooks & PDFs" | "Test Papers" | "Classes & Support";

export const FAQ_GROUPS: Record<FaqTabKey, { q: string; a: string }[]> = {
  General: [
    {
      q: "Why are all eBooks and Test Papers priced at a flat ₹149?",
      a: "Vigyan Tirtha Science Academy aims to make quality CBSE, ICSE, and WBBSE study material affordable for every student and parent. By offering digital PDFs directly without printing or shipping costs, we keep every pack at a transparent flat price of ₹149.",
    },
    {
      q: "Which boards and classes are covered?",
      a: "We cover CBSE, ICSE, and WBBSE (West Bengal Board) for Classes 5 to 10 across Mathematics, Science (Physics, Chemistry, Biology / Physical & Life Science), and Computer / IT.",
    },
    {
      q: "How do I buy a product?",
      a: "Open any eBook or Test Paper pack and click 'Buy Now — ₹149'. Checkout and instant payment integration will be enabled seamlessly in Phase 2 — in the meantime you can call us on 7001008912 for instant access assistance.",
    },
  ],
  "eBooks & PDFs": [
    {
      q: "How will I receive my eBook after purchase?",
      a: "All eBooks and notes are delivered as instant downloadable PDF files that work smoothly on mobile phones, tablets, laptops, and desktop printers.",
    },
    {
      q: "Can I print the PDF notes for offline reading?",
      a: "Yes! Every PDF is cleanly formatted in crisp A4 layout so you can print specific chapters or the complete book at home or any local print shop.",
    },
    {
      q: "Are the notes updated for the 2026–27 syllabus?",
      a: "Yes, every title carries the latest syllabus pattern, updated terminology, and competency-based question style.",
    },
  ],
  "Test Papers": [
    {
      q: "Do test papers include answer keys and solutions?",
      a: "Yes, all Test Paper packs include complete step-by-step solutions, marking tips, and solved numericals so students can self-evaluate accurately.",
    },
    {
      q: "Are both chapter-wise and full-length mock papers included?",
      a: "Yes, especially for Board Classes 9 and 10, packs combine chapter-wise unit tests with full-length exam-pattern sample papers.",
    },
  ],
  "Classes & Support": [
    {
      q: "Does Vigyan Tirtha also offer offline and online tuition?",
      a: "Yes! We offer offline coaching in Santipur, Nadia (West Bengal – 741404) and live online classes across the Nadia district for Classes 5–10.",
    },
    {
      q: "How can parents contact Vigyan Tirtha for enquiries?",
      a: "Call or WhatsApp our enquiry desk directly on +91 7001008912 (Mon–Sat, 9:00 AM – 8:00 PM IST) or email bimandas2k7@gmail.com.",
    },
  ],
};

export function getProductBySlug(slug: string): Product | undefined {
  return PRODUCTS.find((p) => p.slug === slug);
}

export function getRelatedProducts(product: Product, limit = 4): Product[] {
  return PRODUCTS.filter(
    (p) =>
      p.id !== product.id &&
      (p.classLevel === product.classLevel ||
        p.subject === product.subject ||
        p.board === product.board)
  ).slice(0, limit);
}
