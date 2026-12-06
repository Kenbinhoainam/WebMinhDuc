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
   - All 7 Playwright verification PNG screenshots under `docs/cms-demo/evidence/` were verified via PNG chunk inspection (`IHDR` + `IDAT` + `IEND` only; `0` `eXIf`, `iTXt`, `tEXt`, `zTXt`, or `XMP` metadata chunks).

---

## 2. Artifact Hygiene & Legacy Asset Cleanup

1. **Removal of Unapproved Legacy / Debug Files:**
   - Removed unauthorized legacy mirror directories (`public/mirror/`, `public/optimized/mirror/`), standalone review HTML (`public/duyet.html`, `public/xem-hero/`), and unapproved portrait asset references from source, `src/media-manifest.json`, and SSR output.
   - `vite.config.ts` and `cms-v5/vite.config.ts` enforce production minification with explicit `sourcemap: false`.
   - `scripts/build-cms.mjs` writes Vite client manifest metadata to `node_modules/.cache/vite-client-manifest.json` and prunes `dist/.vite/` before packaging.

2. **Automated Build Artifact Scan (`scripts/security/scan-artifact.mjs`):**
   - Scans every file path and text asset in the compiled `dist/` directory against forbidden directories (`mirror/`, `xem-hero/`, `.vite/`, `src/`, `cms-v5/`), debug artifacts (`duyet.html`, `.env*`, `*.map`, `.ts`/`.tsx`/`.pdf`/`.doc*`/`.xls*`), source map directives, cloud drive links, and secret token patterns.
   - **Verified Result:** Both GitHub Pages (`/WebMinhDuc/`, `521` total files / `390` scanned text files) and Workers (`/` profile, `521` total files / `390` scanned text files) artifacts returned **`findings_count: 0` (`status: "PASS"`)**.

---

## 3. Application Input, Storage, Snapshot & Export Security Controls

| Control | Implementation | Verification |
|---|---|---|
| Published Snapshot & Translation Integrity (`FINAL-01`) | Immutable `PublishedArticleSnapshot` ties `slug`, `coverAlt`, `sourceVersion`, and `approvedTranslations` to each published release; unpublished draft edits or `STALE`/`DRAFT` translations never overwrite or render on `?demoPreview=1`. | `editorialWorkflow.test.ts` + `demoAdapter.test.ts` + Playwright `DEMO-04` (`art-03` draft isolation + EN approved vs `zh` fallback). |
| Synthetic-Only Persistence & PII Redaction (`FINAL-02`) | `src/cms-demo-bridge.ts` and `cms-v5/src/data/demoAdapter.ts` apply uniform PII masking (`••• ••• XXX` phone, `x***@domain` email, ID redaction, free-text phone/email/URL stripping) across ALL records (including fixture edits) and store only FNV-1a fingerprints for F03 duplicate matching. | `demoAdapter.test.ts` + Playwright `DEMO-01` verify zero raw PII across `mdv.cms.demo.state.v1` and `mdv.demo.bridge.v1`. |
| Erasure Non-Resurrection & 3+ Duplicate Consistency (`FINAL-03`) | `eraseLead` records persistent `erasedSubmissionIds`/`erasedReferenceCodes` tombstones, scrubs `mdv.demo.bridge.v1`, excludes erased rows from active tables/exports, and keeps remaining `>=2` active siblings in `DUPLICATE_REVIEW` for groups of 3+ records until resolved. | `demoAdapter.test.ts` + Playwright `DEMO-02` (3 F03 submissions -> erase 1 -> 2 remain held -> no resurrection on reload -> resolved). |
| Media Asset URL & Upload Validation | `cmsAsset` restricts URLs strictly to relative `/media/...` and in-memory `blob:`; `FileUploadPanel` validates extension, MIME, size (`<=5 MB`), and **12-byte magic bytes** (JPEG/PNG/WebP), revoking `blob:` URLs cleanly without saving binaries to `localStorage`. | `demoAdapter.test.ts` + Playwright `DEMO-06` (spoofed SVG `.png` rejected; valid PNG renders `blob:` and leaves `0` `blob:` entries in storage). |
| Multi-Tab OCC & Safe Storage Reset (`FINAL-05`) | `store.tsx` enforces monotonic `resetEpoch`/`stateRevision` optimistic concurrency checks, listens for cross-tab `storage` mutations on CMS state, auth session, theme, and bridge reset nonces, and recovers cleanly from corrupted storage. | `demoAdapter.test.ts` + Playwright `DEMO-08` (2-tab reset synchronization & reload non-resurrection). |
| Single-Slash Open-Redirect Guard | `src/main.tsx` validates `mdv.public.spa_redirect` against single-slash mount-local paths, blocking protocol-relative `//`, `/\`, control chars, and off-base redirects. | Code inspection + `cms-demo-integration.mjs` 404 SPA recovery checks. |
| Independent 6-Sheet OOXML & Formula Safety (`FINAL-07`) | `xlsxExport.ts` neutralizes formula triggers (`=`, `+`, `-`, `@`, `\t`, `\r`, `\n`, leading whitespace) and generates dependency-free ZIP/OOXML with IEEE CRC-32; independently verified in Node & Python `zipfile`/`ElementTree` across 6 tabs, UTF-8/Vietnamese Unicode, and zero erased/held leakage. | `xlsxExport.test.ts` + `npm run test:xlsx` (`verify-xlsx-ooxml.mjs`) + Playwright `DEMO-07`. |
| Workflow & Dependency Hardening | Workflows pin third-party GitHub Actions to 40-char commit SHAs, declare least-privilege permissions (`permissions: {}`), route `workflow_dispatch` inputs through `env:` variables (preventing shell injection), enforce fail-closed `Kenbinhoainam/WebMinhDuc` PO approval checks (`verify-po-approval.mjs`), and pass `npm audit --omit=dev --audit-level=high` (`0` vulnerabilities in root & `cms-v5`) and `gitleaks` (`0` leaks). | `tests/verify-po-approval.test.mjs`, `npm audit`, `gitleaks`. |
