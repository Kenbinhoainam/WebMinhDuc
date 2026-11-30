# MinhDucWeb Task R2 (Issue #47) — Full Recursive Google Drive Asset Inventory

- **Audit Timestamp (UTC):** `2026-11-30T11:30:01Z`
- **Audit Mode:** Strictly READ-ONLY (`gdrive readonly ls` / `info` / `capabilities` / `permissions` / `count`). Zero Drive mutations; zero downloads from restricted personnel folder.
- **Privacy & Security Gate:** **PUBLIC-SAFE AGGREGATES ONLY.** Zero raw Google Drive URLs, zero Google Sheets URLs, zero Drive file/folder IDs, zero personal emails/phones/IDs, and zero restricted employee filenames or nested employee subfolder names appear in this document.
- **Private Mapping Status:** `BLOCKED_PRIVACY` for public repository. The private Asset ID ↔ Drive ID lookup table (`drive_inventory_private.json`) is stored exclusively in local private scratch storage for R2-B/R2-C internal verification and is never committed to GitHub.

## 1. Executive Summary & Deduplicated Grand Total

### Critical Structural Discovery (Zero Double-Counting)

Full recursive traversal revealed an important Drive hierarchy relationship across the targets listed in Issue #47 and `MDxEeF_Website` INDEX:

1. **Restricted Personnel Folder (`Ảnh nhân viên` / `ảnh thẻ nhân viên`) is physically nested at Depth 1 inside `Ảnh tập thể`.** Treating it as an independent target would double-count 3 folders and 44 files (46.76 MB).
2. **Official Logo (`MD-BRAND-0001`, `Logo_Minh_Duc.jpg`) resides directly at Depth 0 inside `Ảnh tập thể`.** It is counted once under Brand/Corporate Media (excluded from `MD-IMG-*` sequence).
3. **Branch Director Photo (`MD-LEAD-0001`) referenced in the INDEX resides physically inside the nested restricted folder (`ảnh thẻ nhân viên`).** It is counted once inside the 44-file restricted personnel subtree and flagged for mandatory privacy/consent sign-off before public web use.
4. **Corporate Intro Video (`MD-VID-CORP-0001`, `Giới thiệu doanh nghiệp Minh Đức Vina. 2026.mp4`, 21.39 MB) is the ONLY INDEX target stored outside `Ảnh tập thể`** (+1 standalone asset to the deduplicated total).

### Deduplicated Asset Accounting (All Targets Combined)

| Scope / Tier | Deterministic Asset ID Range | Folders | Files | Images | Videos | Audio / Other | Total Size | Public Web Audit Eligibility |
|---|---|---:|---:|---:|---:|---:|---:|---|
| **Corporate Brand Logo** (in `Ảnh tập thể` root) | `MD-BRAND-0001` | — | 1 | 1 | 0 | 0 | 0.05 MB | Eligible (Official Brand Asset) |
| **Corporate Images** (`Ảnh tập thể`, non-restricted) | `MD-IMG-0001` .. `MD-IMG-0200` | — | 200 | 200 | 0 | 0 | 1,350.69 MB (1.32 GB) | Eligible for R2-B/R2-C Visual & Hash Audit |
| **Corporate Videos** (`Ảnh tập thể`, non-restricted) | `MD-VID-0001` .. `MD-VID-0731` | — | 731 | 0 | 731* | 0 | 160.81 GB | Eligible (incl. 197 DJI `.LRF` proxies to filter) |
| **Corporate Audio Recordings** (`Ảnh tập thể`, non-restricted) | `MD-DOC-0001` .. `MD-DOC-0033` | — | 33 | 0 | 0 | 33 | 279.73 MB | Field Audio (`.wav`/`.m4a`; 0 PDF/Doc files) |
| **Standalone Corporate Intro Video** (outside `Ảnh tập thể`) | `MD-VID-CORP-0001` | — | 1 | 0 | 1 | 0 | 21.39 MB | Eligible (Hero/Corporate Intro Video) |
| **Subtotal — Non-Restricted Corporate Media** | `MD-BRAND` / `MD-IMG` / `MD-VID` / `MD-DOC` | **93** | **966** | **201** | **732** | **33** | **162.42 GB** (`174,399,687,007` B) | **In-Scope for R2-B / R2-C** |
| **Leadership Photo (INDEX row, inside restricted folder)** | `MD-LEAD-0001` | — | 1 | 1 | 0 | 0 | 1.44 MB | **GATED** — Inside restricted folder; consent required |
| **Restricted Personnel Files** (`ảnh thẻ nhân viên` subtree) | `MD-EMP-RES-0001` .. `MD-EMP-RES-0043` | **3** | **43** | **42** | **0** | **1** | **45.32 MB** | **QUARANTINED / NEVER DOWNLOAD** (`BLOCKED_PRIVACY`) |
| **Subtotal — Restricted Personnel Subtree** | `MD-LEAD-0001` + `MD-EMP-RES-*` | **3** | **44** | **43** | **0** | **1** | **46.76 MB** (`49,034,190` B) | **Metadata Counts Only** |
| **GRAND TOTAL (Deduplicated, All Targets)** | All assigned ranges | **96** | **1,010** | **244** | **732** | **34** | **162.47 GB** (`174,448,721,197` B) | **100% Traversed, 0 API Errors** |

> \*Of the 731 videos inside `Ảnh tập thể`, **529** are full `.MP4` recordings (155.20 GB), **197** are DJI `.LRF` low-resolution proxy videos (5.43 GB, reported by Google Drive as `video/mp4`), and **5** are `.MOV` QuickTime files (183.78 MB).

## 2. Completeness Proof: Top-Level vs. Full Recursive vs. Sprint 1 (`v16-photo-audit.csv`)

| Metric | Issue #47 Top-Level Note | Verified Top-Level (`Ảnh tập thể` Depth 0) | Full Recursive (`Ảnh tập thể` Depths 0–3) | Recursive Delta vs. Top-Level | Sprint 1 `v16-photo-audit.csv` |
|---|---:|---:|---:|---:|---:|
| Folders Visited (incl. Root) | 22 (root + 21 sub) | 22 (root + 21 sub) | **96** (root + 95 sub) | **+74 deeper subfolders** (depth up to 3) | 16 image-bearing folders |
| Total Files (`Ảnh tập thể`) | 19 direct files (40 items incl. 21 folders) | 19 direct files (40 direct children) | **1,009** files (+1 standalone = 1,010) | **+990 files (+5,210.5% / 53.1×)** | 244 data rows (245 CSV lines) |
| Images (All in Root, incl. Brand + Restricted) | 11 JPEGs | 11 JPEGs (10 corp + 1 logo) | **244** (201 non-restricted + 43 restricted) | **+233 images (22.2×)** | **244** (100% ID overlap with current images) |
| Videos (in Root) | 8 videos | 8 videos | **731** (+1 standalone = 732) | **+723 videos (91.4×)** | **0** (0% coverage) |
| Audio / Docs / Archives (in Root) | 0 | 0 | **34** (33 audio + 1 restricted `.rar`) | **+34 files** | **0** (0% coverage) |
| Total Volume (`Ảnh tập thể`) | Not measured | 639.28 MB | **162.447 GB** (174,426,288,008 B) | **+161.82 GB** | Images only (~1.39 GB) |

