# Corporate Blue V6 Design System, 24-Domain Standard, Component Crosswalk (`DS-01..DS-25`) & Asset Governance Matrix

**Branch:** `feat/va2-visual-asset-system-v2` (PR `#84`, integrated atop `refine/pub-v6-strict-reference-conformance`, `PUB-SVC-DS-01`, Visual Asset Batch 01–03, `MDS-REC-01`, `MDS-ADV-01`, `VA2`, `MDS-ADV-01-FH`, and `SEC-UPSTREAM-01`)  
**Audit Scope:** Strict Canva 14-page specification alignment (`MinhDucWeb`, `800×3200px`), Unified 24-Domain Design System Standard (`DS-01`..`DS-24`) cross-mapped to Component Contracts [`DS-01..DS-25`](../../src/design-system/contracts/component-contracts.md), **`113` DTCG tokens** (`tokens.dtcg.json`), **`28` manifest assets** (`src/media-manifest.json`), and CMS V5.1 / Locked Header isolation.

---

## 1. Semantic Palette & Tokens (`src/public-tokens.css` & `src/corporate-v6-pages.css`)

Validated against official Minh Đức Vina brand colors (`#09234F` / `#D51F35`) and WCAG AA/AAA text contrast:

| Role | CSS Token | Value | Purpose |
|---|---|---|---|
| **Deep Navy** | `--cb-navy` / `--pub-ink-heading` | `#09234F` | Display headlines, card titles, active pills, dark process/CTA/detail surfaces (`#061838` footer `--cb-navy-deep`) |
| **Corporate Blue** | `--cb-blue-corp` / `--pub-link` | `#103E8D` | Secondary gradients, interactive links, Leadership panels, high-contrast badge ink |
| **Primary Blue** | `--cb-blue-primary` | `#1764C7` | Kicker accents, focus outlines, Education/filter active tabs |
| **Brand Red** | `--cb-red` / `--pub-accent` | `#D51F35` | Primary CTA buttons (`#B3182B` hover `--cb-red-hover`), accent bars, stat `+` `<sup>`, date/highlight accents |
| **Sky Blue** | `--cb-sky` | `#B9DDF5` | Atmospheric radial glow, card medallion rings (`#A7CBEF` `--cb-border-strong`), dark-band divider lines |
| **Ice Blue** | `--cb-ice` / `--pub-surface-blue` | `#EAF5FD` | Hero base sky, `.info-service-customers` band, salary boxes, metric/badge washes |
| **Canvas** | `--cb-canvas` / `--pub-surface-tint` | `#F6FAFE` | Primary body canvas replacing grey surfaces |
| **Body Ink** | `--cb-ink-body` / `--pub-ink-muted` | `#334E68` / `#4A6580` | Body paragraphs and metadata meeting `>= 4.5:1` contrast over `#F6FAFE` & `#EAF5FD` |
| **Hairline Border (Decorative)** | `--cb-border` / `--cb-border-strong` | `#CFE2F5` / `#A7CBEF` | Crisp `1px` borders on metric tiles, partner cards, certificates, FAQs, testimonial quotes, containers |
| **Interactive Control Border** | `--pub-form-border-interactive` (`pub.form.borderInteractive`) | `#6485A8` | WCAG 2.2 AA `SC 1.4.11` (`>=3.674:1`) interactive control border across F01–F06, search, filter, attachments, and `404.html` (`--mdv-form-border-hover`: `#1764C7` `5.448:1`; error borders: `#AA1524`/`#DC2626`) |
| **Shadows & Radius** | `--pub-shadow-card` / `--pub-shadow-panel` | `0 6px 20px rgba(9,35,79,.06)` / `0 16px 40px rgba(9,35,79,.14)` | Restrained elevation (`16px`–`18px` card, `12px` tile, `20px` panel, `10px` input) |

---

## 2. Unified 24-Domain Design System Standard (`DS-01`..`DS-24`) & Component Contract Crosswalk (`DS-01`..`DS-25`)

