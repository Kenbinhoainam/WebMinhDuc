# QA, Security, Performance & Independent Visual Review Ledger — Corporate Blue V6 + Hardened CMS V5.1

**Branch:** `release/pub-v6-cms-v5-1-integrated`  
**Deployed Rollback Anchor (`PR #73`):** `cca10ef75fe21e2e50fdd40c8685928cf618300e`  
**Tooling Policy:** Zero Claude usage across engineering, asset preparation, QA, and independent visual review.

---

## 1. Dual-Profile Builds, Security Scans & Deterministic Manifest

- **GitHub Pages Profile (`/WebMinhDuc/`):** `npm run build` (`generate-locales.mjs --check`, `tsc -b`, `vite build`, SSR build, `prerender.mjs`, `build-cms.mjs`) -> Exit `0`.
  - **Strict Whole-Artifact Scan (`node scripts/security/scan-artifact.mjs --dir dist`):** `total_files: 629`, `scanned_text_files: 402`, **`findings_count: 0`, `status: "PASS"`**.
- **Cloudflare Workers Profile (`WORKERS_CI=1`, `/`):** Build + `scan-artifact.mjs --dir dist` -> **`0` findings, `status: "PASS"`**.
- **Static Analysis & Release-Gate Checks (`npm run test:security` + `cms-v5` + `governance`):**
  - `node scripts/security/sast-static-check.mjs`: `234` code files + `5` workflow files scanned -> **`0` findings (`PASS`)**.
  - `cms-v5` TypeScript check (`npm --prefix cms-v5 run typecheck`) + Vitest (`npm --prefix cms-v5 run test:data`): **`4` files, `33` tests (`PASS`)**.
  - `npm run test:xlsx`, `node tests/verify-po-approval.test.mjs`, `node tests/prepare-rollback-artifact.test.mjs`: **`PASS`**.
  - `python scripts/governance/check-docs.py`: `86` managed files checked -> **`errors: []` (`PASS`)**.
  - Production dependency audit (`npm audit --omit=dev --audit-level=high` on root & `cms-v5`): **`0` vulnerabilities (`PASS`)**.
- **Deterministic `dist/` Artifact Manifest (`qa_checksums_final.json`):**
  - **Total Files:** `629` | **Total Size:** `99,723,669` bytes
  - **Combined Deterministic Manifest SHA-256** *(sorted `<posix-rel-path>:<sha256>\n`)*: `31f6378b82fe2739333d580fed1c7ca16f732fd02cd1f98ccf60539a278d4c9e`
  - `dist/index.html` SHA-256: `16fd40e12b4e937d1df2d3dac308a44845e2f3801ae784a083e68c962994fba2`
  - `dist/admin-demo/index.html` SHA-256: `c0304fa8bf55664ba1766d33cc7a251a808f6f80ab2c2ab80f10b933501a59d3` (**`cmsHtmlByteParityWithDeployed: true`** vs deployed `PR #73` `cca10ef7` artifact)
  - *(Note: Local host ships `bsdtar 3.8.9`; Ubuntu `24.04` CI job `verify-and-package` computes the authoritative GNU `pages-dist.tar` SHA-256.)*

---

## 2. Automated Regression Suites & Playwright Matrix (`qa_metrics_final.json`)

- **CI + Extended Public + CMS Suites (Exit `0`, `0` failures):**
  `npm test` (`22` checks), `test:catalog`, `test:seo` (`240` HTML pages + isolated `/admin-demo/`), `test:hydration`, `test:sprint`, `test:review`, `test:sitemap`, `test:header`, `test:motion`, `test:hero`, `test:carousel`, `test:flagship`, `test:reference`, `business-info.mjs`, `pub-typography.mjs`, `s2-b2b-flows.mjs`, `s2-b2c.mjs`, `cms-editorial.mjs`, `cms-jobs-leads.mjs`, `test:security`, and Playwright `node cms-v5/tests/cms-demo-integration.mjs --no-screenshots` (`Matrix 138 cells`, `Axe 28 audits`, `DEMO-01`..`DEMO-09`).
- **Playwright Cross-Browser, Locale & Boundary Checks (`36` final PNGs):**
  - **Runtime Errors:** `consoleErrors: []`, `pageErrors: []`, `failedRequests: []`, `brokenImages: []`.
  - **Responsive Overflows (`53 / 53` Chromium checks, `390px–1920px`):** `0` horizontal overflows across Public routes & `/admin-demo/` Light/Dark.
  - **Cross-Browser Matrix (`24 / 24` PASS):** Firefox & WebKit (`1440px` & `390px`) -> `0` failures, `0` overflows, `0` broken images.
  - **5-Locale Matrix (`56 / 56` PASS):** `en`, `zh` (`zh-Hans`), `ko`, `ja` (`1440px` & `390px`) -> `0` overflows, localized H1s & `lang` attributes.
  - **Locked Header Geometry:** Exact **`80px`** desktop height verified across all **`21` sampled Public routes**.
  - **3-Leader `DEMO-09` Symmetry (`aboutLeadershipCheck`):** `leadersCount: 3` (`334.656px 334.672px 334.656px`), `allClearedOnly: true`, `hasUnauthorizedPortrait: false`.
  - **`DEC-V6-01` – `DEC-V6-04` Verification:** Open Letter portrait (`decV601PortraitLoaded: true`), all 3 certificate images (`decV602CertCount: 3`, natural dimensions verified) + settled interactive modal (`certModalImgOk: true`, `certModalClosed: true`), `hasObsoleteStatWarning: false`, and `mastheadCaptions: 0` across `/services`, `/partners`, `/education`.
  - **`LOW-06` & `LOW-09` Geometry:** `/careers` `390×844` `y=0` (`fabBottom: 832`, `filterTop: 869`, `gapFabToFilterTop: 37px`, `intersectsFilter: false`); `/partners` (`mainPartnerTiles: 12`, `duplicatePartnersStripCount: 0`); `/services/hr-consulting` `BusinessSetupDiagram` (`viewBox: "0 0 348 520"`, `pillOffsetFromFirst: [0, 22, 36, 22, 0]`, `gapDotCenterToCardLeft: [0, 0, 0, 0, 0]`).
  - **CMS Light/Dark Isolation (`cmsIsolation`):** `hasPubTypeOnRoot: false` on Light (`h1Text: "Bảng điều khiển"`) & Dark (`bodyBg: "rgb(17, 17, 19)"`).
  - **`axe-core` Accessibility (`17` Playwright page audits):** **`0` violations across all `15` Public audits** (`axePublicViolations: 0`, confirming `MED-01` fix in `src/i18n.tsx` with `0` changes to Locked `Header.tsx`). Both CMS captures retain 1 pre-existing `label-content-name-mismatch` violation across 2 controls inside Locked `cms-v5/src/**`.

