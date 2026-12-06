# Export Sanitization, Security & Privacy Verification Report

**Branch:** `release/cms-v5-1-official-prototype`  
**Public Base Anchor:** `preview @ 804807beab0a81b4ae521d5fdbc6fd31e5b580ec`  
**Official Prototype Delivery Target:** Direct Official GitHub Pages (`https://kenbinhoainam.github.io/WebMinhDuc/` & `/WebMinhDuc/admin-demo/`), with root-mount (`/`) build parity verified locally  
**Deployment Scope:** Direct Official Public Synthetic Prototype (`noindex, nofollow`, client-only demonstration; zero real backend or customer PII; no separate hosted Preview deployment required)

---

## 1. Scoped CMS-Only Integration & Public Website Preservation

1. **Clean Public Baseline Alignment:**
   - The `release/cms-v5-1-official-prototype` branch forks directly from the verified Public Website baseline (`preview @ 804807beab0a81b4ae521d5fdbc6fd31e5b580ec`), transplanting CMS V5.1 (`cms-v5/`), dual-profile sub-build tooling (`scripts/build-cms.mjs`, `scripts/prerender.mjs`), and opt-in `?demoPreview=1` bridge hooks without altering the official Public UI theme or layout.
   - All 5 approved live Public partner logos (`Luxshare ICT`, `FOXCONN`, `SAMSUNG`, `JEILTECH VINA`, `TACU`) are preserved cleanly.
   - Public leadership cards on `/about-us` display strictly the 3 cleared leaders in `.about-leadership-grid` (`repeat(3,minmax(0,1fr))`), with unauthorized portrait assets removed.

2. **Third-Party Notices & Local Asset Hygiene (`EXIF = 0 / XMP = 0`):**
   - Documented open-source UI icon/primitive notices (`@untitledui/icons`, MIT primitives), pinned npm dependencies, and self-hosted `SIL OFL-1.1` font subsets in `cms-v5/LICENSES.md`.
   - `cms-v5/src/styles/fonts.css` loads `.woff2` font files locally (`../fonts/...`) with zero external font CDN network requests.
   - `cms-v5/public/media/` ships strictly audited brand/illustrative assets (`minh-duc-logo-lockup.webp`, `minh-duc-mark.png`, `admissions-seminar.webp`, `business-team.webp`, `flagship-atrium-960.webp`); zero unapproved photographs or PDF documents are shipped.
   - All 7 Playwright verification PNG screenshots under `docs/cms-demo/evidence/` were verified via PNG chunk inspection (`0` `eXIf`, `iTXt`, `tEXt`, `zTXt`, or `XMP` metadata chunks).

---

## 2. Artifact Hygiene & Legacy Asset Cleanup

1. **Removal of Unapproved Legacy / Debug Files:**
   - Removed unauthorized legacy mirror directories (`public/mirror/`, `public/optimized/mirror/`), standalone review HTML (`public/duyet.html`, `public/xem-hero/`), and unapproved portrait asset references from source, `src/media-manifest.json`, and SSR output.
   - `vite.config.ts` and `cms-v5/vite.config.ts` enforce production minification with explicit `sourcemap: false`.
   - `scripts/build-cms.mjs` writes Vite client manifest metadata to `node_modules/.cache/vite-client-manifest.json` and prunes `dist/.vite/` before packaging.

2. **Automated Build Artifact Scan (`scripts/security/scan-artifact.mjs`) & Static/CodeQL SAST:**
   - `scan-artifact.mjs` scans every file path and text asset in the compiled `dist/` directory against forbidden directories (`mirror/`, `xem-hero/`, `.vite/`, `src/`, `cms-v5/`), debug artifacts (`duyet.html`, `.env*`, `*.map`, `.ts`/`.tsx`/`.pdf`/`.doc*`/`.xls*`), source map directives, cloud drive links, and secret token patterns (`0` findings across both `/WebMinhDuc/` and `/` profiles).
   - `sast-static-check.mjs` inspects all source code under `src/`, `cms-v5/src/`, `scripts/security/` and all `.github/workflows/*.yml` for dangerous DOM/JS sinks, unpinned Actions, missing `persist-credentials: false`, shell interpolation of workflow inputs, and build/deploy privilege mixing (`0` findings).
   - `ci-preview-gate.yml` runs GitHub **CodeQL** SAST (`javascript-typescript` and `actions`) on every candidate and verifies `0` error-level SARIF findings.

---

## 3. Application Input, Storage, Snapshot & Export Security Controls

