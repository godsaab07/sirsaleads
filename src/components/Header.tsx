import { Building2, Lock, RefreshCw } from 'lucide-react';
import type { SheetStatus } from '../types/lead';

interface HeaderProps {
  sheetStatuses: SheetStatus[];
  lastSynced: Date | null;
  lastSyncDelta: number;
  isRefreshing: boolean;
  onRefresh: () => void;
  onLock: () => void;
}

function formatSyncTime(date: Date | null): string {
  if (!date) return 'Not synced';
  return date.toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function Header({
  sheetStatuses,
  lastSynced,
  lastSyncDelta,
  isRefreshing,
  onRefresh,
  onLock,
}: HeaderProps) {
  const configured = sheetStatuses.filter((s) => s.state !== 'unconfigured');
  const connected = sheetStatuses.filter((s) => s.state === 'connected');
  const errored = sheetStatuses.filter((s) => s.state === 'error');

  let statusText = 'Live';
  let dotClass = 'bg-emerald-500';
  let textClass = 'text-slate-500';

  if (configured.length === 0) {
    statusText = 'Not configured';
    dotClass = 'bg-slate-400';
  } else if (isRefreshing) {
    statusText = 'Syncing…';
    dotClass = 'bg-teal-500 animate-pulse';
    textClass = 'text-teal-700';
  } else if (errored.length > 0 && connected.length === 0) {
    statusText = 'Sync failed';
    dotClass = 'bg-rose-500';
    textClass = 'text-rose-600';
  } else if (connected.length > 0 && connected.length < configured.length) {
    statusText = `${connected.length}/${configured.length} synced`;
    dotClass = 'bg-amber-500';
    textClass = 'text-amber-700';
  } else if (lastSynced) {
    statusText = `Synced ${formatSyncTime(lastSynced)}`;
  }

  return (
    <header className="z-20 border-b border-slate-200/80 bg-white">
      <div className="flex h-14 items-center justify-between gap-3 px-4 lg:px-5">
        {/* Left: Minimal Brand + Quiet Sync Indicator */}
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-teal-700 text-white shadow-sm shadow-teal-900/15">
            <Building2 className="h-4 w-4" />
          </div>
          <div className="flex min-w-0 items-baseline gap-2.5">
            <h1 className="truncate text-[15px] font-bold tracking-[-0.015em] text-slate-900">
              Sirsa Leads
            </h1>
            <span className="hidden text-xs font-medium text-slate-400 sm:inline">
              Sirsa, Haryana
            </span>
          </div>

          <span className="hidden h-4 w-px bg-slate-200 md:inline-block" />

          <div
            className={`hidden items-center gap-1.5 text-xs font-medium md:inline-flex ${textClass}`}
            title={lastSynced ? `Last synced at ${lastSynced.toLocaleTimeString()}` : 'Waiting for first sync'}
          >
            <span className={`h-1.5 w-1.5 rounded-full ${dotClass}`} />
            <span className="tabular-nums">{statusText}</span>
          </div>

          {lastSyncDelta > 0 && !isRefreshing && (
            <span className="hidden rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700 ring-1 ring-emerald-200/70 md:inline-flex">
              +{lastSyncDelta} new
            </span>
          )}
        </div>

        {/* Right: Clean Primary Controls */}
        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={onRefresh}
            disabled={isRefreshing}
            className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 shadow-[0_1px_2px_rgba(15,23,42,0.04)] transition hover:border-teal-600 hover:bg-teal-50/50 hover:text-teal-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${isRefreshing ? 'animate-spin text-teal-700' : 'text-slate-500'}`}
            />
            <span>{isRefreshing ? 'Fetching…' : 'Fetch & Refresh'}</span>
          </button>

          <button
            type="button"
            onClick={onLock}
            title="Lock dashboard"
            aria-label="Lock dashboard"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 shadow-[0_1px_2px_rgba(15,23,42,0.04)] transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600"
          >
            <Lock className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </header>
  );
}
