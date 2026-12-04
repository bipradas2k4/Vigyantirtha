export type FormLanguage = "both" | "en" | "bn";

export const STANDARD_BN: Record<string, string> = {
  "Class 5": "পঞ্চম শ্রেণি",
  "Class 6": "ষষ্ঠ শ্রেণি",
  "Class 7": "সপ্তম শ্রেণি",
  "Class 8": "অষ্টম শ্রেণি",
  "Class 9": "নবম শ্রেণি",
  "Class 10": "দশম শ্রেণি",
};

export const GENDER_BN: Record<string, string> = {
  Male: "পুরুষ",
  Female: "মহিলা",
  Other: "অন্যান্য",
  "Prefer not to say": "জানাতে ইচ্ছুক নই",
};

export const SUBJECT_BN: Record<string, string> = {
  "All subjects except Bengali": "বাংলা বাদে সকল বিষয়",
  Science: "বিজ্ঞান",
  Mathematics: "গণিত",
  "Basic Computer": "বেসিক কম্পিউটার",
};

export const TIMING_BN: Record<string, string> = {
  "Morning (7:00 AM - 9:00 AM)": "সকাল (৭:০০ – ৯:০০)",
  "Morning (9:00 AM - 11:00 AM)": "সকাল (৯:০০ – ১১:০০)",
  "Afternoon (3:00 PM - 5:00 PM)": "বিকেল (৩:০০ – ৫:০০)",
  "Evening (5:00 PM - 7:00 PM)": "সন্ধ্যা (৫:০০ – ৭:০০)",
  "Evening (7:00 PM - 9:00 PM)": "রাত (৭:০০ – ৯:০০)",
};

export const DAYS_BN: Record<string, string> = {
  "Mon - Wed - Fri": "সোম - বুধ - শুক্র",
  "Tue - Thu - Sat": "মঙ্গল - বৃহস্পতি - শনি",
  "Saturday & Sunday": "শনি ও রবিবার",
  "All Weekdays (Mon - Fri)": "সোমবার থেকে শুক্রবার",
  "Flexible / Discuss with Sir": "স্যারের সাথে আলোচনা সাপেক্ষ",
};

export function formatBilingual(
  lang: FormLanguage,
  en: string,
  bn: string
): string {
  if (lang === "en") return en;
  if (lang === "bn") return bn;
  return `${en} (${bn})`;
}
