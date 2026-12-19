import type { Metadata } from "next";
import { Hind_Siliguri, Inter, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-plus-jakarta",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-inter",
  display: "swap",
});

const hindSiliguri = Hind_Siliguri({
  subsets: ["bengali", "latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-bengali",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Vigyan Tirtha | CBSE, ICSE & WBBSE eBooks & Test Papers at Flat ₹149",
  description:
    "Vigyan Tirtha Science Academy — Master Mathematics, Science (Physics, Chemistry, Biology) & Computer/IT for Classes 5 to 10 (CBSE, ICSE & WBBSE West Bengal Board) with instant PDF eBooks and Test Papers at a flat ₹149.",
  keywords: [
    "Vigyan Tirtha",
    "Vigyan Tirtha Science Academy",
    "CBSE eBooks",
    "ICSE eBooks",
    "WBBSE eBooks",
    "West Bengal Board notes",
    "Madhyamik test papers",
    "Class 10 Test Papers",
    "Santipur Nadia coaching",
    "Science Maths eBooks 149",
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${plusJakartaSans.variable} ${inter.variable} ${hindSiliguri.variable}`}
    >
      <body className="min-h-screen bg-white font-sans text-[#111827] antialiased selection:bg-[#FEF2F2] selection:text-[#E31E24]">
        {children}
      </body>
    </html>
  );
}
