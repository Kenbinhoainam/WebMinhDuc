# QA, Security, Performance & Independent Visual Review Ledger — Corporate Blue V6 + Hardened CMS V5.1

**Branch:** `refine/pub-v6-strict-reference-conformance`  
**Prior Candidate Anchor (`PR #74`):** `098d7a725c687efca61bd5f5f7ef2dfadb8a6b13`  
**Deployed Rollback Anchor (`PR #75`):** `5601570352e180e37442c1677a7c88d6028edda0` *(run `47901691752`)*  
**Tooling Policy:** Zero Claude usage across engineering, asset verification, QA automation, and independent visual review.

---

## 1. Dual-Profile Builds, Security Scans & Deterministic Manifest

- **GitHub Pages Profile (`/WebMinhDuc/`):** `npm run build` (`generate-locales.mjs --check`, `tsc -b`, `vite build`, SSR build, `prerender.mjs`, `build-cms.mjs`) -> Exit `0`.
  - **Strict Whole-Artifact Scan (`node scripts/security/scan-artifact.mjs --dir dist`):** `total_files: 636`, `scanned_text_files: 402`, **`findings_count: 0`, `status: "PASS"`**.
- **Cloudflare Workers Profile (`WORKERS_CI=1`, `/`):** Build + `scan-artifact.mjs --dir dist` -> **`0` findings, `status: "PASS"`** *(standard `/WebMinhDuc/` build immediately restored afterwards)*.
- **Static Analysis, i18n, Governance & Dependency Gates:**
  - `npx tsc --noEmit`: **`PASS` (`0` errors)**.
  - `node scripts/security/sast-static-check.mjs`: `234` code files + `5` workflow files scanned -> **`0` findings (`PASS`)**.
  - `cms-v5` TypeScript check (`npm --prefix cms-v5 run typecheck`) + Vitest (`npm --prefix cms-v5 run test:data`): **`4` files, `33/33` tests (`PASS`)**.
  - `npm run test:xlsx`, `node tests/verify-po-approval.test.mjs`, `node tests/prepare-rollback-artifact.test.mjs`: **`PASS`**.
  - `npm run audit:i18n`: `0` non-brand Vietnamese UI leaks across `en`, `zh`, `ko`, `ja` (only expected brand/place/person names such as `Minh Đức Vina` and `Ms. Dương Thị Luyên`).
  - `python scripts/governance/check-docs.py`: `86` managed files checked -> **`errors: []` (`PASS`)**.
  - `npm audit --omit=dev` (root & `cms-v5`): **`0` vulnerabilities (`PASS`)**.
- **Deterministic `dist/` Artifact Manifest (`/WebMinhDuc/`):**
  - **Total Files:** `636` | **Total Size:** `100,076,466` bytes
  - **Combined Deterministic Manifest SHA-256** *(sorted `<posix-rel-path>:<sha256>\n`)*: `bf56dfa0a2be1bb4ead8ad281ba49ef8a0bca62c351a7ebbd702b619ee1a3af2`
  - `dist/index.html` SHA-256: `1c1aadeae25a42bb3ea007ea2f18aee3893934e1456b0549eeed3153c1bf7703`
  - `dist/admin-demo/index.html` SHA-256: `c0304fa8bf55664ba1766d33cc7a251a808f6f80ab2c2ab80f10b933501a59d3` (**exact byte parity verified** vs deployed `PR #73` `cca10ef7` CMS V5.1 artifact).

---

## 2. Automated Test Suite Ledger (Canonical + Reconciled + Legacy Boundary)

- **All `12` Canonical `package.json` Suites (`0` failures, post-final-edit):**
  `test` (`22/22` checks), `test:catalog`, `test:seo` (`240` HTML pages + isolated `/admin-demo/`), `test:hydration` (`24` routes), `test:sprint`, `test:review`, `test:sitemap`, `test:header`, `test:motion`, `test:reference`, `test:flagship` (`navigation`, `locale-selector`, `partners`, `test:carousel`, `test:motion`, `media`, `image-fallback`, `test:hero`, `flagship-review`), `test:security`.
- **New Strict-Conformance Regression Suite & Reconciled Unlinked Suites (`0` failures, post-final-edit):**
  - `tests/rev-v6-contracts.mjs` (`REV-01`..`REV-07`, `REV-12`, `REV-13`, modal isolation, Canva P14 consultation card): **`PASS`**.
  - `tests/cms-editorial.mjs`, `tests/cms-jobs-leads.mjs`, `tests/s2-residual-files.mjs` (`10/10` F04/F06 locales), `tests/s2-b2b-flows.mjs`, `tests/s2-b2c.mjs`, `tests/cms-w1-store.mjs`: **`PASS`**.
  - `node cms-v5/tests/cms-demo-integration.mjs --no-screenshots`: **`PASS`** across dual bases (`Matrix=138 cells`, `Axe=28 audits`, `DEMO-01..DEMO-09`).
