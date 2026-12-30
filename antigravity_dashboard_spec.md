# Sirsa Lead Viewer Dashboard — Antigravity Build Specification

## 1. Project Overview
Build a clean, fast, **read-only** web dashboard (**Sirsa Lead Viewer**) that connects directly to 4 published Google Sheets CSV URLs. The purpose of this app is strictly to **search, filter, and view** business lead details before and during in-person meetings in Sirsa, Haryana.

### Strict Constraints
- **Read-Only Viewer ONLY:** Do NOT build email automation, WhatsApp message generators, edit/write-back forms, user login/auth, or any backend database.
- **Zero Mock/Fake Ad Data:** If a sheet does not have explicit Meta Ads or Google Ads status values, display `Not Checked` (never hardcode `0 Active Ads`).
- **Mobile & Desktop Friendly:** Must look crisp on desktop (master-detail split) and collapse cleanly on mobile screens.

---

## 2. Tech Stack
- **Framework:** React (Vite + TypeScript or JavaScript)
- **Styling:** Tailwind CSS (Inter font)
- **Icons:** `lucide-react`
- **CSV Parsing:** `papaparse` (required to handle commas and line breaks inside Google Sheets cells)

---

## 3. Data Sources (Google Sheets Publish-to-Web CSV)
Create a single configuration file `src/config/sheets.ts` where I can paste my 4 Google Sheets **Publish to web (.csv)** URLs:

```ts
export const SHEET_SOURCES = [
  {
    id: 'dental',
    label: 'Dental Clinics',
    csvUrl: 'PASTE_LEAD_TRACKER_CSV_URL_HERE',
  },
  {
    id: 'cafes',
    label: 'Cafes & Restaurants',
    csvUrl: 'PASTE_CAFE_TRACKER_CSV_URL_HERE',
  },
  {
    id: 'coaching',
    label: 'Coaching Institutes',
    csvUrl: 'PASTE_COACHING_TRACKER_CSV_URL_HERE',
  },
  {
    id: 'english',
    label: 'English & IELTS',
    csvUrl: 'PASTE_ENGLISH_IELTS_CSV_URL_HERE',
  },
];
```

### Critical CSV Parsing Rules
Each Google Sheet tab contains a title banner, KPI summary cards in the top rows, and an empty Column A for visual spacing.
1. **Do NOT assume Row 1 is the header.**
2. Parse each CSV with `Papa.parse(csvText, { skipEmptyLines: false })` as a 2D array (`string[][]`).
3. Scan rows to locate the **real header row** — the first row containing any of:
   - `"Clinic Name"`, `"Venue Name"`, `"Institute Name"`, or `"Business Name"` (case-insensitive).
4. Map every non-empty data row below that header row into a unified `Lead` object:

```ts
export interface Lead {
  id: string;
  category: 'Dental Clinics' | 'Cafes & Restaurants' | 'Coaching Institutes' | 'English & IELTS';
  name: string;               // Clinic Name / Venue Name / Institute Name
  subCategory: string;        // Category / Cuisine / Exam / Niche / Focus / Courses
  leadName: string;           // Doctor / Lead Name / Director / Owner
  priceRange: string;         // Price Range (if present)
  city: string;               // City (default: "Sirsa, Haryana")
  address: string;            // Area / Address
  phone: string;              // Phone Number
  email: string;              // Email
  rating: string;             // Google Rating
  reviews: string;            // Review Count
  websiteLink: string;        // Website Link
  websiteStatus: string;      // Website Status (e.g., "Website Needed", "Active Website")
  instagram: string;          // Instagram Link / Handle / "Check Manually"
  metaAdsStatus: string;      // Meta Ads Status (default: "Not Checked")
  googleAdsStatus: string;    // Google Ads Status (default: "Not Checked")
  socialsAdsNote: string;     // Socials / Mode / Ads Note
  priority: string;           // Pitch Priority ("Tier 1 - High", "Tier 2 - Medium", "Tier 3 - Later")
  pitchDecision: string;      // Pitch Decision ("Ready to Pitch", etc.)
  gapsAngle: string;          // Digital Gaps & Pitch Angle
  servicesNeeded: string;     // Services Needed
  outreachStatus: string;     // Outreach Status ("Not Contacted", "Checked IG/Ads", etc.)
  contactDate: string;        // Contact Date
  followUpDate: string;       // Next Follow-Up Date
  notes: string;              // Notes
}
```

5. **Refresh Button:** Append `&t=${Date.now()}` to each CSV URL when clicking **Refresh from Sheet** to bypass browser caching, and update a `"Last synced"` timestamp in the top bar.

---

## 4. UI Layout & Design System (Approved Layout)

