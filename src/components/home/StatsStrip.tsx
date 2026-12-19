import { BadgeIndianRupee, BookOpenCheck, Download, GraduationCap } from "lucide-react";

const STATS = [
  {
    icon: GraduationCap,
    value: "Classes 5–10 Covered",
    label: "Complete Academic Syllabus",
  },
  {
    icon: BadgeIndianRupee,
    value: "Flat ₹149 Only",
    label: "No Hidden Charges",
  },
  {
    icon: BookOpenCheck,
    value: "CBSE, ICSE & WBBSE",
    label: "Updated 2026–27 Pattern",
  },
  {
    icon: Download,
    value: "Instant PDF Download",
    label: "Mobile & Print Friendly",
  },
];

export function StatsStrip() {
  return (
    <section className="border-y border-[#E5E7EB] bg-white">
      <div className="mx-auto max-w-[1280px] px-4 py-5 sm:px-6">
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4 lg:divide-x lg:divide-[#E5E7EB]">
          {STATS.map((stat, idx) => {
            const Icon = stat.icon;
            return (
              <div
                key={stat.value}
                className={`flex items-center gap-3 ${idx > 0 ? "lg:pl-6" : ""}`}
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-[#E5E7EB] bg-[#F7F8FA] text-[#E31E24]">
                  <Icon className="h-[18px] w-[18px]" strokeWidth={1.75} />
                </div>
                <div className="min-w-0">
                  <p className="truncate font-heading text-sm font-bold text-[#111827] tabular-nums">
                    {stat.value}
                  </p>
                  <p className="truncate text-[11px] font-medium text-[#6B7280]">
                    {stat.label}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
