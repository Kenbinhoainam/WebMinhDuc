# MinhDucWeb Task R2 (Issue #47) — Media Optimization Pipeline & CMS Media Library Architecture

- **Phases Covered:** Phase 5 (Responsive Media Optimization & Delivery Pipeline) + Phase 6 (CMS Media Library Architecture)
- **Author:** R2-D (Responsive Media Engineer & CMS Media Library Architect)
- **Date (UTC):** `2026-11-30`
- **Repository Baseline:** `main@0ae3b3e` (strictly read-only research & engineering specification; zero edits to `src/`, `public/`, `scripts/`, and zero binary derivatives created)
- **Companion Spec:** [`RESPONSIVE-CROP-PLAN.md`](./RESPONSIVE-CROP-PLAN.md) (44-slot breakpoint, trim, aspect-ratio & focal-point spec)
- **Governance & Privacy Gate:** **PUBLIC-SAFE DELIVERABLE.** Zero raw Google Drive/Sheets URLs, zero Drive file/folder IDs, zero personal PII, and zero legacy HR2B mirror assets. Original source files remain **immutable** outside the web repo; derivatives enter `public/` **only** after written rights confirmation and a dedicated writer receipt.

---

# Part A — Phase 5: Responsive Media Optimization, Compression & Delivery Pipeline

## 1. Dual-Format & Compression Specification

The current pipeline (`scripts/optimize-media.mjs` & `scripts/prepare-minhduc-v16-media.mjs`) generates **WebP only** (`0` AVIF files in `public/`), omits metadata stripping in `optimize-media.mjs`, and lacks `<picture>` support. The target production pipeline introduces **AVIF primary + WebP fallback** across all photographic slots:

| Asset Archetype | Primary Format & Encoder Params | Fallback Format & Encoder Params | Vector / Special Rule | Expected Savings vs Current WebP |
| --- | --- | --- | --- | --- |
| **Hero / Photo Mastheads / Group Photos** (`MD-IMG-0023`, `0170`, `0173`, `0035`, `0040`, etc.) | **AVIF** (`q=52`, `effort=5` [speed 4–6], chroma `4:2:0`, 8-bit sRGB) | **WebP** (`q=80`, `effort=6`, `smartSubsample=true`) | Strip all EXIF/IPTC/XMP/GPS; apply `pre_export_crop_pct` first | **30–45%** smaller than current `q=80` WebP |
| **Editorial Cards / Gallery Thumbs** (`360w–1280w`) | **AVIF** (`q=50`, `effort=5`, `4:2:0`) | **WebP** (`q=78`, `effort=6`) | Sharpen lightly post-downscale (`sigma=0.4`) to keep faces crisp at `360w–640w` | **35–48%** smaller than current WebP |
| **Executive & Recruiter Portraits** (`4:5`, `3:4`, `1:1`) | **AVIF** (`q=55`, `effort=4`, `4:2:0`) | **WebP** (`q=82`, `effort=6`) | Slightly higher quality preserves skin tones & uniform logos | **25–38%** smaller + crisp 2× Retina fidelity |
| **Official Brand Emblem** (`MD-BRAND-0001` → `REPO-BRAND-LOGO-TRANS`) | **Vector SVG** (minified via SVGO, `< 12 KB`) | **Lossy/Near-lossless Transparent WebP** (`q=90`, `alphaQuality=95`) + PNG fallback | Zero glow halo (PO Decision v16); derive `192w`, `384w`, `768w` | Eliminates `248.6 KB` orphaned PNG & 2× softness |
| **Partner Marks** (`REPO-PARTNER-LOGOS`) | **SVG** (`samsung`, `foxconn`, `luxshare`) | **Transparent WebP** (`glovitech` `272×78`, `tacu` `162×40`) | Delete orphan `public/partners/luxshare.webp` (`8.3 KB`) | Cleaner vector rendering + zero distortion |
| **OpenGraph / Social Share (`og:image`)** | **JPEG** (`mozjpeg q=82`, progressive, `1200×630`) | N/A (`og:image` requires universal crawler compatibility — Zalo, Facebook, LinkedIn, Slack) | Static `1.91:1` export (`<= 120 KB`) | Guaranteed preview rendering across all platforms |
| **Corporate Video** (`HomeHero` & `HomeVideoGallery`) | **H.264 MP4** (`yuv420p`, `+faststart`, AAC) + **VP9 WebM** (Opus `64k`) | Poster image (`AVIF` + `WebP`) | Keep full `132.13s` content/audio (PO v14/v16); coordinate with **Task R3** on optional adaptive SD/mobile rendition (`720p`/`480p` target `<= 8–10 MiB`) | Preserves `preload="none"`, `prefers-reduced-motion` & `Save-Data` gating |

---

## 2. Standardized Responsive Width Ladder (Fixing Coarse Tiers & Soft Portraits)

