# MinhDucWeb Task R2 (Issue #47) — Page-Asset Mapping (Before vs. After) & Legacy Disposition

- **Phase:** Phase 4 — Route-by-Route Page-Asset Mapping (R2-C)
- **Date (UTC):** `2026-11-30`
- **Baseline:** `main@0ae3b3e` (exact repository asset audit from R2-D + visual curation from R2-B/R2-C)
- **Scope:** All **11 required page targets**, all **15 seeded News articles**, all **25 current CMS catalog images**, both **generic stock `editorial/*` images**, all **27 legacy HR2B mirror manifest entries (143 files)**, and **17 orphaned non-mirror assets** (including legacy `hero-poster.jpg`).
- **Governance & Privacy Gate:** **PUBLIC-SAFE DELIVERABLE.** Zero raw Drive/Sheets URLs, zero Drive file/folder IDs, zero PII, and zero application code edits.

---

## 1. Executive Transition Summary

| Action Type | Slot / Asset Count | Key Visual & Governance Impact |
|---|---:|---|
| **Replace Generic Stock (`REPLACE_STOCK`)** | **2 assets** (2 service cards) | Purges `editorial/business-team.webp` (generic cafe stock) and `editorial/admissions-seminar.webp` (generic microphone stock) completely from `src/` & `public/`. |
| **Upgrade Real Photo (`UPGRADE`)** | **22 active slots** | Replaces soft `576p` plant-obstructed `minhduc-poster-1s.webp`, mid-motion `yearend-celebration.webp`, dim village-hall `community-meeting.webp` (`MD-IMG-0005`), casual phone-break `field-team.webp` (`MD-IMG-0051`), clipped-sign 545 KB `contact-team.webp` (`MD-IMG-0043`), and Yody-branded `birthday-gifts.webp` (`MD-IMG-0143`) with verified `A-Flagship` (`4.35–5.00`) and clean `B-Editorial` masters. |
| **Redact / Remediate Before Use (`REDACT_BEFORE_USE`)** | **7 curated assets** (`0128`, `0158`, `0116`, `0003`, `0120`, `0122`, `0056`) + **`0175`** (demoted archive) | Strips/crops personal recruiter phone numbers & name on `MD-IMG-0122` standees (and demotes it from unredacted slots until cleared), trims far-left infant-back margin on `MD-IMG-0120` (`L 12%`), crops bakery/beverage/bystander edges (`0128`, `0158`, `0116`), blurs local village hotline (`0003`), and softens/clears `LUXSHAREICT` bokeh (`0056`). |
| **Keep Verified Asset (`KEEP`)** | **12 slots** | Retains PO-mandated `flagship-atrium.webp` + pixel-extracted transparent logo (v16), honestly labeled conceptual `industrial-campus.webp` & `learning-space.webp`, crisp `MD-IMG-0023` HQ portrait, authentic corporate video stills (`meeting-10s`, `working-60s`, `worker-gatherings`, `office-meeting`), and 5 listed partner marks (prototype only pending `PO-R2-08`). |
| **Gap — Needs Corporate Shoot (`GAP_NEEDS_PHOTOSHOOT`)** | **4 critical gaps** | Leadership 4 executive portraits (`/about-us#leadership`), real Factory Interior / EHS onboarding, Education classrooms (plus R3 32-video frame pull from `trường lào cai quảng ninh`), and B2B Partner MOU / Office consultation. |
| **Delete Legacy HR2B & Orphans (`DELETE_LEGACY`)** | **160 legacy/orphan files (`37.14 MiB`)** + **2 stock purges (`0.09 MiB`)** = **162 files (`37.24 MiB`)** | Removes all **143 HR2B mirror files** (`29.39 MiB`, 27 manifest entries + 2 dead TS exports), **17 orphaned non-mirror files** (`7.75 MiB`, including unrelated traffic-intersection `hero-poster.jpg`, 3 unused `hero-*.mp4`, `luxshare.webp`, and 8 unused `optimized/assets/` files), plus the **2 purged generic stock `editorial/*` files** (`0.09 MiB`) = **`37.24 MiB` (`39.8%` of `public/`)**. |

---

## 2. Route-by-Route Before / After Mapping (All 11 Page Targets)

### Target 1 & Target 2 — Trang chủ (`/`) & Hero Poster (`/`)

**Visual Storytelling Arc (Top → Bottom):**
1. **Immediate First Paint (Hero Poster → 132.13s Film → Light Architectural End-Screen):** Opens with crisp real Minh Đức Vina HQ & 16 uniformed staff (`MD-IMG-0023`) instead of a blurry potted-plant wall → plays full authentic 132.13s company film (no loop) → resolves to bright blue/white conceptual atrium (`flagship-atrium`) + crisp transparent emblem + slogan + 2 balanced B2B/Candidate CTAs.
2. **Who We Are (`#about`):** Warm welcoming 8-person uniformed HQ portrait (`MD-IMG-0035`) paired with 4 animated metrics (`1200+`, `80+`, `15+`, `95%`) and direct CTA to `/about-us#profile`.
3. **5 Comprehensive Workforce Solutions:** Five visually distinct cards alternating authentic Minh Đức field/office teamwork (`MD-IMG-0040`, `working-60s`, `meeting-10s`) with crisp blue/white conceptual architecture (`industrial-campus`, `learning-space`) — ZERO generic stock!
4. **Credibility & Action (`Partners` → `B2B Contact Form`):** Verified 5-partner strip leads cleanly into B2B inquiry form (`F01`).
5. **Living Proof (`HomeNews` → `HomeVideoGallery`):** High-trust editorial guides + full corporate film and chaptered excerpts close the page with authentic human energy.