- **Legacy Pre-CMS-V5.1 Inline `AdminDemo` Test Ledger (Transparent Historical Status):**
  - `tests/s2-other-pages.mjs` passes all public page checks (`lines 1–127`, including reconciled About `#history-tab-0..3` keyboard tabs & modal, Events, Partners, and Education F05/F06 draft/file history persistence) and stops at `line 130` (`[role=dialog]` on `/admin-demo`), matching `tests/v14-forms-demo.mjs` (`passes lines 1–27`, stops at `line 28`) and `tests/s2-w2-extra-flows.mjs` (`passes lines 1–78`, stops at `line 79`).
  - Reason: `src/AdminDemo.tsx` intentionally replaced the Sprint 1–2 inline modal mock on `/admin-demo` with the handoff route to hardened CMS V5.1 `/WebMinhDuc/admin-demo/`, which is fully tested end-to-end by `cms-v5/tests/cms-demo-integration.mjs`.

---

## 3. Multi-Browser Playwright, 5-Locale, Axe & Motion Telemetry

- **Captured Viewport Matrix (`74` captures, `320px`, `360px`, `375px`, `390px`, `1024px`, `1440px`, `1920px`):**
  - `overflows: 0`, `brokenImgs: 0`, `networkErrors: 0`, `consoleErrors: 0`.
  - **5-Locale Mobile Smoke (`35 / 35` PASS):** `vi`, `en`, `zh`, `ko`, `ja` × `7` core routes (`390×844`) -> `h1Count: 1`, `overflow: false`, `brokenImgs: 0`.
  - **Cross-Browser Smoke (`10 / 10` PASS):** `Firefox` (`5/5`) and `WebKit` (`5/5`) -> `0` page errors, `0` overflows, `0` broken images.
  - **Preserved `1920×1080` Backgrounds (`4 / 4` PASS):** `hero-arch-1920.avif` / `about-hero-1920.avif` (`1920×1072`) decoded cleanly across `/`, `/about-us`, `/careers`, and `/news`; Pillow decoded all `105` shipped `.webp` assets with `0` errors.
  - **`axe-core` WCAG 2.0/2.1 A/AA (`11 / 11` Public Routes Audited):** **`0` critical or serious violations** across `/`, `/about-us`, `/services/{labor-supply,hr-consulting,college-admissions}`, `/jobs?skillLevel=Phổ+thông`, `/jobs/:slug`, `/careers`, `/education`, `/news`, and `/news/nhu-cau-tuyen-dung`.
  - **Empirical HR2B Motion (`motion_metrics.json`):** Verified `1s ease`, `100px` desktop & mobile travel, `matrix(0.6, 0, 0, 0.6, 0, 100)` pending zoom, bidirectional scroll reset (`pendingFramesNow: 11` desktop, `pendingBackTop: 12` mobile), `4s expo-out` CountUp (`staggerMs={600}`, resetting `["0+","0+","00","0+"]` offscreen), `500ms ease-in-out scale(1.05)` hover zoom, and `hiddenFrames: 0` under `prefers-reduced-motion: reduce`.

---

## 4. Clean Lighthouse Benchmarks (`6 / 6` Gzip-Served Runs)

Measured over local static `http://127.0.0.1:4177/WebMinhDuc/` with standard gzip compression and Chrome headless flags (`--preset=desktop` / `--form-factor=mobile`):

| Route & Form Factor | Performance | Accessibility | Best Practices | SEO *(Prototype `noindex`)* | FCP | LCP | CLS | TBT |
|---|---|---|---|---|---|---|---|---|
| **Home (`/`) Desktop** | **100** | **100** | **100** | `66` | `242ms` | `475ms` | `0.0151` | `5ms` |
| **Home (`/`) Mobile** | **98** | **100** | **100** | `66` | `1714ms` | `2062ms` | `0.0000` | `62ms` |
| **About Us (`/about-us`) Desktop** | **100** | **100** | **100** | `66` | `296ms` | `457ms` | `0.0022` | `0ms` |
| **About Us (`/about-us`) Mobile** | **99** | **100** | **100** | `66` | `889ms` | `1656ms` | `0.0269` | `112ms` |
| **Article Reader (`/news/nhu-cau-tuyen-dung`) Desktop** | **100** | **100** | **100** | `66` | `303ms` | `488ms` | `0.0000` | `0ms` |
| **Article Reader (`/news/nhu-cau-tuyen-dung`) Mobile** | **98** | **100** | **100** | `66` | `1357ms` | `2258ms` | `0.0000` | `0ms` |