Currently, `src/media-manifest.json` uses only `[480, 960, 1600]` for photos and a **single `[480]` width** for all 4 leadership portraits (`minhduc-r2/leader-*.webp`). The target pipeline standardizes **five archetype ladders** (never upscaling above trimmed master width):

| Slot Archetype | Target Widths (`w` descriptors) | Applies To (Slot IDs) | Defect Solved |
| --- | --- | --- | --- |
| **Hero & Full-Bleed Photo Masthead (`100vw`)** | `480, 768, 1024, 1440, 1920` | `P0-01`, `P0-02`, `P0-05` (masthead), `P0-06` (masthead), `P0-10` | Eliminates `1024w` upscaling on desktop Hero poster (`P0-01`) and `1600w` upscaling on `1920px+` photo mastheads; adds `768w`/`1440w` steps to stop mobile Retina (`390×2`) from jumping straight to `960w`/`1600w`. |
| **Split Masthead, Cards, Editorial & Gallery** | `360, 640, 960, 1280` | `P0-05..09` (cards), `P0-11`, `P0-12`, `AB-02..07`, `H-06`, `H-07` (featured), `JB-01..03`, `JB-06A`, `JB-07`, `NW-01`, `NW-02`, `EV-02..03`, `PT-01`, `CT-01` | Eliminates over-fetching `1600w` (`240–558 KB`) into `380–680px` containers; adds `360w`/`640w` for mobile & 3-col desktop cards. |
| **Portraits & Circular Avatars (`4:5`, `3:4`, `1:1`)** | `240, 480, 720, 960` | `P0-04`, `LD-01..04` (post-shoot), `SV-03`, `JB-06B`, portrait `NW-02` | **Fixes blurry single-width `480w` leadership portraits** on 2× DPR mobile (`440px` CSS → `880px` physical) & tablet 2-col (`460px` CSS → `920px` physical). |
| **Video Playlist & Small Sidebar Thumbs** | `160, 320` | `H-07` (5 playlist thumbs), `NW-02` (`74×56px` related sidebar) | Keeps micro-thumbnails `<= 8 KB` AVIF / `<= 12 KB` WebP. |
| **Brand Logo Emblem** | SVG + `192, 384, 768` | `P0-03` (Header, Footer, Hero end-screen) | Razor-sharp on 1×, 2×, and 3× Retina displays. |

---

## 3. `media-manifest.json`, `src/media.ts` & JSX Runtime Integration

### 3.1 Verified Manifest & Runtime Fixes Required in Implementation Phase
1. **Purge 27 Legacy HR2B Mirror Entries:** Removes `~15.5 KB` of dead HR2B JSON from `src/media-manifest.json` (currently `53` entries = `27` HR2B + `26` Minh Đức), shrinking client JS parse overhead immediately.
2. **Fix 14 Manifest Dimension Mismatches:** Currently all `6` `minhduc-v16` + `8` `minhduc-v18` entries record raw camera dimensions (e.g., `7728×5152`, `4000×1868`) instead of the delivered web derivative's actual dimensions (`1600×1066`, `1600×748`). The new manifest stores **delivered master `width`/`height`** (matching aspect ratio cleanly) while keeping raw camera dimensions inside CMS metadata only.
3. **Register All 12 Bypassed Active Images:** Brings `HomeHero` poster (`P0-01`), `flagship-atrium` (`P0-02`), transparent logo (`P0-03`), all 5 `HomeVideoGallery` posters (`H-07`), and upgraded Service Card assets into `src/media-manifest.json` so **zero** active photographic `<img>` bypasses responsive `srcset`.

### 3.2 Upgraded `src/media-manifest.json` Schema (AVIF + WebP + Focal Point)
```json
{
  "/WebMinhDuc/assets/r2/md-img-0023-wide.webp": {
    "assetId": "MD-IMG-0023",
    "width": 1920,
    "height": 1080,
    "focalPoint": { "x": 46, "y": 48 },
    "avif": [
      { "width": 480,  "src": "/WebMinhDuc/assets/r2/md-img-0023-wide-480.avif",  "bytes": 14200 },
      { "width": 768,  "src": "/WebMinhDuc/assets/r2/md-img-0023-wide-768.avif",  "bytes": 28400 },
      { "width": 1024, "src": "/WebMinhDuc/assets/r2/md-img-0023-wide-1024.avif", "bytes": 46100 },
      { "width": 1440, "src": "/WebMinhDuc/assets/r2/md-img-0023-wide-1440.avif", "bytes": 74500 },
      { "width": 1920, "src": "/WebMinhDuc/assets/r2/md-img-0023-wide-1920.avif", "bytes": 108000 }
    ],
    "webp": [
      { "width": 480,  "src": "/WebMinhDuc/assets/r2/md-img-0023-wide-480.webp",  "bytes": 21800 },
      { "width": 768,  "src": "/WebMinhDuc/assets/r2/md-img-0023-wide-768.webp",  "bytes": 44200 },
      { "width": 1024, "src": "/WebMinhDuc/assets/r2/md-img-0023-wide-1024.webp", "bytes": 71000 },
      { "width": 1440, "src": "/WebMinhDuc/assets/r2/md-img-0023-wide-1440.webp", "bytes": 118000 },
      { "width": 1920, "src": "/WebMinhDuc/assets/r2/md-img-0023-wide-1920.webp", "bytes": 164000 }
    ]
  }
}
```