### Key Reconciliation Findings vs. Sprint 1 (`docs/flagship/v16-photo-audit.csv`)

- **Exact Image Parity (`244 / 244`):** Every single image currently present inside `Ảnh tập thể` (`201` non-restricted corporate images including `MD-BRAND-0001` + `43` images inside `ảnh thẻ nhân viên`) matches the `244` unique Drive file IDs recorded in `docs/flagship/v16-photo-audit.csv` (`0` new images added since v16, `0` v16 images deleted from Drive).
- **Sprint 1 Privacy Governance Gap Identified:** `docs/flagship/v16-photo-audit.csv` audited **43 images from the restricted `ảnh thẻ nhân viên` subtree** (classifying `5` as `select`, `27` as `editorial-only`, and `11` as `near-duplicate`) and exposed raw Drive URLs in-repo. For R2, those 43 images (+ 1 `.rar`) are strictly quarantined as restricted personnel assets; only the **201 non-restricted images** (`11 select`, `49 editorial-only`, `128 near-duplicate`, `13 reject` in v16) remain eligible for public web audit (plus explicit PO/consent review for `MD-LEAD-0001`).
- **Massive Unaudited Video & Audio Backlog:** `v16-photo-audit.csv` covered **0 of 732 videos (160.83 GB)** and **0 of 33 field audio files (279.73 MB)** — representing **99.1%** of Drive storage volume and **75.7%** of total file count.

## 3. Additional `MDxEeF_Website` INDEX Drive Links (Metadata & Membership Audit)

| Asset ID | INDEX Role | Filename (Public-Safe) | MIME Type | Size | Modified (UTC) | Inside `Ảnh tập thể`? | Downloadable? | Permissions API Status |
|---|---|---|---|---:|---|---|---|---|
| `MD-BRAND-0001` | Official Brand Logo | `Logo_Minh_Duc.jpg` | `image/jpeg` | 0.05 MB | `2026-11-04T09:58:33.029Z` | Yes — Depth 0 root | `True` | Readable (`anyoneWithLink`: `reader`, 3 entries) |
| `MD-VID-CORP-0001` | Corporate Intro Video | `Giới thiệu doanh nghiệp Minh Đức Vina. 2026.mp4` | `video/mp4` | 21.39 MB | `2026-11-10T08:59:11.898Z` | No — Standalone external file | `True` | Viewer-restricted (`403 insufficientFilePermissions`) |
| `MD-LEAD-0001` | Branch Director Photo | `[REDACTED_PERSON_FILENAME_PRIVACY]` | `image/png` | 1.44 MB | `2026-10-07T03:17:06.030Z` | Yes — Inside restricted `ảnh thẻ nhân viên` | `True` | Viewer-restricted (`403 insufficientFilePermissions`) |
| `MD-EMP-RES-0001..0043` (+ `MD-LEAD-0001`) | Restricted Personnel Folder (`Ảnh nhân viên`) | `[RESTRICTED: 44 files, 3 folders]` | Mixed (`image/png`, `image/jpeg`, `.rar`) | 46.76 MB | — | Yes — Depth 1 subfolder | `True` (NEVER download) | Viewer-restricted (`403 insufficientFilePermissions`) |

## 4. Format, MIME Type, Extension & Size Distribution

### 4.1 Non-Restricted Corporate Media (`Ảnh tập thể` Non-Restricted: 965 files + 1 Standalone Intro Video = 966 files)

| MIME Type | Extension(s) | File Count | % of Non-Restricted Files | Total Size | % of Total Bytes | Notes |
|---|---|---:|---:|---:|---:|---|
| `video/mp4` | `.mp4` | 530 | 54.9% | 155.22 GB (158,949.2 MB) | 95.57% | 529 in `Ảnh tập thể` + 1 standalone (`MD-VID-CORP-0001`) |
| `video/mp4` (DJI proxy) | `.lrf` | 197 | 20.4% | 5.43 GB (5,557.1 MB) | 3.34% | **189 paired** with sibling `.MP4` + **8 orphan** `.LRF` (low-res DJI previews) |
| `image/jpeg` | `.jpg` | 201 | 20.8% | 1.32 GB (1,350.7 MB) | 0.81% | 200 corporate photos (`MD-IMG-*`) + 1 official logo (`MD-BRAND-0001`) |
| `audio/wav` | `.wav` | 24 | 2.5% | 275.93 MB | 0.17% | Uncompressed field audio (`lào cai 2`: 18, `file tỉn Lào Cai`: 6) |
| `audio/x-m4a` | `.m4a` | 9 | 0.9% | 3.80 MB | 0.00% | Voice recordings (`Dữ liệu cuối năm 2026/30.40- 1.5/Nghi âm 30.4`: 9) |
| `video/quicktime` | `.mov` | 5 | 0.5% | 183.78 MB | 0.11% | iPhone/QuickTime clips |
| **Total (Non-Restricted)** | All 6 extensions | **966** | **100.0%** | **162.42 GB (166,320.5 MB)** | **100.00%** | **0 PNGs, 0 WebP, 0 PDFs/Docs outside restricted folder** |

### 4.2 File Size Bucket Distribution (Non-Restricted Corporate Media, 966 files)

| Size Bucket | File Count | Share |
|---|---:|---:|
| 0 bytes (Empty / Corrupt) | 0 | 0.0% |
| < 100 KB | 2 | 0.2% |
| 100 KB – 1 MB | 20 | 2.1% |
| 1 MB – 5 MB | 134 | 13.9% |
| 5 MB – 20 MB | 200 | 20.7% |
| 20 MB – 100 MB | 284 | 29.4% |
| ≥ 100 MB (Large Raw Video) | 326 | 33.7% |

## 5. Complete Recursive Folder Hierarchy & Per-Folder Counts (`Ảnh tập thể`)

