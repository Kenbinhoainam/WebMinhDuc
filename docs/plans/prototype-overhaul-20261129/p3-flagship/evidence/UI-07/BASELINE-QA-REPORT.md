# BASELINE-QA-REPORT — MinhDucWeb Independent QA (Phase A)

- **Role:** `UI-07` Independent QA Lead, Senior UI/UX Reviewer, Accessibility Specialist & Web Performance Auditor
- **Status:** **`UI07_BASELINE_AUDIT_COMPLETE — READY_FOR_AFTER_COMPARISON`**
- **Audit Date:** `2026-11-30`
- **Source Modification Policy:** **Source Read-Only** (`git status --short` = clean on `main@0ae3b3e4`). Zero app files modified.

---

## 1. Provenance & Deployment Mapping Verification

| Target | URL / Ref | Verified SHA / Build | Hosting & Path Profile | Parity Verdict |
|---|---|---|---|---|
| **Preview** | `https://64a3562e-webminhduc.keybinhoainam.workers.dev/` | Cloudflare Workers static assets (`index-CAypVerj.js`, `index-BJry7kWe.css`, `AdminDemo-DnPZR_LK.css`) | Root-mounted `/`, `x-robots-tag: noindex`, `cf-ray`. Built with `WORKERS_CI`/`CF_PAGES` root flag **without** `MINHDUC_PREVIEW_ORIGIN` (`FND-BL-01`: canonical emits `https://kenbinhoainam.github.io/<path>`). | **Exact `src/` parity** with `7c02dbb4` / `0ae3b3e4` / `24d8db82` / `994141da`. |
| **Live** | `https://kenbinhoainam.github.io/WebMinhDuc/` | `prototype@994141da4d153c6a148e93dfde270c5578f7d39e` (Actions run `46354337529`, `2026-11-30T04:36:36Z`) | GitHub Pages `/WebMinhDuc/` subpath (`index-04X-ERFH.js`, `index-DkRG7Jsn.css`). Moved 1 commit past recorded `4485f93b` (`FND-BL-19`). | **Exact `src/` parity** with `main@0ae3b3e4` (`git diff --stat 7c02dbb4..994141da -- src/` = 0 files). |
| **Local Repo** | `repo-root (qa-ui07-baseline)` | `main@0ae3b3e4c836ffdd06c7ccc87c2d450bcbd164ab` | Default `/WebMinhDuc/` local build (`npm run build`). | `git diff --stat 7c02dbb4..0ae3b3e4 -- src/` = **0 files changed**. |

- **Environment & Toolchain Used:** Google Chrome `158.0.8127.36` (headless Playwright, Ubuntu `24.04` x86_64), Lighthouse `13.6.0`, Node `v22.23.5`, npm `12.2.2`, Python `3.12.16`.
- **Testing Limitation Notice:** All browser checks ran under **Chromium desktop/mobile viewport emulation**. Physical iOS/Android hardware, real Safari/Firefox engines, screen-reader audio output (NVDA/VoiceOver), and real-user field CrUX telemetry were **not** executed and are not claimed.

---

## 2. Automated Test Suite Results (Baseline)

| Suite / Runner | Target | Result | Notes |
|---|---|---|---|
| **19 Local Suites** (`locales`, `build_default`, `test`, `test:seo`, `test:hydration` [26/26], `test:sprint`, `audit:i18n`, `test:review`, `test:catalog`, `test:flagship`, `test:sitemap`, `test:header`, `test:reference`, `cms-w1-store`, `cms-editorial`, `cms-jobs-leads`, `cms-ai`, `s2-b2b-flows`, `v14-forms-demo`) | Local `main@0ae3b3e4` | **19/19 PASS (`EXIT=0`)** | Full logs archived in session scratch. |
| **CMS Integration Chromium** (`tests/cms-integration-chromium.py`) | Preview Workers URL | **PASS (`EXIT=0`)** | Verified live on `https://64a3562e-webminhduc.keybinhoainam.workers.dev`. |
| **S2 Chromium E2E** (`tests/s2-chromium-e2e.py`) | Preview Workers URL | **FAIL (`EXIT=1`)** | Passed 14-width responsive, 5-locale, F01, F03/F04, and Education checks; timed out at line 201 waiting 10s for 132s Hero video `'Xem lại video'` button (`FND-BL-19`). |
| **Playwright Route/Viewport/Locale Matrix** (`audit_public.py`) | Preview (`190` checks) + Live (`16` checks) | **206/206 HTTP 200, 0px page overflow** | Captured **98 Before screenshots**; flagged `FND-BL-01`, `FND-BL-12`, `FND-BL-13`. |

---

## 3. Discipline Audit Summaries (`QA-A` → `QA-E`)

