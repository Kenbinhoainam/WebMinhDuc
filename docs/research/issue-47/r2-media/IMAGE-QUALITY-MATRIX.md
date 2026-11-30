# MinhDucWeb Task R2 (Issue #47) — Image Quality Matrix & 12-Category Taxonomy

- **Audit Timestamp (UTC):** `2026-11-30T11:40:22Z`
- **Audit Scope:** All **201 non-restricted corporate images** (`MD-BRAND-0001` + `MD-IMG-0001`..`MD-IMG-0200`) from `Ảnh tập thể`. Strictly **0 files** downloaded from the quarantined `ảnh thẻ nhân viên` restricted personnel subtree (`MD-LEAD-0001`, `MD-EMP-RES-*`).
- **Inspection Method:** 100% programmatic technical verification (Pillow strict decode, EXIF/GPS audit, exact SHA-256, 64-bit dHash clustering, Laplacian sharpness, exposure/clipping stats) **combined with direct visual inspection** of all 72 perceptual scene clusters across 13 contact sheets, 4 deep-dive burst sheets, and 20 full-resolution (~1400 px) candidate previews.
- **Privacy & Governance Gate:** **PUBLIC-SAFE DELIVERABLE.** Zero raw Google Drive URLs, zero Drive file IDs, zero personal names/phone numbers, zero guessed identities or job titles, and zero restricted personnel files.

## 1. Executive Summary & Audit Headline Metrics

| Metric | Verified Value | Operational Impact |
|---|---:|---|
| Non-Restricted Images Audited | **201 / 201** (100%) | Complete parity with R2-A inventory (`1.32 GB` total) |
| Strict Pillow Decode Integrity | **201 / 201 OK** (`0` corrupt) | Zero corrupted/truncated JPEGs; **4 legitimate 200MP photos** exceed default Pillow `178.96 MP` limit (`MD-IMG-0157..0160`) |
| Exact SHA-256 Duplicates | **3 pairs** (`3` redundant files) | Root copies duplicating subfolder masters; `MD-BRAND-0001` matches repo `minh-duc-logo.jpg` byte-for-byte |
| Perceptual dHash Unique Scenes (Hamming ≤ 10) | **72 unique clusters** (35 bursts + 37 singletons) | Heavy burst redundancy (`129` redundant near-duplicate/exact frames collapsed) |
| Embedded EXIF GPS Coordinates (Privacy Risk) | **30 / 201 images** (`14.9%`) | Mandatory EXIF stripping required before any web publication |
| **Tier A — Flagship Production Candidates** | **8 images** (`4.0%`) | Clean, sharp, high-brand-alignment corporate/office/culture/worker-care heroes (`0` GPS EXIF) |
| **Tier B — Editorial / Conditional Candidates** | **13 images** (`6.5%`) | Strong storytelling assets; several require targeted edge crops, 200MP downscale, or partner-logo clearance |
| **Tier C — Supporting / Backup** | **27 images** (`13.4%`) | Usable secondary gallery/archive backups only |
| **Tier D — Near-Duplicate / Exact Duplicate** | **107 images** (`53.2%`) | Superseded by visually verified cluster representatives |
| **Tier R — Reject** | **46 images** (`22.9%`) | Highway driving shots (14), dark KTV rooms (11), unconsented minors (8), inappropriate game card (4), tobacco/clutter (2), selfies (2), watermarked dup (1), blur/glare/mid-speech (4) |

### Camera Gear & Resolution Profile (EXIF-Verified)

| Camera Make / Model (EXIF) | Count | Typical Resolution | Primary Source Folders | Technical Notes |
|---|---:|---|---|---|
| `samsung / Galaxy S23 Ultra` | **131** | `4000×1868` (7.5 MP), `3000×4000` (12 MP), `16320×12240` (**199.8 MP** × 4) | `30/4`, `Sinh nhật các tháng`, `nhận thưởng md 5.9`, `luxshare 6.7`, `Hài 17.10`, `Quà Tết Letsolar`, `Ảnh chơi game`, `CCN 30.7` | Zero GPS EXIF; crisp daylight/indoor color; 4 files shot in 200MP mode (~22.5 MB each) |
| `FUJIFILM / X-T5` | **33** | `7728×5152` / `5152×7728` (**39.8 MP**, 3:2) | `Tất niên` (all 33 images) | Highest optical quality, razor-sharp studio-grade flash balance, zero GPS EXIF, ideal crop headroom |
| `DJI / PP-101` (Osmo Pocket 3) | **24** | `1728×3072` (5.3 MP vertical), `3840×2160` (8.3 MP 16:9) | `FILE ĐI TT LÀO CAI` (19), `Ảnh tập thể` root (2), `Jeil Tech/Máy 2` (3) | **100% (24/24) carry embedded GPS coordinates**; mostly highway transit, rural trail, or selfie shots |
| `Apple / iPhone 14 Pro Max` | **6** | `4032×3024` / `3024×4032` (12.2 MP) | `Ảnh tập thể` root (`MD-IMG-0005..0010`) | **100% (6/6) carry embedded GPS coordinates**; rustic dim village-hall lighting |
| `Unknown / None` (EXIF stripped) | **7** | `1182×1182` (logo), `2560×1920`, `2560×1706`, `2560×1180` | `Logo_Minh_Duc.jpg`, `pocket tiến 2`, `Ảnh tập thể` root (`MD-IMG-0003..0004`) | Messaging-app/exported JPEGs without EXIF camera tags; zero GPS |

## 2. Nine-Criterion Evaluation Rubric & Tier Gate Policy

Every unique visual scene is scored on a **1–5 scale** across all 9 criteria (weighted composite max `5.00`):

| Code | Evaluation Criterion | Weight | 5-Point Benchmark |
|---|---|---:|---|
| `C1` | Resolution, Sharpness & Lighting | 15% | ≥ 7 MP crisp focus, balanced exposure, no harsh clipping or motion blur |
| `C2` | Composition & Subject | 12% | Clean framing, unified eye contact/posture, no distracting clutter or cut-off subjects |
| `C3` | Color & Professionalism | 10% | Natural white balance, polished B2B corporate tone (non-KTV, non-cluttered) |
| `C4` | Communication / Storytelling Value | 13% | Directly reinforces Minh Đức Vina industrial manpower, recruitment, worker care, or scale |
| `C5` | Authenticity | 10% | Real Minh Đức people, uniforms, headquarters, factory/regional operations |
| `C6` | Crop Flexibility (`16:9`, `3:2`, `4:3`, `4:5`, `1:1`) | 10% | Safe subject margins allowing multi-aspect responsive crops without clipping faces/signage |
| `C7` | Mobile / Tablet / Desktop Readiness | 10% | Scales cleanly across hero desktop viewports and narrow mobile cards |
| `C8` | Brand Alignment (Blue/Red/White Industrial Identity) | 10% | Clear Minh Đức logo, uniform polos, HQ storefront, or branded event/gift identity |
| `C9` | Privacy, Copyright & Usage Rights Safety | 10% | Zero unconsented minors, zero personal phones/PII, zero third-party trademarks, zero watermark/GPS |

