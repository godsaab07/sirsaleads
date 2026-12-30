import { useState, type FormEvent } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Building2,
  Eye,
  EyeOff,
  Lock,
  ShieldCheck,
} from 'lucide-react';
import { verifyAccessKey } from '../config/auth';

interface AccessGateProps {
  onUnlock: () => void;
}

export function AccessGate({ onUnlock }: AccessGateProps) {
  const [keyInput, setKeyInput] = useState('');
  const [showKey, setShowKey] = useState(false);
  const [error, setError] = useState('');
  const [shakeTick, setShakeTick] = useState(0);
  const [isChecking, setIsChecking] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!keyInput.trim()) {
      setError('Enter your access key to continue.');
      setShakeTick((n) => n + 1);
      return;
    }

    setIsChecking(true);
    setError('');

    const isValid = await verifyAccessKey(keyInput);
    if (isValid) {
      onUnlock();
    } else {
      setError('Incorrect access key. Please try again.');
      setShakeTick((n) => n + 1);
      setKeyInput('');
    }
    setIsChecking(false);
  };

  return (
    <div className="ambient-gate-bg flex min-h-screen flex-col items-center justify-center px-4 py-10">
      <div
        key={shakeTick}
        className={`w-full max-w-[400px] rounded-2xl border border-slate-200/80 bg-white p-8 shadow-[0_10px_40px_-15px_rgba(15,23,42,0.12)] sm:p-9 ${
          error ? 'animate-gentle-shake' : 'animate-fade-slide-in'
        }`}
      >
        {/* Brand Identity */}
        <div className="flex flex-col items-center text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-teal-600 to-teal-800 text-white shadow-md shadow-teal-900/15">
            <Building2 className="h-6 w-6" />
          </div>

          <h1 className="mt-5 text-xl font-bold tracking-[-0.02em] text-slate-900">
            Sirsa Leads
          </h1>
          <p className="mt-1.5 text-sm text-slate-500">
            Enter your access key to open the audit dashboard.
          </p>
        </div>

        {/* Form */}
        <form onSubmit={(e) => void handleSubmit(e)} className="mt-7 space-y-4">
          <div>
            <label
              htmlFor="access-key-input"
              className="mb-2 flex items-center gap-1.5 text-xs font-medium text-slate-600"
            >
              <Lock className="h-3.5 w-3.5 text-slate-400" />
              <span>Access key</span>
            </label>
            <div className="relative">
              <input
                id="access-key-input"
                type={showKey ? 'text' : 'password'}
                value={keyInput}
                onChange={(e) => {
                  setKeyInput(e.target.value);
                  if (error) setError('');
                }}
                placeholder="••••••••"
                autoComplete="current-password"
                autoFocus
                className={`w-full rounded-xl border bg-slate-50/70 px-4 py-3 pr-11 text-sm font-medium text-slate-900 placeholder:text-slate-400 transition focus:bg-white focus:outline-none focus:ring-4 ${
                  error
                    ? 'border-rose-300 focus:border-rose-500 focus:ring-rose-500/10'
                    : 'border-slate-200 focus:border-teal-600 focus:ring-teal-600/10'
                }`}
              />
              <button
                type="button"
                onClick={() => setShowKey((prev) => !prev)}
                aria-label={showKey ? 'Hide access key' : 'Show access key'}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
              >
                {showKey ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>

          {error && (
            <div
              role="alert"
              className="flex items-center gap-2 rounded-xl border border-rose-200/80 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700"
            >
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={isChecking}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-teal-700 px-4 py-3 text-sm font-semibold text-white shadow-sm shadow-teal-900/15 transition hover:bg-teal-800 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
          >
            <span>{isChecking ? 'Verifying…' : 'Continue'}</span>
            {!isChecking && <ArrowRight className="h-4 w-4" />}
          </button>
        </form>

        {/* Subtle Footer */}
        <div className="mt-7 flex items-center justify-center gap-1.5 border-t border-slate-100 pt-5 text-xs text-slate-400">
          <ShieldCheck className="h-3.5 w-3.5 text-teal-600/80" />
          <span>Sirsa, Haryana · Private Lead Viewer</span>
        </div>
      </div>
    </div>
  );
}
