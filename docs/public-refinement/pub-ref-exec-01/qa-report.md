# Independent QA Verification Summary (`PUB-REF-EXEC-01`)

- **Branch:** `feat/pub-ref-exec-01` (base `5588a517436677817fd0531de5a19ccfbdab070e`)
- **Initial Independent QA Audit Commit:** `304d0231ccfec8679b00426823de2cc701bf17e2`
- **Remediated & Re-Verified Commit:** `d698869f6bc3792931c91be1e3b1b7228e1301b5`
- **Overall QA Verdict (`d698869`):** **PASS FOR PREVIEW** (`0` Critical, `0` High code defects; remaining active blockers `QA-H3` are expected Preview-stage PO release gates documented in [`asset-clearance-summary.md`](asset-clearance-summary.md)).

---

## 1. Automated Repository Test Matrix (`d698869`)

All 27 active suites plus `audit:i18n` exited **`0`** after final code and test edits at `d698869`:

| Command / Script | Result | Exit Code | Key Verified Coverage |
| --- | --- | ---: | --- |
| `npm run build` | PASS | `0` | `tsc -b`, client build, SSR build, 245 prerendered pages (`--check` locales verified) |
| `WORKERS_CI=1 npm run build` | PASS | `0` | Workers root-mount build (`index.css` `160.47 kB` / `28.80 kB` gz) |
| `npm test` (`tests/jobs-logic.mjs`) | PASS | `0` | 22 checks (normalization, saved jobs storage safety, file size/MIME validation) |
| `npm run test:catalog` | PASS | `0` | 5-locale catalog parity, whitespace, zero untranslated keys |
| `npm run test:seo` (`route-data`, `seo-output`, `preload-output`) | PASS | `0` | 26 dynamic routes, 245 prerendered pages (`noindex`), homepage font & poster preloads |
| `npm run test:hydration` | PASS | `0` | 26 SSR-vs-client hydration checks across all 5 locales & `/admin-demo` (`0` warnings) |
| `npm run test:review` (`reviewer-flows`, `reviewer-locales`, `jobs-headline-locales`) | PASS | `0` | 40 multilingual DOM routes/states, F01–F06 synthetic flows |
| `npm run test:sitemap` (`sitemap-destinations`, `sitemap-review`) | PASS | `0` | 7 groups / 14 sublinks preserved across all locales |
| `npm run test:header` (`header-reference`, `header-hover-review`) | PASS | `0` | Locked header DOM, zero desktop heading arrows, hover/focus/Escape behavior |
| `npm run test:motion` (`motion`, `motion-repeat-review`, `home-metric-replay`, `home-business-intro`) | PASS | `0` | Bidirectional reveal, 4000ms `expo-out` counter + replay, `#business-contact` F01 hash focus |
| `npm run test:hero` (`hero-review`, `hero-responsive`, `hero-lifecycle`) | PASS | `0` | 16:9 poster-first, 576p/480p variant selection, endcard CTA behavior, no `.mp4` loop |
| `npm run test:carousel` (`home-carousel`, `info-carousel`, `careers-carousel`) | PASS | `0` | Pause/resume controls, reduced motion static mode, touch safety |
| `npm run test:reference` (`reference-structure`, `home-reference-motion`, `info-v13`, `editorial-content`, `editorial-reference`, `home-video-gallery`) | PASS | `0` | 7-section home order, 3/6/3 news structure, 50/50 video modal, WCAG 2.5.3 link structure |
| `npm run test:flagship` (`navigation`, `locale-selector`, `partners`, carousels, motion, `media`, `image-fallback`, hero, `flagship-review`) | PASS | `0` | End-to-end flagship architecture contracts |
| `node tests/home-b2b.mjs` | PASS | `0` | Home F02 default, B2B CTA handoff to F01 |
| `node tests/pub-typography.mjs` | PASS | `0` | Public `--pub-font-text` scoping & Header/CMS isolation |
| `node tests/pub-header-parity.mjs` | PASS | `0` | Header 80px/72px geometry & font token lock |
| `node tests/cms-w1-store.mjs`, `cms-editorial.mjs`, `cms-jobs-leads.mjs`, `cms-ai.mjs` | PASS | `0` | Full CMS store & public sync non-regression |
| `node tests/admin-demo.mjs`, `admin-interaction.mjs` | PASS | `0` | Admin demo isolation & workflows |
| `node tests/education-validation.mjs`, `tests/consultation.mjs` | PASS | `0` | F05/F06 and consultation form validation |
| `node tests/s2-w2-extra-hero.mjs`, `s2-w2-extra-flows.mjs`, `s2-qa-flows.mjs` | PASS | `0` | Endcard/F01–F06 flows & locale switching |
| `npm run audit:i18n` | PASS | `0` | Built HTML audit across 5 locales |