| Control | Implementation | Verification |
|---|---|---|
| Published Snapshot & Translation Source-Version Isolation (`FINAL-01`) | Immutable `PublishedArticleSnapshot` ties `slug`, `coverAlt`, `sourceVersion`, `sourceContentHash`, and `approvedTranslations` to each published revision; `syncApprovedTranslationOnSnapshot` and `syncBridgePublications` block unpublished Draft B edits or Draft B translation approvals from mutating Published Revision A on `?demoPreview=1`. | `editorialWorkflow.test.ts` + `demoAdapter.test.ts` + Playwright `DEMO-04` (`art-03` Draft B + Draft B EN approval isolation vs Published A EN + `zh` fallback). |
| Synthetic-Only Persistence & PII Redaction (`FINAL-02`) | `src/cms-demo-bridge.ts` and `cms-v5/src/data/demoAdapter.ts` apply uniform PII masking (`••• ••• XXX` phone, `x***@domain` email, ID redaction, free-text phone/email/URL stripping) across ALL records (including fixture edits) and store only FNV-1a fingerprints for F03 duplicate matching. UI explicitly discloses browser-local storage and simulated MFA/Audit behavior. | `demoAdapter.test.ts` + Playwright `DEMO-01` verify zero raw PII across `mdv.cms.demo.state.v1` and `mdv.demo.bridge.v1`. |
| Erasure Non-Resurrection & 3+ Duplicate Consistency (`FINAL-03`) | `eraseLead` records persistent `erasedSubmissionIds`/`erasedReferenceCodes` tombstones, scrubs `mdv.demo.bridge.v1`, excludes erased rows from active tables/exports, and keeps remaining `>=2` active siblings in `DUPLICATE_REVIEW` for groups of 3+ records until resolved. | `demoAdapter.test.ts` + Playwright `DEMO-02` (3 F03 submissions -> erase 1 -> 2 remain held -> no resurrection on reload -> resolved). |
| Media Asset URL & Upload Validation | `cmsAsset` restricts URLs strictly to relative `/media/...` and in-memory `blob:`; `FileUploadPanel` validates extension, MIME, size (`<=5 MB`), and **12-byte magic bytes** (JPEG/PNG/WebP), revoking `blob:` URLs cleanly without saving binaries to `localStorage`. | `demoAdapter.test.ts` + Playwright `DEMO-06` (spoofed SVG `.png` rejected; valid PNG renders `blob:` and leaves `0` `blob:` entries in storage). |
| Multi-Tab OCC & Safe Storage Reset (`FINAL-05`) | `store.tsx` enforces monotonic `resetEpoch`/`stateRevision` optimistic concurrency checks, listens for cross-tab `storage` mutations on CMS state, auth session, theme, and bridge reset nonces, and recovers cleanly from corrupted storage. | `demoAdapter.test.ts` + Playwright `DEMO-08` (2-tab reset synchronization & reload non-resurrection). |
| Single-Slash Open-Redirect Guard | `src/main.tsx` and `cms-v5/index.html` validate `mdv.public.spa_redirect` / `mdv.cms.spa_redirect` against single-slash mount-local paths, blocking protocol-relative `//`, `/\`, control chars, and off-base redirects. | Code inspection + `cms-demo-integration.mjs` 404 SPA recovery checks. |
| Independent 6-Sheet OOXML & Formula Safety (`FINAL-07`) | `xlsxExport.ts` neutralizes formula triggers (`=`, `+`, `-`, `@`, `\t`, `\r`, `\n`, leading whitespace) and generates dependency-free ZIP/OOXML with IEEE CRC-32; independently verified in Node & Python `zipfile`/`ElementTree` across 6 tabs, UTF-8/Vietnamese Unicode, and zero erased/held leakage. | `xlsxExport.test.ts` + `npm run test:xlsx` (`verify-xlsx-ooxml.mjs`) + Playwright `DEMO-07`. |
| Workflow Privilege Separation, Rollback & Hardened Approval Gate (`FINAL-08`..`FINAL-10`) | Workflows pin all Actions to 40-char commit SHAs, set `permissions: {}` at top level, separate unprivileged build (`verify-and-build`) from `github-pages` deployment (`deploy-live`), enforce structured 5-line `Kenbinhoainam/WebMinhDuc` PO approval with PR/comment association & revocation checks (`verify-po-approval.mjs`), verify prebuilt historical rollback (`prepare-rollback-artifact.mjs`), and pass CodeQL SAST, `npm audit`, and `gitleaks`. | `tests/verify-po-approval.test.mjs`, `tests/prepare-rollback-artifact.test.mjs`, `sast-static-check.mjs`, `sast-codeql`, `verify-rollback-baseline`, `npm audit`, `gitleaks`. |
