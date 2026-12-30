import { AlertCircle, CheckCircle2, FileSpreadsheet, RefreshCw } from 'lucide-react';
import { SHEET_SOURCES } from '../config/sheets';
import type { CategoryFilter, SheetStatus } from '../types/lead';

interface EmptyStateProps {
  activeCategory: CategoryFilter;
  sheetStatuses: SheetStatus[];
  onRetry?: () => void;
}

export function EmptyState({
  activeCategory,
  sheetStatuses,
  onRetry,
}: EmptyStateProps) {
  const focusedStatuses =
    activeCategory === 'all'
      ? sheetStatuses
      : sheetStatuses.filter((s) => s.id === activeCategory);

  const hasErrors = focusedStatuses.some((s) => s.state === 'error');
  const activeSourceLabel =
    activeCategory === 'all'
      ? 'Google Sheets'
      : SHEET_SOURCES.find((s) => s.id === activeCategory)?.label ?? 'Google Sheet';

  return (
    <div className="flex h-full items-center justify-center overflow-y-auto bg-[#f6f7f9] p-4 lg:p-8">
      <div className="animate-fade-slide-in w-full max-w-lg rounded-2xl border border-slate-200/80 bg-white p-7 shadow-[0_1px_3px_rgba(15,23,42,0.05)] sm:p-8">
        <div className="flex flex-col items-center text-center">
          <div
            className={`flex h-12 w-12 items-center justify-center rounded-2xl ${
              hasErrors
                ? 'bg-rose-50 text-rose-600 ring-1 ring-rose-200/80'
                : 'bg-teal-50 text-teal-700 ring-1 ring-teal-200/80'
            }`}
          >
            {hasErrors ? (
              <AlertCircle className="h-5 w-5" />
            ) : (
              <FileSpreadsheet className="h-5 w-5" />
            )}
          </div>
          <h2 className="mt-4 text-lg font-bold tracking-tight text-slate-900">
            {hasErrors
              ? `Couldn't load ${activeSourceLabel}`
              : `No leads found in ${activeSourceLabel}`}
          </h2>
          <p className="mt-1.5 text-sm text-slate-500">
            {hasErrors
              ? 'Check your internet connection and verify the published Google Sheet is accessible, then retry.'
              : 'Add lead rows to your published Google Sheet and click Fetch & Refresh.'}
          </p>
        </div>

        <div className="mt-6 divide-y divide-slate-100 rounded-xl border border-slate-200/80 bg-slate-50/50">
          {focusedStatuses.map((status) => (
            <div key={status.id} className="px-4 py-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-semibold text-slate-800">
                  {status.label}
                </span>
                {status.state === 'connected' && (
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    {status.count} leads
                  </span>
                )}
                {status.state === 'error' && (
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-rose-600">
                    <AlertCircle className="h-3.5 w-3.5" />
                    Error
                  </span>
                )}
                {status.state === 'unconfigured' && (
                  <span className="text-xs font-medium text-slate-400">
                    Not configured
                  </span>
                )}
              </div>
              {status.state === 'error' && status.error && (
                <p className="mt-1 text-xs text-rose-600">{status.error}</p>
              )}
            </div>
          ))}
        </div>

        {onRetry && (
          <button
            type="button"
            onClick={onRetry}
            className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-teal-700 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-teal-800"
          >
            <RefreshCw className="h-4 w-4" />
            <span>Retry Fetch</span>
          </button>
        )}
      </div>
    </div>
  );
}
