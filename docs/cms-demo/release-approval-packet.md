# Release Approval Packet — CMS V5.1 Official Prototype Fast Track

**Status:** `CMS_V5_1_DIRECT_OFFICIAL_RELEASE_PREFLIGHT_PASS — AWAITING PO AUTHORIZATION & PAGES SETTINGS`  
**Branch:** `release/cms-v5-1-official-prototype`  
**Target PR Base:** `preview @ 804807beab0a81b4ae521d5fdbc6fd31e5b580ec` *(Current Live `prototype`: `994141da4d153c6a148e93dfde270c5578f7d39e`)*  
**Official Prototype Delivery Target:** Direct Official GitHub Pages (`https://kenbinhoainam.github.io/WebMinhDuc/` & `/WebMinhDuc/admin-demo/`), keeping `Kenbinhoainam/WebMinhDuc` **PUBLIC** with bounded security hardening (no separate hosted Preview deployment or Cloudflare Preview URL required; visual review backed by local EXIF-free evidence PNGs under `docs/cms-demo/evidence/*.png`, dual-base Playwright E2E/Axe, and `ubuntu-24.04` CI + CodeQL SAST verification)  
**Live Deployment:** **BLOCKED UNTIL EXPLICIT PO AUTHORIZATION, GITHUB PAGES ACTIONS MIGRATION & ENVIRONMENT BRANCH RULE**

---

## 1. Release Scope & Public Website Preservation

- **Clean CMS-Only Transplant:** Re-anchored `cms-v5/` (`AdminDemo`), `scripts/build-cms.mjs`, `scripts/prerender.mjs`, and opt-in `?demoPreview=1` bridge hooks cleanly onto `preview @ 804807beab0a81b4ae521d5fdbc6fd31e5b580ec` — preserving the live Public Website UI, layout, 5-locale catalog, and all 5 approved partner logos (`Luxshare ICT`, `FOXCONN`, `SAMSUNG`, `JEILTECH VINA`, `TACU`), with zero unapproved public redesign or Corporate Blue V6 changes.
- **Asset Hygiene & Decoupled Cleanup (`FINAL-04`):** Removed unauthorized legacy mirror directories (`public/mirror/`, `public/optimized/mirror/`), standalone review HTML (`public/duyet.html`, `public/xem-hero/`), and the unapproved 4th leader portrait asset per `DEC-CMI-01`; `/about-us` renders strictly the 3 cleared leaders.

---

## 2. Architecture, Release-Gate & Security Hardening Summary (`FINAL-01`..`FINAL-10`)

1. **Isolated Sub-Build & Dual-Base Support:**
   - Root build (`npm run build`) executes `tsc -b` -> Public Vite client build -> Public Vite SSR build -> `scripts/prerender.mjs` -> `scripts/build-cms.mjs` (`CMS_BASE_PATH="${hostingBase}/admin-demo/"`, generating 60 static CMS routes, 4 localized shims, dual-base `404.html`, and removing `dist/.vite/` after caching the client manifest).
   - Verified both GitHub Pages (`/WebMinhDuc/`) and Workers (`WORKERS_CI=1`, `/`) profiles with `sourcemap: false` and minification enabled.
2. **Functional Integrity, Translation Isolation & Synthetic Disclosures (`FINAL-01`..`FINAL-07`):**
   - `FINAL-01`: Immutable `PublishedArticleSnapshot` ties `slug`, `coverAlt`, `sourceVersion`, `sourceContentHash`, and pre-approved/dynamic `approvedTranslations` to live `?demoPreview=1` previews. `syncApprovedTranslationOnSnapshot` and `syncBridgePublications` enforce strict source-version + content-hash binding so unpublished Draft B edits or translation approvals for Draft B never mutate Published Revision A's live translations (`STALE`/`DRAFT` never render publicly).
   - `FINAL-02`: Uniform PII masking, ID redaction, and free-text sanitization across all CRM records (including edited fixtures) in `cms-v5/src/data/demoAdapter.ts` and `src/cms-demo-bridge.ts`.
   - `FINAL-03`: Erasure tombstones (`erasedSubmissionIds`, `erasedReferenceCodes`), bridge scrubbing, active inbox/export exclusion, and 3+ duplicate hold consistency (erasing 1 of 3 retains `DUPLICATE_REVIEW` on the remaining 2).
   - `FINAL-05`: Monotonic `resetEpoch`/`stateRevision` OCC, cross-tab `storage` synchronization for state/auth/theme/reset nonces, corrupted-storage recovery, and single-slash mount-local open-redirect guards (`src/main.tsx` and `cms-v5/index.html`).
   - **Synthetic-Only & Browser-Local Disclosure:** CMS sidebar footer, Auth/MFA simulation, Security settings, and Audit Log alerts clearly disclose that all demo data, MFA checks, and append-only audit logs reside strictly in browser-local storage with zero backend server, zero real TOTP secret storage, and synthetic-only input requirements.
   - `FINAL-07`: Independent 6-sheet OOXML ZIP/CRC-32/XML validator (`cms-v5/tests/verify-xlsx-ooxml.mjs`) verifying Unicode fidelity, formula neutralization, and exclusion of erased/held rows.
