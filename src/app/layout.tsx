import type { Metadata } from "next";
import { Baloo_2, Hind_Siliguri, Nunito } from "next/font/google";
import "./globals.css";

const baloo2 = Baloo_2({
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  variable: "--font-heading",
  display: "swap",
});

const nunito = Nunito({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-sans",
  display: "swap",
});

const hindSiliguri = Hind_Siliguri({
  subsets: ["bengali", "latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-bengali",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Vigyan Tirtha Science Academy | Student Registration & Admission Portal",
  description:
    "Official student registration, admission and fee payment portal for Vigyan Tirtha Science Academy (CBSE & ICSE, Online Classes in Nadia & Offline Home Tuition in Shantipur).",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${baloo2.variable} ${nunito.variable} ${hindSiliguri.variable}`}
    >
      <body className="min-h-screen bg-[#FFF8F0] font-sans text-[#14253D] antialiased selection:bg-[#F3CB68]/40 selection:text-[#14253D]">
        {children}
      </body>
    </html>
  );
}