| Route & Slot | Current Asset (`main@0ae3b3e`) | Proposed Flagship R2 Asset | Action | Rationale & Engineering Note |
|---|---|---|---|---|
| `/` — Hero Poster (`HomeHero.tsx:198`) | `assets/minhduc-poster-1s.webp` (`1024×576`, unmanifested) | **`MD-IMG-0023`** (`1920×1080` 16:9 crop, `46% 48%`)<br>*(Fallback: `MD-IMG-0170`)* | **UPGRADE (P0)** | Eliminates blurry plant leaf, fluorescent glare, light switch & 576p upscaling. Emit `<link rel="preload">` with AVIF/WebP `imagesrcset`. Coordinate with R3 if 1080p film master yields a cleaner opening frame. |
| `/` — Hero End-Screen BG (`hero-media.css:16-17`) | `assets/minhduc-v16/flagship-atrium{,-960}.webp` (unmanifested, root-relative CSS URL) | **`REPO-AI-ATRIUM`** (`flagship-atrium` AVIF + WebP tiers) | **KEEP + FIX PATH (P0)** | Per PO v16. Add to `media-manifest.json`, keep honest conceptual metadata, fix `/WebMinhDuc/` subpath CSS hazard. |
| `/` — Hero End-Screen Logo (`HomeHero.tsx:224`) | `assets/minh-duc-logo-transparent.webp` (`384×274`, unmanifested) | **`REPO-BRAND-LOGO-TRANS`** (upgrade to SVG + 2× `768×548` from `MD-BRAND-0001`) | **KEEP + UPGRADE MASTER (P0)** | Eliminates softness on 2×/3× displays; zero glow halo per PO v16. |
| `/` — Home About Circle (`Home.tsx:52`) | `assets/minhduc-v16/recruitment-field.webp` (`MD-IMG-0056`, Luxshare bokeh) | **`MD-IMG-0035`** (right 12% cropped, `1:1` `46% 52%`) | **UPGRADE (P0)** | Removes third-party `LUXSHAREICT` bokeh & squatting bystanders from homepage above-the-fold scroll. |
| `/` — Service Card 1 (`labor-supply`) | `assets/minhduc-v18/field-team.webp` (`MD-IMG-0051`, phone break) | **`MD-IMG-0040`** (`1.03:1`, `42% 46%`) | **UPGRADE (P0)** | Replaces candid phone break + 20L water jug with smiling Minh Đức coordinators & factory workers. |
| `/` — Service Card 2 (`labor-leasing`) | `assets/minhduc-v18/industrial-campus.webp` | **`REPO-AI-CAMPUS`** (`1.03:1`, `66% 52%`) | **KEEP + GAP (P0)** | Honest conceptual blue/white factory exterior; future swap after client-cleared Factory Shoot. |
| `/` — Service Card 3 (`recruitment`) | `assets/editorial/business-team.webp` (generic cafe stock, unmanifested) | **`REPO-VID-STILL-WORKING`** (`1.03:1`, `50% 42%`) | **REPLACE_STOCK + GAP (P0)** | Purges unrelated SE-Asian cafe stock; interim real Minh Đức consulting frame until Production Office Shoot. |
| `/` — Service Card 4 (`college-admissions`) | `assets/editorial/admissions-seminar.webp` (generic mic stock, unmanifested) | **`REPO-AI-LEARNING`** (`1.03:1`, `58% 54%`) | **REPLACE_STOCK + GAP (P0)** | Purges cliché microphone stock; aligns visually with `/education` until R3 32-video stills / Education Shoot. |
| `/` — Service Card 5 (`hr-consulting`) | `assets/minhduc-v18/learning-space.webp` (mismatched duplicate of Education) | **`REPO-VID-STILL-MEETING`** (`1.03:1`, `58% 46%`) | **UPGRADE + GAP (P0)** | Real Minh Đức office team working at computers & planning board; future swap after Office/ERP Shoot. |
| `/` — Home Partners Strip (`Home.tsx:97`) | 5 marks (`samsung`, `foxconn`, `luxshare`, `glovitech`, `tacu`, `loading="eager"`) | **`REPO-PARTNER-LOGOS`** (`loading="lazy"`, true dimensions) | **KEEP + FIX PERF (P1)** | Remove orphan `luxshare.webp`; switch below-the-fold logos to `loading="lazy"`. |
| `/` — Home News Lead & 3 Desks (`HomeEditorial.tsx`) | `working-60s`, `community-meeting`, `yearend-celebration`, `field-team` | **`MD-IMG-0040`**, **`MD-IMG-0023`**, **`MD-IMG-0170`**, **`MD-IMG-0128`** | **UPGRADE (P1)** | Automatically inherits upgraded article covers from `editorial-data.ts` (see Target 9). |
| `/` — Home Video Gallery (`HomeVideoGallery.tsx`) | `minhduc-poster-1s.webp` (`company-film`), `team-photo-story.webp` (`field-team`), 3 excerpt posters (all unmanifested) | **`MD-IMG-0023`** (`company-film`), **`MD-IMG-0040`** (`photo-story`), keep 3 synced excerpt posters (`leadership`, `office-meeting`, `worker-gatherings`) | **UPGRADE (P1)** | Fixes soft poster & water-jug photo-story cover; register all 5 posters in `media-manifest.json`. |

---

### Target 3, Target 4 & Target 5 — Giới thiệu (`/about-us`), Hồ sơ năng lực (`/about-us#profile`) & Lãnh đạo (`/about-us#leadership`)