**Hard Gating Rules:**
- **`A-Flagship`**: Weighted score ≥ `4.10`, `C9 ≥ 4`, visually verified best framing in cluster, clean B2B readiness.
- **`B-Editorial`**: Weighted score `3.40–4.09` (or ≥ `4.10` with a conditional `C9 = 3` clearance/crop gate such as third-party factory/product signage or standee PII crop).
- **`C-Supporting/Backup`**: Weighted score `2.60–3.39` or secondary alternate framing; archive/supporting gallery only.
- **`D-Near-Duplicate`**: Visually redundant burst shot or exact SHA-256 duplicate of an `A`/`B`/`C` representative.
- **`R-Reject`**: Weighted score < `2.60` OR hard disqualifier (unconsented minors, vulgar/inappropriate card text, Timemark watermark, dark KTV club lighting, cigarette pack/lighter clutter, highway transit snapshots, severe blur/glare/unflattering mid-speech).

## 3. Tier A — Flagship Production Candidates (`A-Flagship`: 8 Images)

> All **8** Flagship candidates have **0 embedded GPS coordinates**, **100% strict Pillow decode pass**, and were verified at full 1400 px preview resolution.

| Asset ID | Cluster (n) | Folder | Primary Category | Dimensions (AR) | C1 | C2 | C3 | C4 | C5 | C6 | C7 | C8 | C9 | Weighted | Visual Description & Crop / Remediation Notes |
|---|---|---|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---|
| `MD-IMG-0170` | C061 (3) | `Tất niên` | **Corporate** | 7728×5152 (1.50) | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 5 | **5.00** | Professional 40MP Fujifilm X-T5 poised formal all-company standing portrait (~35 staff in formal wear & festive Ao Dai) centered beneath 'MINH ĐỨC VINA' backdrop and blue-gold balloons (3-shot burst; zero GPS EXIF). *Action:* TOP #1 CORPORATE FLAGSHIP HERO (7728x5152, 3:2). Crop upper ceiling AC vents & tiny bottom-left table corner for razor-sharp 16:9, 3:2, 4:3, and 1:1 exports. |
| `MD-IMG-0173` | C062 (2) | `Tất niên` | **Corporate** | 7728×5152 (1.50) | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 5 | **5.00** | Professional 40MP Fujifilm X-T5 joyful, high-energy all-company portrait (~35 staff smiling and waving warmly) framed by Minh Đức floral stands and 'MINH ĐỨC VINA' stage banner (2-shot burst; zero GPS EXIF). *Action:* TOP #2 CORPORATE / EVENTS FLAGSHIP HERO (7728x5152, 3:2). Trim ceiling vents and far bottom-right bottle for ultra-clean 16:9 / 3:2 hero. |
| `MD-IMG-0023` | C012 (29) | `30/4` | **Office** | 4000×1868 (2.14) | 5 | 5 | 5 | 5 | 5 | 4 | 5 | 5 | 5 | **4.90** | Full 16-person uniformed Minh Đức Vina staff lineup saluting and holding Vietnamese flags in golden daylight directly beneath the crisp blue 'CÔNG TY TNHH NHÂN LỰC MINH ĐỨC VINA' HQ storefront sign (visually selected best of 29-shot burst). *Action:* Flagship desktop hero / About Us HQ visual (4000x1868, 2.14:1). Crop-safe to 16:9 / 3:2; for 4:5 mobile cards use MD-IMG-0035 crop. Zero GPS EXIF. |
| `MD-IMG-0035` | C012 (29) | `30/4` | **Office** | 4000×1868 (2.14) | 5 | 5 | 5 | 5 | 5 | 4 | 4 | 5 | 5 | **4.80** | Closer medium-wide portrait of 8 smiling uniformed Minh Đức staff holding Vietnamese flags directly beneath the full uncropped blue 'CÔNG TY TNHH NHÂN LỰC MINH ĐỨC VINA' HQ storefront sign (distinct framing within C012 burst). *Action:* Gently crop right ~12% edge for clean 16:9 / 3:2 frame (removes background colleague near gate); branch fascia phone (`039.234.xxxx` ≠ main official hotline `081 8919666` in `src/company.ts`) flagged for PO confirmation (`PO-R2-05`). |
| `MD-IMG-0166` | C059 (3) | `Tất niên` | **Corporate** | 7728×5152 (1.50) | 5 | 4 | 5 | 5 | 5 | 4 | 5 | 5 | 5 | **4.78** | Professional 40MP Fujifilm X-T5 full-company 3-row group portrait (~38 Minh Đức staff, front row kneeling with thumbs-up) in front of 'MINH ĐỨC VINA — Year End Party' stage banner & balloons (3-shot burst; zero GPS EXIF). *Action:* Flagship Corporate / About Us scale visual (7728x5152, 3:2). Gently crop bottom/side table corners & floor water bottle when exporting 16:9 web hero. |
| `MD-BRAND-0001` | C001 (1) | `[root]` | **Brand Assets** | 1182×1182 (1.00) | 4 | 5 | 5 | 4 | 5 | 4 | 4 | 5 | 5 | **4.52** | Official Minh Đức circular blue-red emblem with 'MINH ĐỨC — Nhân lực là tài sản' wordmark on solid white square canvas (1182x1182 JPEG; SHA-256 identical to repo minh-duc-logo.jpg). *Action:* Use transparent PNG/WebP or SVG master derived from this asset for UI headers/endscreens; no EXIF GPS. |
| `MD-IMG-0040` | C013 (3) | `30/4` | **Worker Support** | 4000×1868 (2.14) | 5 | 4 | 4 | 5 | 5 | 4 | 4 | 5 | 4 | **4.48** | Uniformed Minh Đức Vina coordinators (wearing clip-on microphones and holding dossier) smiling alongside industrial factory workers wearing ID badges in front of a clean modern factory loading bay exterior with zero third-party logos. *Action:* Flagship Worker Support / Factory Operations visual (4000x1868). Crop-safe to 16:9 / 3:2; zero GPS EXIF; verify standard worker media release. |
| `MD-IMG-0128` | C050 (12) | `Sinh nhật các tháng` | **Corporate Culture** | 4000×1868 (2.14) | 5 | 4 | 4 | 4 | 5 | 4 | 4 | 5 | 4 | **4.35** | Bright, sharp wide group photo of 12 smiling uniformed Minh Đức staff celebrating a monthly office birthday with cake and fruit spread in the company lounge (best of 12-shot burst). *Action:* Flagship Corporate Culture / Careers visual (4000x1868). Slightly crop bottom edge (~10%) to remove small bakery box text for clean 16:9 / 3:2 framing. Zero GPS EXIF. |

