# Direct Official Prototype Release Packet — Corporate Blue V6 (Unified Flagship Design System) + Hardened CMS V5.1

- **Release Target State:** `PUBLIC_CORPORATE_BLUE_V6_STRICT_REFERENCE_UNIFIED_PR_READY` *(verified Stage F/G build & QA on `refine/pub-v6-strict-reference-conformance`; awaiting GitHub CI artifact & explicit PO authorization before live publish)*
- **Authorized Official Prototype Targets (No Auto-Publish from Feature Branch):**
  - **Public Website:** `https://kenbinhoainam.github.io/WebMinhDuc/`
  - **CMS V5.1 Demo:** `https://kenbinhoainam.github.io/WebMinhDuc/admin-demo/`
- **Tooling Rule:** **ZERO Claude usage.** Portable `Node v24.15.0` used locally to match CI Vite 7 / Rolldown Vite 8 compatibility.

---

## 1. Source Lineage & Locked Surface Guarantees

| Role | Branch / Ref | Commit SHA / Digest |
|---|---|---|
| **Deployed Live Official Baseline & Rollback Anchor** | `refine/pub-v6-strict-reference-conformance` (live `github-pages` release) | Source SHA `49e272f17d923cf88b87c7b7513861f5b0fd543f` · Actions run `47963552627` · `pages-dist.tar` SHA-256 `af00c0888d41490ca577a007692791143070a3208c7fd998652328eac369681f` |
| **Prior Doc Closure Parent Commit** | `refine/pub-v6-strict-reference-conformance` | Source SHA `7575aeb` (`docs(pub-v6): record layout precision, sticky map, open-letter QA and 49e272f release receipt`) |
| **Unified V6 Flagship Candidate (Stage D–G)** | `refine/pub-v6-strict-reference-conformance` | Committed on `refine/pub-v6-strict-reference-conformance` atop `7575aeb`; verified pushed SHA read back via `git ls-remote` |

### Locked-File Parity (`0` Modified Bytes vs `7575aeb`)
- `src/Header.tsx`, `src/sprint-navigation.css`, `src/locale-selector.css`
- `src/jobs-data.ts`, `src/partners.ts`
- `cms-v5/src/**`, `src/admin-demo/**` (`dist/admin-demo/index.html` SHA-256 **`c0304fa8bf55664ba1766d33cc7a251a808f6f80ab2c2ab80f10b933501a59d3`**)
- `scripts/security/**`, `.github/workflows/release-and-rollback.yml`

---

## 2. Verified Pre-Push Gate Summary (Stage G Final Pass)

| Gate Category | Evidence & Scope | Verified Result |
|---|---|---|
| **Dual-Profile Builds & Strict Artifact Scans** | `WORKERS_CI=1` (`/`) + GitHub Pages (`/WebMinhDuc/`) -> `scan-artifact.mjs --dir dist` | Both profiles: **`640` files, `403` text files, `findings_count: 0`, `status: "PASS"`** |
| **Security, SAST & OOXML Export** | `npm run test:security` (`verify-po-approval`, `prepare-rollback-artifact`, `sast-static-check.mjs`, `test:xlsx`, `scan:artifact`) | `236` code files + `5` workflows = **`0` findings (`PASS`)**; 6-sheet `.xlsx` verified (`PASS`) |
| **W3C DTCG 2025.10 Token & Asset Parity** | `node src/design-system/contracts/token-parity.check.mjs` | **`99` DTCG tokens, `0` undefined refs, `27` manifest assets verified, locked surfaces intact** |
| **Governance & Locale Generation** | `generate-locales.mjs --check`, `audit:i18n`, `python scripts/governance/check-docs.py` | Exit `0`; `errors: []` (`0` broken local doc links, `0` non-brand UI leaks) |
| **Deterministic `dist/` Checksums (`/WebMinhDuc/`)** | `640` files, `100,504,066` bytes | **Manifest SHA-256:** `77cd67a271369b5a865c9d47a0cd537158317430162e38be3e2c4488f263a376`<br>**`index.html`:** `abee59edb261305824eb0c3a206971b210398889ef64f52693cdb428770aeb0e`<br>**`admin-demo/index.html`:** `c0304fa8bf55664ba1766d33cc7a251a808f6f80ab2c2ab80f10b933501a59d3` |
| **All `23` Repo Suites + `image-fallback`** | `tsc --noEmit` + `test` (`22/22`) through `test:v6` (`rev-v6-contracts.mjs`), `s2-b2b-flows`, `s2-b2c`, `cms-editorial`, `cms-jobs-leads`, `image-fallback` | **`FAILED_COUNT: 0`** |
| **CMS V5.1 Isolated Suite** | `cms-v5` `tsc --noEmit`, `vitest run`, `cms-demo-integration.mjs --no-screenshots` | `0` TS errors; **`5` files / `34/34` Vitest passed**; **Dual-base `Matrix=138, Axe=28, DEMO-01..09` PASS** |
| **Live Stage F Playwright & Cross-Browser** | `34` stitched captures (`1440×900`, `390×844`, `1920×1080`), `15/15` Public Axe WCAG 2.1 AA, `4/4` Mobile `44px` target routes, `4/4` non-VI locale checks, `9/9` Chromium/Firefox/WebKit smoke, `4` HR2B motion `.webm` | **`0` Public Axe violations, `0` mobile `<44px` buttons/controls, `0` partner leaks, `9/9` browser smoke clean, `0` broken images, `darkModeActive: true`, `0.3/0.5/0.7/0.9s` KPI delays** |

