import type { CategoryFilter, SheetStatus } from '../types/lead';

interface CategoryTabsProps {
  activeCategory: CategoryFilter;
  onSelectCategory: (category: CategoryFilter) => void;
  totalCount: number;
  sheetStatuses: SheetStatus[];
}

export function CategoryTabs({
  activeCategory,
  onSelectCategory,
  totalCount,
  sheetStatuses,
}: CategoryTabsProps) {
  const tabs: Array<{
    id: CategoryFilter;
    label: string;
    count: number;
    state?: SheetStatus['state'];
  }> = [
    { id: 'all', label: 'All', count: totalCount },
    ...sheetStatuses.map((s) => ({
      id: s.id as CategoryFilter,
      label: s.label,
      count: s.count,
      state: s.state,
    })),
  ];

  return (
    <nav
      aria-label="Business categories"
      className="border-b border-slate-200 bg-white"
    >
      <div className="clean-scrollbar flex overflow-x-auto px-4 lg:px-6">
        {tabs.map((tab) => {
          const isActive = activeCategory === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onSelectCategory(tab.id)}
              className={`group relative flex shrink-0 items-center gap-2 border-b-2 px-3.5 py-3 text-xs font-semibold transition sm:px-4 sm:text-sm ${
                isActive
                  ? 'border-teal-700 text-teal-700'
                  : 'border-transparent text-slate-600 hover:border-slate-300 hover:text-slate-900'
              }`}
            >
              <span>{tab.label}</span>
              <span
                className={`inline-flex min-w-[1.5rem] items-center justify-center rounded-full px-1.5 py-0.5 text-[11px] font-semibold ${
                  isActive
                    ? 'bg-teal-50 text-teal-700 border border-teal-200'
                    : 'bg-slate-100 text-slate-600 border border-slate-200 group-hover:bg-slate-200/70'
                }`}
              >
                {tab.count}
              </span>
              {tab.state === 'error' && (
                <span
                  title="Failed to load this Google Sheet CSV"
                  className="h-1.5 w-1.5 rounded-full bg-rose-500"
                />
              )}
              {tab.state === 'unconfigured' && (
                <span
                  title="CSV URL not configured yet in src/config/sheets.ts"
                  className="h-1.5 w-1.5 rounded-full bg-slate-300"
                />
              )}
            </button>
          );
        })}
      </div>
    </nav>
  );
}
