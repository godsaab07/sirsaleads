import { AlertCircle, CheckCircle2, FileSpreadsheet, Link2 } from 'lucide-react';
import { SHEET_SOURCES } from '../config/sheets';
import type { CategoryFilter, SheetStatus } from '../types/lead';

interface EmptyStateProps {
  activeCategory: CategoryFilter;
  sheetStatuses: SheetStatus[];
}

export function EmptyState({ activeCategory, sheetStatuses }: EmptyStateProps) {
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
    <div className="flex h-full items-center justify-center overflow-y-auto bg-slate-50 p-4 lg:p-8">
      <div className="w-full max-w-2xl rounded-xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="flex items-start gap-3.5">
          <div
            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${
              hasErrors
                ? 'border border-rose-200 bg-rose-50 text-rose-700'
                : 'border border-teal-200 bg-teal-50 text-teal-700'
            }`}
          >
            {hasErrors ? (
              <AlertCircle className="h-5 w-5" />
            ) : (
              <FileSpreadsheet className="h-5 w-5" />
            )}
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              {hasErrors
                ? `Could not load ${activeSourceLabel}`
                : `Connect your ${activeSourceLabel} CSV`}
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              {hasErrors
                ? 'Verify that each published link ends with output=csv and is accessible publicly, then click Refresh from Sheet.'
                : 'This viewer uses live read-only Google Sheets CSV data with zero mock leads. Paste your Publish-to-Web CSV URLs into src/config/sheets.ts to load leads.'}
            </p>
          </div>
        </div>

        {/* Source Status List */}
        <div className="mt-6 space-y-2.5">
          {focusedStatuses.map((status) => {
            const placeholder =
              SHEET_SOURCES.find((s) => s.id === status.id)?.csvUrl ?? '';
            return (
              <div
                key={status.id}
                className="rounded-lg border border-slate-200 bg-slate-50 p-3.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Link2 className="h-4 w-4 text-slate-400" />
                    <span className="text-sm font-semibold text-slate-900">
                      {status.label}
                    </span>
                    <span className="rounded bg-white px-1.5 py-0.5 font-mono text-[11px] text-slate-500 border border-slate-200">
                      id: &apos;{status.id}&apos;
                    </span>
                  </div>

                  {status.state === 'connected' && (
                    <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Connected ({status.count})
                    </span>
                  )}
                  {status.state === 'error' && (
                    <span className="inline-flex items-center gap-1 rounded-full border border-rose-200 bg-rose-50 px-2.5 py-0.5 text-xs font-medium text-rose-700">
                      <AlertCircle className="h-3.5 w-3.5" />
                      Error
                    </span>
                  )}
                  {status.state === 'unconfigured' && (
                    <span className="inline-flex items-center rounded-full border border-slate-200 bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600">
                      URL Needed
                    </span>
                  )}
                </div>

                {status.state === 'unconfigured' && (
                  <p className="mt-2 truncate font-mono text-xs text-slate-500">
                    csvUrl: &apos;{placeholder}&apos;
                  </p>
                )}
                {status.state === 'error' && status.error && (
                  <p className="mt-2 text-xs text-rose-700">{status.error}</p>
                )}
              </div>
            );
          })}
        </div>

        {/* Setup Steps */}
        <div className="mt-6 rounded-lg border border-slate-200 bg-slate-50/70 p-4">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600">
            How to connect a Google Sheet tab
          </h3>
          <ol className="mt-2.5 list-decimal space-y-1.5 pl-5 text-xs leading-relaxed text-slate-600 sm:text-sm">
            <li>
              In Google Sheets, open <strong>File → Share → Publish to web</strong>.
            </li>
            <li>
              Choose the specific business tab, select{' '}
              <strong>Comma-separated values (.csv)</strong>, and click{' '}
              <strong>Publish</strong>.
            </li>
            <li>
              Paste the generated URL into{' '}
              <code className="rounded bg-white px-1.5 py-0.5 font-mono text-xs text-teal-700 border border-slate-200">
                src/config/sheets.ts
              </code>{' '}
              and click <strong>Refresh from Sheet</strong>.
            </li>
          </ol>
          <p className="mt-3 text-xs text-slate-500">
            Banner rows, KPI summary rows, and an empty Column A are automatically skipped — the parser detects the first row containing{' '}
            <span className="font-medium text-slate-700">Clinic Name</span>,{' '}
            <span className="font-medium text-slate-700">Venue Name</span>,{' '}
            <span className="font-medium text-slate-700">Institute Name</span>, or{' '}
            <span className="font-medium text-slate-700">Business Name</span>.
          </p>
        </div>
      </div>
    </div>
  );
}
