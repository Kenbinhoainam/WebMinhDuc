# Direct Official Prototype Release Packet — Corporate Blue V6 (Strict Canva & HR2B Motion Conformance) + Hardened CMS V5.1

- **Release Target State:** `PUBLIC_CORPORATE_BLUE_V6_EXACT_CANVA_HR2B_MOTION_PR_READY` *(awaiting remote CI verification & PO authorization)*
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
| **Prior Integrated V6 Anchor (`PR #74`)** | `release/pub-v6-cms-v5-1-integrated` | `098d7a725c687efca61bd5f5f7ef2dfadb8a6b13` |
| **Strict Conformance & HR2B Motion Candidate** | `refine/pub-v6-strict-reference-conformance` | *(Exact pushed 40-char remote commit SHA & remote PR/CI run updated upon push verification)* |

### Verified Changes Over `098d7a725c687efca61bd5f5f7ef2dfadb8a6b13`
1. **Locked Surfaces Untouched (`0` diff lines):** `src/Header.tsx`, `src/sprint-navigation.css`, `src/locale-selector.css`, `cms-v5/src/**`, `src/admin-demo/**`, `.github/workflows/**`, `scripts/security/**`, `src/education-data.ts`.
2. **14-Target Canva Fidelity + `REV-11` Backgrounds + `REV-01`..`REV-13`:**
   - Canva P14 Article Reader (`ReaderConsultationCard` F01 sidebar + collapsed `#article-toc` icon), `hero-arch-1920` & `about-hero-1920` (`1920×1072`) background upgrades, `REV-01`..`REV-07` dynamic form/tab contracts & shared `f01FieldError`, `REV-08` 5-locale catalog/suite reconciliation (`tests/rev-v6-contracts.mjs`), `REV-12` visible `#history-panel` strip & keyboard handling, `REV-13` `DEC-V6-01` signature + `DEC-V6-02` redacted certificates, and `Education.tsx` CI E2E compatibility (`Đăng ký tư vấn tuyển sinh`).
3. **HR2B Exact Motion Conformance (`REV-09`):** `1s ease`, `100px` desktop/mobile reveal travel, `scale(.6)` zoom, `offsetPx = 100`, bidirectional reset/replay, `4000ms` `expo-out` CountUp (`staggerMs={600}`), `500ms ease-in-out scale(1.05)` hover zoom, `1.4x`/`1.6x` dual-ring play pulse, and strict `@media (prefers-reduced-motion: reduce)` guards.
4. **Performance Optimization (`REV-10`):** `sizes="110px"` mobile news thumbnails, `eager`/`high` reader cover priority, `1920w` preloads, trimmed font preloads (`5` `vi` / `3` localized), and Home below-fold `content-visibility: auto`.

---

## 2. Verified Local Pre-Push Gate Summary

| Gate Category | Evidence & Scope | Verified Result |
|---|---|---|
| **GitHub Pages (`/WebMinhDuc/`) + Strict Scan** | `npm run build` + `scan-artifact.mjs --dir dist` | `636` files, `402` scanned text files -> **`findings_count: 0`, `status: "PASS"`** |
| **Workers Profile (`/`) + Strict Scan** | `WORKERS_CI=1 npm run build` + `scan-artifact.mjs --dir dist` | **`0` findings, `status: "PASS"`** |
| **SAST, CMS Unit, XLSX, i18n & Governance** | `sast-static-check.mjs`, `cms-v5` `typecheck` + `test:data`, `test:xlsx`, `audit:i18n`, `verify-po-approval`, `prepare-rollback-artifact`, `check-docs.py`, `npm audit --omit=dev` | `234` code files + `5` workflows = **`0` findings**; `33/33` Vitest; `0` UI i18n leaks; `86/86` managed docs = `errors: []`; **`0` production vulns** |
| **Deterministic `dist/` Checksums** | Local manifest (`636` files, `100,076,466` B) | Manifest SHA-256 `bf56dfa0a2be1bb4ead8ad281ba49ef8a0bca62c351a7ebbd702b619ee1a3af2`; `index.html` `1c1aadeae25a42bb3ea007ea2f18aee3893934e1456b0549eeed3153c1bf7703`; `admin-demo/index.html` `c0304fa8bf55664ba1766d33cc7a251a808f6f80ab2c2ab80f10b933501a59d3` (**byte parity verified**) |
| **Canonical, Unlinked & CMS E2E Suites** | `tsc --noEmit`, all `12` canonical npm suites + `rev-v6-contracts.mjs` + `6` reconciled unlinked suites + `cms-demo-integration.mjs --no-screenshots` | **`0` failures** (`Matrix 138 cells`, `Axe 28 audits`, `DEMO-01..DEMO-09`; 3 legacy inline `/admin-demo` Sprint-2 tests cleanly recorded as superseded by CMS V5.1) |
| **Playwright Multi-Browser, 5-Locale & Axe** | `74` captures (`320–1920px`), `10` Firefox/WebKit checks, `35` mobile locale checks, `11` Axe public routes | **`0` errors, `0` overflows, `0` broken images**; **`0` critical/serious `axe` violations across all `11` Public audits** |
| **Lighthouse (`6 / 6` Gzip Runs)** | Home, About, Article Reader × Desktop & Mobile | Desktop: **100 / 100 / 100** Perf (`100` A11y / `100` BP); Mobile: **98 / 99 / 98** Perf (`100` A11y / `100` BP, `LCP 1656–2258ms`, `CLS 0–0.0269`) |
| **Independent Visual & Motion Review (Gemini)** | Read-Only Reviewer | **`APPROVED_WITH_MINOR_NOTES`** (**`15 / 15` targets scored `95–98 / 100`**, `0` Critical/High/Medium, `REV-01`..`REV-13` **PASS**) |