### 3.3 `<picture>` Integration with `src/i18n-runtime/jsx-runtime.tsx`
- Keep `Intrinsic` in `src/i18n-runtime/jsx-runtime.tsx` backward-compatible for plain `<img>` tags: when a manifest entry contains `avif[]`, wrap the `RecoverableImage` inside `<picture><source type="image/avif" srcSet={avifSet} sizes={sizes} /><img ... /></picture>` automatically (except when `<img>` is already inside an explicit art-directed `<picture>`).
- For art-directed slots (`P0-05`, `P0-11`, `P0-12`, `AB-06`, `AB-07C`, `H-06`, `NW-02`), introduce a lightweight `<ResponsivePicture assetId="..." artDirection={{ mobile: 'card43', desktop: 'wide' }} sizes="..." priority={...} />` helper in `src/media.ts` that emits `<source media="(max-width: 600px)" type="image/avif">`, `<source media="(max-width: 600px)" type="image/webp">`, `<source type="image/avif">`, and fallback `<img srcSet={...}>` with automatic `object-position` from `focalPoint`.
- **Standardized `sizes` Templates:**
  - Full-bleed Hero / Photo Masthead: `100vw`
  - Split Masthead (`7fr/12fr`, max `1240px`): `(max-width: 767px) calc(100vw - 40px), (max-width: 1279px) 56vw, 680px`
  - 3-Col Service / Archive Card: `(max-width: 600px) calc(100vw - 40px), (max-width: 1023px) 46vw, (max-width: 1439px) 30vw, 430px`
  - 4-Col Leadership Card (`4:5`): `(max-width: 480px) calc(100vw - 40px), (max-width: 1023px) 46vw, (max-width: 1439px) 23vw, 295px`
  - Home About Circle (`1:1`): `(max-width: 600px) 72vw, (max-width: 1023px) 38vw, 420px`

---

## 4. LCP Discovery & Loading Priority Matrix (All 11 Page Targets)

> **Golden Rule:** Exactly **ONE** above-the-fold LCP image per route receives `loading="eager" fetchPriority="high" decoding="sync"` **and** a prerendered `<link rel="preload" as="image" type="image/avif" imagesrcset="..." imagesizes="..." fetchpriority="high">` in `scripts/prerender.mjs`. **Every other image** (including carousels, galleries, partner logos, footers, and hero end-screen logo) MUST use `loading="lazy" decoding="async"`.

| Route | Single Designated LCP Image | Required `<img>` Attributes | Prerender `<head>` Preload (`scripts/prerender.mjs`) | Verified Bug Fixes in `main@0ae3b3e` |
| --- | --- | --- | --- | --- |
| `/` (Home) | `HomeHero` poster (`P0-01`, `MD-IMG-0023`) | `loading="eager" fetchPriority="high" decoding="sync"` | Upgrade existing `/` preload to include `type="image/avif" imagesrcset="..." imagesizes="100vw"` | Fix `PartnerLogo.tsx:17` (`loading="eager"` → `lazy`); keep `HomeHero` video `preload="none"` |
| `/about-us` (`#profile`) | Photo Masthead (`P0-10`, `MD-IMG-0023`) | `loading="eager" fetchPriority="high" decoding="sync"` | **ADD** `<link rel="preload" as="image" imagesrcset imagesizes="100vw">` | Keep History, Leaders, Team, Activities, Partners all `loading="lazy"` |
| `/services` & `/services/:slug` | Photo Masthead (`P0-05..09`) | `loading="eager" fetchPriority="high" decoding="sync"` | **ADD** per-slug masthead `<link rel="preload">` | Keep 5 Service Cards & Labor-Supply side portrait `loading="lazy"` |
| `/jobs` & `/saved-jobs` | Above-the-fold `.jobs-event-photo` (`JB-03`, `REPO-VID-STILL-WORKERS-HALL`) | **`loading="eager" fetchPriority="high" decoding="sync"`** | **ADD** desktop `(min-width: 768px)` `<link rel="preload">` for `JB-03` | **FIX LCP BUG in `src/JobsPages.tsx:381`** (currently `loading="lazy"` on above-the-fold photo!) |
| `/jobs/:slug` | Text H1 (no hero image) | N/A | None (zero image preload needed) | Keeps Apply CTA instant |
| `/careers` | Split Masthead (`P0-12`, `MD-IMG-0173`) | `loading="eager" fetchPriority="high" decoding="sync"` | **ADD** `<link rel="preload">` for `P0-12` | **FIX SEVERE PERF BUG in `src/CareersSections.tsx:243`:** change all 9–11 below-the-fold gallery items from `loading="eager"` → **`loading="lazy"`** (reclaims `~1.1+ MB` competing with LCP!) |
| `/education` & `/education/:slug` | Split Masthead (`P0-08`, `REPO-AI-LEARNING`) | `loading="eager" fetchPriority="high" decoding="sync"` | **ADD** `<link rel="preload">` on `/education` & `Chính quy` routes | Text-only `Từ xa` routes skip preload |
| `/news` | Split Masthead (`NW-01`, `MD-IMG-0023`) | `loading="eager" fetchPriority="high" decoding="sync"` | **ADD** `<link rel="preload">` for `NW-01` | Change `FeaturedNews` slide 0 (`EditorialPages.tsx:92`) from `eagerImage={i===0}` to `lazy` (below fold on mobile/laptop) |
| `/news/:slug` | Article Cover (`ArticlePhoto cover=true`, `NW-02`) | `loading="eager"` + **ADD `fetchPriority="high" decoding="sync"`** | **ADD** per-article cover `<link rel="preload">` | **FIX LCP BUG in `src/EditorialPages.tsx:176`** (currently omits `fetchPriority="high"`) |
| `/events` & `/events/:slug` | Split Masthead on `/events` (`P0-12`, `MD-IMG-0173`) | `loading="eager" fetchPriority="high" decoding="sync"` | **ADD** `<link rel="preload">` on `/events` | Keep `/events/:slug` gallery (`EV-03A`, `EV-03B`) `loading="lazy"` |
| `/partners` | Split Masthead (`PT-01`, `REPO-AI-CAMPUS`) | `loading="eager" fetchPriority="high" decoding="sync"` | **ADD** `<link rel="preload">` for `PT-01` | Fix `PartnerLogo.tsx:17` (`loading="eager"` → `lazy`) |
| `/contact` & `/consultation` | Text H1 + CSS accent (`CT-01`, `MD-IMG-0035`) | N/A (CSS background) | Optional desktop preload for `CT-01` `960w` | Keep `/consultation` zero-image fast form |

