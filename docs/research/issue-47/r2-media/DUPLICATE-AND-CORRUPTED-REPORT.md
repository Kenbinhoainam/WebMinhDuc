# MinhDucWeb Task R2 (Issue #47) — Duplicate, Near-Duplicate & Corrupted File Audit Report

- **Audit Timestamp (UTC):** `2026-11-30T11:40:22Z`
- **Audit Policy:** Strictly READ-ONLY on Google Drive. **Zero mutations/deletions performed on Drive.** Zero restricted personnel files (`MD-LEAD-0001`, `MD-EMP-RES-*`) were downloaded or hashed (`BLOCKED_PRIVACY`).
- **Verification Transparency:** This report strictly separates **100% byte-verified results** (201 non-restricted corporate images verified via SHA-256 + 64-bit dHash + strict Pillow decode) from **pre-hash metadata-only findings** (732 non-restricted videos and 33 audio files from R2-A Drive metadata).

## 1. Verification Scope & Evidence Confidence Matrix

| Asset Scope | Count | Volume | Verification Method | Exact SHA-256 Verified? | Corrupt / Decode Verified? | Perceptual dHash Verified? |
|---|---:|---:|---|---|---|---|
| **Non-Restricted Corporate Images** (`MD-BRAND-0001`, `MD-IMG-0001..0200`) | **201** | 1.32 GB | Downloaded to private scratch; strict Pillow decode (`LOAD_TRUNCATED_IMAGES=False`), SHA-256, 64-bit dHash, EXIF/GPS | **YES (100%)** | **YES (100%)** | **YES (100%)** |
| **Non-Restricted Corporate Videos** (`MD-VID-0001..0731`, `MD-VID-CORP-0001`) | **732** | 160.83 GB | R2-A Drive metadata (`filename`, `size_bytes`, `mimeType`, sibling `.LRF`/`.MP4` pairing) | **NO (Metadata-only)** | **Metadata-only (`0` zero-byte)** | **NO (Metadata-only)** |
| **Non-Restricted Field Audio** (`MD-DOC-0001..0033`) | **33** | 279.73 MB | R2-A Drive metadata (`filename`, `size_bytes`, `mimeType`) | **NO (Metadata-only)** | **Metadata-only (`0` zero-byte)** | **N/A** |
| **Restricted Personnel Subtree** (`MD-LEAD-0001`, `MD-EMP-RES-*`) | **44** | 46.76 MB | Quarantined (`BLOCKED_PRIVACY`) — never downloaded | **NO (Quarantined)** | **NO (Quarantined)** | **NO (Quarantined)** |

## 2. File Integrity, Corruption & Pipeline-Hazard Audit (201/201 Corporate Images)

| Integrity Check | Result | Detail |
|---|---:|---|
| Files Downloaded & Byte-Size Verified vs. Drive API | **201 / 201** (`0` mismatches) | Every downloaded file's exact byte count matched Google Drive metadata |
| Valid JPEG Magic Header (`FF D8 FF`) | **201 / 201** | 100% genuine JPEG bitstreams (zero misnamed PNG/HEIC/HTML files) |
| Valid JPEG EOI End Marker (`FF D9`) | **201 / 201** | Zero truncated file tails |
| Strict Pillow Pixel Decode (`LOAD_TRUNCATED_IMAGES = False`) | **201 / 201 OK** (`0` corrupt) | **0 corrupted or truncated images** across the entire 201-image corpus |
| **Pipeline Hazard: Exceeds Default Pillow `178.96 MP` Bomb Limit** | **4 / 201 flagged** | `MD-IMG-0157..0160` (`16320×12240` = **199.76 MP**, Samsung S23 Ultra 200MP mode, ~22.5 MB each) trigger `DecompressionBombError` in default Pillow/Sharp pipelines unless `MAX_IMAGE_PIXELS` is raised or pre-downscaled! |
| **Privacy Hazard: Embedded EXIF GPS Coordinates** | **30 / 201 flagged** | 24 DJI + 6 iPhone photos carry live GPS lat/lon tags — mandatory EXIF stripping in web build |
| **Visual Watermark Defect: Timemark Overlay** | **1 / 201 flagged** | `MD-IMG-0121` adds a Timemark attendance stamp over clean master `MD-IMG-0120` |

### 2.1 Detailed Profile of the 4 Ultra-High-Resolution (200MP) Pipeline-Hazard Files

