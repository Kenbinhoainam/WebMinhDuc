# PUB-REF-PLAN-01 · 03 — Content and asset governance (sanitized)

> **Privacy boundary.** The original legal dossier, company profile PDF, photo originals, contact sheets, Drive identifiers, original filenames, the asset crosswalk (`MDV-PH-xx` ↔ source file) and the claim evidence with page references are held **privately**, outside every git repository, by the planner. This document carries only corporate-public facts, sanitized asset IDs, crops and decisions. No personal data, ID numbers, signatures or portrait names appear here (`BLOCKED_PRIVACY` respected).

## 1. Sources inspected (2026-12-04)

| Source | Observed contents | Status |
|---|---|---|
| Legal dossier folder | 11 PNG pages: business registration, labour-leasing licence, employment-service licence, deposit confirmations, a name-change confirmation | READ. Pages containing personal data are marked RESTRICTED and are not reproduced. |
| Company profile (PDF; the "profile" and "profile text" links resolve to the same file) | 13 pages | READ (text extraction plus page renders) |
| Official photography folder | **20 JPG** (the brief expected about 27; the folder content has changed) | READ. Every image was visually inspected; contact sheets were produced privately. |

## 2. Verified company facts (sanitized)

| Fact | Value | Evidence class |
|---|---|---|
| Legal name | CÔNG TY TNHH NHÂN LỰC MINH ĐỨC VINA | Registration certificate |
| English name | "Minh Duc Vina Human Resources Co., Ltd" is a **presentation name** used in the profile, not the registered one. Use it in the EN locale only as a descriptive translation. | Profile |
| Former name | CÔNG TY TNHH MD 668 VINA (the Live social URL `md668.com.vn` is consistent with it) | Name-change confirmation |
| Tax / enterprise code | 2400877085 (already on Live) | Registration |
| Founding | Profile: "since 2016, more than 9 years". Current legal entity first registered **2019**. → **BLK-CLAIM-01** | Conflict |
| Head office | TDP Phúc Long, phường Nếnh, Bắc Ninh (matches the Live footer) | Registration |
| Licences | Labour sub-leasing licence (Bắc Ninh PPC, valid 36 months from 01/2026); employment-service licence (reissued 06/2025, valid to 10/2027); statutory deposits made for both | Licences |
| Main business lines | VSIC 7830 labour supply and management; 7820 temporary labour; 7810 employment placement | Registration |
| Slogans | "Nhân lực là tài sản" (on logo); "Kết nối việc làm – kiến tạo tương lai" (already on the hero end card); "Giải pháp nhân lực linh hoạt – Uy tín đồng hành doanh nghiệp"; service tenet "Nhanh – Đủ – Đúng – Chất lượng" | Profile |
| Vision | To become the most trusted strategic partner in labour supply for large corporations and enterprises nationwide | Profile p.6 |
| Mission | Clients: quality, timely labour and flexible HR solutions. Workers: accompany, listen, help improve their lives. Society: a civilised, modern labour market and career guidance. | Profile p.6 |
| Core values | Tận tâm · Chuyên nghiệp · Năng động · Đồng hành · Bền vững | Profile p.6 |
| Commitments | Legal and labour-law compliance; full worker entitlements; correct quantity and quality; fast supply | Profile p.12 |
| Capability statements | 1,000–2,000 workers per month; contracts of 500–2,000 workers; "more than 30 strategic partners in the North"; process Tuyển chọn → Đào tạo → Quản lý → Báo cáo; in-house HRM system | Profile (not independently verified) |
| Branches | Listed inconsistently across profile pages → **BLK-CLAIM-04**. Live footer offices (Phúc Long, Rùa Vàng, KCN Đông Mai) stay unchanged. | Conflict |
| Contact | 5–6 different phone numbers and two emails across sources → **BLK-CONTACT-01**. Live `company.ts` values stay unchanged. | Conflict |
| Services not described in the profile | Headhunt, tuyển sinh, setup cơ cấu & phần mềm. These remain as approved prototype services (v1.2 sitemap); no new claims are added about them. | Gap |
| Brand | Circular "md" monogram, red upper and navy lower; wordmark "MINH ĐỨC" + "Nhân lực là tài sản"; palette navy, blue, red accent, white; uniform white polo with blue/red trim | Profile, photos |

## 3. Homepage claims register

| Claim (PO-requested copy) | Status | Publication rule |
|---|---|---|
| 10 năm+ — Kinh nghiệm | PARTIALLY SUPPORTED (2016 per profile vs 2019 registration) | Preview allowed; release needs a PO wording decision (for example "Từ 2016" or "9+ năm") or evidence |
| 500+ — Doanh nghiệp đồng hành | UNSUPPORTED ("30+ strategic partners"; "500" in the profile is a contract head-count range) | Preview allowed; release blocked |
| 03 — Chi nhánh | PARTIALLY SUPPORTED (count 3 stated, list inconsistent) | Preview allowed; release needs the branch list |
| 10.000+ — Đối tác & Khách hàng | UNSUPPORTED | Preview allowed; release blocked |
| Licences (About proof list) | SUPPORTED | Allowed |
| Process Tuyển chọn → Đào tạo → Quản lý → Báo cáo | SUPPORTED (profile) | Allowed |
| "Nhanh – Đủ – Đúng" (About H2) | SUPPORTED (profile tenet) | Allowed |

