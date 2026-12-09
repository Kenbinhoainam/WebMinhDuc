# MinhDucWeb Corporate Blue V6 + Services Directory — Component & Token Contracts (MDS-REC-01)

Canonical specification reconciled from **PR #75 (Unified Design System `5a120891`)** onto official released baseline **PR #80 (`6fdeb3eb`)**, preserving **Waves A–E**, **PII Vault**, **Structured Content**, **ADD-01/02**, **Batch 01/02**, and **Services Directory (`DS-25`)**.

## 1. Design Authority Hierarchy
1. **PO-Supplied Visual & Directory Authority:** Preserve PR #80 Services Directory (`/services`, `.cb-services-index`, `ServicesDirectoryPage.tsx`, `services-directory.css`) alongside Canva Visual Targets 01–14, keeping official logo, legal certificates, authentic team/leadership photography, and verified architectural/industrial banners intact.
2. **Wave A–E & Batch 01/02 Invariants:** Preserve unified `GeneralContactForm` (F01–F06 session receipts without `.form-mode`), `ADD-01` two-line home business intro heading with dynamic partner metrics (`36+`, `80+`, `15+`, `95%`), `/events` archive, internal job status cards (`job-internal-status`), CMS V5.1 `/admin-demo/` PII Vault, and Batch 01 critical asset preloads (`home-hero-*`, `about-reception-*`, `edu-facade-banner-*`).
3. **Typography (`quangminhholdings.vn` + Locked Header/CMS Isolation):**
   - Public surfaces use self-hosted SIL OFL 1.1 `Montserrat` (700/800 display headings) and `Be Vietnam Pro` (400/500/600/700 prose/UI via `--font-body` / `--pub-font-body`) with Arial metric-matched fallback metrics and localized CJK stacks (`Noto Sans SC/KR/JP`) across `vi`, `en`, `zh-Hans`, `ko`, `ja`.
   - Locked Header (`.site-header`) explicitly pins `--font-body` to `Roboto` and `--font-display` to `Inter` (plus CJK fallbacks) in `src/public-tokens.css` and `scripts/prerender.mjs`, while CMS V5.1 (`/admin-demo/`) remains isolated on `Inter Variable`.
4. **HR2B Motion & Interaction:**
   - Bidirectional AOS scroll reveals (`1000ms ease`, `100px` translation / `zoom-in-up scale(0.6)`), interactive/focus protection (`:focus-within`), `overflow: visible` on reveal ancestors (`:where()` low specificity in `home-about.css`), `CountUp` (`4000ms` `easeOutExpo`, `200ms` delay, `600ms` stagger; Home stat delays `300ms / 500ms / 700ms / 900ms`), `500ms ease-in-out scale(1.05)` image zoom, `150ms cubic-bezier(0.4,0,0.2,1)` UI button transitions, preserved carousel (`3000ms / 450ms` + visible Pause), and strict `prefers-reduced-motion: reduce` zero-motion collapse.
5. **Editorial Reader (`vinmec.com` + Canva P14):**
   - Full-width `.ed-story-head` (`h1` + meta + `.ed-share` + `.ed-lead`) positioned cleanly above the 2-column `.ed-reader-grid` (`1fr 360px`) so article body top aligns with sidebar sticky card; collapsed `<details>` TOC (`Mục lục`); `16px / 1.8` prose readability; localized CTA label on `.pub-news-card` / featured editorial cards.
6. **Strictly Locked Surfaces (`scope-lock.check.mjs` fail-closed enforced):**
   - Zero diff vs reconciled base: `src/Header.tsx`, `src/sprint-navigation.css`, `src/locale-selector.css`, `src/jobs-data.ts`, `src/partners.ts`, `src/admin-demo/**`, `scripts/security/**`, `.github/workflows/release-and-rollback.yml`.
   - `cms-v5/**` is locked against UI/workflow redesign; only the scoped WP-R4 `PublishedArticleSnapshot.isFeatured` isolation fix (`fixture.ts`, `editorialWorkflow.ts`, `demoAdapter.ts`, and their Vitest specs) is allowlisted.

## 2. Token Architecture & Verification Gates
- **W3C DTCG Registry (`src/design-system/tokens/tokens.dtcg.json`):** 99 canonical tokens (`--cb-*`, `--pub-*`, `--motion-*`) covering palette, gradients, focus rings, icon stroke, typography families/scale, radii, shadows, spacing/rails, and motion durations/easings.
- **Runtime CSS & Prerender Sync:** `src/public-tokens.css` defines `:root`, CJK stacks, and `.site-header` font lock; `scripts/prerender.mjs` mirrors critical inline tokens and `.site-header` font lock.
- **Automated Gate (`npm run test:tokens` & `npm run test:scope-lock`):** Enforces DTCG `$value` + alias resolution equality against `com.minhduc.cssValue` and `public-tokens.css`, `prerender.mjs` critical sync, `.site-header` font lock, zero undefined `--cb-*`/`--pub-*`/`--motion-*` references, exact binary dimension verification (`PNG`, `JPEG`, `WebP`, `AVIF`) against `src/media-manifest.json`, and fail-closed git lock checks.