3. **Workflow Privilege Separation, Exact-Head CI, SAST & Fail-Closed PO Approval (`FINAL-08`, `FINAL-09`):**
   - **Exact Dispatch Branch & Privilege Separation:** `.github/workflows/release-and-rollback.yml` runs on branch `release/cms-v5-1-official-prototype` (newer than legacy `main`) and segregates execution into two jobs: `verify-and-build` (read-only permissions `contents: read`, `issues: read`, `pull-requests: read`; no `github-pages` environment; no write tokens) and `deploy-live` (`pages: write`, `id-token: write`, `environment: github-pages`; zero checkout and zero build scripts).
   - **Structured Fail-Closed PO Approval (`scripts/security/verify-po-approval.mjs`):** Verifies `Kenbinhoainam` authorship, exact Issue/PR & comment/review association (`id`, `issue_url`/`pull_request_url`, `html_url`), strips fenced code blocks and blockquotes before parsing, enforces all 5 structured directives (`PO_DECISION: APPROVED`, `ACTION`, `TARGET: official-github-pages`, `SOURCE_SHA`, `ARTIFACT_SHA256`), rejects in-comment negation/revocation phrases, and scans subsequent comments on the same PR/Issue for PO revocation (`REVOKED`/`SUPERSEDED`/`DO NOT DEPLOY`).
   - **Exact-Head CI + SAST + Baseline Rollback Verification (`ci-preview-gate.yml`):** Checks out exact PR head SHA (not synthetic merge commit) for `pages-candidate-<sha>` artifact checksum parity, runs `sast-static-check.mjs` + GitHub **CodeQL** (`javascript-typescript` & `actions`) + `gitleaks` + `npm audit --omit=dev --audit-level=high` + `scan-artifact.mjs`, and tests `verify-rollback-baseline` against historical `prototype @ 994141da4d153c6a148e93dfde270c5578f7d39e`.

---

## 3. Verification Ledger

| Suite / Check | Result | Verified Scope |
|---|---|---|
| `npm --prefix cms-v5 run typecheck` | PASS | `0` TypeScript errors |
| `npm --prefix cms-v5 run test:data` | PASS (`33/33`) | `xlsxExport.test.ts` (3), `fixture.test.ts` (9), `editorialWorkflow.test.ts` (12), `demoAdapter.test.ts` (9, incl. Draft B vs Published Revision A translation isolation) |
| `npm run test:security` | PASS | `verify-po-approval.test.mjs`, `prepare-rollback-artifact.test.mjs`, `sast-static-check.mjs` (`226` code files + `5` workflows, `0` findings), `test:xlsx`, `scan:artifact` (`0` hits) |
| `sast-codeql` (`CI Preview Gate`) | PASS (CI) | CodeQL SAST across `javascript-typescript` & `actions` with SARIF evidence |
| `cms-demo-integration.mjs` (dual-base) | PASS | `PAGES_BASE (/WebMinhDuc/)` & `WORKERS_BASE (/)`: **276** layout cells (`138` × 2), **56** Axe WCAG 2A/2AA audits (`0` critical/serious), Draft B EN translation isolation, `DEMO-01..09`; 7 PNGs verified `EXIF = 0 / XMP = 0` |
| Root Public Contract & Regression Suites | PASS | `npm test`, `test:catalog`, `test:seo`, `test:hydration`, `test:sitemap`, `test:header`, `test:motion`, `test:hero`, `test:review`, `audit:i18n`, `admin-demo`, `admin-interaction`, `education-validation`, `consultation` |
| Governance Doc & Relay Checks | PASS | `check-docs.py` (`0` errors), `test_relay.py` (`14/14` OK) |