| Domain | Architecture & Tokens Applied | Mapped Component Contracts | Verification Boundary |
|---|---|---|---|
| `DS-01` Brand & Palette | Unified `--cb-*`, `--pub-*`, and `--pub-form-border-interactive` (`#6485A8`) across all Public pages | `DS-01, DS-25` | Isolated from Header & `/admin-demo/` |
| `DS-02` Typography Scale | `Montserrat` (700/800 headings) + `Be Vietnam Pro` (400/500/600/700 UI/body, SIL OFL 1.1) | `DS-02, DS-09, DS-22` | Fluid `clamp()`, CJK `letter-spacing: 0` & Korean `word-break: keep-all`, `16px / 28.8px` editorial prose |
| `DS-03` Font Asset Strategy | Local `.woff2` subsets with `Be Vietnam Pro Fallback` / `Montserrat Fallback` metrics | `DS-02` | Synchronized critical SSR preloads (`Be Vietnam Pro` 400/500/600/700, `Montserrat` 700) |
| `DS-04` Spatial Rhythm | `--pub-section-y: clamp(56px, calc(4.8vw + 36px), 96px)`, `--pub-head-gap: clamp(24px, calc(1.8vw + 18px), 40px)` | `DS-03, DS-10, DS-16` | Uniform section breathing across viewports |
| `DS-05` Container & Grid System | `--pub-rail-std` (`1200px`), `--pub-rail-wide` (`1280px`), `--pub-rail-compact` (`1120px`), `1320px` home frame | `DS-03, DS-10..25` | `0` horizontal overflow at `320px–1920px` |
| `DS-06` Shape & Elevation | `16px` card, `12px` tile, `20px` panel, `10px` input, `18px` media radii | `DS-03, DS-13, DS-25` | Subtle navy-tinted elevation without heavy drop-shadow clutter |
| `DS-07` Header Isolation | Locked `src/Header.tsx`, `src/sprint-navigation.css`, `src/locale-selector.css` | `DS-02, DS-08` | Exact `80px` desktop / `72px` mobile bar untouched (`0` diff lines), `.site-header` `Roboto`/`Inter` lock |
| `DS-08` Architectural Hero Stack | Clean AVIF/WebP architectural backdrops (`home-hero-*`, `hero-arch-*`, `about-reception-*`, `hq-front-*`, `edu-facade-*`) + directional scrims + `HeroCurveDivider` | `DS-05, DS-06, DS-09, DS-16, DS-17, DS-20` | Preserved brand backdrops rendered sharp up to `1920px`; Education mobile `320–390px` seamless scrim |
| `DS-09` Dark/Light Band Rhythm | `.pub-on-dark` high-contrast token inversion over deep `#09234F`/`#103E8D` gradient surfaces | `DS-01, DS-09, DS-11, DS-14` | Guarantees `>= 4.5:1` / `>= 3:1` interactive contrast |
| `DS-10` SVG & Vector Layers | Inline theme-scoped `HeroCurveDivider`, `IndustrialSkyline`, `WorldMapDots`, `CoreValueIcon` with React `useId()` | `DS-05, DS-06` | Zero duplicate SVG `id` collisions across SSR & hydration |
| `DS-11` Iconography & Badges | Consistent `lucide-react` (`strokeWidth={1.75}`), numeric medallions (`01..06`), left-edge `MD00X` job badges | `DS-04, DS-11, DS-17, DS-18` | Decorative icons carry `aria-hidden="true"` |
| `DS-12` Interactive Controls | Unified pill buttons (`.cb-btn-blue`, `.cb-btn-white-blue`, `.cb-btn-outline`), `--pub-form-border-interactive`, visible `3px` focus rings | `DS-01, DS-04, DS-14, DS-15, DS-24, DS-25` | **`0` WCAG 2.2 AA `SC 2.5.8` (`<24x24px`) violations**; `>=44px` on coarse pointer / `<=1023px`; documented desktop fine-pointer `<44px` links/save badges (`36x36` `.job-save`, footer text links) |
| `DS-13` Form Contracts (`F01`–`F06`) | Shared `f01FieldError` (`src/sharedformvalidation.ts`), `recheckField`, double-submit lock, `AttachmentPicker`, `--pub-form-border-interactive` (`>=3.674:1`), `#1764C7` `:hover` (`5.448:1`), `#AA1524`/`#DC2626` errors | `DS-14, DS-22, DS-23, DS-24` | Enforced across `16/16` form/filter/modal probes (`130` states) |
| `DS-14` Service Page System | PR #80 `2+3` Directory (`DS-25`) + 3 detail layouts covering 5 routes (`labor-supply`, `labor-leasing` w/ Pack 1 `svc-leasing-ops`, `recruitment`, `hr-consulting`, `college-admissions`) | `DS-11, DS-17, DS-25` | `ServicesDirectoryPage.tsx` & `services-directory.css` strictly `LOCKED_EXACT` |
| `DS-15` Jobs & Company Tab UX | Real `Công ty` employer/industrial-park grouping (`#jobs-tab-company`), responsive pills, live inline `F03`/`F04` + modal unmount isolation | `DS-18` | Preserves URL filters, IME safety, and zero-network saved jobs |
| `DS-16` Editorial & Article Reader | News 2-col featured + 3-col grid archive (`news-gifts-clean` `#13`); Reader (`P14`) adds collapsed icon TOC + F01 sidebar `<ReaderConsultationCard />` | `DS-13, DS-21, DS-22` | Initial SSR consultation form carries zero external links; `16px / 28.8px` prose |
| `DS-17` Responsive Breakpoints | Verified continuously at `320`, `360`, `375`, `390`, `414`, `768`, `834`, `1024`, `1280`, `1366`, `1440`, `1920` px | `DS-08..25` | `0px` overflow across desktop, tablet, and narrow mobile |
| `DS-18` HR2B Motion Physics | Calibrated tokens: `--motion-t1: .15s`, `--motion-t2: .3s`, `--motion-t3: 1s ease`, `--motion-travel: 100px`, zoom `scale(.6)`; restored `ADV-M01` Home stat `200/400/600/800ms -> 4800ms` + `RevealFrame delayMs={300}` | `DS-07, DS-09, DS-10, DS-11, DS-12` | Bidirectional scroll reset (`offsetPx: 100`), hover zoom `500ms ease-in-out scale(1.05)`, Home carousel `3000/450ms` + Pause |
| `DS-19` Motion & Tab A11y | Visible `#history-panel` `.is-compact`/`.is-expanded` (`REV-12`), `Arrow/Home/End/Escape` focus, `@media (prefers-reduced-motion: reduce)`, static `/about-us#profile` stats | `DS-07, DS-16, DS-19` | Zero invisible content when reduced-motion is active |
| `DS-20` Critical Rendering Path | `homeCriticalCss`, synchronized `/about-us` critical CSS & hero preloads, route-specific `prerender.mjs` hero preloads, restored below-fold `loading="lazy" decoding="async"` | `DS-03, DS-11, DS-16, DS-20, DS-21, DS-22` | Public (`19/19`): Desktop Perf **`100`**, Mobile Perf **`97–100`** (`CLS <= 0.02320`); Education mobile LCP (`2560.4ms` / `2556ms`) & CMS mobile (`75`) documented in `FH-PO-02` |
| `DS-21` Five-Locale Parity | Complete `vi/en/zh/ko/ja` static catalogs (`generate-locales.mjs --check`), localized `public/404.html` (`en\|zh\|ko\|ja` allowlist), language-tagged CMS content | `DS-02, DS-08, DS-16, DS-21` | `audit:i18n` `0` untranslated UI leaks; `30/30` 404 checks across Chromium/Firefox/WebKit |
| `DS-22` Claim & Asset Compliance | Exact 3 PO-cleared leaders, redacted certs (`DEC-V6-02`), zero fabricated SLAs, zero Gender/Age filters, `D03` held pending clearance | `DS-12, DS-16, DS-25` | Verified by `cms-demo-integration.mjs` & governance checks |
| `DS-23` Security & Privacy | Static SSR prerender without live network telemetry, safe DOM/CSV encoding, zero EXIF on certs/portraits, stack-based HTML strip + sandwich PII redaction (`structuredContent.ts`), attribute-driven `404.html` scripts (`build-cms.mjs`) | `DS-14, DS-23, DS-24` | `scan-artifact.mjs`, `sast-static-check.mjs`, & PR-level `CodeQL` (`0` new alerts) |
| `DS-24` Dual-Host & CMS Boundary | Root (`/`) Workers parity (0 `/WebMinhDuc` leaks incl. `404.html` & locale shims) + `/WebMinhDuc/` GitHub Pages mount + isolated Locked CMS V5.1 `/admin-demo/` | `DS-08, DS-21, DS-24` | `scope-lock.check.mjs` (`0` violations) & dual-base Playwright E2E |
| `DS-25` *(Component ID)* | PR #80 Services Directory Index (`ServicesDirectoryPage.tsx`, `services-directory.css`) — distinct from `DS-01..DS-24` domain list above (`ADV-M09` token mapped under Domains `DS-01/12/13` & Contracts `DS-01/14/24`) | `DS-25` (`component-contracts.md:52`) | `LOCKED_EXACT`; `tests/services-directory-design.mjs` & `tests/rev-v6-contracts.mjs` |