**Visual Storytelling Arc (Top → Bottom):**
Real HQ storefront & legal entity proof (`MD-IMG-0023`) → Capability Profile (`#profile`, PO Decision v24, `/e-brochure` redirects here) → Authentic 3-stage History evolution (`meeting-10s` → `working-60s` → `worker-gatherings`) → Verified Partner Strip (`#partners`) → Executive & Branch Leadership (`#leadership` — flagged for unified studio shoot!) → On-site Field Team (`MD-IMG-0040`) → Cohesive 4-photo Collective Activities (`MD-IMG-0170`, `0173`, `0128`, `0116`) → Clean typographic Milestones (`#achievements`) → Service Showcase → B2B Contact.

| Route & Slot | Current Asset (`main@0ae3b3e`) | Proposed Flagship R2 Asset | Action | Rationale & Engineering Note |
|---|---|---|---|---|
| `/about-us` — Photo Masthead (also anchors `#profile`) | `assets/minhduc-r2/team-flag-salute.webp` (`MD-IMG-0023`/`0029`) | **`MD-IMG-0023`** (trim right 10% tree trunk, `46% 34%`) | **KEEP + REFINE CROP (P0)** | Confirmed visually sharpest burst master (`4.90`); fix mobile `<=600px` `object-fit: contain` letterboxing. |
| `/about-us#profile` (PO v24; `/e-brochure` redirects here) | Text + Value cards + Scope metrics (shares Masthead) | **`MD-IMG-0023`** (Masthead) + optional **`MD-IMG-0170`** (`50% 58%`) if profile visual card is added | **KEEP / ENHANCE (P2)** | Preserves PO v24 single-page `#profile` layout with direct `/services` CTA; `MD-IMG-0170` provides authoritative 40MP scale proof. |
| `/about-us#history` — Slide 1 (`Khởi đầu`) | `assets/minhduc-meeting-10s.webp` | **`REPO-VID-STILL-MEETING`** (`16:9`, `cover`) | **KEEP (P1)** | Real office origin frame; unify history rail to `cover` (no pillarboxing). |
| `/about-us#history` — Slide 2 (`Đồng hành`) | `assets/minhduc-working-60s.webp` | **`REPO-VID-STILL-WORKING`** (`16:9`, `cover`) | **KEEP (P1)** | Real office document review & note-taking. |
| `/about-us#history` — Slide 3 (`Mở rộng`) | `assets/minhduc-v16/recruitment-event.webp` (`MD-IMG-0122`, unredacted PII + 3:2 pillarbox) | **`REPO-VID-STILL-WORKERS-HALL`** (`16:9`, `58% 52%`) | **UPGRADE / REDACT_BEFORE_USE (P1)** | Removes unredacted standee phone numbers/name & 3:2 pillarboxing; native 16:9 worker briefing hall! |
| `/about-us#partners` — Partner Strip | 5 listed marks (prototype only pending `PO-R2-08`) | **`REPO-PARTNER-LOGOS`** (`loading="lazy"`) | **KEEP + FIX PERF (P1)** | Matches Home & `/partners`; written trademark clearance required for Production. |
| `/about-us#leadership` — Slot 1 (HQ Bắc Ninh) | `REPO-LEADER-01` (`480×600`, blurry video crop) | **Interim:** `REPO-LEADER-01` → **Production:** Unified Studio Shoot | **GAP_NEEDS_PHOTOSHOOT (P1)** | Visually verified low-res upscaled video crop; cannot go to production without studio portrait. |
| `/about-us#leadership` — Slot 2 (CN Bắc Ninh) | `REPO-LEADER-02` (`480×600`, corresponding to quarantined `MD-LEAD-0001`) | **Interim:** `REPO-LEADER-02` *(consent-gated)* → **Production:** Written Consent + Unified Shoot | **BLOCKED_PRIVACY (Prod) / GAP_NEEDS_PHOTOSHOOT (P1)** | Source file is inside restricted `ảnh thẻ nhân viên`; requires documented written consent + harmonized backdrop with other 3 directors. |
| `/about-us#leadership` — Slot 3 (CN Hải Phòng) | `REPO-LEADER-03` (`480×600`, hard hexagon mask crop) | **Interim:** `REPO-LEADER-03` → **Production:** Unified Studio Shoot | **GAP_NEEDS_PHOTOSHOOT (P1)** | Hard white hexagonal video-template corners baked into frame; mandatory reshoot. |
| `/about-us#leadership` — Slot 4 (CN Quảng Ninh) | `REPO-LEADER-04` (`480×600`, blurry casual jacket crop) | **Interim:** `REPO-LEADER-04` → **Production:** Unified Studio Shoot | **GAP_NEEDS_PHOTOSHOOT (P1)** | Heavily blurred low-res video crop in casual leather jacket with glare; mandatory reshoot. |
| `/about-us` — Team Overview (`.md-team-photo`) | `assets/minhduc-v18/field-team.webp` (`MD-IMG-0051`, phone break) | **`MD-IMG-0040`** (`16:9`, `46% 48%`) | **UPGRADE (P0)** | Night-and-day shift from casual break with 20L water jug to authentic Minh Đức coordinators + factory workers. |
| `/about-us#activities` — Card 1 | `assets/minhduc-r2/yearend-celebration.webp` (bad C060 mid-motion frame) | **`MD-IMG-0170`** (`3:2` cropped ceiling/corner, `50% 58%`) | **UPGRADE (P0)** | Replaces wristwatch-checking & face-covering frame with Score `5.00` poised 40MP all-company hero! |
| `/about-us#activities` — Card 2 | `assets/minhduc-v16/yearend-gifts.webp` (`MD-IMG-0175`, prominent TCL TV logo) | **`MD-IMG-0173`** (`3:2` cropped ceiling/bottle, `50% 56%`) | **UPGRADE (P0)** | Replaces third-party TCL Google TV product box with Score `5.00` joyful waving team portrait! |
| `/about-us#activities` — Card 3 | `assets/minhduc-v16/culture-birthday.webp` (`MD-IMG-0128` burst, bakery box visible) | **`MD-IMG-0128`** (`3:2` bottom 10% cropped, `50% 44%`) | **REDACT_BEFORE_USE (P1)** | Removes `"THU HƯƠNG"` bakery box text at bottom edge; unifies card ratio to `3:2`. |
| `/about-us#activities` — Card 4 | `assets/minhduc-r2/community-meeting.webp` (`MD-IMG-0005`, dim village hall) | **`MD-IMG-0116`** (`3:2` left 10% & right 15% cropped, `48% 50%`) | **UPGRADE + REDACT_BEFORE_USE (P1)** | Replaces unbranded dim bamboo hall with joyful Minh Đức Tet gift distribution (branded red gift bags)! |
| `/about-us#achievements` | Text milestone cards | *(No photo — keep clean typographic cards)* | **KEEP (P2)** | Maintains clean visual breathing room per HR2B template. |

