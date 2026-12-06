# Release Approval Packet — CMS V5.1 Official Prototype Fast Track

**Status:** `CMS_V5_1_OFFICIAL_PROTOTYPE_RELEASE_READY — DIRECT OFFICIAL GITHUB PAGES RELEASE (AWAITING PO AUTHORIZATION)`  
**Branch:** `release/cms-v5-1-official-prototype`  
**Target PR Base:** `preview @ 804807beab0a81b4ae521d5fdbc6fd31e5b580ec` *(Current Live `prototype`: `994141da4d153c6a148e93dfde270c5578f7d39e`)*  
**Official Prototype Delivery Target:** Direct Official GitHub Pages (`https://kenbinhoainam.github.io/WebMinhDuc/` & `/WebMinhDuc/admin-demo/`), keeping `Kenbinhoainam/WebMinhDuc` **PUBLIC** with bounded security hardening (no separate hosted Preview deployment or Cloudflare Preview URL required; visual review backed by local EXIF-free evidence PNGs under `docs/cms-demo/evidence/*.png`, Playwright E2E/Axe, and `ubuntu-24.04` CI verification)  
**Live Deployment:** **BLOCKED UNTIL EXPLICIT PO AUTHORIZATION & GITHUB PAGES ACTIONS MIGRATION**

---

## 1. Release Scope & Public Website Preservation

- **Clean CMS-Only Transplant:** Re-anchored `cms-v5/` (`AdminDemo`), `scripts/build-cms.mjs`, `scripts/prerender.mjs`, and opt-in `?demoPreview=1` bridge hooks cleanly onto `preview @ 804807beab0a81b4ae521d5fdbc6fd31e5b580ec` — preserving the live Public Website UI, layout, 5-locale catalog, and all 5 approved partner logos (`Luxshare ICT`, `FOXCONN`, `SAMSUNG`, `JEILTECH VINA`, `TACU`), with zero unapproved public redesign or experimental style variants.
- **Asset Hygiene & Decoupled Cleanup (`FINAL-04`):** Removed unauthorized legacy mirror directories (`public/mirror/`, `public/optimized/mirror/`), standalone review HTML (`public/duyet.html`, `public/xem-hero/`), and the unapproved 4th leader portrait asset per `DEC-CMI-01`; `/about-us` renders strictly the 3 cleared leaders.

---

## 2. Architecture & Security Hardening Summary (`FINAL-01`..`FINAL-08`)

1. **Isolated Sub-Build & Dual-Base Support:**
   - Root build (`npm run build`) executes `tsc -b` -> Public Vite client build -> Public Vite SSR build -> `scripts/prerender.mjs` -> `scripts/build-cms.mjs` (`CMS_BASE_PATH="${hostingBase}/admin-demo/"`, generating 60 static CMS routes, 4 localized shims, dual-base `404.html`, and removing `dist/.vite/` after caching the client manifest).
   - Verified both GitHub Pages (`/WebMinhDuc/`) and Workers (`WORKERS_CI=1`, `/`) profiles with `sourcemap: false` and minification enabled.
2. **Functional Integrity & Bounded Security (`FINAL-01`..`FINAL-07`):**
   - `FINAL-01`: Immutable `PublishedArticleSnapshot` ties `slug`, `coverAlt`, `sourceVersion`, and pre-approved/dynamic `approvedTranslations` to live `?demoPreview=1` previews; unpublished drafts and `STALE`/`DRAFT` translations never render publicly.
   - `FINAL-02`: Uniform PII masking, ID redaction, and free-text sanitization across all CRM records (including edited fixtures) in `cms-v5/src/data/demoAdapter.ts` and `src/cms-demo-bridge.ts`.
   - `FINAL-03`: Erasure tombstones (`erasedSubmissionIds`, `erasedReferenceCodes`), bridge scrubbing, active inbox/export exclusion, and 3+ duplicate hold consistency (erasing 1 of 3 retains `DUPLICATE_REVIEW` on the remaining 2).
   - `FINAL-05`: Monotonic `resetEpoch`/`stateRevision` OCC, cross-tab `storage` synchronization for state/auth/theme/reset nonces, corrupted-storage recovery, and single-slash open-redirect guards (`src/main.tsx`).
   - Media upload protection: Extension + MIME + 12-byte JPEG/PNG/WebP magic-byte verification, relative/blob URL allowlist, and zero `blob:` storage leakage.
   - `FINAL-07`: Independent 6-sheet OOXML ZIP/CRC-32/XML validator (`cms-v5/tests/verify-xlsx-ooxml.mjs`) verifying Unicode fidelity, formula neutralization, and exclusion of erased/held rows.
3. **Workflow & Release Gate Hardening (`FINAL-08`, `FINAL-09`):**
   - Pinned GitHub Actions in `.github/workflows/{ci-preview-gate,preview-deploy,release-and-rollback,governance-ci}.yml` to 40-char commit SHAs with least-privilege permissions (`permissions: {}` across `{ci-preview-gate,preview-deploy,release-and-rollback}.yml`; top-level `permissions: contents: read` in `governance-ci.yml`) and `env:` input indirection (eliminating shell injection vectors).
   - Added fail-closed PO approval verification (`scripts/security/verify-po-approval.mjs`) + unit tests (`tests/verify-po-approval.test.mjs`) requiring exact `Kenbinhoainam` approval on `Kenbinhoainam/WebMinhDuc` referencing exact `source_sha` and `expected_artifact_sha256`.

