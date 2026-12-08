# Corporate Blue V6 Design System, W3C DTCG 2025.10 Tokens & Asset Governance Matrix

**Branch:** `refine/pub-v6-strict-reference-conformance`  
**Audit Scope:** Strict Canva 14-page specification conformance, W3C DTCG 2025.10 token governance (`99` tokens, `27` manifest entries), Unified 24-Domain Design System (`DS-01`..`DS-24`), background preservation (`REV-11`), and Locked Header / CMS V5.1 isolation.

---

## 1. W3C DTCG 2025.10 Token Architecture & Parity Enforcement

Token governance is codified inside the repository alongside automated build-gate verification:

| Artifact | Purpose & Measured Scope | Link |
|---|---|---|
| **Token Registry** | `99` design tokens covering color, typography, spacing, radius, elevation, motion duration/easing/travel, and media ratios | [tokens.dtcg.json](../../src/design-system/tokens/tokens.dtcg.json) |
| **Component Contracts** | Cross-surface ownership boundaries, locked-file invariants, form validation (`F01`–`F06`), and reveal placement rules | [component-contracts.md](../../src/design-system/contracts/component-contracts.md) |
| **Automated Parity Gate** | Verifies all `99` DTCG tokens, `0` undefined token references across stylesheets, `27` `media-manifest.json` disk entries, and `0`-diff locked surfaces | [token-parity.check.mjs](../../src/design-system/contracts/token-parity.check.mjs) |

### Wave D1 Token & Stylesheet Normalization
Replaced raw hex literals, legacy `--md-red-hover` references, and mobile border overrides across `src/contact-reference.css`, `src/Consultation.css`, `src/pages/info/partners-reference.css`, `src/demo-preview.css`, and `src/attachment-picker.css` with unified `--cb-*` / `--pub-*` custom properties. Normalized `src/masthead-photography.css` asset URLs to `/assets/minhduc-v6/` to eliminate Vite build-time unresolved-asset warnings.

---

## 2. Semantic Palette & Tokens (`src/public-tokens.css` & `src/corporate-v6-pages.css`)

| Role | CSS Token | Value | Purpose |
|---|---|---|---|
| **Deep Navy** | `--cb-navy` / `--pub-ink-heading` | `#09234F` | Display headlines, card titles, active pills, dark process/CTA/detail surfaces (`#061838` footer `--cb-navy-deep`) |
| **Corporate Blue** | `--cb-blue-corp` / `--pub-link` | `#103E8D` | Secondary gradients, high-contrast interactive links (including darkened `.ed-actions` `#103E8D`), Leadership panels |
| **Primary Blue** | `--cb-blue-primary` | `#1764C7` | Kicker accents, focus outlines, Education/filter active tabs (`#427DC9` watermark numbers meeting `>= 3:1` large-text/graphic contrast where required and `#427DC9` roadmap digits) |
| **Brand Red** | `--cb-red` / `--pub-accent` | `#D51F35` | Primary CTA buttons (`#B3182B` `--cb-red-hover` also used on `.jobs-reset` over `#F2F6FC` canvas), `.about-vm-bar` accent bar, stat `+` `<sup>` |
| **Sky Blue** | `--cb-sky` | `#B9DDF5` | Atmospheric radial glow, card medallion rings (`#A7CBEF` `--cb-border-strong`), dark-band divider lines |
| **Ice Blue** | `--cb-ice` / `--pub-surface-blue` | `#EAF5FD` | Hero base sky, `.info-service-customers` band, salary boxes, metric/badge washes |
| **Canvas** | `--cb-canvas` / `--pub-surface-tint` | `#F6FAFE` | Primary body canvas (`#F2F6FC` / `#F6FAFE` alternating light surfaces) |
| **Body Ink** | `--cb-ink-body` / `--pub-ink-muted` | `#334E68` / `#4A6580` | Body paragraphs and metadata meeting `>= 4.5:1` contrast over light canvases |
| **Hairline Border** | `--cb-border` | `#CFE2F5` | Crisp `1px` borders on metric tiles, partner cards, active job selection pills, certificates, FAQs, forms |
| **Shadows & Radius** | `--pub-shadow-card` / `--pub-shadow-panel` | `0 6px 20px rgba(9,35,79,.06)` / `0 16px 40px rgba(9,35,79,.14)` | Restrained card elevation (`16px`–`18px` card, `12px` tile, `20px` panel, `10px` input) |