---

### Target 6 — Dịch vụ (`/services` & 5 Service Detail Routes)

**Visual Storytelling Arc:** Blue/white industrial overview masthead (`/services`) → 5 distinct solution cards → clear Supply vs. Leasing comparison table → each detail page pairs a full-bleed topic-specific masthead with real operational proof (batch planning table + portrait recruiter, steps, fees, FAQ, partners).

| Route & Slot | Current Asset (`main@0ae3b3e`) | Proposed Flagship R2 Asset | Action | Rationale & Engineering Note |
|---|---|---|---|---|
| `/services` — Photo Masthead | `assets/minhduc-v18/industrial-campus.webp` | **`REPO-AI-CAMPUS`** (`62% 52%`) | **KEEP + GAP (P0)** | Honest conceptual label retained; swap after client-approved Factory Exterior Shoot. |
| `/services/labor-supply` *(Staffing)* — Masthead | `assets/minhduc-v18/field-team.webp` (`MD-IMG-0051`) | **`MD-IMG-0040`** (`46% 42%`) | **UPGRADE (P0)** | Authentic on-site coordinators & factory workers outside loading bay. |
| `/services/labor-supply` — Planning Side Portrait | `assets/minhduc-v16/recruitment-field.webp` (`MD-IMG-0056`) | **`MD-IMG-0056`** (bokeh-softened / Luxshare cleared, `3:4`, `52% 48%`) | **REDACT_BEFORE_USE (P1)** | Perfect native `3:4` recruiter portrait holding `"HỒ SƠ"`; soften background factory wordmark or record written clearance. |
| `/services/labor-leasing` *(Staff Outsourcing)* — Masthead | `assets/minhduc-v18/industrial-campus.webp` | **`REPO-AI-CAMPUS`** (`62% 50%`) | **KEEP + GAP (P0)** | Honest conceptual industrial campus; future real factory shift photography. |
| `/services/recruitment` *(Headhunt / Skilled Labor)* — Masthead & Card | Masthead: `minhduc-working-60s.webp`; Card: `editorial/business-team.webp` | **`REPO-VID-STILL-WORKING`** (`50% 42%`) on BOTH Masthead & Card | **REPLACE_STOCK + GAP (P0)** | Eliminates generic Malaysian cafe stock completely; unified real Minh Đức consulting visual until Office Shoot. |
| `/services/college-admissions` — Masthead & Card | Masthead: `learning-space.webp`; Card: `editorial/admissions-seminar.webp` | **`REPO-AI-LEARNING`** (`58% 52%`) on BOTH Masthead & Card | **REPLACE_STOCK + GAP (P0)** | Eliminates generic podium-microphone stock; unified conceptual learning visual until R3 school video stills / Education Shoot. |
| `/services/hr-consulting` *(Org Setup, Payroll/Workflow & Software)* — Masthead & Card | Masthead: `minhduc-meeting-10s.webp`; Card: `learning-space.webp` | **`REPO-VID-STILL-MEETING`** (`58% 46%`) on BOTH Masthead & Card | **UPGRADE + GAP (P0)** | Real Minh Đức office team at workstations + planning whiteboard; eliminates duplicate Education illustration on Card 5. |

---

### Target 7 — Việc làm (`/jobs`, `/jobs/:slug`, `/careers`, `/saved-jobs`)

**Visual Storytelling Arc:** Scannable job filters above the fold backed by friendly uniformed advisors (`MD-IMG-0035`) + immediate live recruitment hall proof (`worker-gatherings.webp`) → human-first Worker Support proof (`MD-IMG-0040`) → on `/careers`, high-energy team culture (`MD-IMG-0173`), real role stories, and a tight, clutter-free 9-photo life gallery.

