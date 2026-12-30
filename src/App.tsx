import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { isSessionUnlocked, setSessionUnlocked } from './config/auth';
import {
  buildFreshCsvUrl,
  isPlaceholderUrl,
  SHEET_SOURCES,
} from './config/sheets';
import type {
  CategoryFilter,
  Lead,
  QuickFilterKey,
  SheetStatus,
} from './types/lead';
import { parseSheetCsv } from './utils/csvParser';
import {
  isNotContacted,
  isReadyToPitch,
  isTier1,
  isWebsiteNeeded,
  matchesSearch,
} from './utils/leadHelpers';
import { AccessGate } from './components/AccessGate';
import { CategoryTabs } from './components/CategoryTabs';
import { EmptyState } from './components/EmptyState';
import { Header } from './components/Header';
import { LeadDetail } from './components/LeadDetail';
import { LeadSidebar } from './components/LeadSidebar';
import { SummaryFooter } from './components/SummaryFooter';

function buildInitialStatuses(): SheetStatus[] {
  return SHEET_SOURCES.map((source) => ({
    id: source.id,
    label: source.label,
    state: isPlaceholderUrl(source.csvUrl) ? 'unconfigured' : 'loading',
    count: 0,
  }));
}

export default function App() {
  const [isUnlocked, setIsUnlocked] = useState<boolean>(isSessionUnlocked);
  const [leads, setLeads] = useState<Lead[]>([]);
  const [sheetStatuses, setSheetStatuses] = useState<SheetStatus[]>(
    buildInitialStatuses
  );
  const [lastSynced, setLastSynced] = useState<Date | null>(null);
  const [lastSyncDelta, setLastSyncDelta] = useState(0);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const prevLeadCountRef = useRef<number | null>(null);
  const lastSyncTimeRef = useRef<number>(0);
  const isFetchingRef = useRef(false);

  const [activeCategory, setActiveCategory] = useState<CategoryFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilters, setActiveFilters] = useState<Set<QuickFilterKey>>(
    () => new Set()
  );
  const [selectedLeadId, setSelectedLeadId] = useState<string | null>(null);
  const [showMobileDetail, setShowMobileDetail] = useState(false);

  const fetchAllSheets = useCallback(async (bustCache: boolean) => {
    if (isFetchingRef.current) return;

    const hasConfigured = SHEET_SOURCES.some(
      (source) => !isPlaceholderUrl(source.csvUrl)
    );

    if (!hasConfigured) {
      setLeads([]);
      setSheetStatuses(buildInitialStatuses());
      setIsRefreshing(false);
      return;
    }

    isFetchingRef.current = true;
    setIsRefreshing(true);
    setSheetStatuses((prev) =>
      SHEET_SOURCES.map((source) => {
        if (isPlaceholderUrl(source.csvUrl)) {
          return {
            id: source.id,
            label: source.label,
            state: 'unconfigured',
            count: 0,
          };
        }
        const existing = prev.find((s) => s.id === source.id);
        return {
          id: source.id,
          label: source.label,
          state: 'loading',
          count: existing?.count ?? 0,
        };
      })
    );

    const results = await Promise.all(
      SHEET_SOURCES.map(async (source) => {
        if (isPlaceholderUrl(source.csvUrl)) {
          return {
            source,
            leads: [] as Lead[],
            status: {
              id: source.id,
              label: source.label,
              state: 'unconfigured' as const,
              count: 0,
            },
          };
        }

        try {
          const url = bustCache ? buildFreshCsvUrl(source.csvUrl) : source.csvUrl.trim();
          const response = await fetch(url, { cache: 'no-store' });
          if (!response.ok) {
            throw new Error(`HTTP ${response.status} (${response.statusText || 'Fetch failed'})`);
          }
          const csvText = await response.text();
          if (csvText.trim().startsWith('<!DOCTYPE') || csvText.trim().startsWith('<html')) {
            throw new Error(
              'Received HTML instead of CSV. Make sure you selected "Comma-separated values (.csv)" when publishing.'
            );
          }
          const parsedLeads = parseSheetCsv(csvText, source);
          return {
            source,
            leads: parsedLeads,
            status: {
              id: source.id,
              label: source.label,
              state: 'connected' as const,
              count: parsedLeads.length,
            },
          };
        } catch (err) {
          const message =
            err instanceof Error ? err.message : 'Unable to fetch Google Sheet CSV.';
          return {
            source,
            leads: [] as Lead[],
            status: {
              id: source.id,
              label: source.label,
              state: 'error' as const,
              count: 0,
              error: message,
            },
          };
        }
      })
    );

    const mergedLeads = results.flatMap((result) => result.leads);
    setLeads(mergedLeads);
    setSheetStatuses(results.map((result) => result.status));

    if (results.some((result) => result.status.state === 'connected')) {
      const now = Date.now();
      lastSyncTimeRef.current = now;
      setLastSynced(new Date(now));
      if (prevLeadCountRef.current !== null) {
        setLastSyncDelta(mergedLeads.length - prevLeadCountRef.current);
      } else {
        setLastSyncDelta(0);
      }
      prevLeadCountRef.current = mergedLeads.length;
    }
    setIsRefreshing(false);
    isFetchingRef.current = false;
  }, []);

  useEffect(() => {
    if (!isUnlocked) return;
    void fetchAllSheets(true);
  }, [fetchAllSheets, isUnlocked]);

  // Auto-sync when returning to the browser tab so new Google Sheet rows appear automatically
  useEffect(() => {
    if (!isUnlocked) return;
    const SYNC_COOLDOWN_MS = 30_000;
    const handleVisibilityOrFocus = () => {
      if (document.visibilityState !== 'visible') return;
      if (Date.now() - lastSyncTimeRef.current < SYNC_COOLDOWN_MS) return;
      void fetchAllSheets(true);
    };
    window.addEventListener('focus', handleVisibilityOrFocus);
    document.addEventListener('visibilitychange', handleVisibilityOrFocus);
    return () => {
      window.removeEventListener('focus', handleVisibilityOrFocus);
      document.removeEventListener('visibilitychange', handleVisibilityOrFocus);
    };
  }, [fetchAllSheets, isUnlocked]);

  const handleUnlock = useCallback(() => {
    setSessionUnlocked(true);
    setIsUnlocked(true);
  }, []);

  const handleLock = useCallback(() => {
    setSessionUnlocked(false);
    setIsUnlocked(false);
    setLeads([]);
    setLastSynced(null);
    setLastSyncDelta(0);
    setSheetStatuses(buildInitialStatuses());
    prevLeadCountRef.current = null;
    lastSyncTimeRef.current = 0;
    setSelectedLeadId(null);
    setShowMobileDetail(false);
  }, []);

  const categoryLeads = useMemo(() => {
    if (activeCategory === 'all') return leads;
    return leads.filter((lead) => lead.sourceId === activeCategory);
  }, [leads, activeCategory]);

  const filterCounts = useMemo<Record<QuickFilterKey, number>>(
    () => ({
      tier1: categoryLeads.filter((lead) => isTier1(lead.priority)).length,
      websiteNeeded: categoryLeads.filter((lead) => isWebsiteNeeded(lead)).length,
      readyToPitch: categoryLeads.filter((lead) => isReadyToPitch(lead)).length,
    }),
    [categoryLeads]
  );

  const filteredLeads = useMemo(() => {
    return categoryLeads.filter((lead) => {
      if (!matchesSearch(lead, searchQuery)) return false;
      if (activeFilters.has('tier1') && !isTier1(lead.priority)) return false;
      if (activeFilters.has('websiteNeeded') && !isWebsiteNeeded(lead)) return false;
      if (activeFilters.has('readyToPitch') && !isReadyToPitch(lead)) return false;
      return true;
    });
  }, [categoryLeads, searchQuery, activeFilters]);

  // Keep selected lead valid whenever filters or category change
  useEffect(() => {
    if (filteredLeads.length === 0) {
      setSelectedLeadId(null);
      return;
    }
    const stillVisible = filteredLeads.some((lead) => lead.id === selectedLeadId);
    if (!stillVisible) {
      setSelectedLeadId(filteredLeads[0].id);
    }
  }, [filteredLeads, selectedLeadId]);

  const selectedIndex = useMemo(
    () => filteredLeads.findIndex((lead) => lead.id === selectedLeadId),
    [filteredLeads, selectedLeadId]
  );

  const selectedLead = selectedIndex >= 0 ? filteredLeads[selectedIndex] : null;

  const handleSelectCategory = (category: CategoryFilter) => {
    setActiveCategory(category);
    setShowMobileDetail(false);
  };

  const handleSelectLead = (leadId: string) => {
    setSelectedLeadId(leadId);
    setShowMobileDetail(true);
  };

  const handleToggleFilter = (key: QuickFilterKey) => {
    setActiveFilters((prev) => {
      const next = new Set(prev);
      if (next.has(key)) {
        next.delete(key);
      } else {
        next.add(key);
      }
      return next;
    });
  };

  const handleClearFilters = () => {
    setSearchQuery('');
    setActiveFilters(new Set());
  };

  const handlePrev = useCallback(() => {
    if (selectedIndex > 0) {
      setSelectedLeadId(filteredLeads[selectedIndex - 1].id);
    }
  }, [filteredLeads, selectedIndex]);

  const handleNext = useCallback(() => {
    if (selectedIndex >= 0 && selectedIndex < filteredLeads.length - 1) {
      setSelectedLeadId(filteredLeads[selectedIndex + 1].id);
    }
  }, [filteredLeads, selectedIndex]);

  // Quick keyboard navigation when not typing in search
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable)
      ) {
        return;
      }
      if (event.key === 'ArrowDown' || event.key === 'ArrowRight') {
        if (selectedIndex >= 0 && selectedIndex < filteredLeads.length - 1) {
          event.preventDefault();
          handleNext();
        }
      } else if (event.key === 'ArrowUp' || event.key === 'ArrowLeft') {
        if (selectedIndex > 0) {
          event.preventDefault();
          handlePrev();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [filteredLeads.length, handleNext, handlePrev, selectedIndex]);

  const footerStats = useMemo(
    () => ({
      totalAudited: filteredLeads.length,
      tier1Count: filteredLeads.filter((lead) => isTier1(lead.priority)).length,
      websiteNeededCount: filteredLeads.filter((lead) => isWebsiteNeeded(lead)).length,
      notContactedCount: filteredLeads.filter((lead) => isNotContacted(lead)).length,
    }),
    [filteredLeads]
  );

  const isLoadingInitial =
    isRefreshing &&
    leads.length === 0 &&
    sheetStatuses.some((status) => status.state === 'loading');

  const activeCategoryHasNoData = categoryLeads.length === 0;

  if (!isUnlocked) {
    return <AccessGate onUnlock={handleUnlock} />;
  }

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-slate-50 text-slate-900">
      <Header
        sheetStatuses={sheetStatuses}
        lastSynced={lastSynced}
        lastSyncDelta={lastSyncDelta}
        isRefreshing={isRefreshing}
        onRefresh={() => void fetchAllSheets(true)}
        onLock={handleLock}
      />

      <CategoryTabs
        activeCategory={activeCategory}
        onSelectCategory={handleSelectCategory}
        totalCount={leads.length}
        sheetStatuses={sheetStatuses}
      />

      <main className="min-h-0 flex-1 overflow-hidden">
        {isLoadingInitial ? (
          <div className="flex h-full flex-col items-center justify-center gap-3 bg-slate-50 text-slate-600">
            <Loader2 className="h-7 w-7 animate-spin text-teal-700" />
            <p className="text-sm font-medium">Loading live Google Sheets data…</p>
          </div>
        ) : activeCategoryHasNoData ? (
          <EmptyState
            activeCategory={activeCategory}
            sheetStatuses={sheetStatuses}
          />
        ) : (
          <div className="h-full lg:grid lg:grid-cols-[minmax(300px,30%)_1fr]">
            {/* Left Sidebar: Directory List */}
            <div
              className={`h-full min-h-0 ${
                showMobileDetail ? 'hidden lg:block' : 'block'
              }`}
            >
              <LeadSidebar
                leads={filteredLeads}
                selectedLeadId={selectedLeadId}
                onSelectLead={handleSelectLead}
                searchQuery={searchQuery}
                onSearchChange={setSearchQuery}
                activeFilters={activeFilters}
                onToggleFilter={handleToggleFilter}
                onClearFilters={handleClearFilters}
                filterCounts={filterCounts}
                totalInCategory={categoryLeads.length}
              />
            </div>

            {/* Right Main Panel: Single-Lead Spotlight View */}
            <div
              className={`h-full min-h-0 ${
                showMobileDetail ? 'block' : 'hidden lg:block'
              }`}
            >
              {selectedLead ? (
                <LeadDetail
                  lead={selectedLead}
                  currentIndex={selectedIndex}
                  totalCount={filteredLeads.length}
                  onPrev={handlePrev}
                  onNext={handleNext}
                  onBackToList={() => setShowMobileDetail(false)}
                  showCategoryBadge={activeCategory === 'all'}
                />
              ) : (
                <div className="flex h-full items-center justify-center p-6 text-center">
                  <div className="max-w-sm rounded-xl border border-dashed border-slate-300 bg-white p-6">
                    <p className="text-sm font-semibold text-slate-800">
                      No lead matches your current filters
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      Clear your search query or toggle off a quick filter to view lead details.
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </main>

      <SummaryFooter
        totalAudited={footerStats.totalAudited}
        tier1Count={footerStats.tier1Count}
        websiteNeededCount={footerStats.websiteNeededCount}
        notContactedCount={footerStats.notContactedCount}
      />
    </div>
  );
}