Total folders verified: **96** (1 root + 95 subfolders, max depth = 3). Of the **93 non-restricted folders**, **38** contain files recursively and **55** are empty (`0` recursive files). The **3 restricted personnel folders** are collapsed into a single quarantined aggregate row below (`BLOCKED_PRIVACY`).

| Depth | Folder Path | Direct Subfolders | Recursive Subfolders | Direct Files | Rec. Images | Rec. Videos | Rec. Audio/Other | Rec. Total Files | Recursive Size | Status |
|---:|---|---:|---:|---:|---:|---:|---:|---:|---:|---|
| 0 | `Ảnh tập thể` | 21 | 95 | 19 | 244 | 731 | 34 | **1009** | 162.45 GB (166,345.9 MB) | `ACTIVE` |
| 1 | ↳ `Ảnh tập thể/30/4` | 0 | 0 | 32 | 32 | 0 | 0 | **32** | 87.31 MB | `ACTIVE` |
| 1 | ↳ `Ảnh tập thể/Dữ Liệu 1.2026` | 4 | 4 | 0 | 0 | 7 | 0 | **7** | 4.46 GB (4,564.8 MB) | `ACTIVE` |
| 2 | ↳ ↳ `Ảnh tập thể/Dữ Liệu 1.2026/14.1` | 0 | 0 | 0 | 0 | 0 | 0 | **0** | 0.00 MB | `EMPTY_FOLDER` |
| 2 | ↳ ↳ `Ảnh tập thể/Dữ Liệu 1.2026/15.1` | 0 | 0 | 0 | 0 | 0 | 0 | **0** | 0.00 MB | `EMPTY_FOLDER` |
| 2 | ↳ ↳ `Ảnh tập thể/Dữ Liệu 1.2026/5.1.2026` | 0 | 0 | 0 | 0 | 0 | 0 | **0** | 0.00 MB | `EMPTY_FOLDER` |
| 2 | ↳ ↳ `Ảnh tập thể/Dữ Liệu 1.2026/6.1.2026` | 0 | 0 | 7 | 0 | 7 | 0 | **7** | 4.46 GB (4,564.8 MB) | `ACTIVE` |
| 1 | ↳ `Ảnh tập thể/Dữ liệu 10.2026` | 7 | 7 | 0 | 6 | 18 | 0 | **24** | 5.27 GB (5,399.3 MB) | `ACTIVE` |
| 2 | ↳ ↳ `Ảnh tập thể/Dữ liệu 10.2026/12.10 tacu` | 0 | 0 | 0 | 0 | 0 | 0 | **0** | 0.00 MB | `EMPTY_FOLDER` |
| 2 | ↳ ↳ `Ảnh tập thể/Dữ liệu 10.2026/20.10 Minh Đức` | 0 | 0 | 0 | 0 | 0 | 0 | **0** | 0.00 MB | `EMPTY_FOLDER` |
| 2 | ↳ ↳ `Ảnh tập thể/Dữ liệu 10.2026/Hài 17.10` | 0 | 0 | 11 | 6 | 5 | 0 | **11** | 1.34 GB (1,370.5 MB) | `ACTIVE` |
| 2 | ↳ ↳ `Ảnh tập thể/Dữ liệu 10.2026/Jeil 26.10` | 0 | 0 | 0 | 0 | 0 | 0 | **0** | 0.00 MB | `EMPTY_FOLDER` |
| 2 | ↳ ↳ `Ảnh tập thể/Dữ liệu 10.2026/Jeil 27.10` | 0 | 0 | 13 | 0 | 13 | 0 | **13** | 3.93 GB (4,028.8 MB) | `ACTIVE` |
| 2 | ↳ ↳ `Ảnh tập thể/Dữ liệu 10.2026/Jing Bang 16.10` | 0 | 0 | 0 | 0 | 0 | 0 | **0** | 0.00 MB | `EMPTY_FOLDER` |
| 2 | ↳ ↳ `Ảnh tập thể/Dữ liệu 10.2026/mai trả lương` | 0 | 0 | 0 | 0 | 0 | 0 | **0** | 0.00 MB | `EMPTY_FOLDER` |
| 1 | ↳ `Ảnh tập thể/Dữ liệu 4.11 Jeil Tech` | 2 | 2 | 0 | 3 | 247 | 0 | **250** | 10.70 GB (10,960.6 MB) | `ACTIVE` |
| 2 | ↳ ↳ `Ảnh tập thể/Dữ liệu 4.11 Jeil Tech/Máy 1` | 0 | 0 | 116 | 0 | 116 | 0 | **116** | 5.47 GB (5,601.7 MB) | `ACTIVE` |
| 2 | ↳ ↳ `Ảnh tập thể/Dữ liệu 4.11 Jeil Tech/Máy 2` | 0 | 0 | 134 | 3 | 131 | 0 | **134** | 5.23 GB (5,358.8 MB) | `ACTIVE` |
| 1 | ↳ `Ảnh tập thể/Dữ liệu 7.2026` | 9 | 10 | 0 | 15 | 89 | 0 | **104** | 24.17 GB (24,748.1 MB) | `ACTIVE` |
| 2 | ↳ ↳ `Ảnh tập thể/Dữ liệu 7.2026/CCN 17.7` | 0 | 0 | 10 | 0 | 10 | 0 | **10** | 6.97 GB (7,134.8 MB) | `ACTIVE` |
| 2 | ↳ ↳ `Ảnh tập thể/Dữ liệu 7.2026/CCN 30.7` | 0 | 0 | 32 | 2 | 30 | 0 | **32** | 6.01 GB (6,159.1 MB) | `ACTIVE` |
| 2 | ↳ ↳ `Ảnh tập thể/Dữ liệu 7.2026/CNN 4.7` | 1 | 1 | 0 | 0 | 0 | 0 | **0** | 0.00 MB | `EMPTY_FOLDER` |
| 3 | ↳ ↳ ↳ `Ảnh tập thể/Dữ liệu 7.2026/CNN 4.7/YADEA 4.7` | 0 | 0 | 0 | 0 | 0 | 0 | **0** | 0.00 MB | `EMPTY_FOLDER` |
| 2 | ↳ ↳ `Ảnh tập thể/Dữ liệu 7.2026/CTY 18.7` | 0 | 0 | 8 | 0 | 8 | 0 | **8** | 3.11 GB (3,189.5 MB) | `ACTIVE` |
| 2 | ↳ ↳ `Ảnh tập thể/Dữ liệu 7.2026/diện yadea` | 0 | 0 | 2 | 0 | 2 | 0 | **2** | 752.01 MB | `ACTIVE` |
| 2 | ↳ ↳ `Ảnh tập thể/Dữ liệu 7.2026/luxshare 6.7` | 0 | 0 | 37 | 13 | 24 | 0 | **37** | 5.37 GB (5,500.0 MB) | `ACTIVE` |
| 2 | ↳ ↳ `Ảnh tập thể/Dữ liệu 7.2026/mai b phát thưởng` | 0 | 0 | 0 | 0 | 0 | 0 | **0** | 0.00 MB | `EMPTY_FOLDER` |
| 2 | ↳ ↳ `Ảnh tập thể/Dữ liệu 7.2026/VÂN TRUNG 14.7` | 0 | 0 | 0 | 0 | 0 | 0 | **0** | 0.00 MB | `EMPTY_FOLDER` |
| 2 | ↳ ↳ `Ảnh tập thể/Dữ liệu 7.2026/Vân Trung 21.7` | 0 | 0 | 15 | 0 | 15 | 0 | **15** | 1.97 GB (2,012.7 MB) | `ACTIVE` |
| 1 | ↳ `Ảnh tập thể/Dữ liệu 8.2026` | 12 | 12 | 0 | 0 | 0 | 0 | **0** | 0.00 MB | `EMPTY_FOLDER` |
| 2 | ↳ ↳ `Ảnh tập thể/Dữ liệu 8.2026/CCN 14.8` | 0 | 0 | 0 | 0 | 0 | 0 | **0** | 0.00 MB | `EMPTY_FOLDER` |
| 2 | ↳ ↳ `Ảnh tập thể/Dữ liệu 8.2026/Diện 4.8` | 0 | 0 | 0 | 0 | 0 | 0 | **0** | 0.00 MB | `EMPTY_FOLDER` |
| 2 | ↳ ↳ `Ảnh tập thể/Dữ liệu 8.2026/Diện giang 19.8` | 0 | 0 | 0 | 0 | 0 | 0 | **0** | 0.00 MB | `EMPTY_FOLDER` |
| 2 | ↳ ↳ `Ảnh tập thể/Dữ liệu 8.2026/Jeil 14.8` | 0 | 0 | 0 | 0 | 0 | 0 | **0** | 0.00 MB | `EMPTY_FOLDER` |
| 2 | ↳ ↳ `Ảnh tập thể/Dữ liệu 8.2026/Jeil 17.8` | 0 | 0 | 0 | 0 | 0 | 0 | **0** | 0.00 MB | `EMPTY_FOLDER` |
| 2 | ↳ ↳ `Ảnh tập thể/Dữ liệu 8.2026/Jeil Tech` | 0 | 0 | 0 | 0 | 0 | 0 | **0** | 0.00 MB | `EMPTY_FOLDER` |
| 2 | ↳ ↳ `Ảnh tập thể/Dữ liệu 8.2026/Nguyên 12.8` | 0 | 0 | 0 | 0 | 0 | 0 | **0** | 0.00 MB | `EMPTY_FOLDER` |
| 2 | ↳ ↳ `Ảnh tập thể/Dữ liệu 8.2026/Pkd1 11.8` | 0 | 0 | 0 | 0 | 0 | 0 | **0** | 0.00 MB | `EMPTY_FOLDER` |
| 2 | ↳ ↳ `Ảnh tập thể/Dữ liệu 8.2026/Tổng hợp phát lương` | 0 | 0 | 0 | 0 | 0 | 0 | **0** | 0.00 MB | `EMPTY_FOLDER` |
| 2 | ↳ ↳ `Ảnh tập thể/Dữ liệu 8.2026/Vân Trung 10.8` | 0 | 0 | 0 | 0 | 0 | 0 | **0** | 0.00 MB | `EMPTY_FOLDER` |
| 2 | ↳ ↳ `Ảnh tập thể/Dữ liệu 8.2026/vũ hào 5.8` | 0 | 0 | 0 | 0 | 0 | 0 | **0** | 0.00 MB | `EMPTY_FOLDER` |
| 2 | ↳ ↳ `Ảnh tập thể/Dữ liệu 8.2026/vũ hào 6.8` | 0 | 0 | 0 | 0 | 0 | 0 | **0** | 0.00 MB | `EMPTY_FOLDER` |
| 1 | ↳ `Ảnh tập thể/Dữ liệu 9.2026` | 11 | 19 | 0 | 30 | 5 | 0 | **35** | 3.96 GB (4,059.6 MB) | `ACTIVE` |
| 2 | ↳ ↳ `Ảnh tập thể/Dữ liệu 9.2026/CCN 16.9` | 0 | 0 | 0 | 0 | 0 | 0 | **0** | 0.00 MB | `EMPTY_FOLDER` |
| 2 | ↳ ↳ `Ảnh tập thể/Dữ liệu 9.2026/CCN 9.9` | 0 | 0 | 0 | 0 | 0 | 0 | **0** | 0.00 MB | `EMPTY_FOLDER` |
| 2 | ↳ ↳ `Ảnh tập thể/Dữ liệu 9.2026/Nguyên ăn xin. 25.9` | 0 | 0 | 0 | 0 | 0 | 0 | **0** | 0.00 MB | `EMPTY_FOLDER` |
| 2 | ↳ ↳ `Ảnh tập thể/Dữ liệu 9.2026/Nhận thưởng 2.9 LD` | 0 | 0 | 0 | 0 | 0 | 0 | **0** | 0.00 MB | `EMPTY_FOLDER` |
| 2 | ↳ ↳ `Ảnh tập thể/Dữ liệu 9.2026/nhận thưởng md 5.9` | 0 | 0 | 31 | 30 | 1 | 0 | **31** | 225.03 MB | `ACTIVE` |
| 2 | ↳ ↳ `Ảnh tập thể/Dữ liệu 9.2026/Thơm 21.9` | 0 | 0 | 0 | 0 | 0 | 0 | **0** | 0.00 MB | `EMPTY_FOLDER` |
| 2 | ↳ ↳ `Ảnh tập thể/Dữ liệu 9.2026/Tiểu phẩm 7.10` | 0 | 0 | 4 | 0 | 4 | 0 | **4** | 3.74 GB (3,834.6 MB) | `ACTIVE` |
| 2 | ↳ ↳ `Ảnh tập thể/Dữ liệu 9.2026/TRUNG THU 2026 CÁC NHÀ MÁY` | 8 | 8 | 0 | 0 | 0 | 0 | **0** | 0.00 MB | `EMPTY_FOLDER` |
| 3 | ↳ ↳ ↳ `Ảnh tập thể/Dữ liệu 9.2026/TRUNG THU 2026 CÁC NHÀ MÁY/TRUNG THU EXWIN` | 0 | 0 | 0 | 0 | 0 | 0 | **0** | 0.00 MB | `EMPTY_FOLDER` |
| 3 | ↳ ↳ ↳ `Ảnh tập thể/Dữ liệu 9.2026/TRUNG THU 2026 CÁC NHÀ MÁY/TRUNG THU JEIL TECH` | 0 | 0 | 0 | 0 | 0 | 0 | **0** | 0.00 MB | `EMPTY_FOLDER` |
| 3 | ↳ ↳ ↳ `Ảnh tập thể/Dữ liệu 9.2026/TRUNG THU 2026 CÁC NHÀ MÁY/TRUNG THU MAGTRON` | 0 | 0 | 0 | 0 | 0 | 0 | **0** | 0.00 MB | `EMPTY_FOLDER` |
| 3 | ↳ ↳ ↳ `Ảnh tập thể/Dữ liệu 9.2026/TRUNG THU 2026 CÁC NHÀ MÁY/TRUNG THU MINH ĐỨC` | 0 | 0 | 0 | 0 | 0 | 0 | **0** | 0.00 MB | `EMPTY_FOLDER` |
| 3 | ↳ ↳ ↳ `Ảnh tập thể/Dữ liệu 9.2026/TRUNG THU 2026 CÁC NHÀ MÁY/Trung thu Minh Đức 16.9` | 0 | 0 | 0 | 0 | 0 | 0 | **0** | 0.00 MB | `EMPTY_FOLDER` |
| 3 | ↳ ↳ ↳ `Ảnh tập thể/Dữ liệu 9.2026/TRUNG THU 2026 CÁC NHÀ MÁY/TRUNG THU PMH` | 0 | 0 | 0 | 0 | 0 | 0 | **0** | 0.00 MB | `EMPTY_FOLDER` |
| 3 | ↳ ↳ ↳ `Ảnh tập thể/Dữ liệu 9.2026/TRUNG THU 2026 CÁC NHÀ MÁY/TRUNG THU TACU` | 0 | 0 | 0 | 0 | 0 | 0 | **0** | 0.00 MB | `EMPTY_FOLDER` |
| 3 | ↳ ↳ ↳ `Ảnh tập thể/Dữ liệu 9.2026/TRUNG THU 2026 CÁC NHÀ MÁY/TRUNG THU VŨ HÀO` | 0 | 0 | 0 | 0 | 0 | 0 | **0** | 0.00 MB | `EMPTY_FOLDER` |
| 2 | ↳ ↳ `Ảnh tập thể/Dữ liệu 9.2026/Utech 7.9` | 0 | 0 | 0 | 0 | 0 | 0 | **0** | 0.00 MB | `EMPTY_FOLDER` |
| 2 | ↳ ↳ `Ảnh tập thể/Dữ liệu 9.2026/Vân trung 14.9` | 0 | 0 | 0 | 0 | 0 | 0 | **0** | 0.00 MB | `EMPTY_FOLDER` |
| 2 | ↳ ↳ `Ảnh tập thể/Dữ liệu 9.2026/Vân trung 7.9` | 0 | 0 | 0 | 0 | 0 | 0 | **0** | 0.00 MB | `EMPTY_FOLDER` |
| 1 | ↳ `Ảnh tập thể/Dữ liệu cuối năm 2026` | 10 | 13 | 5 | 0 | 21 | 9 | **30** | 12.50 GB (12,802.8 MB) | `ACTIVE` |
| 2 | ↳ ↳ `Ảnh tập thể/Dữ liệu cuối năm 2026/30.40- 1.5` | 2 | 2 | 0 | 0 | 0 | 9 | **9** | 3.80 MB | `ACTIVE` |
| 3 | ↳ ↳ ↳ `Ảnh tập thể/Dữ liệu cuối năm 2026/30.40- 1.5/30.4 Vôi` | 0 | 0 | 0 | 0 | 0 | 0 | **0** | 0.00 MB | `EMPTY_FOLDER` |
| 3 | ↳ ↳ ↳ `Ảnh tập thể/Dữ liệu cuối năm 2026/30.40- 1.5/Nghi âm 30.4` | 0 | 0 | 9 | 0 | 0 | 9 | **9** | 3.80 MB | `ACTIVE` |
| 2 | ↳ ↳ `Ảnh tập thể/Dữ liệu cuối năm 2026/5.5.2026` | 0 | 0 | 6 | 0 | 6 | 0 | **6** | 1.48 GB (1,511.2 MB) | `ACTIVE` |
| 2 | ↳ ↳ `Ảnh tập thể/Dữ liệu cuối năm 2026/CÔ TÔ` | 0 | 0 | 0 | 0 | 0 | 0 | **0** | 0.00 MB | `EMPTY_FOLDER` |
| 2 | ↳ ↳ `Ảnh tập thể/Dữ liệu cuối năm 2026/Cô tô 17.4.2026 Tài` | 0 | 0 | 0 | 0 | 0 | 0 | **0** | 0.00 MB | `EMPTY_FOLDER` |
| 2 | ↳ ↳ `Ảnh tập thể/Dữ liệu cuối năm 2026/Flycam CÔ TÔ` | 0 | 0 | 10 | 0 | 10 | 0 | **10** | 8.54 GB (8,746.5 MB) | `ACTIVE` |
| 2 | ↳ ↳ `Ảnh tập thể/Dữ liệu cuối năm 2026/PMH Thưởng 4.4.2026` | 0 | 0 | 0 | 0 | 0 | 0 | **0** | 0.00 MB | `EMPTY_FOLDER` |
| 2 | ↳ ↳ `Ảnh tập thể/Dữ liệu cuối năm 2026/Sinh Hoạt tập thể` | 1 | 1 | 0 | 0 | 0 | 0 | **0** | 0.00 MB | `EMPTY_FOLDER` |
| 3 | ↳ ↳ ↳ `Ảnh tập thể/Dữ liệu cuối năm 2026/Sinh Hoạt tập thể/sinh nhật quý 1` | 0 | 0 | 0 | 0 | 0 | 0 | **0** | 0.00 MB | `EMPTY_FOLDER` |
| 2 | ↳ ↳ `Ảnh tập thể/Dữ liệu cuối năm 2026/SINH NHẬT QUÝ 2.2026` | 0 | 0 | 0 | 0 | 0 | 0 | **0** | 0.00 MB | `EMPTY_FOLDER` |
| 2 | ↳ ↳ `Ảnh tập thể/Dữ liệu cuối năm 2026/Sinh nhật quý 3.2026` | 0 | 0 | 0 | 0 | 0 | 0 | **0** | 0.00 MB | `EMPTY_FOLDER` |
| 2 | ↳ ↳ `Ảnh tập thể/Dữ liệu cuối năm 2026/YADEA 27.4` | 0 | 0 | 0 | 0 | 0 | 0 | **0** | 0.00 MB | `EMPTY_FOLDER` |
| 1 | ↳ `Ảnh tập thể/file tỉn Lào Cai` | 0 | 0 | 6 | 0 | 0 | 6 | **6** | 4.73 MB | `ACTIVE` |
| 1 | ↳ `Ảnh tập thể/FILE ĐI TT LÀO CAI` | 0 | 0 | 117 | 19 | 98 | 0 | **117** | 39.58 GB (40,534.1 MB) | `ACTIVE` |
| 1 | ↳ `Ảnh tập thể/lào cai 2` | 0 | 0 | 55 | 0 | 37 | 18 | **55** | 18.41 GB (18,849.6 MB) | `ACTIVE` |
| 1 | ↳ `Ảnh tập thể/PHÁT QUÀ TẾT CÁC CÔNG TY` | 5 | 5 | 0 | 3 | 5 | 0 | **8** | 3.01 GB (3,081.1 MB) | `ACTIVE` |
| 2 | ↳ ↳ `Ảnh tập thể/PHÁT QUÀ TẾT CÁC CÔNG TY/Quà tết Cube` | 0 | 0 | 0 | 0 | 0 | 0 | **0** | 0.00 MB | `EMPTY_FOLDER` |
| 2 | ↳ ↳ `Ảnh tập thể/PHÁT QUÀ TẾT CÁC CÔNG TY/Quà tết kyo` | 0 | 0 | 0 | 0 | 0 | 0 | **0** | 0.00 MB | `EMPTY_FOLDER` |
| 2 | ↳ ↳ `Ảnh tập thể/PHÁT QUÀ TẾT CÁC CÔNG TY/Quà Tết Letsolar` | 0 | 0 | 8 | 3 | 5 | 0 | **8** | 3.01 GB (3,081.1 MB) | `ACTIVE` |
| 2 | ↳ ↳ `Ảnh tập thể/PHÁT QUÀ TẾT CÁC CÔNG TY/Quà tết magtron` | 0 | 0 | 0 | 0 | 0 | 0 | **0** | 0.00 MB | `EMPTY_FOLDER` |
| 2 | ↳ ↳ `Ảnh tập thể/PHÁT QUÀ TẾT CÁC CÔNG TY/Quà tết tết Jeil Tech` | 0 | 0 | 0 | 0 | 0 | 0 | **0** | 0.00 MB | `EMPTY_FOLDER` |
| 1 | ↳ `Ảnh tập thể/pocket tiến 2` | 0 | 0 | 4 | 4 | 0 | 0 | **4** | 2.84 MB | `ACTIVE` |
| 1 | ↳ `Ảnh tập thể/Pockket Tiến` | 0 | 0 | 111 | 0 | 111 | 0 | **111** | 20.66 GB (21,159.8 MB) | `ACTIVE` |
| 1 | ↳ `Ảnh tập thể/Sinh nhật các tháng` | 0 | 0 | 42 | 41 | 1 | 0 | **42** | 326.62 MB | `ACTIVE` |
| 1 | ↳ `Ảnh tập thể/Trung Chải 14.4` | 0 | 0 | 46 | 0 | 46 | 0 | **46** | 16.06 GB (16,445.6 MB) | `ACTIVE` |
| 1 | ↳ `Ảnh tập thể/trường lào cai quảng ninh` | 0 | 0 | 32 | 0 | 32 | 0 | **32** | 1.74 GB (1,777.4 MB) | `ACTIVE` |
| 1 | ↳ `Ảnh tập thể/Tất niên` | 0 | 0 | 33 | 33 | 0 | 0 | **33** | 704.41 MB | `ACTIVE` |
| 1 | ↳ `Ảnh tập thể/VIDEO Xuân` | 0 | 0 | 6 | 0 | 6 | 0 | **6** | 142.08 MB | `ACTIVE` |
| 1 | ↳ `Ảnh tập thể/Ảnh chơi game` | 0 | 0 | 4 | 4 | 0 | 0 | **4** | 9.12 MB | `ACTIVE` |
| 1 | ↳ `Ảnh tập thể/[RESTRICTED: ảnh thẻ nhân viên]` | 1 | 2 | 29 | 43 | 0 | 1 | **44** | 46.76 MB | `RESTRICTED_PII` (3 folders collapsed) |

