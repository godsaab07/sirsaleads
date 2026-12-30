import type { SheetSource } from '../config/sheets';

export type LeadCategory = SheetSource['label'];
export type CategoryFilter = 'all' | SheetSource['id'];
export type QuickFilterKey = 'tier1' | 'websiteNeeded' | 'readyToPitch';

export interface Lead {
  id: string;
  sourceId: SheetSource['id'];
  category: LeadCategory;
  name: string;               // Clinic Name / Venue Name / Institute Name / Business Name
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

export type SheetSyncState = 'unconfigured' | 'loading' | 'connected' | 'error';

export interface SheetStatus {
  id: SheetSource['id'];
  label: LeadCategory;
  state: SheetSyncState;
  count: number;
  error?: string;
}
