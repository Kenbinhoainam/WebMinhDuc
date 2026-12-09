# Direct Official Prototype Release Packet — Corporate Blue V6 + VA2 + MDS-ADV-01-FH + SEC-UPSTREAM-01 + Hardened CMS V5.1

- **Release Target State:** `FLAGSHIP_FINAL_CANDIDATE_READY_FOR_PO_ACCEPTANCE` *(awaiting exact-head CI, PR-level CodeQL & PO authorization)*
- **Authorized Official Prototype Targets:**
  - **Public Website:** `https://kenbinhoainam.github.io/WebMinhDuc/`
  - **CMS V5.1 Demo:** `https://kenbinhoainam.github.io/WebMinhDuc/admin-demo/`
- **Hosted Preview Policy:** **Direct Official Prototype Release** — no separate Hosted Preview deployment is required prior to authorized GitHub Pages publication (`Workers Builds: webminhduc` supplies optional ephemeral PR previews on PR `#84` while `/` compatibility remains verified).
- **Tooling Rule:** **ZERO Claude usage.**

---

## 1. Source Lineage & Locked Surface Guarantees

| Role | Branch / Ref | Commit SHA / Digest |
|---|---|---|
| **Active Official GitHub Pages Release (`PR #81` / Batch 03 R3)** | `feat/visual-assets-batch-03` | Source SHA `6194a7822a152f6d7c0010e5d9f1ac6d8c9b87be` · Actions release run `48235034319` · GitHub Pages tar SHA-256 `03d5b0f694f57c893dd804598e5c3b65e22078b28a9788824a282253c953d6db` |
| **Prior Live Baseline & Rollback Anchor (`PR #80` / `PUB-SVC-DS-01`)** | `feat/pub-svc-ds-01-services-directory` | Source SHA `6fdeb3ebacead39718beceb1a2514eb6625d827d` · Actions release run `48216019503` · GitHub Pages tar SHA-256 `7c31c91f78c768b4be060111f7b41fefec340d27801f69b6baa436f400031d0d` |
| **Prior Live Baseline (`PR #77` Wave E)** | `feat/cms-v2-public-hotfix` | Source SHA `5ebaacfa0437a7c35a0ac785fc67d27f4d7d462a` · Actions release run `48031961328` · GitHub Pages tar SHA-256 `0f65832999f5b590621c239bbc664beb8463568ca6ea00d8d4cdd1013d96649c` |
| **Visual Asset System — Batch 02 (`PR #78` — integrated)** | `feat/visual-assets-batch-02` | Source SHA `4fb1b9c7b2ec6e807b48c0689f9abc253b922059` · Actions release run `48064147986` |
| **Visual Asset System — Batch 01 (`PR #76` — integrated)** | `feat/visual-assets-batch-01` (merged ancestor `f38f7a3c`) | Source SHA `f38f7a3ccb0a2e1e0987e48319ef9a25e3b18437` |
| **Visual Asset System — Batch 03 R3 (`PR #81` — RELEASED)** | `feat/visual-assets-batch-03` (branched from `6fdeb3eb`) | Source SHA `6194a7822a152f6d7c0010e5d9f1ac6d8c9b87be` · `CI Preview Gate` run `48233960515` · `Governance CI` run `48233960669` · Release run `48235034319` (`success`) · PO Approval `https://github.com/Kenbinhoainam/WebMinhDuc/pull/81#issuecomment-7541230325` |

- **Unified Candidate Scope (`PR #84` / `feat/va2-visual-asset-system-v2`):** Combines Corporate Blue V6 + `PUB-SVC-DS-01` + Visual Asset Batch 01–03 + `MDS-REC-01` (`113` DTCG tokens, `DS-01..DS-25`) + `MDS-ADV-01` + `VA2` (`svc-leasing-ops`, `news-gifts-clean`) + `MDS-ADV-01-FH` (`ADV-M01..M11`) + `SEC-UPSTREAM-01` (`FH-PO-01` CodeQL `#7`–`#12` remediation). Strictly preserves `LOCKED_EXACT` surfaces (`Header.tsx`, `sprint-navigation.css`, `locale-selector.css`, `jobs-data.ts`, `partners.ts`, `ServicesDirectoryPage.tsx`, `services-directory.css`, `.github/workflows/release-and-rollback.yml`), `LOCKED_PREFIXES` (`src/admin-demo/`, `scripts/security/`), and `cms-v5/` boundaries (only `CMS_SNAPSHOT_BUGFIX_ALLOWLIST` and `SEC_UPSTREAM_01_ALLOWLIST` in `scope-lock.check.mjs`).

