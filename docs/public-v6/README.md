# Corporate Blue V6 + Hardened CMS V5.1 — Integrated Official Prototype Release Candidate

- **Release State:** `PUBLIC_CORPORATE_BLUE_V6_CMS_V5_1_DIRECT_OFFICIAL_RELEASE_READY` *(single clean commit pushed to `release/pub-v6-cms-v5-1-integrated`; remote CI & PO authorization pending)*
- **Independent Visual & Conformance Verdict:** **`APPROVED_WITH_MINOR_NOTES`** (`0` Critical · `0` High · `0` Medium · `0` Low visual/functional findings across `DEC-V6-01`–`DEC-V6-05`, `MED-01`, `LOW-06`–`LOW-09`; `3` release/telemetry/locked-CMS baseline notes — Read-Only Gemini Review)
- **Branch:** `release/pub-v6-cms-v5-1-integrated`
- **Authoritative Lineage:**
  - **Deployed Hardened CMS V5.1 Live Baseline / Rollback Anchor (`PR #73`):** `cca10ef75fe21e2e50fdd40c8685928cf618300e` (GitHub Actions run `47726674852`, GitHub Pages artifact SHA-256 `b49a6364b25dbf055ea4adc249756f8a2b190256b616f4eaa832d32487bf5e3b`)
  - **Integrated Release Candidate (`release/pub-v6-cms-v5-1-integrated`):** Single squashed commit cleanly atop `cca10ef75fe21e2e50fdd40c8685928cf618300e`

---

## 1. Direct Official Prototype Release Policy & Isolation Boundaries

Per Product Owner release policy (**Direct Official Prototype Release**):
- One integrated release candidate deploys directly to the official GitHub Pages prototype targets upon remote CI verification and PO release authorization:
  - **Public Website:** `https://kenbinhoainam.github.io/WebMinhDuc/`
  - **CMS V5.1 Demo:** `https://kenbinhoainam.github.io/WebMinhDuc/admin-demo/`
- **No separate Hosted Preview or Cloudflare Preview deployment** is required for prototype releases, while retaining full Workers (`/`) + GitHub Pages (`/WebMinhDuc/`) profile compatibility checks in CI.
- Mandatory release controls remain enforced before live publish: verified exact 40-char remote source SHA, dual-profile builds, strict whole-artifact security scanning (`0` findings), deterministic `dist/` manifest & Ubuntu CI `pages-dist.tar` SHA-256, full CI + Playwright + Lighthouse verification, verified rollback anchor (`cca10ef75fe21e2e50fdd40c8685928cf618300e` / `b49a6364...`), PO release authorization, and immediate post-release smoke QA.

| Boundary / Decision | Requirement | Verified Status on Integrated Candidate |
|---|---|---|
| **Locked Header** | `src/Header.tsx`, `src/sprint-navigation.css`, `src/locale-selector.css` untouched vs `cca10ef7` | `0` modified lines; exact `80px` desktop height verified across `21` Public routes (`7` nav groups, `14` sublinks, `5` flags) |
| **Locked CMS V5.1** | `cms-v5/src/**`, `src/admin-demo/**` untouched vs `cca10ef7` | `0` modified source lines; `/admin-demo/` Light/Dark isolated (`hasPubTypeOnRoot: false`); `dist/admin-demo/index.html` SHA-256 `c0304fa8bf55664ba1766d33cc7a251a808f6f80ab2c2ab80f10b933501a59d3` (**byte parity verified**) |
| **DEC-V6-01 (Open Letter)** | Real leadership representative photo (`leader-duong-thi-luyen.webp`) + typed representative attribution | **VERIFIED:** `decV601PortraitLoaded: true`, attributed to Ông Hà Ngọc Trung — Chủ tịch HĐTV kiêm Giám đốc điều hành |
| **DEC-V6-02 (Legal Certificates)** | 3 redacted WebP scans (`cert-labor-leasing.webp`, `cert-business-registration.webp`, `cert-escrow-deposit.webp`) + interactive viewer modal | **VERIFIED:** All 3 EXIF-stripped PII-masked WebPs sharp with zero leaking characters; modal open/close & image verified |
| **DEC-V6-03 (Illustrative Stats)** | Retain verified illustrative metrics (`10+`, `500+`, `03`, `10.000+`) without repetitive caveat subtitle banner | **VERIFIED:** `hasObsoleteStatWarning: false` across Home & About |
| **DEC-V6-04 (Architecture Captions)** | Remove repetitive decorative `imageCaption` beneath architectural masthead renders (`/services`, `/partners`, `/education`) | **VERIFIED:** `mastheadCaptions: 0` across `/services`, `/partners`, `/education`; semantic `alt` & real activity captions retained |
| **DEC-V6-05 (MED-01, LOW-06..09)** | `.language-trigger` `aria-label` in `src/i18n.tsx`, mobile `/careers` FAB separation, `/jobs` + `/education` LCP preloads, `LOW-08` leader framing, `LOW-09` partners deduplication & 5-pillar radial connectors | **VERIFIED:** `0` `axe` violations across all 15 Public audits; `gapFabToFilterTop: +37px` (`intersectsFilter: false`); `/jobs` Mobile Perf **100** (`LCP 1439ms`); `/education` Mobile Perf **97** (`LCP 2636ms`); `duplicatePartnersStripCount: 0`; `gapDotCenterToCardLeft: [0,0,0,0,0]` |
| **3-Leader Non-Regression (`PR #73`)** | Strictly keep the 3 PO-cleared executive portraits; exclude previously withheld 4th entry | **VERIFIED:** `leadersCount: 3` (`334.656px 334.672px 334.656px`), `allClearedOnly: true` |
| **Canonical PO Contact** | Sync `src/company.ts` with V6 catalogs (`0364 562 868` / `tel:+84364562868`, `vieclamminhduc2.vpv@gmail.com`) | **VERIFIED:** `hasCanonicalTel: true`, `canonicalFooterTel: true`, `hasLegacyPhoneText: false` |