## 4. Tier B — Editorial & Conditional Candidates (`B-Editorial`: 13 Images)

> Several `B-Editorial` images carry **mandatory pre-publication gates** (e.g., cropping personal recruiter contact lines on standees in `MD-IMG-0122`, partner-logo clearance on `MD-IMG-0056` / `MD-IMG-0122`, horizontal edge crops on `MD-IMG-0116`, or 200MP pipeline downscaling on `MD-IMG-0158`).

| Asset ID | Cluster (n) | Folder | Primary Category | Dimensions (AR) | C1 | C2 | C3 | C4 | C5 | C6 | C7 | C8 | C9 | Weighted | Flags & Mandatory Remediation |
|---|---|---|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---|
| `MD-IMG-0169` | C060 (3) | `Tất niên` | **Corporate** | 7728×5152 (1.50) | 5 | 4 | 5 | 4 | 5 | 4 | 4 | 5 | 5 | **4.55** | `CLEAN_CORPORATE_EVENT` — Editorial Corporate/Events visual; two attendees at far-left edge glance inward (easily trimmed in 4:3 / 16:9). Zero GPS EXIF. |
| `MD-IMG-0195` | C067 (1) | `Tất niên` | **Events** | 5152×7728 (0.67) | 5 | 4 | 5 | 4 | 5 | 3 | 4 | 5 | 5 | **4.45** | `CLEAN_CORPORATE_EVENT` — Clean vertical 2:3 / 4:5 mobile & social event feature card. |
| `MD-IMG-0175` | C063 (17) | `Tất niên` | **Events** | 7728×5152 (1.50) | 5 | 4 | 5 | 4 | 5 | 4 | 5 | 4 | 3 | **4.35** | `THIRD_PARTY_PRODUCT_LOGO_TCL_TV` — Strong Events / Recognition editorial hero (7728x5152); crop far-right blue plastic crate and note third-party 'TCL Google TV' box logo in foreground. |
| `MD-IMG-0158` | C057 (3) | `Sinh nhật các tháng` | **Corporate Culture** | 16320×12240 (1.33) | 4 | 4 | 4 | 4 | 5 | 4 | 4 | 5 | 4 | **4.20** | `EXCEEDS_PILLOW_178MP_DECOMPRESSION_LIMIT`, `MINOR_BEVERAGE_LABELS_CORNER` — Editorial Corporate Culture visual. Mandatory pipeline downscale from 200MP (~22.8 MB) to web master; crop bottom-left beverage bottles for clean 16:9 / 3:2. |
| `MD-IMG-0056` | C021 (3) | `Dữ liệu 7.2026/luxshare 6.7` | **Recruitment** | 3000×4000 (0.75) | 4 | 4 | 4 | 5 | 5 | 3 | 4 | 5 | 3 | **4.13** | `BACKGROUND_BYSTANDERS_BOKEH`, `THIRD_PARTY_FACTORY_LOGO_LUXSHARE_BOKEH` — Strong Recruitment mobile/vertical card (3000x4000). Verify partner-logo policy or softly blur 'LUXSHAREICT' text in background; zero PII on dossier; zero GPS EXIF. |
| `MD-IMG-0122` | C005 (2) | `pocket tiến 2` | **Recruitment** | 2560×1706 (1.50) | 4 | 4 | 4 | 5 | 5 | 4 | 4 | 4 | 3 | **4.13** | `EXACT_SHA256_DUP_PAIR`, `THIRD_PARTY_PARTNER_LOGOS_ON_SCREEN`, `VISIBLE_PERSONAL_CONTACT_ON_STANDEES` — CONDITIONAL PUBLISH GATE: Crop/blur bottom contact lines (recruiter phone numbers & name) on left/right standees, crop foreground water bottle, and confirm partner-logo display clearance before public web use. |
| `MD-IMG-0068` | C027 (3) | `Dữ liệu 9.2026/nhận thưởng md 5.9` | **Corporate Culture** | 4000×3000 (1.33) | 4 | 4 | 4 | 4 | 5 | 4 | 4 | 5 | 3 | **4.10** | `VISIBLE_CASH_BANKNOTES_B2B_TONE_CAUTION` — Editorial/Careers culture only (avoid formal B2B FDI hero where waving cash notes may feel informal). Crop monitor edge on bottom-left; zero GPS EXIF. |
| `MD-IMG-0120` | C070 (1) | `pocket tiến 2` | **Recruitment** | 2560×1920 (1.33) | 4 | 4 | 3 | 5 | 5 | 4 | 4 | 3 | 4 | **4.03** | `INFANT_BACK_ONLY_LEFT_EDGE`, `REAR_ANGLE_PRIVACY_SAFE_NO_FRONTAL_FACES` — Strong Recruitment / Northern Outreach editorial photo (2560x1920). Zero GPS EXIF, zero watermark (NEVER use MD-IMG-0121 which adds a Timemark stamp!). |
| `MD-IMG-0137` | C051 (8) | `Sinh nhật các tháng` | **Corporate Culture** | 4000×1868 (2.14) | 4 | 3 | 4 | 4 | 5 | 4 | 4 | 4 | 4 | **3.98** | `MINOR_RETAIL_BAGS_IN_SOME_BURST_FRAMES` — Editorial backup to MD-IMG-0128; zero GPS EXIF. |
| `MD-IMG-0116` | C048 (2) | `PHÁT QUÀ TẾT CÁC CÔNG TY/Quà Tết Letsolar` | **Worker Support** | 4000×1868 (2.14) | 4 | 3 | 3 | 5 | 5 | 4 | 4 | 4 | 3 | **3.91** | `PARTIAL_BYSTANDER_LEFT_EDGE`, `PARTIAL_RECRUITMENT_BOARD_RIGHT_EDGE`, `WORKER_GROUP_CONSENT_CHECK` — Strong Worker Support editorial image AFTER horizontal crop removing half-cropped bystander on far left (~10%) and partial red notice board on far right (~15%); yields clean 16:9 / 3:2 frame. Zero GPS EXIF. |
| `MD-IMG-0075` | C029 (2) | `Dữ liệu 9.2026/nhận thưởng md 5.9` | **Corporate Culture** | 3000×4000 (0.75) | 4 | 4 | 4 | 3 | 5 | 3 | 4 | 5 | 3 | **3.87** | `VISIBLE_CASH_BANKNOTES_B2B_TONE_CAUTION` — Careers/internal culture vertical card only; zero GPS EXIF. |
| `MD-IMG-0090` | C035 (4) | `Dữ liệu 9.2026/nhận thưởng md 5.9` | **Corporate Culture** | 3000×4000 (0.75) | 4 | 4 | 4 | 3 | 5 | 3 | 4 | 5 | 3 | **3.87** | `VISIBLE_CASH_BANKNOTES_B2B_TONE_CAUTION` — Careers/internal culture vertical card only; zero GPS EXIF. |
| `MD-IMG-0003` | C004 (1) | `[root]` | **Community** | 2560×1920 (1.33) | 4 | 4 | 3 | 4 | 5 | 4 | 4 | 2 | 3 | **3.70** | `BACKGROUND_LOCAL_SIGN_HOTLINE`, `CANDID_COMMUNITY_FACES`, `NO_MINH_DUC_LOGO_VISIBLE` — Suitable for CSR/Community editorial story; blur/crop small red village notice board on right pillar and confirm community consent. |

