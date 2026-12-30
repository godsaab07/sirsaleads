import {
  Coffee,
  GraduationCap,
  Languages,
  LayoutGrid,
  Stethoscope,
  type LucideIcon,
} from 'lucide-react';
import type { CategoryFilter, SheetStatus } from '../types/lead';

interface CategoryTabsProps {
  activeCategory: CategoryFilter;
  onSelectCategory: (category: CategoryFilter) => void;
  totalCount: number;
  sheetStatuses: SheetStatus[];
  stats: {
    totalAudited: number;
    tier1Count: number;
    websiteNeededCount: number;
    notContactedCount: number;
  };
}

const CATEGORY_ICONS: Record<CategoryFilter, LucideIcon> = {
  all: LayoutGrid,
  dental: Stethoscope,
  cafes: Coffee,
  coaching: GraduationCap,
  english: Languages,
};

export function CategoryTabs({
  activeCategory,
  onSelectCategory,
  totalCount,
  sheetStatuses,
  stats,
}: CategoryTabsProps) {
  const tabs: Array<{
    id: CategoryFilter;
    label: string;
    shortLabel: string;
    count: number;
    state?: SheetStatus['state'];
  }> = [
    { id: 'all', label: 'All Leads', shortLabel: 'All', count: totalCount },
    ...sheetStatuses.map((s) => ({
      id: s.id as CategoryFilter,
      label: s.label,
      shortLabel:
        s.id === 'dental'
          ? 'Dental'
          : s.id === 'cafes'
            ? 'Cafes'
            : s.id === 'coaching'
              ? 'Coaching'
              : 'English',
      count: s.count,
      state: s.state,
    })),
  ];

  return (
    <nav
      aria-label="Business categories"
      className="border-b border-slate-200/80 bg-white"
    >
      <div className="flex items-center justify-between gap-4 px-4 lg:px-5">
        {/* Scrollable Pill Tabs */}
        <div className="clean-scrollbar flex items-center gap-1 overflow-x-auto py-2">
          {tabs.map((tab) => {
            const isActive = activeCategory === tab.id;
            const Icon = CATEGORY_ICONS[tab.id];
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onSelectCategory(tab.id)}
                className={`group flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition sm:text-[13px] ${
                  isActive
                    ? 'bg-slate-900 text-white shadow-sm'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <Icon
                  className={`h-3.5 w-3.5 shrink-0 ${
                    isActive ? 'text-teal-300' : 'text-slate-400 group-hover:text-slate-600'
                  }`}
                />
                <span className="hidden sm:inline">{tab.label}</span>
                <span className="sm:hidden">{tab.shortLabel}</span>
                <span
                  className={`ml-0.5 rounded-md px-1.5 py-0.5 text-[11px] font-semibold tabular-nums leading-none ${
                    isActive
                      ? 'bg-white/15 text-white'
                      : 'bg-slate-100 text-slate-500 group-hover:bg-slate-200/80'
                  }`}
                >
                  {tab.count}
                </span>
                {tab.state === 'error' && (
                  <span
                    title="Failed to load this Google Sheet tab"
                    className="h-1.5 w-1.5 rounded-full bg-rose-500"
                  />
                )}
              </button>
            );
          })}
        </div>

        {/* Quiet Inline KPI Counters (Desktop XL) */}
        <div className="hidden shrink-0 items-center gap-4 text-xs xl:flex">
          <div className="flex items-center gap-1.5 text-slate-500">
            <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
            <span>Tier 1</span>
            <span className="font-bold tabular-nums text-slate-900">
              {stats.tier1Count}
            </span>
          </div>
          <div className="flex items-center gap-1.5 text-slate-500">
            <span className="h-1.5 w-1.5 rounded-full bg-rose-500" />
            <span>Web needed</span>
            <span className="font-bold tabular-nums text-slate-900">
              {stats.websiteNeededCount}
            </span>
          </div>
          <div className="flex items-center gap-1.5 text-slate-500">
            <span className="h-1.5 w-1.5 rounded-full bg-slate-400" />
            <span>Uncontacted</span>
            <span className="font-bold tabular-nums text-slate-900">
              {stats.notContactedCount}
            </span>
          </div>
        </div>
      </div>
    </nav>
  );
}
