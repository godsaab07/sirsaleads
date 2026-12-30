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
  return (
    <footer className="border-t border-slate-200/80 bg-white xl:hidden">
      <div className="flex items-center justify-between gap-3 overflow-x-auto px-4 py-2 text-xs">
        <div className="flex shrink-0 items-center gap-1.5 text-slate-500">
          <span>Showing</span>
          <span className="font-bold tabular-nums text-slate-900">
            {totalAudited}
          </span>
        </div>
        <div className="flex shrink-0 items-center gap-1.5 text-slate-500">
          <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
          <span>Tier 1</span>
          <span className="font-bold tabular-nums text-slate-900">
            {tier1Count}
          </span>
        </div>
        <div className="flex shrink-0 items-center gap-1.5 text-slate-500">
          <span className="h-1.5 w-1.5 rounded-full bg-rose-500" />
          <span>Web needed</span>
          <span className="font-bold tabular-nums text-slate-900">
            {websiteNeededCount}
          </span>
        </div>
        <div className="flex shrink-0 items-center gap-1.5 text-slate-500">
          <span className="h-1.5 w-1.5 rounded-full bg-slate-400" />
          <span>Uncontacted</span>
          <span className="font-bold tabular-nums text-slate-900">
            {notContactedCount}
          </span>
        </div>
      </div>
    </footer>
  );
}