---

## 3. Canva 14-Page Reference Intake & Index Mapping

Direct read-only inspection of the Canva `MinhDucWeb` (`Infographic`, `800×3200px`, `14` pages) confirms two index swaps relative to older tracker numbering plus addition of the Article Reader target (`Page 14`):

| Canva Page | Target Key | Route | Tracker Note |
|---|---|---|---|
| `Page 1`–`Page 5` | `01` Home, `02`/`02b` About Us, `03` Labor Supply, `04` Labor Leasing, `05` Recruitment | `/`, `/about-us`, `/services/{labor-supply,labor-leasing,recruitment}` | 1:1 order match |
| **`Page 6`** | **`06` Business Setup & Software** | `/services/hr-consulting` | Swapped order in Canva (`Page 6` = Setup/Software, `Page 7` = College Admissions) |
| **`Page 7`** | **`07` College Admissions Service** | `/services/college-admissions` | Mapped cleanly via `#college-admissions` route |
| `Page 8`–`Page 9` | `08` General Jobs, `09` Skilled Jobs | `/jobs?skillLevel=Phổ+thông`, `/jobs?skillLevel=Tay+nghề` | 1:1 order match |
| **`Page 10`** | **`10` Job Detail** | `/jobs/:slug` | Swapped position vs earlier tracker note (`Page 12` vs `Page 10`) |
| `Page 11` | `11` Internal Careers | `/careers` | Matches Ref 11 internal career hub |
| **`Page 12`** | **`12` Education Landing** | `/education` | Mapped cleanly to `Chính quy` + `Từ xa` + `#dang-ky` |
| `Page 13` | `13` News Archive | `/news` | Featured bento + filter pills + 3-col archive |
| **`Page 14`** | **`14` Article Reader** | `/news/:slug` | Long-form reader w/ collapsed icon TOC + `<ReaderConsultationCard />` sidebar |