---

## 5. Pre-Processing, Privacy Safety & Derivative Governance Pipeline

### 5.1 Mandatory 5-Stage Ingestion & Build Flow (Zero Raw Originals in Repo)
1. **Immutable Original Preservation:** Source files (`MD-IMG-*`, `MD-BRAND-0001`, corporate video master) remain untouched in private archival storage. Originals are **NEVER** overwritten and **NEVER** committed into `public/`.
2. **Rights & Writer Receipt Gate (Hard Blocker):** No asset derivative may enter `public/` or `src/media-manifest.json` until:
   - `rightsStatus` is cleared (`APPROVED_PROTOTYPE` for Preview-First staging; written consent / partner clearance / redaction verified for Production), **AND**
   - A scoped **Writer Receipt** records: `asset_id`, `original_sha256`, `pre_export_crop_pct`, `redaction_applied`, `rights_confirmation_ref`, and generated derivative `sha256` hashes.
   - Any file from restricted personnel folders (`ảnh thẻ nhân viên`, e.g., `MD-LEAD-0001` until written consent + relocation) or `R-Reject` / `HR2B mirror` is **hard-blocked** by path/hash deny-list.
3. **DecompressionBomb-Safe Pre-Downscale (4× 200MP Samsung Hazard):**
   - R2-B identified **4 files** exceeding Pillow's `178.95 MP` `DecompressionBombError` limit (`MD-IMG-0157`..`MD-IMG-0160`, `16320×12240` = `199.76 MP`; curated `MD-IMG-0158` is `21.71 MB`).
   - Ingestion MUST run **sequential streaming decode** (`sharp(src, { limitInputPixels: 250_000_000, sequentialRead: true })` with `concurrency(1)` for `> 50 MP` inputs) to downscale safely to a `<= 2400px` wide working buffer before cropping & multi-width encoding, preventing OOM kills in CI/workers.
4. **EXIF Orientation Baking + Complete Metadata Scrubbing (30 GPS & 56 Rotated Files Hazard):**
   - R2-B identified **30 Drive photos** carrying embedded GPS coordinates and **56 files** with non-upright EXIF orientation (including curated **`MD-IMG-0056`** orientation `6` and **`MD-IMG-0195`** orientation `8`).
   - Pipeline order is **strictly:** `(1) Auto-rotate pixels upright via sharp().rotate()` → `(2) Apply exact pre_export_crop_pct & redactions` → `(3) Resize to width ladder` → `(4) Encode AVIF & WebP WITHOUT .withMetadata()` (equivalent to `ffmpeg -map_metadata -1`) → `(5) Assert 0 EXIF/GPS/IPTC/XMP tags via post-export verifier`.