## 6. Potential Duplicate Candidates & Storage Hygiene (Pre-Hash Metadata Analysis)

> **Scope & Next Step:** The candidates below are identified strictly via Drive metadata (filename + byte size) on **non-restricted corporate files only**. Exact **SHA-256 checksum deduplication** and **perceptual (dHash/pHash) near-duplicate clustering** for images and videos will be verified in **R2-B**.

### 6.1 Summary of Reclaimable / Redundant Candidates

| Duplicate Class | Groups / Pairs | Redundant Files | Estimated Redundant Volume | Action Recommended for R2-B |
|---|---:|---:|---:|---|
| Exact `(Filename + Size)` Match across folders | 6 | 6 | 321.24 MB | Verify SHA-256 in R2-B; keep canonical subfolder copy |
| Same Filename, Different Size | 0 | 0 | 0.00 MB | None detected |
| Exact Byte-Size Match with `(2)` Copy Suffix | 4 | 4 | 4.27 GB (4371.51 MB) | Verify SHA-256 in R2-B; 4× >1 GB Flycam duplicates |
| DJI `.LRF` Low-Res Proxy Paired with Sibling `.MP4` | 189 pairs | 189 | ~5.28 GB (of 5.43 GB total `.LRF`) | Exclude `.LRF` from web ingestion; keep only master `.MP4` |