---

## 4. Background Layer Architecture & `REV-11` Media Upgrade

1. **Preserved & Upgraded `1920px` Hero / Banner Backdrops (`REV-11`):**
   - `public/assets/minhduc-v6/hero-arch-1920.{avif,webp}` (`1920×1072`) added alongside responsive `640/768/1024/1376` desktop & `mobile-{480,768}` assets with matching `imagesrcset` head preloads in `scripts/prerender.mjs`.
   - `public/assets/minhduc-v6/about-hero-1920.{avif,webp}` (`1920×1072`) added alongside `640/1024/1376` reception backdrop with matching `imagesrcset` preload on `/about-us`.
   - All `105` shipped `.webp` image assets verified cleanly via automated Pillow decode check (`0` corrupted or truncated files).
2. **Cascade & Optimization Balance:** Home above-the-fold architectural photo (`fetchpriority="high"`) pairs with `homeCriticalCss` and below-fold `.home-hero~section{content-visibility:auto;contain-intrinsic-size:auto 720px}` (`CLS 0.0151` Desktop / `0.0` Mobile). `/about-us` and `/news/:slug` retain layout-stable rendering (`CLS 0.0022` Desktop About, `0.0` Desktop/Mobile Article Reader).

---

## 5. Asset Governance Register

| Asset / Folder | Purpose & Placement | Format & Resolution | Clearance / Privacy Control | Publication Status |
|---|---|---|---|---|
| `public/assets/minhduc-v6/cert-labor-leasing.webp` | Legal license `02/2026/SBN` card & modal viewer (`#achievements`) | WebP (`569×805`) | Redacted personal DOB, CCCD, issue date & non-canonical phone/email; EXIF stripped | **Published (`DEC-V6-02`)** |
| `public/assets/minhduc-v6/cert-business-registration.webp` | Enterprise Registration Certificate `MST 2400877085` card & modal (`#achievements`) | WebP (`596×842`) | Page 1 only; personal address, capital share, CCCD & legacy phone masked; EXIF stripped | **Published (`DEC-V6-02`)** |
| `public/assets/minhduc-v6/cert-escrow-deposit.webp` | Vietcombank escrow certificate `300.000.000 VNĐ` card & modal (`#achievements`) | WebP (`596×843`) | Masked bank account number, contract number/date & deposit rate; EXIF stripped | **Published (`DEC-V6-02`)** |
| `public/assets/minhduc-r2/leader-{ha-ngoc-trung,duong-thi-luyen,do-thi-thu}.webp` & `public/assets/minhduc-v6/*-cutout.webp` | About Leadership 3-col symmetric grid & Open Letter representative cutout portrait | WebP (`480×600`, EXIF stripped) | Exclusively the 3 PO-cleared executive portraits; transparent cutout on Open Letter, `#EEF3F8` framing mat on Leadership (`LOW-08`) | **Approved & Published (`DEC-V6-01`, `REV-13`)** |
| `public/assets/minhduc-v6/hero-arch-{640,768,1024,1376,1920}.{avif,webp}` | Desktop Homepage, inner mastheads, `/careers` & `/education` architectural backdrop | AVIF / WebP (up to `1920×1072`) | Preserved conceptual AI scene (`alt=""`); decorative `imageCaption` omitted (`DEC-V6-04`) | **Upgraded & Published (`REV-11`)** |
| `public/assets/minhduc-v6/hero-arch-mobile-{480,768}.{avif,webp}` | Mobile Homepage architectural backdrop & `/jobs` + `/education` mobile mastheads | AVIF / WebP | Conceptual AI scene (`alt=""`, decorative) | **Published (`LOW-07`)** |
| `public/assets/minhduc-v6/about-hero-{640,1024,1376,1920}.{avif,webp}` | About Us `#profile` reception backdrop & `/contact` masthead | AVIF / WebP (up to `1920×1072`) | Preserved conceptual AI scene (`alt=""`, decorative) | **Upgraded & Published (`REV-11`)** |
| `public/assets/minhduc-v18/{learning-space,industrial-campus}.webp` | Education & Services Index mastheads, Services & Careers gallery | WebP (`420/640/1024` & `480/960/1600`) | Conceptual / illustrative facility art (`DEC-V6-04`) | **Published** |
| `public/assets/minhduc-v18/field-team.webp` | Services capabilities, Careers masthead (`"Trao đổi ngoài hiện trường"`), AboutTeam | WebP (`420/640/1024`) | Existing audited Minh Đức photography | **Published** |
| `public/assets/editorial/business-team.webp` & `public/assets/minhduc-working-60s.webp` | Vision/Mission, Services capabilities, `college-admissions` comparison, Education/News | AVIF / WebP | Existing audited editorial & film still assets | **Published** |
| `public/assets/fonts/{be-vietnam-pro,montserrat,inter,roboto}-*.woff2` | Typography families + OFL texts | `.woff2` subsets | **SIL Open Font License 1.1** | **Active self-hosted** |
| `public/assets/minh-duc-logo-transparent.webp` + favicons | Brand lockup (Hero, Header, Footer) & Jobs `MD` card monogram | WebP + PNG icons / CSS | Official Minh Đức Vina brand mark | **Approved & Published** |
| `public/assets/hero/minhduc-hero-{480p,576p}.mp4` (+ WebM/posters) | Corporate Intro Film & fallback sources (`#about` click-to-load `Modal`) | H.264 / WebM + AVIF poster | PO-approved `132.13s` company video | **Published (click-to-load gated)** |
| **Canonical Contact (`src/company.ts`)** | Hotline & Email (`0364 562 868` / `tel:+84364562868`, `vieclamminhduc2.vpv@gmail.com`) | Structured data + 5 i18n catalogs | Synced with PO decision (legacy phone strings purged) | **Active & Verified** |
| **Partner Logos** (`src/PartnersShowcase.tsx` 12 + `src/PartnersStrip.tsx` 8) | Home/About (`6×2`), `/partners` single matrix | Official `.svg` & `.webp` | PO-authorized enterprise partners | **Approved & Published** |
| `about-team.webp`, `contact-team.webp`, `team-flag-salute.webp` | Legacy outdoor photos showing outdated signage | Withheld (`0` active public UI uses across editorial/public routes) | Outdated signage hotline (`editorial-data.ts` updated to `culture-birthday.webp`) | **Strictly Withheld** |
| **Third-Party Reference Editorial Assets** | Layout & typography benchmarks only | Reference only (`0` imported images or headlines) | Prohibited from publication | **Strictly Excluded** |