---

## 3. Local Verification Ledger

| Suite / Check | Result | Verified Scope |
|---|---|---|
| `npm --prefix cms-v5 run typecheck` | PASS | `0` TypeScript errors |
| `npm --prefix cms-v5 run test:data` | PASS (`33/33`) | `xlsxExport.test.ts` (3), `fixture.test.ts` (9), `editorialWorkflow.test.ts` (12), `demoAdapter.test.ts` (9) |
| `npm run test:xlsx` | PASS | Independent JS + Python stdlib `zipfile`/`ElementTree` 6-sheet OOXML validation |
| `node tests/verify-po-approval.test.mjs` | PASS | Input injection defenses + fail-closed `Kenbinhoainam/WebMinhDuc` PO approval checks |
| `cms-demo-integration.mjs` (dual-base + `--no-screenshots`) | PASS | `PAGES_BASE (/WebMinhDuc/)` & `WORKERS_BASE (/)`: **276** layout cells (`138` × 2), **56** Axe WCAG 2A/2AA audits (`0` critical/serious), deep-link reload, 404 SPA recovery, Public theme isolation, `DEMO-01..09`; 7 PNGs verified `EXIF = 0 / XMP = 0` |
| Artifact Security Scan (`scan:artifact`) | PASS (`0` hits) | Both Pages (`521` files / `390` text) and Workers (`521` files / `390` text) builds clean (`findings_count: 0`) |
| Root Public Contract & Regression Suites | PASS* | `npm test` (22 checks), `test:catalog`, `test:seo` (`240` pages + `/admin-demo/`), `test:review`, `test:hydration` (25 routes), `test:sitemap`, `test:header`, `test:motion`, `test:hero`, `admin-demo.mjs`, `admin-interaction.mjs`, `education-validation.mjs`, `consultation.mjs` (*`jobs-sprint1.mjs` targets `/tmp/` and is verified on Ubuntu `ubuntu-24.04` CI) |
| Governance Doc & Relay Checks | PASS | `check-docs.py` (`86` managed files, `0` errors), `test_relay.py` (`14/14` OK) |

---

## 4. Direct Official Prototype Release Authorization, Verification & Rollback (`FINAL-09`, `FINAL-10`)

Under the Direct Official Prototype Release Policy, approved prototype candidates deploy directly to official GitHub Pages without requiring a separate hosted Preview deployment or Cloudflare Preview URL. Before running `.github/workflows/release-and-rollback.yml`:
1. GitHub Repository Settings -> **Pages** -> **Build and deployment** -> **Source** must be switched by PO from `Deploy from a branch (prototype)` to **GitHub Actions** (`build_type: workflow`).
2. Authoritative remote commit SHA, `Governance CI` and `CI Preview Gate` pass links, local visual evidence (`docs/cms-demo/evidence/*.png`), and the authoritative `ubuntu-24.04` `pages-dist.tar` SHA-256 checksum are posted on Draft PR `#73`.
3. PO posts an explicit approval comment (`APPROVED`) on `Kenbinhoainam/WebMinhDuc` PR `#73` citing both exact `source_sha` and exact `expected_artifact_sha256`, then dispatches `release-and-rollback.yml` (`action: release`).

### 4.1 Immediate Post-Release Verification Checklist
Immediately after `release-and-rollback.yml` finishes publishing to official GitHub Pages:
1. Verify `https://kenbinhoainam.github.io/WebMinhDuc/` (Public Home, 5 partner logos `Luxshare ICT` / `FOXCONN` / `SAMSUNG` / `JEILTECH VINA` / `TACU`, 3 cleared leaders on `/WebMinhDuc/about-us`, and 5 localized entry points).
2. Verify `https://kenbinhoainam.github.io/WebMinhDuc/admin-demo/` (`noindex, nofollow`, hard reload on `/admin-demo/dashboard`, `/admin-demo/leads`, `/admin-demo/articles/art-01`, `/admin-demo/system/states`).
3. Run live post-release smoke & E2E against the official GitHub Pages target:
   - `node cms-v5/tests/cms-demo-integration.mjs --url=https://kenbinhoainam.github.io/WebMinhDuc/`

### 4.2 Rollback Runbook
If post-release smoke/QA detects any regression:
- **Standard GitHub Actions Rollback:** Dispatch `.github/workflows/release-and-rollback.yml` with `action: rollback`, prior verified `source_sha`, matching `expected_artifact_sha256`, and PO approval URL.
- **Emergency Baseline Recovery:** Revert GitHub Pages Source in Repository Settings back to untouched `prototype @ 994141da4d153c6a148e93dfde270c5578f7d39e` (or redeploy from clean Public anchor `preview @ 804807beab0a81b4ae521d5fdbc6fd31e5b580ec`).

---

## 5. Companion Documents

- [export-and-privacy-report.md](export-and-privacy-report.md)
- [functional-audit-matrix.md](functional-audit-matrix.md)
- [customer-demo-guide.md](customer-demo-guide.md)
- Evidence screenshots (`EXIF = 0 / XMP = 0`): `evidence/cms-dashboard-{light,dark}.png`, `evidence/cms-leads-{light,dark}.png`, `evidence/cms-exports-{light,dark}.png`, `evidence/public-jobs-demo-preview.png`