*(Note: Lighthouse `SEO` category reports `66` solely because prototypes intentionally enforce `<meta name="robots" content="noindex, nofollow">` per PO policy.)*

---

## 5. Independent Visual & Conformance Gate (Gemini Only — Zero Claude)

- **Reviewer:** Read-Only Gemini Reviewer (inspected all `15` side-by-side Canva plates `01`..`14` + `02b`, overlays, `54` section crops, `1920px` background crops, `motion_metrics.json`, `refined_full_audit.json`, `lh_summary.json`, and `REV-01`..`REV-13` code/diff state).
- **Verdict:** **`APPROVED_WITH_MINOR_NOTES`** — **`0` Critical · `0` High · `0` Medium · `2` Low** non-blocking notes:
  - **All `15 / 15` Visual Targets Scored `95–98 / 100` (`>= 95/100` gate passed)** (`01`: 97, `02`: 97, `02b`: 98, `03`: 97, `04`: 97, `05`: 97, `06`: 95, `07`: 95, `08`: 98, `09`: 98, `10`: 97, `11`: 96, `12`: 95, `13`: 96, `14`: 97).
  - **All `REV-01`..`REV-13` Confirmed `PASS`**, Locked files untouched (`0` diff lines vs `098d7a72`).
  - **2 Low Notes Resolved:** (1) Updated `motion-spec-hr2b.md` to match the calibrated `1s`/`100px` and `HomeAbout` `duration={4000}, staggerMs={600}` (`4800ms` total sweep) telemetry accurately; (2) Preparing sanitized branch commit/push & remote CI verification under `AGENTS.md`.

---

## 6. V6 Continuation Verification (`POST-01..06`, Homepage Contact, Cinematic Video Modal & Withheld Asset Purge)

- **Homepage Single Canva P1 Form (`src/HomeContact.tsx`, `src/contact-home.css`):** Verified `0` `.form-mode` tabs on `#business-contact`, `6` canonical service options (`labor-supply`, `labor-leasing`, `recruitment`, `hr-consulting`, `college-admissions`, `other`), left-icon input alignment, zero horizontal overflow across `320px..1920px`, 5-locale translation parity (`audit:i18n` `0` non-brand UI leaks), `?service=` preselection, `#business-contact` focus, JSDOM-safe live field validation, and end-to-end persistence of `company`, `service` (`context`), and `notes` into locked CMS V5.1 `F02` Leads (`cms-demo-integration.mjs` + live Playwright check).
- **Cinematic Hybrid `<VideoLightboxDialog>` (`src/VideoLightboxDialog.tsx`, `src/video-modal.css`):** Resolved missing `.pub-video-dialog*` production CSS rules; verified dark-navy backdrop + centered panel (`background !== rgb(255,255,255)`), zero vertical scrollbar (`scrollHeight === clientHeight` at `1440×900`, `1280×720`, `768×1024`, `390×844`, `320×568`), `44×44` control targets, edge-to-edge full-width mobile playlist drawer (`<= 767px`), playback speed (`0.75x–1.5x`), chapter seek pills, background scroll lock (`pub-video-modal-open`), Escape/backdrop/unmount cleanup, and focus restoration across Chromium, Firefox, and WebKit.
- **`POST-01..06` & Withheld Photo Purge:**
  - Purged active usage of `team-flag-salute.webp` in `src/editorial-data.ts` (`culture-birthday.webp`).
  - Rebuilt `BusinessSetupDiagram` (`POST-01`) with 5 stacked isometric discs and aligned dashed horizontal connectors across all 5 pillars (`01..05`).
  - Reconciled `/about-us#open-letter` close (`POST-02`), general F05 admissions mapping (`POST-03`), `npm run test:v6` CI integration (`POST-04`), all-14 before/after captures (`POST-05`, `0` broken images, `0` critical/serious Axe violations across `8` public routes), and rollback baseline `5601570352e180e37442c1677a7c88d6028edda0` (`POST-06`).

---

## 7. Task 05 14-Target Visual & Image-Quality Closure (Post-`369f9824` Fixes)