These 4 files are **NOT corrupt** — they decode cleanly and contain sharp uniformed team-lunch photography (`MD-IMG-0158` is rated `B-Editorial`), but naive automated image resizers with default `178.96 MP` security limits or low container RAM (~600 MB uncompressed RGB per frame) will crash unless pre-downscaled sequentially:

| Asset ID | Filename | Folder | Dimensions | Megapixels | Size | Camera (EXIF) | Strict Decode | Cluster / Disposition |
|---|---|---|---|---:|---:|---|---|---|
| `MD-IMG-0157` | `20260813_110228.jpg` | `Ảnh tập thể/Sinh nhật các tháng` | 16320×12240 | 199.76 MP | 21.22 MB | samsung Galaxy S23 Ultra | PASS (with 250MP limit) | `C056` — **C-Supporting/Backup** |
| `MD-IMG-0158` | `20260813_110231.jpg` | `Ảnh tập thể/Sinh nhật các tháng` | 16320×12240 | 199.76 MP | 21.71 MB | samsung Galaxy S23 Ultra | PASS (with 250MP limit) | `C057` — **B-Editorial** |
| `MD-IMG-0159` | `20260813_110232.jpg` | `Ảnh tập thể/Sinh nhật các tháng` | 16320×12240 | 199.76 MP | 21.68 MB | samsung Galaxy S23 Ultra | PASS (with 250MP limit) | `C057` — **D-Near-Duplicate** |
| `MD-IMG-0160` | `20260813_110233.jpg` | `Ảnh tập thể/Sinh nhật các tháng` | 16320×12240 | 199.76 MP | 21.59 MB | samsung Galaxy S23 Ultra | PASS (with 250MP limit) | `C057` — **D-Near-Duplicate** |

## 3. Exact Byte-Identical Duplicates — SHA-256 Verified (201 Corporate Images)

Full SHA-256 hashing across all 201 non-restricted images confirmed **3 exact byte-identical duplicate pairs** (`3` redundant files totaling **12.65 MB**), matching 100% of R2-A's pre-hash image duplicate predictions with zero false positives and zero hidden renamed byte-identical image duplicates:

| Group | Canonical Keeper (Subfolder) | Redundant Exact Duplicate (Root) | Filename | Size | Verified SHA-256 (first 16 hex) | Visual Status |
|---:|---|---|---|---:|---|---|
| 1 | `MD-IMG-0113` (`Ảnh tập thể/FILE ĐI TT LÀO CAI`) | `MD-IMG-0001` (`Ảnh tập thể`) | `DJI_20260309163821_0065_D.JPG` | 6.16 MB (`6,463,488` B) | `a34cd061499e158a…` | Keeper tier: **R-Reject** (`C002`) |
| 2 | `MD-IMG-0114` (`Ảnh tập thể/FILE ĐI TT LÀO CAI`) | `MD-IMG-0002` (`Ảnh tập thể`) | `DJI_20260309163826_0066_D.JPG` | 5.83 MB (`6,115,328` B) | `15960301fa906b34…` | Keeper tier: **R-Reject** (`C003`) |
| 3 | `MD-IMG-0122` (`Ảnh tập thể/pocket tiến 2`) | `MD-IMG-0004` (`Ảnh tập thể`) | `IMG_4012.JPG` | 0.65 MB (`686,294` B) | `47f0255a9b0f59b3…` | Keeper tier: **B-Editorial** (`C005`) |

### 3.1 Cross-Check Against Repository Assets (`public/assets/`)

- **`MD-BRAND-0001` (`Logo_Minh_Duc.jpg`)** is **100% SHA-256 byte-identical** (`896a8e7c591c8917e94cf48a73180749df2b4f46aeadb74b3830aac819fa4c9b`) to existing repository file `public/assets/minh-duc-logo.jpg` (`50,387` bytes). Zero need to re-import the raw JPEG logo; continue using the pixel-extracted transparent PNG/WebP derivatives.

## 4. Perceptual Near-Duplicate & Burst Cluster Analysis (64-bit dHash, Hamming ≤ 10)