---

## 6. External Visual Asset Handoff System (Offline-Only PO Workflow)

To preserve strict repository hygiene (`scan-artifact.mjs`, `check-docs.py`) while establishing an enterprise-grade Visual Asset System aligned with all 14 Canva pages:
- **Private Handoff Package (Stored Outside Public Repo):** Houses a 26-key deterministic `asset-manifest.json` (`24` registered visual assets across P0/P1/P2), `asset-inventory.csv`, unified `art-direction.md`, batch brief (`P0` Unified Corporate HQ -> `P1` Service Card 4:5/16:9 replacements & restoration -> `P2` panoramic banners), `placement-sheet.md`, `provenance-register.md`, `13` per-asset prompt sheets, `before`/`after` visual evidence, and a deterministic `integrate-approved-assets.mjs` header/dimension/containment verifier.
- **Image Identity & Anti-Slop Safeguards:** Separates conceptual architectural imagery (`REGENERATE_CONCEPTUAL`, prohibited from claiming real Minh Đức premises) from authentic executive studio cutouts and legal certificates (`KEEP` / non-generative `RESTORE`, strictly zero AI face or stamp synthesis).
- **Rendered Image Defect Remediation Plan:** Live browser telemetry identified landscape-to-portrait card scaling (`420×236` into `383×416` Home Solution cards) and panoramic banner upscaling (`960×780` into `1238×410`); deterministic P0/P1/P2 asset generation specs are queued in the private handoff waiting on PO-approved ChatGPT image outputs.

---

## 7. Designer Originals Integration — Batch 01 (`feat/visual-assets-batch-01`)

Route-scoped assets reconciled from `MinhDucWeb-Visual-Asset-Handoff-01.zip` (EXIF stripped, zero upscaling, preserved shared `hero-arch-*` and `about-hero-*` families):

