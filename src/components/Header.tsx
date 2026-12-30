import { Building2, Clock, ExternalLink, RefreshCw } from 'lucide-react';
import { PUBLISHED_SHEET_HTML_URL } from '../config/sheets';
import type { SheetStatus } from '../types/lead';

interface HeaderProps {
  sheetStatuses: SheetStatus[];
  lastSynced: Date | null;
  lastSyncDelta: number;
  isRefreshing: boolean;
  onRefresh: () => void;
}

function formatSyncTime(date: Date | null): string {
  if (!date) return 'Not synced yet';
  return date.toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

export function Header({
  sheetStatuses,
  lastSynced,
  lastSyncDelta,
  isRefreshing,
  onRefresh,
}: HeaderProps) {
  const configured = sheetStatuses.filter((s) => s.state !== 'unconfigured');
  const connected = sheetStatuses.filter((s) => s.state === 'connected');
  const errored = sheetStatuses.filter((s) => s.state === 'error');

  let pillLabel = 'Live Google Sheet Connected';
  let pillClasses = 'bg-emerald-50 text-emerald-700 border border-emerald-200';
  let dotClasses = 'bg-emerald-500';

  if (configured.length === 0) {
    pillLabel = 'Setup Required — Paste CSV URLs';
    pillClasses = 'bg-slate-100 text-slate-600 border border-slate-200';
    dotClasses = 'bg-slate-400';
  } else if (isRefreshing) {
    pillLabel = 'Syncing Google Sheets…';
    pillClasses = 'bg-teal-50 text-teal-700 border border-teal-200';
    dotClasses = 'bg-teal-500 animate-pulse';
  } else if (errored.length > 0 && connected.length === 0) {
    pillLabel = 'Sheet Connection Error';
    pillClasses = 'bg-rose-50 text-rose-700 border border-rose-200';
    dotClasses = 'bg-rose-500';
  } else if (connected.length > 0 && connected.length < configured.length) {
    pillLabel = `Partial Sync (${connected.length}/${configured.length} Connected)`;
    pillClasses = 'bg-amber-50 text-amber-800 border border-amber-200';
    dotClasses = 'bg-amber-500';
  } else if (connected.length < sheetStatuses.length) {
    pillLabel = `Live Google Sheet Connected (${connected.length}/${sheetStatuses.length})`;
  }

  return (
    <header className="sticky top-0 z-20 border-b border-slate-200 bg-white">
      <div className="mx-auto flex flex-wrap items-center justify-between gap-3 px-4 py-3 lg:px-6">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-teal-700 text-white shadow-sm">
              <Building2 className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-sm font-extrabold tracking-wide text-slate-900 sm:text-base">
                SIRSA LEAD VIEWER
              </h1>
              <p className="hidden text-xs text-slate-500 sm:block">
                Read-only meeting &amp; audit reference · Sirsa, Haryana
              </p>
            </div>
          </div>

          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${pillClasses}`}
          >
            <span className={`h-1.5 w-1.5 rounded-full ${dotClasses}`} />
            {pillLabel}
          </span>

          <span className="inline-flex items-center gap-1.5 text-xs text-slate-500">
            <Clock className="h-3.5 w-3.5 text-slate-400" />
            <span>Last synced: {formatSyncTime(lastSynced)}</span>
          </span>

          {lastSyncDelta > 0 && !isRefreshing && (
            <span className="inline-flex items-center rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
              +{lastSyncDelta} new {lastSyncDelta === 1 ? 'row' : 'rows'}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          <a
            href={PUBLISHED_SHEET_HTML_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-600 transition hover:border-teal-600 hover:bg-teal-50/50 hover:text-teal-700 sm:inline-flex"
          >
            <span>View Sheet</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </a>

          <button
            type="button"
            onClick={onRefresh}
            disabled={isRefreshing}
            className="inline-flex items-center gap-2 rounded-lg border border-teal-700 bg-teal-700 px-3.5 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-60 sm:text-sm"
          >
            <RefreshCw className={`h-4 w-4 ${isRefreshing ? 'animate-spin' : ''}`} />
            <span>{isRefreshing ? 'Fetching…' : 'Fetch & Refresh'}</span>
          </button>
        </div>
      </div>
    </header>
  );
}