---

## 3. GitHub CI, Official Pages Workflow Inputs & `github-pages` Deployment Rules

### Step A — Draft PR & Authoritative Ubuntu `pages-dist.tar` Digest
1. Push `refine/pub-v6-strict-reference-conformance` cleanly to `Kenbinhoainam/WebMinhDuc`.
2. Ensure Draft PR (`refine/pub-v6-strict-reference-conformance -> release/cms-v5-1-official-prototype` or configured target) runs `.github/workflows/ci-preview-gate.yml` on `ubuntu-24.04` and records the authoritative GNU `tar` `pages-dist.tar` SHA-256.

### Step B — PO Release Approval Directive (5-Line Structured Format)
Per `scripts/security/verify-po-approval.mjs`, `ALLOWED_APPROVER` (`Kenbinhoainam`) MUST post a plain-text (non-fenced, non-blockquote) comment on the public `Kenbinhoainam/WebMinhDuc` PR or Issue using:

```text
PO_DECISION: APPROVED
ACTION: release
TARGET: official-github-pages
SOURCE_SHA: <EXACT_40_CHAR_REMOTE_SOURCE_SHA>
ARTIFACT_SHA256: <EXACT_64_CHAR_PAGES_DIST_TAR_SHA256_FROM_CI_PREVIEW_GATE>
```

### Step C — `github-pages` Environment Rule & `Live Release & Rollback` Workflow Inputs
`.github/workflows/release-and-rollback.yml` deploys via the `github-pages` environment (`actions/deploy-pages`) after PO approval (`po_approval_url`). Never run `pages:prepare` or push directly to `main`, `prototype`, or `gh-pages`.

---

## 4. Immediate Post-Release Smoke QA Checklist
After PO approval and `release-and-rollback.yml` completion:
1. Verify HTTP `200` on `https://kenbinhoainam.github.io/WebMinhDuc/`, `/about-us`, `/services/hr-consulting`, `/jobs`, `/careers`, `/education`, `/news`, `/news/nhu-cau-tuyen-dung`, `/partners`, and `/admin-demo/`.
2. Verify canonical phone `0364 562 868` / `tel:+84364562868` across home/footer/contact and exact `80px` desktop Locked Header across routes and 5 locales (`VI`, `EN`, `ZH`, `KO`, `JA`).
3. Verify `/about-us#open-letter` representative cutout + `Ông Hà Ngọc Trung` signature, `#leadership` 3 cleared portraits, `#achievements` 3 redacted certificates + modal, and `/news/:slug` `<ReaderConsultationCard />`.
4. Verify `/jobs` `Công ty` tab, `/careers` `'CAREER-OPEN'`, `/services/college-admissions` `<AdmissionsCoopBand />`, `/admin-demo/` Light/Dark isolation.

---

## 5. Rollback Runbook (Verified Prior Live Baseline)
If any post-release regression occurs, post a 5-line `ACTION: rollback` comment from `Kenbinhoainam` on `Kenbinhoainam/WebMinhDuc` referencing:
- `action`: `rollback`
- `source_sha`: `cca10ef75fe21e2e50fdd40c8685928cf618300e`
- `expected_artifact_sha256`: `b49a6364b25dbf055ea4adc249756f8a2b190256b616f4eaa832d32487bf5e3b`
- `po_approval_url`: `https://github.com/Kenbinhoainam/WebMinhDuc/pull/73#issuecomment-...` *(new rollback comment URL)*
- `reason`: `Rollback to verified CMS V5.1 official prototype baseline (Actions run 47726674852)`
