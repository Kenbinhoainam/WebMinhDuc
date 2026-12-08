# QA, Security, Accessibility & Visual Conformance Report — Corporate Blue V6 + Locked CMS V5.1

**Branch:** `refine/pub-v6-strict-reference-conformance`  
**Prior Doc Closure Parent (`HEAD`):** `7575aeb`  
**Deployed Official Release / Rollback Anchor:** `49e272f17d923cf88b87c7b7513861f5b0fd543f` *(Actions run `47963552627`, `pages-dist.tar` SHA-256 `af00c0888d41490ca577a007692791143070a3208c7fd998652328eac369681f`)*  
**Tooling Compliance:** Gemini-only multi-agent orchestration — **ZERO Claude usage**. All builds and Node-based gates executed under portable `Node v24.15.0`.

---

## 1. Dual-Profile Build Parity, Security Scans & Deterministic `dist/` Checksums

| Check / Gate | Command / Scope | Observed Result |
|---|---|---|
| **Profile 1 (`WORKERS_CI=1`, `/` Root)** | `npm run build` + `node scripts/security/scan-artifact.mjs --dir dist` | `640` files, `403` scanned text files -> **`findings_count: 0`, `status: "PASS"`** |
| **Profile 2 (GitHub Pages `/WebMinhDuc/`)** | `npm run build` + `node scripts/security/scan-artifact.mjs --dir dist` | `640` files, `403` scanned text files -> **`findings_count: 0`, `status: "PASS"`** |
| **Security & Static Analysis (`npm run test:security`)** | `verify-po-approval`, `prepare-rollback-artifact`, `sast-static-check.mjs`, `test:xlsx`, `scan:artifact` | `236` code files + `5` workflow files scanned -> **`0` findings (`PASS`)**; 6-sheet `.xlsx` OOXML verified (`PASS`) |
| **DTCG Token & Asset Parity** | `node src/design-system/contracts/token-parity.check.mjs` | **`99` DTCG tokens, `0` undefined refs, `27` manifest assets verified, locked surfaces intact** |
| **Governance & Locale Generation** | `npm run generate:locales -- --check` + `npm run audit:i18n` + `python scripts/governance/check-docs.py` | Exit `0`; `errors: []`; `0` non-brand UI/partner leaks |
| **Deterministic `dist/` Checksums (`/WebMinhDuc/`)** | `640` files, `100,504,066` bytes | **Manifest SHA-256:** `77cd67a271369b5a865c9d47a0cd537158317430162e38be3e2c4488f263a376`<br>**`dist/index.html`:** `abee59edb261305824eb0c3a206971b210398889ef64f52693cdb428770aeb0e`<br>**`dist/admin-demo/index.html`:** `c0304fa8bf55664ba1766d33cc7a251a808f6f80ab2c2ab80f10b933501a59d3` *(byte parity with deployed CMS V5.1)* |

---

## 2. Automated Verification Gate Ledger (`0` Failures)

- **Repository Regression & Contract Suites (`23` Suites + `image-fallback`):**
  `generate:locales --check`, `tsc --noEmit`, `token-parity.check.mjs`, `npm run build`, `audit:i18n`, `npm test` (`22` job/attachment checks), `test:catalog`, `test:seo` (`240` pages + isolated `/admin-demo/`), `test:hydration` (`24` localized/core routes), `test:sprint`, `test:review` (`40` routes/states + `F01–F06`), `test:sitemap`, `test:header`, `test:motion`, `test:hero`, `test:carousel`, `test:flagship`, `test:reference`, `test:v6` (`rev-v6-contracts.mjs`), `tests/s2-b2b-flows.mjs`, `tests/s2-b2c.mjs`, `tests/cms-editorial.mjs`, `tests/cms-jobs-leads.mjs`, and `tests/image-fallback.mjs` -> **`FAILED_COUNT: 0`**.
- **CMS V5.1 Isolated Verification (`cms-v5/`):**
  - `npx tsc --noEmit` -> **`PASS` (`0` errors)**.
  - `npx vitest run` -> **`5` test files passed, `34 / 34` tests passed**.
  - `node cms-v5/tests/cms-demo-integration.mjs --no-screenshots` -> **`ALL DUAL-BASE PLAYWRIGHT INTEGRATION CHECKS PASSED!`** (`[PAGES_BASE (/WebMinhDuc/)]` `Matrix=138` cells, `Axe=28` audits, `DEMO-01..DEMO-09`).

---

## 3. Stage E Multi-Agent Findings -> Stage F Remediation & Live Proof

An independent 5-agent Stage E QA panel (`AG-Q01A`, `AG-Q01B`, `AG-Q02`, `AG-Q03`, `AG-Q04`) surfaced rendering, contrast, specificity, touch-target, localization, and capture issues in initial integration. All actionable Public findings were fixed and re-verified live on `:4188` / `:4189` in Stage F:

| Severity / Area | Stage E Finding | Stage F Fix Applied | Stage F Live Verification (`motion_metrics.json` & `stage_f_live_verification.json`) |
|---|---|---|---|
| **A11y / Contrast (`AG-Q03`)** | `/services/college-admissions` `.cb-roadmap-num` (`1.73:1`) and `/news/:slug` back link (`4.46:1`) failed Axe contrast | Updated `.cb-roadmap-num` / `.cb-onboarding-card > span` to `#427DC9` (`services-reference.css`) and `.ed-actions > a:not(.btn)` to `#103E8D` (`editorial-reference.css`) | **`axe-core` WCAG 2.1 AA across all `15` Public routes: `0` serious, `0` critical, `0` minor/moderate violations** |
| **Typography (`AG-Q03`)** | `--font-body` in `src/brand-type.css` resolved to `Roboto` on body copy | Updated `--font-body` across `:root`, `zh-Hans`, `ko`, `ja` to `'Be Vietnam Pro', 'Be Vietnam Pro Fallback', ...` | All `15` Public desktop routes compute **`bodyFont: "\"Be Vietnam Pro\", ..."` (`16px`)** while CMS stays `Inter Variable` |
| **5-Locale Partners (`AG-Q03`)** | `Goertek`, `Foxconn`, `GELEX` `title`/`aria-label` remained Vietnamese on non-`vi` routes | Added 5-locale `partnerLabels` in `PartnersGrid.tsx` (using `./i18n`) + `common.json` | **`0` non-VI partner leaks across `/en/about-us`, `/zh/about-us`, `/ko/about-us`, `/ja/about-us` (`12` tiles each)** |
| **Mobile Touch (`AG-Q03`)** | 8 Public interactive controls on `390×844` fell under `44px` | Set `>= 44px` minimum hit targets on `.about-history-toggle`, `.jobs-breadcrumb a`, `.jobs-detail-quick-input input`, `.jobs-back-circle`, `.job-detail-intro .job-save`, and `.ed-filters button` | **`4/4` Mobile target routes (`390×844`): all checked controls `>= 44px` (`smallButtons: []`)** |
| **HR2B Motion (`AG-Q02`)** | `(0,7,0)` selector shadowed stat delays; `overflow: clip` sliced orbs/portraits; inner `<RevealFrame>` left empty shells; Solution hover `scale(.92)` | `:where(...)` stat base rule (`home-about.css`), `overflow-y: visible` + `.motion-visible` (`motion.css`), outer `<RevealFrame>` placement, `300/400/500ms` Services rhythm, `scale(.6)` Solutions | **`0.3s, 0.5s, 0.7s, 0.9s` stat delays**; CountUp sweep `200ms–2200ms+`; carousel auto-advance `12->408`; FAQ col Y `unchanged: true`; reduced motion `0s` |
| **Visual Fidelity (`AG-Q01A/B`)** | Capture `y=0` blanked below-fold sections; `02b` focus box/red bar; `06` disc alignment + missing mobile numbers; `07` protruding frame + stock mic; `08` icon under badge & chips on dark blue; `12` blank dark inputs + duplicate imagery + tall banner; `13` padded cards; `14` letterboxed portrait; `15` lazy map; `17` wrong dark key (`mdv.theme`) | Progressive slice stitcher (`_slices/` + `build_review_galleries.py`), CSS/TSX fixes across `about-reference.css`, `corporate-v6-pages.css`, `services-reference.css`, `JobsPages.tsx`, `jobs.css`, `Education.tsx`, `education.css`, `EditorialPages.tsx`, `editorial-reference.css`, `Contact.tsx`, and `mdv.theme=dark` capture hook | Visually inspected all updated `desktop_1440`, `mobile_390`, and `section_crops` PNGs — **all Stage E Critical/High/Medium visual defects resolved**; **`0` brokenImages, `0` overflowX, `0` console/page/HTTP errors across `34` captures & `9/9` Chromium/Firefox/WebKit smoke** |

---

## 4. Transparent Residual Boundaries & Scope Disclosures

1. **Locked CMS V5.1 Baseline (`cms-v5/src/`):** Untouched per lock policy (`0` bytes changed). Prior Stage E `AG-Q04` / `AG-Q03` note on Locked CMS button ARIA label mismatch (`label-content-name-mismatch`) and WebKit SearchModal Tab trap in Locked `Header.tsx` remain outside modification scope.
2. **Services `<h1>` Selector (`03`–`07`):** Rendered inside `.cb-pill` (`13px`) solely for locked test selector compatibility (`tests/info-carousel.mjs:180`, `tests/s2-b2b-flows.mjs:79`); WCAG heading contrast/structure passes `0` Axe violations across all 5 service pages.
3. **Legacy Seed Assets (`2.36 MiB`):** Legacy unreferenced `about-team*`, `contact-team*`, and `team-flag-salute*` image files remain untouched on disk solely to keep locked `tests/cms-w1-store.mjs:51` passing.
4. **External ChatGPT Visual Assets (`approved/`):** `0` new external binaries supplied; existing audited photographs remain active (`business-team.webp` / `minhduc-working-60s.webp`).
5. **Performance Benchmark Boundary:** Local headless loopback runs establish build health and asset decoding (`0` broken images across `640` dist files), while field Core Web Vitals (`CrUX`) and post-Stage-F Lighthouse CI runs are measured upon official remote CI deployment and explicitly not extrapolated here.