- **Clustering Method:** 64-bit horizontal difference hash (`dHash`) on EXIF-transposed RGB images, connected components with global pairwise Hamming distance ≤ `10`.
- **Result:** The **201 corporate images** collapse into **72 distinct visual clusters** (**35 multi-image burst/duplicate clusters** containing **164 images**, plus **37 singleton scenes**).
- **Net Redundancy:** **129 images** (`64.2%` of the entire image corpus) are either exact duplicates or rapid-fire burst frames of an already-represented scene! Excluding rejected scenes and keeping 1 additional distinct framing (`MD-IMG-0035`) + 1 documented alternate (`MD-IMG-0029`) in the 29-shot HQ burst, **107 images** totaling **`808.77 MB`** (`106` non-exact burst frames = `808.11 MB` + `1` exact cross-folder duplicate `MD-IMG-0004` = `0.65 MB`) are formally classified as `D-Near-Duplicate` (the remaining `2` exact root duplicates `MD-IMG-0001`/`0002` totaling `11.99 MB` are classified under `R-Reject` due to unconsented minors).
- **Visual-Inspection Overrides:** Automated sharpness scoring alone picked suboptimal frames in 2 key clusters where human visual review caught better posture/framing: **`MD-IMG-0023` over `MD-IMG-0029`** in `C012` (clean 16-person lineup vs doorway footwear/off-camera glance) and **`MD-IMG-0169` over `MD-IMG-0167`** in `C060` (clean faces vs person looking away/covering face).

### 4.1 Complete Table of All 35 Multi-Image Burst & Duplicate Clusters