- **Preceding Live Official Baseline / Rollback Anchor:** `369f9824754dfa2a5410aa462f42ac353e6ab26f` (`pages-dist.tar` SHA-256 `6143b6fc2c2837a0f625419b2f8b56313cae5500ecf5beded22adaf660d5d047`, Actions release run `47948290065`).
- **Resolved Source & Preload Defects (`DEF-01`..`DEF-06`):**
  1. `src/ServiceShowcase.tsx`: widened `HOME_SOLUTION_SIZES` to `(min-width: 1200px) 860px, (min-width: 768px) 84vw, 135vw` so `aspect-ratio: 0.92` Homepage Solution cards select crisp `960w`/`1024w` variants instead of upscaled `420w`.
  2. `src/pages/info/ServicesPages.tsx` & `src/pages/info/data.ts`: switched `/services/college-admissions` wide `ServiceDecision` banner to `learning-space.webp` (`1600×900`, `1240px` sizes -> `upX 0.77`), switched `college-admissions` hero right card (`530×395`) to `business-team.webp` (`960×780`), and switched `card.photo` to `admissions-seminar.webp`.
  3. `src/HomeAbout.tsx`: widened `IntroPosterPicture` `sizes` to `800px` desktop (`1024×576` variant).
  4. `src/Education.tsx`: widened `.education-directory-photo img` `sizes` (`700px` desktop -> `hero-arch-1024.webp`) and program card `responsiveImage(..., '440px')` with `decoding="sync"` on linked track cards.
  5. `scripts/prerender.mjs`: aligned `educationHeroPreload` to `homePosterPreload` (`hero-arch-*`) and stripped duplicate body `hero-arch` preload on `/education` (eliminating stale `learning-space.webp` preload contention on `/education`).
  6. `src/HomeEditorial.tsx` & `src/EditorialPages.tsx`: widened `HomeEditorial` wide story `imageSizes` (`500px`) and `ArticlePhoto` desktop `sizes` (`800px`).

### 7.1 Layout Precision, Sticky Map & `#open-letter` Portrait Verification (`MinhDucWeb-Platform#28`)

- **Coherent Layout Rails (`public-tokens.css`):** Unified desktop rails on Homepage and About Us (`--pub-rail-std`: `min(1200px, calc(100% - 160px))`, `--pub-rail-wide`: `min(1280px, calc(100% - 160px))`, `--pub-section-y-refined`: `clamp(48px, 4.4vw, 68px)`) with zero global route container regressions. At `1440x900` (`reducedMotion: 'reduce'` measured DOM), About Us total height tightened from `6089px` before to `5594px` (`-495px`) and Homepage measured `4674px` (`1200px` rails / `1280px` wide `#business-contact` & `#vision-mission` & `#core-values` variants, four uniform `285x124` Home stat cards, `384x400` solution cards, `188x86` 6x2 partner tiles, `541x447` lead news overlay, two-column `Email`/`Company` `245x48` inputs + `504x48` select + `504x76` notes + `504x50` submit button on Homepage F02).
- **About `#open-letter` Executive Portrait Refinement (`/about-us#open-letter`):**
  - Created an isolated, cropped and fringe-decontaminated WebP derivative `public/assets/minhduc-v6/openletter-leader-duong-thi-luyen-cutout.webp` (`400x580`, `0px` bottom padding, `41,184 B`, zero EXIF) strictly from the authentic executive portrait while preserving `public/assets/minhduc-v6/leader-duong-thi-luyen-cutout.webp` (`480x600`) untouched for `#leadership`.
  - Evaluated `60:40` (`minmax(0, 1.48fr) minmax(340px, 1fr)` -> `692.25px / 467.75px`, `57.7% / 39%`) vs `65:35` (`754.39px / 405.59px`, `62.9% / 33.8%`) side-by-side at `1440px`: retained `60:40` because paragraphs remain bounded at `64ch` while the `467.75px` portrait column keeps the executive silhouette balanced rather than pushed against the right rail margin.
  - Measured `#open-letter` rendered height `639.9px` at `1440px` (`397x576` rendered, `63.9px` top sky headroom vs `201px` before, `0px` bottom gap), `630.1px` at `1280px` (`353x512`, `0px` bottom gap), `663.3px` at `1024px` (`297x430`, `0px` bottom gap), `998.8px` stacked at `768px` (`269x390`), and `1230.4px` stacked at `390px` (`269x390`, `opacity: 1` when scrolled into view, `scrollOverflow: false` across all tested breakpoints). Leveled middle `#leadership` card head-to-shoulder height (`padding-top: 24px`) across three uniform `336x420` cards (`bodyHeight: 92px`).
