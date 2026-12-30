# Sirsa Lead Viewer

A clean, fast, read-only React + Vite + Tailwind CSS dashboard that pulls live lead data from published Google Sheets CSV tabs for **Sirsa, Haryana** business audits.

## Features
- **Live Google Sheets Sync:** Fetches data directly from 4 published CSV tabs (Dental Clinics, Cafes & Restaurants, Coaching Institutes, English & IELTS) with cache-busting on every load and manual refresh.
- **Auto-Sync & Manual Fetch:** Automatically re-syncs when returning to the tab (throttled to 30s) and includes a **Fetch & Refresh** button with a `Last synced` timestamp and new-row indicator.
- **Dynamic CSV Parsing:** Uses PapaParse and auto-detects the real header row (`Clinic Name`, `Venue Name`, `Institute Name`, or `Business Name`), skipping banner and KPI summary rows.
- **Search & Quick Filters:** Instant filtering across name, owner/director, area/address, and focus/courses, plus toggleable pills for `Tier 1 - High`, `Website Needed`, and `Ready to Pitch`.
- **Master-Detail Spotlight View:** Responsive desktop split view and mobile layout with Prev/Next navigation, keyboard arrows, copy-to-clipboard for valid phone/email values, and clean external links.
- **Read-Only & Zero Fake Ad Data:** Displays `Not Checked` whenever Meta/Google Ads status columns are absent.

## Data Sources
Configured in `src/config/sheets.ts`:
- `Lead Tracker` (Dental Clinics)
- `Cafe & Restaurant Tracker` (Cafes & Restaurants)
- `Coaching Institutes Tracker` (Coaching Institutes)
- `English & IELTS Tracker` (English & IELTS)

## Local Development
```bash
npm install
npm run dev
```

## Production Build
```bash
npm run build
npm run preview
```
