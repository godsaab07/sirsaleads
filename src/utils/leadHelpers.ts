import type { Lead } from '../types/lead';

export type Tone = 'amber' | 'rose' | 'emerald' | 'slate' | 'teal';

export const BADGE_TONES: Record<Tone, string> = {
  amber: 'bg-amber-50 text-amber-800 border border-amber-200',
  rose: 'bg-rose-50 text-rose-700 border border-rose-200',
  emerald: 'bg-emerald-50 text-emerald-700 border border-emerald-200',
  slate: 'bg-slate-100 text-slate-600 border border-slate-200',
  teal: 'bg-teal-50 text-teal-700 border border-teal-200',
};

export function isTier1(priority: string): boolean {
  const lower = priority.toLowerCase();
  return lower.includes('tier 1') || lower.includes('high');
}

export function isTier2(priority: string): boolean {
  const lower = priority.toLowerCase();
  return lower.includes('tier 2') || lower.includes('medium');
}

export function isWebsiteNeeded(lead: Lead): boolean {
  const status = lead.websiteStatus.toLowerCase().trim();
  if (!status) return false;
  if (status.includes('upgrade needed')) return false;
  return (
    status.includes('website needed') ||
    status.includes('no website') ||
    status.includes('missing') ||
    status === 'needed' ||
    status === 'none'
  );
}

export function isReadyToPitch(lead: Lead): boolean {
  return lead.pitchDecision.toLowerCase().includes('ready');
}

export function isNotContacted(lead: Lead): boolean {
  const status = lead.outreachStatus.toLowerCase().trim();
  return !status || status.includes('not contacted');
}

export function getPriorityTone(priority: string): Tone {
  if (isTier1(priority)) return 'amber';
  return 'slate';
}

export function getSidebarDotClass(priority: string): string {
  if (isTier1(priority)) return 'bg-emerald-500';
  if (isTier2(priority)) return 'bg-amber-400';
  return 'bg-slate-300';
}

export function getWebsiteStatusTone(status: string): Tone {
  const lower = status.toLowerCase();
  if (lower.includes('upgrade needed') || lower.includes('basic template')) {
    return 'amber';
  }
  if (
    lower.includes('website needed') ||
    lower.includes('no website') ||
    lower.includes('missing') ||
    lower.includes('broken')
  ) {
    return 'rose';
  }
  if (
    lower.includes('active') ||
    lower.includes('live') ||
    lower.includes('has website') ||
    lower.includes('good')
  ) {
    return 'emerald';
  }
  return 'slate';
}

export function getAdStatusTone(status: string): Tone {
  const lower = status.toLowerCase().trim();
  if (!lower || lower.includes('not checked') || lower.includes('check manually')) {
    return 'slate';
  }
  if (
    lower.includes('0 active') ||
    lower.includes('no active') ||
    lower.includes('none') ||
    lower.includes('inactive') ||
    lower.includes('no ads')
  ) {
    return 'rose';
  }
  if (lower.includes('active') || lower.includes('running')) {
    return 'emerald';
  }
  return 'slate';
}

export function getPitchDecisionTone(decision: string): Tone {
  const lower = decision.toLowerCase();
  if (lower.includes('ready')) return 'emerald';
  if (lower.includes('skip') || lower.includes('hold') || lower.includes('not a fit')) {
    return 'rose';
  }
  if (lower.includes('review') || lower.includes('check') || lower.includes('maybe')) {
    return 'amber';
  }
  return 'slate';
}

export function getOutreachTone(status: string): Tone {
  const lower = status.toLowerCase();
  if (!lower || lower.includes('not contacted') || lower.includes('check manually')) {
    return 'slate';
  }
  if (
    lower.includes('replied') ||
    lower.includes('booked') ||
    lower.includes('interested') ||
    lower.includes('meeting') ||
    lower.includes('won') ||
    lower.includes('closed')
  ) {
    return 'emerald';
  }
  if (lower.includes('checked') || lower.includes('follow') || lower.includes('contacted')) {
    return 'amber';
  }
  return 'slate';
}