| Candidate | Native Size | Integrated Derivatives (`public/assets/minhduc-v6/`) | Assigned Consumers | Preserved Controls / Held Status |
|---|---|---|---|---|
| **Designer `D07`** | `1672×941` | `home-hero-{640,768,1024,1376,1672}.{avif,webp}` + `home-hero-mobile-{480,640}.{avif,webp}` | Homepage Hero `/` ONLY | Shared `hero-arch-*` preserved on `/services/{labor-supply,labor-leasing,recruitment}` and `/jobs` |
| **Designer `D01`** | `1915×821` | `about-reception-{640,1024,1376,1915}.{avif,webp}` | `/about-us#profile` (`72%` right-framed desktop) & `/services/hr-consulting` backdrop | Shared `about-hero-*` preserved on `/contact` & `/events` |
| **Designer `D04`** | `1983×793` | `hq-front-banner-{640,1024,1376,1920}.{avif,webp}` | `/careers`, `/news`, `/jobs/:slug` (`scrim="clean"`, `1080px` edge-masked center banner) | Single unified left fade scrim (duplicate `::after` scrims removed on Careers/News) |
| **Designer `D05`** | `1983×793` | `edu-facade-banner-{640,1024,1376,1920}.{avif,webp}` & `edu-facade-intro-{640,1024}.{avif,webp}` (`1024×640` 16:10 crop) | `/education` masthead banner & `.education-directory-photo` intro card | `min-height: clamp(340px, 34vw, 480px)`, `object-position: center 34%` |
| **`AI01` (`MDV-SVC-CARD-RECRUIT-001`)** | `1122×1402` | `svc-card-recruit-portrait-{420,640,1024}.{avif,webp}` | Homepage `.pub-solution-card[data-service-slug="recruitment"]` ONLY (`object-position: center 24%`) | Interpolated `1200×1500` **REJECTED**; `editorial/business-team.webp` untouched for ALL landscape consumers; remains open in `pending.json` for a wide master |
| **Designer `D03` & `D08`** | `941×1672` | *None (`0` published)* | — | **`CANDIDATE_UNMAPPED_HELD`** (`0` matching vertical slots across 14 Canva pages) |
| **Designer `D02` & `D06`** | Flattened UI | *None (`0` published)* | — | **`REFERENCE_ONLY`** (contains baked headings/navigation/stats; never publish) |

## 8. Visual Asset System — Batch 02 Integration (`feat/visual-assets-batch-02`)

Built on top of Wave E (`5ebaacfa0437a7c35a0ac785fc67d27f4d7d462a`, which already includes Batch 01 `f38f7a3c`), Batch 02 integrates 6 vetted conceptual assets (`48` optimized `.avif`/`.webp` derivatives in `public/assets/minhduc-v6/`) while preserving authentic executive/documentary/legal photography and Batch 01 assets:

| Asset / Candidate | Source Master | Published Web Derivatives | Bound Production Slots | Disposition & Constraints |
|---|---|---|---|---|
| **`MDV-HOME-CONTACT-BG-001` (`wide`)** | `1672×941` | `home-contact-bg-{640,1024,1600}.{avif,webp}` | Homepage `.home-b2b-contact` background (`HomeContact.tsx`) | **`PASS_NATIVE_MIN`** (`opacity: 0.22`, left/bottom contrast scrim preserves `#cfe2ff` WCAG AA contrast; zero baked copy) |
| **`MDV-SVC-ADMISSIONS-WIDE-001` (`wide`)** | `1916×821` | `admissions-wide-{480,768,1024,1600,1916}.{avif,webp}` | `/services/college-admissions` `.cb-admissions-frame-media` (`ServiceDecision`) | **`ACCEPT WITH EXCEPTION`** (`4px` under `1920w` nominal target; up to `1.55x` native density vs `1238px` 2x slot; native `1916×821` framing preserved for mobile/tablet with desktop `max-height: 410px` & `object-position: center 28%`) |
| **`MDV-SVC-CARD-EDU-001` (`portrait`)** | `1122×1402` | `svc-card-edu-portrait-{480,640,1024,1122}.{avif,webp}` | Homepage `.pub-solution-card[data-service-slug="college-admissions"]` (`variant="home"`) ONLY | **`ACCEPT HOME PORTRAIT WITH EXCEPTION`** (`1122×1402` vs `1200×1500` target; zero upscale on `<=384px` card up to `2.9x` DPR; landscape consumer remains open) |
| **`MDV-SVC-CARD-SUPPLY-001` (`portrait`)** | `1122×1402` | `svc-card-supply-portrait-{480,640,1024,1122}.{avif,webp}` | Homepage `.pub-solution-card[data-service-slug="labor-supply"]` (`variant="home"`) ONLY | **`ACCEPT HOME PORTRAIT WITH EXCEPTION`** (`minhduc-v18/field-team.webp` untouched for authentic/landscape consumers) |
| **`MDV-SVC-CARD-HRCONSULT-001` (`portrait`)** | `1122×1402` | `svc-card-hrconsult-portrait-{480,640,1024,1122}.{avif,webp}` | Homepage `.pub-solution-card[data-service-slug="hr-consulting"]` (`variant="home"`) ONLY | **`ACCEPT HOME PORTRAIT WITH EXCEPTION`** (`minhduc-v18/learning-space.webp` untouched for `/services` & other consumers) |
| **`MDV-SVC-CARD-RECRUIT-001` (`wide`)** | `1448×1086` (`4:3`) | `svc-recruit-wide-{480,720,1200,1448}.{avif,webp}` | `/services/recruitment` `.cb-capabilities-media` & `/about-us` `.about-vm-photo--vision` ONLY | **`SLOT-MEASURED CONDITIONAL ACCEPT`** (`1448×1086` vs `1600×900` target; zero upscale on `<=589px` slots at `2x`; `editorial/business-team.webp` preserved elsewhere; `1600w+` `16:9` master remains open) |
| **`MDV-SVC-CARD-RECRUIT-001` (`portrait`)** | `1122×1402` | *None (`0` published)* | — | **`REJECTED`** — Batch 01 `svc-card-recruit-portrait-*` (`AI01`) is sharper and better framed |
| **`MDV-SVC-CARD-LEASING-001` (`portrait`)** | `1122×1402` | *None (`0` published)* | — | **`REJECTED (VISUAL DEFECT)`** — foreground spatial-occlusion defect at stone planter edge; preserved `minhduc-v18/industrial-campus.webp` (`object-position: 50% 50%`) |