| Route & Slot | Current Asset (`main@0ae3b3e`) | Proposed Flagship R2 Asset | Action | Rationale & Engineering Note |
|---|---|---|---|---|
| `/jobs` & `/saved-jobs` — Masthead CSS Accent | `minhduc-v16/recruitment-field-{480,960}.webp` (Luxshare bokeh) | **`MD-IMG-0035`** (right 12% cropped, `48% 50%`) | **UPGRADE + FIX PATH (P1)** | Clean uniformed HQ team; fixes subpath CSS URL hazard. |
| `/jobs` — Above-the-fold Event Photo (`.jobs-event-photo`) | `minhduc-v16/recruitment-event.webp` (`MD-IMG-0122`, PII standees, `loading="lazy"`) | **`REPO-VID-STILL-WORKERS-HALL`** (`3:2`, `58% 52%`, **`loading="eager"` + `fetchPriority="high"`**) | **UPGRADE + FIX LCP (P1)** | Removes unredacted standee phone numbers/name AND fixes R2-D's above-the-fold lazy LCP bug! |
| `/jobs` — Worker Support Feature | `minhduc-r2/community-meeting.webp` (`MD-IMG-0005`, dim village hall) | **`MD-IMG-0040`** (`16:10`, `46% 48%`) | **UPGRADE (P1)** | Replaces unbranded dim bamboo hall with joyful uniformed Minh Đức coordinators + factory workers! |
| `/jobs/:slug` — Detail & OG Share | No body photo (clean job spec) | Keep clean job spec; OG share = **`MD-IMG-0040`** (`1.91:1`) | **KEEP / ENHANCE OG (P2)** | Protects scannable Apply CTA UX while enriching social link previews. |
| `/careers` — Split Masthead (`careers-media.json`) | `minhduc-v18/field-team.webp` (`MD-IMG-0051`, phone break) | **`MD-IMG-0173`** (`3:2` cropped ceiling/bottle, `50% 56%`) | **UPGRADE (P0)** | High-energy 40MP waving company team welcomes internal candidates! |
| `/careers` — Role Story `MD007` (`2fr`) | `minhduc-v16/recruitment-event.webp` (`MD-IMG-0122`, PII) | **`MD-IMG-0040`** (`16:10`, `42% 46%`) | **UPGRADE (P1)** | Shows real coordinator with clip-on mic & dossier on site; zero standee PII. |
| `/careers` — Role Story `MD008` (`1fr`) | `minhduc-v16/recruitment-field.webp` (`MD-IMG-0056`) | **`MD-IMG-0056`** (bokeh softened/cleared, `3:4`, `52% 48%`) | **REDACT_BEFORE_USE (P1)** | Matches vertical `1fr` card; soften background factory sign before production. |
| `/careers` — Company Life Gallery Rail | 11 photos (`loading="eager"` perf bug; includes `field-team`, `contact-team`, `birthday-gifts` Yody bags, unredacted `recruitment-event`, TCL `yearend-gifts`) | **Curated 9 photos** (`loading="lazy"`): `MD-IMG-0170`, `MD-IMG-0173`, `MD-IMG-0023`, `MD-IMG-0035`, `MD-IMG-0040`, `MD-IMG-0128` (cropped), `MD-IMG-0158` (downscaled+cropped), `MD-IMG-0116` (cropped), `MD-IMG-0120` (`L 12%` cropped) | **UPGRADE + FIX PERF (P1)** | Removes 5 noisy/unredacted/third-party-logo photos, adds 40MP & 200MP flagship culture moments, eliminates ~1.1 MB eager LCP drag! |

---

### Target 8 — Tuyển sinh (`/education`, `/education/:slug`)

**Visual Storytelling Arc:** Calm, luminous conceptual learning architecture (`learning-space`) sets an aspirational educational tone while transparently labeled as conceptual → scannable `Từ xa` & `Chính quy` program tracks → clear advisory/application form (`F05`/`F06`).

| Route & Slot | Current Asset (`main@0ae3b3e`) | Proposed Flagship R2 Asset | Action | Rationale & Engineering Note |
|---|---|---|---|---|
| `/education` — Split Masthead | `assets/minhduc-v18/learning-space.webp` | **`REPO-AI-LEARNING`** (`58% 52%`) | **KEEP + GAP (P0)** | Honest conceptual label retained; priority upgrade target via R3 `trường lào cai quảng ninh` (32 videos) frame extraction + Production Education Shoot. |
| `/education/:slug` (`Chính quy`) — Split Masthead | `assets/minhduc-v18/learning-space.webp` | **`REPO-AI-LEARNING`** (`58% 52%`) | **KEEP + GAP (P1)** | Consistent educational identity; honest conceptual caption retained. |
| `/education/:slug` (`Từ xa`) — Text Masthead Accent | CSS `learning-space-{480,960}.webp` | **`REPO-AI-LEARNING`** (`64% 50%`, subpath-safe CSS) | **KEEP + FIX PATH (P2)** | Fixes `/WebMinhDuc/` subpath CSS URL hazard. |

---

### Target 9 — Tin tức & Hoạt động (`/news`, `/news/:slug`, `/events`, `/events/:slug`)

**Visual Storytelling Arc:** Authoritative HQ newsroom masthead (`MD-IMG-0023`) → curated featured guides → 15 topic-matched real Minh Đức photos (zero stock, zero dim village hall, zero Yody/TCL product boxes, zero unredacted standee phones) → vibrant `/events` masthead (`MD-IMG-0173`) and uniform `3:2` event photo archive.

#### 9A. News & Events Structural Slots

| Route & Slot | Current Asset (`main@0ae3b3e`) | Proposed Flagship R2 Asset | Action | Rationale & Engineering Note |
|---|---|---|---|---|
| `/news` — Split Masthead | `leadArticle.image` (`minhduc-working-60s.webp`, `1024×576`) | **`MD-IMG-0023`** (`16:9`, `46% 48%`) | **UPGRADE (P1)** | Sharp 4000px corporate masthead instead of soft 576p video frame. |
| `/news/:slug` — Cover Photo (`ArticlePhoto`) | Per-article cover (`loading="eager"`, missing `fetchPriority="high"`) | Upgraded per-article cover (Table 9B below) + **`fetchPriority="high"`** | **UPGRADE + FIX LCP (P1)** | Adds LCP hint on article detail covers. |
| `/events` — Split Masthead | `minhduc-v16/recruitment-event.webp` (`MD-IMG-0122`, PII + logos) | **`MD-IMG-0173`** (`3:2` cropped ceiling/bottle, `50% 56%`) | **UPGRADE (P0)** | Eliminates standee PII & partner-logo risk on high-visibility `/events` masthead! |
| `/events/:slug` — Text Masthead Accent | CSS `minhduc-v18/event-hall-{480,960}.webp` (`MD-IMG-0120`) | **`MD-IMG-0120`** (`L 12%` cropped, `50% 58%`, subpath-safe CSS) | **REDACT_BEFORE_USE + FIX PATH (P1)** | Clean rear-angle hall after mandatory `L 12%` crop removing infant-back margin (`PO-R2-06`); fix CSS subpath. |
| `/events/:slug` — 2-Photo Gallery | `minhduc-v16/community.webp` (`4:3`) + `minhduc-v16/team-yearend.webp` (`3:2` w/ table clutter) | **`MD-IMG-0003`** (right village sign blurred, `3:2`) + **`MD-IMG-0170`** (cropped, `3:2`) | **UPGRADE + REDACT_BEFORE_USE (P1)** | Fixes uneven side-by-side heights, removes banquet clutter, blurs local hotline sign! |

