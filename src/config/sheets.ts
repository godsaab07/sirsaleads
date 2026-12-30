export interface SheetSource {
  id: 'dental' | 'cafes' | 'coaching' | 'english';
  label:
    | 'Dental Clinics'
    | 'Cafes & Restaurants'
    | 'Coaching Institutes'
    | 'English & IELTS';
  gid: string;
  csvUrl: string;
}

const PUBLISHED_SHEET_ID =
  '2PACX-1vQILa40Z088SN-2zCu5FcxhBpWPa1ybi7PLeEViG5-J64_OrxZApkd2QCcjL3Kuu-WC8-ocAbNTqJhT';

export const PUBLISHED_SHEET_HTML_URL = `https://docs.google.com/spreadsheets/d/e/${PUBLISHED_SHEET_ID}/pubhtml`;

function buildPublishedCsvUrl(gid: string): string {
  return `https://docs.google.com/spreadsheets/d/e/${PUBLISHED_SHEET_ID}/pub?gid=${gid}&single=true&output=csv`;
}

export const SHEET_SOURCES: SheetSource[] = [
  {
    id: 'dental',
    label: 'Dental Clinics',
    gid: '0',
    csvUrl: buildPublishedCsvUrl('0'),
  },
  {
    id: 'cafes',
    label: 'Cafes & Restaurants',
    gid: '799181525',
    csvUrl: buildPublishedCsvUrl('799181525'),
  },
  {
    id: 'coaching',
    label: 'Coaching Institutes',
    gid: '1333975099',
    csvUrl: buildPublishedCsvUrl('1333975099'),
  },
  {
    id: 'english',
    label: 'English & IELTS',
    gid: '175395214',
    csvUrl: buildPublishedCsvUrl('175395214'),
  },
];

export function isPlaceholderUrl(url: string): boolean {
  const trimmed = url.trim();
  return !trimmed || trimmed.toUpperCase().startsWith('PASTE_');
}

export function buildFreshCsvUrl(url: string): string {
  const trimmed = url.trim();
  const separator = trimmed.includes('?') ? '&' : '?';
  return `${trimmed}${separator}t=${Date.now()}`;
}
