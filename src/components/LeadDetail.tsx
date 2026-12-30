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
  Star,
  User,
} from 'lucide-react';
import type { Lead } from '../types/lead';
import {
  BADGE_TONES,
  extractUrlNote,
  formatRating,
  getAdStatusTone,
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
  showCategoryBadge: boolean;
}

function CopyButton({ value, label }: { value: string; label: string }) {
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
      // Clipboard API may be unavailable in insecure contexts
    }
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      title={copied ? 'Copied!' : `Copy ${label}`}
      aria-label={copied ? `${label} copied` : `Copy ${label}`}
      className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-slate-200 bg-white text-slate-500 transition hover:border-teal-600 hover:bg-teal-50 hover:text-teal-700"
    >
      {copied ? (
        <Check className="h-3.5 w-3.5 text-emerald-600" />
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
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${BADGE_TONES[tone]}`}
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
  showCategoryBadge,
}: LeadDetailProps) {
  const websiteUrl = resolveWebsiteUrl(lead.websiteLink);
  const websiteNote = websiteUrl ? extractUrlNote(lead.websiteLink) : '';
  const instagram = resolveInstagramUrl(lead.instagram);
  const canCopyPhone = /\d{6,}/.test(lead.phone.replace(/\s+/g, ''));
  const canCopyEmail = lead.email.includes('@');
  const services = parseServicesList(lead.servicesNeeded);
  const ratingText = formatRating(lead.rating);
  const hasPrev = currentIndex > 0;
  const hasNext = currentIndex < totalCount - 1;

  const displayWebsiteStatus =
    lead.websiteStatus || (websiteUrl ? 'Active Website' : 'Not Checked');
  const displayOutreachStatus = lead.outreachStatus || 'Not Contacted';
  const displayPitchDecision = lead.pitchDecision || 'Not Set';
  const displayPriority = lead.priority || 'Priority Unset';
  const fullLocation = [lead.address, lead.city].filter(Boolean).join(', ');

  return (
    <section className="clean-scrollbar h-full overflow-y-auto bg-slate-50 p-4 lg:p-6">
      {/* Mobile back trigger */}
      <button
        type="button"
        onClick={onBackToList}
        className="mb-3 inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-sm hover:border-teal-600 hover:text-teal-700 lg:hidden"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        <span>Back to Directory</span>
      </button>

      {/* Spotlight Header Card */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0 flex-1">
            {showCategoryBadge && (
              <span className="mb-2 inline-flex items-center rounded-md border border-teal-200 bg-teal-50 px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-teal-700">
                {lead.category}
              </span>
            )}
            <h2 className="text-2xl font-bold tracking-tight text-slate-900">
              {lead.name}
            </h2>
            {(lead.subCategory || lead.priceRange) && (
              <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-slate-600">
                {lead.subCategory && <span>{lead.subCategory}</span>}
                {lead.subCategory && lead.priceRange && (
                  <span className="text-slate-300">•</span>
                )}
                {lead.priceRange && (
                  <span className="font-medium text-slate-700">
                    {lead.priceRange}
                  </span>
                )}
              </p>
            )}
          </div>

          {/* Prev / Next Navigation */}
          <div className="flex items-center gap-2">
            <span className="mr-1 text-xs font-medium text-slate-500">
              {currentIndex + 1} / {totalCount}
            </span>
            <button
              type="button"
              onClick={onPrev}
              disabled={!hasPrev}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 shadow-sm transition hover:border-teal-600 hover:bg-teal-50/50 hover:text-teal-700 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
              <span>Prev</span>
            </button>
            <button
              type="button"
              onClick={onNext}
              disabled={!hasNext}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 shadow-sm transition hover:border-teal-600 hover:bg-teal-50/50 hover:text-teal-700 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <span>Next</span>
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Badge Row */}
        <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3.5">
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
          {lead.address && (
            <span className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-xs text-slate-600">
              <MapPin className="h-3 w-3 text-slate-400" />
              <span>{lead.address}</span>
            </span>
          )}
        </div>
      </div>

      {/* 4-Card 2×2 Grid */}
      <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
        {/* Card 1: CONTACT & LEAD PROFILE */}
        <article className="flex flex-col rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="mb-4 flex items-center gap-2 border-b border-slate-100 pb-3">
            <User className="h-4 w-4 text-teal-700" />
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700">
              Contact &amp; Lead Profile
            </h3>
          </div>

          <dl className="space-y-3.5 text-sm">
            <div>
              <dt className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                Director / Lead Name
              </dt>
              <dd className="mt-0.5 font-medium text-slate-900">
                {lead.leadName || 'Not listed'}
              </dd>
            </div>

            <div>
              <dt className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                Phone
              </dt>
              <dd className="mt-0.5 flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 font-medium text-slate-900">
                  <Phone className="h-3.5 w-3.5 text-slate-400" />
                  <span>{lead.phone || 'Not listed'}</span>
                </span>
                {canCopyPhone && <CopyButton value={lead.phone} label="phone number" />}
              </dd>
            </div>

            <div>
              <dt className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                Email
              </dt>
              <dd className="mt-0.5 flex items-center justify-between gap-2">
                <span className="inline-flex min-w-0 items-center gap-1.5 text-slate-800">
                  <Mail className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                  <span className="truncate">{lead.email || 'Not listed'}</span>
                </span>
                {canCopyEmail && <CopyButton value={lead.email} label="email address" />}
              </dd>
            </div>

            <div>
              <dt className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                Full Address &amp; City
              </dt>
              <dd className="mt-0.5 flex items-start gap-1.5 text-slate-700">
                <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" />
                <span>{fullLocation || 'Sirsa, Haryana'}</span>
              </dd>
            </div>

            <div>
              <dt className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                Google Rating &amp; Reviews
              </dt>
              <dd className="mt-1 flex flex-wrap items-center gap-2">
                {ratingText ? (
                  <span className="inline-flex items-center gap-1 rounded-md border border-amber-200 bg-amber-50 px-2 py-0.5 text-xs font-semibold text-amber-800">
                    <Star className="h-3.5 w-3.5 fill-amber-500 text-amber-500" />
                    <span>{ratingText}</span>
                  </span>
                ) : (
                  <StatusPill label="No rating" tone="slate" />
                )}
                <span className="text-xs font-medium text-slate-600">
                  {lead.reviews
                    ? /review/i.test(lead.reviews)
                      ? lead.reviews
                      : `${lead.reviews} reviews`
                    : 'Review count not listed'}
                </span>
              </dd>
            </div>
          </dl>
        </article>

        {/* Card 2: DIGITAL AUDIT & GAPS */}
        <article className="flex flex-col rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="mb-4 flex items-center gap-2 border-b border-slate-100 pb-3">
            <Globe className="h-4 w-4 text-teal-700" />
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700">
              Digital Audit &amp; Gaps
            </h3>
          </div>

          <dl className="space-y-3.5 text-sm">
            <div>
              <dt className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                Website
              </dt>
              <dd className="mt-1 flex flex-wrap items-center justify-between gap-2">
                {websiteUrl ? (
                  <div className="flex min-w-0 flex-wrap items-center gap-1.5">
                    <a
                      href={websiteUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex max-w-full items-center gap-1.5 font-medium text-teal-700 hover:underline"
                    >
                      <span className="truncate">
                        {websiteUrl.replace(/^https?:\/\//i, '').replace(/\/$/, '')}
                      </span>
                      <ExternalLink className="h-3.5 w-3.5 shrink-0" />
                    </a>
                    {websiteNote && (
                      <span className="text-xs text-slate-500">{websiteNote}</span>
                    )}
                  </div>
                ) : (
                  <span className="text-xs text-slate-500">
                    {lead.websiteLink || 'No website URL listed'}
                  </span>
                )}
                <StatusPill
                  label={displayWebsiteStatus}
                  tone={getWebsiteStatusTone(displayWebsiteStatus)}
                />
              </dd>
            </div>

            <div>
              <dt className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                Instagram
              </dt>
              <dd className="mt-1 flex flex-wrap items-center gap-2">
                {instagram.url ? (
                  <div className="flex min-w-0 flex-wrap items-center gap-1.5">
                    <a
                      href={instagram.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex max-w-full items-center gap-1.5 font-medium text-teal-700 hover:underline"
                    >
                      <Instagram className="h-3.5 w-3.5 shrink-0" />
                      <span className="truncate">{instagram.label}</span>
                      <ExternalLink className="h-3.5 w-3.5 shrink-0" />
                    </a>
                    {instagram.note && (
                      <span className="text-xs text-slate-500">{instagram.note}</span>
                    )}
                  </div>
                ) : (
                  <StatusPill
                    label={instagram.label || 'Check Manually'}
                    tone="slate"
                  />
                )}
              </dd>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <dt className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                  Meta Ad Library
                </dt>
                <dd className="mt-1">
                  <StatusPill
                    label={lead.metaAdsStatus || 'Not Checked'}
                    tone={getAdStatusTone(lead.metaAdsStatus)}
                  />
                </dd>
              </div>

              <div>
                <dt className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                  Google Search Ads
                </dt>
                <dd className="mt-1">
                  <StatusPill
                    label={lead.googleAdsStatus || 'Not Checked'}
                    tone={getAdStatusTone(lead.googleAdsStatus)}
                  />
                </dd>
              </div>
            </div>

            <div>
              <dt className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                Socials &amp; Ads Note
              </dt>
              <dd className="mt-1 flex items-start gap-1.5 text-slate-700">
                <Megaphone className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" />
                <span className="whitespace-pre-line leading-relaxed">
                  {lead.socialsAdsNote || 'No additional socials or ads note recorded.'}
                </span>
              </dd>
            </div>
          </dl>
        </article>

        {/* Card 3: PITCH STRATEGY & SERVICES */}
        <article className="flex flex-col rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="mb-4 flex items-center gap-2 border-b border-slate-100 pb-3">
            <Lightbulb className="h-4 w-4 text-teal-700" />
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700">
              Pitch Strategy &amp; Services
            </h3>
          </div>

          <dl className="space-y-3.5 text-sm">
            <div>
              <dt className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                Pitch Decision
              </dt>
              <dd className="mt-1">
                <StatusPill
                  label={displayPitchDecision}
                  tone={getPitchDecisionTone(lead.pitchDecision)}
                />
              </dd>
            </div>

            <div>
              <dt className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                Digital Gaps &amp; Pitch Hook
              </dt>
              <dd className="mt-1 whitespace-pre-line leading-relaxed text-slate-700">
                {lead.gapsAngle || 'No digital gaps or pitch hook documented yet.'}
              </dd>
            </div>

            <div>
              <dt className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                Proposed Services
              </dt>
              <dd className="mt-1.5">
                {services.length > 0 ? (
                  <div className="flex flex-wrap gap-1.5">
                    {services.map((service, idx) => (
                      <span
                        key={`${service}-${idx}`}
                        className="inline-flex items-center rounded-md border border-teal-200 bg-teal-50/70 px-2.5 py-1 text-xs font-medium text-teal-800"
                      >
                        {service}
                      </span>
                    ))}
                  </div>
                ) : (
                  <span className="text-xs text-slate-500">
                    No proposed services listed yet.
                  </span>
                )}
              </dd>
            </div>
          </dl>
        </article>

        {/* Card 4: OUTREACH & VISIT NOTES */}
        <article className="flex flex-col rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="mb-4 flex items-center gap-2 border-b border-slate-100 pb-3">
            <ClipboardList className="h-4 w-4 text-teal-700" />
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700">
              Outreach &amp; Visit Notes
            </h3>
          </div>

          <dl className="space-y-3.5 text-sm">
            <div>
              <dt className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                Outreach Status
              </dt>
              <dd className="mt-1">
                <StatusPill
                  label={displayOutreachStatus}
                  tone={getOutreachTone(displayOutreachStatus)}
                />
              </dd>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <dt className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                  Contact Date
                </dt>
                <dd className="mt-1 flex items-center gap-1.5 text-slate-700">
                  <Calendar className="h-3.5 w-3.5 text-slate-400" />
                  <span>{lead.contactDate || '—'}</span>
                </dd>
              </div>

              <div>
                <dt className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                  Next Follow-Up Date
                </dt>
                <dd className="mt-1 flex items-center gap-1.5 text-slate-700">
                  <Calendar className="h-3.5 w-3.5 text-slate-400" />
                  <span>{lead.followUpDate || '—'}</span>
                </dd>
              </div>
            </div>

            <div>
              <dt className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                Action Items / Notes
              </dt>
              <dd className="mt-1 rounded-lg border border-slate-200 bg-slate-50 p-3 text-sm leading-relaxed text-slate-700 whitespace-pre-line">
                {lead.notes || 'No visit notes recorded yet.'}
              </dd>
            </div>
          </dl>
        </article>
      </div>
    </section>
  );
}