- **Contact Bounded Sticky Map (`/contact` — `contact-reference.css`):**
  - Removed the `max-height: 800px` desktop rule that previously disabled sticky on common laptop heights and replaced the fixed `540px` iframe height with a flex viewport-bounded `.contact-map` (`max-height: calc(100dvh - var(--header-height, 80px) - 36px)`) and responsive `.contact-map-canvas` (`height: clamp(240px, calc(100dvh - var(--header-height, 80px) - 270px), 500px)`).
  - Verified Playwright scroll sequences (`0%`, `25%`, `50%`, `75%`, `100%`) across desktop `1440x900` (pinned `top: 100`, `bottom: 879.3 <= 900`, unpins at `.contact-reference-layout` bottom `561.4` above footer `633.4`), short desktop `1440x760` (pinned `top: 100`, `bottom: 744 <= 760`, stops at `504.4` cleanly above footer), `1280x720` (`top: 100`, `bottom: 704 <= 720`, stops at `471.3` above footer `535.3`), and `1024x768` (`top: 100`, `bottom: 752 <= 768`, stops at `475.6` above footer `526.8`), plus normal static document flow at `768x1024` and `390x844`, `3` distinct office map embeds (`Phúc Long`, `Rùa Vàng`, `KCN Đông Mai`), and taller `?form=F01` mode (`formHeight: 1249px`, `mapHeight: 779px`).
- **Responsive Matrix & WCAG Audit:** Verified `165 / 165` responsive checks (`11` widths `320..1920` × `5` locales `vi/en/zh/ko/ja` × `3` routes `/`, `/about-us`, `/contact`) with `0` horizontal overflows, `0` nav wraps, `0` header geometry regressions (`80px`/`72px`), `0` page errors, and `0` critical/serious/moderate/minor Axe WCAG 2.1 AA violations across `vi_home`, `vi_about`, `vi_contact`, `en_home`, and `ja_about`.
- **Direct Official Release & Live Verification (`49e272f1`):** Released commit `49e272f17d923cf88b87c7b7513861f5b0fd543f` via GitHub Actions `release-and-rollback.yml` run `https://github.com/Kenbinhoainam/WebMinhDuc/actions/runs/47963552627` (`success`, PO approval `https://github.com/Kenbinhoainam/WebMinhDuc/pull/75#issuecomment-7502070493`, `pages-dist.tar` SHA-256 `af00c0888d41490ca577a007692791143070a3208c7fd998652328eac369681f`, preceded by green `CI Preview Gate` `47962592946` and `Governance CI` `47962593216`). Live Playwright checks against `https://kenbinhoainam.github.io/WebMinhDuc/` confirmed HTTP `200` and `0` page errors across `/`, `/about-us`, `/contact`, and `/admin-demo/` (`Inter Variable`, zero Public CSS leakage), `1200px` Home rail, four `285x124` stat cards, same-row F02 `Email`/`Company`, `#open-letter` derivative `400x580` (`397x576`, `0px` bottom gap), bounded sticky `/contact` (`1440x900` pinned `top: 100`, `bottom: 879.3`; `1440x760` pinned `top: 100`, `bottom: 744`; static `390x844`; `3` unique office map URLs).
- **ChatGPT Image Generation Scope:** All `24` canonical entries in the external asset handoff manifest and all `13` pending ChatGPT generation requests remain open; zero ChatGPT-generated assets have been supplied or integrated into this release candidate (`approved/` contains only `README.md`), and authentic executive cutouts, official certificates, partner marks, logos, and documentary photographs remain untouched.

---

## 8. Batch 01 Designer Originals & AI01 Headhunt Verification (`feat/visual-assets-batch-01`)

- **Isolated Worktree & Preceding Live Anchor:** Branched from `7575aeb875cee2ac67db4f73613d17e3ee8a0f54` over live baseline `49e272f17d923cf88b87c7b7513861f5b0fd543f` (`pages-dist.tar` SHA-256 `af00c0888d41490ca577a007692791143070a3208c7fd998652328eac369681f`, run `47963552627`); `.github/workflows/ci-preview-gate.yml` rollback baseline synced to `49e272f1`.
- **Derivative Verification (`48` files in `public/assets/minhduc-v6/`):** Pillow decode verified all `48` zero-upscale AVIF/WebP derivatives (`exif=0`); rejected interpolated `1200×1500` derivative, held unmapped `D03`/`D08`, excluded reference-only `D02`/`D06`, and kept all remaining `pending.json` asset IDs open.
- **Dual-Profile Builds & Artifact Parity:**
  - GitHub Pages (`/WebMinhDuc/`, restored): `685` files, `103,905,134` bytes, `npm run scan:artifact` **`PASS` (`0` findings)**.
  - Cloudflare Workers (`WORKERS_CI=1`, `/`): build + `npm run scan:artifact` **`PASS` (`0` findings)**.
  - `dist/admin-demo/index.html` SHA-256: `c0304fa8bf55664ba1766d33cc7a251a808f6f80ab2c2ab80f10b933501a59d3` (**exact byte parity preserved**).