| Cluster | Images | Redundant | Visual Rep | Auto Tech Rep | Max Hamming | Folder(s) | Rep Tier | Notes |
|---|---:|---:|---|---|---:|---|---|---|
| `C002` | 2 | 1 | `MD-IMG-0113` | `MD-IMG-0113` | 0 | `[root]`, `FILE ĐI TT LÀO CAI` | **R-Reject** | Auto & visual rep agree; cross-folder exact SHA-256 duplicate |
| `C003` | 3 | 2 | `MD-IMG-0115` | `MD-IMG-0115` | 1 | `[root]`, `FILE ĐI TT LÀO CAI` | **R-Reject** | Auto & visual rep agree; cross-folder exact SHA-256 duplicate |
| `C005` | 2 | 1 | `MD-IMG-0122` | `MD-IMG-0122` | 0 | `[root]`, `pocket tiến 2` | **B-Editorial** | Auto & visual rep agree; cross-folder exact SHA-256 duplicate |
| `C012` | 29 | 28 | `MD-IMG-0023` | `MD-IMG-0029` | 18 | `30/4` | **A-Flagship** | Visual override: `0023` (wide) + `0035` (medium) selected; 26 near-dups |
| `C013` | 3 | 2 | `MD-IMG-0040` | `MD-IMG-0040` | 3 | `30/4` | **A-Flagship** | Auto & visual rep agree |
| `C014` | 6 | 5 | `MD-IMG-0043` | `MD-IMG-0043` | 4 | `Dữ liệu 10.2026/Hài 17.10` | **C-Supporting/Backup** | Auto & visual rep agree |
| `C021` | 3 | 2 | `MD-IMG-0056` | `MD-IMG-0056` | 4 | `Dữ liệu 7.2026/luxshare 6.7` | **B-Editorial** | Auto & visual rep agree |
| `C022` | 4 | 3 | `MD-IMG-0061` | `MD-IMG-0061` | 15 | `Dữ liệu 7.2026/luxshare 6.7` | **C-Supporting/Backup** | Auto & visual rep agree |
| `C023` | 2 | 1 | `MD-IMG-0063` | `MD-IMG-0063` | 4 | `Dữ liệu 7.2026/luxshare 6.7` | **C-Supporting/Backup** | Auto & visual rep agree |
| `C027` | 3 | 2 | `MD-IMG-0068` | `MD-IMG-0068` | 8 | `Dữ liệu 9.2026/nhận thưởng md 5.9` | **B-Editorial** | Auto & visual rep agree |
| `C028` | 4 | 3 | `MD-IMG-0072` | `MD-IMG-0072` | 3 | `Dữ liệu 9.2026/nhận thưởng md 5.9` | **C-Supporting/Backup** | Auto & visual rep agree |
| `C029` | 2 | 1 | `MD-IMG-0075` | `MD-IMG-0075` | 5 | `Dữ liệu 9.2026/nhận thưởng md 5.9` | **B-Editorial** | Auto & visual rep agree |
| `C030` | 2 | 1 | `MD-IMG-0077` | `MD-IMG-0077` | 5 | `Dữ liệu 9.2026/nhận thưởng md 5.9` | **C-Supporting/Backup** | Auto & visual rep agree |
| `C031` | 2 | 1 | `MD-IMG-0079` | `MD-IMG-0079` | 1 | `Dữ liệu 9.2026/nhận thưởng md 5.9` | **C-Supporting/Backup** | Auto & visual rep agree |
| `C032` | 3 | 2 | `MD-IMG-0080` | `MD-IMG-0080` | 5 | `Dữ liệu 9.2026/nhận thưởng md 5.9` | **C-Supporting/Backup** | Auto & visual rep agree |
| `C034` | 4 | 3 | `MD-IMG-0087` | `MD-IMG-0087` | 7 | `Dữ liệu 9.2026/nhận thưởng md 5.9` | **C-Supporting/Backup** | Auto & visual rep agree |
| `C035` | 4 | 3 | `MD-IMG-0090` | `MD-IMG-0090` | 3 | `Dữ liệu 9.2026/nhận thưởng md 5.9` | **B-Editorial** | Auto & visual rep agree |
| `C036` | 5 | 4 | `MD-IMG-0095` | `MD-IMG-0095` | 13 | `Dữ liệu 9.2026/nhận thưởng md 5.9` | **C-Supporting/Backup** | Auto & visual rep agree |
| `C038` | 2 | 1 | `MD-IMG-0099` | `MD-IMG-0099` | 9 | `FILE ĐI TT LÀO CAI` | **R-Reject** | Auto & visual rep agree |
| `C039` | 3 | 2 | `MD-IMG-0101` | `MD-IMG-0101` | 4 | `FILE ĐI TT LÀO CAI` | **R-Reject** | Auto & visual rep agree |
| `C040` | 2 | 1 | `MD-IMG-0103` | `MD-IMG-0103` | 8 | `FILE ĐI TT LÀO CAI` | **R-Reject** | Auto & visual rep agree |
| `C047` | 2 | 1 | `MD-IMG-0111` | `MD-IMG-0111` | 5 | `FILE ĐI TT LÀO CAI` | **R-Reject** | Auto & visual rep agree |
| `C048` | 2 | 1 | `MD-IMG-0116` | `MD-IMG-0116` | 1 | `PHÁT QUÀ TẾT CÁC CÔNG TY/Quà Tết Letsolar` | **B-Editorial** | Auto & visual rep agree |
| `C050` | 12 | 11 | `MD-IMG-0128` | `MD-IMG-0128` | 12 | `Sinh nhật các tháng` | **A-Flagship** | Auto & visual rep agree |
| `C051` | 8 | 7 | `MD-IMG-0137` | `MD-IMG-0137` | 16 | `Sinh nhật các tháng` | **B-Editorial** | Auto & visual rep agree |
| `C054` | 4 | 3 | `MD-IMG-0143` | `MD-IMG-0143` | 5 | `Sinh nhật các tháng` | **C-Supporting/Backup** | Auto & visual rep agree |
| `C055` | 8 | 7 | `MD-IMG-0150` | `MD-IMG-0150` | 5 | `Sinh nhật các tháng` | **R-Reject** | Auto & visual rep agree |
| `C057` | 3 | 2 | `MD-IMG-0158` | `MD-IMG-0158` | 4 | `Sinh nhật các tháng` | **B-Editorial** | Auto & visual rep agree |
| `C058` | 3 | 2 | `MD-IMG-0163` | `MD-IMG-0163` | 10 | `Sinh nhật các tháng` | **R-Reject** | Auto & visual rep agree |
| `C059` | 3 | 2 | `MD-IMG-0166` | `MD-IMG-0166` | 9 | `Tất niên` | **A-Flagship** | Auto & visual rep agree |
| `C060` | 3 | 2 | `MD-IMG-0169` | `MD-IMG-0167` | 10 | `Tất niên` | **B-Editorial** | Visual override over auto rep |
| `C061` | 3 | 2 | `MD-IMG-0170` | `MD-IMG-0170` | 10 | `Tất niên` | **A-Flagship** | Auto & visual rep agree |
| `C062` | 2 | 1 | `MD-IMG-0173` | `MD-IMG-0173` | 4 | `Tất niên` | **A-Flagship** | Auto & visual rep agree |
| `C063` | 17 | 16 | `MD-IMG-0175` | `MD-IMG-0175` | 17 | `Tất niên` | **B-Editorial** | Auto & visual rep agree |
| `C072` | 4 | 3 | `MD-IMG-0199` | `MD-IMG-0199` | 6 | `Ảnh chơi game` | **R-Reject** | Auto & visual rep agree |