## 5. Phase 3 — 12-Category Taxonomy Classification & Honest Coverage Gap Analysis

Every single one of the **201 non-restricted corporate images** is assigned one mutually exclusive **Primary Category** (sum = `201`) plus optional secondary usage tags:

| # | Taxonomy Category | Total Images | A-Flagship | B-Editorial | C-Supporting | D-Near-Dup | R-Reject | Coverage Verdict & Honest Gap Assessment |
|---:|---|---:|---:|---:|---:|---:|---:|---|
| 1 | **Corporate** | **11** | 3 | 1 | 0 | 7 | 0 | **STRONG (3 Flagship, 1 Editorial).** 40MP Fujifilm X-T5 full-company portraits (`MD-IMG-0170`, `0173`, `0166`, plus `0169`) provide credible organizational scale. |
| 2 | **Leadership** | **0** | 0 | 0 | 0 | 0 | 0 | **CRITICAL GAP (0 non-restricted images).** Zero executive portraits or leadership speaking shots in non-restricted folders. Only `MD-LEAD-0001` exists inside the quarantined `ảnh thẻ nhân viên` folder (requires written consent + relocation). |
| 3 | **Office** | **35** | 2 | 0 | 2 | 31 | 0 | **MIXED / EXTERIOR-ONLY GAP (2 Flagship exterior, 0 clean workspace interior).** Strong HQ storefront (`MD-IMG-0023`, `0035`), but **0 professional interior office desk, meeting room, or B2B consulting photos**. |
| 4 | **Factory & Industry** | **3** | 0 | 0 | 1 | 0 | 2 | **CRITICAL GAP (0 Flagship, 0 Editorial, 0 interior floor).** Only 3 casual exterior shots (`MD-IMG-0049..0051`: 2 selfies + 1 break). **Zero real factory-floor production-line, assembly, or safety-vest industrial visuals.** |
| 5 | **Recruitment** | **24** | 0 | 3 | 9 | 7 | 5 | **MODERATE / CONDITIONAL (0 Flagship, 3 Editorial).** Authentic grassroots briefing (`MD-IMG-0120`), conference stage (`MD-IMG-0122`, needs standee PII crop + partner clearance), and recruiter dossier portrait (`MD-IMG-0056`, needs Luxshare bokeh check). Needs clean unencumbered interview/job-fair photography. |
| 6 | **Worker Support** | **6** | 1 | 1 | 1 | 3 | 0 | **MODERATE (1 Flagship, 1 Editorial).** Strong factory exterior worker care (`MD-IMG-0040`) and Tet gift distribution (`MD-IMG-0116`, needs edge crop). **Gap:** 0 dormitory/housing, shuttle transport, onboarding orientation, or EHS training stills. |
| 7 | **Education** | **0** | 0 | 0 | 0 | 0 | 0 | **CRITICAL GAP (0 still images).** Zero vocational school, university partnership, or student counseling stills (`trường lào cai quảng ninh` holds 32 videos and **0** photos). |
| 8 | **Events** | **22** | 0 | 2 | 3 | 16 | 1 | **MODERATE-STRONG (0 primary A, 2 Editorial + 3 Flagship secondary from Corporate).** Crisp 40MP Year-End Party awards (`MD-IMG-0175`) and vertical gala portrait (`MD-IMG-0195`), though foreground TCL TV box limits primary hero use. |
| 9 | **Corporate Culture** | **77** | 1 | 5 | 11 | 43 | 17 | **OVER-REPRESENTED IN RAW VOLUME, HIGH NOISE (1 Flagship, 5 Editorial, 17 Reject).** Good office birthday (`MD-IMG-0128`) and 200MP team lunch (`MD-IMG-0158`), plus bonus team shots (`0068`, `0075`, `0090` with cash-tone caution); 17 rejects (11 dark KTV rooms, 4 inappropriate game cards, 2 tobacco/clutter). |
| 10 | **Community** | **22** | 0 | 1 | 0 | 0 | 21 | **WEAK / HIGH PRIVACY RISK (0 Flagship, 1 Editorial, 21 Reject).** Only `MD-IMG-0003` (rural cleanup) is usable editorial; 14 highway transit shots + 7 rural charity shots featuring unconsented minors + GPS EXIF are rejected. |
| 11 | **Partners** | **0** | 0 | 0 | 0 | 0 | 0 | **CRITICAL GAP (0 primary images).** Zero B2B handshake, MOU signing, or partner-approved case-study photos. Third-party logos appear only incidentally in `MD-IMG-0122` and `MD-IMG-0049..0066` without documented trademark clearance. |
| 12 | **Brand Assets** | **1** | 1 | 0 | 0 | 0 | 0 | **MINIMAL (1 JPEG Logo).** `MD-BRAND-0001` (`1182×1182` JPEG, matches repo `minh-duc-logo.jpg`). **Gap:** No vector SVG/AI, transparent PNG master, brand guideline PDF, or brochure PDF in Drive. |
| — | **TOTAL (All 12 Categories)** | **201** | **8** | **13** | **27** | **107** | **46** | 4 of 12 categories have `0` primary images (`Leadership`, `Education`, `Partners`, plus `0` interior `Factory & Industry`). |

## 6. Folder-by-Folder Quality Distribution (All 13 Image-Bearing Non-Restricted Folders)

