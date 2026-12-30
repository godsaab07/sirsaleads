import Papa from 'papaparse';
import type { SheetSource } from '../config/sheets';
import type { Lead } from '../types/lead';

const HEADER_MARKERS = [
  'clinic name',
  'venue name',
  'institute name',
  'business name',
];

function normalizeHeader(value: string): string {
  return value
    .replace(/\uFEFF/g, '')
    .toLowerCase()
    .replace(/[\r\n]+/g, ' ')
    .replace(/[^a-z0-9&/+# ]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function cleanCell(value: string | undefined): string {
  if (typeof value !== 'string') return '';
  return value.replace(/\uFEFF/g, '').trim();
}

/**
 * Find the first row index containing any canonical business-name header.
 * Google Sheets tabs contain banners, KPI cards, and empty spacing columns
 * above the actual data table, so Row 1 is never assumed to be the header.
 */
export function findHeaderRowIndex(rows: string[][]): number {
  for (let i = 0; i < rows.length; i++) {
    const row = rows[i];
    if (!Array.isArray(row)) continue;
    const hasMarker = row.some((cell) => {
      const normalized = normalizeHeader(cleanCell(cell));
      return HEADER_MARKERS.some(
        (marker) => normalized === marker || normalized.includes(marker)
      );
    });
    if (hasMarker) return i;
  }
  return -1;
}

const COLUMN_ALIASES: Record<
  Exclude<keyof Lead, 'id' | 'sourceId' | 'category'>,
  string[]
> = {
  name: ['clinic name', 'venue name', 'institute name', 'business name'],
  subCategory: [
    'category / cuisine',
    'exam / niche',
    'focus / courses',
    'courses / focus',
    'specialty / focus',
    'sub category',
    'subcategory',
    'cuisine',
    'category',
    'courses',
    'exam',
    'niche',
    'focus',
    'specialty',
    'speciality',
    'type',
  ],
  leadName: [
    'doctor / lead name',
    'director / owner',
    'owner / director',
    'lead name',
    'doctor name',
    'doctor',
    'director',
    'owner',
    'founder',
    'principal',
    'contact person',
    'key person',
    'contact name',
  ],
  priceRange: [
    'price range',
    'pricing',
    'fee range',
    'avg cost',
    'average cost',
    'cost for two',
    'fees',
  ],
  city: ['city', 'town'],
  address: [
    'area / address',
    'full address',
    'street address',
    'address',
    'area',
    'location',
    'locality',
  ],
  phone: [
    'phone number',
    'contact number',
    'mobile number',
    'phone',
    'mobile',
    'contact no',
    'phone no',
    'tel',
    'telephone',
    'call',
  ],
  email: ['email address', 'e mail', 'email', 'mail'],
  rating: [
    'google rating',
    'star rating',
    'gmb rating',
    'rating',
    'stars',
  ],
  reviews: [
    'reviews count',
    'review count',
    'google reviews',
    'total reviews',
    'no of reviews',
    'number of reviews',
    '# reviews',
    'reviews',
  ],
  websiteLink: [
    'website link',
    'website url',
    'site link',
    'site url',
    'website',
    'url',
  ],
  websiteStatus: [
    'website status',
    'web status',
    'site status',
    'has website',
  ],
  instagram: [
    'instagram link / manual check',
    'instagram link',
    'instagram handle',
    'instagram url',
    'ig link',
    'ig handle',
    'instagram',
    'ig',
    'insta',
  ],
  metaAdsStatus: [
    'meta ads status',
    'meta ad library status',
    'meta ad library',
    'meta ads',
    'facebook ads status',
    'facebook ads',
    'fb ads status',
    'fb/ig ads',
    'fb ads',
  ],
  googleAdsStatus: [
    'google ads status',
    'google search ads status',
    'google search ads',
    'google ads',
    'search ads status',
    'search ads',
    'ppc status',
  ],
  socialsAdsNote: [
    'socials / mode / ads note',
    'delivery / socials / ads note',
    'facebook / youtube / ads note',
    'socials & ads note',
    'socials / ads note',
    'social / ads note',
    'mode / ads note',
    'socials note',
    'social note',
    'ads note',
    'ad note',
    'mode',
  ],
  priority: [
    'pitch priority',
    'priority tier',
    'priority',
    'tier',
  ],
  pitchDecision: [
    'pitch decision',
    'decision',
    'pitch status',
    'ready to pitch',
  ],
  gapsAngle: [
    'digital gaps & pitch angle',
    'digital gaps & pitch hook',
    'gaps & pitch angle',
    'digital gaps',
    'pitch angle',
    'pitch hook',
    'gaps & angle',
    'gaps',
  ],
  servicesNeeded: [
    'services needed',
    'proposed services',
    'recommended services',
    'services',
    'offer',
  ],
  outreachStatus: [
    'outreach status',
    'contact status',
    'lead status',
    'status',
    'stage',
  ],
  contactDate: [
    'contact date',
    'date contacted',
    'last contact date',
    'first contact date',
    'first contact',
  ],
  followUpDate: [
    'next follow up date',
    'next follow-up date',
    'follow up date',
    'follow-up date',
    'next follow up',
    'next follow-up',
    'follow up',
    'follow-up',
  ],
  notes: [
    'action items / notes',
    'visit notes',
    'action items',
    'notes',
    'remarks',
    'comments',
  ],
};

type ColumnIndexMap = Partial<
  Record<Exclude<keyof Lead, 'id' | 'sourceId' | 'category'>, number>
>;

function buildColumnMap(headerRow: string[]): ColumnIndexMap {
  const normalizedHeaders = headerRow.map((h) => normalizeHeader(cleanCell(h)));
  const map: ColumnIndexMap = {};
  const claimedIndices = new Set<number>();

  // Pass 1: exact alias matches in priority order
  (Object.keys(COLUMN_ALIASES) as Array<keyof ColumnIndexMap>).forEach((field) => {
    const aliases = COLUMN_ALIASES[field];
    for (const alias of aliases) {
      const normalizedAlias = normalizeHeader(alias);
      const idx = normalizedHeaders.findIndex(
        (header, colIdx) =>
          !claimedIndices.has(colIdx) && header !== '' && header === normalizedAlias
      );
      if (idx !== -1) {
        map[field] = idx;
        claimedIndices.add(idx);
        break;
      }
    }
  });

  // Pass 2: substring matches for any unmapped fields (avoids stealing already-claimed columns)
  (Object.keys(COLUMN_ALIASES) as Array<keyof ColumnIndexMap>).forEach((field) => {
    if (map[field] !== undefined) return;
    const aliases = COLUMN_ALIASES[field];
    for (const alias of aliases) {
      const normalizedAlias = normalizeHeader(alias);
      if (normalizedAlias.length < 4) continue;
      const idx = normalizedHeaders.findIndex(
        (header, colIdx) =>
          !claimedIndices.has(colIdx) &&
          header !== '' &&
          header.includes(normalizedAlias)
      );
      if (idx !== -1) {
        map[field] = idx;
        claimedIndices.add(idx);
        break;
      }
    }
  });

  return map;
}

function getValue(row: string[], index: number | undefined): string {
  if (index === undefined) return '';
  return cleanCell(row[index]);
}

function isIgnorableName(value: string): boolean {
  const normalized = normalizeHeader(value);
  if (!normalized) return true;
  // Guard against repeated header or summary rows tucked inside a sheet
  if (HEADER_MARKERS.includes(normalized)) return true;
  if (normalized === 'total' || normalized === 'summary') return true;
  return false;
}

export function parseSheetCsv(csvText: string, source: SheetSource): Lead[] {
  const parsed = Papa.parse<string[]>(csvText, {
    skipEmptyLines: false,
  });

  const rows = parsed.data;
  if (!Array.isArray(rows) || rows.length === 0) {
    return [];
  }

  const headerIndex = findHeaderRowIndex(rows);
  if (headerIndex === -1) {
    throw new Error(
      `Could not find header row in "${source.label}". Expected a row containing Clinic Name, Venue Name, Institute Name, or Business Name.`
    );
  }

  const headerRow = rows[headerIndex];
  const colMap = buildColumnMap(headerRow);
  const leads: Lead[] = [];

  for (let i = headerIndex + 1; i < rows.length; i++) {
    const row = rows[i];
    if (!Array.isArray(row)) continue;

    // Skip completely blank rows
    const hasContent = row.some((cell) => cleanCell(cell) !== '');
    if (!hasContent) continue;

    const name = getValue(row, colMap.name);
    if (isIgnorableName(name)) continue;

    const metaRaw = getValue(row, colMap.metaAdsStatus);
    const googleRaw = getValue(row, colMap.googleAdsStatus);
    const cityRaw = getValue(row, colMap.city);

    leads.push({
      id: `${source.id}-${i + 1}`,
      sourceId: source.id,
      category: source.label,
      name,
      subCategory: getValue(row, colMap.subCategory),
      leadName: getValue(row, colMap.leadName),
      priceRange: getValue(row, colMap.priceRange),
      city: cityRaw || 'Sirsa, Haryana',
      address: getValue(row, colMap.address),
      phone: getValue(row, colMap.phone),
      email: getValue(row, colMap.email),
      rating: getValue(row, colMap.rating),
      reviews: getValue(row, colMap.reviews),
      websiteLink: getValue(row, colMap.websiteLink),
      websiteStatus: getValue(row, colMap.websiteStatus),
      instagram: getValue(row, colMap.instagram),
      // Strict constraint: never fabricate "0 Active Ads" when absent
      metaAdsStatus: metaRaw || 'Not Checked',
      googleAdsStatus: googleRaw || 'Not Checked',
      socialsAdsNote: getValue(row, colMap.socialsAdsNote),
      priority: getValue(row, colMap.priority),
      pitchDecision: getValue(row, colMap.pitchDecision),
      gapsAngle: getValue(row, colMap.gapsAngle),
      servicesNeeded: getValue(row, colMap.servicesNeeded),
      outreachStatus: getValue(row, colMap.outreachStatus),
      contactDate: getValue(row, colMap.contactDate),
      followUpDate: getValue(row, colMap.followUpDate),
      notes: getValue(row, colMap.notes),
    });
  }

  return leads;
}