## 3. Shared Layer & Component Contracts (DS-01..DS-25)

| ID | Contract Scope | Key Component / CSS Module | Key Props, Tokens & Invariants |
|---|---|---|---|
| **DS-01** | Core Color Palette | `public-tokens.css`, `tokens.dtcg.json` | `--cb-navy` (`#09234F`), `--cb-blue-corp` (`#103E8D`), `--cb-blue-primary` (`#1764C7`), `--cb-blue-mid` (`#288AE2`), `--cb-red` (`#D51F35`), `--cb-canvas` (`#F6FAFE`), subtle/semantic surfaces & borders |
| **DS-02** | Typography & Header Lock | `brand-type.css`, `public-tokens.css`, `prerender.mjs` | `:root --font-body: Be Vietnam Pro`; `.pub-type` + `main#main > :not(.home-hero)` use `--pub-font-body` / `--pub-font-heading`; `.site-header` locks `Roboto` / `Inter` across all 5 locales |
| **DS-03** | Elevation, Radius & Rails | `public-tokens.css` | `--pub-radius-card` (`16px`), `--pub-radius-tile` (`12px`), `--pub-radius-panel` (`20px`), `--pub-shadow-card/tile-hover/panel`, `--pub-rail-std/wide/compact` |
| **DS-04** | Focus & Iconography | `public-tokens.css`, `CorporateLayers.tsx` | `--pub-focus-ring` (`>=3:1`), `--pub-focus-ring-dark` (`#FFFFFF`), `--pub-icon-stroke: 1.75` across `lucide-react` & shared brand SVGs |
| **DS-05** | Brand Separators & Vectors | `CorporateLayers.tsx` | `HeroCurveDivider`, `ZaloIcon`, `FacebookIcon`, `CoreValueIcon` (including `companion` SVG), shared by `Footer`, `SupportTools`, `AboutPage` |
| **DS-06** | Architectural Backdrops | `CorporateLayers.tsx`, `corporate-v6-pages.css` | `ArchBannerBackdrop` (`scrim?: 'left-fade' \| 'clean'`, mobile `<source>`), `IndustrialSkyline`, `WorldMapDots` |
| **DS-07** | Motion Primitives & Delays | `motion.css`, `home-about.css` | `--motion-t1/t2/t3/t-zoom`, `--motion-travel/travel-x`, `Reveal` bidirectional replay, `:where()` specificity keeping reveal overflows visible |
| **DS-08** | Locked Header & Locale Switcher | `Header.tsx`, `sprint-navigation.css`, `locale-selector.css` | Single-row desktop 7-group horizontal nav + hover submenu, flag selector (`vi/en/zh/ko/ja`), mobile drawer, transparent-on-home -> scrolled glass |
| **DS-09** | Home Hero Stage | `HomeHero.tsx`, `hero-media.css` | Full-bleed video + end-brand lockup (`Be Vietnam Pro`/`Montserrat`), `--pub-h1-hero`, dual pill CTAs with icons, bottom `HeroCurveDivider` |
| **DS-10** | Home About & 4 Stat Cards | `HomeAbout.tsx`, `home-about.css` | Preserves `ADD-01` two-line heading (`pub-about-heading-line`), `data-stat-idx` delays (`300/500/700/900ms`), `4000ms` counter, pauseable gallery rail |
| **DS-11** | Home Services Showcase | `ServiceShowcase.tsx`, `service-showcase.css` | 5-pillar interactive/carousel showcase synchronized with `services` catalog and Services routes (reconciled with Batch 03 in Stage 2) |
| **DS-12** | Home Partners Strip & Page | `PartnersStrip.tsx`, `PartnersGrid.tsx`, `partners-reference.css` | Pauseable partner strip + localized partner captions (`Goertek`, `Foxconn`, `GELEX`) across all 5 locales |
| **DS-13** | Home Editorial Showcase | `HomeEditorial.tsx`, `EditorialCard.tsx`, `home-editorial.css` | Editorial cards with subtle elevation tokens and localized chevron `"Xem chi tiết"` CTA |
| **DS-14** | Home B2B Contact & Forms | `HomeContact.tsx`, `GeneralContactForm.tsx`, `contact-home.css` | Preserves unified F01–F06 validation & session receipt without `.form-mode`; high-contrast gradient/surface tokens & `48px`/`50px` inputs |
| **DS-15** | Corporate Footer & Support Tools | `Footer.tsx`, `footer-reference.css`, `SupportTools.tsx` | Shared `FacebookIcon`/`ZaloIcon`, compact desktop hover targets (`@media (hover: hover) and (pointer: fine)`), `>=44px` touch targets, single support launcher |
| **DS-16** | About Page & Profile Viewer | `AboutPage.tsx`, `about-reference.css` | Company introduction, `#profile` capacity viewer + Batch 01 `about-reception` hero, legal/activity photo bands, 4 metric tiles |
| **DS-17** | Service Detail Template | `ServicesPages.tsx`, `services-reference.css` | `.cb-svc-hero` with `<h1>{titleNode}</h1>` pill + dual-tone visual tagline, `.cb-setup-diagram`, 2-column `.cb-faq`, `.cb-service-pager` (scoped `.cb-svc-page` without breaking PR #80 `.cb-services-index`) |
| **DS-18** | Recruitment & Jobs Portal | `JobsPages.tsx`, `jobs.css` | Single-row desktop blue filter bar preserving `#jobs-more-filters` in DOM, internal job status badges (`.job-internal-status`), full-width `.job-detail-body`, zero-text SVG checkmarks |
| **DS-19** | Careers Lifecycle Page | `CareersSections.tsx`, `Careers.css` | Career paths, FAQ accordion, testimonial rail with accessible controls & focus rings |
| **DS-20** | Vocational Education Page | `Education.tsx`, `education.css` | Batch 01 `edu-facade-banner` hero, `1.25fr 440px` balanced intake layout, WCAG AA `#09234F` on `#F59E0B` primary CTA |
| **DS-21** | News Archive & Events | `EditorialPages.tsx`, `editorial-reference.css` | `/news`, `/events` archive, CMS bridge integration respecting live `publishedSnapshot.isFeatured` isolation |
| **DS-22** | Editorial Article Reader | `EditorialPages.tsx`, `editorial-reference.css` | Full-width `.ed-story-head` above `.ed-reader-grid` (`1fr 360px`), collapsible `<details>` TOC, `16px / 1.8` prose, centered captions |
| **DS-23** | Contact Page & Interactive Map | `Contact.tsx`, `contact-reference.css`, `demo-preview.css` | `.pub-contact-panel`, `GeneralContactForm`, office tabs & preserved `Mapbox`/`leaflet`-free architectural office panels |
| **DS-24** | Attachment & Support Modals | `attachment-picker.css`, `Consultation.tsx`, `Consultation.css` | Consistent `--cb-*` borders/focus/semantic validation states across upload & booking workflows |
| **DS-25** | Services Directory Index (PR #80) | `ServicesDirectoryPage.tsx`, `services-directory.css`, `tests/services-directory-design.mjs` | Preserved intact from PR #80 (`6fdeb3eb`): 4-band executive directory layout, `admissions-seminar.webp` Card 4, untouched `.cb-services-index .pub-eyebrow` typography |

## 4. Visual Target Crosswalk (Canva 01–14 + PR #80 + Waves A–E)
| Page Route | Canonical Contract IDs | Batch 01/02/03 & PR #80 Ownership Boundary |
|---|---|---|
| `/` (Home) | `DS-01..15` | Stage 1 updates Hero/About/Partners/Editorial/Contact/Footer; `ServiceShowcase` Stage 2 after Batch 03 |
| `/about-us`, `/about-us#profile` | `DS-05, DS-06, DS-16` | Batch 01 `about-reception` hero preloads & ADD-02 facts preserved |
| `/services` | `DS-25` | Owned by PR #80 / Batch 03; strictly preserved in Stage 1, verified end-to-end in Stage 2 |
| `/services/:slug` | `DS-06, DS-17` | Deferred to Stage 2 alongside Batch 03 visual derivatives; `.cb-svc-page` scoped |
| `/jobs`, `/jobs/:slug`, `/saved-jobs` | `DS-18` | Stage 1 applies `JobsPages.tsx`/`jobs.css` preserving internal job cards & `MD005: closed` |
| `/careers` | `DS-19` | Stage 1 reconciles `CareersSections.tsx`/`Careers.css` |
| `/education`, `/consultation` | `DS-20, DS-24` | `Consultation` in Stage 1; `Education` in Stage 2 after Batch 03 |
| `/news`, `/news/:slug`, `/events` | `DS-13, DS-21, DS-22` | Stage 1 updates reader/card/CTA i18n & WP-R4 `publishedSnapshot.isFeatured` isolation |
| `/partners`, `/contact` | `DS-12, DS-23, DS-24` | Stage 1 reconciles partner i18n, map visibility, and contact styles |
| `/admin-demo/` | Locked (`scope-lock`) | Isolated CMS V5.1 UI (`Inter Variable`), PII Vault intact, only `isFeatured` snapshot bug fixed |