Open non-blocking inventory items after Batch 02:
- **P0/P1 landscape masters:** `MDV-SVC-CARD-EDU-001-wide` (`1600w+`), `MDV-SVC-CARD-SUPPLY-001-wide`, `MDV-SVC-CARD-LEASING-001` (clean re-render + wide master), `MDV-SVC-CARD-HRCONSULT-001-wide`, and `MDV-SVC-CARD-RECRUIT-001-wide` `1600×900+` (`minhduc-corporate-hero` replacement remains in future visual waves).
- **P2 authentic documentary recovery:** Checked `minhduc-corporate-59381d80.mp4` (`1024×576`, `132.13s`) and certificate scans (`596×842`, `569×805`, `596×843`) against authenticated asset repositories; no higher-resolution authentic master exists in storage, so existing authentic assets remain preserved unchanged (`OPEN_NON_BLOCKING`).

---

## 9. Visual Asset System — Batch 03 Consolidated R3 Integration (`feat/visual-assets-batch-03`)

Branched directly over verified live release `6fdeb3ebacead39718beceb1a2514eb6625d827d` (`feat/pub-svc-ds-01-services-directory`, release run `48216019503`, `pages-dist.tar` SHA-256 `7c31c91f78c768b4be060111f7b41fefec340d27801f69b6baa436f400031d0d`), adding **46** zero-upscale, EXIF-stripped `.avif`/`.webp` derivatives in `public/assets/minhduc-v6/` across 6 evaluated variants:

| Asset / Variant | Source Master | Published Web Derivatives (`public/assets/minhduc-v6/`) | Bound Production Slots | Disposition & Constraints |
|---|---|---|---|---|
| **College Admissions Landscape (Branded)** | `1672×941` | `svc-edu-landscape-{480,720,1200,1672}.{avif,webp}` | `/services` Specialist Card 4 & `/services/college-admissions` Hero (`object-position: 35% 24%`) | **`INTEGRATE`** (`MinhDuc-Official-Logo` verified at wall right; zero upscaling; `svc-card-edu-portrait-*`, `admissions-wide-*`, and `admissions-seminar.webp` preserved) |
| **Recruitment Landscape (Branded, Cleaned)** | `1672×941` | `svc-recruit-landscape-{480,720,1200,1672}.{avif,webp}` | `/services` Specialist Card 3 (`82% 18%`, `16:10`) | **`INTEGRATE`** (incidental tablet silhouette & grey-jacket blue chest tag pixel-cleaned and verified at 400% zoom; `svc-recruit-wide-*` preserved on `6:5` `/education` `tu-xa-quan-tri` + `4:3` capabilities & vision slots to avoid `6:5` edge cropping; `minhduc-working-60s.webp` and `business-team.webp` preserved) |
| **Labor Supply Landscape (Unbranded, Cleaned)** | `1672×941` | `svc-supply-landscape-{480,720,1200,1672}.{avif,webp}` | `/services` Lead Card 1 & `/services/labor-supply` Hero (`object-position: 42% 22%`, 5-locale conceptual alt) | **`INTEGRATE`** (all 4 simulated uniform chest badges pixel-cleaned; authentic `minhduc-v18/field-team.webp` & `svc-card-supply-portrait-*` preserved) |
| **Labor Leasing Portrait (Branded)** | `1122×1402` | `svc-card-leasing-portrait-{480,640,1024,1122}.{avif,webp}` | Homepage `.pub-solution-card[data-service-slug="labor-leasing"]` (`object-position: center 48%`) ONLY | **`INTEGRATE` (Slot-Measured Exception)** (covers `<=384px` card at `2x` DPR with `1.46x` headroom and zero foreground occlusion; `industrial-campus.webp` preserved for `/services/labor-leasing` & landscape slots) |
| **Labor Leasing Campus Alternate / Campus Re-export** | `1600×900` *(existing)* | `svc-leasing-campus-{480,720,1200,1600}.{avif,webp}` | `/services` Lead Card 2 (`object-position: 65% 44%`) | **`RETAIN_EXISTING`** + **`OPEN_SOURCE_REQUIRED`** (rejects landscape architecture alternate; re-emits full-resolution `1600w` campus derivatives for `/services` Card 2; future dedicated `1600×900` leasing operations photo remains open non-blocking) |
| **HR Consulting Landscape (Small-Slot Native Crop)** | `1120×630` | `svc-hrconsult-card-{480,720,1120}.{avif,webp}` | `/services` Specialist Card 5 (`560px` desktop `sizes`, `object-position: 50% 45%`) ONLY | **`INTEGRATE` (Small-Slot Exception Only)** + **`OPEN_SOURCE_REQUIRED`** (`1120w` safe at `2x` DPR for `<=420px` card slots; `>=1600×900` landscape master remains open non-blocking; `learning-space.webp` preserved everywhere else) |

