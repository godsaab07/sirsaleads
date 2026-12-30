import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Calendar,
  Check,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  Copy,
  ExternalLink,
  Globe,
  Instagram,
  Lightbulb,
  Mail,
  MapPin,
  Megaphone,
  Phone,
  Sparkles,
  Star,
  User,
} from 'lucide-react';
import type { Lead } from '../types/lead';
import {
  BADGE_TONES,
  buildDialablePhone,
  extractPrimaryPhone,
  extractUrlNote,
  formatRating,
  getAdStatusTone,
  getCategoryAccentClasses,
  getOutreachTone,
  getPitchDecisionTone,
  getPriorityTone,
  getWebsiteStatusTone,
  parseServicesList,
  resolveInstagramUrl,
  resolveWebsiteUrl,
} from '../utils/leadHelpers';

interface LeadDetailProps {
  lead: Lead;
  currentIndex: number;
  totalCount: number;
  onPrev: () => void;
  onNext: () => void;
  onBackToList: () => void;
}

function CopyIconButton({ value, label }: { value: string; label: string }) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setCopied(false);
  }, [value]);

  const handleCopy = async () => {
    if (!value) return;
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard API may be unavailable
    }
  };

  return (
    <button
      type="button"
      onClick={() => void handleCopy()}
      title={copied ? 'Copied!' : `Copy ${label}`}
      aria-label={copied ? `${label} copied` : `Copy ${label}`}
      className={`inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md border transition ${
        copied
          ? 'border-emerald-200 bg-emerald-50 text-emerald-600'
          : 'border-slate-200 bg-white text-slate-400 hover:border-teal-600 hover:bg-teal-50 hover:text-teal-700'
      }`}
    >
      {copied ? (
        <Check className="h-3.5 w-3.5" />
      ) : (
        <Copy className="h-3.5 w-3.5" />
      )}
    </button>
  );
}