5. **Reproducible CI / Local Toolchain Specification:**
   - **Verified VM Reality:** The current container has `node` and Python `Pillow` (WebP only), but lacks `ffmpeg`, `ffprobe`, `cwebp`, `avifenc`, `sharp`, and `pillow-avif-plugin`.
   - **Recommended Production Build Toolchain:** Standardize image derivative generation on **pinned Node `sharp` (`^0.34.x`, bundled `libvips` + `libaom` AVIF + `libwebp`)** in a dedicated offline/CI script (`scripts/build-r2-media.mjs`), eliminating OS-dependent `ffmpeg` binary drift. Keep `ffmpeg` only for video verification (`scripts/verify-minhduc-media.mjs`).
   - **CI Verification Gates (extend `scripts/audit-local-assets.mjs` & `scripts/verify-minhduc-media.mjs`):**
     - Fail build if ANY file under `public/` contains EXIF/GPS tags.
     - Fail build if ANY path contains `mirror/` or `hr2b`.
     - Fail build if ANY raster image in `public/assets/` exceeds per-tier byte ceiling (`> 180 KB` WebP / `> 120 KB` AVIF for `<=1920w` photos) or has `manifest w×h ≠ actual disk w×h`.
     - Fail build if any active `<img>` in prerendered `dist/**/*.html` lacks `width`, `height`, or `alt`.

---

## 6. Per-Page Asset Weight Budgets & Quantified Repo Savings

### 6.1 Immediate Repo Bloat Reclamation (Verified in R2-D Baseline Audit)
| Category | Files Removed | Bytes Reclaimed | % of Current `public/` (`93.47 MiB`) |
| --- | ---: | ---: | ---: |
| Legacy HR2B mirror (`public/mirror/` + `public/optimized/mirror/`) | **143** | `30,817,673 B` (**29.39 MiB**) | **31.4%** |
| Orphaned legacy hero MP4s (`public/optimized/hero-*.mp4` × 3) | **3** | `7,045,082 B` (**6.72 MiB**) | **7.2%** |
| Other orphaned non-mirror files (`hero-poster.jpg`, `minh-duc-about`, `logo-transparent.png`, unused stills, `luxshare.webp`, 8 `optimized/assets/*`) | **14** | `1,085,363 B` (**1.04 MiB**) | **1.1%** |
| Generic stock `editorial/*` purged (`business-team.webp`, `admissions-seminar.webp`) | **2** | `98,442 B` (**0.09 MiB**) | **0.1%** |
| **Total Reclaimed Bloat** | **162 files** | **`39,046,560 B` (`37.24 MiB`)** | **39.8% reduction** |

### 6.2 Strict Per-Page Image & Media Budgets (Core Web Vitals Guardrails)

| Page / Route | LCP Image Budget (AVIF / WebP) | Above-the-Fold Image Budget | Full-Page Image Budget (Mobile `390px@2×` / Desktop `1440px`) | Video & Data-Saver Rule |
| --- | --- | --- | --- | --- |
| **Global Hard Ceilings** | **`<= 120 KB` AVIF / `<= 180 KB` WebP** | **`<= 250 KB`** | **`<= 650 KB` Mobile / `<= 1,100 KB` Desktop** | Video `preload="none"`; zero video bytes fetched on `prefers-reduced-motion` or `Save-Data` / `2g` |
| `/` (Home) | `<= 95 KB` AVIF / `<= 145 KB` WebP (`P0-01`) | `<= 160 KB` (Poster + SVG logo) | `<= 580 KB` Mobile / `<= 980 KB` Desktop (lazy below-fold cards, news, video thumbs, partners) | Hero MP4 (`18.84 MiB`) streams on-demand after IntersectionObserver; R3 target: add `<= 8 MiB` mobile rendition |
| `/about-us` (`#profile`) | `<= 110 KB` AVIF / `<= 165 KB` WebP (`P0-10`) | `<= 160 KB` | `<= 620 KB` Mobile / `<= 1,050 KB` Desktop (history, 4 leaders, team, 4 activities lazy) | N/A |
| `/services` & `/services/:slug` | `<= 100 KB` AVIF / `<= 150 KB` WebP | `<= 160 KB` | `<= 420 KB` Mobile / `<= 720 KB` Desktop | N/A |
| `/jobs` & `/saved-jobs` | `<= 75 KB` AVIF / `<= 110 KB` WebP (`JB-03`) | `<= 140 KB` | `<= 320 KB` Mobile / `<= 520 KB` Desktop | N/A |
| `/careers` | `<= 105 KB` AVIF / `<= 155 KB` WebP (`P0-12`) | `<= 160 KB` | `<= 550 KB` Mobile / `<= 920 KB` Desktop *(after fixing `loading="eager"` → `lazy` on 9 gallery items!)* | Lightbox `1280w` loads strictly on user click |
| `/education` & `/education/:slug` | `<= 90 KB` AVIF / `<= 135 KB` WebP (`P0-08`) | `<= 140 KB` | `<= 180 KB` Mobile / `<= 280 KB` Desktop | N/A |
| `/news` & `/news/:slug` | `<= 95 KB` AVIF / `<= 145 KB` WebP (`NW-01`/`NW-02`) | `<= 160 KB` | `<= 450 KB` Mobile / `<= 750 KB` Desktop | N/A |
| `/events` & `/events/:slug` | `<= 105 KB` AVIF / `<= 155 KB` WebP (`P0-12`) | `<= 160 KB` | `<= 350 KB` Mobile / `<= 580 KB` Desktop | N/A |
| `/partners` & `/contact` | `<= 85 KB` AVIF / `<= 130 KB` WebP | `<= 140 KB` | `<= 220 KB` Mobile / `<= 360 KB` Desktop | Maps `<iframe>` on `/contact` remains `loading="lazy"` |