---

## 3. Unified 24-Domain Design System Standard (`DS-01`..`DS-24`)

| Domain | Architecture & Tokens Applied | Verification Boundary |
|---|---|---|
| `DS-01` Brand & Palette | Unified `--cb-*` and `--pub-*` DTCG-backed custom properties across Public routes | Isolated from Locked Header & `/admin-demo/` |
| `DS-02` Typography Scale | `Montserrat` (700/800 headings) + `Be Vietnam Pro` (`--font-body` fixed to resolve `Be Vietnam Pro`, not `Roboto`) | Fluid `clamp()`, CJK `letter-spacing: 0`, Korean `word-break: keep-all` |
| `DS-03` Font Asset Strategy | Local `.woff2` subsets with `Be Vietnam Pro Fallback` / `Montserrat Fallback` metrics | Self-hosted `195 KB` V6 font pack + SIL OFL 1.1 |
| `DS-04` Spatial Rhythm | `--pub-section-y`, `--pub-rail-std` (`1200px`), `--pub-rail-wide` (`1280px`) | Tight proportional Education masthead (`230px–320px`) & uniform section cadence |
| `DS-05` Container & Grid System | `1200px`/`1280px`/`1320px` responsive containers | `0` horizontal overflow at `390px`, `1280px`, `1440px` (`Chromium/Firefox/WebKit`) |
| `DS-06` Shape & Elevation | Full-bleed edge-to-edge top image radii on desktop news archive; clean bordered pills on `.jobs-filter-selection` | No protruding 1px hero pseudo-frames on inner service banners |
| `DS-07` Header Isolation | Locked `src/Header.tsx`, `src/sprint-navigation.css`, `src/locale-selector.css` | Exact `80px` desktop / `72px` mobile bar untouched (`0` diff bytes) |
| `DS-08` Architectural Hero Stack | Clean AVIF/WebP architectural backdrops (`hero-arch-*`, `about-hero-*`) + `HeroCurveDivider` | Preserved brand backdrops rendered sharp up to `1920px` |
| `DS-09` Dark/Light Band Rhythm | `.pub-on-dark` high-contrast token inversion; strengthened mobile Solution gradient scrim & removed 2-line mobile clamp | High-contrast white copy over photography and dark Navy panels |
| `DS-10` SVG & Vector Layers | Inline theme-scoped `HeroCurveDivider`, `IndustrialSkyline`, `WorldMapDots` with React `useId()` | Zero duplicate SVG `id` collisions |
| `DS-11` Iconography & Badges | Consistent `lucide-react` icons, numeric medallions (`01..06`), aligned pillar discs (`01..05` center-matched `min-height: 70px`), unobscured red `Tuyển gấp` badges (top-right arrow removed) | Mobile setup pillar numbers (`01..05`) remain visible `< 960px` |
| `DS-12` Interactive Controls | Unified pill buttons, visible focus rings (suppressed on non-interactive `section/article/h2/div[tabindex="-1"]` programmatic targets) | **`>= 44×44px`** mobile hit targets verified live on all interactive buttons/links/inputs |
| `DS-13` Form Contracts (`F01`–`F06`) | Shared `f01FieldError`, visible localized placeholders on Education dark-blue inputs, `recheckField`, local `AttachmentPicker` | Full input readability + zero silent network posts |
| `DS-14` Service Page System | Tailored layouts (`labor-supply`, `labor-leasing`, `recruitment`, `hr-consulting`, `college-admissions`) + `.cb-service-pager` | `.cb-pill` `<h1>` preserved for test contract with `0` Axe violations |
| `DS-15` Jobs & Company Tab UX | Real `Công ty` tab (`#jobs-tab-company`), selection chips placed outside `.jobs-filters` Royal Blue form (`!internal`), inline `F03/F04` | Clean visual separation on `#F2F6FC`; full description card without empty outer shell |
| `DS-16` Editorial & Article Reader | News 2-col featured + 3-col full-bleed top-thumb grid (`eagerImage={page===1}`); Reader (`P14`) portrait shrink-wrap (`fit-content`) + accessible `#103E8D` back link | Compact mobile filter pills (`gap: 6px`, `min-height: 44px`, no orphaned separators) |
| `DS-17` Responsive Breakpoints | Verified live across `390×844` mobile & `1280×800` / `1440×900` / `1920×1080` desktop | Equal-height 4-col mobile intake badges on `/education` (`repeat(4, minmax(0, 1fr))`) |
| `DS-18` HR2B Motion Physics | Fixed `(0,7,0)` stat specificity shadowing; outer `<RevealFrame>` on card groups & job descriptions; `overflow-y: visible` on reveal containers | Exact `300/500/700/900ms` stat delays (`1s ease`), `scale(.6)` zoom, `300/400/500ms` Service card rhythm |
| `DS-19` Motion & Tab A11y | Visible `#history-panel` `.is-compact`/`.is-expanded`, `Arrow/Home/End/Escape` focus, `@media (prefers-reduced-motion: reduce)` | `0s` reveal transition duration and immediate final stats under reduced motion |
| `DS-20` Critical Rendering Path | `sizes="110px"` home thumbnails, eager archive first-page thumbnails, removed `loading="lazy"` on `/contact` map iframe | Immediate map embed rendering on mobile & desktop |
| `DS-21` Five-Locale Parity | Complete `vi/en/zh/ko/ja` static catalogs + localized `Goertek`, `Foxconn`, `GELEX` titles/aria labels in `PartnersGrid.tsx` & `common.json` | **`0` non-VI partner leaks** verified live across `/en`, `/zh`, `/ko`, `/ja` |
| `DS-22` Claim & Asset Compliance | Exact 3 PO-cleared leaders, redacted certs (`DEC-V6-02`), replaced stock mic hero image on `/services/college-admissions` & duplicate `hero-arch` on `/education` | Verified `27/27` `media-manifest.json` disk dimensions (`0` diffs) + `480w`/`960w` editorial WebPs |
| `DS-23` Security & Privacy | Static SSR prerender, safe DOM/CSV/OOXML encoding, zero EXIF on certs/portraits | `scan-artifact.mjs` (`0` findings across `640` files) & `sast-static-check.mjs` (`0` findings) |
| `DS-24` Dual-Host & CMS Boundary | Root (`/`) Workers parity + `/WebMinhDuc/` GitHub Pages mount + isolated Locked CMS V5.1 `/admin-demo/` | Byte-for-byte parity on `dist/admin-demo/index.html` (`c0304fa8...`) |