- **Playwright Visual + Axe Matrix & Interactions:** `40 / 40` route × viewport checks (`10` routes × `1440×900`, `1280×720`, `768×1024`, `390×844`) reported **`0` failures**, **`0` broken images**, **`0` horizontal overflows**, **`0` console/page/HTTP errors**, **`0` critical/serious Axe issues** (settled `reducedMotion` check matching in-viewport scroll state for `#home-editorial`), locked **`80px`/`72px`** header heights, `<VideoLightboxDialog>` open + Escape close pass, and F02 `"Đã hoàn tất gửi thử"` pass.
- **Independent Non-Claude QA Audit (Gemini `research` subagent):** Inspected screenshots against Canva refs, locked files, shared-asset preservation, and manifest provenance; surfaced skipped `videoModal` selector (`dialog[open]` fix verified in re-run) and stale `369f9824` job label in `.github/workflows/ci-preview-gate.yml:171` (updated to `49e272f1`). Public routes render `culture-birthday.webp` with zero `team-flag-salute` references (`tests/rev-v6-contracts.mjs`).
- **Automated Regression, Typecheck, Security & CMS Suites (Post-Edit):** `npx tsc --noEmit`, `cms-v5` `typecheck` + `test:data`, `npm run test:security`, all `14` root `package.json` suites (`test`, `test:catalog`, `test:seo`, `test:hydration`, `test:sprint`, `test:review`, `test:sitemap`, `test:header`, `test:motion`, `test:hero`, `test:reference`, `test:flagship`, `test:v6`, `audit:i18n`), and `node cms-v5/tests/cms-demo-integration.mjs --no-screenshots` (`Matrix=138 cells, Axe=28 audits, DEMO-01..DEMO-09`) all **PASSED**.

---

## 9. Visual Asset System — Batch 02 Verification (`feat/visual-assets-batch-02`)

- **Isolated Worktree & Preceding Live Anchor:** Branched from `5ebaacfa0437a7c35a0ac785fc67d27f4d7d462a` (live Wave E release run `48031961328`, `pages-dist.tar` SHA-256 `0f65832999f5b590621c239bbc664beb8463568ca6ea00d8d4cdd1013d96649c`); `.github/workflows/ci-preview-gate.yml` rollback baseline synced to `5ebaacfa` / `0f658329`.
- **Derivative Verification (`48` files in `public/assets/minhduc-v6/`):** Pillow resize/encode and post-write dimension checks passed for all `48` zero-upscale `.avif`/`.webp` derivatives across 6 accepted Batch 02 assets (`home-contact-bg`, `admissions-wide`, `svc-card-{edu,supply,hrconsult}-portrait`, `svc-recruit-wide`); 2 suboptimal candidates (`MDV-SVC-CARD-RECRUIT-001` portrait and `MDV-SVC-CARD-LEASING-001` portrait with foreground occlusion defect) were rejected.
- **Dual-Profile Builds & Artifact Parity:**
  - GitHub Pages (`/WebMinhDuc/`, restored): `736` files, `108,177,628` bytes, `npm run scan:artifact` **`PASS` (`0` findings across `405` scanned text files)**.
  - Cloudflare Workers (`WORKERS_CI=1`, `/`): build + `npm run scan:artifact` **`PASS` (`0` findings)** + `0` `/WebMinhDuc/` references in `dist/index.html`, `dist/admin-demo/index.html`, and `dist/sitemap.xml`.
  - `dist/admin-demo/index.html` SHA-256: `40bdf67eb0a5e4cd4e44ab2b630d2c4cabe4cfd39c9daec9620a49a5ddd0580b` (**exact byte parity with `5ebaacf` baseline preserved**).
- **Playwright BEFORE vs AFTER Evidence & WCAG Contrast:**
  - `20 / 20` viewport × route telemetry checks (`desktop-1x` `1440×900`, `desktop-2x`, `tablet-1x` `768×1024`, `mobile-2x` `390×844` across `/`, `/services/`, `/services/college-admissions/`, `/services/recruitment/`, `/about-us/`) passed with **`0` broken images**, **`0` horizontal overflows**, **`0` console/page errors**, and locked **`80px`/`72px`** header heights.
  - Non-VI locale smoke (`/en/`, `/zh/`, `/ko/`, `/ja/`) reported `0` broken images and `0` horizontal overflows; F02 Home Contact form submitted cleanly (`DEMO-0001` session receipt); `/admin-demo/` loaded cleanly (`0` errors, `0` broken images).
  - Rendered contrast sampling on `#business-contact` confirms `#cfe2ff` labels achieve `8.83:1` (desktop left text column gutter), `6.36:1` (desktop lower campus backdrop glow), and `5.66:1` (mobile contact footer gutter), exceeding WCAG 2.1 AA (`>= 4.5:1`).
  - Zero runtime upscaling across all newly wired variants (`0.69x–0.98x` selected variant scale width & height after `16:9` `.pub-contact-media` and responsive `sizes` alignment) except the explicitly documented `admissions-wide` `1916w` asset on `1238px @ 2x` (`1.29x` displayed width, native master ceiling `1.55x`).
