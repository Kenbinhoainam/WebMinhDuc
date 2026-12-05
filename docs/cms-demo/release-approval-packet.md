# Release Approval Packet — CMS V5.1 Production-Like Customer Demo

**Status:** `PREVIEW CANDIDATE VERIFIED LOCALLY & IN QA REMEDIATION — AUTHORITATIVE CI / LIVE PREVIEW LINKS TRACKED ON DRAFT PR #72`  
**Branch:** `integration/cms-v5-1-customer-demo`  
**Target PR Base:** `feat/pub-ref-exec-01` (`3446a46b7c2abf090f37d8d5253257cbd2321435`, Frozen Public Flagship Candidate)  
**Approved CMS V5.1 Baseline:** `7c8badfa880e4c854bf47f00209c0d7bbec87361`  
**Draft PR:** `https://github.com/Kenbinhoainam/WebMinhDuc/pull/72`  
**Verified Pre-QA Code SHA:** `5290806f11da696214841ada626d15734049ed98` *(post-QA head SHA & final CI runs recorded directly on PR `#72` and Issue `#62`)*  
**Live Deployment:** **BLOCKED BY POLICY UNTIL PO APPROVAL** (Strict Preview-First; zero Live promotion to `prototype` or `gh-pages`)

---

## 1. Public Website Base Selection & Rationale

- **Evaluated Candidates:**
  - `feat/pub-ref-exec-01` @ `3446a46b7c2abf090f37d8d5253257cbd2321435` (Draft PR `#71`, frozen Public Preview candidate)
  - `prototype` @ `994141da4d153c6a148e93dfde270c5578f7d39e` (current Live branch combining older static build files alongside source)
- **Chosen Base:** `feat/pub-ref-exec-01` @ `3446a46b7c2abf090f37d8d5253257cbd2321435`.
- **Rationale:**
  1. Direct clean descendant/source candidate with modern Vite SSR prerendering, governance CI gates, verified 5-locale parity, and PO-confirmed metrics without stale compiled files mixed at repository root.
  2. Preserves frozen Draft PR `#71` strictly untouched (`3446a46` unmerged) without performing any unapproved Public UI redesign.
  3. Only narrowly scoped client-only integration additions were layered onto Public (`src/cms-demo-bridge.ts`, `src/DemoPreviewBanner.tsx`, `src/AdminDemo.tsx` sub-build handoff, and `?demoPreview=1` read hooks leaving non-preview visitors unchanged).
- **Open Privacy Tracker Boundary:** `Kenbinhoainam/WebMinhDuc#63` remains **OPEN** for frozen legacy `mirror/` items, while `scripts/build-cms.mjs` prunes the 5 superseded partner files (`foxconn.svg`, `glovitech.webp`, `luxshare.webp`, `samsung.svg`, `tacu.webp`) from compiled `dist/partners/`.

---

## 2. Hosted Sub-Build & Dual-Base Integration Architecture

1. **Isolated Sub-Build Under `/admin-demo/`:**
   - Root build (`npm run build`) executes: `tsc -b` -> Public Vite client build -> Public Vite SSR build -> `scripts/prerender.mjs` (excluding `/admin-demo` from XML sitemaps) -> `scripts/build-cms.mjs`.
   - `scripts/build-cms.mjs` auto-installs `cms-v5/node_modules` via `npm ci --prefix cms-v5` when absent (deterministic Linux lockfile containing `@rolldown/binding-linux-*` and `@tailwindcss/oxide-linux-*`), builds `cms-v5/` with `CMS_BASE_PATH="${hostingBase}/admin-demo/"`, outputs to `dist/admin-demo/`, pre-generates 60 static route directories for GitHub Pages `200 OK` deep-link refresh, generates 4 localized redirect shims (`dist/{en,zh,ko,ja}/admin-demo/index.html`), and writes dual-aware `dist/404.html` restoring dynamic client routes via `sessionStorage`.
   - Dual-Base Parity Verified via both `WORKERS_CI=1` (`/`, `/admin-demo/`) and default Pages (`/WebMinhDuc/`, `/WebMinhDuc/admin-demo/`).

2. **Public <-> CMS Bridge & Production-Like Demo Adapter:**
   - Versioned local stores: `mdv.cms.demo.state.v1` (CMS state), `mdv.demo.bridge.v1` (Public <-> CMS bridge), `mdv.cms.auth.session.v1` (simulated Auth/MFA), `mdv.theme` (isolated CMS theme).
   - Fixed real runtime integration bugs caught during E2E execution:
     - Monotonic `submissionSeq` persisted across browser page loads in `src/cms-demo-bridge.ts` (`peekNextBridgeSequence`) so cross-page F03 duplicate detection never collides at `DEMO-0001`.
     - ISO date normalization (`normalizeIsoDate` / `normalizeBridgeIsoDate` handling `DD/MM/YYYY` CMS strings) in `src/EditorialDate.tsx` & `src/EditorialPages.tsx`.
     - Base-aware URLs (`import.meta.env.BASE_URL`) in `src/DemoPreviewBanner.tsx` and `resolveBridgeMediaSrc`.
     - `EntryHandoff` in `cms-v5/src/app/routes.tsx` routing lead links to prerendered `/leads?form=...&highlight=...` (`200 OK` on F5 hard reload).
     - Preserved `submissionSeq` across `syncBridgePublications` in `cms-v5/src/data/demoAdapter.ts`.

---

## 3. Local Verification Ledger (Latest Build)