*(Note: `tests/jobs-sprint1.mjs` uses `/tmp/` path semantics specific to Linux CI runners (`Governance CI`) and is verified cleanly inside Linux CI; `tests/s2-common-audit.mjs` references an unmerged Sprint 2 log file absent from `5588a517` and is not part of `Governance CI`.)*

---

## 2. Independent Browser QA Results (`QA-WP-09`)

### Header & Hero Pixelmatch Parity (Remediated `d698869` vs WP-01 Fixtures & Live)

- **Header Parity:** `0` diff pixels (**`0.0000%`**) at `dropdown-1440` (`1440×340`), `header-390-s0` (`390×80`), and `drawer-390` (`390×844`). Computed desktop height `80px`, mobile sticky `72px`, 7 top groups, 14 submenu links, `0` arrows, `.site-header` outside `.pub-type`.
- **Cropped Hero Parity (`<= 0.5%` bar):**
  - `304d023` 7-width sweep: Poster `1920` `0.0000%`, `1440` `0.0000%`, `1280` `0.0000%`, `1024` `0.0002%`, `768` `0.0000%`, `390` `0.3108%` (`829` px), `320` `0.0215%` (`44` px); Endcard `1440` `0.0000%`, `390` `0.0000%`.
  - `d698869` re-verification: Poster `1440` **`0.0000%`**, Poster `390` **`0.3108%`**, Endcard `1440` **`0.0000%`**, Endcard `390` **`0.0000%`**.

### Responsive Matrix & Remediation (`QA-H1`)

- Initial `304d023` matrix flagged a High defect at `1024×768` (`scrollWidth: 1027 > 1024`) caused by `.pub-partner-tile` combining `aspect-ratio: 200 / 104` + `min-height: 102px` without `width: 100%`.
- **Remediated in `d698869` (`src/home-partners.css`):** Set `width: 100%; height: 100%;` and removed constraining `aspect-ratio`, retaining `141.9 × 98 px` cells with clean `14px` gutters at `1024px` (`scrollWidth === 1024`, `overflowX: false`, `overlapCount: 0` across all 5 locales `vi/en/zh/ko/ja`) and **`0` horizontal overflow across all 8 widths (`1920..320`)**, 200% zoom (`640×400` / `720×450`, DPR 2), and 14 inner-page checks (`/about-us`, `/services`, `/jobs`, `/news`, `/contact`, `/education`, `/consultation` at `1440` & `320`).
- **Footer Heights:** `431px` at `1440px` (`<= 440px` budget); `926px` at `390px` (`<= 960px` budget).
- **Carousel Lazy Images:** Scrolling `.pub-solutions .service-gallery-track` at `1440` and `390` (`vi-390` stops `0..998` via Next button) loaded **`28/28` visible images cleanly (`broken: []`)**.

### Accessibility (`axe-core` WCAG 2.1 AA — `QA-H2` & Keyboard `QA-M1`)

- Initial `304d023` flagged `label-content-name-mismatch` (Serious) on `.language-trigger`, `EditorialCard`, `ServiceShowcase`, and `.home-film-poster`, plus a Medium Tab-escape on Step 6 inside Video `<dialog>`.
- **Remediated in `d698869`:**
  - `src/i18n.tsx`: Prefixed `${localeCodes[locale]} · ` in `.language-trigger` `aria-label` (ARIA-only; zero visual/pixel diff).
  - `src/HomeVideoGallery.tsx`: Appended ` · ${durationLabel(film.duration)}` to `.home-film-poster` `aria-label`, and trapped `Tab`/`Shift+Tab` inside visible focusable controls of open `<dialog>`.
  - `src/EditorialCard.tsx` & `src/ServiceShowcase.tsx`: Removed restricting `aria-labelledby` overrides so each single card anchor uses natural visible content per WCAG 2.5.3.
