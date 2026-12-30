interface SummaryFooterProps {
  totalAudited: number;
  tier1Count: number;
  websiteNeededCount: number;
  notContactedCount: number;
}

export function SummaryFooter({
  totalAudited,
  tier1Count,
  websiteNeededCount,
  notContactedCount,
}: SummaryFooterProps) {
  const stats = [
    { label: 'Total Audited', value: totalAudited, accent: 'text-slate-900' },
    { label: 'Tier 1 High Priority', value: tier1Count, accent: 'text-amber-700' },
    { label: 'Websites Needed', value: websiteNeededCount, accent: 'text-rose-700' },
    { label: 'Not Contacted', value: notContactedCount, accent: 'text-slate-700' },
  ];

  return (
    <footer className="border-t border-slate-200 bg-white">
      <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 px-4 py-2.5 text-xs sm:text-sm lg:justify-start lg:px-6">
        {stats.map((stat, idx) => (
          <div key={stat.label} className="flex items-center gap-2">
            {idx > 0 && (
              <span
                aria-hidden="true"
                className="mr-4 hidden h-3.5 w-px bg-slate-200 sm:inline-block"
              />
            )}
            <span className="font-medium text-slate-500">{stat.label}:</span>
            <span className={`font-bold tabular-nums ${stat.accent}`}>
              {stat.value}
            </span>
          </div>
        ))}
      </div>
    </footer>
  );
}