| Suite / Check | Result | Exact Coverage |
|---|---|---|
| `npm --prefix cms-v5 run typecheck` | PASS | `0` TypeScript errors |
| `npm --prefix cms-v5 run test:data` | PASS (`30/30`) | 4 files: `xlsxExport.test.ts` (3), `fixture.test.ts` (9), `editorialWorkflow.test.ts` (12), `demoAdapter.test.ts` (6) |
| `cms-demo-integration.mjs --workers-dist=.tmp-workers-dist` | PASS (`0` errors) | Both `PAGES_BASE (/WebMinhDuc/)` & `WORKERS_BASE (/)`: **276** layout cells (`23×3×2` per base), **56** Axe WCAG 2A/2AA audits (`0` critical/serious), deep-link reload, 404 SPA recovery, Public theme isolation, `/articles/art-01` logout guard, `/education?demoPreview=1` isolation, `DEMO-01..08` |
| Core Public & CMS Legacy Suites | PASS | `npm test` (22 checks), `test:hydration`, `test:seo` (240 pages + isolated `/admin-demo/`), `test:catalog`, `test:reference`, `reviewer-flows.mjs`, `admin-demo.mjs`, `admin-interaction.mjs`, `cms-jobs-leads.mjs`, `cms-w1-store.mjs`, `cms-editorial.mjs`, `cms-ai.mjs`, `education-validation.mjs` (plus full pre-freeze flagship/motion/hero suites) |
| Governance & Doc Checks | PASS | `check-docs.py` (`errors: []`), `test_relay.py` (`14` tests OK) |
| Privacy, Forbidden Scan & EXIF Audit | PASS | **829** source/test/doc & compiled `dist/` files scanned (`FORBIDDEN_HITS = 0`); `5/5` superseded partner files pruned from `dist/partners/`; all 7 evidence PNGs & logo lockup `EXIF = 0 / XMP = 0` |
| Dependency Audit | PASS | `npm audit --omit=dev --audit-level=high` (`0` vulnerabilities in root & `cms-v5`) |

---

## 4. Hosted CI, Workers Preview & Independent Gemini QA Evidence

- **Verified CI on Pre-QA Code Commit (`5290806f11da696214841ada626d15734049ed98`):**
  - **Governance CI Run:** `https://github.com/Kenbinhoainam/WebMinhDuc/actions/runs/47518609982` (`Governance contracts`, `Source build and contracts`, `Production dependency audit`, `Preserved artifact browser smoke` — all `success`)
  - **CI Preview Gate Run:** `https://github.com/Kenbinhoainam/WebMinhDuc/actions/runs/47518607852` (`success`)
  - **Deterministic Preview Artifact (`preview-dist.tar`) SHA-256:** `edce4fecb6793b445655499dfd85fae2eba44de10e1259abb88485515f0cc90b`
- **Hosted Cloudflare Workers Preview Verification (on `fb156d584cfe4c7b1fe89566d9f10a3a425edcba`):**
  - **Hosted Preview URL:** `https://fdc0d62a-webminhduc.keybinhoainam.workers.dev/`
  - **Live Playwright & Axe Result (`--url=`):** `PASS [HOSTED_PREVIEW]` — `138` layout cells, `28` Axe WCAG 2A/2AA audits (`0` critical/serious), deep-link reload, 404 SPA recovery, Public theme isolation, `DEMO-01..08`, zero console/page/external/HTTP `>=400` errors.
- **Independent Read-Only Gemini QA (`research` subagent, zero Claude usage):**
  - Audited `fb156d584cfe4c7b1fe89566d9f10a3a425edcba`: reported `0` Critical, `3` High, `5` Medium, `4` Low/Observation.
  - **All `3` High & `5` Medium findings resolved before final push:**
    - Scrubbed `blob:` URLs and ephemeral `sessionOnly` cover/OG asset IDs across `publishedSnapshot` and `revisions[]` (`demoAdapter.ts`), plus immutable shallow-cloned state arrays in `createDefaultPersistedCmsState`.
    - Added `<RequireDemoAuth>` route guard protecting `/articles/new` and `/articles/:id` (`cms-v5/src/app/routes.tsx`).
    - Wired `/education?demoPreview=1` (`src/Education.tsx`) to consume active bridged admissions programs while leaving non-preview `/education` untouched, and documented scoped Public `?demoPreview=1` projections honestly in `PagesScreen` and `functional-audit-matrix.md`.
    - Added free-text phone/email redaction in `src/cms-demo-bridge.ts` and `demoAdapter.ts`, expanded formula-injection neutralization (`/^(?:[\t\r\n]|\s*[=+\-@])/` in `xlsxExport.ts`), preserved `?demoPreview=1` across editorial reader/featured links (`EditorialPages.tsx`, `JobsPages.tsx`), enforced strict JPG/PNG/WebP MIME upload checks + cancel object-URL revocation (`FileUploadPanel.tsx`, `MediaScreen.tsx`, `MediaPickerModal.tsx`), aligned synthetic clock displays (`JobsScreen`, `AppSidebar`, `ReportsScreen`), enforced `piiConfirmed` on the 6-tab XLSX export button (`exports/index.tsx`), and cleaned license/privacy reports.
  - *(Final post-QA remote HEAD SHA, final CI run links, final artifact SHA-256, and final live Workers Preview check are recorded directly on Draft PR `#72` and Canonical Tracker Issue `#62`.)*

---

## 5. Artifacts Included

- [export-and-privacy-report.md](export-and-privacy-report.md)
- [functional-audit-matrix.md](functional-audit-matrix.md)
- [customer-demo-guide.md](customer-demo-guide.md)
- Evidence screenshots (EXIF=0/XMP=0): `evidence/cms-dashboard-{light,dark}.png`, `evidence/cms-leads-{light,dark}.png`, `evidence/cms-exports-{light,dark}.png`, `evidence/public-jobs-demo-preview.png`