### 4.2 Watermarked Near-Duplicate Pair (Outside Hamming ≤ 10 Due to Stamp Overlay)

- **`MD-IMG-0120` (`C070`, `B-Editorial`) vs. `MD-IMG-0121` (`C071`, `R-Reject`)** in `Ảnh tập thể/pocket tiến 2`: Visually confirmed as the exact same highland community recruitment briefing photo (`2560×1920`), separated in dHash space solely because `MD-IMG-0121` has a high-contrast yellow/black **Timemark** attendance stamp (`Điểm danh 06:23 | Lào Cai, H. Bát Xát`) burned into the bottom-left corner. Always use clean master `MD-IMG-0120` and exclude `MD-IMG-0121`.

## 5. Non-Restricted Video & Audio Duplicate Candidates & DJI `.LRF` Proxy Findings (R2-A Metadata-Only)

> **Important Methodological Distinction:** Unlike Section 2–4 (which are **100% byte-verified** via SHA-256 and strict pixel decoding), the video and DJI `.LRF` findings below are derived from **R2-A Drive metadata** (`filename`, `size_bytes`, `mimeType`, folder pairing) without downloading 160.83 GB of raw video. They should be SHA-256 verified only if an engineer later ingests those specific clips.

### 5.1 Pre-Hash Video Exact `(Filename + Byte Size)` Duplicate Pairs (3 Pairs — 308.59 MB Redundant)

| Filename | Size (Each) | Asset IDs | Folder Locations | Verification Status |
|---|---:|---|---|---|
| `DJI_20260309163832_0068_D.MP4` | 66.38 MB (`69,599,718` B) | `MD-VID-0001`, `MD-VID-0444` | `Ảnh tập thể` vs. `Ảnh tập thể/FILE ĐI TT LÀO CAI` | Metadata-only (R2-A) |
| `DJI_20260309164510_0076_D.MP4` | 95.40 MB (`100,032,607` B) | `MD-VID-0002`, `MD-VID-0452` | `Ảnh tập thể` vs. `Ảnh tập thể/FILE ĐI TT LÀO CAI` | Metadata-only (R2-A) |
| `tập thể.mp4` | 146.81 MB (`153,945,331` B) | `MD-VID-0377`, `MD-VID-0647` | `Ảnh tập thể/Dữ liệu cuối năm 2026` vs. `Ảnh tập thể/Sinh nhật các tháng` | Metadata-only (R2-A) |

### 5.2 Pre-Hash Exact Byte-Size `(2)` Copy Video Duplicates (4 Pairs — 4.27 GB Redundant)

| Filenames | Size (Each) | Asset IDs | Folder | Verification Status |
|---|---:|---|---|---|
| `DJI_20260418112140_0093_D (2).MP4` vs. `DJI_20260418112140_0093_D.MP4` | 1319.40 MB (`1,383,494,219` B) | `MD-VID-0394`, `MD-VID-0395` | `Ảnh tập thể/Dữ liệu cuối năm 2026/Flycam CÔ TÔ` | Metadata-only (R2-A) |
| `DJI_20260418111554_0090_D (2).MP4` vs. `DJI_20260418111554_0090_D.MP4` | 1026.40 MB (`1,076,256,170` B) | `MD-VID-0388`, `MD-VID-0389` | `Ảnh tập thể/Dữ liệu cuối năm 2026/Flycam CÔ TÔ` | Metadata-only (R2-A) |
| `DJI_20260418112034_0092_D (2).MP4` vs. `DJI_20260418112034_0092_D.MP4` | 1023.27 MB (`1,072,981,130` B) | `MD-VID-0392`, `MD-VID-0393` | `Ảnh tập thể/Dữ liệu cuối năm 2026/Flycam CÔ TÔ` | Metadata-only (R2-A) |
| `DJI_20260418111700_0091_D (2).MP4` vs. `DJI_20260418111700_0091_D.MP4` | 1002.43 MB (`1,051,127,740` B) | `MD-VID-0390`, `MD-VID-0391` | `Ảnh tập thể/Dữ liệu cuối năm 2026/Flycam CÔ TÔ` | Metadata-only (R2-A) |

