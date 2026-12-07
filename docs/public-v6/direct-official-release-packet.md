# Direct Official Prototype Release Packet — Corporate Blue V6 + Hardened CMS V5.1

- **Release Target State:** `PUBLIC_CORPORATE_BLUE_V6_CMS_V5_1_DIRECT_OFFICIAL_RELEASE_READY`
- **Authorized Official Prototype Targets:**
  - **Public Website:** `https://kenbinhoainam.github.io/WebMinhDuc/`
  - **CMS V5.1 Demo:** `https://kenbinhoainam.github.io/WebMinhDuc/admin-demo/`
- **Hosted Preview Policy:** **Direct Official Prototype Release** — no separate Hosted Preview or Cloudflare Preview deployment is required prior to authorized GitHub Pages publication, while Workers (`/`) compatibility remains verified.
- **Tooling Rule:** **ZERO Claude usage.**

---

## 1. Source Lineage & Locked Surface Guarantees

| Role | Branch / Ref | Commit SHA / Digest |
|---|---|---|
| **Deployed Live Baseline & Rollback Anchor (`PR #73`)** | `main` (`release/cms-v5-1-official-prototype` baseline) | Source SHA `cca10ef75fe21e2e50fdd40c8685928cf618300e` · Actions run `47726674852` · GitHub Pages tar SHA-256 `b49a6364b25dbf055ea4adc249756f8a2b190256b616f4eaa832d32487bf5e3b` |
| **Integrated Official Prototype Candidate** | `release/pub-v6-cms-v5-1-integrated` | Single clean commit pushed directly atop `cca10ef75fe21e2e50fdd40c8685928cf618300e` *(exact remote commit SHA recorded upon push)* |

### Reconciled Changes Over `cca10ef75fe21e2e50fdd40c8685928cf618300e`
1. **Locked Surfaces Untouched (`0` diff lines):** `src/Header.tsx`, `src/sprint-navigation.css`, `src/locale-selector.css`, `cms-v5/src/**`, `src/admin-demo/**`.
2. **Corporate Blue V6 + `DEC-V6-01`..`05` Resolution:** Complete 13-ref redesign plus Open Letter representative portrait & Ông Hà Ngọc Trung attribution (`DEC-V6-01`), 3 EXIF-stripped PII/account-redacted legal certificate WebPs & viewer modal (`DEC-V6-02`), cleaned i18n stat keys (`DEC-V6-03`), removal of decorative architecture `imageCaption` (`DEC-V6-04`), accessible `.language-trigger` `aria-label` in `src/i18n.tsx` (`MED-01`), `/careers` mobile FAB separation (`LOW-06`), `/jobs` + `/education` hero preloads (`LOW-07`), Leader framing (`LOW-08`), `/partners` strip deduplication & progressive `BusinessSetupDiagram` connectors (`LOW-09`).
3. **3-Leader Non-Regression & Canonical Contact:** Strict 3-leader allowlist (`Ông Hà Ngọc Trung`, `Bà Dương Thị Luyến`, `Bà Đỗ Thị Thu`) and unified contact `0364 562 868` / `vieclamminhduc2.vpv@gmail.com`.
4. **CI Rollback Baseline Alignment:** `.github/workflows/ci-preview-gate.yml` `verify-rollback-baseline` anchored on `cca10ef75fe21e2e50fdd40c8685928cf618300e` (`b49a6364...`).

---

## 2. Verified Pre-Release Gate Summary

| Gate Category | Evidence & Scope | Verified Result |
|---|---|---|
| **GitHub Pages (`/WebMinhDuc/`) + Strict Scan** | `npm run build` + `scan-artifact.mjs --dir dist` | `629` files, `402` scanned text files -> **`findings_count: 0`, `status: "PASS"`** |
| **Workers Profile (`/`) + Strict Scan** | `WORKERS_CI=1 npm run build` + `scan-artifact.mjs --dir dist` | **`0` findings, `status: "PASS"`** |
| **SAST, CMS Unit, XLSX & Governance** | `sast-static-check.mjs`, `cms-v5` `typecheck` + `test:data`, `test:xlsx`, `verify-po-approval`, `prepare-rollback-artifact`, `check-docs.py`, `npm audit --omit=dev` | `234` code files + `5` workflows = **`0` findings**; `33/33` Vitest; `86/86` managed docs = `errors: []`; **`0` production vulns** |
| **Deterministic `dist/` Checksums** | Local manifest (`629` files, `99,723,669` B) | Manifest SHA-256 `31f6378b82fe2739333d580fed1c7ca16f732fd02cd1f98ccf60539a278d4c9e`; `index.html` `16fd40e12b4e937d1df2d3dac308a44845e2f3801ae784a083e68c962994fba2`; `admin-demo/index.html` `c0304fa8bf55664ba1766d33cc7a251a808f6f80ab2c2ab80f10b933501a59d3` (**byte parity verified**) |
| **All CI & CMS E2E Suites** | All `package.json` suites + `s2-*` + `cms-*` + `cms-demo-integration.mjs --no-screenshots` | **`0` failures** (`Matrix 138 cells`, `Axe 28 audits`, `DEMO-01..DEMO-09`) |
| **Playwright Multi-Browser, 5-Locale & Axe** | `53` Chromium, `24` Firefox/WebKit, `56` locales, `36` PNGs | **`0` errors, `0` overflows, `0` broken images**; `80px` Header (`21/21`); **`0` `axe` violations across all 15 Public audits** (`admin-demo` retains Locked CMS baseline) |
| **Lighthouse (`20 / 20` runs)** | `10` routes × Mobile & Desktop | **100 A11y / 100 Best Practices** on all `20/20`; Desktop Perf `89–100`; inner Public Mobile Perf `93–100` (`/jobs` `100`, `/careers` `98`, `/education` `97`, `/news` `98`); Home/About local `TBT` spike (`76`/`61`); CMS Mobile `75` |
| **Independent Visual Review (Gemini)** | Fresh Read-Only Reviewer | **`APPROVED_WITH_MINOR_NOTES`** (`0` Critical · `0` High · `0` Medium · `0` Low visual/functional; all `DEC-V6-01..05`, `MED-01`, `LOW-06..09` **PASS**) |