---

## 3. Final Lighthouse Benchmarks (`qa_lighthouse_final.json`, `20 / 20` Runs)

| Route & Form Factor | Performance | Accessibility | Best Practices | FCP | LCP | CLS | TBT |
|---|---|---|---|---|---|---|---|
| **Home (`/`) Mobile** | `76` | **100** | **100** | `1005ms` | `1321ms` | `0.0000` | `1140ms` |
| **Home (`/`) Desktop** | **96** | **100** | **100** | `439ms` | `905ms` | `0.0058` | `141ms` |
| **About Us (`/about-us`) Mobile** | `61` | **100** | **100** | `840ms` | `3706ms` | `0.0020` | `1850ms` |
| **About Us (`/about-us`) Desktop** | `89` | **100** | **100** | `417ms` | `790ms` | `0.0014` | `254ms` |
| **Svc Supply Mobile** | **93** | **100** | **100** | `1225ms` | `2948ms` | `0.0000` | `126ms` |
| **Svc Supply Desktop** | **99** | **100** | **100** | `295ms` | `770ms` | `0.0000` | `0ms` |
| **Svc Consulting Mobile** | **99** | **100** | **100** | `1207ms` | `1884ms` | `0.0000` | `15ms` |
| **Svc Consulting Desktop** | **100** | **100** | **100** | `295ms` | `546ms` | `0.0000` | `0ms` |
| **Jobs (`/jobs`) Mobile** | **100** | **100** | **100** | `1214ms` | `1439ms` | `0.0000` | `1ms` |
| **Jobs (`/jobs`) Desktop** | **100** | **100** | **100** | `295ms` | `475ms` | `0.0002` | `0ms` |
| **Careers (`/careers`) Mobile** | **98** | **100** | **100** | `1207ms` | `2408ms` | `0.0000` | `0ms` |
| **Careers (`/careers`) Desktop** | **100** | **100** | **100** | `290ms` | `533ms` | `0.0000` | `0ms` |
| **Education (`/education`) Mobile** | **97** | **100** | **100** | `1211ms` | `2636ms` | `0.0000` | `3ms` |
| **Education (`/education`) Desktop** | **100** | **100** | **100** | `288ms` | `528ms` | `0.0000` | `0ms` |
| **News (`/news`) Mobile** | **98** | **100** | **100** | `1208ms` | `2260ms` | `0.0000` | `2ms` |
| **News (`/news`) Desktop** | **100** | **100** | **100** | `288ms` | `449ms` | `0.0000` | `0ms` |
| **Article Reader Mobile** | **98** | **100** | **100** | `1208ms` | `2334ms` | `0.0000` | `9ms` |
| **Article Reader Desktop** | **100** | **100** | **100** | `299ms` | `706ms` | `0.0000` | `0ms` |
| **CMS `/admin-demo/` Mobile** | `75` | **100** | **100** | `944ms` | `5080ms` | `0.0004` | `268ms` |
| **CMS `/admin-demo/` Desktop** | **98** | **100** | **100** | `246ms` | `999ms` | `0.0003` | `13ms` |

---

## 4. Independent Final Visual & Conformance Review (Gemini Only — Zero Claude)

- **Reviewer:** Read-Only Gemini Reviewer (inspected all 23 key final captures including certificate redactions & modal, 13 PO refs, before/after captures, quantitative JSON bundles, and read-only diff/privacy scans).
- **Final Verdict:** **`APPROVED_WITH_MINOR_NOTES`** — **`0` Critical · `0` High · `0` Medium · `0` Low** visual/functional findings (`DEC-V6-01`..`DEC-V6-05`, `MED-01`, `LOW-06`..`LOW-09` all confirmed **PASS**), plus 3 non-blocking release/telemetry/locked-CMS baseline notes:
  1. Finalize documentation sync, single-commit squash, and remote branch push prior to GitHub Actions CI & PO release authorization.
  2. Transient local Windows CPU `TBT` variance observed on Lighthouse Home/`/about-us` runs (whereas clean `LCP 1321ms` on `/` mobile, `Perf 100` `LCP 1439ms` on `/jobs` mobile, and `Perf 97` `LCP 2636ms` on `/education` mobile held steady; authoritative hosted telemetry requires post-deploy monitoring).
  3. Locked CMS V5.1 `/admin-demo/` retains 1 pre-existing `label-content-name-mismatch` (`2` nodes in `cms-v5/src/**`) preserved untouched under the CMS V5.1 lock boundary.