#### 9B. Complete 15-Article Editorial Image Mapping (`src/editorial-data.ts` + `editorial-content.ts`)

| # | Article Slug | Category | Current Cover (`main@0ae3b3e`) | Proposed Flagship R2 Cover | Action |
|---:|---|---|---|---|---|
| 1 | `doc-thong-tin-thu-nhap-va-ca-lam` | Người lao động | `minhduc-r2/community-meeting.webp` (`MD-IMG-0005`) | **`MD-IMG-0040`** (Worker support outside bay) | **UPGRADE** |
| 2 | `nhung-dip-gap-nhau-cua-nguoi-minh-duc` | Góc nhân sự | `minhduc-r2/yearend-celebration.webp` (bad C060) + inline `birthday-gifts` (Yody), `yearend-gifts` (TCL), `community` | Cover: **`MD-IMG-0170`**; Inline: **`MD-IMG-0128`** (cropped), **`MD-IMG-0173`** (cropped), **`MD-IMG-0003`** (sign blurred) | **UPGRADE + REDACT** |
| 3 | `phong-van-nha-may-lan-dau` | Người lao động | `minhduc-v18/field-team.webp` (`MD-IMG-0051`) | **`MD-IMG-0035`** (cropped HQ advisory team) | **UPGRADE** |
| 4 | `chuan-bi-truoc-ngay-nhan-viec` | Người lao động | `minhduc-v16/recruitment-event.webp` (`MD-IMG-0122` PII) | **`REPO-VID-STILL-WORKERS-HALL`** (worker briefing hall) | **UPGRADE** |
| 5 | `kiem-tra-cham-cong-va-bang-luong` | Người lao động | `minhduc-working-60s.webp` | **`REPO-VID-STILL-WORKING`** (reviewing documents) | **KEEP** |
| 6 | `ban-yeu-cau-nhan-luc-cho-nha-may` | Doanh nghiệp | `minhduc-r2/team-flag-salute.webp` | **`MD-IMG-0023`** (HQ storefront team) | **KEEP** |
| 7 | `theo-doi-pheu-tuyen-dung` | Doanh nghiệp | `minhduc-working-60s.webp` | **`REPO-VID-STILL-OFFICE-CLEANROOM`** (training/process manual) | **UPGRADE** (avoids dup with #5 & #11) |
| 8 | `ban-giao-giua-tuyen-dung-va-san-xuat` | Góc nhân sự | `minhduc-meeting-10s.webp` | **`REPO-VID-STILL-MEETING`** | **KEEP** |
| 9 | `phan-hoi-ung-vien-ro-rang` | Góc nhân sự | *(Text-only card — intentional checklist slot)* | *(Keep text-only checklist card)* | **KEEP** |
| 10 | `ho-so-xin-viec` | Người lao động | `minhduc-v16/recruitment-field.webp` (`MD-IMG-0056`, portrait) | **`MD-IMG-0056`** (bokeh softened/cleared, portrait `3:4`) | **REDACT_BEFORE_USE** |
| 11 | `nhu-cau-tuyen-dung` (`leadArticle`) | Doanh nghiệp | `minhduc-working-60s.webp` | **`MD-IMG-0023`** (or **`REPO-AI-CAMPUS`** labeled) | **UPGRADE** |
| 12 | `chon-cong-viec-phu-hop` | Người lao động | `minhduc-v18/field-team.webp` (`MD-IMG-0051`) | **`MD-IMG-0116`** (cropped Tet gift worker support) | **UPGRADE + REDACT** |
| 13 | `thong-tin-tuyen-dung-minh-bach` | Góc nhân sự | *(Text-only card)* | *(Keep text-only card)* | **KEEP** |
| 14 | `don-tiep-lao-dong-moi` (Featured #1) | Doanh nghiệp | `minhduc-meeting-10s.webp` | **`MD-IMG-0120`** (`L 12%` cropped briefing hall) | **UPGRADE + REDACT** (variety in featured rail) |
| 15 | `an-toan-thong-tin-khi-tim-viec` (Featured #2) | Góc nhân sự | *(Text-only checklist card)* | *(Keep text-only checklist card)* | **KEEP** |

---

### Target 10 — Đối tác (`/partners`, `/about-us#partners`)

| Route & Slot | Current Asset (`main@0ae3b3e`) | Proposed Flagship R2 Asset | Action | Rationale & Engineering Note |
|---|---|---|---|---|
| `/partners` — Split Masthead | `assets/minhduc-v18/industrial-campus.webp` | **`REPO-AI-CAMPUS`** (`62% 52%`) | **KEEP + GAP (P1)** | Honest conceptual label; schedule B2B Partner MOU / Handshake Shoot for production. |
| `/partners` & `/about-us#partners` — Partner Strip | 5 marks (`samsung.svg`, `foxconn.svg`, `luxshare.svg`, `glovitech.webp`, `tacu.webp`) + orphan `luxshare.webp` | **`REPO-PARTNER-LOGOS`** (5 marks for prototype only pending `PO-R2-08`, `loading="lazy"`, accurate intrinsic dims) | **KEEP + CLEANUP + GATE (P1)** | Delete orphan `public/partners/luxshare.webp` (`8.3 KB`); fix `loading="eager"` & fixed `180×40` distortion; written trademark clearance or plain-text fallback required for Production. |

---

### Target 11 — Liên hệ (`/contact`, `/consultation`)

| Route & Slot | Current Asset (`main@0ae3b3e`) | Proposed Flagship R2 Asset | Action | Rationale & Engineering Note |
|---|---|---|---|---|
| `/contact` — Masthead Right CSS Accent | `assets/minhduc-v18/contact-team-{480,960}.webp` (`MD-IMG-0043`, **545 KB** at 1600w, clipped branch fascia digits, distracted gaze, bucket) | **`MD-IMG-0035`** (right 12% cropped, `46% 52%`, subpath-safe CSS) | **UPGRADE + FIX PATH (P1)** | Crisp full HQ storefront sign (Lạng Giang – Bắc Ninh; verify branch fascia `039.234.xxxx` vs official hotline `081 8919666` per `PO-R2-05`) + 8 smiling uniformed advisors looking straight at visitor! |
| `/consultation` — Form & OG Share | Text-only masthead (no image) | Keep distraction-free booking UI; OG share = **`MD-IMG-0035`** | **KEEP / ENHANCE OG (P2)** | Clean functional multi-step booking flow. |

---

## 3. Explicit 100% Disposition of Current Repository Assets

### 3.1 Disposition of All 25 Current CMS Catalog Images (`src/cms-demo-seeds.ts`)

| # | Current CMS `id` | Current Origin | Verified Source | R2 Disposition | Replacement / Remediation |
|---:|---|---|---|---|---|
| 1 | `team-flag-salute.webp` | `company` | `MD-IMG-0023` (C012) | **KEEP & STANDARDIZE** | Re-export from `MD-IMG-0023` trimming far-right 10% tree trunk + full AVIF/WebP width ladder. |
| 2 | `community-meeting.webp` | `company` | `MD-IMG-0005` (C006, GPS EXIF, dim hall) | **RETIRE FROM ACTIVE UI** | Replace with `MD-IMG-0040` (Worker Support) & `MD-IMG-0116` (cropped Tet gifts). |
| 3 | `yearend-celebration.webp` | `company` | Bad mid-motion C060 frame | **REPLACE** | Replace with **`MD-IMG-0170`** (`5.00`) & **`MD-IMG-0173`** (`5.00`) from `Tất niên` 40MP masters! |
| 4 | `REPO-LEADER-01` (Leadership Slot 1) | `company` | Low-res video crop (`480×600`) | **TEMP → RESHOOT** | Retain temporarily in Preview; replace via P1 Unified Leadership Studio Shoot. |
| 5 | `REPO-LEADER-02` (Leadership Slot 2) | `company` | `MD-LEAD-0001` (quarantined folder) | **GATED → CONSENT + RESHOOT** | Obtain written consent + relocate out of restricted folder + harmonize backdrop in Shoot. |
| 6 | `REPO-LEADER-03` (Leadership Slot 3) | `company` | Hexagon-masked video crop | **TEMP → RESHOOT** | Replace via P1 Unified Leadership Studio Shoot (eliminate baked hexagon corners). |
| 7 | `REPO-LEADER-04` (Leadership Slot 4) | `company` | Blurry casual-jacket video crop | **TEMP → RESHOOT** | Replace via P1 Unified Leadership Studio Shoot (formal executive attire). |
| 8 | `team-yearend.webp` | `company` | `MD-IMG-0166` (uncropped clutter) | **KEEP AS FALLBACK (CROPPED)** | Tighten crop (`x 15–86%, y 26–85%`) to remove banquet food tables & floor bottles; `MD-IMG-0170` is primary. |
| 9 | `yearend-gifts.webp` | `company` | `MD-IMG-0175` (TCL Google TV box) | **DEMOTE TO ARCHIVE / REDACT** | Remove from `/about-us#activities` & `/careers` rail; archive only with TCL box/right crate cropped. |
| 10 | `culture-birthday.webp` | `company` | `MD-IMG-0128` burst (bakery text) | **KEEP + CROP BOTTOM 14%** | Re-export from `MD-IMG-0128` cropping bottom `"THU HƯƠNG"` cake box text. |
| 11 | `recruitment-field.webp` | `company` | `MD-IMG-0056` (Luxshare bokeh) | **CONDITIONAL KEEP** | Remove from Home About & `/jobs` CSS accent; keep on vertical `3:4` slots (`labor-supply`, `MD008`, `ho-so-xin-viec`) ONLY after background bokeh softening or partner clearance. |
| 12 | `recruitment-event.webp` | `company` | `MD-IMG-0122` (standee PII + logos) | **DEMOTE UNTIL REDACTED** | Remove from all 5 unredacted active slots (`About History`, `Jobs`, `Events`, `Careers`, `News`) until standee footers are redacted, bottles cropped, and screen logos cleared. |
| 13 | `community.webp` | `company` | `MD-IMG-0003` (local hotline pillar) | **KEEP + BLUR SIGN** | Blur/crop small red village hotline sign on far-right pillar; verify community consent. |
| 14 | `about-team.webp` | `company` | `MD-IMG-0035` (right gate bystander) | **PROMOTE + CROP RIGHT 12%** | Crop far-right 12% colleague at gate; promote to Home About, `/contact`, `/jobs` accent, and `/careers`! |
| 15 | `contact-team.webp` | `company` | `MD-IMG-0043` (545 KB, clipped sign) | **RETIRE** | Replace on `/contact` & `/careers` with cropped `MD-IMG-0035` (`about-team`). |
| 16 | `field-team.webp` | `company` | `MD-IMG-0051` (phone break, water jug) | **RETIRE** | Replace everywhere (`About Team`, `labor-supply`, `Careers`, `News`, `photo-story`) with **`MD-IMG-0040`**! |
| 17 | `birthday-gifts.webp` | `company` | `MD-IMG-0143` (`yody` retail bags) | **RETIRE** | Replace with `MD-IMG-0128` (cropped) and `MD-IMG-0158` (200MP team lunch, downscaled & corner cropped). |
| 18 | `red-gifts.webp` | `company` | `MD-IMG-0116` (uncropped bystander/board) | **PROMOTE + CROP EDGES** | Crop left 12% half-bystander & right 18% red board → promote to `/about-us#activities`, `/careers`, and Worker Support News! |
| 19 | `event-hall.webp` | `company` | `MD-IMG-0120` (clean rear-angle hall) | **KEEP + CROP LEFT 12%** | Clean rear-angle outreach photo (never use watermarked `MD-IMG-0121`); mandatory `L 12%` crop trims far-left infant-back margin (`PO-R2-06`). |
| 20 | `minhduc-meeting-10s.webp` | `company` | Corporate film `00:10` | **KEEP (INTERIM)** | Active on `/services/hr-consulting` & `/about-us#history`; upgrade after Office/ERP Shoot. |
| 21 | `minhduc-working-60s.webp` | `company` | Corporate film `01:00` | **KEEP (INTERIM)** | Active on `/services/recruitment` (replaces stock!) & `/about-us#history`; upgrade after Office Shoot. |
| 22 | `industrial-campus.webp` | `illustration` | Conceptual AI render | **KEEP (LABELED)** | Retain honest non-real disclosure (`AI_CONCEPTUAL_LABELED`); future real Factory Shoot swap. |
| 23 | `learning-space.webp` | `illustration` | Conceptual AI render | **KEEP (LABELED)** | Retain honest non-real disclosure; future swap via R3 `trường lào cai quảng ninh` video stills / Education Shoot. |
| 24 | `business-team.webp` | `illustration` | Generic SE-Asian cafe stock | **DELETE (`REPLACE_STOCK`)** | Permanently purge file & CMS entry; replaced by `minhduc-working-60s.webp` (`REPO-VID-STILL-WORKING`). |
| 25 | `admissions-seminar.webp` | `illustration` | Generic podium microphone stock | **DELETE (`REPLACE_STOCK`)** | Permanently purge file & CMS entry; replaced by `learning-space.webp` (`REPO-AI-LEARNING`). |

> **New CMS Catalog Additions Recommended for R2-D Phase 6:** Register **`MD-IMG-0170`**, **`MD-IMG-0173`**, **`MD-IMG-0040`**, **`MD-IMG-0158`** (downscaled), **`MD-IMG-0169`**, **`MD-IMG-0195`**, **`flagship-atrium.webp`**, **`minh-duc-logo-transparent.webp`**, **`worker-gatherings.webp`**, **`office-meeting.webp`**, and the 5 listed partner marks (prototype-gated per `PO-R2-08`) into the Production CMS Media Library schema.

### 3.2 Mandatory Deletion of Legacy HR2B Mirror, Orphans & Purged Stock (`37.24 MiB` Total)

| Bloat Category | Exact Footprint (R2-D Verified) | Disposition Action |
|---|---|---|
| **Legacy HR2B Mirror (`public/mirror/` + `public/optimized/mirror/`)** | **143 files · `30,817,673 B` (`29.39 MiB`)** + **27 entries** in `src/media-manifest.json` (`~15.5 KB` JS bloat) + **3 EXIF-bearing files** | **DELETE 100%** during implementation wave. Also remove dead TS exports (`src/shared.tsx:6`, `src/pages/info/data.ts:2-13`) and unused HR2B i18n label (`src/i18n-catalogs/common.json:278-282`). |
| **Legacy Orphan `public/assets/hero-poster.jpg`** | Unrelated top-down traffic intersection drone shot (`included in 5 unused root images, 731.8 KB`) | **DELETE 100%** — visually verified non-Minh-Đức legacy asset. |
| **Other 16 Orphaned Non-Mirror Files** (`public/optimized/hero-*.mp4` × 3 = `6.72 MiB`; `public/partners/luxshare.webp`; 8 unused `public/optimized/assets/*`; 4 unused root `public/assets/*` incl. `minhduc-offices-20s.webp`, `minhduc-title-45s.webp`, `minh-duc-logo.jpg` once master stored privately) | **17 total orphan files · `8,130,445 B` (`7.75 MiB`)** | **DELETE 100%** from `public/` (retain archival source masters strictly outside `public/`). |
| **Purged Generic Stock (`public/assets/editorial/*`)** | **2 files · `98,442 B` (`0.09 MiB`)** (`business-team.webp`, `admissions-seminar.webp`) | **DELETE 100%** — replaced by `REPO-VID-STILL-WORKING` and `REPO-AI-LEARNING`. |
| **Total Reclaimed Public Bundle Savings** | **162 files · `39,046,560 B` (`37.24 MiB`, `39.8%` of `public/`)** *(160 legacy/orphan = `37.14 MiB` + 2 purged stock = `0.09 MiB`)* | Zero impact on active UI; dramatically shrinks deploy payload and removes 100% of HR2B artifacts, generic stock, and remaining EXIF files. |