---

# Part B — Phase 6: CMS Media Library Architecture (Current Prototype vs. Proposed Production CMS)

## 7. Explicit Boundary: Current Prototype CMS vs. Proposed Production CMS

> **Architectural Distinction:** The current repository implements a **client-side, in-memory prototype** (`src/admin-demo/MediaPanel.tsx`, `src/cms-demo-types.ts`, `src/cms-demo-seeds.ts`, `src/cms-demo-store.ts`, `src/cms-public.ts`) designed solely for browser review sessions. Production launch requires a persistent, rights-governed, multilingual Media Asset Management (MAM) layer.

| Dimension | CURRENT Prototype CMS (`main@0ae3b3e`) | PROPOSED Production CMS Media Library |
| --- | --- | --- |
| **Storage & Persistence** | Volatile JS module state (`let snapshot = seed`); lost on page reload or `resetCmsSession()`; zero upload/storage API | Private S3/R2 bucket for immutable originals + CDN bucket for public AVIF/WebP derivatives + PostgreSQL/CMS metadata store with immutable audit log |
| **Catalog Scope** | **25** pre-seeded WebPs (`21` company + `4` illustration; `0` HR2B); misses hero poster, atrium BG, logo, 5 videos, 4 video posters, 10 thumbs, 5 partner marks | Unified catalog covering **all** site images, brand vectors, partner marks, video assets, and OpenGraph exports across all 11 page targets |
| **Schema Fields** | **7 fields only:** `id`, `src`, `origin`, `width`, `height`, `defaultAlt`, `defaultCaption` | Full **12-group contract** (§8 below): `id`, `category`, `tags[]`, `dates`, `source` (opaque ref), 5-locale `altText` & `caption`, `usage[]`, `dimensions` + `variants[]` + `focalPoint` + `cropBoxes`, `rightsStatus`, `publicationStatus`, `exifScrubbed` |
| **Taxonomy & Search** | Binary `origin` dropdown (`company` \| `illustration`) + plain substring search (case-insensitive, **not** Vietnamese diacritic-folded) | 12-category taxonomy + `tags[]` + orientation/rights/status/locale-completeness facets + accent-insensitive Vietnamese full-text search (matching `JobsPages.tsx` NFD folding) |
| **Multilingual Support (`5` Locales)** | Vietnamese-only `defaultAlt` & `defaultCaption` (all 25 captions seeded `""`) | Native 5-locale (`vi`, `en`, `zh-Hans`, `ko`, `ja`) `altText` & `caption` with per-locale translation status (`missing` \| `draft` \| `approved`) |
| **Dimensions & Framing** | Copies `media-manifest.json` dims (shows camera `7728×5152` on `1600w` files!); no focal point or safe crop | Separates immutable `original` dims from generated `variants[]` (`format`, `width`, `height`, `bytes`, `sha256`); interactive `focalPoint {x, y}` picker + per-ratio safe crop previews (`16:9`, `3:2`, `4:3`, `4:5`, `1:1`) |
| **Usage Tracking & Delete Safety** | Scans ONLY CMS `article` entities in current session (`usageMap`) | Cross-entity placement graph (`PageSlot`, `Article`, `Job`, `Education`, `ServiceBlock`, `Event`, `Partner`, `SeoOg`) with **hard delete/revoke block** until replacements are assigned |
| **Rights, Privacy & EXIF** | Zero rights fields, zero consent tracking, zero EXIF/PII workflow, zero publication gate | Mandatory `rightsStatus`, `writerReceiptId`, `consentExpiry`, automated EXIF/GPS scrub + 200MP streaming resize + PII/redaction checklist before transitioning out of `quarantined` |
| **AI Conceptual Disclosure** | Good baseline: `AI_ILLUSTRATION_NOTICE` badge & modal note on 4 illustrations | Enforced at schema + render level: `source.kind === 'ai_conceptual'` automatically locks non-real disclosure caption & prevents removal by editors (PO Decision v16) |

---

## 8. Proposed Production `MediaAsset` Data Schema (TypeScript Contract)