- **Re-Verified at `d698869` (`11/11` targets):** **`0` Critical / `0` Serious / `0` total WCAG 2.1 AA violations** across `home-vi-1440`, `home-vi-390`, `home-en-1440`, `home-en-390`, `about-us-1440`, `services-1440`, `jobs-1440`, `news-1440`, `home-vi-1440-reduced`, `home-vi-390-reduced`, and `home-vi-1440-video-dialog`.
- **Keyboard Focus Trap (`d698869`):** `7/7` forward `Tab` presses stayed inside `<dialog>` (wrapping at `.pub-video-dialog-source` back to `.pub-video-dialog-close`); `Shift+Tab` wrapped cleanly backward; `Escape` closed `<dialog>`, unmounted `<video>`, and restored focus to `.home-film-poster`.

### Motion, Functional Flows, CMS SPA Sync & Link Crawl (`304d023`)

- **About Stats Counter (`4000ms`, `expo-out`, `180ms` stagger):** Offscreen/SSR shows final `["10+", "500+", "03", "10.000+"]`; viewport entry counts smoothly (`0ms: 4+/206+/01/2.762+` → `1000ms: 7+/357+/02/6.484+` → `2000ms: 9+/474+/02/9.378+` → `4400ms: 10+/500+/03/10.000+`); scrolling away & returning replays cleanly; `prefers-reduced-motion: reduce` displays final numbers immediately (`50ms`).
- **Solutions Carousel (`3500ms` interval) & Partners Grid:** Hover and keyboard focus reveal `.pub-solution-wrap`; Pause holds `scrollLeft` over `4200ms` and Resume wraps cleanly; `reducedMotion` disables rotation button & transforms. `PartnersGrid` has `12` static tiles and **`0` `requestAnimationFrame` scroll updates** over `2000ms`.
- **Forms F01–F06 & CMS SPA Sync:** Default Homepage F02 (`Liên hệ chung`) and Hero CTA -> `#business-contact` F01 (`Gửi nhu cầu nhân lực` + `[name="name"]` focus), plus `/jobs` F03, `/jobs/:slug` F04, `/education` F05/F06 all emit `DEMO-*` session receipts with **`0` external network calls**. In-memory CMS Admin Demo updates sync immediately to Home `#about h2` and `[aria-labelledby="home-news-workers"] ul li` within the SPA session.
- **Link Crawl:** `58/58` unique internal links returned HTTP `200` (`0` broken links).

---

## 3. Known Limitations & Non-Blocking Findings

- **Lab Environment Limits:** Browser QA executed in headless Chromium (`Chrome` desktop) on Windows `10/11` with DPR emulation (`390..1920`); physical mobile iOS Safari / Android Chrome hardware testing and manual screen-reader UAT (NVDA/VoiceOver) were not executed.
- **Governance CI vs. Source/Artifact Verification:** `Governance CI` validates managed doc links, Relay checkpoint rules, source tests, and Linux `browser-smoke.py` on `/jobs/`; full homepage section parity, `ffprobe`, CDP fonts, and 5+5 Lighthouse benchmarks are covered by WP-09 evidence (`d698869` + `304d023`).
- **Open Non-Blocking Items:**
  - `QA-M3` (Header lock): Desktop single/two-glyph CJK nav links are `< 44px` wide (`26–42.3px` width, `44px` height); Header geometry is frozen by contract.
  - `QA-M4`: Entry JS bundle is `152.37 KB` gzip (`+1.37 KB` above the `151 KB` planner reference budget) due to integrated multi-section copy & dialog logic.
  - `QA-M5`: `/admin-demo .admin-card h2` resolves `Inter` via pre-existing `:root --font-display` in `brand-type.css` (`5588a517`).
  - `QA-L1`..`L4`: Hero AAC stream remains `32 kbps`; `reducedMotion: 'no-preference'` full-page captures at `scrollY = 0` show unrevealed below-fold `.motion-pending` opacity `0` until scrolled into view; full browser reloads reset in-memory CMS demo edits.
