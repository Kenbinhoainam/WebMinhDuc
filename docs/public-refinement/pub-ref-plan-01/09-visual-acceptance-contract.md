# PUB-REF-PLAN-01 · 09 — Visual acceptance contract

The PO decides visual acceptance. This contract defines the evidence Gemini must produce so the PO can decide quickly, and the objective gates that must pass before anything is shown to the PO.

## 1. Evidence rules

- Every section needs a **side-by-side comparison** at 1440 and 390: Live baseline ([01 §2](01-live-baseline-audit.md#2-homepage-section-inventory-live)), reference ([02](02-template-and-reference-research.md); private evidence ID), and candidate screenshot.
- Capture with Playwright and Chrome stable, DPR 1, `reducedMotion: 'no-preference'`, after reveals settle (≥ 1.3 s after scroll), fonts loaded (`document.fonts.ready`). Hero: capture the poster state (video blocked by route interception) and the end-card state (`currentTime = duration − 0.1`).
- Reduced-motion screenshots are an extra set for About, Solutions and Video.
- Pixel-diff tooling: pixelmatch (dev-only, already available through Playwright's comparator; no runtime dependency) with threshold 0.1 for the header parity gate.

## 2. Viewport matrix

| Class | Widths × heights | Locales | Required for |
|---|---|---|---|
| Mobile S | 320 × 640 | vi, en, zh, ko, ja | All sections; overflow gate |
| Mobile | 375 × 812, **390 × 844** | vi (all), en (390) | All sections |
| Tablet | 768 × 1024 | vi, en | All sections |
| Laptop | 1024 × 768 (HR2B breakpoint), **1280 × 800** | vi | All sections |
| Desktop | **1440 × 900** | vi, en, zh, ko, ja | All sections; reference comparisons |
| Wide | 1920 × 1080 | vi | All sections |
| Zoom | 1280 at 200 % | vi | Text reflow, no clipping (AC-VIS-03) |

Existing stricter coverage stays in force: AC-VIS-03 (320/390/768/1440 × 5 locales).

## 3. Header parity gate

The header must be **identical** to the WP-01 fixture.

| ID | Check | Pass |
|---|---|---|
| H-01 | Header height at 1440/1280/768/390/320, scroll 0 and 200 | Equal to the fixture (80/80/80/72/72) |
| H-02 | Brand chip and logo size, both states | Equal |
| H-03 | Nav item computed `font-family`, `font-size`, `font-weight`, `letter-spacing`, `color`, both states | Equal |
| H-04 | Nav item x-positions and widths at 1440 and 1280 | ± 0.5 px |
| H-05 | Search, saved and locale controls: size, font, radius | Equal |
| H-06 | Dropdown open (hover "Dịch vụ"): panel geometry and typography | Pixel diff ≤ 0.1 % |
| H-07 | Mobile drawer open at 390: geometry and typography | Pixel diff ≤ 0.1 % |
| H-08 | Scrolled style: background, shadow, position | Equal |
| H-09 | Keyboard: Tab order, Escape closes the submenu and drawer, focus return | Unchanged (`npm run test:header`) |
| H-10 | Touch: drawer open/close and submenu expand | Unchanged |
| H-11 | Language switcher: 5 flags, links preserve the route | Unchanged (`tests/locale-selector.mjs`) |
| H-12 | Transparent header over the hero on desktop; text colour switch at the hero end card | Unchanged (hero-review) |

## 4. Per-section acceptance

### 4.1 Global

- [ ] `.pub-type` sections compute `font-family` starting with `Inter`; H2 = `--pub-h2` (42 px at 1440, 28 px at 390, weight 800).
- [ ] Section backgrounds alternate per [04 §3](04-global-design-system.md#3-grid-container-rhythm).
- [ ] Container width 1320 at ≥ 1480; side gutters per token.
- [ ] No horizontal overflow at any width (`scrollWidth ≤ innerWidth`).
- [ ] Every interactive target ≥ 44 × 44 (AC-RWD-01), except inline text links inside paragraphs.
- [ ] Focus visible on every interactive element (3 px ring), including on dark surfaces.
- [ ] axe-core: 0 critical/serious at 1440 and 390 (vi and en).
- [ ] Reduced motion: no transform animation; counters show final values; no autoplay.
- [ ] Vietnamese diacritics are not clipped in any heading (stress line, [04 §6](04-global-design-system.md#6-typography-specimen-for-visual-qa)).

### 4.2 Hero

- [ ] Pixel diff vs Live ≤ 0.5 % at the poster and end-card states, 7 widths.
- [ ] LCP element = poster `<img>`; one poster preload with `fetchpriority=high`; `imagesrcset` present.
- [ ] No `.mp4` request before `load`. 480 rung below 768 px, 576 at or above.
- [ ] Reduced motion, Save-Data and 3G emulation → brand/fallback state, play works on click.
- [ ] H1 and both CTAs are present in SSR HTML and usable with JS disabled.
- [ ] Video duration 132.13 s and frame size 1024×576 (576 rung) verified with ffprobe.

### 4.3 About + Stat counter

- [ ] Composition matches [05 §3.3](05-homepage-section-blueprints.md#33-desktop-layout--1200-1440-reference): head split 5/6 columns, panorama 21:9 radius 20, stats overlapping by 72 px at ≥ 1200.
- [ ] Copy exactly as in [05 §3.2](05-homepage-section-blueprints.md#32-copy-vi-source-enzhkoja-via-catalogs), in vi, with 4 locale translations present.
- [ ] Stat card: min-height 162 at 1440, radius 18, gradient hairline, `#fffdfa` surface, label top-right 14/700, numeral 54/800 red with superscript "+", arrow bottom-right.
- [ ] Hover/focus at ≥ 1024: photo layer and white text in 300 ms. Below 1024: photo layer permanently on.
- [ ] Counter: 4000 ms expo-out; start delays 0/100/200/300 ms; replays after leaving fully and re-entering; SSR and off-screen show final values; `10.000+` in vi, `10,000+` in en; "03" padded.
- [ ] Each card is one link with the correct route; `data-claim="unverified"` present.
- [ ] Mobile 390: rail at 1.2 per view with snap; panorama 4:3 with the signage readable.
- [ ] CMS: editing `home-intro` in `/admin-demo` and publishing updates H2/lead/detail on the homepage (existing behaviour).

### 4.4 Solutions

- [ ] At 1440: 3 cards of 420 × 498 visible, gap 30, radius 18, padding 45; arrows outside the container edges.
- [ ] Rest: title at the top over the top scrim; icon, description and CTA hidden.
- [ ] Hover and keyboard focus: navy overlay, content slides 90 px, icon, description and CTA appear; 300 ms ease; no image zoom; no size change.
- [ ] Touch and < 1024: title, description and affordance visible without hover.
- [ ] Autoplay 3500 / 500 ms; stops on hover, focus, off-screen, hidden tab and reduced motion; pause button works and is visible.
- [ ] 5 cards with hrefs in canonical order; 5 unique images; MDV-PH-01 on Cho thuê lao động.
- [ ] Worker strip present with both job CTAs and 3 pillars (routes unchanged).

### 4.5 Partners

- [ ] 6 × 2 at ≥ 1024, 4 × 3 at 768, 3 × 4 at < 768; tile 200 × 96 at 1280 content width; radius 12; hairline; hover lift 3 px in 250 ms.
- [ ] Exactly the 12 PO names, spelled exactly; no logos; no Samsung/TACU on home.
- [ ] No marquee and no rAF loop on home (Performance panel: no recurring animation frames when idle).
- [ ] `/partners` and other pages using `PartnersStrip` are unchanged.

### 4.6 Contact

- [ ] Panel: radius 18, background photo (phone blurred), gradient left → right (top → bottom below 1024), info left and form card right (560 px) at ≥ 1200.
- [ ] Default mode F02; ModeSelector shows "Liên hệ chung" first.
- [ ] Hero CTA "Gửi nhu cầu nhân lực" → lands on F01 with focus on the first F01 field (AC-B2B-01). The same holds from the editorial employer CTA.
- [ ] F02 fields, validation messages, focus-to-first-error, receipt "Mã mô phỏng DEMO-xxxx" and the "Xem hồ sơ mẫu F02" link behave exactly as on `/contact`.
- [ ] Visible labels; inputs 48 px high with 16 px text; focus ring visible; error state styled.
- [ ] Contact rows show the `company.ts` phone and email unchanged; tel/mailto links work.

### 4.7 News

- [ ] 3 / 6 / 3 grid at ≥ 1200: centre lead overlay (≈ 636 × 563), left overlay plus compact, right 4 compact items.
- [ ] Column headers with a red 24 × 3 bar and hairline; category links work.
- [ ] Titles in sentence case, clamped (3 lines overlay, 2 lines compact); dates locale-formatted.
- [ ] Hover image scale 1.05 in 400 ms.
- [ ] View-all → `/news`; "Hoạt động của Minh Đức Vina" → `/events`.
- [ ] Mobile order: lead, workers, employers and HR list.

### 4.8 Video

- [ ] 50/50 at ≥ 1024: featured 16:9 card plus 4 list cards (16:10 thumbs).
- [ ] No `<video>` element until click (SSR has exactly one `<video>`: the hero's).
- [ ] Click opens `<dialog>` and plays within the gesture; Escape, the close button and a backdrop click all close it; the video is paused and its src removed; focus returns to the trigger.
- [ ] Tab stays inside the dialog while open; the close button has an accessible name.
- [ ] JS disabled: thumbs link to the MP4 files.

### 4.9 Footer

- [ ] Navy surface; 5 columns at ≥ 1200; height ≤ 440 at 1440, ≤ 960 at 390.
- [ ] All Live values unchanged (legal name, MST, 3 offices, phone, email, Facebook, Zalo, policies, prototype note); new Dịch vụ column links to the 5 service routes.
- [ ] Email does not break mid-word at 320 (`overflow-wrap:anywhere` breaks only at symbols).
- [ ] Newsletter modal opens and closes as before.
- [ ] Contrast ≥ 4.5:1 for every text element.

## 5. Regression checklist (whole site)

- [ ] `npm run build` and all `test:*` scripts pass, plus `tests/home-b2b.mjs`. List every test changed, with its reason.
- [ ] Routes: `npm run test:sitemap` passes; the home link crawl finds no 404s.
- [ ] Locales: vi/en/zh/ko/ja home screenshots at 1440 and 390; `npm run test:catalog` and `npm run audit:i18n` pass; no untranslated new string.
- [ ] Forms F01–F06: reviewer flows (`npm run test:review`, `npm run test:sprint`) pass; `/contact` F01/F02, job apply F03/F04 and education F05/F06 are unchanged.
- [ ] SEO: `npm run test:seo` passes; noindex retained; one H1 on home; canonical and hreflang unchanged.
- [ ] Hydration: `npm run test:hydration` passes (no mismatch warnings).
- [ ] CMS Admin Demo: `npm run test:sprint` (admin-demo, admin-interaction) passes; `/admin-demo` visual spot check at 1440 and 320 equals the `5588a517` Preview.
- [ ] Other pages: `/about-us`, `/services`, `/services/labor-supply`, `/jobs`, `/news`, `/partners`, `/contact` screenshots at 1440 and 390 equal base. Only the footer (all pages) and the font preload change site-wide.
- [ ] Footer on inner pages (`/about-us`, `/jobs`, `/news/<slug>`, `/contact`, `/admin-demo` if it renders the footer) at 1440, 768 and 390: no overlap with page content, no overflow, links work.
- [ ] No asset from `hr2b.com` or `minhduccorp.com.vn`; no remote hotlinks (the `reference-structure` local-image test).
- [ ] No private data: grep the diff for Drive URLs, original photo filenames, personal names and ID numbers.

## 6. Release-blocker gate

This gate is not part of the Preview DoD. It **must fail** until the PO resolves the blockers.

| Check | Fails while |
|---|---|
| Claims | Any `[data-claim="unverified"]` exists in the build |
| Logos | Any `homePartners` entry has `logo` without a recorded clearance |
| Consent | Any `media-manifest.json` entry used on home has `consent:"pending"` |
| Contact | BLK-CONTACT-01 is unresolved (warning only: Live values unchanged) |
