import { BadgeIndianRupee, CheckCircle2, GraduationCap, Zap } from "lucide-react";

const STATS = [
  {
    icon: GraduationCap,
    value: "Classes 5–10",
    label: "CBSE & ICSE Boards",
    color: "text-[#E31E24]",
    bg: "bg-[#FEF2F2]",
  },
  {
    icon: BadgeIndianRupee,
    value: "Flat ₹149",
    label: "No Hidden Fees",
    color: "text-[#EA580C]",
    bg: "bg-[#FFF7ED]",
  },
  {
    icon: CheckCircle2,
    value: "100% Latest Pattern",
    label: "Updated 2026–27 Syllabus",
    color: "text-[#16A34A]",
    bg: "bg-[#F0FDF4]",
  },
  {
    icon: Zap,
    value: "Instant PDF",
    label: "Mobile & Print Friendly",
    color: "text-[#2563EB]",
    bg: "bg-[#EFF6FF]",
  },
];

export function StatsStrip() {
  return (
    <section className="border-b border-[#E5E7EB] bg-[#F7F8FA]">
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {STATS.map((stat) => {
            const Icon = stat.icon;
            return (
              <div
                key={stat.value}
                className="flex items-center gap-3 rounded-xl border border-[#E5E7EB] bg-white p-3.5 shadow-2xs sm:p-4"
              >
                <div
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${stat.bg} ${stat.color} sm:h-11 sm:w-11`}
                >
                  <Icon className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <p className="truncate font-heading text-sm font-extrabold text-[#111827] sm:text-base tabular-nums">
                    {stat.value}
                  </p>
                  <p className="truncate text-[11px] font-medium text-[#4B5563] sm:text-xs">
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