### 6.2 Exact `(Filename + Size)` Duplicate Pairs (6 pairs)

| Filename | Category | Size | Asset IDs | Folder Locations |
|---|---|---:|---|---|
| `DJI_20260309163821_0065_D.JPG` | image | 6.16 MB (`6,463,488` B) | `MD-IMG-0001`, `MD-IMG-0113` | `Ảnh tập thể` vs. `Ảnh tập thể/FILE ĐI TT LÀO CAI` |
| `DJI_20260309163826_0066_D.JPG` | image | 5.83 MB (`6,115,328` B) | `MD-IMG-0002`, `MD-IMG-0114` | `Ảnh tập thể` vs. `Ảnh tập thể/FILE ĐI TT LÀO CAI` |
| `DJI_20260309163832_0068_D.MP4` | video | 66.38 MB (`69,599,718` B) | `MD-VID-0001`, `MD-VID-0444` | `Ảnh tập thể` vs. `Ảnh tập thể/FILE ĐI TT LÀO CAI` |
| `DJI_20260309164510_0076_D.MP4` | video | 95.40 MB (`100,032,607` B) | `MD-VID-0002`, `MD-VID-0452` | `Ảnh tập thể` vs. `Ảnh tập thể/FILE ĐI TT LÀO CAI` |
| `IMG_4012.JPG` | image | 0.65 MB (`686,294` B) | `MD-IMG-0004`, `MD-IMG-0122` | `Ảnh tập thể` vs. `Ảnh tập thể/pocket tiến 2` |
| `tập thể.mp4` | video | 146.81 MB (`153,945,331` B) | `MD-VID-0377`, `MD-VID-0647` | `Ảnh tập thể/Dữ liệu cuối năm 2026` vs. `Ảnh tập thể/Sinh nhật các tháng` |