---

## 3. GitHub CI, Official Pages Workflow Inputs & `github-pages` Deployment Rules

### Step A — Open Draft PR & Capture Authoritative Ubuntu `pages-dist.tar` Digest
1. Branch `release/pub-v6-cms-v5-1-integrated` is pushed to `Kenbinhoainam/WebMinhDuc`.
2. Open Draft PR (`release/pub-v6-cms-v5-1-integrated -> main`) in GitHub Web UI:
   `https://github.com/Kenbinhoainam/WebMinhDuc/compare/main...release/pub-v6-cms-v5-1-integrated`
   so `.github/workflows/ci-preview-gate.yml` runs on `ubuntu-24.04` (`Node 24.15.0`) and outputs the authoritative GNU `tar` `pages-dist.tar` SHA-256. *(Alternatively, manually dispatch `CI Preview Gate` on GitHub Actions with `source_sha`.)*

### Step B — PO Release Approval Directive (5-Line Structured Format)
Per `scripts/security/verify-po-approval.mjs`, `ALLOWED_APPROVER` (`Kenbinhoainam`) MUST post a plain-text (non-fenced, non-blockquote) comment on the public `Kenbinhoainam/WebMinhDuc` PR or Issue (`https://github.com/Kenbinhoainam/WebMinhDuc/pull/<PR_NUMBER>#issuecomment-<COMMENT_ID>`) using the exact 5 directives below:

```text
PO_DECISION: APPROVED
ACTION: release
TARGET: official-github-pages
SOURCE_SHA: <EXACT_40_CHAR_REMOTE_SOURCE_SHA>
ARTIFACT_SHA256: <EXACT_64_CHAR_PAGES_DIST_TAR_SHA256_FROM_CI_PREVIEW_GATE>
```

### Step C — `github-pages` Environment Rule & `Live Release & Rollback` Workflow Inputs
`.github/workflows/release-and-rollback.yml` deploys via the `github-pages` environment (`actions/deploy-pages`):
- **Standard Path:** Merge the verified PR into `main` first (never run ad-hoc `pages:prepare`), then trigger `Live Release & Rollback (Manual PO Approval Only)` (`release-and-rollback.yml`) from `main` (or add `release/pub-v6-cms-v5-1-integrated` under `Settings -> Environments -> github-pages` deployment branches if dispatching directly from the release branch).

Trigger `Live Release & Rollback (Manual PO Approval Only)` via `workflow_dispatch` with:
- `action`: `release`
- `source_sha`: `<EXACT_40_CHAR_REMOTE_SOURCE_SHA>`
- `expected_artifact_sha256`: `<EXACT_64_CHAR_PAGES_DIST_TAR_SHA256>`
- `po_approval_url`: `https://github.com/Kenbinhoainam/WebMinhDuc/pull/<PR_NUMBER>#issuecomment-<COMMENT_ID>`
- `reason`: `Corporate Blue V6 + Hardened CMS V5.1 Direct Official Prototype Release`

---

## 4. Immediate Post-Release Smoke QA Checklist
After `release-and-rollback.yml` completes:
1. Verify HTTP `200` on `https://kenbinhoainam.github.io/WebMinhDuc/`, `/about-us`, `/services/hr-consulting`, `/jobs`, `/careers`, `/education`, `/news`, `/partners`, and `/admin-demo/`.
2. Verify canonical phone `0364 562 868` / `tel:+84364562868` across home/footer/contact (zero legacy numbers) and exact `80px` desktop Locked Header across routes and 5 locales (`VI`, `EN`, `ZH`, `KO`, `JA`).
3. Verify `/about-us#open-letter` renders representative portrait + Ông Hà Ngọc Trung attribution, `#leadership` displays exact 3 cleared portraits, and `#achievements` opens all 3 redacted certificates cleanly inside `"Xem tài liệu"` modal.
4. Verify `/services/hr-consulting` `BusinessSetupDiagram` flush connectors, `/careers` mobile `y=0` FAB separation, `/partners` single grid + testimonials, and `/admin-demo/` Light/Dark isolation.

---

## 5. Rollback Runbook (Verified Prior Live Baseline)
If any post-release regression occurs, post a 5-line `ACTION: rollback` comment from `Kenbinhoainam` on `Kenbinhoainam/WebMinhDuc` referencing:
- `action`: `rollback`
- `source_sha`: `cca10ef75fe21e2e50fdd40c8685928cf618300e`
- `expected_artifact_sha256`: `b49a6364b25dbf055ea4adc249756f8a2b190256b616f4eaa832d32487bf5e3b`
- `po_approval_url`: `https://github.com/Kenbinhoainam/WebMinhDuc/pull/73#issuecomment-...` *(new rollback comment URL)*
- `reason`: `Rollback to verified CMS V5.1 official prototype baseline (Actions run 47726674852)`
