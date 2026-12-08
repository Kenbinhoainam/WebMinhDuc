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

- **Homepage & About Rail Margins (`issuecomment-7500607296`):** Verified across desktop (`1440x900`) and tablet/mobile viewports with `0` horizontal overflows and balanced section rails (`public-tokens.css`, `home-reference.css`, `home-about.css`, `home-partners.css`, `service-showcase.css`, `home-editorial.css`, `contact-home.css`, `footer-reference.css`).
- **Contact Bounded Sticky Map (`issuecomment-7500607296`, `/contact`):** Verified in Playwright on `1440x900` across top (`scrollY=0`), scrolled mid-page (`scrollY=650`: `position: sticky`, `top: 100px >= headerHeight 80px`, `bottom: 879px <= 900px`, zero footer collision), and near-bottom (`scrollY=1573`: stops at grid container bottom `531px` above footer `603px`), reverting cleanly to `position: static` at `1023px`, `768px`, and `390px` with `0` overflow.
- **About `#open-letter` Isolated Portrait (`issuecomment-7500693012`, `/about-us#open-letter`):** Verified `openletter-leader-duong-thi-luyen-cutout.webp` (`400x580`) loads (`complete: true`) and anchors flush cleanly at `1440px`, `900px`, and stacked below copy at `390px` without portrait clipping or text collision, while preserving the 3 existing Leadership cards untouched and leaving authentic executive identity unaltered.
- **ChatGPT Image Generation Scope:** Zero ChatGPT-generated assets have been supplied or integrated into this release candidate (`approved/` contains only `README.md`); authentic executive cutouts, official certificates, partner marks, logos, and documentary photographs remain strictly protected.