### 6.3 Exact Byte-Size `(2)` Copy Duplicates (4 pairs — 4.27 GB redundant)

| Filenames | Category | Size (Each) | Asset IDs | Folder |
|---|---|---:|---|---|
| `DJI_20260418112140_0093_D (2).MP4` vs. `DJI_20260418112140_0093_D.MP4` | video | 1319.40 MB (`1,383,494,219` B) | `MD-VID-0394`, `MD-VID-0395` | `Ảnh tập thể/Dữ liệu cuối năm 2026/Flycam CÔ TÔ` |
| `DJI_20260418111554_0090_D (2).MP4` vs. `DJI_20260418111554_0090_D.MP4` | video | 1026.40 MB (`1,076,256,170` B) | `MD-VID-0388`, `MD-VID-0389` | `Ảnh tập thể/Dữ liệu cuối năm 2026/Flycam CÔ TÔ` |
| `DJI_20260418112034_0092_D (2).MP4` vs. `DJI_20260418112034_0092_D.MP4` | video | 1023.27 MB (`1,072,981,130` B) | `MD-VID-0392`, `MD-VID-0393` | `Ảnh tập thể/Dữ liệu cuối năm 2026/Flycam CÔ TÔ` |
| `DJI_20260418111700_0091_D (2).MP4` vs. `DJI_20260418111700_0091_D.MP4` | video | 1002.43 MB (`1,051,127,740` B) | `MD-VID-0390`, `MD-VID-0391` | `Ảnh tập thể/Dữ liệu cuối năm 2026/Flycam CÔ TÔ` |