### Verified Reconciled Scope Above Live Batch 03 (`6194a7822a152f6d7c0010e5d9f1ac6d8c9b87be`)
1. **Locked Surfaces Untouched (`0` diff lines vs `f9f284d5`):** `src/Header.tsx`, `src/sprint-navigation.css`, `src/locale-selector.css`, `src/jobs-data.ts`, `src/partners.ts`, `src/pages/info/ServicesDirectoryPage.tsx`, `src/pages/info/services-directory.css`, `src/admin-demo/**`, `scripts/security/**`, `.github/workflows/release-and-rollback.yml`.
2. **CMS V5.1 Scoped Allowlists Only (`scope-lock.check.mjs`):** All CMS UI/workflow/PII Vault surfaces remain locked; only `CMS_SNAPSHOT_BUGFIX_ALLOWLIST` (`PublishedArticleSnapshot.isFeatured` isolation) and `SEC_UPSTREAM_01_ALLOWLIST` (`cms-v5/src/data/structuredContent.ts` + `.test.ts` per PO Decision `FH-PO-01`) are permitted.
3. **VA2 & `MDS-ADV-01-FH` Integrated Hardening:** Restored `ADV-M01` stat timing (`200/400/600/800ms -> 4800ms`), below-fold lazy/async loading (`19/19` public Desktop `Perf=100`, Mobile `Perf=97–100`), localized `public/404.html`, Education mobile scrim, CJK CDP verification, `--pub-form-border-interactive` (`#6485A8`, SC 1.4.11) & F02 `:hover` (`#1764C7`, `5.448:1`), Pack 1 `svc-leasing-ops` (`1672x941`), and clean `news-gifts-clean` (`1184x748`).
4. **`SEC-UPSTREAM-01` Security Remediation (`FH-PO-01`):** Closed CodeQL alerts `#7`–`#12` across `tests/business-info.mjs` (`Array.isArray && .some`), `cms-v5/src/data/structuredContent.ts` (O(n) stack HTML stripper + sandwich PII redaction), and `scripts/build-cms.mjs` (allowlisted `HOSTING_PROFILES` + pure static attribute-driven `404.html` & locale-shim scripts), verified by `tests/build-cms-redirects.test.mjs` and `sast-static-check.mjs`.

---

## 2. Verified Local Pre-Push Gate Summary (`SEC-UPSTREAM-01`)

| Gate Category | Evidence & Scope | Verified Result |
|---|---|---|
| **GitHub Pages (`/WebMinhDuc/`) + Strict Scan** | `npm run build` + `scan-artifact.mjs --dir dist` | `799` files (`113,687,351` B), `406` scanned text files -> **`findings_count: 0`, `status: "PASS"`** |
| **Workers Profile (`/`) + Strict Scan** | `WORKERS_CI=1 npm run build` + `scan-artifact.mjs --dir dist` | `799` files (`113,428,470` B), `406` scanned text files -> **`0` findings, `0` `/WebMinhDuc` leaks, `status: "PASS"`** |
| **SAST, CMS Unit, XLSX, Governance & Deps** | `sast-static-check.mjs`, `cms-v5` `typecheck` + `test:data`, `test:security`, `check-docs.py`, `test_relay.py`, `npm audit --omit=dev` | `246` code files + `5` workflows = **`0` findings**; **`6/6` Vitest files (`45/45` tests)**; 6-sheet OOXML valid; `86/86` managed docs = `errors: []`, `14/14` relay OK; **`0` prod vulns (`root` & `cms-v5`)** |
| **Local `dist/` Entry Checksums & CI `tar`** | Local Pages build entry HTML hashes; Linux `tar` generated by CI | `index.html` `a6031970099c6803cdd7848df00e305ccdfaeedd122e28c254e47eb237b77ae7`; `admin-demo/index.html` `29be7d4813fdbf6b5649d473da5352e4db044a807da8419c798e61649a3d6a57` *(authoritative Ubuntu `pages-dist.tar` SHA-256 recorded in PR `#84` CI after push)* |
| **Canonical, Contracts & CMS E2E Suites** | All local `npm` suites (`test`..`test:scope-lock`), `mds-rec-01-contracts.mjs`, `build-cms-redirects.test.mjs`, `business-info.mjs`, `cms-demo-integration.mjs --no-screenshots` | **`0` failures** (`113` DTCG tokens, `107` changed paths = `0` scope violations, `Matrix=138` cells, `Axe=28` audits, `DEMO-01..DEMO-11` PASS) |
| **Cross-Browser, Lighthouse & Triage Ledger** | Multi-browser/20-route Census, Carousel Paint, Dual-Profile 404 E2E, Lighthouse & CodeQL `#7`–`#12` ledger | Recorded with exact CI SHA & evidence in private Evidence PR `#41` (`docs/design/va2/Independent-QA-Report.md`, `Performance-Benchmark.md`, `SEC-UPSTREAM-01-Security-Triage-Ledger.md`) |

---

## 3. GitHub CI, Official Pages Workflow Inputs & `github-pages` Deployment Rules

### Step A — Draft PR & Authoritative Ubuntu `pages-dist.tar` Digest
1. Push `feat/va2-visual-asset-system-v2` cleanly to `Kenbinhoainam/WebMinhDuc` (Draft PR `#84 -> release/cms-v5-1-official-prototype`).
2. Confirm `.github/workflows/ci-preview-gate.yml`, `.github/workflows/governance-ci.yml`, AND GitHub PR-level `CodeQL` check all report **`success`** on the exact candidate `HEAD` SHA, and record the **inner deterministic Ubuntu `pages-dist.tar` SHA-256** (NOT the outer GitHub Artifact ZIP digest).