| Folder Path | Total | A-Flagship | B-Editorial | C-Supporting | D-Near-Dup | R-Reject | GPS EXIF Count | Visual Key Takeaway |
|---|---:|---:|---:|---:|---:|---:|---:|---|
| `Ảnh tập thể` | **11** | 1 | 1 | 4 | 1 | 4 | 8 | Mixed root dump: official logo (`MD-BRAND-0001`), CSR cleanup (`0003`), 3 exact SHA-256 dups (`0001`, `0002`, `0004`), and 6 GPS-tagged village hall shots. |
| `Ảnh tập thể/30/4` | **32** | 3 | 0 | 1 | 28 | 0 | 0 | Highest corporate-brand yield: HQ storefront lineup (`MD-IMG-0023`, `0035`) + on-site factory worker care (`MD-IMG-0040`); 28 redundant burst shots. |
| `Ảnh tập thể/Dữ liệu 10.2026/Hài 17.10` | **6** | 0 | 0 | 1 | 5 | 0 | 0 | 6-shot vertical HQ storefront burst; sign clipped & subject looking away — backup only. |
| `Ảnh tập thể/Dữ liệu 4.11 Jeil Tech/Máy 2` | **3** | 0 | 0 | 1 | 0 | 2 | 3 | 3 GPS-tagged DJI shots: 2 casual selfies in front of Jeil-Tech sign (reject) + 1 candid phone break. |
| `Ảnh tập thể/Dữ liệu 7.2026/CCN 30.7` | **2** | 0 | 0 | 0 | 0 | 2 | 0 | 2 tea-table snapshots with visible cigarette pack & lighter — hard reject. |
| `Ảnh tập thể/Dữ liệu 7.2026/luxshare 6.7` | **13** | 0 | 1 | 4 | 6 | 2 | 0 | Uniformed recruiters holding 'HỒ SƠ' outside Luxshare ICT gate; `MD-IMG-0056` is cleanest editorial pick (partner bokeh check). |
| `Ảnh tập thể/Dữ liệu 9.2026/nhận thưởng md 5.9` | **30** | 0 | 3 | 7 | 20 | 0 | 0 | 30 office bonus photos with fanned VND banknotes; `MD-IMG-0068`, `0075`, `0090` best for internal/careers culture only. |
| `Ảnh tập thể/FILE ĐI TT LÀO CAI` | **19** | 0 | 0 | 0 | 0 | 19 | 19 | 19 GPS-tagged vertical DJI shots: 14 highway windshield driving shots + 5 rural charity shots with unconsented minors — 100% reject. |
| `Ảnh tập thể/PHÁT QUÀ TẾT CÁC CÔNG TY/Quà Tết Letsolar` | **3** | 0 | 1 | 1 | 1 | 0 | 0 | 3 wide shots of Tet gift distribution with Minh Đức red bags; `MD-IMG-0116` strong editorial after edge crop. |
| `Ảnh tập thể/Sinh nhật các tháng` | **41** | 1 | 2 | 4 | 23 | 11 | 0 | 41 mixed shots: crisp office birthday (`MD-IMG-0128` A-tier), 4× 200MP team lunch (`MD-IMG-0158` B-tier), Yody bags (C), and 11 dark KTV shots (R-reject). |
| `Ảnh tập thể/Tất niên` | **33** | 3 | 3 | 3 | 23 | 1 | 0 | 33 Fujifilm X-T5 40MP studio-grade shots: top Corporate heroes (`MD-IMG-0170`, `0173`, `0166`), gala vertical (`0195`), awards (`0175`); 1 minor-privacy reject (`0193`). |
| `Ảnh tập thể/pocket tiến 2` | **4** | 0 | 2 | 1 | 0 | 1 | 0 | 4 diverse recruitment shots: conference stage (`MD-IMG-0122`, standee PII crop), clean community briefing (`MD-IMG-0120`), Timemark-stamped dup (`0121` reject), desk (`0119`). |
| `Ảnh tập thể/Ảnh chơi game` | **4** | 0 | 0 | 0 | 0 | 4 | 0 | 4 shots of office party game card containing inappropriate riddle text — 100% hard brand-safety reject. |

## 7. Complete 72-Cluster Unique Scene Catalog (100% of 201 Images Accounted For)

Every unique perceptual dHash cluster (`C001`–`C072`, Hamming ≤ 10) is documented below with its visually verified representative, score, tier, primary category, and disposition of remaining frames:

| Cluster | Size | Visual Rep | Auto Tech Rep | Dimensions | Primary Category | Score | Rep Tier | Non-Rep Disposition | Key Flags / Notes |
|---|---:|---|---|---|---|---:|---|---|---|
| `C001` | 1 | `MD-BRAND-0001` | `MD-BRAND-0001` | 1182×1182 | Brand Assets | 4.52 | **A-Flagship** | Singleton | `CLEAN_OFFICIAL_BRAND_ASSET` |
| `C002` | 2 | `MD-IMG-0113` | `MD-IMG-0113` | 1728×3072 | Community | 2.60 | **R-Reject** | 1× R-Reject | `EXACT_SHA256_DUP_PAIR`, `EXIF_GPS_COORDINATES`, `UNCONSENTED_MINORS_HIGH_RISK` |
| `C003` | 3 | `MD-IMG-0115` | `MD-IMG-0115` | 1728×3072 | Community | 2.60 | **R-Reject** | 2× R-Reject | `EXACT_SHA256_DUP_PAIR`, `EXIF_GPS_COORDINATES`, `UNCONSENTED_MINORS_HIGH_RISK` |
| `C004` | 1 | `MD-IMG-0003` | `MD-IMG-0003` | 2560×1920 | Community | 3.70 | **B-Editorial** | Singleton | `BACKGROUND_LOCAL_SIGN_HOTLINE`, `CANDID_COMMUNITY_FACES`, `NO_MINH_DUC_LOGO_VISIBLE` |
| `C005` | 2 | `MD-IMG-0122` | `MD-IMG-0122` | 2560×1706 | Recruitment | 4.13 | **B-Editorial** | 1× D-Near-Duplicate | `EXACT_SHA256_DUP_PAIR`, `THIRD_PARTY_PARTNER_LOGOS_ON_SCREEN`, `VISIBLE_PERSONAL_CONTACT_ON_STANDEES` |
| `C006` | 1 | `MD-IMG-0005` | `MD-IMG-0005` | 4032×3024 | Recruitment | 3.23 | **C-Supporting/Backup** | Singleton | `CANDID_COMMUNITY_FACES`, `EXIF_GPS_COORDINATES`, `NO_MINH_DUC_LOGO_VISIBLE` |
| `C007` | 1 | `MD-IMG-0006` | `MD-IMG-0006` | 4032×3024 | Recruitment | 2.88 | **C-Supporting/Backup** | Singleton | `CANDID_COMMUNITY_FACES`, `EXIF_GPS_COORDINATES` |
| `C008` | 1 | `MD-IMG-0007` | `MD-IMG-0007` | 4032×3024 | Recruitment | 2.30 | **R-Reject** | Singleton | `EXIF_GPS_COORDINATES`, `MOTION_BLUR` |
| `C009` | 1 | `MD-IMG-0008` | `MD-IMG-0008` | 3024×4032 | Recruitment | 2.80 | **C-Supporting/Backup** | Singleton | `CANDID_COMMUNITY_FACES`, `EXIF_GPS_COORDINATES` |
| `C010` | 1 | `MD-IMG-0009` | `MD-IMG-0009` | 4032×3024 | Recruitment | 2.43 | **R-Reject** | Singleton | `EXIF_GPS_COORDINATES`, `HARSH_BACKLIGHT` |
| `C011` | 1 | `MD-IMG-0010` | `MD-IMG-0010` | 4032×3024 | Recruitment | 3.10 | **C-Supporting/Backup** | Singleton | `CANDID_COMMUNITY_FACES`, `EXIF_GPS_COORDINATES` |
| `C012` | 29 | `MD-IMG-0023` *(visual override)* | `MD-IMG-0029` | 4000×1868 | Office | 4.90 | **A-Flagship** | 1× A-Flagship (`MD-IMG-0035`), 1× C-Backup (`0029`), 26× D-Near-Dup | `CLEAN_CORPORATE_SIGNAGE_PUBLIC_HOTLINE` |
| `C013` | 3 | `MD-IMG-0040` | `MD-IMG-0040` | 4000×1868 | Worker Support | 4.48 | **A-Flagship** | 2× D-Near-Duplicate | `CLEAN_NO_THIRD_PARTY_LOGOS`, `WORKER_GROUP_CONSENT_CHECK` |
| `C014` | 6 | `MD-IMG-0043` | `MD-IMG-0043` | 3000×4000 | Office | 3.55 | **C-Supporting/Backup** | 5× D-Near-Duplicate | `CLEAN_CORPORATE_SIGNAGE_PUBLIC_HOTLINE` |
| `C015` | 1 | `MD-IMG-0049` | `MD-IMG-0049` | 3840×2160 | Factory & Industry | 2.65 | **R-Reject** | Singleton | `CASUAL_SELFIE_FRAMING`, `EXIF_GPS_COORDINATES`, `THIRD_PARTY_FACTORY_LOGO_JEILTECH` |
| `C016` | 1 | `MD-IMG-0050` | `MD-IMG-0050` | 3840×2160 | Factory & Industry | 2.65 | **R-Reject** | Singleton | `CASUAL_SELFIE_FRAMING`, `EXIF_GPS_COORDINATES`, `THIRD_PARTY_FACTORY_LOGO_JEILTECH` |
| `C017` | 1 | `MD-IMG-0051` | `MD-IMG-0051` | 3840×2160 | Factory & Industry | 2.98 | **C-Supporting/Backup** | Singleton | `CANDID_UNPOSED_PHONES`, `EXIF_GPS_COORDINATES` |
| `C018` | 1 | `MD-IMG-0052` | `MD-IMG-0052` | 2252×4000 | Corporate Culture | 1.55 | **R-Reject** | Singleton | `BRAND_RISK_CLUTTER_TOBACCO_LIGHTER` |
| `C019` | 1 | `MD-IMG-0053` | `MD-IMG-0053` | 2252×4000 | Corporate Culture | 1.65 | **R-Reject** | Singleton | `BRAND_RISK_TOBACCO_PACK_LIGHTER`, `HEADS_CROPPED_OUT` |
| `C020` | 1 | `MD-IMG-0054` | `MD-IMG-0054` | 1580×3392 | Recruitment | 3.20 | **C-Supporting/Backup** | Singleton | `NARROW_VERTICAL_ASPECT` |
| `C021` | 3 | `MD-IMG-0056` | `MD-IMG-0056` | 3000×4000 | Recruitment | 4.13 | **B-Editorial** | 2× D-Near-Duplicate | `BACKGROUND_BYSTANDERS_BOKEH`, `THIRD_PARTY_FACTORY_LOGO_LUXSHARE_BOKEH` |
| `C022` | 4 | `MD-IMG-0061` | `MD-IMG-0061` | 3000×4000 | Recruitment | 3.78 | **C-Supporting/Backup** | 3× D-Near-Duplicate | `THIRD_PARTY_FACTORY_LOGO_LUXSHARE_BOKEH` |
| `C023` | 2 | `MD-IMG-0063` | `MD-IMG-0063` | 3000×4000 | Recruitment | 3.68 | **C-Supporting/Backup** | 1× D-Near-Duplicate | `THIRD_PARTY_FACTORY_LOGO_LUXSHARE_BOKEH` |
| `C024` | 1 | `MD-IMG-0064` | `MD-IMG-0064` | 3000×4000 | Recruitment | 3.90 | **C-Supporting/Backup** | Singleton | `THIRD_PARTY_FACTORY_LOGO_LUXSHARE_BOKEH` |
| `C025` | 1 | `MD-IMG-0065` | `MD-IMG-0065` | 3000×4000 | Recruitment | 2.65 | **R-Reject** | Singleton | `AWKWARD_EXPRESSION_CROP`, `THIRD_PARTY_FACTORY_LOGO_LUXSHARE_BOKEH` |
| `C026` | 1 | `MD-IMG-0066` | `MD-IMG-0066` | 3000×4000 | Recruitment | 2.65 | **R-Reject** | Singleton | `AWKWARD_MID_SPEECH_EXPRESSION`, `THIRD_PARTY_FACTORY_LOGO_LUXSHARE_BOKEH` |
| `C027` | 3 | `MD-IMG-0068` | `MD-IMG-0068` | 4000×3000 | Corporate Culture | 4.10 | **B-Editorial** | 2× D-Near-Duplicate | `VISIBLE_CASH_BANKNOTES_B2B_TONE_CAUTION` |
| `C028` | 4 | `MD-IMG-0072` | `MD-IMG-0072` | 3000×4000 | Corporate Culture | 3.55 | **C-Supporting/Backup** | 3× D-Near-Duplicate | `VISIBLE_CASH_BANKNOTES_B2B_TONE_CAUTION` |
| `C029` | 2 | `MD-IMG-0075` | `MD-IMG-0075` | 3000×4000 | Corporate Culture | 3.87 | **B-Editorial** | 1× D-Near-Duplicate | `VISIBLE_CASH_BANKNOTES_B2B_TONE_CAUTION` |
| `C030` | 2 | `MD-IMG-0077` | `MD-IMG-0077` | 3000×4000 | Corporate Culture | 3.65 | **C-Supporting/Backup** | 1× D-Near-Duplicate | `VISIBLE_CASH_BANKNOTES_B2B_TONE_CAUTION` |
| `C031` | 2 | `MD-IMG-0079` | `MD-IMG-0079` | 3000×4000 | Corporate Culture | 3.55 | **C-Supporting/Backup** | 1× D-Near-Duplicate | `VISIBLE_CASH_BANKNOTES_B2B_TONE_CAUTION` |
| `C032` | 3 | `MD-IMG-0080` | `MD-IMG-0080` | 3000×4000 | Corporate Culture | 3.55 | **C-Supporting/Backup** | 2× D-Near-Duplicate | `VISIBLE_CASH_BANKNOTES_B2B_TONE_CAUTION` |
| `C033` | 1 | `MD-IMG-0083` | `MD-IMG-0083` | 3000×4000 | Corporate Culture | 3.55 | **C-Supporting/Backup** | Singleton | `VISIBLE_CASH_BANKNOTES_B2B_TONE_CAUTION` |
| `C034` | 4 | `MD-IMG-0087` | `MD-IMG-0087` | 3000×4000 | Corporate Culture | 3.55 | **C-Supporting/Backup** | 3× D-Near-Duplicate | `VISIBLE_CASH_BANKNOTES_B2B_TONE_CAUTION` |
| `C035` | 4 | `MD-IMG-0090` | `MD-IMG-0090` | 3000×4000 | Corporate Culture | 3.87 | **B-Editorial** | 3× D-Near-Duplicate | `VISIBLE_CASH_BANKNOTES_B2B_TONE_CAUTION` |
| `C036` | 5 | `MD-IMG-0095` | `MD-IMG-0095` | 3000×4000 | Corporate Culture | 3.55 | **C-Supporting/Backup** | 4× D-Near-Duplicate | `VISIBLE_CASH_BANKNOTES_B2B_TONE_CAUTION` |
| `C037` | 1 | `MD-IMG-0097` | `MD-IMG-0097` | 1728×3072 | Community | 1.45 | **R-Reject** | Singleton | `EXIF_GPS_COORDINATES`, `NON_CORPORATE_HIGHWAY_TRANSIT` |
| `C038` | 2 | `MD-IMG-0099` | `MD-IMG-0099` | 1728×3072 | Community | 1.45 | **R-Reject** | 1× R-Reject | `EXIF_GPS_COORDINATES`, `NON_CORPORATE_HIGHWAY_TRANSIT` |
| `C039` | 3 | `MD-IMG-0101` | `MD-IMG-0101` | 1728×3072 | Community | 1.45 | **R-Reject** | 2× R-Reject | `EXIF_GPS_COORDINATES`, `NON_CORPORATE_HIGHWAY_TRANSIT` |
| `C040` | 2 | `MD-IMG-0103` | `MD-IMG-0103` | 1728×3072 | Community | 1.45 | **R-Reject** | 1× R-Reject | `EXIF_GPS_COORDINATES`, `NON_CORPORATE_HIGHWAY_TRANSIT` |
| `C041` | 1 | `MD-IMG-0105` | `MD-IMG-0105` | 1728×3072 | Community | 1.45 | **R-Reject** | Singleton | `EXIF_GPS_COORDINATES`, `NON_CORPORATE_HIGHWAY_TRANSIT` |
| `C042` | 1 | `MD-IMG-0106` | `MD-IMG-0106` | 1728×3072 | Community | 1.45 | **R-Reject** | Singleton | `EXIF_GPS_COORDINATES`, `NON_CORPORATE_HIGHWAY_TRANSIT` |
| `C043` | 1 | `MD-IMG-0107` | `MD-IMG-0107` | 1728×3072 | Community | 1.45 | **R-Reject** | Singleton | `EXIF_GPS_COORDINATES`, `NON_CORPORATE_HIGHWAY_TRANSIT` |
| `C044` | 1 | `MD-IMG-0108` | `MD-IMG-0108` | 1728×3072 | Community | 1.45 | **R-Reject** | Singleton | `EXIF_GPS_COORDINATES`, `NON_CORPORATE_HIGHWAY_TRANSIT` |
| `C045` | 1 | `MD-IMG-0109` | `MD-IMG-0109` | 1728×3072 | Community | 1.45 | **R-Reject** | Singleton | `EXIF_GPS_COORDINATES`, `NON_CORPORATE_HIGHWAY_TRANSIT` |
| `C046` | 1 | `MD-IMG-0110` | `MD-IMG-0110` | 1728×3072 | Community | 1.45 | **R-Reject** | Singleton | `EXIF_GPS_COORDINATES`, `NON_CORPORATE_HIGHWAY_TRANSIT` |
| `C047` | 2 | `MD-IMG-0111` | `MD-IMG-0111` | 1728×3072 | Community | 2.60 | **R-Reject** | 1× R-Reject | `EXIF_GPS_COORDINATES`, `UNCONSENTED_MINORS_HIGH_RISK` |
| `C048` | 2 | `MD-IMG-0116` | `MD-IMG-0116` | 4000×1868 | Worker Support | 3.91 | **B-Editorial** | 1× D-Near-Duplicate | `PARTIAL_BYSTANDER_LEFT_EDGE`, `PARTIAL_RECRUITMENT_BOARD_RIGHT_EDGE`, `WORKER_GROUP_CONSENT_CHECK` |
| `C049` | 1 | `MD-IMG-0118` | `MD-IMG-0118` | 4000×1868 | Worker Support | 3.78 | **C-Supporting/Backup** | Singleton | `PARTIAL_BYSTANDER_LEFT_EDGE`, `PARTIAL_RECRUITMENT_BOARD_RIGHT_EDGE` |
| `C050` | 12 | `MD-IMG-0128` | `MD-IMG-0128` | 4000×1868 | Corporate Culture | 4.35 | **A-Flagship** | 11× D-Near-Duplicate | `MINOR_CAKE_BOX_BRAND_BOTTOM_EDGE` |
| `C051` | 8 | `MD-IMG-0137` | `MD-IMG-0137` | 4000×1868 | Corporate Culture | 3.98 | **B-Editorial** | 7× D-Near-Duplicate | `MINOR_RETAIL_BAGS_IN_SOME_BURST_FRAMES` |
| `C052` | 1 | `MD-IMG-0138` | `MD-IMG-0138` | 1868×4000 | Corporate Culture | 3.45 | **C-Supporting/Backup** | Singleton | `NARROW_VERTICAL_ASPECT` |
| `C053` | 1 | `MD-IMG-0139` | `MD-IMG-0139` | 4000×1868 | Corporate Culture | 3.65 | **C-Supporting/Backup** | Singleton | `MINOR_CAKE_BOX_BRAND_BOTTOM_EDGE` |
| `C054` | 4 | `MD-IMG-0143` | `MD-IMG-0143` | 4000×1868 | Corporate Culture | 3.75 | **C-Supporting/Backup** | 3× D-Near-Duplicate | `THIRD_PARTY_RETAIL_LOGO_YODY` |
| `C055` | 8 | `MD-IMG-0150` | `MD-IMG-0150` | 4000×1868 | Corporate Culture | 2.45 | **R-Reject** | 7× R-Reject | `UNPROFESSIONAL_KTV_NEON_SETTING` |
| `C056` | 1 | `MD-IMG-0157` | `MD-IMG-0157` | 16320×12240 | Corporate Culture | 3.85 | **C-Supporting/Backup** | Singleton | `EXCEEDS_PILLOW_178MP_DECOMPRESSION_LIMIT`, `MINOR_BEVERAGE_LABELS_CORNER` |
| `C057` | 3 | `MD-IMG-0158` | `MD-IMG-0158` | 16320×12240 | Corporate Culture | 4.20 | **B-Editorial** | 2× D-Near-Duplicate | `EXCEEDS_PILLOW_178MP_DECOMPRESSION_LIMIT`, `MINOR_BEVERAGE_LABELS_CORNER` |
| `C058` | 3 | `MD-IMG-0163` | `MD-IMG-0163` | 4000×2252 | Corporate Culture | 1.85 | **R-Reject** | 2× R-Reject | `SEVERE_UNDEREXPOSURE`, `UNPROFESSIONAL_KTV_NEON_SETTING` |
| `C059` | 3 | `MD-IMG-0166` | `MD-IMG-0166` | 7728×5152 | Corporate | 4.78 | **A-Flagship** | 2× D-Near-Duplicate | `CLEAN_CORPORATE_EVENT` |
| `C060` | 3 | `MD-IMG-0169` *(visual override)* | `MD-IMG-0167` | 7728×5152 | Corporate | 4.55 | **B-Editorial** | 2× D-Near-Duplicate | `CLEAN_CORPORATE_EVENT` |
| `C061` | 3 | `MD-IMG-0170` | `MD-IMG-0170` | 7728×5152 | Corporate | 5.00 | **A-Flagship** | 2× D-Near-Duplicate | `CLEAN_CORPORATE_EVENT` |
| `C062` | 2 | `MD-IMG-0173` | `MD-IMG-0173` | 7728×5152 | Corporate | 5.00 | **A-Flagship** | 1× D-Near-Duplicate | `CLEAN_CORPORATE_EVENT` |
| `C063` | 17 | `MD-IMG-0175` | `MD-IMG-0175` | 7728×5152 | Events | 4.35 | **B-Editorial** | 16× D-Near-Duplicate | `THIRD_PARTY_PRODUCT_LOGO_TCL_TV` |
| `C064` | 1 | `MD-IMG-0192` | `MD-IMG-0192` | 7728×5152 | Events | 3.90 | **C-Supporting/Backup** | Singleton | `THIRD_PARTY_PRODUCT_LOGO_TCL_TV` |
| `C065` | 1 | `MD-IMG-0193` | `MD-IMG-0193` | 7728×5152 | Events | 3.70 | **R-Reject** | Singleton | `THIRD_PARTY_PRODUCT_LOGO_TCL_TV`, `UNCONSENTED_MINORS_HIGH_RISK` |
| `C066` | 1 | `MD-IMG-0194` | `MD-IMG-0194` | 5152×7728 | Events | 3.80 | **C-Supporting/Backup** | Singleton | `CLEAN_CORPORATE_EVENT` |
| `C067` | 1 | `MD-IMG-0195` | `MD-IMG-0195` | 5152×7728 | Events | 4.45 | **B-Editorial** | Singleton | `CLEAN_CORPORATE_EVENT` |
| `C068` | 1 | `MD-IMG-0196` | `MD-IMG-0196` | 7728×5152 | Events | 3.90 | **C-Supporting/Backup** | Singleton | `THIRD_PARTY_PRODUCT_LOGO_TCL_TV` |
| `C069` | 1 | `MD-IMG-0119` | `MD-IMG-0119` | 2560×1180 | Recruitment | 3.10 | **C-Supporting/Backup** | Singleton | `CANDID_COMMUNITY_FACES`, `NO_MINH_DUC_LOGO_VISIBLE` |
| `C070` | 1 | `MD-IMG-0120` | `MD-IMG-0120` | 2560×1920 | Recruitment | 4.03 | **B-Editorial** | Singleton | `INFANT_BACK_ONLY_LEFT_EDGE`, `REAR_ANGLE_PRIVACY_SAFE_NO_FRONTAL_FACES` |
| `C071` | 1 | `MD-IMG-0121` | `MD-IMG-0121` | 2560×1920 | Recruitment | 2.50 | **R-Reject** | Singleton | `SUPERSEDED_BY_CLEAN_MD_IMG_0120`, `TIMEMARK_WATERMARK_OVERLAY` |
| `C072` | 4 | `MD-IMG-0199` | `MD-IMG-0199` | 3000×4000 | Corporate Culture | 2.59 | **R-Reject** | 3× R-Reject | `BRAND_SAFETY_INAPPROPRIATE_TEXT_CRITICAL` |