---

## 4. Direct Official Prototype Release Authorization, Verification & Rollback (`FINAL-09`, `FINAL-10`)

Before dispatching `.github/workflows/release-and-rollback.yml`:
1. **Repository Settings -> Pages -> Build and deployment -> Source:** Switch from `Deploy from a branch (prototype)` to **GitHub Actions** (`build_type: workflow`).
2. **Repository Settings -> Environments -> `github-pages` -> Deployment branches and tags:** Keep `Selected branches and tags` enabled (never disable protection globally) and add exact deployment branch rule `release/cms-v5-1-official-prototype` (preserving `prototype` and `gh-pages`).
3. **Structured PO Approval Comment on PR `#73` (`Kenbinhoainam`):** Post an un-fenced 5-line comment matching this template format (example shown inside code fence):

```text
PO_DECISION: APPROVED
ACTION: release
TARGET: official-github-pages
SOURCE_SHA: <40-char exact PR #73 head SHA>
ARTIFACT_SHA256: <64-char exact ubuntu-24.04 pages-dist.tar SHA-256>
```

4. **Manual Workflow Dispatch:** In GitHub Actions -> **Live Release & Rollback (Manual PO Approval Only)** -> **Run workflow**, select **Branch: `release/cms-v5-1-official-prototype`** *(NOT `main` and NOT `preview`)*, and supply `action: release`, `source_sha`, `expected_artifact_sha256`, `po_approval_url`, and `reason`.

### 4.1 Immediate Post-Release Verification Checklist
Immediately after `release-and-rollback.yml` finishes deploying to official GitHub Pages:
1. Verify `https://kenbinhoainam.github.io/WebMinhDuc/` (Public Home, 5 partner logos `Luxshare ICT` / `FOXCONN` / `SAMSUNG` / `JEILTECH VINA` / `TACU`, 3 cleared leaders on `/WebMinhDuc/about-us`, and 5 localized entry points).
2. Verify `https://kenbinhoainam.github.io/WebMinhDuc/admin-demo/` (`noindex, nofollow`, hard reload on `/admin-demo/dashboard`, `/admin-demo/leads`, `/admin-demo/articles/art-01`, `/admin-demo/system/states`).
3. Run live post-release smoke & E2E against the official GitHub Pages target:
   - `node cms-v5/tests/cms-demo-integration.mjs --url=https://kenbinhoainam.github.io/WebMinhDuc/`

### 4.2 Verified Rollback Procedure
`prototype @ 994141da4d153c6a148e93dfde270c5578f7d39e` contains a prebuilt `.pages-output.json` manifest (`553` files, `index.html` SHA-256 `595287a2a31d6f0c0b4cc1577eb3101481db0363b36f0a558e8aa264e9646415`). In `release-and-rollback.yml`, `action: rollback` uses `scripts/security/prepare-rollback-artifact.mjs` (`rollback-prebuilt-pages` mode) to package those exact `553` verified static files without attempting to rebuild historical source with newer scripts:
- **Standard GitHub Actions Rollback:** Post a 5-line `PO_DECISION: APPROVED` / `ACTION: rollback` / `TARGET: official-github-pages` / `SOURCE_SHA: 994141da4d153c6a148e93dfde270c5578f7d39e` / `ARTIFACT_SHA256: <verified rollback-baseline-dist.tar SHA-256>` comment on PR `#73`, then dispatch `.github/workflows/release-and-rollback.yml` from branch `release/cms-v5-1-official-prototype` with `action: rollback`.
- **Emergency Baseline Recovery:** Owner reverts Repository Settings -> Pages -> Source back to `Deploy from a branch` (`prototype:/`), preserving `994141da4d153c6a148e93dfde270c5578f7d39e`.

---

## 5. Companion Documents

- [export-and-privacy-report.md](export-and-privacy-report.md)
- [functional-audit-matrix.md](functional-audit-matrix.md)
- [customer-demo-guide.md](customer-demo-guide.md)
- Evidence screenshots (`EXIF = 0 / XMP = 0`): `evidence/cms-dashboard-{light,dark}.png`, `evidence/cms-leads-{light,dark}.png`, `evidence/cms-exports-{light,dark}.png`, `evidence/public-jobs-demo-preview.png`
