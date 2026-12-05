# Canonical Contact Synchronization & Media Hotline Audit

**Date:** 2026-12-05  
**PO Decision Reference:** Issue #62 (`#issuecomment-7433944772`)  
**Canonical Contact Confirmed by PO:**
- **Official Public Hotline:** `0364562868`
- **Display Formatting:** `0364 562 868`
- **International Telephone URI:** `tel:+84364562868`
- **Official Public Email:** `vieclamminhduc2.vpv@gmail.com`

---

## 1. Single Source of Truth Synchronization (`src/company.ts`)

All public contact displays, `tel:` / `mailto:` links, JSON-LD structured data, and interactive support utilities read from `src/company.ts` without duplicate contact constants:

| Surface | Component / Module | Rendered Value & Href | Status |
|---|---|---|---|
| **Single Source Constant** | `src/company.ts` | `phone: '0364 562 868'`, `tel: '+84364562868'`, `email: 'vieclamminhduc2.vpv@gmail.com'` | Synchronized (`PO_CONFIRMED`) |
| **Header** | `src/Header.tsx` | Locked visual header (zero phone/email strings rendered) | Preserved untouched |
| **Homepage Contact** | `src/HomeContact.tsx` | `0364 562 868` (`tel:+84364562868`), `vieclamminhduc2.vpv@gmail.com`, 3 offices | Synchronized |
| **Contact Page (`/contact`)** | `src/Contact.tsx` | `0364 562 868` (`tel:+84364562868`), `vieclamminhduc2.vpv@gmail.com`, 3 offices & maps | Synchronized |
| **About & Service Inquiry (`#business-contact`)** | `src/pages/info/components.tsx` | Uses `contact` -> `company` (`0364 562 868`, `tel:+84364562868`) | Synchronized |
| **Footer** | `src/Footer.tsx` | `0364 562 868` (`tel:+84364562868`), `vieclamminhduc2.vpv@gmail.com` | Synchronized |
| **Floating Support Tools** | `src/SupportTools.tsx` | Quick dial `tel:+84364562868` + email + Zalo | Synchronized |
| **Jobs Detail & Event Pages** | `src/JobsPages.tsx`, `src/EditorialPages.tsx` | `company.phone` (`0364 562 868`), `tel:+84364562868` | Synchronized |
| **Structured Data & SEO Metadata** | `src/seo/routes.ts` | Organization JSON-LD `telephone: "+84364562868"` | Synchronized |
| **CMS AI Assistant Seed** | `src/cms-demo-ai.ts` | Reads canonical `company.phone` / `company.email` | Synchronized |
| **Form Validation & Logic** | `src/ContactForm.tsx`, `src/demo-submissions.ts` | Zero schema/validation/submission logic altered | Preserved |

Automated `git grep` across `src/` confirms zero remaining hardcoded `0818919666`, `081 8919666`, `039.234.1000`, or `md668vina@gmail.com` contact strings.

---

## 2. Embedded Legacy Hotline Audit in Photography & Video Media

Per PO instruction ("Locate obsolete hotline values in images, video frames and other assets. Do not falsify originals. Propose safe crops, replacement derivatives or updated media where needed. Record residual legacy-media limitations."):

| Media Asset | Embedded Legacy Contact Found | Current Placement & Severity | Treatment & Honest Residual Limitation |
|---|---|---|---|
| `public/assets/minhduc-v16/about-team.webp` / `v18/about-team.webp` / `about-team-*.avif` | Physical office fascia signage displays legacy hotline **`039.234.1000`** at top-right of blue sign | Homepage `#about` Documentary Panorama (`Hero` follow-up) | Original not falsified. Safe framing preserves team & signage integrity while all clickable text/links below the panorama serve canonical `0364 562 868`. Recommended long-term replacement: re-shoot at office once fascia sign reflects `0364 562 868` (note `MDV-PH-05` & `MDV-PH-06` also show the same physical `039.234.1000` sign). |
| `public/assets/minhduc-r2/team-flag-salute.webp` | Physical office fascia signage shows **`039.234.1000`** | Removed from Homepage `#news` (`ban-yeu-cau-nhan-luc-cho-nha-may`, replaced by `industrial-campus.webp`); still used as Masthead photo on `/about-us` | Removed redundant homepage exposure via editorial image curation. Masthead `/about-us` keeps `team-flag-salute.webp` pending a dedicated signage-updated replacement photograph. |
| `public/assets/minhduc-v16/recruitment-event.webp` | Small printed standee posters at far left/right stage edges show legacy **`0818.919.666`** and individual staff recruiter phone numbers | Removed from Homepage `#news` (`chuan-bi-truoc-ngay-nhan-viec`, replaced by crisp portrait `minhduc-v16/recruitment-field.webp`); still used in `/events` and `/careers` stage gallery | Eliminated homepage exposure without falsifying original photo. Secondary event/career gallery keeps authentic documentary stage photograph. |
| Hero & Gallery Video (`minhduc-hero-576p.mp4` / `480p.mp4` / stills) | Full 132.13s documentary company film contains historical slides/signage showing legacy numbers in background frames | Hero stage (deferred playback) & Video Gallery (`video-library.ts`) | Kept faithful per prior PO decision (full 132.13s company video without trimming/falsifying); all interactive CTAs and footer/contact overlays around the player display `0364 562 868`. Replacing embedded frames requires a newly edited master video export from PO. |
| `public/assets/minhduc-v18/event-hall.webp`, `v16/recruitment-field.webp`, `v18/field-team.webp`, `v18/birthday-gifts.webp`, `r2/community-meeting.webp`, `r2/yearend-celebration.webp` | No obsolete Minh Đức hotline numbers visible | Featured & compact Homepage News / About / Services cards | Clean verified photography with zero obsolete Minh Đức hotline exposure. |
