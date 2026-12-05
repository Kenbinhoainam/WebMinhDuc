# Export Sanitization, Security & Privacy Verification Report

**Branch:** `integration/cms-v5-1-customer-demo`  
**Public Base Anchor:** `feat/pub-ref-exec-01` (`3446a46b7c2abf090f37d8d5253257cbd2321435`, frozen)  
**Approved CMS V5.1 Baseline:** `7c8badfa880e4c854bf47f00209c0d7bbec87361`  
**Deployment Scope:** Preview / Staging (`noindex, nofollow`, client-only synthetic demonstration; zero Live promotion in this packet)

---

## 1. Publication-Safe CMS V5.1 Export Accounting

The `cms-v5/` sub-project was populated via an allowlisted, sanitized export derived from the approved private CMS V5.1 baseline (`7c8badfa880e4c854bf47f00209c0d7bbec87361`) against the 222-file export manifest contract:

| Category | Count | Disposition |
|---|---:|---|
| Inspected baseline files | 222 | Evaluated against public export allowlist |
| Excluded private specs, evidence, ADRs & internal artifacts | 44 | Excluded cleanly; zero files copied |
| Allowlisted files imported, minus unapproved third-party AI brand icon | 177 | Imported with required base, URL, asset & sanitization transforms |
| New integration, adapter, exporter & E2E verification files authored | 7 | `src/utils/asset.ts`, `src/utils/publicUrls.ts`, `src/utils/xlsxExport.ts`, `src/utils/xlsxExport.test.ts`, `src/data/demoAdapter.ts`, `src/data/demoAdapter.test.ts`, `tests/cms-demo-integration.mjs` |
| **Total tracked files in `cms-v5/` (excluding `node_modules/`)** | **184** | Audited cleanly with zero forbidden references |

### Excluded Branding & External Network Removals

- Deleted the non-approved third-party AI brand icon component and stripped all associated icon references from AI Studio and component barrels.
- Removed remote flag/CDN asset URLs from `src/components/uui/base/badges/badges.tsx`.
- Retained `src/components/uui/LICENSE` and documented all 74 MIT UI primitives (`untitleduico/react@bff7606f3ce705f0ba5984f383f11f865024e1f7`, zero PRO templates), pinned npm packages, thin motion adapter (`motion-react.tsx`), and self-hosted `SIL OFL-1.1` font subsets in `cms-v5/LICENSES.md`.

---

## 2. Asset, Base Path & Metadata Sanitization

1. **Dual-Base Assets & Router Configuration:**
   - `cms-v5/vite.config.ts` parameterizes `base` via `CMS_BASE_PATH` (`/WebMinhDuc/admin-demo/` for GitHub Pages and `/admin-demo/` for Cloudflare Workers root).
   - `cms-v5/src/utils/asset.ts` (`cmsAsset`) resolves all `cms-v5/public/media/*` assets dynamically using `import.meta.env.BASE_URL`.
   - `cms-v5/src/styles/fonts.css` loads self-hosted `.woff2` variable fonts (`Inter Variable`, `Source Serif 4`, `Geist Mono`) from `public/fonts/**` via relative CSS URLs (`../fonts/...`), guaranteeing zero external font CDN calls.
   - `cms-v5/src/utils/publicUrls.ts` computes public site root and `?demoPreview=1` links cleanly for both `/` and `/WebMinhDuc/`.

2. **Logo Lockup Re-Derivation & Media Inventory (`EXIF = 0 / XMP = 0`):**
   - `cms-v5/public/media/` ships strictly 5 audited brand/illustrative assets:
     - `minh-duc-logo-lockup.webp` (`20,300` bytes — re-derived pixel-clean with verified `EXIF = 0 / XMP = 0`)
     - `minh-duc-mark.png`
     - `admissions-seminar.webp`
     - `business-team.webp`
     - `flagship-atrium-960.webp`
   - Zero new unapproved photographs or PDF documents were added to Public or CMS deliverables.

3. **Playwright Evidence Screenshots (`EXIF = 0 / XMP = 0`):**
   - All 7 captured PNG screenshots in `docs/cms-demo/evidence/` (`cms-dashboard-dark.png`, `cms-dashboard-light.png`, `cms-exports-dark.png`, `cms-exports-light.png`, `cms-leads-dark.png`, `cms-leads-light.png`, `public-jobs-demo-preview.png`) were verified via PNG chunk inspection (`1440×900`, containing strictly `IHDR` + `IDAT` image chunks and `0` `eXIf`/`XMP`/Adobe metadata chunks).

