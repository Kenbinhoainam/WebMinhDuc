# Corporate Blue V6 Unified Design System + Locked CMS V5.1 — Integrated Prototype Documentation

- **Release Target State:** `PUBLIC_CORPORATE_BLUE_V6_STRICT_REFERENCE_UNIFIED_PR_READY` *(committed and pushed on `refine/pub-v6-strict-reference-conformance`; official live deploy still gated on GitHub CI + explicit PO authorization)*
- **Independent Multi-Agent & QA Verdict:** **Stage F Closure Verified (`0` Public Axe serious/critical violations · `0` test failures across `23` repo suites + `34` CMS Vitest tests + Dual-Base CMS E2E · `0` security/SAST findings · `0` locale/partner leaks)** *(Gemini-only orchestration — **ZERO Claude usage**)*
- **Branch:** `refine/pub-v6-strict-reference-conformance`
- **Authoritative Lineage:**
  - **Deployed Official Live Baseline / Rollback Anchor:** `49e272f17d923cf88b87c7b7513861f5b0fd543f` (GitHub Actions `release-and-rollback.yml` run `47963552627`, PO approval `pull/75#issuecomment-7502070493`, GitHub Pages `pages-dist.tar` SHA-256 `af00c0888d41490ca577a007692791143070a3208c7fd998652328eac369681f`)
  - **Prior Doc Closure Parent Commit:** `7575aeb` (`docs(pub-v6): record layout precision, sticky map, open-letter QA and 49e272f release receipt`)
  - **Worktree Isolation:** Executed strictly inside isolated git worktree on `refine/pub-v6-strict-reference-conformance`; primary workspace untouched; zero pushes to `main`, `prototype`, or `gh-pages`; zero `pages:prepare` invocations.

---

## 1. Locked Surfaces & Governance Boundaries

| Boundary / Constraint | Verification Status |
|---|---|
| **Locked Official Header (`src/Header.tsx`, `src/sprint-navigation.css`, `src/locale-selector.css`)** | **0 modified bytes** vs `7575aeb`; `80px` desktop / `72px` mobile bar, `7` nav groups, `14` submenu items, `5` locales with flags |
| **Locked Data & Security Files (`src/jobs-data.ts`, `src/partners.ts`, `scripts/security/**`, `.github/workflows/release-and-rollback.yml`)** | **0 modified bytes** vs `7575aeb` |
| **Locked CMS V5.1 (`cms-v5/src/**`, `src/admin-demo/**`)** | **0 modified bytes** vs `7575aeb`; `/admin-demo/` Light & Dark (`mdv.theme=dark`, `html.dark-mode`) isolated cleanly; `dist/admin-demo/index.html` SHA-256 **`c0304fa8bf55664ba1766d33cc7a251a808f6f80ab2c2ab80f10b933501a59d3`** (exact byte parity) |
| **Services `<h1>` Selector Contract (`03`–`07`)** | `.cb-pill` retains `<h1>{titleNode}</h1>` (`13px`) to satisfy locked integration tests (`tests/info-carousel.mjs:180`, `tests/s2-b2b-flows.mjs:79`) while pairing visually with the Canva pill-above-tagline hero hierarchy and achieving **`0` `axe-core` WCAG 2.1 AA violations** across all five service routes |
| **CMS V5.1 Locked A11y / Legacy Seed Inventory** | Untouched `cms-v5/src/` retains its baseline locked ARIA label pattern on CMS controls (`label-content-name-mismatch` flagged on `/admin-demo/` only, not on Public routes); legacy image files (`about-team`, `contact-team`, `team-flag-salute` variants) remain on disk without public UI placement to preserve locked `tests/cms-w1-store.mjs:51` |
| **Offline External PO Handoff Binaries (`approved/`)** | `0` new external ChatGPT/Photoshop binaries supplied; existing audited Minh Đức photos & conceptual backdrops refined within approved boundaries (`admissions-seminar.webp` replaced with `business-team.webp` on `/services/college-admissions` hero; `education` cards diversified with `business-team.webp` and `minhduc-working-60s.webp`) |

---

## 2. Multi-Agent Orchestration Ledger (Gemini Only — ZERO Claude Usage)

Hybrid Hierarchical Orchestration executed cleanly across specialist read-only researchers, disjoint implementation writers, independent browser/code critics, and PO governance gates:

| Phase & Role IDs | Scope Owned | Key Verified Output |
|---|---|---|
| **Research (`AG-R01A/B`, `AG-R02`..`AG-R06`)** | 14 PO Canva visual specs (`01`..`14` + `02b`), W3C DTCG 2025.10 Design System architecture, live `hr2b.com` motion timing, live `quangminhholdings.vn` typography, media provenance/ratios, live `vinmec.com` reader layout | Ground-truth specs anchored CSS variables, font fallback metrics (`--font-body`), HR2B `1s` / `100px` / `scale(.6)` / `300-900ms` stat timing, and 14-target visual requirements |
| **Foundation (`Wave D1`)** | [tokens.dtcg.json](../../src/design-system/tokens/tokens.dtcg.json), [component-contracts.md](../../src/design-system/contracts/component-contracts.md), [token-parity.check.mjs](../../src/design-system/contracts/token-parity.check.mjs), shared token hygiene, `media-manifest.json` (`480w`/`960w` WebPs) | **`99` DTCG tokens**, `0` undefined refs, **`27` disk assets** exact dimension parity |
| **Parallel Implementation (`AG-I02`..`AG-I05`, `Waves D2–D3`)** | Home/About (`AG-I02`), Services 03–07 (`AG-I03`), Jobs/Careers (`AG-I04`), Education/News/Reader/Contact (`AG-I05`) | Strict Canva structural alignment, accessible focus/keyboard states, clean multi-locale catalogs (`generate:locales`), `0` edits to locked files |
| **Independent QA Panel (`AG-Q01A/B`, `AG-Q02`..`AG-Q04`)** | Visual comparison (`3-up` plates + heatmaps), HR2B motion critique, Axe/5-locale/cross-browser QA, Dual-Profile Security & CMS parity | Pinpointed Stage E specificity bug (`home-about.css`), vertical `overflow: clip` reveal slicing, hollow inner `<RevealFrame>` wrappers, `--font-body` Roboto fallback, 2 Public contrast violations, 3 untranslated partner attributes, 8 `<44px` mobile targets, and screenshot dark-key/scroll bugs |
| **Stage F Remediation & Closure** | Fixes in `src/`, progressive slice capture stitcher, live verification (`verify_stage_f_live.mjs`), visual re-inspection | `0` Public Axe violations (`15/15` routes), `0` `<44px` mobile touch targets, `0` non-VI partner leaks (`en/zh/ko/ja`), `9/9` Chromium/Firefox/WebKit smoke pass, exact `0.3/0.5/0.7/0.9s` Home stat stagger, `darkModeActive: true` CMS capture, `0` broken images |

---

## 3. Stage G Final Verification Snapshot

- **Dual-Profile Builds & Artifact Security (`Node v24.15.0`):**
  - **Workers Root Profile (`WORKERS_CI=1`, `/`):** Build + `scan-artifact.mjs --dir dist` -> **`640` files, `403` scanned text files, `findings_count: 0`, `PASS`**.
  - **GitHub Pages Profile (`/WebMinhDuc/`):** Build + `scan-artifact.mjs --dir dist` -> **`640` files, `403` scanned text files, `findings_count: 0`, `PASS`**.
  - **`npm run test:security`:** `verify-po-approval`, `prepare-rollback-artifact`, `sast-static-check.mjs` (`236` code files + `5` workflows = `0` findings), `test:xlsx` (OOXML verified), and `scan:artifact` -> **`PASS`**.
- **Deterministic `dist/` Checksums (`/WebMinhDuc/`, `640` files, `100,504,066` B):**
  - Sorted Manifest SHA-256: `77cd67a271369b5a865c9d47a0cd537158317430162e38be3e2c4488f263a376`
  - `dist/index.html`: `abee59edb261305824eb0c3a206971b210398889ef64f52693cdb428770aeb0e`
  - `dist/admin-demo/index.html`: `c0304fa8bf55664ba1766d33cc7a251a808f6f80ab2c2ab80f10b933501a59d3` *(unchanged byte parity)*
- **Automated Suites (`0` failures post-final-edit):** `tsc --noEmit`, `token-parity.check.mjs`, `generate:locales --check`, `audit:i18n`, all `23` public/contract suites (`test` through `test:v6`, `s2-b2b-flows`, `s2-b2c`, `cms-editorial`, `cms-jobs-leads`, `image-fallback`), CMS V5.1 `tsc --noEmit` + Vitest (`5` files, `34/34` tests) + `cms-demo-integration.mjs --no-screenshots` (`Matrix=138 cells, Axe=28 audits, DEMO-01..DEMO-09`), and `check-docs.py` (`errors: []`).

---

## 4. Documentation Index

| Document | Scope |
|---|---|
| [Direct Official Release Packet](direct-official-release-packet.md) | Source lineage, locked parity, CI & `github-pages` deployment rules, 5-line PO approval format, rollback runbook |
| [QA & Visual Review Report](qa-and-visual-review-report.md) | Dual-profile security, deterministic hashes, 23-suite & CMS V5.1 results, Stage E -> Stage F defect closure, Axe/mobile/locale verification |
| [Visual Screenshot Index](visual-screenshot-index.md) | Complete index across all `18` unified targets (`01`..`17` + `02b`) rendered in progressive slice captures |
| [Reference Fidelity Matrix](reference-fidelity-matrix.md) | Canva `14`-page visual alignment matrix, `REV-01`..`REV-13` + Stage F fidelity refinements, intentional contract boundaries |
| [Design System & Asset Matrix](design-system-and-asset-matrix.md) | W3C DTCG 2025.10 (`tokens.dtcg.json`), 24-Domain standard (`DS-01`..`DS-24`), media manifest & asset provenance |
| [Motion Specification (`hr2b.com`)](motion-spec-hr2b.md) | Empirical HR2B motion calibration, specificity & overflow-clip fixes, measured `motion_metrics.json` telemetry |
| [Typography Research (`quangminhholdings.vn`)](typography-research-quangminh.md) | `Montserrat` + `Be Vietnam Pro` self-hosted fonts, `--font-body` fix, multi-locale CJK/KO/JA & CMS isolation |
| [Reference Forensics & Component Blueprint](reference-forensics-and-blueprint.md) | Structural page-family and responsive layout blueprint |