---

## 3. GitHub CI, Official Pages Workflow & `github-pages` Governance

### Step A — Branch Push & CI Preview Gate (`ubuntu-24.04`)
1. Push **only** `refine/pub-v6-strict-reference-conformance` (`never` push to `main`, `prototype`, `gh-pages`, and `never` run `pages:prepare`).
2. Verify remote SHA readback via `git ls-remote` and confirm Draft PR CI (`.github/workflows/ci-preview-gate.yml`) generates the authoritative Ubuntu GNU `tar` `pages-dist.tar` SHA-256.

### Step B — PO Release Approval Directive (5-Line Structured Format)
Per `scripts/security/verify-po-approval.mjs`, `ALLOWED_APPROVER` (`Kenbinhoainam`) MUST post a plain-text (non-fenced, non-blockquote) approval comment:

```text
PO_DECISION: APPROVED
ACTION: release
TARGET: official-github-pages
SOURCE_SHA: <EXACT_40_CHAR_REMOTE_SOURCE_SHA>
ARTIFACT_SHA256: <EXACT_64_CHAR_PAGES_DIST_TAR_SHA256_FROM_CI_PREVIEW_GATE>
```

---

## 4. Immediate Post-Release Smoke QA Checklist
After PO authorization and `release-and-rollback.yml` completion:
1. Confirm HTTP `200` across `/`, `/about-us`, `/services/{labor-supply,labor-leasing,recruitment,hr-consulting,college-admissions}`, `/jobs`, `/careers`, `/education`, `/news`, `/news/ho-so-xin-viec`, `/contact`, and `/admin-demo/`.
2. Verify Locked `80px` desktop Header (`7` nav groups / `14` items / `5` flags) and `"Be Vietnam Pro"` body typography across all 5 locales.
3. Verify `0.3/0.5/0.7/0.9s` stat entrance delays, click-to-load `<VideoLightboxDialog>`, Open Letter `#open-letter` crimson bar without focus box, `Goertek`/`Foxconn`/`GELEX` localization across `en/zh/ko/ja`, `/jobs` filter chips & `Tuyển gấp` badges, `/education` dark-blue placeholders, `/news` edge-to-edge archive cards, `/contact` eager map iframe, and CMS Light/Dark toggle (`mdv.theme`).

---

## 5. Rollback Runbook (Verified Prior Live Baseline)
If any post-release regression occurs, post a 5-line `ACTION: rollback` comment from `Kenbinhoainam` referencing:
- `action`: `rollback`
- `source_sha`: `49e272f17d923cf88b87c7b7513861f5b0fd543f`
- `expected_artifact_sha256`: `af00c0888d41490ca577a007692791143070a3208c7fd998652328eac369681f`
- `reason`: `Rollback to verified Corporate Blue V6 layout & sticky map baseline (Actions release run 47963552627)`
