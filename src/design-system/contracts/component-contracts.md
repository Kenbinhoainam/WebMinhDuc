# MinhDucWeb Corporate Blue V6 — Component & Token Contracts (DS-01..DS-24)

## 1. Design Authority Hierarchy
1. **PO-Supplied Canva Designs (01–14, 02b):** Authoritative static visual specifications across all band targets.
2. **Existing Official Background Imagery:** Preserve architectural and industrial visual identity (`hero-arch-*`, `about-hero-*`, `industrial-campus`, `learning-space`, `recruitment-event`, `culture-birthday`, `field-team`, `business-team`, `admissions-seminar`), correcting scrims, CSS URL prefixes (`/WebMinhDuc/assets/...`), and aspect/crop fidelity.
3. **Typography (`quangminhholdings.vn`):** Self-hosted SIL OFL 1.1 `Montserrat` (headings, 700/800) and `Be Vietnam Pro` (body, 400/500/600/700) with Arial metric-matched fallback metrics; CJK fallbacks (`Noto Sans SC/KR/JP`) in `vi/en/zh/ko/ja`. Every route uses `--pub-font-body` / `--pub-font-heading`.
4. **Motion & Interaction (`hr2b.com` + locked overrides):** AOS scroll reveals (`1000ms ease`, `100px` translation / `zoom-in-up scale(0.6)`, `offset: 100`, bidirectional scroll replay with interactive/focus protection), `CountUp` (`4000ms` `easeOutExpo`, `200ms` delay, `600ms` stagger, Home stat card delays `300/500/700/900ms`, Services `300/400/500ms`), `500ms ease-in-out scale(1.05)` image zoom, `150ms cubic-bezier(.4,0,.2,1)` UI button transitions, while strictly preserving locked PO carousel (`3000ms / 450ms` + visible Pause) and `prefers-reduced-motion: reduce`.
5. **Editorial Reader (`vinmec.com` + Canva P14):** Full-width header block (`h1` + meta + `.ed-share` + `.ed-lead`) positioned cleanly above the 2-column `.ed-reader-grid` (`1fr 360px`) so body column starts align horizontally with the sidebar card; collapsed `<details>` TOC (`Mục lục`); `16px / 1.8` prose readability; centered `12px` captions.
6. **Locked Surfaces (Zero Diff vs Base `7575aeb`):** `src/Header.tsx`, `src/sprint-navigation.css`, `src/locale-selector.css`, `cms-v5/src/**`, `src/admin-demo/**`, `scripts/security/**`, `.github/workflows/release-and-rollback.yml`, `src/jobs-data.ts` (`MD005: 'closed'`).

## 2. Token Architecture
- **DTCG Source (`src/design-system/tokens/tokens.dtcg.json`):** W3C Design Tokens Community Group 2025.10 canonical schema for `--cb-*`, `--pub-*`, and `--motion-*`.
- **Runtime CSS (`src/public-tokens.css`):** First-layer semantic tokens mapped directly from `--cb-*` palette/gradients and empirical motion constants, mirrored into `scripts/prerender.mjs` `sharedCriticalParts`.
- **Token Hygiene:** Zero undefined `var(--cb-*)`, `var(--pub-*)`, or `var(--motion-*)` references across public CSS or prerender critical styles (`token-parity.check.mjs` enforced).

## 3. Shared Layer & Pattern Contracts (DS-01..DS-24)
| ID | Contract Scope | Key Props / Invariants |
|---|---|---|
| **DS-01..04** | Palette, Type, Elevation, Focus | `--cb-navy` (`#09234F`), `--cb-blue-primary` (`#1764C7`), `--pub-font-body`, `--pub-focus-ring` (`>=3:1`), `--pub-icon-stroke: 1.75` |
| **DS-05..07** | Structural Backdrops & Dividers (`CorporateLayers.tsx`) | `HeroCurveDivider` concave smile (`#D51F35 -> #103E8D`), `IndustrialSkyline`, `WorldMapDots`, `ArchBannerBackdrop` (`scrim?: 'left-fade' | 'clean'`, mobile `<source>`) |
| **DS-08..10** | Shared Brand Vectors & Core Icons | `ZaloIcon`, `FacebookIcon` shared across `Footer` & `SupportTools`; `CoreValueIcon` (including `companion` handshake SVG); `lucide-react` `strokeWidth={1.75}` |
| **DS-11..13** | Hero Split, Service Bands & Cards | `.cb-svc-hero` keeping `<h1>{titleNode}</h1>` pill + bold dual-tone tagline (`clamp(28px,3vw,42px)`); clean photography scrims; borderless `.cb-setup-diagram` (`repeat(5, 78px)`) |
| **DS-14..16** | Process Tabs, FAQ & Pagers | `.cb-process-band`/`.cb-process-panel` flush outcome card; independent 2-column flex FAQ (`columns={2}`) preventing row stretch gaps; `.cb-service-pager` |
| **DS-17..19** | Recruitment & Jobs Surfaces | Single-row desktop blue search band keeping `#jobs-more-filters` in DOM for filter restoration; zero-text SVG checkmarks in `Quyền lợi`; `.job-detail-body` full-column width |
| **DS-20..22** | Education & News Surfaces | Inverted-gap fix (`1.25fr 440px`) in Education intake; accessible WCAG AA `#09234F` on `#F59E0B` CTA; pure-CSS reduced-motion single slide on `/news` |
| **DS-23..24** | Forms, Footer & Editorial Reader | Preserved `.pub-contact-panel` (`minmax(0,1fr) minmax(0,560px)` at `1440px`) and 48px/50px inputs; compact desktop links (`@media (hover: hover) and (pointer: fine)`) vs `>=44px` touch targets; full-width `.ed-story-head` |