const NON_URL_TOKENS = new Set([
  '',
  'n/a',
  'na',
  'none',
  'nil',
  '-',
  '--',
  'no',
  'no website',
  'website needed',
  'check manually',
  'not checked',
  'not found',
  'tbd',
  'pending',
]);

function splitLeadingUrlAndNote(raw: string): {
  urlToken: string;
  note: string;
} {
  const trimmed = raw.trim();
  const match = trimmed.match(/^(https?:\/\/[^\s)]+)\s*(.*)$/i);
  if (match) {
    return {
      urlToken: match[1].replace(/[.,;]+$/, ''),
      note: match[2].trim(),
    };
  }
  return { urlToken: trimmed, note: '' };
}

export function resolveWebsiteUrl(raw: string): string | null {
  const { urlToken } = splitLeadingUrlAndNote(raw);
  if (!urlToken) return null;
  if (NON_URL_TOKENS.has(urlToken.toLowerCase())) return null;

  if (/^https?:\/\//i.test(urlToken)) {
    try {
      const parsed = new URL(urlToken);
      return parsed.protocol === 'http:' || parsed.protocol === 'https:'
        ? parsed.href
        : null;
    } catch {
      return null;
    }
  }

  // Match bare domains like example.com or www.example.in/path
  if (!/\s/.test(urlToken) && /^[a-z0-9-]+(\.[a-z0-9-]+)+(\/.*)?$/i.test(urlToken)) {
    try {
      return new URL(`https://${urlToken}`).href;
    } catch {
      return null;
    }
  }

  return null;
}

export function extractUrlNote(raw: string): string {
  const { note } = splitLeadingUrlAndNote(raw);
  return note;
}

export function resolveInstagramUrl(raw: string): {
  url: string | null;
  label: string;
  note?: string;
} {
  const trimmed = raw.trim();
  if (!trimmed) return { url: null, label: 'Not Checked' };
  if (NON_URL_TOKENS.has(trimmed.toLowerCase())) {
    return { url: null, label: trimmed };
  }

  const { note } = splitLeadingUrlAndNote(trimmed);
  const direct = resolveWebsiteUrl(trimmed);
  if (direct) {
    try {
      const parsed = new URL(direct);
      const handle = parsed.pathname.replace(/^\/+|\/+$/g, '').split('/')[0];
      return {
        url: direct,
        label: handle ? `@${handle}` : parsed.hostname.replace(/^www\./, ''),
        note: note || undefined,
      };
    } catch {
      return { url: direct, label: trimmed, note: note || undefined };
    }
  }

  if (/^@[a-z0-9._]{2,30}$/i.test(trimmed)) {
    const cleanHandle = trimmed.slice(1);
    return {
      url: `https://www.instagram.com/${cleanHandle}/`,
      label: trimmed,
    };
  }

  return { url: null, label: trimmed };
}

export function parseServicesList(raw: string): string[] {
  const trimmed = raw.trim();
  if (!trimmed) return [];
  return trimmed
    .split(/[\n,;•|]+/)
    .map((item) => item.replace(/^[-*]\s*/, '').trim())
    .filter(Boolean);
}

export function formatRating(rating: string): string {
  const trimmed = rating.trim();
  if (!trimmed) return '';
  return trimmed.replace(/^★\s*/, '');
}

export function formatReviewsText(reviews: string): string {
  const trimmed = reviews.trim();
  if (!trimmed) return 'No review count';
  if (/review/i.test(trimmed)) return trimmed;
  return `${trimmed} reviews`;
}

export function matchesSearch(lead: Lead, query: string): boolean {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  return (
    lead.name.toLowerCase().includes(q) ||
    lead.leadName.toLowerCase().includes(q) ||
    lead.address.toLowerCase().includes(q) ||
    lead.subCategory.toLowerCase().includes(q) ||
    lead.phone.toLowerCase().includes(q)
  );
}

export type SortKey = 'priority' | 'rating' | 'reviews' | 'name';