- **Independent Non-Claude Visual & Security/Regression Audits:** Independent audits flagged `1` High responsive overlay overlap on `/services/recruitment` `.cb-capabilities-media` (`<= 1023px`), `1` Medium aspect stretch on stacked `.pub-contact-media` (`<= 1023px`), and `4` Low `sizes`/docs/tests polish items. All findings were resolved (`.cb-capabilities-grid` stacks cleanly and `.cb-capabilities-overlay` moves below the photo via `position: static` at `<= 1023px`; `.pub-contact-media` locked to `aspect-ratio: 16 / 9`; `admissions-wide` & `svc-recruit-wide` `sizes`, release manifests, docs, and `tests/rev-v6-contracts.mjs` updated) and re-verified with rebuild, security/regression suites, and refreshed Playwright captures.
- **Automated Regression, Typecheck, Security & CMS Suites (Post-Edit):** `npx tsc --noEmit`, `cms-v5` `typecheck` + `test:data` (`6` files, `42` tests), `npm run test:security` (`243` code files + `5` workflow files, `0` findings, `verify-xlsx-ooxml` pass), `python scripts/governance/check-docs.py`, all `14` root `package.json` suites (`test` `22` checks, `test:catalog`, `test:seo` `240` pages, `test:hydration` `24` routes, `test:sprint`, `test:review` `40` routes/states, `test:sitemap`, `test:header`, `test:motion`, `test:hero`, `test:flagship`, `test:reference`, `test:v6`, `audit:i18n`), and `node cms-v5/tests/cms-demo-integration.mjs --no-screenshots` (`Matrix=138 cells, Axe=28 audits, DEMO-01..DEMO-11` including Waves A–E `CMS-PII-V2` & `CMS-CONTENT-V2`) all **PASSED**.

---

## 10. Visual Asset System — Batch 03 Consolidated R3 Verification (`feat/visual-assets-batch-03`)

- **Isolated Worktree & Reconciled Live Anchor:** Branched directly from verified live release `6fdeb3ebacead39718beceb1a2514eb6625d827d` (`PR #80` `PUB-SVC-DS-01`, release run `48216019503`, `pages-dist.tar` SHA-256 `7c31c91f78c768b4be060111f7b41fefec340d27801f69b6baa436f400031d0d`); `.github/workflows/ci-preview-gate.yml` rollback baseline synced cleanly to `6fdeb3eb` / `7c31c91f...` + `/WebMinhDuc/services/` HTTP smoke check.
- **Asset Cleanup, Branding & Zero-Upscale Derivative Verification (`46` new files in `public/assets/minhduc-v6/`):**
  - Pixel-cleaned incidental marks (space-grey tablet silhouette & grey-jacket simulated badge on `svc-recruit-landscape`; 4 uniform chest tags on `svc-supply-landscape`) verified cleanly at 300%–400% zoom with preserved fabric weave, pocket stitching, and zero color bleed.
  - Verified exact official `MinhDuc-Official-Logo` geometry & palette (`#bf1e2e` / `#19479f`, `<0.4%` AR variance, zero halos) across `svc-edu-landscape`, `svc-recruit-landscape`, and `svc-card-leasing-portrait` (`-17.05°` facade warp); rejected and excluded `landscape-architecture-alternate`, re-exported full `1600×900` `svc-leasing-campus` (`RETAIN_EXISTING`), and scoped `svc-hrconsult-card` (`1120×630`) strictly to small `/services` Card 5 slots.
  - Pillow decoded all `46` new `.avif`/`.webp` derivatives with `0` errors, `0` EXIF/XMP/IPTC/ICC metadata chunks, and zero upscaled widths.
- **Dual-Profile Builds, Security & CMS Byte-Parity (Post-Final-Edit):**
  - Cloudflare Workers (`WORKERS_CI=1`, `/`): build + `npm run scan:artifact` **`PASS` (`0` findings)** + `0` `/WebMinhDuc/` references across `dist/{index,admin-demo/index,sitemap.xml,services/index,education/index}`.
  - GitHub Pages (`/WebMinhDuc/`): build + `npm run scan:artifact` **`PASS` (`0` findings across `782` files / `405` scanned text files)**.
  - `dist/admin-demo/index.html` SHA-256: `40bdf67eb0a5e4cd4e44ab2b630d2c4cabe4cfd39c9daec9620a49a5ddd0580b` (**exact byte parity preserved**; locked Header/CMS/Security files untouched).