### Color Palette (Clean Light SaaS)
- **Page Background:** `#F8FAFC` (`bg-slate-50`)
- **Card Surface:** `#FFFFFF` (`bg-white`) with `1px solid #E2E8F0` (`border-slate-200`) and subtle `shadow-sm`
- **Primary Accent:** Deep Teal `#0F766E` (`teal-700` / `teal-600`) for active tabs, selected lead border, and brand badge
- **Semantic Status Pills:**
  - **Tier 1 - High Priority:** Soft Amber (`bg-amber-50 text-amber-800 border border-amber-200`)
  - **Website Needed / 0 Active Ads:** Soft Rose (`bg-rose-50 text-rose-700 border border-rose-200`)
  - **Ready to Pitch / Active Website:** Soft Emerald (`bg-emerald-50 text-emerald-700 border border-emerald-200`)
  - **Not Contacted / Check Manually / Not Checked:** Neutral Slate (`bg-slate-100 text-slate-600 border border-slate-200`)

### Top Header Bar
- **Left:** App icon + **`SIRSA LEAD VIEWER`** title + live green status pill (`Live Google Sheet Connected`) + `Last synced` timestamp.
- **Right:** **`Refresh from Sheet`** button with refresh icon.

### Category Navigation Tabs
Horizontal tab bar directly under the header showing live record counts:
- `All (Total)`
- `Dental Clinics (Count)`
- `Cafes & Restaurants (Count)`
- `Coaching Institutes (Count)`
- `English & IELTS (Count)`

### Main Workspace (Master-Detail Split)

#### Left Sidebar — `LEAD DIRECTORY LIST` (30% width on desktop)
- **Search Input:** Instant search across Business Name, Director/Owner Name, Area/Address, and Focus/Courses.
- **Quick Filter Pills:** Toggleable pills for `Tier 1 - High`, `Website Needed`, and `Ready to Pitch` (with live counts).
- **Scrollable Lead List:** Each item shows:
  - Status dot (Emerald for Tier 1, Amber for Tier 2, Slate for Tier 3)
  - Business Name (bold)
  - Subtitle: `{reviews} reviews • {priority}`
  - Selected item highlighted with `border-teal-600 bg-teal-50/50` and a `SELECTED` badge.

#### Right Main Panel — Selected Business Detail View (70% width on desktop)
- **Header Block:**
  - Business Name (`text-2xl font-bold text-slate-900`)
  - `Prev` / `Next` quick navigation links on the top right
  - Badge row: `Pitch Priority`, `Pitch Decision`, `Outreach Status`, and `Address/Area`
  - Subtitle: `subCategory` / Focus
- **4-Card 2×2 Grid:**
  1. **CONTACT & LEAD PROFILE**
     - Director / Lead Name
     - Phone (with a simple copy-to-clipboard icon button)
     - Email
     - Full Address & City
     - Google Rating (`★ 4.9`) & Review Count
  2. **DIGITAL AUDIT & GAPS**
     - Website Link (clickable external link if valid URL) + Website Status pill
     - Instagram (clickable if URL, otherwise status pill like `Check Manually`)
     - Meta Ad Library Status pill (`Not Checked` / `0 Active Ads` / `Active`)
     - Google Search Ads Status pill (`Not Checked` / `0 Active Ads` / `Active`)
     - Socials & Ads Note
  3. **PITCH STRATEGY & SERVICES**
     - Pitch Decision
     - Digital Gaps & Pitch Hook (full readable paragraph)
     - Proposed Services (bulleted list or clean tags)
  4. **OUTREACH & VISIT NOTES**
     - Outreach Status pill
     - Contact Date
     - Next Follow-Up Date
     - Action Items / Notes

### Bottom Summary Footer Strip
Clean horizontal KPI bar showing live filtered counts:
- `Total Audited: X` | `Tier 1 High Priority: X` | `Websites Needed: X` | `Not Contacted: X`

---

## 5. Folder Structure
```text
src/
├── config/
│   └── sheets.ts          # 4 Google Sheets Publish-to-Web CSV URLs
├── types/
│   └── lead.ts            # Unified Lead interface
├── utils/
│   └── csvParser.ts       # PapaParse + auto header-row detection
├── components/
│   ├── Header.tsx         # Top bar + Refresh button + Sync status
│   ├── CategoryTabs.tsx   # All / Dental / Cafes / Coaching / English
│   ├── LeadSidebar.tsx    # Search + quick filter pills + scrollable list
│   ├── LeadDetail.tsx     # Header + 4-card 2x2 profile grid
│   └── SummaryFooter.tsx  # Bottom KPI strip
└── App.tsx                # State management, filtering, and layout
```

---

## 6. Setup Instructions for Antigravity
1. Initialize the project using **Vite + React + Tailwind CSS**.
2. Install dependencies: `npm install papaparse lucide-react` (and `@types/papaparse` if using TypeScript).
3. Build all components strictly following the read-only rules and color system above.
4. Include a clean fallback/empty state if any CSV URL is still set to `PASTE_...` so the UI renders with instructions on where to paste the Google Sheet links.