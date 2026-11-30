# MinhDucWeb Task R2 (Issue #47) — Final Research Handoff (`R2-HANDOFF`)

- **Final Status:** **`R2_ASSET_RESEARCH_COMPLETE — READY_FOR_ART_DIRECTION`** *(with explicit `BLOCKED_PRIVACY` declared solely for raw private Drive URL/ID mapping export pending PO-approved private repository destination — zero blocker for Art Direction, W1–W5 engineering, or P0 Prototype media execution)*
- **Issue Reference:** `Refs #47` (`[Flagship Research] Corporate content, brand, photo & video evidence inventory`; cross-refs `#40`, `#43`, `#46`, `PR #30`, `PR #37`)
- **Date (UTC):** `2026-11-30`
- **Repository & Verified Base SHA:** `Kenbinhoainam/WebMinhDuc` · `main@0ae3b3e4c836ffdd06c7ccc87c2d450bcbd164ab` (Preview checked `HTTP/2 200` at `preview@24d8db82fb2331f7f1639c14121d9e4ce6246340`; PR #30 Group B read at `ae3cf8623f95d7240a08f4f984d2328968a4f939`)
- **Isolated Branch:** `docs/r2-media-audit-issue-47`
- **Multi-Agent Execution Runtime:** 5 specialized subagents dispatched in Antigravity Linux VM (`R2-A` Recursive Drive Inventory · `R2-B` Image Quality & Visual Analysis · `R2-C` Brand & Corporate Photography Curation · `R2-D` Responsive Crop, Optimization & CMS Architecture · `R2-E` Independent Asset Review & Rights Audit)
- **Scope Boundary Confirmed:** **100% READ-ONLY** on Google Drive, Google Sheets, and application source (`0` edits to `src/`, `public/`, `scripts/`, workflows; `0` binary image derivatives committed; `0` deployments triggered).

---

## 1. Executive Summary & Verified Coverage

Task R2 audited 100% of Minh Đức Vina's corporate media Drive hierarchy, all active/legacy repository assets, and the current prototype CMS Media Library to eliminate generic AI/stock feel and deliver an authentic Flagship visual blueprint.

| Dimension | Verified Result | Notes / Proof |
|---|---|---|
| **Google Drive Recursive Coverage** | **96 folders** (max depth 3), **1,010 unique files**, **162.47 GB** (`174,448,721,197 B`) | **53.1×** larger than top-level-only listing (`40` items / `19` files). **0** API errors, **0** inaccessible folders, **0** cycles, **0** shortcuts, **0** zero-byte files. |
| **Non-Restricted Corporate Media** | **966 files** (`162.42 GB`): **1** official logo (`MD-BRAND-0001`), **200** corporate photos (`MD-IMG-0001..0200`), **732** videos (`160.83 GB` incl. `1` standalone corporate intro video + `197` DJI `.LRF` proxies), **33** field audio clips (`279.73 MB`), **0** PDFs/Docs | 100% deduplicated against INDEX links (`Logo_Minh_Duc.jpg` at Depth 0; `MD-VID-CORP-0001` standalone outside). |
| **Restricted Personnel Subtree (`ảnh thẻ nhân viên`)** | **3 folders**, **44 files** (`46.76 MB`: `1` `MD-LEAD-0001` + `43` quarantined `MD-EMP-RES-*`) | **Physically nested at Depth 1 inside `Ảnh tập thể`.** Metadata counts ONLY; **0 files downloaded**, **0 employee PII/filenames leaked**. |
| **Image Technical & Visual Audit (`R2-B`)** | **201 / 201 (100%)** non-restricted corporate images downloaded to private scratch, strict-decoded (`0` corrupt), SHA-256 hashed, 64-bit dHash clustered (`72` clusters), and visually inspected across **17 contact sheets + 20 full previews** | Discovered **4× 200MP Samsung photos** (`199.76 MP`, DecompressionBomb pipeline hazard), **30/201 GPS EXIF** images (`0` among curated A/B), **3 exact SHA-256** duplicate pairs (`12.65 MB`), **107** burst near-duplicates (`808.77 MB`), and brand-safety hard rejects invisible from filenames. |
| **Flagship Curation (`R2-C`)** | **44 mapped slots** across **all 11 required page targets** (**13 P0** [12 Fast-Track Pack + `AB-06`], **26 P1**, **5 P2**), using **16 curated Drive assets** + verified repo video stills & honestly labeled conceptual AI backdrops | Purges **2 generic stock** `editorial/*` images, upgrades soft `576p` plant-obstructed hero poster, flawed wristwatch-checking `yearend-celebration`, casual phone-break `field-team`, dim village-hall `community-meeting`, clipped-sign `545 KB` `contact-team`, and unredacted standee-PII `recruitment-event`. |
| **Repo Bloat & Engineering Audit (`R2-D`)** | **266 files (`93.47 MiB`)** audited in `public/`; **162 removable files (`37.24 MiB`, `39.8%`)** identified (`143` HR2B mirror + `17` orphans incl. traffic-intersection `hero-poster.jpg` + `2` generic stock) | Identified `14` manifest dimension mismatches, `12` active images bypassing `media-manifest.json`, `4` LCP/eager-lazy defects (`CareersSections.tsx:243`, `JobsPages.tsx:381`, `PartnerLogo.tsx:17`, `EditorialPages.tsx:176`), CSS subpath URL hazards, and **12 Production CMS Media Library gaps**. |
| **Independent QA & Privacy Audit (`R2-E`)** | **Initial Verdict: `PASS_WITH_FIXES` (`7` findings `FIX-01..FIX-07`) → All `7/7` applied & re-verified → Final Verdict: `PASS`** | **`0 / 1,109`** Drive IDs leaked, **`0`** restricted filenames/subfolders leaked, **`0`** Drive/Sheets URLs, **`0`** secrets/VM paths, **`0`** unverified person attributions. |

---

## 2. P0 Fast-Track Priority Pack (Unblocks Hero, Home, About & Services Immediately)

Extended research (`R3` 535-video audit, Production corporate photoshoots, private-repo migration) **does NOT block** executing these verified **13 P0 slots** (12 Fast-Track Pack `P0-01`–`P0-12` + `AB-06`) once `PO-R2-04`/`PO-R2-05`/`PO-R2-12` writer receipt is issued:

| Slot ID | Route & Section | Primary Asset ID *(Fallback)* | Immediate Action | Rights / Pre-Export Gate |
|---|---|---|---|---|
| `P0-01` | `/` — Hero Video Poster (**LCP**) | **`MD-IMG-0023`** *(`MD-IMG-0170`)* | Replaces soft `576p` plant-obstructed `minhduc-poster-1s.webp`; emit `<link rel="preload" imagesrcset>` | `APPROVED_PROTOTYPE` · Trim right `11%` tree; strip EXIF |
| `P0-02` | `/` — Hero End-Screen Backdrop | **`REPO-AI-ATRIUM`** *(`#f2f7fc`)* | Keep PO v16 architectural backdrop; register in manifest + fix `/WebMinhDuc/` CSS subpath | `AI_CONCEPTUAL_LABELED` |
| `P0-03` | Global Header / Footer / End-Screen Logo | **`REPO-BRAND-LOGO-TRANS`** *(from `MD-BRAND-0001`)* | Keep pixel-extracted transparent emblem (zero halo per PO v16); upgrade to Vector SVG + `768w` 2× master | `APPROVED_PROTOTYPE` |
| `P0-04` | `/` — Home About Circle Portrait | **`MD-IMG-0035`** *(`MD-IMG-0056`)* | Replaces Luxshare-bokeh `recruitment-field.webp`; export `1:1` center square (`46% 52%`) | `APPROVED_PROTOTYPE` · Trim right `12%` gate bystander; confirm fascia phone (`PO-R2-05`) |
| `P0-05` & `AB-06` | `/` Card 1, `/services/labor-supply` Masthead & `/about-us` Team | **`MD-IMG-0040`** *(`REPO-VID-STILL-WORKERS-HALL`)* | Replaces casual phone-break `field-team.webp` (`MD-IMG-0051`); dual `wide` + `1:1` `<picture>` crop | `CONDITIONAL_CONSENT_REQUIRED` *(verify worker release for Production)* |
| `P0-06` | `/services` Masthead, `/` Card 2 & `/services/labor-leasing` | **`REPO-AI-CAMPUS`** *(`MD-IMG-0040`)* | Keep honestly labeled conceptual campus until client-cleared Factory Shoot (`PO-R2-11`) | `AI_CONCEPTUAL_LABELED` |
| `P0-07` | `/` Card 3 & `/services/recruitment` | **`REPO-VID-STILL-WORKING`** *(`REPO-VID-STILL-OFFICE-CLEANROOM`)* | **PURGES generic cafe stock `editorial/business-team.webp`**; interim until Office Shoot | `APPROVED_PROTOTYPE` · Trim top-left video logo (`L4 T6`) |
| `P0-08` | `/` Card 4, `/services/college-admissions` & `/education` | **`REPO-AI-LEARNING`** *(`MD-IMG-0120`)* | **PURGES generic mic stock `editorial/admissions-seminar.webp`**; bridge via R3 32-video extraction (`trường lào cai quảng ninh`) | `AI_CONCEPTUAL_LABELED` |
| `P0-09` | `/` Card 5 & `/services/hr-consulting` | **`REPO-VID-STILL-MEETING`** *(`REPO-VID-STILL-OFFICE-CLEANROOM`)* | Replaces duplicate Education render on Card 5 with real Minh Đức office team at workstations | `APPROVED_PROTOTYPE` · Trim top-left video logo (`L4 T6`) |
| `P0-10` | `/about-us` Photo Masthead & `#profile` (PO v24) | **`MD-IMG-0023`** *(`MD-IMG-0035`)* | Keep sharpest HQ burst master (`4.90`); refine `46% 34%` & fix `<=600px` `contain` letterbox | `APPROVED_PROTOTYPE` · Trim right `11%` tree |
| `P0-11` | `/about-us#activities` Card 1 & `#profile` scale | **`MD-IMG-0170`** *(`MD-IMG-0166`)* | Replaces mid-motion `yearend-celebration.webp` with 40MP poised all-company hero (`5.00`) | `APPROVED_PROTOTYPE` · Crop ceiling vents & bottom-left corner |
| `P0-12` | `/about-us#activities` Card 2, `/events` & `/careers` Mastheads | **`MD-IMG-0173`** *(`MD-IMG-0169`)* | Replaces unredacted PII `recruitment-event.webp` (`/events`) & weak `field-team.webp` (`/careers`) | `APPROVED_PROTOTYPE` · Crop ceiling vents & bottom-right bottle |

---

## 3. Complete Index of All 10 R2 Deliverables

All 10 deliverables live under `docs/research/issue-47/r2-media/` and are 100% sanitized for public GitHub:

| # | Deliverable | Primary Author | Key Contents |
|---:|---|---|---|
| 1 | [`ASSET-INVENTORY.md`](ASSET-INVENTORY.md) | `R2-A` | Complete 96-folder recursive Drive tree (`1,010` files, `162.47 GB`), top-level vs recursive delta (`53.1×`), Sprint 1 `v16-photo-audit.csv` reconciliation (`244/244`), format/size tables, DJI `.LRF` proxy audit, restricted subtree non-PII aggregates, and PO privacy escalation. |
| 2 | [`IMAGE-QUALITY-MATRIX.md`](IMAGE-QUALITY-MATRIX.md) | `R2-B` | Full 9-criterion technical & visual evaluation of all `201/201` non-restricted images, 12-category Phase 3 taxonomy (with 4 critical visual gaps flagged honestly), Tier `A`/`B`/`C`/`D`/`R` scoring, EXIF GPS (`30` files) and 200MP (`4` files) flags. |
| 3 | [`DUPLICATE-AND-CORRUPTED-REPORT.md`](DUPLICATE-AND-CORRUPTED-REPORT.md) | `R2-B` | Strict Pillow decode integrity (`201/201` OK, `0` corrupt), `3` exact SHA-256 image pairs (`12.65 MB`), `72` dHash visual clusters (`107` `D-Near-Duplicate` = `808.77 MB`), `MD-BRAND-0001` repo SHA-256 parity, plus R2-A video `(2)` duplicates (`4.27 GB`) & `189+8` DJI `.LRF` proxies (`~5.43 GB`). |
| 4 | [`IMAGE-SELECTION-MATRIX.md`](IMAGE-SELECTION-MATRIX.md) | `R2-C` | P0 Fast-Track Priority Pack (`12 + AB-06 = 13 P0`) + full 10-field selection matrix across all 11 required page targets (`44` slots total) + explicit disposition of unused Tier B assets. |
| 5 | [`PAGE-ASSET-MAPPING.md`](PAGE-ASSET-MAPPING.md) | `R2-C` | Route-by-route Before (`main@0ae3b3e`) vs. After mapping across all 11 page targets, complete 15-article News refresh, 100% disposition of all 25 current CMS images, and `162`-file (`37.24 MiB`) HR2B/orphan/stock deletion list. |
| 6 | [`VISUAL-MOODBOARD.md`](VISUAL-MOODBOARD.md) | `R2-C` | Brand Visual DNA, Anti-AI-Stock philosophy, 4-domain color/lighting harmonization rules, real-example Do's/Don'ts, and 4-brief Corporate Photoshoot + Task R3 535-video frame-extraction plan. |
| 7 | [`RESPONSIVE-CROP-PLAN.md`](RESPONSIVE-CROP-PLAN.md) | `R2-D` | 5-tier breakpoint system, pixel-exact pre-export trims/redactions/EXIF orientation bakes for all 16 curated Drive assets, 44/44 slot crop & focal-point table, `<picture>` art-direction rules, and 10-item CSS/HTML remediation checklist. |
| 8 | [`MEDIA-OPTIMIZATION-PLAN.md`](MEDIA-OPTIMIZATION-PLAN.md) | `R2-D` | Dual AVIF+WebP encoding pipeline, width ladders, `srcset`/`sizes`, 11-route LCP/preload matrix, 200MP DecompressionBomb & EXIF/GPS scrub pipeline, per-page KB budgets, plus **Phase 6 CMS Media Library Architecture** (Current Prototype vs. Proposed Production schema & rollout). |
| 9 | [`RIGHTS-AND-PRIVACY-AUDIT.md`](RIGHTS-AND-PRIVACY-AUDIT.md) | `R2-E` | Independent QA verification (`4` suites, `7/7` fixes applied & re-verified `PASS`), asset-by-asset rights/trademark/minor/PII clearance table, 2 CRITICAL governance escalations, and consolidated **Single PO Decision Batch (`PO-R2-01`..`PO-R2-12`)**. |
| 10 | [`R2-HANDOFF.md`](R2-HANDOFF.md) | Orchestrator | Executive summary, P0 fast-track pack, full deliverable index, blockers/escalations, cross-stream handoffs (`R3`, `R4`, `Art Direction`, `W1–W5 Engineering`, `PO`), and verification evidence. |

---

## 4. Blockers, Critical Escalations & Consolidated PO Decision Batch

### 4.1 Declared Blockers (Transparent — Do NOT Block Art Direction or P0 Prototype)
1. **`BLOCKED_PRIVACY` (Raw Private Drive Mapping Export):** `Kenbinhoainam/WebMinhDuc` is a **public** repository (`MDV2-GOV-01`). The private Asset ID ↔ Drive ID crosswalk (`drive_inventory_private.json`) and restricted personnel folder inventory (`44` files) cannot be committed here; awaiting PO-approved private repository destination (`PO-R2-03`).
2. **Production Leadership Gate (`BLOCKED_PRIVACY` on `MD-LEAD-0001` + Quality Blocker on 3 video crops):** `/about-us#leadership` cannot launch to Production without written consent & relocation for `MD-LEAD-0001` plus a 2-hour Unified Studio Portrait Shoot (`PO-R2-10`).
3. **Production Partner Logo & Worker Consent Gates:** Written trademark display clearance or plain-text fallback for the 5 partner marks (`PO-R2-08`) and Vietnam Decree 13/2023/ND-CP consent verification (`PO-R2-09`).

### 4.2 Critical Immediate Governance Escalations for PO / Drive Admin
- **`ESC-01` (`CRITICAL` — Drive Nesting Privacy Leak):** `ảnh thẻ nhân viên` (`44` personnel files) is nested at Depth 1 inside `Ảnh tập thể`, which carries inherited `anyoneWithLink: reader` sharing. **Action (`PO-R2-01`):** Move `ảnh thẻ nhân viên` outside `Ảnh tập thể` immediately and restrict permissions to HR/Admin only.
- **`ESC-02` (`CRITICAL` — Legacy Public Repo URL Exposure):** Pre-existing Sprint 1 files `docs/flagship/v16-photo-audit.csv` (`244` raw Drive URLs incl. `43` restricted personnel rows) and `docs/flagship/partner-assets.md:3` (raw Google Sheets URL) remain in public `main`. **Action (`PO-R2-02`):** Authorize a dedicated sanitization PR to migrate raw Sprint 1 rows to the private repo and replace public copies with redacted summaries.

### 4.3 Summary of Single PO Decision Batch (`PO-R2-01` .. `PO-R2-12`)
Full decision details and recommended defaults are tabulated in [`RIGHTS-AND-PRIVACY-AUDIT.md` §5](RIGHTS-AND-PRIVACY-AUDIT.md):
- **Immediate (`P0`):** `PO-R2-01` (Drive folder relocation), `PO-R2-02` (legacy `v16-photo-audit.csv` sanitization PR), `PO-R2-03` (private repo destination for raw inventory), `PO-R2-04` (approve Wave W1 purge of `37.24 MiB` HR2B/orphan/stock bloat), `PO-R2-05` (verify HQ branch fascia phone `039.234.xxxx` vs `081 8919666`), `PO-R2-12` (issue scoped writer receipt for Wave W1 Preview-First derivative generation).
- **Pre-Public Preview / Wave W2 (`P1`):** `PO-R2-06` (`MD-IMG-0120` mandatory `L 12%` crop), `PO-R2-07` (pre-export redactions on `0128`/`0158`/`0116`/`0003`/`0122`/`0056`).
- **Pre-Production Launch (`P1`/`P2`):** `PO-R2-08` (5 partner logo written clearances or text fallback), `PO-R2-09` (Decree 13/2023/ND-CP staff/worker media releases), `PO-R2-10` (Leadership `MD-LEAD-0001` written consent + Shoot 1), `PO-R2-11` (Shoots 2–4: Factory, Education, B2B Office/Partners + Task R3 video-still bridge).

---

## 5. Next Actions & Cross-Stream Handoff

| Next Owner | Immediate First Action | Inputs to Consume |
|---|---|---|
| **PO / Drive Admin** | Review & approve **`PO-R2-01`..`PO-R2-12`** (especially `PO-R2-01` Drive relocation & `PO-R2-12` W1 writer receipt). | `RIGHTS-AND-PRIVACY-AUDIT.md` §4–§5 |
| **Art Direction / UI Design** | Lock P0 Fast-Track visual layout (`P0-01`..`P0-12` + `AB-06`), harmonized color-grading presets, and uniform `3:2` card grids across `/about-us`, `/events`, `/careers`. | `IMAGE-SELECTION-MATRIX.md`, `PAGE-ASSET-MAPPING.md`, `VISUAL-MOODBOARD.md` |
| **Task R3 (Video & Motion)** | Audit the **535 non-LRF Drive videos (`155.4 GB`)** (filtering out `189` redundant DJI `.LRF` proxies & `4.27 GB` `(2)` Flycam duplicates); prioritize 4K/1080p frame extraction from **`trường lào cai quảng ninh` (32 videos)** for Education, **`Jeil Tech`/`Vân Trung`** for clean industrial exteriors, and check if a `1080p+` corporate intro master exists for `P0-01`. | `ASSET-INVENTORY.md` §5–§8, `DUPLICATE-AND-CORRUPTED-REPORT.md` §5, `VISUAL-MOODBOARD.md` §5.1 |
| **Task R4 (Content UX & CMS)** | Align 5-locale alt/caption translations for all 44 mapped slots and integrate the Production CMS Media Library schema (`ProductionMediaAsset`, rights/publication gates, cross-entity usage graph) into `#46` supplemental SDD. | `MEDIA-OPTIMIZATION-PLAN.md` Part B, `IMAGE-SELECTION-MATRIX.md` |
| **W1–W5 Engineering (Post Writer Receipt)** | (1) Delete `162` HR2B/orphan/stock files (`37.24 MiB`) + dead TS exports/manifest entries; (2) build pinned `sharp` AVIF+WebP pipeline with EXIF/GPS scrub & 200MP sequential pre-downscale; (3) apply 10 CSS/HTML crop & LCP fixes (`CareersSections`, `JobsPages`, `PartnerLogo`, `EditorialPages`, `prerender.mjs`, `masthead-photography.css`, `hero-media.css`) and publish to **Preview Website** per Preview-First policy. | `RESPONSIVE-CROP-PLAN.md`, `MEDIA-OPTIMIZATION-PLAN.md` Part A |

---

## 6. Verification Evidence Summary

- **Recursive Drive Inventory (`run_drive_inventory.py`):** Exit `0` · `96/96` folders traversed, `1,010` deduplicated files verified, `0` Drive mutations, `0` restricted downloads.
- **Image Quality & Integrity (`run_r2b_analysis.py`):** Exit `0` · `201/201` non-restricted images byte-verified & strict-decoded (`0` corrupt), `72/72` clusters visually inspected across `17` contact sheets + `20` full previews.
- **Independent QA & Privacy Audit (`run_r2e_audit.py`, post-fix re-run):** Exit `0` · `0/1,109` Drive IDs leaked, `0` restricted filenames/subfolders leaked, `0` raw Drive/Sheets URLs, `0` secrets/VM paths, `0` unknown Asset IDs, `44/44` slots reconciled, `0` changes to `src/`/`public/`/`scripts/`.
- **Application Build / Browser Tests:** `NOT_RUN` (authorized read-only research & documentation task — zero application source or deployment changes).
- **Preview Deployment:** `null` (not applicable for docs-only research PR; Preview-First deploy applies to Wave W1–W5 application implementation PRs).