- **Playwright Multi-Viewport, Hover, 5-Locale & True DPR Scale Telemetry:**
  - `36 / 36` viewport × route checks (`desktop-1x`, `desktop-2x`, `tablet-1x`, `mobile-2x` × `9` routes), `12 / 12` non-VI locale checks (`en`, `zh`, `ko`, `ja` × `/`, `/services/`, `/services/labor-supply/`), and `/admin-demo/` all passed with **`0` broken images**, **`0` horizontal overflows**, **`0` console/page/HTTP errors**, and locked **`80px`/`72px`** header heights.
  - Remediated tablet `/services/` Card 5 horizontal split (`42fr:58fr` -> `56fr:44fr`, `16:10`), `/education` `tu-xa-quan-tri` framing (`svc-recruit-wide` `4:3` `center 20%` inside `6:5`), and responsive `sizes` across `ServicesDirectoryPage.tsx`, `ServicesPages.tsx`, and `Education.tsx`, bringing true disk-vs-DPR cover scaling across all `44` Batch 03 + `svc-recruit-wide` renders into **`0.353x–0.982x`** (`0` runtime upscaling).
  - Verified Homepage Card 2 (`center 48%`) top-left scrim clearance across all 5 locales (`VI`/`EN`/`ZH`/`KO`/`JA`) and desktop `scale(1.05)` hover logo preservation on Specialist Cards 3 & 4.
- **Independent Read-Only QA Verdict (Zero Claude Usage):**
  - Independent `Brand Identity & Canva Reviewer`: **`PASS` (`0` defects; `46/46` metadata/decode clean, exact brand logo fidelity)**.
  - Independent `Visual & Brand QA` (re-verification): **`PASS` (`0` Critical / High / Medium / Low)**.
  - Independent `Regression, Performance & Security QA` (re-verification): **`PASS` (`0` findings; all `17` suites, `cms-demo-integration.mjs`, `tsc --noEmit`, `cms-v5 typecheck` + `42/42` Vitest, `check-docs.py`, and refreshed `after/telemetry.json` verified after final code/CSS edits)**.

---

## 11. MDS-REC-01 Stage 2 Integrated Verification (`feat/mds-rec-01-unified-ds-integration`)

- **Reconciled Official Base & Rollback Baseline:** Rebased directly onto Batch 03 receipt head `f9f284d57deb657ae13adcdd65fda4a1707f912a` (live official Pages release `6194a7822a152f6d7c0010e5d9f1ac6d8c9b87be`, `pages-dist.tar` SHA-256 `03d5b0f694f57c893dd804598e5c3b65e22078b28a9788824a282253c953d6db`, release run `48235034319`); synced `.github/workflows/ci-preview-gate.yml` with `fetch-depth: 0` and wired `test:tokens`, `test:scope-lock`, and `tests/mds-rec-01-contracts.mjs`.
- **Zero-Exemption Token Parity, Scope Lock & Contracts:** Strict `npm run test:tokens` (`99` DTCG tokens, `0` undefined refs, `0` exemptions, `27` manifest assets binary-verified), `npm run test:scope-lock` (`0` violations vs `f9f284d5`), `npx tsc -b`, `cms-v5` `typecheck` + `test:data` (`6/6` files, `44/44` tests), `tests/mds-rec-01-contracts.mjs`, `audit:i18n`, and all root regression suites pass cleanly after Stage 2 edits.
- **Dual-Base E2E, Multi-Browser Playwright & Security:** `cms-demo-integration.mjs` passes on both `PAGES_BASE (/WebMinhDuc/)` and `WORKERS_BASE (/);` 3-browser Playwright audit (`Chromium`, `Firefox`, `WebKit`), `36` route screenshots, `wcag21aa` Axe audits (`0` critical/serious), `Be Vietnam Pro`/`.site-header` font isolation across 5 locales, live `art-03` `isFeatured` snapshot isolation + republish demotion, `sast-static-check.mjs` (`0` findings), and `gitleaks` (`0` leaks) pass cleanly.
- **Independent Non-Claude Review Gate (Gemini Only):** Gated on dual independent read-only Gemini auditors (`Visual/Motion/A11y` and `Engineering/Security`, zero Claude usage), with Stage 1 (`a03c407f`) verified `VERDICT: APPROVED` and Stage 2 re-review recorded in the private PO tracking packet.