---

## 2. Executive Verification Snapshot

- **Dual-Profile Builds & Strict Artifact Scans:**
  - **GitHub Pages (`/WebMinhDuc/`):** `npm run build` exit `0` -> `scan-artifact.mjs --dir dist`: **`629` files, `402` scanned text files, `findings_count: 0`, `status: "PASS"`**.
  - **Workers (`/`) Profile (`WORKERS_CI=1`):** Build + strict scan -> **`0` findings, `status: "PASS"`**.
  - **Static, Governance & CMS Gates:** `sast-static-check.mjs` (`234` code files + `5` workflows, `0` findings), `cms-v5` `typecheck` & `vitest` (`4` files, `33/33` tests), `test:xlsx`, `verify-po-approval.test.mjs`, `prepare-rollback-artifact.test.mjs`, `generate-locales.mjs --check`, `check-docs.py` (`86` managed files, `errors: []`), `npm audit --omit=dev` (root & `cms-v5`: `0` vulnerabilities).
- **Deterministic `dist/` Manifest:** `629` files, `99,723,669` bytes, sorted SHA-256 manifest digest `31f6378b82fe2739333d580fed1c7ca16f732fd02cd1f98ccf60539a278d4c9e`; `dist/index.html` `16fd40e12b4e937d1df2d3dac308a44845e2f3801ae784a083e68c962994fba2`; `dist/admin-demo/index.html` `c0304fa8bf55664ba1766d33cc7a251a808f6f80ab2c2ab80f10b933501a59d3` (**byte parity with deployed `PR #73` build**).
- **Automated Regression Suites (`0` failures):** All `package.json` CI suites (`test` `22/22`, `test:catalog`, `test:seo`, `test:hydration`, `test:sprint`, `test:review`, `test:sitemap`, `test:header`, `test:motion`, `test:hero`, `test:carousel`, `test:flagship`, `test:reference`, `test:security`), `business-info`, `pub-typography`, `s2-b2b-flows`, `s2-b2c`, `cms-editorial`, `cms-jobs-leads`, and Playwright `cms-demo-integration.mjs --no-screenshots` (`Matrix 138 cells`, `Axe 28 audits`, `DEMO-01..DEMO-09`).
- **Playwright Multi-Browser, 5-Locale & Interactive Matrix (`36` screenshots):** `0` `consoleErrors`, `0` `pageErrors`, `0` `failedRequests`, `0` `brokenImages`; `0/53` Chromium viewport overflows (`390px–1920px`); `0/24` Firefox & WebKit failures; `0/56` localized overflows; exact `80px` Header (`21/21` routes); **`0` `axe` violations across all `15` Public audits** (`admin-demo` retains 1 Locked CMS baseline `label-content-name-mismatch` across 2 controls).
- **Lighthouse (`20 / 20` runs):** **100 Accessibility & 100 Best Practices across all `20 / 20` runs**; Desktop Performance **`89–100`** (`100` on `/services/hr-consulting`, `/jobs`, `/careers`, `/education`, `/news`, `/news/:slug`; `99` on `/services/labor-supply`, `98` on `/admin-demo/`, `96` on `/`, `89` on `/about-us`); Mobile Performance **`93–100`** on `7/9` Public routes (`/jobs` **100** `LCP 1439ms`, `/services/hr-consulting` **99**, `/careers` **98**, `/news` **98**, `/news/:slug` **98**, `/education` **97** `LCP 2636ms`, `/services/labor-supply` **93**) with local host `TBT` variance on `/about-us` (`61`, `TBT 1850ms`) and `/` (`76`, `TBT 1140ms`, `LCP 1321ms`), plus `75` (`LCP 5080ms`) on client-rendered Locked CMS `/admin-demo/`.

---

## 3. Documentation Index

| Document | Scope |
|---|---|
| [Direct Official Release Packet](direct-official-release-packet.md) | Consolidated release dossier: lineage, CI/workflow inputs, `github-pages` deployment rules, 5-line PO approval template, rollback runbook, and post-release checklist |
| [Visual Screenshot Index](visual-screenshot-index.md) | Complete route mapping across all `14` Public routes, `/partners`, and `/admin-demo/` Light/Dark |
| [Reference Fidelity Matrix (13 PO Refs)](reference-fidelity-matrix.md) | Section-by-section conformance log across PO Refs `01–13`, closure log for `LOW-01`–`LOW-09`, `MED-01`, `MED-02`, and `DEC-V6-01`–`05` |
| [QA & Visual Review Report](qa-and-visual-review-report.md) | Full automated test ledgers, deterministic `dist/` SHA-256 manifest, 20-run Lighthouse tables, security scans, and Independent Visual Review verdict |
| [Design System & Asset Matrix](design-system-and-asset-matrix.md) | Corporate Blue V6 palette tokens, EXIF-stripped & PII-redacted asset register, canonical contact, and withhold policy |
| [Reference Forensics & Component Blueprint](reference-forensics-and-blueprint.md) | Component and responsive layout architecture across Home, About Us, Services, Jobs, Careers, Education, News, Reader, Contact |
| [Typography Research (`quangminhholdings.vn`)](typography-research-quangminh.md) | `Montserrat` + `Be Vietnam Pro` SIL OFL 1.1 bundling, metric overrides, CJK/KO/JA fallback stacks, and Header/CMS `Inter` isolation |
| [Motion Specification (`hr2b.com`)](motion-spec-hr2b.md) | Reveals, counters, and carousel timings adapted to native CSS + `IntersectionObserver` with `prefers-reduced-motion: reduce` support |