```ts
export type CmsLocale = 'vi' | 'en' | 'zh-Hans' | 'ko' | 'ja';

export type MediaCategory =
  | 'corporate'          // HQ storefront, full-company formal scale
  | 'leadership'         // Executive & branch director portraits
  | 'office'             // Interior desks, meetings, workflow boards
  | 'factory_industry'   // Industrial parks, factory bays, EHS
  | 'recruitment'        // Job fairs, recruiters, dossier intake
  | 'worker_support'     // Worker briefings, Tet gifts, onboarding care
  | 'education'          // College/vocational admissions & classrooms
  | 'events'             // Annual galas, seminars, ceremonies
  | 'corporate_culture'  // Birthdays, team lunches, celebrations
  | 'community'          // CSR, local outreach
  | 'partners'           // PO-confirmed partner brand marks
  | 'brand_assets';      // Official Minh Đức Vina emblems & lockups

export type MediaSourceKind =
  | 'company_real'       // Real Minh Đức photograph
  | 'video_still'        // Frame pulled from approved company video
  | 'ai_conceptual'      // Conceptual AI architecture (mandatory disclosure)
  | 'brand_official'     // Official corporate emblem/mark
  | 'partner_logo';      // PO-confirmed third-party partner mark

export type RightsStatus =
  | 'approved_public'                // Cleared for public production web & social
  | 'approved_prototype_only'        // Cleared for Preview-First staging; needs final prod signoff
  | 'conditional_redaction'          // Requires pre-export crop/blur before publication
  | 'conditional_consent'            // Pending written subject/worker/executive media release
  | 'conditional_partner_clearance'  // Pending partner logo clearance or bokeh softening
  | 'quarantined_pii'                // Restricted personnel / unredacted PII — BLOCKED
  | 'rejected';                      // Failed quality/brand/safety audit — BLOCKED

export type PublicationStatus =
  | 'ingested'      // Uploaded to private vault; awaiting automated hygiene
  | 'quarantined'   // Failed EXIF/PII/rights check or awaiting redaction
  | 'in_review'     // Hygiene passed; awaiting Brand/Legal Reviewer approval
  | 'approved'      // Derivatives built & ready for CMS picker
  | 'published'     // Actively bound to >= 1 live public route/entity
  | 'archived'      // Retired from picker; retained for historical revisions
  | 'revoked';      // Emergency takedown; triggers CDN purge & fallback swap

export type LocalizedText = {
  text: string;
  status: 'missing' | 'draft' | 'approved';
  updatedAt?: string;
  reviewedBy?: string;
};

export type CropBoxPct = { left: number; top: number; right: number; bottom: number };

export type MediaVariant = {
  profile: 'wide' | 'card32' | 'card43' | 'square' | 'portrait45' | 'portrait34' | 'og' | 'thumb' | 'vector';
  format: 'avif' | 'webp' | 'jpeg' | 'png' | 'svg';
  width: number;
  height: number;
  bytes: number;
  src: string;        // Content-hashed public CDN/repo path
  sha256: string;
};

export type MediaUsageRef = {
  entityType: 'page_slot' | 'article' | 'job' | 'education' | 'service_block' | 'event' | 'partner' | 'video_poster' | 'seo_og';
  entityId: string;   // e.g. 'P0-01', 'doc-thong-tin-thu-nhap-va-ca-lam'
  route: string;      // e.g. '/', '/about-us#activities'
  field: string;      // e.g. 'masthead', 'cover', 'inline[0]'
  state: 'draft' | 'published';
};

export type ProductionMediaAsset = {
  id: string;                       // Deterministic ID: 'MD-IMG-0023', 'MD-BRAND-0001'
  mediaType: 'image' | 'video';
  category: MediaCategory;
  tags: string[];                   // e.g. ['bac-ninh', 'hq-sign', 'uniform', 'group-16']
  capturedDate: string | null;      // ISO-8601 date from EXIF/shoot log (e.g. '2026-04-28')
  uploadedDate: string;             // ISO-8601 timestamp
  updatedAt: string;

  source: {
    kind: MediaSourceKind;
    privateArchiveRef: string;      // Opaque vault key e.g. 'vault://r2/originals/MD-IMG-0023' (NEVER a public Drive URL!)
    originalSha256: string;
    credit?: string;                // Internal shoot/photographer label (non-PII)
    requiresAiDisclosure: boolean;  // Hard-true when kind === 'ai_conceptual'
  };

  altText: Record<CmsLocale, LocalizedText>;
  caption: Record<CmsLocale, LocalizedText>;

  dimensions: {
    originalWidth: number;
    originalHeight: number;
    originalBytes: number;
    originalMegapixels: number;
    exifOrientationBaked: boolean;  // True after upright rotation normalization
    exifAndGpsScrubbed: boolean;    // Must be true before leaving 'ingested'
    focalPoint: { x: number; y: number }; // 0..100% normalized
    preExportCropPct: CropBoxPct | null;
    cropOverrides?: Partial<Record<'21:9' | '16:9' | '3:2' | '4:3' | '1:1' | '4:5' | '3:4', CropBoxPct>>;
    variants: MediaVariant[];
  };

  rights: {
    status: RightsStatus;
    writerReceiptId: string | null; // Required before derivatives enter public repo/CDN
    redactionNotes?: string;
    consentRefId?: string;          // Opaque legal record ID (no personal PII)
    expiresAt?: string | null;      // Triggers 30-day renewal alert before expiry
    reviewedBy?: string;
    reviewedAt?: string;
  };

  publicationStatus: PublicationStatus;
  usage: MediaUsageRef[];
};
```