**Documented alternative values**, if the PO prefers verified copy at release (no redesign needed: same card component):

- "Từ 2016 — Hành trình phát triển"
- "30+ — Đối tác chiến lược"
- "1.000+ — Lao động cung ứng mỗi tháng"
- "03 — Chi nhánh" (after the list is resolved)

## 4. Photo inventory and art direction

### 4.1 Inventory (20 images; scores 1–5)

| ID | px | Category | Subject (no names) | Sharp | Light | Comp | Colour | Brand | Crop | Overall | Desk / Mob |
|---|---|---|---|---|---|---|---|---|---|---|---|
| MDV-PH-01 | 2560×1920 | Recruitment | Candidates/workers lined up on an industrial-park road | 4 | 3 | 3 | 3 | 2 | 4 | 3 | Y/Y |
| MDV-PH-02 | 1920×2560 | Employee support | Staff and worker holding cash | 3 | 3 | 3 | 3 | 2 | 2 | 2 | **Rejected** (misleading/sensitive) |
| MDV-PH-03 | 2560×1920 | Recruitment | Candidates filling forms in a factory canteen | 4 | 4 | 3 | 3 | 2 | 4 | 3 | Y/Y |
| MDV-PH-04 | 2560×1920 | Recruitment | Uniformed staff guiding candidates in a factory canteen | 4 | 4 | 4 | 3 | 4 | 4 | 4 | Y/Y |
| MDV-PH-05 | 2560×1196 | Corporate team | Full team in uniform before the illuminated "MINH ĐỨC VINA" office signage | 3 | 3 | 4 | 4 | 5 | 3 | **4** | Y/Y |
| MDV-PH-06 | 2560×1196 | Corporate team / infrastructure | Alternate frame of PH-05 | 3 | 3 | 4 | 4 | 5 | 3 | 4 | Y/Y |
| MDV-PH-07/08 | 1920×2560 | Field | Staff group at a factory gate (near-duplicates) | 4 | 3 | 2 | 3 | 2 | 3 | 2 | N/Y |
| MDV-PH-09 | 1920×2560 | Field | Variant blocked by an umbrella | 3 | 3 | 2 | 3 | 2 | 2 | 1 | **Rejected** |
| MDV-PH-10 | 1920×2560 | Office | Team at the meeting table, logo wall (portrait) | 4 | 3 | 3 | 3 | 5 | 3 | 3 | N/Y |
| MDV-PH-11 | 2560×1920 | Office | Team at the meeting table, logo wall (landscape) | 4 | 3 | 4 | 3 | 5 | 4 | **4** | Y/Y |
| MDV-PH-12/14 | 2560×1920 | Office | Near-duplicates of PH-11 | 4 | 3 | 3 | 3 | 5 | 3 | 3 | Backup |
| MDV-PH-13/15 | 1920×2560 | Office | Closer portrait variants | 4 | 3 | 4 | 3 | 5 | 3 | 3–4 | N/Y |
| MDV-PH-16 | 2560×1196 | Events | Exam-season support activity at a high school gate (2025) | 3 | 3 | 4 | 3 | 3 | 3 | 3 | **Excluded** (possible minors) |
| MDV-PH-17 | 2560×1706 | Partnerships | Team at an education/study-abroad partner office | 4 | 4 | 4 | 4 | 3 | 4 | 3 | **Gated** (partner brand) |
| MDV-PH-18/19 | 1280×960 / 960×1280 | Events | Company trip group photo (low resolution) | 3 | 4 | 3–4 | 4 | 2 | 2–3 | 2 | Small cards only |
| MDV-PH-20 | 2560×1935 | Events | Company trip at a Hạ Long landmark (pre-filtered) | 4 | 4 | 4 | 3 | 2 | 4 | 3 | Y/Y |

**Categories with no authentic image:** leadership portraits, industrial operations on the line, awards and recognition, signing or partnership ceremonies. **No images are fabricated or AI-generated for these.**

**Privacy flags:**

- Every image contains identifiable people → **BLK-CONSENT-01**.
- PH-03 and PH-04 were taken inside client premises.
- PH-05, PH-06 and PH-16 were upscaled and denoised at source: **do not sharpen**.
- PH-05 and PH-06 show the office phone number on signage, which must be blurred in derivatives used for contact backgrounds.
- PH-01 shows a third-party logo at the right edge; crop it out.

### 4.2 Asset-to-section mapping