### Step B — PO Release Approval Directive (5-Line Structured Format)
Per `scripts/security/verify-po-approval.mjs`, `ALLOWED_APPROVER` (`Kenbinhoainam`) MUST post a plain-text (non-fenced, non-blockquote, non-negated) comment or `APPROVED` PR review on a public `Kenbinhoainam/WebMinhDuc` PR or Issue (private `MinhDucWeb-Platform#28` is strictly rejected by `APPROVAL_URL_RE`) using:

```text
PO_DECISION: APPROVED
ACTION: release
TARGET: official-github-pages
SOURCE_SHA: <EXACT_40_CHAR_REMOTE_SOURCE_SHA>
ARTIFACT_SHA256: <EXACT_64_CHAR_PAGES_DIST_TAR_SHA256_FROM_CI_PREVIEW_GATE>
```

### Step C — `github-pages` Environment Rule & Exact `release-and-rollback.yml` Inputs
- **Authorized Dispatch Branch:** Dispatch `.github/workflows/release-and-rollback.yml` (`workflow_dispatch`) ONLY from **`release/cms-v5-1-official-prototype`** or **`refine/pub-v6-strict-reference-conformance`** (both contain hardened privilege-separated workflow blob `9097d701` and satisfy `github-pages` environment `custom_branch_policies: true`).
  - **NEVER** dispatch from `main` (carries older unhardened blob `ee2ea035` without `verify-po-approval.mjs`).
  - **NEVER** dispatch from `feat/va2-visual-asset-system-v2` (not in `github-pages` deployment branch policies).
  - **NEVER** run `pages:prepare` or push directly to `main`, `prototype`, or `gh-pages`.
- **Exact 5 Supported `workflow_dispatch` Inputs (`release-and-rollback.yml:6-24`):**
  - `action`: `release` (or `rollback`)
  - `source_sha`: `<EXACT_40_CHAR_REMOTE_SOURCE_SHA>`
  - `expected_artifact_sha256`: `<EXACT_64_CHAR_PAGES_DIST_TAR_SHA256>`
  - `po_approval_url`: `https://github.com/Kenbinhoainam/WebMinhDuc/(issues|pull)/<n>#(issuecomment|pullrequestreview)-<id>`
  - `reason`: Short justification (`3..240` chars without `` `$<>\|; ``)

---

## 4. Immediate Post-Release Smoke QA Checklist
After PO approval and `release-and-rollback.yml` completion:
1. Verify HTTP `200` on `https://kenbinhoainam.github.io/WebMinhDuc/`, `/about-us`, `/services/hr-consulting`, `/jobs`, `/careers`, `/education`, `/news`, `/news/nhu-cau-tuyen-dung`, `/partners`, and `/admin-demo/`.
2. Verify canonical phone `0364 562 868` / `tel:+84364562868` across home/footer/contact and exact `80px` desktop Locked Header across routes and 5 locales (`VI`, `EN`, `ZH`, `KO`, `JA`).
3. Verify `/about-us#open-letter` representative cutout + `POST-02` institutional signoff (`Trân trọng,` / `Công ty TNHH Nhân lực Minh Đức Vina`), `#leadership` 3 cleared portraits, `#achievements` 3 redacted certificates + modal, `/services/hr-consulting` `POST-01` 5-disc stacked diagram, Homepage single Canva P1 consultation form -> CMS `F02` Leads (`company` & `service`), Cinematic `<VideoLightboxDialog>`, and `/news/:slug` `<ReaderConsultationCard />`.
4. Verify `/jobs` `Công ty` tab, `/careers` `'CAREER-OPEN'`, `/services/college-admissions` `<AdmissionsCoopBand />` (`POST-03`), `/admin-demo/` Light/Dark isolation, and localized 404 recovery.

---

## 5. Rollback Runbook (Verified Active Live Baseline — Batch 03 R3)
If any post-release regression occurs, post a 5-line `ACTION: rollback` comment from `Kenbinhoainam` on `Kenbinhoainam/WebMinhDuc` and dispatch `.github/workflows/release-and-rollback.yml` from `release/cms-v5-1-official-prototype`:
- `action`: `rollback`
- `source_sha`: `6194a7822a152f6d7c0010e5d9f1ac6d8c9b87be`
- `expected_artifact_sha256`: `03d5b0f694f57c893dd804598e5c3b65e22078b28a9788824a282253c953d6db`
- `po_approval_url`: `https://github.com/Kenbinhoainam/WebMinhDuc/(issues|pull)/...#issuecomment-...` *(new PO-authored `WebMinhDuc` rollback comment URL)*
- `reason`: `Rollback to verified Visual Asset System Batch 03 live baseline (Actions release run 48235034319)`