### `QA-A`: Visual Quality, Brand Impression & AI-Template Check
- **Visual System & Brand Impression:** Unlike generic "AI SaaS template" sites (purple/neon gradients, floating blobs, placeholder avatars), the baseline uses a disciplined corporate blue/red palette (`#1b489d`, `#bd1e2d`, `#183653`), clean `Inter`/`Roboto` Vietnamese typography, real workplace/community photography (`21` real Minh Đức photos + `4` clearly disclosed AI concept scenes), and strong industrial B2B/B2C domain credibility.
- **Visual Defects Observed:**
  1. **Header/Hero Submenu Collision (`FND-BL-02`, MAJOR):** On desktop `1280×800`, `1440×900`, and `1920×1080`, opening the `"Dịch vụ"` submenu overlaps the central `.hero-finish-logo` by `4,829–16,507 px²` (`before-home-submenu-1440x900.webp`, `before-home-submenu-1280x800.webp`).
  2. **Header `.brand` Pill Drop (`FND-BL-03`, MAJOR):** On the ended brand finish, `.brand` loses its light pill (`rgba(0,0,0,0)`), leaving dark-blue logo lettering directly over the dark architectural window mullion.
  3. **Masthead Crop & Scrim Defects (`FND-BL-07`, `FND-BL-08`, MAJOR):** `/contact` renders a faded `::after` CSS background slicing off the top half of the company signboard; `/about-us` desktop scrim darkens the front row of team faces behind `"Về Minh Đức"`.
  4. **Legacy 404 & Media Watermarks (`FND-BL-12`, `FND-BL-18`):** `404` uses a dated dark `.page-hero` with near-invisible `#183653` breadcrumb links; video opening frames and `/news` feature photos show baked-in corner `"MD MINH ĐỨC"` watermarks beside the Header logo.
  5. **CMS Visual Polish (`FND-BL-17`, MINOR):** `+ Tạo bài viết mới` renders as a cramped square block; Media grid `3:2` thumbnails crop the top of portrait headshots (`recruitment-field.webp`).

### `QA-B`: UX & Conversion Journeys (`B2B`, `B2C`, `Education`, `Contact`, `CMS`)
- **B2B (`/` & `/services`):** Home B2B F01 inline form is clear and works end-to-end (`DEMO-xxxx` receipt → `/admin-demo`). However, on `/services/:slug` (`FND-BL-05`), clicking top `"Gửi nhu cầu nhân lực"` opens a modal F01 that duplicates the bottom `#service-inquiry` form (`2` disconnected drafts). On `/services` mobile (`390×844`), the 2-model comparison table hides column 3 (`Cho thuê lao động`) offscreen (`FND-BL-04`).
- **B2C (`/jobs`, `/saved-jobs`, `/careers`):** Filtering, empty state (`Xóa bộ lọc` + Hotline), closed job protection (`MD005`), and F03/F04 validation work cleanly. Gaps against `SPEC-PUB-03`: location filter still splits `Bắc Ninh` and `Bắc Giang`, `#f03-phone-hint` is absent (`FND-BL-14`), and Home vertical height (`6,934 px` @1440 / `8,804 px` @390) exceeds the `6,200 / 7,900 px` budget (`FND-BL-15`).
- **Education (`/education`, `F05`/`F06`):** `AttachmentPicker` correctly blocks `>5 MB` and `>3` files and accepts valid `.pdf`. However (`FND-BL-06`), selecting a closed program (`tu-xa-quan-tri`) in F06 does not show a proactive `role="alert"` + 1-click switch to F05, and switching F06 → F05 wipes typed form fields.
- **Contact & Trust:** Missing honest explanation under Phúc Long office regarding `"Cty TNHH MD668 VINA"` displayed on the Google Maps embed (`FND-BL-07`).

### `QA-C`: Responsive & Browser Matrix (`320`–`1920px`, `200%` Zoom, Landscape)
- **Zero Page Horizontal Overflow:** `0px` `documentElement.scrollWidth - innerWidth` across all 11 tested viewports (`320×740`, `360×800`, `390×844`, `430×932`, `768×1024`, `1024×768`, `1280×800`, `1440×900`, `1920×1080`, `844×390` landscape, `720×450` 200% zoom) across Preview and Live.
- **Responsive Failures:** Inner `.service-table-scroll` (`620px`) clips text on `/services` at `320px`, `390px`, and `720px` (200% zoom) (`FND-BL-04`). Touch targets `<44×44px` exist on `/consultation` (`13×13px` radios/checkboxes), `/education` (`41×44px`), `/khong-ton-tai-404` (`310×20px`), and policy breadcrumbs (`15px` height) (`FND-BL-12, 13`).