---

## 3. Browser-Local PII, Upload & Export Protection

| Control | Implementation | Verification |
|---|---|---|
| Raw PII exclusion in `localStorage` | `src/cms-demo-bridge.ts` and `cms-v5/src/data/demoAdapter.ts` mask phones to `+84 ••• ••• XXX`, mask emails to `x***@domain`, redact 12-digit ID numbers, scrub accidental free-text phone/email strings across bridge and visitor lead/thread text fields, and pass only a deterministic 64-bit FNV-1a phone fingerprint (`fnv:...`) for duplicate detection. | `cms-v5/src/data/demoAdapter.test.ts` + Playwright `DEMO-01` assert zero unmasked phone/email strings in `mdv.cms.demo.state.v1` and `mdv.demo.bridge.v1`. |
| Local image upload non-persistence | `cms-v5/src/components/mdv/FileUploadPanel.tsx`, `MediaScreen.tsx`, and `demoAdapter.ts` enforce JPG/PNG/WebP MIME + extension allowlists, revoke temporary `blob:` URLs on modal cancel/delete/failed decode, strip `sessionOnly` assets, and scrub `blob:` URLs across article `blocks`, `publishedSnapshot.blocks`, and `revisions[].blocks` with safe cover fallback before saving to `localStorage`. | `demoAdapter.test.ts` (`publishedSnapshot` / `revisions` `blob:` scrub) + Playwright `DEMO-06` (`img[src^="blob:"]`, zero `blob:` in `localStorage`, delete cleanup). |
| Spreadsheet formula injection defense | `neutralizeSpreadsheetString` / `neutralizeFormulaCell` prefix cells matching leading `=`, `+`, `-`, `@`, `\t`, `\r`, `\n`, or leading whitespace before `=+\-@` with `'` in CSV and OOXML binary `.xlsx` exports (`cms-v5/src/utils/xlsxExport.ts`). | `cms-v5/src/utils/xlsxExport.test.ts` + Playwright `DEMO-07` downloads `.xlsx` and checks ZIP/OOXML signature `PK\x03\x04`. |
| Public sandbox isolation | Public demo edits live strictly in browser-local storage (`mdv.demo.bridge.v1`) and render ONLY when `?demoPreview=1` is present; cold visitors on canonical routes see frozen curated fixtures unchanged. | Playwright `DEMO-03` verifies new CMS job appears under `/jobs?demoPreview=1` while `/jobs` renders zero preview banner or leaked draft. |
| Search indexing & credentials | `<meta name="robots" content="noindex, nofollow" />` on CMS shell, deep links, locale shims, and `404.html`. Demo login uses explicitly labeled synthetic credentials and client-only session state. | `tests/seo-output.mjs` (`240 pages (+ isolated /admin-demo/)`) + Playwright deep-link `noindex` assertions. |

---

## 4. Automated Secret, Path & Dependency Scans

1. **Forbidden-Pattern & Privacy Scan:**
   - Scanned **829** repository text files across `cms-v5/`, `src/`, `scripts/build-cms.mjs`, `tests/`, `docs/cms-demo/`, and compiled `dist/` outputs (`217` initial changed source files + post-QA updates vs frozen base `3446a46`) for private repository links, private document paths, cloud drive links, internal planning/decision IDs, remote third-party UI CDN URLs, excluded branding symbols, and workstation filesystem paths.
   - **Result:** `FORBIDDEN_HITS = 0`.
2. **Legacy Public Partner Cleanup & Issue `#63` Boundary:**
   - `scripts/build-cms.mjs` deterministically removes 5 superseded partner files (`foxconn.svg`, `glovitech.webp`, `luxshare.webp`, `samsung.svg`, `tacu.webp`) from `dist/partners/` (`13` files remaining).
   - Frozen legacy `dist/mirror/` remains untouched within frozen Public scope; GitHub Issue `#63` remains **OPEN**.
3. **Production Dependency Vulnerability Audit:**
   - `npm audit --omit=dev --audit-level=high` in root and `cms-v5/` reported `0` high/critical vulnerabilities.