### 6.4 Orphan DJI `.LRF` Proxy Files (8 files without sibling `.MP4`)

While **189** `.LRF` files have a matching high-resolution `.MP4` in the same folder, **8** `.LRF` proxy files have **no sibling `.MP4`** (meaning only the low-resolution camera preview was uploaded):

| Asset ID | Folder Path | Filename | Size |
|---|---|---|---:|
| `MD-VID-0152` | `Ảnh tập thể/Dữ liệu 4.11 Jeil Tech/Máy 2` | `DJI_20261104081122_0607_D.LRF` | 13.10 MB |
| `MD-VID-0153` | `Ảnh tập thể/Dữ liệu 4.11 Jeil Tech/Máy 2` | `DJI_20261104081157_0608_D.LRF` | 15.77 MB |
| `MD-VID-0154` | `Ảnh tập thể/Dữ liệu 4.11 Jeil Tech/Máy 2` | `DJI_20261104081219_0609_D.LRF` | 11.64 MB |
| `MD-VID-0155` | `Ảnh tập thể/Dữ liệu 4.11 Jeil Tech/Máy 2` | `DJI_20261104081302_0610_D.LRF` | 4.99 MB |
| `MD-VID-0156` | `Ảnh tập thể/Dữ liệu 4.11 Jeil Tech/Máy 2` | `DJI_20261104081311_0611_D.LRF` | 5.65 MB |
| `MD-VID-0157` | `Ảnh tập thể/Dữ liệu 4.11 Jeil Tech/Máy 2` | `DJI_20261104081319_0612_D.LRF` | 9.02 MB |
| `MD-VID-0158` | `Ảnh tập thể/Dữ liệu 4.11 Jeil Tech/Máy 2` | `DJI_20261104081332_0613_D.LRF` | 22.52 MB |
| `MD-VID-0646` | `Ảnh tập thể/Pockket Tiến` | `DJI_20260403062544_0063_D.LRF` | 66.60 MB |

## 7. Inaccessible, Shortcut, Zero-Byte, Trashed & Permission-Restricted Resources

### 7.1 Traversal Health & Anomaly Checks

| Check | Observed Result | Detail |
|---|---|---|
| API / Traversal Errors | **0** | 100% of 96 folders listed cleanly with zero 403/404/timeout failures |
| Inaccessible / Non-Downloadable Folders | **0** | All 96 folders report `canListChildren: true` and `canDownload: true` |
| Folder Cycles Detected | **0** | Strict visited-set cycle protection enforced |
| Google Drive Shortcuts (`application/vnd.google-apps.shortcut`) | **0** | Zero shortcut nodes anywhere in the tree |
| Zero-Byte Files (`size == 0`) | **0** | Zero corrupt empty files |
| Native Google Docs / Sheets / Slides (null size) | **0** | Zero native Google Workspace files inside media folders |
| Empty Non-Restricted Folders (`0` recursive files) | **55** of 93 (59.1%) | Spot-checked with `gdrive readonly count` & `canListChildren=true`; genuinely empty placeholder/cleared folders (e.g., all 12 subfolders in `Dữ liệu 8.2026`, all 8 subfolders in `TRUNG THU 2026 CÁC NHÀ MÁY`) |
| Trashed Items (`--trashed` query on root) | **1** | 1 trashed folder (`logo`, `application/vnd.google-apps.folder`) directly under `Ảnh tập thể`; excluded from active counts |

### 7.2 Permission Status & Privacy Governance Finding