---

## 9. Editorial Workflow, Security Guardrails & Phased Rollout Roadmap

### 9.1 Ingestion-to-Publish Workflow & RBAC
```text
[Upload to Private Vault]
   │  (Contributor / Editor)
   ▼
[Automated Hygiene Worker] ──► Block HR2B/restricted hashes; sequential downscale >50MP (200MP safe);
   │                           bake EXIF orientation; strip 100% EXIF/GPS/IPTC/XMP; compute SHA-256
   ▼
[Quarantined / In Review]  ──► Brand/Legal Reviewer verifies: zero unredacted PII/standees,
   │                           partner logo clearance, consent record, AI disclosure flag,
   │                           focal point & safe crop boxes, VI+EN(+ZH/KO/JA) alt text
   ▼
[Approved + Writer Receipt]──► Deterministic sharp worker emits AVIF + WebP width ladder & updates manifest
   │
   ▼
[Published in CMS Picker]  ──► Bound to page slots / articles; protected from deletion while usage.length > 0
```

### 9.2 Mandatory Editorial & Technical Guardrails
1. **RBAC Separation:**
   - **Contributor:** Upload to private vault, enter draft VI alt/caption & tags, propose focal point. Cannot approve rights or publish.
   - **Editor:** Attach `approved`/`published` assets to articles/jobs/education/pages, edit per-article alt/caption snapshots, preview responsive crops across 5 breakpoints.
   - **Brand / Legal Reviewer:** Apply pre-export redaction/crop boxes, transition `rights.status` & `publicationStatus` (`in_review` → `approved` or `revoked`), issue `writerReceiptId`.
   - **Admin:** Manage partner mark allow-list, revoke compromised assets (auto-swaps to designated fallback + purges CDN).
2. **Hard Publish Gates:**
   - **Alt-Text Gate:** Publish button disabled unless `altText.vi.text` is non-empty (and warns/blocks non-VI locale publication if target locale alt text is `missing` unless explicit VI fallback banner is enabled).
   - **Rights & Redaction Gate:** Assets in `quarantined_pii`, `conditional_redaction`, `conditional_consent`, or `rejected` are hidden from the public-production picker (Preview-First staging allows `approved_prototype_only` with clear watermark/status pill in CMS).
   - **AI Disclosure Lock:** Any asset with `source.requiresAiDisclosure === true` injects an immutable conceptual-illustration badge in CMS and appends truthful non-real disclosure in public captions per PO Decision v16.
   - **HR2B & Restricted-Folder Blocklist:** Automated SHA-256 + path blocklist rejects re-upload of any purged HR2B mirror asset or unconsented restricted personnel photo (`ảnh thẻ nhân viên`).

### 9.3 Phased Delivery Roadmap (Preview-First Compliant)
- **Phase W1 (Preview Prototype — Immediate Post-R2 Signoff):**
  - Purge 143 HR2B mirror files + 17 orphans + 2 generic stock files (`37.24 MiB` reclaimed).
  - Run deterministic `sharp` derivative pipeline for the **13 P0 slots** + P1 clean assets after PO rights confirmation & writer receipt; generate AVIF + WebP ladders and clean `src/media-manifest.json`.
  - Apply CSS/HTML/LCP fixes (`CareersSections.tsx:243`, `JobsPages.tsx:381`, `PartnerLogo.tsx:17`, `EditorialPages.tsx:176`, `masthead-photography.css`, `hero-media.css`, `prerender.mjs`).
  - Upgrade prototype `src/admin-demo/MediaPanel.tsx` UI to display new curated catalog (~25–30 clean assets), `category`, `rightsStatus`, `focalPoint` preview, and accent-insensitive Vietnamese search (clearly labeled as prototype session demo).
  - Deploy integrated Public + CMS build to **Preview Website** for PO verification (never auto-pushing to Live).
- **Phase W2–W3 (Production Shoots & R3 Video Integration):**
  - Ingest Unified 4-Leader Studio Shoot (`LD-01..04`, clearing `LD-02` written consent + replacing 3 blurry video crops with `>=1600×2000` portraits and `240/480/720/960w` ladders).
  - Coordinate with Task R3 for `1080p` corporate video stills, adaptive mobile video rendition, and `trường lào cai quảng ninh` education frames.
  - Complete remaining production shoots (Factory Interior/EHS, B2B Office Consultation, Partner MOU).
- **Phase W4–W5 (Production CMS Backend & Multi-Locale Parity):**
  - Migrate from volatile in-memory `cms-demo-store.ts` to persistent backend CMS + private original object storage + public CDN + async `sharp` ingestion queue + RBAC + full 5-locale `altText`/`caption` approval workflow.