## 8. Privacy, Copyright, Brand Safety & Pipeline Remediation Checklist

1. **Mandatory EXIF GPS Stripping (30 Files):** All 24 `DJI / PP-101` images (`FILE ĐI TT LÀO CAI`: 19, `Ảnh tập thể` root: 2, `Jeil Tech/Máy 2`: 3) and all 6 `Apple / iPhone 14 Pro Max` images (`Ảnh tập thể` root `MD-IMG-0005..0010`) contain embedded GPS latitude/longitude coordinates. Every web export pipeline MUST run `exif_transpose` followed by complete metadata stripping (`exif=b''`).
2. **200MP DecompressionBomb Pipeline Handling (4 Files):** `MD-IMG-0157..0160` (`16320×12240`, 199.76 MP, ~22.5 MB each) exceed Pillow's default `178.96 MP` safety ceiling. Downscale to ≤ `2400 px` max edge in an isolated pre-processing step before CMS/build ingestion.
3. **Personal Contact PII on Physical Standees (`MD-IMG-0122`):** Both left and right recruitment standees display legible recruiter phone numbers and a personal contact name at the bottom edge. Crop or blur standee contact footers before any public use, AND obtain clearance for third-party FDI partner logos on the projection screen.
4. **Third-Party Trademarks & Factory Signage:** Clear or crop/blur before public placement: `LUXSHAREICT` background bokeh (`MD-IMG-0056..0066`), `JEIL-TECH VINA` exterior sign (`MD-IMG-0049..0050`, rejected), `TCL Google TV` box (`MD-IMG-0175`, `0192`, `0196`), `yody` bags (`MD-IMG-0140..0143`), `THU HƯƠNG` bakery box (`MD-IMG-0128` bottom crop).
5. **Unconsented Minors Quarantine (8 Images):** Hard-block `MD-IMG-0001`, `0002`, `0111..0115` (rural highland children) and `MD-IMG-0193` (child on gala stage) from all public web surfaces unless verifiable written parental consent is recorded by PO.
6. **Brand-Safety Hard Rejects (17 Images):** Permanently exclude `MD-IMG-0197..0200` (`Ảnh chơi game` — inappropriate riddle card), `MD-IMG-0052..0053` (`CCN 30.7` — tobacco pack/lighter clutter), and `MD-IMG-0149..0156`, `0161..0163` (`Sinh nhật` — dark neon KTV rooms).
7. **Reconciliation vs. Sprint 1 (`v16-photo-audit.csv`):** Sprint 1 flagged 11 non-restricted `select` + 5 restricted `select` (from `ảnh thẻ nhân viên`). R2-B strictly excludes all 43 restricted personnel images, rejects unsafe/unreviewed scenes (`Ảnh chơi game`, KTV, minors, Timemark), upgrades verified 40MP Fujifilm X-T5 & HQ storefront leaders (`MD-IMG-0170`, `0173`, `0166`, `0023`, `0035`, `0040`, `0128`, `MD-BRAND-0001`), and adds clear remediation gates for all 13 `B-Editorial` candidates.