---

## 4. `media-manifest.json` & Asset Governance Register

All `27` entries in `src/media-manifest.json` match exact on-disk asset dimensions (`0` dimension mismatches verified by `token-parity.check.mjs`), including generated `480w` WebP variants (`public/optimized/assets/editorial/*-480.webp`) alongside `960w` sources for `business-team` and `admissions-seminar`.

| Asset / Folder | Purpose & Placement | Control / Stage F Update |
|---|---|---|
| `public/assets/editorial/business-team.webp` (+ `-480.webp`) | `/about-us` Vision/Mission, `/services/college-admissions` Hero card, `/education` cards | Replaced `admissions-seminar.webp` (podium mic) on `/services/college-admissions` hero and replaced repeated congress banner on `"Thương mại điện tử"` (`/education`) |
| `public/assets/minhduc-working-60s.webp` | `/education` Intro companion card | Replaced duplicate `hero-arch` photo on `/education` via `responsiveImage()` |
| `public/assets/minhduc-v6/cert-{labor-leasing,business-registration,escrow-deposit}.webp` | About Legal & Certificates `#achievements` + modal viewer | Redacted DOB/CCCD/bank/non-canonical phone; EXIF stripped |
| `public/assets/minhduc-r2/leader-{ha-ngoc-trung,duong-thi-luyen,do-thi-thu}.webp` & `*-cutout.webp` | `#leadership` 3-col symmetric grid & `#open-letter` cutout (`400×580`) | Strictly the 3 PO-cleared executive portraits; red bar `.about-vm-bar` restored |
| `public/assets/minhduc-v6/{hero-arch,about-hero}-{640..1920}.{avif,webp}` | Preserved daylight architectural hero & banner layers (`REV-11`) | `fetchpriority="high"`, sharp at `1920px` |
| `about-team*`, `contact-team*`, `team-flag-salute*` | Legacy seeded assets | Zero public UI usage; retained on disk solely for locked `tests/cms-w1-store.mjs:51` |
| **External Offline PO Asset Handoff (`approved/`)** | Private offline ChatGPT/Photoshop asset workflow | Remains empty (`0` supplied external images); documented transparently so no pending conceptual replacement is represented as final photography |