---

## 10. MDS-REC-01 Selective Unified Design System Reconciliation (`feat/mds-rec-01-unified-ds-integration`)

- **Reconciled Official Base (`f9f284d5` / Released Live `6194a782`):** Rebased cleanly over Batch 03 (`VISUAL-ASSETS-B03-EPOCH-01`) while preserving all 46 Batch 03 derivatives, PR #80 (`PUB-SVC-DS-01` `.cb-services-index`), Batch 01/02 visual assets, Waves A–E (`CMS-PII-V2`, `CMS-CONTENT-V2`), ADD-01/02, and locked Header/CMS/Security files.
- **DTCG Design Token Registry & Component Contracts:** Added machine-readable W3C DTCG registry (`src/design-system/tokens/tokens.dtcg.json`, `113` tokens incl. `ADV-M09` `pub.form.borderInteractive` `#6485A8`), component contract matrix (`src/design-system/contracts/component-contracts.md`, `DS-01..DS-25`), zero-exemption token parity gate (`npm run test:tokens`, `28` manifest assets), and fail-closed base/boundary guard (`npm run test:scope-lock`).
- **Typography, Motion & Cross-Workstream Integration:** Restored `Be Vietnam Pro` primary UI/body stack with strict `.site-header` `Roboto`/`Inter` isolation and CMS V5.1 `Inter Variable` separation, reconciled HR2B motion timing (`RevealFrame delayMs={300}` + `200/400/600/800ms -> 4800ms`, `4000ms` counter, `scale(.6)` reveal frame release), unified `strokeWidth={1.75}` iconography in `ServiceShowcase` / `ServicesPages` / `Education`, removed `--pub-gold-500` in favor of `--cb-red`, and fixed `PublishedArticleSnapshot.isFeatured` draft/published snapshot isolation across CMS V5.1 and `/news?demoPreview=1` + `/events?demoPreview=1`.

## 11. VA2, `MDS-ADV-01-FH` & `SEC-UPSTREAM-01` Integrated Freeze (`feat/va2-visual-asset-system-v2`)

- **VA2 Approved Asset Integration (`2030ce4c`):** Integrated Pack 1 `MDV-SVC-CARD-LEASING-001` (`svc-leasing-ops-{480,720,1200,1672}.{avif,webp}`, `1672×941`) on `/services/labor-leasing` and `VA2-NEWS-13` (`news-gifts-clean{-480,-960,}.{avif,webp}`, `1184×748`) on Article `#13` + `/events`, resolved `BG-03`/`BG-04`/`BG-05` masthead scrims, and quarantined `D03`/`D08` + unverified/blocked image requests pending `FH-PO-03` rights & slot QA.
- **`MDS-ADV-01-FH` Hardening (`78bbf4c`):** Closed `ADV-M01`–`ADV-M11` (Stat Counter timing, mobile lazy/preload optimization across `19/19` public routes, localized `public/404.html`, Education mobile banner scrim, CJK CDP verification, `16px/28.8px` editorial typography, `--pub-form-border-interactive` `SC 1.4.11` & `F02` `:hover` `#1764C7` `5.448:1`).
- **`SEC-UPSTREAM-01` Security Remediation (`FH-PO-01`):** Remediated CodeQL alerts `#7`–`#12` across `cms-v5/src/data/structuredContent.ts` (O(n) stack HTML stripper + sandwich PII redaction), `tests/business-info.mjs` (`Array.isArray && .some`), and `scripts/build-cms.mjs` (allowlist + pure static attribute-driven `404.html`/locale-shim scripts), with `SEC_UPSTREAM_01_ALLOWLIST` in `scope-lock.check.mjs` preserving all `LOCKED_EXACT` & `LOCKED_PREFIXES` boundaries.