| Slot | Asset | Deliverables (AVIF + WebP) | Focal (x %, y %) | Crop direction | Grade (truthful) |
|---|---|---|---|---|---|
| About panorama | **MDV-PH-05** | 21:9 at 1320w and 1920w (max; source limit); 16:9 at 1024w; 4:3 at 780w and 390w | 52, 68 | Horizontal band around the group, keeping the full signage | Shadows +10, contrast +5, no sharpening |
| Stat 1 hover | MDV-PH-11 | 640×340 (1.88:1) | 55, 48 | Drop the cable and desk strip at the bottom | Contrast +12, warmth +3, remove green cast |
| Stat 2 hover | MDV-PH-04 | 640×340 | 68, 55 | Staff and candidate interaction | Neutral WB, exposure +5 |
| Stat 3 hover | MDV-PH-06 | 640×340 | 50, 30 | Signage band | As PH-05 |
| Stat 4 hover | MDV-PH-03 | 640×340 | 55, 60 | Candidates | Neutral WB |
| Solution 2 (Cho thuê lao động) | **MDV-PH-01** | 4:5 at 420w/840w; 0.75 at 320w/640w | 50, 62 | Remove sky and road; crop the third-party logo at the right | Exposure +5, contrast +8 |
| Solutions 1, 3, 4, 5 | Existing published assets (`field-team`, `business-team`, `admissions-seminar`, `learning-space`) | Re-derive 4:5 at 420w/840w | per existing | — | — |
| Contact panel background | **MDV-PH-06** | 16:9 at 1600w and 960w; 3:4 at 780w (mobile top) | 70, 45 | Keep the building on the right (the gradient covers the left); **blur the phone number** | Desaturate 10–15 % under the navy gradient |
| Hero poster | Existing film frame (t = 1 s) | AVIF/WebP 1024w and 640w | — | Same frame | None |
| News | Existing article images | Overlay 636w/1272w; side 312w/624w; thumb 160w | per existing | — | — |
| Video thumbs | Existing `video-library` thumbnails and posters | 16:9 at 630w; 16:10 at 176w/352w | — | — | — |
| Footer | None | — | — | Compact footer has no imagery | — |

**Candidates held back:**

- MDV-PH-03 as the news lead image (consent and client permission).
- MDV-PH-17 for Solution 4 (partner brand and relationship confirmation).
- MDV-PH-14 tight laptop crop for Solution 5 (weak relevance; PO opt-in only).
- MDV-PH-20 for an event story (no matching article exists, so it would not be used to fabricate an event).

### 4.3 Asset pipeline rules (Gemini)

1. The planner provides the cleared source files for the IDs above **out of band** (a private handoff, not git). Gemini commits **only the optimized derivatives** under `public/assets/minhduc-pub/` with names `<slot>-<id-lowercase>-<w>.<ext>`, for example `about-panorama-mdv-ph-05-1320.avif`.
2. Original files are never committed. EXIF/GPS is stripped (`-strip`). No identity metadata.
3. Every derivative is recorded in `src/media-manifest.json` with `{id, slot, width, height, bytes, format, focal, provenance:"MDV-PH-xx", consent:"pending"|"cleared"}`. The provenance value is the **sanitized ID only**.
4. If the out-of-band files are unavailable to Gemini, report `BLOCKED_ASSET_HANDOFF` for those slots and keep the existing Live images in place. Do not substitute stock or AI imagery.
5. Size ceilings:

   | Asset | Ceiling (AVIF) |
   |---|---|
   | Panorama 1320w | ≤ 110 KB |
   | Panorama 780w | ≤ 55 KB |
   | Solution card 420w | ≤ 35 KB |
   | Stat hover | ≤ 28 KB |
   | Contact background 1600w | ≤ 120 KB |
   | Contact background 960w | ≤ 60 KB |

   WebP fallbacks may be up to 1.4× these ceilings.

## 5. Customer marks

The 12 names from the PO publication list are rendered as **typographic marks** ([05 §5.2](05-homepage-section-blueprints.md#52-content-po-publication-list-names-exactly-as-given)).

- No logo files are created, traced, downloaded or hotlinked.
- The existing `foxconn.svg` and `luxshare.svg` stay unused on the homepage until BLK-LOGO-01 is cleared.
- The marks that are no longer shown on the homepage (Samsung, TACU, the Glovitech mark) remain on any other page that uses them today. Removing them elsewhere is out of scope.

## 6. Prohibited content

- No HR2B assets, mirrors, copy or scripts. The legacy `mirror/` and `hr2b-intro.mp4` are candidates for removal from the artifact ([07 §3.3](07-performance-engineering-plan.md#33-loading-sequence-replaces-attach-on-mount)).
- No Minh Đức Corp news content or media. Minh Đức Corp is a separate group; only its layout is referenced.
- No unverified addresses, phones or social profiles.
- No reproduction of legal documents, organisation-chart portraits or ID data, including in any e-brochure viewer.
