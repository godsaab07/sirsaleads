import { Search, X } from 'lucide-react';
import type { Lead, QuickFilterKey } from '../types/lead';
import {
  formatReviewsText,
  getSidebarDotClass,
} from '../utils/leadHelpers';

interface LeadSidebarProps {
  leads: Lead[];
  selectedLeadId: string | null;
  onSelectLead: (leadId: string) => void;
  searchQuery: string;
  onSearchChange: (value: string) => void;
  activeFilters: Set<QuickFilterKey>;
  onToggleFilter: (key: QuickFilterKey) => void;
  onClearFilters: () => void;
  filterCounts: Record<QuickFilterKey, number>;
  totalInCategory: number;
}

const QUICK_FILTERS: Array<{ key: QuickFilterKey; label: string }> = [
  { key: 'tier1', label: 'Tier 1 - High' },
  { key: 'websiteNeeded', label: 'Website Needed' },
  { key: 'readyToPitch', label: 'Ready to Pitch' },
];

export function LeadSidebar({
  leads,
  selectedLeadId,
  onSelectLead,
  searchQuery,
  onSearchChange,
  activeFilters,
  onToggleFilter,
  onClearFilters,
  filterCounts,
  totalInCategory,
}: LeadSidebarProps) {
  const hasFilters = searchQuery.trim().length > 0 || activeFilters.size > 0;

  return (
    <aside className="flex h-full min-h-0 flex-col border-r border-slate-200 bg-white">
      <div className="border-b border-slate-200 p-4">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
            Lead Directory List
          </h2>
          <span className="text-xs font-medium text-slate-500">
            {leads.length} of {totalInCategory}
          </span>
        </div>

        {/* Search Input */}
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search name, owner, area, focus…"
            aria-label="Search leads"
            className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2 pl-9 pr-8 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-600/15"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-0.5 text-slate-400 hover:bg-slate-200 hover:text-slate-700"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        {/* Quick Filter Pills */}
        <div className="mt-3 flex flex-wrap items-center gap-1.5">
          {QUICK_FILTERS.map((filter) => {
            const isActive = activeFilters.has(filter.key);
            const count = filterCounts[filter.key];
            return (
              <button
                key={filter.key}
                type="button"
                onClick={() => onToggleFilter(filter.key)}
                aria-pressed={isActive}
                className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium transition ${
                  isActive
                    ? 'border-teal-600 bg-teal-700 text-white shadow-sm'
                    : 'border-slate-200 bg-slate-50 text-slate-600 hover:border-teal-500 hover:bg-teal-50/50 hover:text-teal-700'
                }`}
              >
                <span>{filter.label}</span>
                <span
                  className={`rounded-full px-1.5 py-0 text-[10px] font-semibold ${
                    isActive
                      ? 'bg-teal-600 text-white'
                      : 'bg-white text-slate-500 border border-slate-200'
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
          {hasFilters && (
            <button
              type="button"
              onClick={onClearFilters}
              className="px-1.5 py-1 text-xs font-medium text-teal-700 hover:underline"
            >
              Clear
            </button>
          )}
        </div>
      </div>

      {/* Scrollable Lead List */}
      <div className="clean-scrollbar flex-1 overflow-y-auto p-2.5">
        {leads.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-slate-200 bg-slate-50 px-4 py-10 text-center">
            <p className="text-sm font-semibold text-slate-700">No matching leads</p>
            <p className="mt-1 text-xs text-slate-500">
              Try adjusting your search query or clearing the quick filters.
            </p>
            {hasFilters && (
              <button
                type="button"
                onClick={onClearFilters}
                className="mt-3 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-teal-700 shadow-sm hover:border-teal-600 hover:bg-teal-50"
              >
                Reset filters
              </button>
            )}
          </div>
        ) : (
          <ul className="space-y-1.5">
            {leads.map((lead) => {
              const isSelected = lead.id === selectedLeadId;
              const dotClass = getSidebarDotClass(lead.priority);
              const priorityLabel = lead.priority || 'Priority Unset';
              const reviewsLabel = formatReviewsText(lead.reviews);

              return (
                <li key={lead.id}>
                  <button
                    type="button"
                    onClick={() => onSelectLead(lead.id)}
                    className={`w-full rounded-lg border px-3 py-2.5 text-left transition ${
                      isSelected
                        ? 'border-teal-600 bg-teal-50/50 shadow-sm'
                        : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex min-w-0 items-start gap-2">
                        <span
                          className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${dotClass}`}
                          title={priorityLabel}
                        />
                        <div className="min-w-0">
                          <p className="truncate text-sm font-bold text-slate-900">
                            {lead.name}
                          </p>
                          <p className="mt-0.5 truncate text-xs text-slate-500">
                            {reviewsLabel} • {priorityLabel}
                          </p>
                        </div>
                      </div>
                      {isSelected && (
                        <span className="shrink-0 rounded border border-teal-200 bg-teal-100/70 px-1.5 py-0.5 text-[10px] font-bold tracking-wider text-teal-700">
                          SELECTED
                        </span>
                      )}
                    </div>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </aside>
  );
}
