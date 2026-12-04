# Photo, Logo & Claim Clearance Summary (`PUB-REF-EXEC-01`)

**Scope Reference:** Master Review §05.B, Issue #63 Privacy Tracker  
**Branch:** `feat/pub-ref-exec-01`

---

## 1. Publication Safety & Privacy Controls

Per Master Review §05.B (**NOINDEX IS NOT ACCESS CONTROL**):
- **Out-of-band company photography (`BLK-CONSENT-01` / `BLOCKED_ASSET_HANDOFF`):** No unreleased Drive originals, client-site photographs, personal data, signatures, org charts, or legal dossier scans were committed to git or pushed to any remote/Preview endpoint.
- **No fabricated partner marks (`BLK-LOGO-01`):** No partner SVG/PNG logos were guessed, traced, downloaded from external sites, or fabricated for CTTV, Ducar, or any other listed entity.
- **No HR2B / Minh Đức Corp assets or endpoints:** Zero external CSS, images, videos, or `mailto:`/`https://` form endpoints from external reference sites exist in source or built HTML. Four unused legacy video files were deleted.
- **Visible illustrative claim labeling (`BLK-CLAIM-01`..`04`):** All 4 Homepage About statistics carry `data-claim="unverified"` AND display a visible localized disclaimer note (`.pub-stats-note`) across `vi`, `en`, `zh`, `ko`, and `ja`.
- **Contact & Legal baseline preserved (`BLK-CONTACT-01`):** Official footer/contact details in `src/company.ts`, routes, and F01–F06 synthetic session receipts remain intact with `0` outgoing external submissions.

---

## 2. Authorized Media Derivatives (`public/assets/minhduc-pub/`)

All **38** responsive AVIF and WebP derivatives tracked in [`src/pub-media-manifest.json`](../../../src/pub-media-manifest.json) (`1,843,859 B` total) were generated strictly from existing PO-authorized Live website images and video poster stills (`exifStripped: true`):

| Source Asset (Authorized Live Baseline) | Intrinsic (`W×H`) | Derivatives (`avif` + `webp`) | Subtotal Bytes | Homepage / Section Assignment |
| --- | --- | --- | ---: | --- |
| `/WebMinhDuc/assets/minhduc-poster-1s.webp` | `1024×576` | `hero-poster-640`, `hero-poster-1024` (4 files) | `82,040 B` | Hero poster `LCP` & `<link rel="preload" as="image">` |
| `/WebMinhDuc/assets/minhduc-v18/about-team.webp` | `1600×748` | `about-team-640`, `about-team-1024`, `about-team-1600` (6 files) | `586,253 B` | Documentary Panorama `#about` & Stat 1 card backdrop |
| `/WebMinhDuc/assets/minhduc-v18/field-team.webp` | `1600×900` | `field-team-640`, `field-team-1024` (4 files) | `148,208 B` | Stat 2 card backdrop & Solutions Card 1 (`labor-supply`) |
| `/WebMinhDuc/assets/minhduc-meeting-10s.webp` | `1024×576` | `meeting-10s-640`, `meeting-10s-1024` (4 files) | `135,591 B` | Stat 3 card backdrop |
| `/WebMinhDuc/assets/minhduc-v16/team-yearend.webp` | `1200×900` | `team-yearend-640`, `team-yearend-1024` (4 files) | `248,731 B` | Stat 4 card backdrop |
| `/WebMinhDuc/assets/minhduc-v18/industrial-campus.webp` | `1600×900` | `industrial-campus-640`, `industrial-campus-1024` (4 files) | `203,133 B` | Shared conceptual backdrop for Solutions Card 2 (`labor-leasing`) & Contact F02 panel (until cleared company facility photos are supplied) |
| `/WebMinhDuc/assets/editorial/business-team.webp` | `960×780` | `business-team-640`, `business-team-960` (4 files) | `177,308 B` | Solutions Card 3 (`recruitment`) |
| `/WebMinhDuc/assets/editorial/admissions-seminar.webp` | `960×785` | `admissions-seminar-640`, `admissions-seminar-960` (4 files) | `83,784 B` | Solutions Card 4 (`college-admissions`) |
| `/WebMinhDuc/assets/minhduc-v18/learning-space.webp` | `1600×900` | `learning-space-640`, `learning-space-1024` (4 files) | `178,811 B` | Solutions Card 5 (`hr-consulting`) |

---

## 3. Partner Network Rendering (`BLK-LOGO-01`)

- Implemented in [`src/PartnersGrid.tsx`](../../../src/PartnersGrid.tsx) and [`src/partners.ts`](../../../src/partners.ts) (`homePartners`).
- Displays the **12** PO-specified enterprise entries as clean typographic Inter cards in a static 6×2 desktop / 3×4 tablet / 2×6 mobile grid with **`0` `<img>` tags, `0` `<svg>` marks, `0` fabricated relationships, and `0` `requestAnimationFrame` motion**.

---

## 4. Verification Scans Executed

1. **EXIF & Metadata Scan:** Python Pillow check over all **38/38** files in `public/assets/minhduc-pub/**` confirmed **`exif_len = 0`** and **`0` camera/GPS/XMP tags (`bad_keys: []`)**.
2. **Diff Privacy Scan (`git diff 5588a517..HEAD`):** `0` occurrences of out-of-band photo tokens, Drive URLs, external reference endpoints, or secrets.
3. **Production Release Blockers Remaining Before Live Publication:**
   - **`BLK-CONSENT-01` / `BLOCKED_ASSET_HANDOFF`:** Signed portrait/location clearances and final private delivery of replacement photography for About/Solutions/Contact before removing temporary shared conceptual imagery (`industrial-campus`).
   - **`BLK-CLAIM-01`..`04`:** Official PO verification of company years (`10+`), partner count (`500+`), northern branch count (`03`), and placements figure (`10.000+`) prior to removing `.pub-stats-note` / `data-claim="unverified"`.
   - **`BLK-LOGO-01`:** Partner logo brand usage authorization before replacing typographic tiles with graphic marks.
   - **`BLK-CONTACT-01`:** Final PO sign-off on consolidated public office addresses & contact lines in `src/company.ts`.