function StatusPill({
  label,
  tone,
}: {
  label: string;
  tone: keyof typeof BADGE_TONES;
}) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium leading-5 ${BADGE_TONES[tone]}`}
    >
      {label}
    </span>
  );
}

export function LeadDetail({
  lead,
  currentIndex,
  totalCount,
  onPrev,
  onNext,
  onBackToList,
}: LeadDetailProps) {
  const [copiedActionPhone, setCopiedActionPhone] = useState(false);
  useEffect(() => {
    setCopiedActionPhone(false);
  }, [lead.id]);

  const websiteUrl = resolveWebsiteUrl(lead.websiteLink);
  const websiteNote = websiteUrl ? extractUrlNote(lead.websiteLink) : '';
  const instagram = resolveInstagramUrl(lead.instagram);
  const dialablePhone = buildDialablePhone(lead.phone);
  const primaryPhone = extractPrimaryPhone(lead.phone);
  const canCopyPhone = /\d{6,}/.test(lead.phone.replace(/\s+/g, ''));
  const canCopyEmail = lead.email.includes('@');
  const services = parseServicesList(lead.servicesNeeded);
  const ratingText = formatRating(lead.rating);
  const accent = getCategoryAccentClasses(lead.sourceId);

  const hasPrev = currentIndex > 0;
  const hasNext = currentIndex < totalCount - 1;

  const displayWebsiteStatus =
    lead.websiteStatus || (websiteUrl ? 'Active Website' : 'Not Checked');
  const displayOutreachStatus = lead.outreachStatus || 'Not Contacted';
  const displayPitchDecision = lead.pitchDecision || 'Not Set';
  const displayPriority = lead.priority || 'Priority Unset';
  const fullLocation = [lead.address, lead.city].filter(Boolean).join(', ');

  const handleCopyActionPhone = async () => {
    const value = primaryPhone || lead.phone;
    if (!value) return;
    try {
      await navigator.clipboard.writeText(value);
      setCopiedActionPhone(true);
      window.setTimeout(() => setCopiedActionPhone(false), 1800);
    } catch {
      // ignore
    }
  };

  return (
    <section className="clean-scrollbar h-full overflow-y-auto bg-[#f6f7f9] p-4 sm:p-6 lg:p-7">
      <div
        key={lead.id}
        className="animate-fade-slide-in mx-auto max-w-5xl space-y-5"
      >
        {/* Mobile Back Button */}
        <button
          type="button"
          onClick={onBackToList}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-sm hover:border-teal-600 hover:text-teal-700 lg:hidden"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to leads</span>
        </button>

        {/* HERO SPOTLIGHT CARD */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_1px_3px_rgba(15,23,42,0.04)] sm:p-6">
          {/* Top Breadcrumb + Navigation */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span
              className={`inline-flex items-center rounded-md px-2 py-0.5 text-[11px] font-semibold ${accent.chip}`}
            >
              {lead.category}
            </span>

            <div className="flex items-center gap-1.5">
              <span className="mr-1.5 text-xs font-medium tabular-nums text-slate-400">
                {currentIndex + 1} of {totalCount}
              </span>
              <button
                type="button"
                onClick={onPrev}
                disabled={!hasPrev}
                aria-label="Previous lead"
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900 disabled:cursor-not-allowed disabled:opacity-35"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={onNext}
                disabled={!hasNext}
                aria-label="Next lead"
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900 disabled:cursor-not-allowed disabled:opacity-35"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Business Title & Rating */}
          <div className="mt-4 flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
            <div className="min-w-0 flex-1">
              <h2 className="text-2xl font-bold tracking-[-0.025em] text-slate-900 sm:text-[26px] sm:leading-tight">
                {lead.name}
              </h2>
              <div className="mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-sm text-slate-500">
                {lead.subCategory && (
                  <span className="font-medium text-slate-600">
                    {lead.subCategory}
                  </span>
                )}
                {lead.subCategory && lead.priceRange && (
                  <span className="text-slate-300">•</span>
                )}
                {lead.priceRange && <span>{lead.priceRange}</span>}
                {(lead.subCategory || lead.priceRange) && lead.address && (
                  <span className="text-slate-300">•</span>
                )}
                {lead.address && (
                  <span className="inline-flex items-center gap-1 text-slate-500">
                    <MapPin className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                    <span className="truncate max-w-[320px]">{lead.address}</span>
                  </span>
                )}
              </div>
            </div>

            {/* Highlighted Google Rating Block */}
            {ratingText && (
              <div className="inline-flex shrink-0 items-center gap-2.5 rounded-xl border border-amber-200/70 bg-amber-50/70 px-3.5 py-2">
                <Star className="h-5 w-5 fill-amber-400 text-amber-400" />
                <div>
                  <p className="text-lg font-bold leading-none tabular-nums text-slate-900">
                    {ratingText}
                  </p>
                  <p className="mt-0.5 text-[11px] font-medium tabular-nums text-amber-800/80">
                    {lead.reviews
                      ? /review/i.test(lead.reviews)
                        ? lead.reviews
                        : `${lead.reviews} reviews`
                      : 'Google rating'}
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Status Summary + Quick Actions */}
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
            <div className="flex flex-wrap items-center gap-2">
              <StatusPill
                label={displayPriority}
                tone={getPriorityTone(lead.priority)}
              />
              <StatusPill
                label={displayPitchDecision}
                tone={getPitchDecisionTone(lead.pitchDecision)}
              />
              <StatusPill
                label={displayOutreachStatus}
                tone={getOutreachTone(displayOutreachStatus)}
              />
            </div>

            {/* Quick Read-Only Links & Copy */}
            <div className="flex flex-wrap items-center gap-2">
              {dialablePhone && (
                <a
                  href={`tel:${dialablePhone}`}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-teal-700 px-3 py-1.5 text-xs font-semibold text-white shadow-sm transition hover:bg-teal-800"
                >
                  <Phone className="h-3.5 w-3.5" />
                  <span>Call</span>
                </a>
              )}
              {canCopyPhone && (
                <button
                  type="button"
                  onClick={() => void handleCopyActionPhone()}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-teal-600 hover:bg-teal-50/50 hover:text-teal-700"
                >
                  {copiedActionPhone ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-600" />
                      <span className="text-emerald-700">Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5 text-slate-400" />
                      <span>Copy Phone</span>
                    </>
                  )}
                </button>
              )}
              {websiteUrl && (
                <a
                  href={websiteUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-teal-600 hover:bg-teal-50/50 hover:text-teal-700"
                >
                  <Globe className="h-3.5 w-3.5 text-slate-400" />
                  <span>Website</span>
                  <ExternalLink className="h-3 w-3 text-slate-400" />
                </a>
              )}
              {instagram.url && (
                <a
                  href={instagram.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-teal-600 hover:bg-teal-50/50 hover:text-teal-700"
                >
                  <Instagram className="h-3.5 w-3.5 text-slate-400" />
                  <span>Instagram</span>
                  <ExternalLink className="h-3 w-3 text-slate-400" />
                </a>
              )}
            </div>
          </div>
        </div>

        {/* ASYMMETRIC 2-COLUMN WORKSPACE */}
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1.3fr_1fr]">
          {/* LEFT (PRIMARY): Pitch Strategy + Outreach Log */}
          <div className="space-y-5">
            {/* Pitch Strategy & Angle */}
            <article className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_1px_3px_rgba(15,23,42,0.04)] sm:p-6">
              <div className="flex items-center gap-2">
                <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-teal-50 text-teal-700">
                  <Lightbulb className="h-4 w-4" />
                </div>
                <h3 className="text-sm font-bold text-slate-900">
                  Pitch Strategy &amp; Angle
                </h3>
              </div>

              <div className="mt-4 rounded-xl border border-teal-100 bg-teal-50/40 p-4">
                <p className="mb-1.5 text-xs font-semibold text-teal-800">
                  Digital gaps &amp; pitch hook
                </p>
                <p className="whitespace-pre-line text-sm leading-relaxed text-slate-700">
                  {lead.gapsAngle || 'No digital gaps or pitch hook documented yet.'}
                </p>
              </div>

              <div className="mt-4">
                <p className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
                  <Sparkles className="h-3.5 w-3.5 text-teal-600" />
                  <span>Proposed services</span>
                </p>
                {services.length > 0 ? (
                  <div className="mt-2 flex flex-wrap gap-2">
                    {services.map((service, idx) => (
                      <span
                        key={`${service}-${idx}`}
                        className="inline-flex items-center rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700"
                      >
                        {service}
                      </span>
                    ))}
                  </div>
                ) : (
                  <p className="mt-1.5 text-xs text-slate-400">
                    No proposed services listed yet.
                  </p>
                )}
              </div>
            </article>

            {/* Outreach & Visit Notes */}
            <article className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_1px_3px_rgba(15,23,42,0.04)] sm:p-6">
              <div className="flex items-center gap-2">
                <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-slate-100 text-slate-600">
                  <ClipboardList className="h-4 w-4" />
                </div>
                <h3 className="text-sm font-bold text-slate-900">
                  Outreach &amp; Visit Notes
                </h3>
              </div>

              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3">
                  <p className="text-[11px] font-medium text-slate-500">Status</p>
                  <div className="mt-1.5">
                    <StatusPill
                      label={displayOutreachStatus}
                      tone={getOutreachTone(displayOutreachStatus)}
                    />
                  </div>
                </div>
                <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3">
                  <p className="text-[11px] font-medium text-slate-500">
                    Contact date
                  </p>
                  <p className="mt-1.5 flex items-center gap-1.5 text-sm font-semibold text-slate-800">
                    <Calendar className="h-3.5 w-3.5 text-slate-400" />
                    <span>{lead.contactDate || '—'}</span>
                  </p>
                </div>
                <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3">
                  <p className="text-[11px] font-medium text-slate-500">
                    Next follow-up
                  </p>
                  <p className="mt-1.5 flex items-center gap-1.5 text-sm font-semibold text-slate-800">
                    <Calendar className="h-3.5 w-3.5 text-slate-400" />
                    <span>{lead.followUpDate || '—'}</span>
                  </p>
                </div>
              </div>

              <div className="mt-4">
                <p className="mb-1.5 text-xs font-medium text-slate-500">
                  Action items &amp; notes
                </p>
                <div className="whitespace-pre-line rounded-xl border border-slate-100 bg-slate-50/80 p-3.5 text-sm leading-relaxed text-slate-700">
                  {lead.notes || 'No visit notes recorded yet.'}
                </div>
              </div>
            </article>
          </div>

          {/* RIGHT (SECONDARY): Contact Profile + Digital Footprint */}
          <div className="space-y-5">
            {/* Contact & Location */}
            <article className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_1px_3px_rgba(15,23,42,0.04)] sm:p-6">
              <div className="flex items-center gap-2">
                <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-slate-100 text-slate-600">
                  <User className="h-4 w-4" />
                </div>
                <h3 className="text-sm font-bold text-slate-900">
                  Contact &amp; Location
                </h3>
              </div>

              <dl className="mt-4 divide-y divide-slate-100 text-sm">
                <div className="pb-3">
                  <dt className="text-xs font-medium text-slate-400">
                    Director / Owner
                  </dt>
                  <dd className="mt-0.5 font-semibold text-slate-900">
                    {lead.leadName || 'Not listed'}
                  </dd>
                </div>

                <div className="flex items-center justify-between gap-2 py-3">
                  <div className="min-w-0">
                    <dt className="text-xs font-medium text-slate-400">Phone</dt>
                    <dd className="mt-0.5 flex items-center gap-1.5 font-medium text-slate-900">
                      <Phone className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                      <span className="break-words">{lead.phone || 'Not listed'}</span>
                    </dd>
                  </div>
                  {canCopyPhone && (
                    <CopyIconButton
                      value={primaryPhone || lead.phone}
                      label="phone number"
                    />
                  )}
                </div>

                <div className="flex items-center justify-between gap-2 py-3">
                  <div className="min-w-0">
                    <dt className="text-xs font-medium text-slate-400">Email</dt>
                    <dd className="mt-0.5 flex items-center gap-1.5 text-slate-800">
                      <Mail className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                      <span className="truncate">{lead.email || 'Not listed'}</span>
                    </dd>
                  </div>
                  {canCopyEmail && (
                    <CopyIconButton value={lead.email} label="email address" />
                  )}
                </div>

                <div className="pt-3">
                  <dt className="text-xs font-medium text-slate-400">Address</dt>
                  <dd className="mt-0.5 flex items-start gap-1.5 leading-relaxed text-slate-700">
                    <MapPin className="mt-1 h-3.5 w-3.5 shrink-0 text-slate-400" />
                    <span>{fullLocation || 'Sirsa, Haryana'}</span>
                  </dd>
                </div>
              </dl>
            </article>

            {/* Digital Footprint Checklist */}
            <article className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_1px_3px_rgba(15,23,42,0.04)] sm:p-6">
              <div className="flex items-center gap-2">
                <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-slate-100 text-slate-600">
                  <Globe className="h-4 w-4" />
                </div>
                <h3 className="text-sm font-bold text-slate-900">
                  Digital Footprint
                </h3>
              </div>

              <dl className="mt-4 divide-y divide-slate-100 text-sm">
                <div className="pb-3">
                  <div className="flex items-center justify-between gap-2">
                    <dt className="text-xs font-medium text-slate-500">Website</dt>
                    <StatusPill
                      label={displayWebsiteStatus}
                      tone={getWebsiteStatusTone(displayWebsiteStatus)}
                    />
                  </div>
                  <dd className="mt-1.5">
                    {websiteUrl ? (
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                        <a
                          href={websiteUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex max-w-full items-center gap-1 font-medium text-teal-700 hover:underline"
                        >
                          <span className="truncate">
                            {websiteUrl
                              .replace(/^https?:\/\//i, '')
                              .replace(/\/$/, '')}
                          </span>
                          <ExternalLink className="h-3.5 w-3.5 shrink-0" />
                        </a>
                        {websiteNote && (
                          <span className="text-xs text-slate-400">
                            {websiteNote}
                          </span>
                        )}
                      </div>
                    ) : (
                      <p className="text-xs text-slate-500">
                        {lead.websiteLink || 'No website URL listed'}
                      </p>
                    )}
                  </dd>
                </div>

                <div className="py-3">
                  <div className="flex items-center justify-between gap-2">
                    <dt className="text-xs font-medium text-slate-500">Instagram</dt>
                    {!instagram.url && (
                      <StatusPill
                        label={instagram.label || 'Check Manually'}
                        tone="slate"
                      />
                    )}
                  </div>
                  {instagram.url && (
                    <dd className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-0.5">
                      <a
                        href={instagram.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex max-w-full items-center gap-1 font-medium text-teal-700 hover:underline"
                      >
                        <Instagram className="h-3.5 w-3.5 shrink-0" />
                        <span className="truncate">{instagram.label}</span>
                        <ExternalLink className="h-3.5 w-3.5 shrink-0" />
                      </a>
                      {instagram.note && (
                        <span className="text-xs text-slate-400">
                          {instagram.note}
                        </span>
                      )}
                    </dd>
                  )}
                </div>

                <div className="flex items-center justify-between gap-2 py-3">
                  <dt className="text-xs font-medium text-slate-500">
                    Meta Ad Library
                  </dt>
                  <StatusPill
                    label={lead.metaAdsStatus || 'Not Checked'}
                    tone={getAdStatusTone(lead.metaAdsStatus)}
                  />
                </div>

                <div className="flex items-center justify-between gap-2 py-3">
                  <dt className="text-xs font-medium text-slate-500">
                    Google Search Ads
                  </dt>
                  <StatusPill
                    label={lead.googleAdsStatus || 'Not Checked'}
                    tone={getAdStatusTone(lead.googleAdsStatus)}
                  />
                </div>

                <div className="pt-3">
                  <dt className="flex items-center gap-1.5 text-xs font-medium text-slate-400">
                    <Megaphone className="h-3.5 w-3.5" />
                    <span>Socials &amp; ads note</span>
                  </dt>
                  <dd className="mt-1.5 whitespace-pre-line text-xs leading-relaxed text-slate-600">
                    {lead.socialsAdsNote ||
                      'No additional socials or ads note recorded.'}
                  </dd>
                </div>
              </dl>
            </article>
          </div>
        </div>
      </div>
    </section>
  );
}