### `QA-D`: Functional & CMS Baseline (`CMS-P01..P06`, `F01..F06`, `5 Locales`)
- **CMS Functional Integrity (`16/16 AC PASS`):** Unsaved Guard (3 branches), empty-article validation, draft/published isolation, slug locking, 25 curated media items (`0` HR2B, `0` broken images), 5-locale draft/approved isolation + transparent VI fallback, job/education closing sync, AI draft block + `REV-SEED`/`REV-001` snapshot + 4 channels + error/retry + social bank, F01–F06 queues + `MD-003` duplicate alert + CSV BOM/CRLF, Reset (Cancel/Escape/Confirm), and `/en`/`/ja/admin-demo` VI-only boundary + SPA locale restoration all **PASS** on Workers Preview.
- **Public i18n/Brand Defect (`FND-BL-09`):** Consistent `Minh Đức Vina` brand name is missing on `/about-us`, `/contact`, Footer, Mobile Drawer, and CJK/Kana headings (`明德`, `민득`, `ミンドゥック`), and `/en/about-us` retains accented `Hải Phòng` / `Hải Dương`.

### `QA-E`: Accessibility, SEO & Performance (`Lab vs Field`)
- **Accessibility:** Skip-link (`3px #075fb9`), keyboard `Escape` focus return (submenu, drawer, `ChapterNav`, CMS modals), `prefers-reduced-motion: reduce`, `RevealFrame` bidirectional `.motion-pending`/`.motion-visible`, and `0` transitions `>320ms` all **PASS**. However, **Lighthouse 13.6.0 Accessibility** flagged `label-content-name-mismatch` (WCAG 2.5.3) on `.language-trigger` and 5 `.service-gallery-card` links (`FND-BL-11`), alongside `404` breadcrumb contrast (`FND-BL-12`) and sub-44px targets (`FND-BL-13`).
- **SEO & Privacy:** `noindex,nofollow` (meta + `x-robots-tag`) active across Preview & `/admin-demo`, `0` HR2B network calls, `0` external AI/social/upload calls, `0` CMS storage leaks. **Preview canonical defect (`FND-BL-01`)** points to `https://kenbinhoainam.github.io/<path>`.
- **Performance (Lab Metrics Only — NOT Field CrUX):**

| Target | Perf | A11y | BP | SEO | FCP | LCP | CLS | TBT | Speed Index | Total Weight |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---|
| **Preview `/` Mobile** | **67** | 100* | 100 | 69 (`noindex`) | 1.1 s | 2.0 s | 0.004 | **3,810 ms** | 4.0 s | 3,934 KiB (MP4 `3.2 MB`) |
| **Preview `/` Desktop** | **77** | 100* | 100 | 69 (`noindex`) | 0.4 s | 0.5 s | 0.002 | **520 ms** | 1.4 s | 4,711 KiB |
| **Preview `/admin-demo` Desktop** | **88** | 100 | 100 | 66 (`noindex`) | 0.4 s | 0.4 s | 0.023 | **280 ms** | 1.1 s | Redirect `260ms` + forced reflow |
| **Live `/` Mobile** | **65** | 100* | 100 | 66 (`noindex`) | 2.3 s | 2.3 s | 0.004 | **2,430 ms** | 4.0 s | 6,942 KiB |

*\*Note: Lighthouse weighted score printed `100` while individual audit `label-content-name-mismatch` scored `0` (WCAG 2.5.3 manual/unweighted flag in LH 13.6.0).*

---

## 4. Artifact Inventory & Next Gate

- **Artifacts Produced:**
  1. [BASELINE-QA-REPORT.md](./BASELINE-QA-REPORT.md)
  2. [FINDINGS-MATRIX.md](./FINDINGS-MATRIX.md) & [FINDINGS-MATRIX.csv](./FINDINGS-MATRIX.csv)
  3. [FLAGSHIP-BASELINE-SCORECARD.md](./FLAGSHIP-BASELINE-SCORECARD.md)
  4. [REGRESSION-MATRIX.csv](./REGRESSION-MATRIX.csv) (`42` rows: `25` Public AC + `16` CMS AC + `DEMO-01..05`)
  5. [BEFORE-SCREENSHOTS-INDEX.md](./BEFORE-SCREENSHOTS-INDEX.md) (`98` PNG captures in `before-screenshots/`)
- **Phase C Readiness (`AFTER-QA-REPORT` & `FINAL-QUALITY-GATE`):** Blocked on **W3 candidate handoff** (`UI-06` integrated SHA). Once `UI-06` delivers the candidate SHA, `UI-07` will re-run the identical fixtures, compare Before/After screenshots, verify all 25 Public AC + 16 CMS AC / 30 subcases + 5 Demos + approved `#46`/`#47` deltas, and issue `FINAL-QUALITY-GATE`.