export function getPriorityRank(priority: string): number {
  if (isTier1(priority)) return 1;
  if (isTier2(priority)) return 2;
  if (priority.toLowerCase().includes('tier 3') || priority.toLowerCase().includes('later')) {
    return 3;
  }
  return 4;
}

export function getShortPriorityLabel(priority: string): string {
  const lower = priority.toLowerCase();
  if (isTier1(priority)) return 'Tier 1';
  if (isTier2(priority)) return 'Tier 2';
  if (lower.includes('tier 3') || lower.includes('later')) return 'Tier 3';
  return 'Unset';
}

export function parseNumericValue(raw: string): number {
  const match = raw.replace(/,/g, '').match(/\d+(\.\d+)?/);
  return match ? Number(match[0]) : 0;
}

export function sortLeads(leads: Lead[], sortBy: SortKey): Lead[] {
  const copy = [...leads];
  copy.sort((a, b) => {
    if (sortBy === 'priority') {
      const rankDiff = getPriorityRank(a.priority) - getPriorityRank(b.priority);
      if (rankDiff !== 0) return rankDiff;
      return parseNumericValue(b.reviews) - parseNumericValue(a.reviews);
    }
    if (sortBy === 'rating') {
      const ratingDiff = parseNumericValue(b.rating) - parseNumericValue(a.rating);
      if (ratingDiff !== 0) return ratingDiff;
      return parseNumericValue(b.reviews) - parseNumericValue(a.reviews);
    }
    if (sortBy === 'reviews') {
      return parseNumericValue(b.reviews) - parseNumericValue(a.reviews);
    }
    return a.name.localeCompare(b.name);
  });
  return copy;
}

export function getCategoryAccentClasses(sourceId: Lead['sourceId']): {
  avatar: string;
  chip: string;
} {
  switch (sourceId) {
    case 'dental':
      return {
        avatar: 'bg-teal-50 text-teal-700 ring-1 ring-teal-200/80',
        chip: 'bg-teal-50 text-teal-700 border border-teal-200/80',
      };
    case 'cafes':
      return {
        avatar: 'bg-amber-50 text-amber-700 ring-1 ring-amber-200/80',
        chip: 'bg-amber-50 text-amber-800 border border-amber-200/80',
      };
    case 'coaching':
      return {
        avatar: 'bg-indigo-50 text-indigo-700 ring-1 ring-indigo-200/80',
        chip: 'bg-indigo-50 text-indigo-700 border border-indigo-200/80',
      };
    case 'english':
      return {
        avatar: 'bg-sky-50 text-sky-700 ring-1 ring-sky-200/80',
        chip: 'bg-sky-50 text-sky-700 border border-sky-200/80',
      };
  }
}

export function getLeadInitials(name: string): string {
  const cleaned = name
    .replace(/[^a-zA-Z0-9\s]/g, ' ')
    .trim()
    .split(/\s+/)
    .filter((part) => part.length > 0 && !/^(dr|the|of|and)$/i.test(part));
  if (cleaned.length === 0) return name.slice(0, 2).toUpperCase() || 'SL';
  if (cleaned.length === 1) return cleaned[0].slice(0, 2).toUpperCase();
  return (cleaned[0][0] + cleaned[1][0]).toUpperCase();
}

export function extractShortArea(address: string): string {
  const trimmed = address.trim();
  if (!trimmed) return '';
  const firstSegment = trimmed.split(',')[0].trim();
  return firstSegment.length > 26 ? `${firstSegment.slice(0, 25)}…` : firstSegment;
}

export function buildDialablePhone(phone: string): string | null {
  const match = phone.match(/(?:\+91[\s-]?)?0?\d[\d\s-]{8,13}\d/);
  if (!match) return null;
  const digits = match[0].replace(/[^\d+]/g, '');
  return digits.length >= 10 ? digits : null;
}

export function extractPrimaryPhone(phone: string): string | null {
  const match = phone.match(/(?:\+91[\s-]?)?0?\d[\d\s-]{8,13}\d/);
  if (!match) return null;
  return match[0].trim();
}
