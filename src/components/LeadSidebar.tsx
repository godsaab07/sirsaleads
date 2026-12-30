import type { RefObject } from 'react';
import { ArrowUpDown, Search, Star, X } from 'lucide-react';
import type { Lead, QuickFilterKey } from '../types/lead';
import {
  extractShortArea,
  formatRating,
  getCategoryAccentClasses,
  getLeadInitials,
  getShortPriorityLabel,
  getSidebarDotClass,
  isTier1,
  isTier2,
  parseNumericValue,
  type SortKey,
} from '../utils/leadHelpers';

interface LeadSidebarProps {
  leads: Lead[];
  selectedLeadId: string | null;
  onSelectLead: (leadId: string) => void;
  searchQuery: string;
  onSearchChange: (value: string) => void;
  searchInputRef?: RefObject<HTMLInputElement>;
  activeFilters: Set<QuickFilterKey>;
  onToggleFilter: (key: QuickFilterKey) => void;
  onClearFilters: () => void;
  filterCounts: Record<QuickFilterKey, number>;
  sortBy: SortKey;
  onSortChange: (sort: SortKey) => void;
  totalInCategory: number;
}

const QUICK_FILTERS: Array<{ key: QuickFilterKey; label: string }> = [
  { key: 'tier1', label: 'Tier 1' },
  { key: 'websiteNeeded', label: 'Web needed' },
  { key: 'readyToPitch', label: 'Ready' },
];

function getPriorityChipClass(priority: string): string {
  if (isTier1(priority)) {
    return 'bg-amber-50 text-amber-800 ring-1 ring-amber-200/80';
  }
  if (isTier2(priority)) {
    return 'bg-slate-100 text-slate-600';
  }
  return 'bg-slate-50 text-slate-400';
}