- **Permissions API Access:** The active audit credential has viewer-level access on `Ảnh tập thể`, `MD-VID-CORP-0001`, `MD-LEAD-0001`, and `ảnh thẻ nhân viên` (`gdrive readonly permissions` returns `403 insufficientFilePermissions`, while `capabilities` confirms `canListChildren=true` and `canDownload=true`).
- **Inherited Link-Sharing Risk (HIGH PRIORITY PO ALERT):** Metadata on `MD-BRAND-0001` (`Logo_Minh_Duc.jpg`) and the trashed `logo` folder inside `Ảnh tập thể` shows an **inherited `anyoneWithLink: reader`** permission from `Ảnh tập thể`. Because the restricted personnel folder (`ảnh thẻ nhân viên`) is physically nested inside `Ảnh tập thể`, **PO / Drive Admin should immediately verify whether `ảnh thẻ nhân viên` inherits `anyoneWithLink: reader` and relocate it outside the shared media root** so employee ID portraits are never exposed via a public media link.

### 7.3 Restricted Personnel Folder (`Ảnh nhân viên` / `ảnh thẻ nhân viên`) — Aggregate Counts Only (`BLOCKED_PRIVACY`)

> **Strict Privacy Compliance:** Zero files were downloaded from this folder. Zero employee names, employee filenames, or nested employee subfolder names are disclosed here. Private Asset IDs (`MD-EMP-RES-0001..0043`) exist strictly in local private scratch JSON and are `BLOCKED_PRIVACY` for any public GitHub commit, Issue, or PR.

| Metric | Verified Value |
|---|---|
| Location | Nested at Depth 1 inside `Ảnh tập thể` |
| Total Folders (incl. Restricted Root) | **3** (root + 2 nested subfolders, relative max depth = 2) |
| Total Files | **44** (1 INDEX Leadership Photo `MD-LEAD-0001` + 43 quarantined `MD-EMP-RES-*`) |
| Total Size | **46.76 MB** (`49,034,190` bytes) |
| MIME / Format Breakdown | `image/png`: **22** (34.12 MB, incl. `MD-LEAD-0001`); `image/jpeg`: **21** (6.61 MB); `application/x-compressed` (`.rar`): **1** (6.04 MB) |
| Size Distribution | `100 KB–1 MB`: 21 files; `1–5 MB`: 22 files; `5–20 MB`: 1 file (`.rar`) |
| Download / Web Ingestion Policy | **FORBIDDEN** for all `MD-EMP-RES-*` files. `MD-LEAD-0001` requires explicit written PO/individual consent & clean move out of personnel archive before public publication. |

## 8. Content Taxonomy Mapping by Business Pillar (For R2-B & R2-C)

Mapping all **non-restricted folders** (plus `MD-VID-CORP-0001`) by operational theme to guide R2-B quality selection and R2-C website placement:

| Content Pillar / Taxonomy | Folders (Direct-Active) | Images | Videos | Audio | Total Volume | Primary Active Subfolders / Sources |
|---|---:|---:|---:|---:|---:|---|
| **Regional Recruitment / School Outreach & CSR (Lào Cai / Quảng Ninh)** | 5 (5) | 19 | 213 | 24 | 75.79 GB (77,611.4 MB) | `file tỉn Lào Cai`, `FILE ĐI TT LÀO CAI`, `lào cai 2`, `Trung Chải 14.4`, `trường lào cai quảng ninh` |
| **Factory / FDI Partner Operations & Worker Care** | 46 (10) | 51 | 347 | 0 | 38.92 GB (39,854.1 MB) | `Dữ liệu 10.2026/Jeil 27.10`, `Dữ liệu 4.11 Jeil Tech/Máy 1`, `Dữ liệu 4.11 Jeil Tech/Máy 2`, `Dữ liệu 7.2026/CCN 17.7`, `Dữ liệu 7.2026/CCN 30.7`, `Dữ liệu 7.2026/diện yadea` (+4 more) |
| **Raw Camera Dump / Mixed Event Footage** | 2 (2) | 4 | 111 | 0 | 20.67 GB (21,162.6 MB) | `pocket tiến 2`, `Pockket Tiến` |
| **Corporate Culture / Team Building & Annual Events** | 21 (9) | 116 | 26 | 9 | 14.87 GB (15,224.9 MB) | `30/4`, `Dữ liệu 10.2026/Hài 17.10`, `Dữ liệu 9.2026/Tiểu phẩm 7.10`, `Dữ liệu cuối năm 2026/30.40- 1.5/Nghi âm 30.4`, `Dữ liệu cuối năm 2026/Flycam CÔ TÔ`, `Sinh nhật các tháng` (+3 more) |
| **Monthly Production Archives (2026)** | 18 (4) | 0 | 26 | 0 | 11.53 GB (11,806.8 MB) | `Dữ Liệu 1.2026/6.1.2026`, `Dữ liệu 7.2026/CTY 18.7`, `Dữ liệu cuối năm 2026`, `Dữ liệu cuối năm 2026/5.5.2026` |
| **Root / Mixed Corporate & Brand** | 1 (1) | 11 | 9 | 0 | 660.68 MB | `Ảnh tập thể`, Standalone `MD-VID-CORP-0001` |

## 9. Handoff Readiness for R2-B (Visual, Technical & Deduplication Audit)

1. **Private Input Ready:** `drive_inventory_private.json` contains deterministic Asset IDs, Drive IDs, MIME types, byte sizes, modified timestamps, folder paths, and DJI `.LRF` proxy flags for all **966 non-restricted corporate assets** (plus the quarantined 44-item restricted list clearly separated under `restricted_personnel_files` so R2-B never touches or downloads them).
2. **Immediate R2-B Pre-Filter Efficiency:** Excluding the **189 paired DJI `.LRF` proxies** and **4× 1 GB+ `(2)` Flycam duplicates** upfront avoids wasting ~9.6 GB of bandwidth/processing during video inspection.
3. **Priority Media Targets for R2-B:**
   - **201 non-restricted images** (`MD-BRAND-0001` + `MD-IMG-0001..0200`) — cross-verify SHA-256, EXIF/resolution, and perceptual clusters against Sprint 1's 11 `select` and 49 `editorial-only` images.
   - **535 master non-LRF videos** (`529` `.mp4` + `5` `.mov` = 534 in `Ảnh tập thể`, plus `1` standalone `MD-VID-CORP-0001`) — sample/triage by factory partner (`Jeil Tech`, `Luxshare`, `Yadea`, `Letsolar`, `Vân Trung`, `CCN`), recruitment/CSR (`Lào Cai`, `Trung Chải`, `Quảng Ninh`), and culture (`Cô Tô Flycam`, `Tất niên`, `Sinh nhật`, `30/4`).
   - **Zero non-restricted PDFs/brochures found** inside `Ảnh tập thể` — any corporate brochure/profile PDFs must come from existing repository assets or separate PO-approved documents.