### 5.3 DJI `.LRF` Low-Resolution Proxy Files (`197` Total: `189` Paired + `8` Orphan)

- **189 Paired DJI `.LRF` Proxies (~`5.28 GB` / `5407.8 MB`):** Every one of these 189 files sits next to a matching full-resolution `.MP4` master in the same folder. Google Drive labels them `video/mp4`, which can trick automated scrapers into ingesting blurry low-res camera previews. **Action:** Exclude all `.LRF` files via extension filter (`*.LRF`) during web ingestion.
- **8 Orphan DJI `.LRF` Proxies (`149.29 MB`, NO sibling `.MP4`):** Only the low-resolution camera preview exists on Drive for these 8 clips (`MD-VID-0152..0158` in `Dữ liệu 4.11 Jeil Tech/Máy 2` and `MD-VID-0646` in `Pockket Tiến`). Flag as **low-resolution preview only / missing master `.MP4`** — do not treat as broadcast-grade footage.

## 6. Consolidated Storage Hygiene & Reclaimable Redundancy Summary

| Redundancy Category | Verification Level | Redundant Files | Estimated Redundant Volume | Recommended Governance Action |
|---|---|---:|---:|---|
| Exact SHA-256 Image Duplicates | **Byte-Verified (SHA-256)** | **3** | 12.65 MB | Keep subfolder canonical master (`MD-IMG-0113`, `0114`, `0122`); archive root copies |
| Perceptual dHash Image Burst Near-Duplicates (`D-Near-Duplicate`, excl. exact) | **Byte- & Visually Verified** | **106** | 808.1 MB | Exclude from web CMS; keep only designated visual reps |
| Watermarked Near-Duplicate Image (`MD-IMG-0121`) | **Visually Verified** | **1** | 0.66 MB | Use clean master `MD-IMG-0120`; reject Timemark copy |
| Video Exact `(Filename + Size)` Duplicates | **Metadata-Only (R2-A)** | **3** | 308.59 MB | Verify SHA-256 before any Drive cleanup; deduplicate in CMS |
| Flycam Cô Tô `(2)` Copy Video Duplicates | **Metadata-Only (R2-A)** | **4** | 4.27 GB (4371.5 MB) | Highest single storage reclaim (4.27 GB); verify SHA-256 before cleanup |
| Paired DJI `.LRF` Low-Res Proxies (with sibling `.MP4`) | **Metadata-Only (R2-A)** | **189** | 5.28 GB (5407.8 MB) | Hard-exclude `*.LRF` from web ingestion pipelines |
| Orphan DJI `.LRF` Low-Res Proxies (missing `.MP4`) | **Metadata-Only (R2-A)** | **8** | 149.29 MB | Retain as low-res reference only; do not publish as HD video |
| Corrupted / Zero-Byte Files (Images verified / Videos metadata-only) | **Verified (Img) / Meta (Vid)** | **0** | 0.00 MB | Zero corrupted files detected; configure 200MP limit for `MD-IMG-0157..0160` |

## 7. Embedded EXIF GPS Privacy Audit (30 Flagged Images)

Exact coordinates are intentionally **never recorded** in this public repository report. Summary of folders containing live GPS EXIF tags:

| Folder Path | GPS-Tagged Images | Camera Model | Required Pipeline Control |
|---|---:|---|---|
| `Ảnh tập thể/FILE ĐI TT LÀO CAI` | **19** | `DJI / PP-101` | All 19 rejected for web; strip GPS EXIF before internal archiving |
| `Ảnh tập thể` (root) | **8** | `Apple / iPhone 14 Pro Max` (6), `DJI / PP-101` (2) | Mandatory GPS EXIF strip on `MD-IMG-0001..0002`, `0005..0010` |
| `Ảnh tập thể/Dữ liệu 4.11 Jeil Tech/Máy 2` | **3** | `DJI / PP-101` | Mandatory GPS EXIF strip on `MD-IMG-0049..0051` |
| **Total GPS-Tagged Images** | **30 / 201** (`14.9%`) | `DJI` (24) + `Apple` (6) | **0 of 8 `A-Flagship` and 0 of 13 `B-Editorial` images contain GPS EXIF**; still enforce global metadata stripping in build pipeline |