export function LeadSidebar({
  leads,
  selectedLeadId,
  onSelectLead,
  searchQuery,
  onSearchChange,
  searchInputRef,
  activeFilters,
  onToggleFilter,
  onClearFilters,
  filterCounts,
  sortBy,
  onSortChange,
  totalInCategory,
}: LeadSidebarProps) {
  const hasFilters = searchQuery.trim().length > 0 || activeFilters.size > 0;

  return (
    <aside className="flex h-full min-h-0 flex-col border-r border-slate-200/80 bg-white">
      {/* Controls Header */}
      <div className="space-y-2.5 border-b border-slate-100 p-3.5">
        {/* Search Input */}
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            ref={searchInputRef}
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search leads, areas, phones…"
            aria-label="Search leads"
            className="w-full rounded-lg border border-slate-200/90 bg-slate-50/80 py-2 pl-9 pr-9 text-sm text-slate-900 placeholder:text-slate-400 transition focus:border-teal-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-600/15"
          />
          {searchQuery ? (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-0.5 text-slate-400 hover:bg-slate-200/70 hover:text-slate-700"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          ) : (
            <kbd className="pointer-events-none absolute right-2.5 top-1/2 hidden -translate-y-1/2 rounded border border-slate-200 bg-white px-1.5 py-0.5 text-[10px] font-medium text-slate-400 sm:inline-block">
              /
            </kbd>
          )}
        </div>

        {/* Filter Chips */}
        <div className="flex flex-wrap items-center gap-1.5">
          {QUICK_FILTERS.map((filter) => {
            const isActive = activeFilters.has(filter.key);
            const count = filterCounts[filter.key];
            return (
              <button
                key={filter.key}
                type="button"
                onClick={() => onToggleFilter(filter.key)}
                aria-pressed={isActive}
                className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium transition ${
                  isActive
                    ? 'bg-teal-700 text-white shadow-sm'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70 hover:text-slate-900'
                }`}
              >
                <span>{filter.label}</span>
                <span
                  className={`text-[11px] font-semibold tabular-nums ${
                    isActive ? 'text-teal-100' : 'text-slate-400'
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
              className="ml-auto text-xs font-medium text-teal-700 hover:underline"
            >
              Reset
            </button>
          )}
        </div>

        {/* Count + Sort Row */}
        <div className="flex items-center justify-between pt-0.5">
          <span className="text-[11px] font-medium text-slate-400 tabular-nums">
            {leads.length === totalInCategory
              ? `${totalInCategory} leads`
              : `${leads.length} of ${totalInCategory} leads`}
          </span>

          <label className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-500">
            <ArrowUpDown className="h-3 w-3 text-slate-400" />
            <span className="sr-only">Sort leads by</span>
            <select
              value={sortBy}
              onChange={(e) => onSortChange(e.target.value as SortKey)}
              className="cursor-pointer rounded bg-transparent pr-1 text-[11px] font-semibold text-slate-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
            >
              <option value="priority">Priority</option>
              <option value="reviews">Most Reviews</option>
              <option value="rating">Highest Rating</option>
              <option value="name">Name (A–Z)</option>
            </select>
          </label>
        </div>
      </div>

      {/* Scrollable Clean Divider List */}
      <div className="clean-scrollbar flex-1 overflow-y-auto">
        {leads.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-100 text-slate-400">
              <Search className="h-4 w-4" />
            </div>
            <p className="mt-3 text-sm font-semibold text-slate-700">
              No matching leads
            </p>
            <p className="mt-1 text-xs text-slate-400">
              Try a different search term or reset filters.
            </p>
            {hasFilters && (
              <button
                type="button"
                onClick={onClearFilters}
                className="mt-4 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-slate-800"
              >
                Reset filters
              </button>
            )}
          </div>
        ) : (
          <ul className="divide-y divide-slate-100">
            {leads.map((lead) => {
              const isSelected = lead.id === selectedLeadId;
              const accent = getCategoryAccentClasses(lead.sourceId);
              const dotClass = getSidebarDotClass(lead.priority);
              const rating = formatRating(lead.rating);
              const reviewCount = parseNumericValue(lead.reviews);
              const shortArea = extractShortArea(lead.address);
              const priorityChip = getShortPriorityLabel(lead.priority);

              return (
                <li key={lead.id}>
                  <button
                    type="button"
                    onClick={() => onSelectLead(lead.id)}
                    className={`group flex w-full items-center gap-3 border-l-[3px] px-3.5 py-3 text-left transition ${
                      isSelected
                        ? 'border-l-teal-700 bg-teal-50/70'
                        : 'border-l-transparent bg-white hover:bg-slate-50/90'
                    }`}
                  >
                    {/* Monogram Avatar */}
                    <div className="relative shrink-0">
                      <div
                        className={`flex h-9 w-9 items-center justify-center rounded-lg text-[11px] font-bold tracking-tight ${accent.avatar}`}
                      >
                        {getLeadInitials(lead.name)}
                      </div>
                      <span
                        title={lead.priority || 'Priority Unset'}
                        className={`absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full ring-2 ring-white ${dotClass}`}
                      />
                    </div>

                    {/* Text Stack */}
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <p
                          className={`truncate text-[13.5px] font-semibold tracking-[-0.01em] ${
                            isSelected
                              ? 'text-teal-950'
                              : 'text-slate-900 group-hover:text-slate-950'
                          }`}
                        >
                          {lead.name}
                        </p>
                        <span
                          className={`shrink-0 rounded px-1.5 py-0.5 text-[10px] font-semibold leading-none ${getPriorityChipClass(
                            lead.priority
                          )}`}
                        >
                          {priorityChip}
                        </span>
                      </div>

                      <div className="mt-1 flex items-center gap-1.5 truncate text-xs text-slate-500">
                        {rating && (
                          <span className="inline-flex shrink-0 items-center gap-0.5 font-medium text-slate-700 tabular-nums">
                            <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                            {rating}
                          </span>
                        )}
                        {reviewCount > 0 && (
                          <span className="shrink-0 tabular-nums text-slate-400">
                            ({reviewCount.toLocaleString()})
                          </span>
                        )}
                        {(rating || reviewCount > 0) && shortArea && (
                          <span className="text-slate-300">·</span>
                        )}
                        {shortArea && <span className="truncate">{shortArea}</span>}
                      </div>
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
