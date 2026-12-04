# PUB-REF-PLAN-01 · 05 — Homepage section blueprints

Measurements use CSS px at the named viewport. "Ref" values are measured from the live reference sites (method and evidence IDs in [02](02-template-and-reference-research.md)). "MDV" values are the values Gemini implements. Asset IDs `MDV-PH-xx` and crops are in [03 §4](03-content-and-asset-governance.md#42-asset-to-section-mapping). Motion IDs `M-xx` are in [06](06-motion-and-interaction-specification.md).

## 0. Unified homepage composition

Section order is fixed by the PO; the component list follows the existing `Home.tsx`. `tests/reference-structure.mjs` keeps its 7 section classes, and new modifier classes are added alongside them.

```
DESKTOP 1440 (container 1320)                       MOBILE 390 (container 350)
┌──────────────────────────────────────────────┐    ┌──────────────────────┐
│ HEADER (unchanged, transparent over hero)    │    │ HEADER 72 (unchanged)│
├──────────────────────────────────────────────┤    ├──────────────────────┤
│ HERO film 16:9 · entry bar · end card        │    │ HERO 16:9 + CTAs     │
│ (unchanged visuals; new media pipeline)      │    │                      │
├──────────────────────────────────────────────┤    ├──────────────────────┤
│ ABOUT  tint                                  │    │ eyebrow / H2         │
│ [eyebrow+H2 5col] [lead+body+proof+CTA 6col] │    │ lead / proof / CTA   │
│ ┌──────── panorama 21:9 MDV-PH-05 ────────┐  │    │ ┌─ photo 4:3 ──────┐ │
│ │                                         │  │    │ └──────────────────┘ │
│ └──┬────────┬────────┬────────┬────────┬──┘  │    │ [stat][stat][st→     │
│    │ STAT 1 │ STAT 2 │ STAT 3 │ STAT 4 │     │    │  rail 1.2 per view   │
│    └────────┴────────┴────────┴────────┘     │    ├──────────────────────┤
├──────────────────────────────────────────────┤    │ SOLUTIONS            │
│ SOLUTIONS white                              │    │ H2 (center)          │
│        Giải pháp nhân lực toàn diện (center) │    │ [card][ca→ 1.3 rail  │
│ ‹ [card 0.84][card][card] ›  (5, rail)       │    │ ◦ ‹ › pause          │
│ ⏸                          Xem tất cả →      │    │ worker strip         │
│ worker strip (kept)                          │    ├──────────────────────┤
├──────────────────────────────────────────────┤    │ PARTNERS 3×4 tiles   │
│ PARTNERS white · hairline top                │    ├──────────────────────┤
│      eyebrow / H2 / desc (center)            │    │ CONTACT              │
│ [t][t][t][t][t][t]                           │    │ ┌ gradient info ───┐ │
│ [t][t][t][t][t][t]    Xem danh sách →        │    │ └──────────────────┘ │
├──────────────────────────────────────────────┤    │ ┌ form card ───────┐ │
│ CONTACT tint                                 │    │ └──────────────────┘ │
│ ┌ panel r18: photo+gradient ──────────────┐  │    ├──────────────────────┤
│ │ info: eyebrow H2 lead      ┌ form card ┐│  │    │ NEWS lead overlay    │
│ │ ☎ ✉ ⌂                      │ F02/F01   ││  │    │ category cards       │
│ │                            └───────────┘│  │    │ compact list         │
│ └─────────────────────────────────────────┘  │    ├──────────────────────┤
├──────────────────────────────────────────────┤    │ VIDEO featured 16:9  │
│ NEWS white                                   │    │ list ×4              │
│ H2 ─────────────────────────── Xem tất cả →  │    ├──────────────────────┤
│ [col 3: cat A ][col 6: LEAD overlay][col 3]  │    │ FOOTER navy stacked  │
├──────────────────────────────────────────────┤    └──────────────────────┘
│ VIDEO blue tint                              │
│ H2                                           │
│ [featured 16:9 card 6col][list ×4 6col]      │
├──────────────────────────────────────────────┤
│ FOOTER navy · 5 columns · legal bar          │
└──────────────────────────────────────────────┘
```

**Approved functionality kept outside the explicit sequence:**

- The worker strip, with its two job CTAs and three pillars, stays inside the Solutions section.
- The "Hoạt động của Minh Đức Vina" link stays in News.
- The global support launcher, back-to-top control and newsletter modal button in the footer are unchanged.

---

## 1. Header — LOCKED

| Item | Spec |
|---|---|
| Current | `header.site-header` is 80 px high at ≥ 768 and 72 px below. Transparent over the hero on desktop; `is-scrolled` gives `#fafcfffa` and a shadow. Nav is Inter 650 at clamp(14,1.05vw,17); seven groups with hover submenus; mobile drawer; flag locale selector. |
| Weakness | None in scope. PO lock. |
| Design | **No change.** No file under the header ownership list (Header.tsx, sprint-navigation.css, locale-selector.css, the header rules in styles.css) may be edited. The only exception is a regression fix approved by the integration owner. |
| Typography compatibility | The new tokens are scoped to `.pub-type`, which never wraps the header ([04 §1.4](04-global-design-system.md#14-scope-mechanism-header-safe)). `--font-body` and `--font-display` are unchanged. |
| Performance compatibility | The header logo is an above-the-fold image. Keep its size, which is pinned by tests. Removing the marquee drops 5 React-auto-preloaded partner logos from `<head>` (see [07](07-performance-engineering-plan.md)); the header logo preload stays. |
| Acceptance | Header gate H-01…H-12 in [09 §3](09-visual-acceptance-contract.md#3-header-parity-gate). |

## 2. Hero — performance only

| Item | Spec |
|---|---|
| Current | 132.13 s corporate film, H.264 High 1024×576, 1157 kbps, 19.75 MB, faststart. VP9 fallback 22.29 MB. Poster `minhduc-poster-1s.webp` 1024×576, 34.6 KB, is the LCP element. The script sets `src` and plays on mount (IntersectionObserver), which pulls 3.9–9.4 MB inside the Lighthouse window. |
| Weakness | Mobile LCP 2.55 s (median) with 575 ms render delay. Video competes with the critical path. No poster `srcset`. The WebM is larger than the MP4. Autoplay is only blocked for `saveData` and `2g`. |
| Design | Visual design, copy, chapters, controls, end card, CTAs and the state machine (`poster → playing → paused → ended/fallback`) are unchanged. |
| Engineering | Exact ladder, gating and budgets are in [07 §3](07-performance-engineering-plan.md#3-hero-media-plan). Summary: <ul><li>Poster becomes `<picture>` with AVIF and WebP at 640w and 1024w (no upscale), with `fetchpriority="high"` and a single preload.</li><li>Video `src` is attached only after `window.load` + `requestIdleCallback` (1500 ms timeout) **and** when the hero is ≥ 10 % visible.</li><li>No autoplay on Save-Data, `effectiveType` slow-2g/2g/3g, reduced motion, `prefers-reduced-data` or a hidden tab. Those cases go to the existing fallback/brand state, and the user can play from there.</li><li>576p is used at ≥ 768 px and 480p below.</li><li>The existing WebM stays only as the error/codec fallback (never fetched unless MP4 fails); no new WebM is encoded.</li></ul> |
| Independence | The H1, the entry-bar CTAs and the end-card CTAs are SSR markup and work with no video bytes and no JS (the existing noscript CSS is kept). |
| Acceptance | [09 §4.2](09-visual-acceptance-contract.md#42-hero). |

---

## 3. About Minh Đức + Stat Counter

### 3.1 Research record

| # | Field | Finding |
|---|---|---|
| 1 | Current Live | `section#about.section-home-about`: 7/5 grid, H2 "Giới thiệu Minh Đức Vina", two paragraphs, red pill CTA and a circular 300 px portrait (`recruitment-field.webp`). Below it, `.home-figures` is a 4-column text row with dividers: 1.200+, 80+, 15+, 95% (illustrative, 320 ms count). Section height 699 px at 1440 and 943 px at 390. |
| 2 | Weaknesses | Generic two-column template. The circular crop shrinks the only photo to a thumbnail and hides that Minh Đức has a real team and office. The metrics read as a footnote, not proof. There is no eyebrow or hierarchy, and the copy is generic ("kết nối… trao đổi về công việc"). The illustrative metrics are not company facts. |
| 3 | Business objective | Establish within 5 seconds that Minh Đức is a licensed, staffed, experienced North-Vietnam workforce provider worth contacting. |
| 4 | Target user | FDI and industrial-park HR or procurement managers, mostly on desktop. Secondary: job seekers. |
| 5 | Primary reference | Open design research. Counter is locked to the HR2B `.section-home-about-achievement` block. |
| 6 | Candidates evaluated | A: Editorial split (Success HR intro: eyebrow, H2, body, metrics). B: Asymmetric photo stack (Webflow staffing templates: tall portrait plus overlapping inset). C: **Documentary panorama** (Siemens/ABB-style full-width authentic image with overlapping proof cards). D: HR2B about (circular image, copy, separate counter row; essentially the current Live). E: Industrial precision editorial (Randstad/Manpower: large headline over a 3-up proof grid with no photo). Detail in [02 §4](02-template-and-reference-research.md#4-about-section-candidates). |
| 7 | Evidence | Private evidence set `EV-ABOUT-*` (reference screenshots); Live `live-1440-03-about`, `live-390-03-about`. |
| 8–14 | Layout, type, spacing, colour, image, motion, a11y | See 3.3–3.6. |
| 15 | Performance | One responsive panorama (AVIF + WebP, `loading=lazy`, about 70 KB at 1320w AVIF) and four 640w hover images (lazy, loaded only on first hover, focus or < 1024 px). No JS added. The counter reuses `AnimatedNumberGroup`. |
| 16 | Complexity | Medium. Markup and CSS rewrite of `About()` and the counter config; `motion.tsx` gains duration and easing parameters. |
| 17 | Compatibility | Keeps the CMS `home-intro` binding (heading/lead/detail), the `#about` id, `.section-home-about`, `.home-figures` and `.home-figure` (used by `cms-editorial` and `s2-common-audit` tests) and the `/about-us#profile` CTA (v24). |

**Scoring** (weights per brief):

| Candidate | Craft 25 | Credibility 20 | Relevance 20 | UX 15 | Responsive 10 | Perf 10 | Total |
|---|---|---|---|---|---|---|---|
| A Editorial split | 17 | 15 | 14 | 12 | 8 | 9 | **75** |
| B Asymmetric stack | 19 | 14 | 13 | 11 | 6 | 8 | **71** |
| **C Documentary panorama** | **22** | **18** | **18** | **12** | **8** | **8** | **86** |
| D HR2B about (≈ current) | 14 | 12 | 13 | 11 | 8 | 9 | **67** |
| E Precision editorial (no photo) | 18 | 15 | 12 | 12 | 9 | 10 | **76** |

**Why C wins with the actual images:**

- The strongest authentic asset, MDV-PH-05 (the full team in uniform before the illuminated "MINH ĐỨC VINA" signage), is natively **2560×1196, about 2.14:1**. It only works wide.
- In B the portrait crop destroys the signage, which is the brand proof.
- In A and D it becomes a thumbnail.
- C turns it into the section's anchor, shows the company is real and staffed, and gives the HR2B stat cards a surface to overlap. That overlap creates the "corporate product" depth without decorative graphics.

### 3.2 Copy (vi source; en/zh/ko/ja via catalogs)

Copy uses only verified facts from [03 §2](03-content-and-asset-governance.md#2-verified-company-facts-sanitized).

| Slot | Vietnamese copy | Binding |
|---|---|---|
| Eyebrow | **Về Minh Đức Vina** | Static, catalog |
| H2 | **Cung ứng nhân lực Nhanh – Đủ – Đúng cho nhà máy miền Bắc** | CMS `home-intro.title`: update the seed in `src/cms-demo-seeds.ts` |
| Lead | **Công ty TNHH Nhân lực Minh Đức Vina cung ứng và quản lý nguồn lao động cho nhà máy, doanh nghiệp FDI tại các khu công nghiệp phía Bắc — hoạt động theo giấy phép cho thuê lại lao động và giấy phép dịch vụ việc làm.** | CMS `home-intro.excerpt` (seed) |
| Body | **Mỗi đợt nhân lực đi qua quy trình Tuyển chọn → Đào tạo → Quản lý → Báo cáo, với đầu mối theo dõi riêng — để doanh nghiệp yên tâm vận hành, người lao động yên tâm gắn bó.** | CMS `home-intro.detail` (seed) |
| Proof list (3 items, icon + label) | `ShieldCheck` **Giấy phép cho thuê lại lao động** · `BadgeCheck` **Giấy phép dịch vụ việc làm** · `Workflow` **Tuyển chọn – Đào tạo – Quản lý – Báo cáo** | Static, catalog (lucide icons already bundled) |
| Primary CTA | **Xem hồ sơ năng lực** → `/about-us#profile` | Existing `.home-about-action` |
| Secondary link | **Dịch vụ của chúng tôi** → `/services` | `.pub-text-link` |
| Panorama alt | **Đội ngũ nhân viên Minh Đức Vina trước văn phòng công ty** | Catalog |
| Panorama caption chip | **Đội ngũ Minh Đức Vina** | Catalog |

Licence numbers, charter capital and the legal registration date are **not** shown on the homepage.

### 3.3 Desktop layout (≥ 1200; 1440 reference)

```
section.section-home-about.pub-about.pub-type   bg --pub-surface-tint   padding-block: var(--pub-section-y) → 120 / 0 (bottom handled by stats)
└ .home-content-width (1320)
  ├ .pub-about-head  grid 12 col, gap 24, align-items:end
  │   ├ col 1–5  : eyebrow · H2 (max 11ch/line ≈ 3 lines at 42px; width 526)
  │   └ col 7–12 : lead (--pub-lead, max 60ch) · body (--pub-body) · proof list · CTA row (btn + text link, gap 24)
  ├ margin-top: var(--pub-head-gap)  (48)
  ├ figure.pub-about-panorama   aspect-ratio 21/9 → 1320×566 · radius 20 · overflow hidden
  │   └ picture > img MDV-PH-05 (focal 52% 68%)  + caption chip bottom-left (16px inset, 13px/600, bg rgba(255,255,255,.9), radius pill, padding 6px 14px)
  └ .home-figures.pub-stats   position:relative; margin-top:-72px; padding-inline:40px; z-index:1
      grid 4 col, gap 30 (HR2B --mr 30)   → card width (1320−80−90)/4 = 287.5 · min-height 162
```

| Measure | Value | Ref |
|---|---|---|
| Section top padding | 120 px | Success HR intro 96–120 |
| Head block height | ≈ 250 px | — |
| Panorama | 1320 × 566 (21:9), radius 20 | — |
| Stat cards | 287.5 × 162, gap 30, overlap −72 px onto the panorama | HR2B 296.25 × 162, gap 30 |
| Section bottom padding | 96 px below the cards | — |
| Total section height | ≈ 1 100 px at 1440 | Live 699 |

### 3.4 Stat card spec (HR2B-matched, original implementation)

| Property | Value | HR2B measured |
|---|---|---|
| Box | `min-height:162px` (≥ 1200), 191 px (768–1199), 176 px (< 768); `padding: 24px`; `display:flex; flex-direction:column; justify-content:space-between; gap:22px` | 162 / 191.25; p 24; gap 22.5 |
| Radius | 18 px (14 px < 1024) | 18 |
| Surface | `--pub-surface-warm` #fffdfa | #FFFDFA |
| Border | 1 px vertical-fade gradient: `border:1px solid transparent; background: linear-gradient(#fffdfa,#fffdfa) padding-box, linear-gradient(180deg,#818181 0%, rgba(129,129,129,.2) 27%, rgba(129,129,129,0) 50%, rgba(129,129,129,.2) 74%, #818181 100%) border-box;` | Same gradient via masks |
| Label (top, right-aligned) | `--pub-small` 14 px / 1.5, weight 700, `#333d4a`; 2-line max | Open Sans 700 13.5 px right-aligned |
| Numeral (bottom-left) | `--pub-stat` 54/1, 800, `--pub-accent`, tnum; suffix `+` as `<sup>` 0.56em, `top:-0.7em` | 54 px 700 #E42824; sup 30 px top −0.7em |
| Arrow | lucide `ArrowUpRight` 22 px, bottom-right, `#333d4a` | Font Awesome arrow-up-right |
| Hover / focus-within (≥ 1024, `(hover:hover)`) | A background photo layer (`.pub-stat-media`, inset 0, z −1) fades from `opacity:0` to 1 under a `rgba(6,18,40,.6)` overlay. Label, numeral and arrow turn `#fff`. 300 ms ease. | Identical behaviour, 0.3 s ease, 0.6 black overlay |
| < 1024 or `(hover:none)` | Photo layer permanently on with white text, as in HR2B mobile | Identical |
| Link | Each card is one `<a>` (one tab stop) with the label as accessible name plus the final value. Routes: 1 → `/about-us`, 2 → `/partners`, 3 → `/contact`, 4 → `/partners` | HR2B cards link |
| Hover images | 1: MDV-PH-11 · 2: MDV-PH-04 · 3: MDV-PH-06 · 4: MDV-PH-03. All 640×340 (1.88:1), AVIF and WebP, `loading=lazy` `decoding=async`, ≤ 28 KB each. No JS swap: native lazy loading defers them until the section nears the viewport. | 1624×864 (1.88:1) |

**Counter values** (PO-requested; data object `homeStats` in `Home.tsx`, each with `claimStatus`):

| # | Value | Suffix | Label | `claimStatus` |
|---|---|---|---|---|
| 1 | 10 | + | Năm kinh nghiệm | `unverified` — BLK-CLAIM-01 |
| 2 | 500 | + | Doanh nghiệp đồng hành | `unverified` — BLK-CLAIM-02 |
| 3 | 03 (render "03"; animate 0→3 with zero-pad 2) | — | Chi nhánh | `unverified` — BLK-CLAIM-04 |
| 4 | 10000 (vi renders "10.000") | + | Đối tác & khách hàng | `unverified` — BLK-CLAIM-03 |

`claimStatus:'unverified'` renders `data-claim="unverified"` on the card. No visible badge: the PO accepts sample marketing content on noindex Preview (v14 decision). The release checklist ([09 §6](09-visual-acceptance-contract.md#6-release-blocker-gate)) fails while any card is unverified. The comment in `Home.tsx` stating the values are illustrative stays.

### 3.5 Tablet and mobile

| Viewport | Layout |
|---|---|
| 1024–1199 | Head: col 1–5 / col 6–12. Panorama 21:9 at 100 % width. Stats 4 columns, gap 15, overlap −56 px, padding-inline 24 → card ≈ 210 px wide; label 13 px; numeral 48 px. |
| 768–1023 | Head stacked (eyebrow, H2, lead, body, proof, CTA). Panorama **16:9** (focal 52 % 68 %). Stats become a native scroll-snap rail at 2.2 cards per view, gap 15, no overlap, margin-top 24, photo layer always on. |
| < 768 | Same stack. Panorama **4:3** (focal 52 % 70 %, keeps signage and centre group). Proof list is 1 column. CTA full-width pill plus the text link below it. Stats rail at **1.2 cards per view** (card ≈ 288 × 176), gap 15, `scroll-snap-type:x mandatory`, `scroll-padding-inline:20px`, right-edge peek. No autoplay for stats. Visible rail affordance via the peek, and `tabindex=0` on the rail region with `aria-label` "Các chỉ số Minh Đức Vina". |
| 320 | Card 248 × 176; numeral 44 px; label 13 px. No overflow. |

### 3.6 Motion

M-ABOUT-01 (head reveal), M-ABOUT-02 (panorama clip reveal), M-STAT-01 (card stagger) and M-STAT-02 (counter): see [06 §3](06-motion-and-interaction-specification.md#3-about--stat-counter).

---

## 4. Giải pháp nhân lực toàn diện

### 4.1 Research record

| # | Field | Finding |
|---|---|---|
| 1 | Current Live | `.section-home-solution`: start-aligned H2. Rail of 5 `.service-gallery-card` items (about 300 × 285, landscape) with the icon, title, short text and CTA pill all visible at rest over a dark photo. Prev/next and pause controls; autoplay 4500 ms; "Xem tất cả dịch vụ"; worker strip below. |
| 2 | Weaknesses | Everything is visible at rest, so cards are busy and the photos are hidden behind uniform dark overlays. Landscape cards feel like banners rather than a premium showcase. No hover reveal. Heading alignment is inconsistent with the centred partner heading. |
| 3 | Objective | Let a B2B buyer scan the 5 service lines in one viewport and enter a service page. |
| 5 | Primary reference | **HR2B "Human resource solutions"** (locked). |
| 6 | Refinement candidates | Hyrio/Recrutin service grids (icon cards, no photo); Randstad "solutions" tiles (photo plus text below); Systems (Framer) expanding accordion columns. They were used only to refine focus, touch and copy-visibility behaviour. HR2B geometry and motion stay. |
| 15 | Performance | Five card images at 480w/960w (AVIF + WebP, correct `sizes`). Fixes the measured 146 KB mis-sizing. Hover is CSS only. |
| 17 | Compatibility | `ServiceCards` is shared with `AboutPage.tsx` and `ServicesPages.tsx`, so the new design is a `variant="home"` and the default markup stays. Keep `useHomeCarousel.ts` (autoplay, pause conditions, keyboard), one link per card with the CTA inside the link name, `/services/<slug>` routes, CMS `service-<slug>` overrides, the 5 unique images, and `.service-gallery-*` classes for tests. |

### 4.2 Services, labels, routes

Labels come from the existing `pages/info/data.ts`; routes are verified.

| # | Card title (existing, unchanged) | Route | Icon | Image (rest) |
|---|---|---|---|---|
| 1 | Giới thiệu & cung ứng nhân lực | `/services/labor-supply` | sourcing | existing `minhduc-v18/field-team` (authentic) |
| 2 | Cho thuê lao động | `/services/labor-leasing` | leasing | **MDV-PH-01** (authentic; replaces the conceptual `industrial-campus`) |
| 3 | Headhunt & lao động tay nghề | `/services/recruitment` | skills | existing `editorial/business-team` (no authentic option, BLK-CONSENT/DV3) |
| 4 | Tuyển sinh cao đẳng & đại học | `/services/college-admissions` | admissions | existing `editorial/admissions-seminar` (MDV-PH-17 blocked) |
| 5 | Setup tổ chức & phần mềm doanh nghiệp | `/services/hr-consulting` | consulting | existing `minhduc-v18/learning-space` (no authentic option) |

PO brief labels such as "Headhunt / lao động có tay nghề" and "Chương trình tuyển sinh" map one-to-one to these canonical slugs. Card titles are **not** renamed, because CMS and `/services` page parity tests bind them.

### 4.3 Desktop (≥ 1200)

```
section.section-home-solution.pub-solutions.pub-type   bg #fff   padding-block 120
  .pub-section-head--center   H2 "Giải pháp nhân lực toàn diện" (no eyebrow; HR2B has none) · margin-bottom 48
  .service-gallery.pub-solution-rail  (relative; arrows absolutely at x = −56 / right −56, y = 50%)
     track: flex, gap 30, scroll-snap x; 3 cards visible
     card  width (1320−60)/3 = 420 · aspect-ratio 0.84375 → 420×498 · radius 18 · padding 45
  controls row (margin-top 24): pause/play (start) · "Xem tất cả dịch vụ →" (end)
  worker strip (existing, restyled with tokens; margin-top 96)
```

| Card state | Spec | HR2B |
|---|---|---|
| Rest | Background image `object-fit:cover`. `::after` top scrim `--pub-scrim-top`. Title `--pub-h3-solution` (30 px at 1440) white, at the top padding edge. Icon, description and CTA are `opacity:0`. `.wrap-content` has `transform: translateY(calc(-1 * (var(--icon) + 20px)))` with `--icon: 70px`, so the title sits at the top. | Same structure, `--h-icon` 70.5 px |
| Hover (`(hover:hover)` ≥ 1024) and `:focus-visible` / `:focus-within` | `::before` overlay `--pub-overlay-solution` goes from opacity 0 to 1. `.wrap-content` translates to 0, so the title moves down by 90 px. Icon (70 px white line icon, existing set), description (`--pub-body` 15 px, 3-line clamp) and CTA pill (`--pub-accent` red, height 40, padding 0 20, "Khám phá giải pháp" + arrow) fade to opacity 1. 300 ms ease. Image does not scale and card size does not change. | Identical: #292929, 0.3 s ease, no zoom |
| CTA pill hover | Background `--md-red-hover`, 150 ms `cubic-bezier(.4,0,.2,1)` | Identical timing |
| Pressed | `transform: scale(.985)` 120 ms | — |

### 4.4 Tablet and mobile

| Viewport | Spec |
|---|---|
| 1024–1199 | 3 visible, gap 15, padding 24, ratio 0.753 (HR2B tablet), radius 18. Hover behaviour as on desktop. Arrows centred below the rail (gap 15). |
| 768–1023 | 2.3 per view, gap 15, ratio 0.80, padding 24, radius 14. **Touch-first:** no hover reveal. |
| < 768 | 1.3 per view (card ≈ 264 × 307 at 390), gap 15, radius 14. |

On every **touch or < 1024** viewport, the content stays readable without hover. This is a deliberate refinement of HR2B, which hides the description on mobile. Accessibility requires the content to be reachable.

- The title sits bottom-aligned over `--pub-scrim-bottom`.
- Short description: 2-line clamp, 14 px.
- Then a "Khám phá giải pháp →" text affordance.
- The whole card is the link.

### 4.5 Motion

M-SOL-01 (heading fade-up), M-SOL-02 (card zoom-in-up stagger), M-SOL-03 (hover reveal) and M-SOL-04 (rail autoplay 3500 ms / slide 500 ms, existing hook with new constants): see [06 §4](06-motion-and-interaction-specification.md#4-solutions).

---

## 5. Khách hàng & Đối tác

### 5.1 Research record

| # | Field | Finding |
|---|---|---|
| 1 | Current Live | `.section-home-partners` (`#eaf4ff`): H2 "Đối tác tiêu biểu" and a continuous marquee (22 px/s, rAF) of 5 marks (Luxshare, Foxconn, Samsung, Glovitech/Jeiltech, TACU) with a pause toggle. 471 px high at 1440. |
| 2 | Weaknesses | The marquee hides most names at any moment and costs main-thread time: mobile Style & Layout is 1.59 s, and the rAF scroller is one contributor. Samsung and TACU are not in the PO publication list. The Glovitech parent mark stands in for Jeil-Tech. |
| 5 | Primary reference | **Success HR "Khách hàng & Đối tác"**: a static 12-tile grid, 6×2 at desktop and 3×4 at mobile, full-colour logos. |
| 6 | Candidates | Stripe/Linear logo strip (monochrome, single row); Adecco client wall (grayscale, hover colour); Hyrio logo marquee. Only tile states and optical sizing were refined from these. |
| 15 | Performance | Removing the marquee removes a rAF loop, the duplicated aria-hidden set and 5 eager logo requests. The text-mark tiles have zero image bytes. |
| 17 | Compatibility | `PartnersStrip` stays for other pages (`/partners`, info pages). The homepage uses a new `PartnersGrid` exported from the same module. Tests `partners.mjs`, `home-b2b.mjs` and `home-reference-motion.mjs` expect exactly one `.partners-strip` on home, so they are updated in PUB-WP-05 to expect `.pub-partners-grid` with 12 tiles. |

### 5.2 Content (PO publication list; names exactly as given)

| # | Display mark (large) | Sub-label (small) | Logo asset |
|---|---|---|---|
| 1 | Merry & Luxshare-ICT | — | Text mark (do not combine logos) |
| 2 | Goertek | Khoa học Kỹ thuật Goertek Vina | Text mark |
| 3 | Foxconn | Fuyu Precision | Text mark (an existing `foxconn.svg` may be enabled only after BLK-LOGO-01 is cleared) |
| 4 | Jinko Solar | Jinko Solar Việt Nam | Text mark |
| 5 | TCL & Tonly | Electronics | Text mark |
| 6 | CTTV | — | Text mark (identity unverified) |
| 7 | Pegatron | Công ty TNHH Pegatron Việt Nam | Text mark |
| 8 | BJ Bumjin | Bumjin Electronics | Text mark |
| 9 | Jeil-Tech Vina | Co., Ltd. | Text mark |
| 10 | Gelex | Tập đoàn Gelex | Text mark |
| 11 | Frasers Property | Vietnam | Text mark (relationship type to be confirmed) |
| 12 | Ducar | — | Text mark (identity unverified) |

Data lives in `src/partners.ts` as `homePartners: {id, mark, sub?, logo?: {src,width,height}, verified: boolean}[]`. When `logo` is present and the integration owner has recorded the clearance in [03](03-content-and-asset-governance.md), the tile renders the image with `alt=""` and keeps the visually hidden text name. **No logo files are added in this wave.**

### 5.3 Layout

| Viewport | Spec (Success HR measured in brackets) |
|---|---|
| Section | bg `#fff` with a 1 px `--pub-hairline` top border (the contrast step from the About tint). Padding-block `var(--pub-section-y)`. Centred head: eyebrow **"Khách hàng & Đối tác"**, H2 **"Đồng hành cùng doanh nghiệp sản xuất và FDI"**, description (max 640 px, `--pub-body`) **"Một số doanh nghiệp tiêu biểu Minh Đức Vina đã và đang đồng hành tại các khu công nghiệp phía Bắc."** [eyebrow 13 px, H2 36 px/700, desc 16 px max 640] |
| ≥ 1200 | `ul.pub-partners-grid` grid 6 × 2, gap 16, max-width 1280, margin-top 40 [same]. Tile 200 × 96 at 1280 content (fluid: `aspect-ratio: 200/96`), padding 10 × 14, bg #fff, 1 px `--pub-hairline`, radius 12, shadow `--pub-shadow-card` [same]. |
| 1024–1199 | 6 × 2, gap 14 |
| 768–1023 | 4 × 3, gap 14, tile aspect 200/96 |
| < 768 | 3 × 4, gap 10, tile height 70, padding 8 × 10, radius 10 [126.7 × 70, gap 10] |
| Text mark | Mark: Inter 700, `clamp(15px, 0.5vw + 11px, 18px)`, `--pub-ink-heading`, letter-spacing −0.005em, centred, max 2 lines. Sub-label: 11.5 px / 1.3, weight 500, `--md-muted`, 1 line with ellipsis (full text in `title` and in the accessible name). At < 768: mark 13 px, sub hidden (`display:none`), full name in the accessible text. |
| Logo (future) | `max-height: 66px` (48 < 768), `max-width: 100%`, `object-fit: contain`, full colour [same] |
| Hover (pointer) | `translateY(-3px)`, border `--pub-hairline-strong`, shadow `--pub-shadow-tile-hover`, 250 ms ease [same]. Tiles are **not links** (no partner pages exist), so there is no focus stop and the hover is decorative only. |
| Action | `.pub-text-link` **"Xem danh sách đối tác →"** `/partners`, centred, margin-top 32 |

Motion: M-PART-01, see [06 §5](06-motion-and-interaction-specification.md#5-partners).

---

## 6. Liên hệ — common F02

### 6.1 Research record

| # | Field | Finding |
|---|---|---|
| 1 | Current Live | `#business-contact.home-b2b-contact`: H2 "Gửi nhu cầu nhân lực", text and phone link (sticky intro at ≥ 1024) next to `<ContactForm initialMode="F01" lockMode source="home-business"/>` in a tinted card. 1 181 px high at 1440 and 1 807 px at 390. |
| 2 | Weaknesses | The long F01 form (12 fields) dominates the homepage. There is no general contact path on the homepage. The plain layout lacks the credibility panel that the reference uses. |
| 5 | Primary reference | **Success HR "Liên hệ với chúng tôi"**: an 18 px rounded panel, building photo, blue gradient from left, info column on the left (eyebrow, 40 px H2, 3 contact items with 46 px icon circles), white 520 px form card on the right. |
| 6 | Refinements | Success HR has **no visible labels and no focus state** (`outline:0`). This is not adopted: visible labels and the focus ring are kept (WCAG 1.3.1, 2.4.7). The B2B form patterns from Recrutin/Hyrio confirm a 2-column first row. |
| 17 | Compatibility | **Business rule:** reuse `ContactForm` from `src/Contact.tsx` with **no change** to the field schema, validation, submission, receipt, reference ID (`DEMO-xxxx`) or error handling. No new form, no duplicate intake. F01 and F03–F06 untouched. |

### 6.2 Form decision `D-CON-01`

- The homepage section renders the **common contact form exactly as the `/contact` page does**: `ModeSelector` with `generalFirst`, followed by `ContactForm`.
- Default mode is **F02 "Liên hệ chung"**.
- AC-B2B-01 requires every "Gửi nhu cầu nhân lực" CTA (hero entry bar, hero end card, `EditorialPages` employer CTA → `/#business-contact`) to land on **F01, visible and focused**. To meet it, `HomeContact` owns the mode state (SSR and first render F02). A post-hydration effect switches to F01 when `location.hash === '#business-contact'`, then focuses the first F01 field. This is new wiring around the **unchanged** `ContactForm` (exact spec in [08 PUB-WP-06](08-gemini-execution-plan.md#pub-wp-06--common-contact-f02)).
- `source` becomes `home-contact`. Analytics/demo `source` is a free string, and the receipt behaviour is unchanged.
- Section id `business-contact` and class `home-b2b-contact` are **kept** so every existing deep link and test anchor resolves.

**Strict-F02 fallback:** if the PO later requires an F02-only block, set `lockMode initialMode="F02"` and repoint the three CTAs to `/contact?form=F01`. That is a one-line change, recorded here so no redesign is needed.

### 6.3 Layout

| Viewport | Spec [Success HR] |
|---|---|
| Section | bg `--pub-surface-tint` (#f6faff) [#f9f9f9]; padding-block 96 |
| ≥ 1200 panel | `.pub-contact-panel`: max-width 1320, min-height 640, radius 18, `overflow:hidden`, shadow `--pub-shadow-panel`. Background layer: MDV-PH-06 (storefront; focal 70 % 45 %, phone number on signage blurred in the derivative), `object-fit:cover`, object-position right. Overlay `--pub-gradient-contact`. Grid `1fr 560px`, gap 40, padding 56 / 40 / 56 / 60. [1200 × 640; info 520 at left 60; card 520 at right 34, top 34] |
| Info column | Eyebrow `Liên hệ` (colour #cfe2ff, bar #fff) · H2 **"Liên hệ với chúng tôi"** (`--pub-h2`, #fff) · lead (`--pub-lead`, rgba(235,243,255,.92), max 46ch): **"Cho chúng tôi biết nhu cầu của bạn. Minh Đức Vina phản hồi trong giờ làm việc và sẵn sàng trao đổi phương án phù hợp."** (fallback if the "phản hồi" timing claim is rejected: keep the Live description text). Three contact rows, gap 16, each a 46 px circle (rgba(255,255,255,.14) bg, 1 px rgba(255,255,255,.28) border, 20 px white lucide icon) + label 13 px/600 #cfe2ff + value 18 px/700 #fff: `Phone` Hotline `company.phone` (tel link); `Mail` Email `company.email`; `MapPin` Văn phòng: first office line from `company.ts`. All values come from `company.ts`, unchanged ([BLK-CONTACT-01](00-executive-design-direction.md#4-publication-blockers-preview-may-proceed-live-release-may-not)). |
| Form card | bg #fff, radius 16, padding 32 / 32 / 28, max-height none (grows with F01). H3 **"Gửi lời nhắn đến Minh Đức"** (F02) / **"Nhu cầu nhân lực"** (F01), using the existing strings from `ContactPage`, 20 px/800 `--pub-ink-heading`, with a 22 px `FileText` icon. Then the ModeSelector as a segmented control: 44 px height, radius pill, active bg `--pub-ink-heading` with white text. |
| Fields (style only, via `.pub-contact .contact-form …` scoped selectors in the new `contact-home.css`) | Visible label above (14 px/600 `--pub-ink-heading`, required marker kept). Input height 48 (textarea 112), bg #f3f7fd, 1 px #d0def3, radius 10, padding 0 14, 16 px text (iOS no-zoom, AC-CMS-14-1 parity). First row (name + phone) 2 columns, gap 16 at ≥ 480 px of card width. Focus: border `--md-focus`, plus `box-shadow:0 0 0 3px rgba(7,95,185,.22)`, plus the global focus-visible outline. Error: border `--md-red`, message 13.5 px `--md-red` with icon (existing markup). |
| Submit | Existing `.btn` (red pill), full card width, height 52 [Success HR 65 px gradient — not adopted, to keep brand CTA consistency] |
| Disclaimer | The existing "Chỉ nhập dữ liệu mẫu…" text and privacy link stay visible (13 px, `--md-muted`). |
| Receipt | Existing receipt block is unchanged; restyled inside the card only. |
| 1024–1199 | Grid `1fr 480px`, padding 40 |
| < 1024 | Stacked [Success HR mobile]: panel radius 14, info block on top with the vertical gradient, padding 28 / 20; the form card follows **inside** the panel with margin 0 12 12, padding 22 / 16. H2 28 px; contact values 16 px; icon circles 40 px. |

Motion: M-CON-01, see [06 §6](06-motion-and-interaction-specification.md#6-contact).

---

## 7. Tin tức

### 7.1 Research record

| # | Field | Finding |
|---|---|---|
| 1 | Current Live | `section.home-editorial`: H2 "Tin tức & cẩm nang" + "Xem tất cả bài viết" → `/news`. One lead card and 3 category columns of 2 stories each (up to 7 items); "Hoạt động của Minh Đức Vina" → `/events`. 1 187 px high at 1440. |
| 2 | Weaknesses | A flat grid with no dominant story; category columns compete equally. |
| 5 | Primary reference | **Minh Đức Corp homepage news**: 3 / 6 / 3 columns. Left: an overlay feature (about 0.97:1) plus 2 horizontal thumb cards. Centre: a large overlay feature (565 × 500, 1.13:1). Right: a 5-item compact list with 75 px square thumbs. Column headers are uppercase with a 25×3 red bar and a hairline. 0.4 s image scale 1.05 on hover. |
| 6 | Refinements | Corporate editorial patterns (ABB/Siemens news, Framer Systems): the section header keeps the "view all" action and gives cards a white surface with soft shadow. |
| Deviations (justified) | <ul><li>Card titles are **sentence case**, not uppercase: uppercase Vietnamese with diacritics loses about 15 % reading speed and conflicts with the 5-locale requirement.</li><li>Category labels inside the column header stay uppercase only for vi/en.</li><li>The section H2 and view-all link are kept (they are required existing routes); Minh Đức Corp has none.</li></ul> |
| 17 | Compatibility | Keep `HomeNews` data selection (lead slug `nhu-cau-tuyen-dung`; up to 2 per category for workers/employers/hr; image de-duplication), `RoutedEditorialCard` and `EditorialCard` variants (new variants `homeOverlay`, `homeCompact` are added; existing ones stay), `/news/<slug>`, category links and `EditorialDate` locale formatting. No content is copied from Minh Đức Corp. No new articles. |

### 7.2 Layout

```
section.home-editorial.pub-news.pub-type   bg #fff  padding-block 120
  .pub-section-head--split : [eyebrow "Tin tức" · H2 "Tin tức & cẩm nang"]  ………  [Xem tất cả bài viết →]
  .pub-news-grid  grid-template-columns: 3fr 6fr 3fr; gap 24 (≥1200)
   ├ col A (3) header "DÀNH CHO NGƯỜI LAO ĐỘNG" (link → /news?category=workers#news-listings)
   │    overlay card (workers #1) aspect 0.97 → 312×322 ; then compact card (workers #2)
   ├ col B (6) header "TIN NỔI BẬT"
   │    LEAD overlay card (nhu-cau-tuyen-dung) aspect 1.13 → 636×563 ; title 24px/700 white ; date ; excerpt 2-line (desktop only)
   └ col C (3) header "DOANH NGHIỆP & NHÂN SỰ"
        compact list: employers #1–2, hr #1–2 (4 items), each 80×80 thumb (1:1) + title 15px/600 2-line clamp + date (red)
  footer link: "Hoạt động của Minh Đức Vina →" /events (start-aligned, margin-top 32)
```

| Element | Spec [Minh Đức Corp] |
|---|---|
| Column header | 15 px / 700, uppercase (vi/en), `--pub-ink-heading`, `::before` 24 × 3 bar `--pub-accent` radius 2, `::after` 1 px `--pub-hairline` flex-fill line. Margin-bottom 20. [20 → 15 px, 25×3 red, 0.5 px black] |
| Overlay card | Radius 12 (MDC 5, raised to match the system), image `object-fit:cover`, `--pub-scrim-bottom`, text block at bottom 24 px inset: category chip (12 px/600, rgba(255,255,255,.16) bg, pill), title (#fff, lead 24 px / 1.3 / 700, side 18 px / 1.35 / 700, 3-line clamp), date 14 px rgba(255,255,255,.85). |
| Compact card | bg #fff, radius 12, padding 10, gap 14, shadow `-9px 13px 21px -1px rgba(0,0,0,.07)` [MDC same], thumb 80 × 80 radius 8; title 15 px / 1.4 / 600 `--pub-ink-heading`, 2-line clamp; date 13.5 px / 500 `--pub-accent`. Row gap 12. |
| Hover / focus | Image `scale(1.05)` 400 ms ease; title colour `--md-blue`. Card focus: the global outline on the link, which covers the whole card. |
| Images | Use existing article images. Overlay lead 636w/1272w; side 312w/624w; thumbs 160w. AVIF + WebP derivatives where missing, `loading=lazy`, `decoding=async`, explicit width/height. Candidate authentic image MDV-PH-03 for the lead story is **gated** by BLK-CONSENT-01 and is not used in this wave unless the PO clears it. |
| 1024–1199 | Columns `1fr 1fr`: B spans the first row full width (aspect 16:9), then A and C side by side. |
| 768–1023 | B full width at 16:9, then A and C in 2 columns |
| < 768 | Stack: B (aspect 4:3, title 20 px), A (overlay at 4:3, then compact), C (compact list). Section head stacks and the view-all link moves below the grid. |

Motion: M-NEWS-01, see [06 §7](06-motion-and-interaction-specification.md#7-news).

---

## 8. Video giới thiệu

### 8.1 Research record

| # | Field | Finding |
|---|---|---|
| 1 | Current Live | `section.home-films`: feature stage (poster link → inline `<video controls preload=none>` on click) + "Danh sách phát" with 5 items (company film 132 s plus 4 excerpts, all self-hosted MP4 with optional WebM). 870 px high at 1440. |
| 2 | Weaknesses | Inline playback shifts layout and has no dismiss pattern. The playlist is text-heavy with small thumbs. |
| 5 | Primary reference | **Minh Đức Corp video**: 50/50 split. Left: a white card (padding 12) with a large thumb (534 × 405, 1.32:1) and the title below. Right: 3 horizontal cards (thumb 180 × 125, 1.44:1, 2-line title). Click opens a Fancybox modal with a YouTube iframe (iframe loaded only on click); Escape and close restore focus to the trigger. |
| 6 | Refinements | ABB/Siemens video tiles (16:9 truthful frames, duration badge). The native `<dialog>` modal pattern replaces Fancybox, so no dependency is added. |
| Decision | Keep the MDC composition. Thumbs use **16:9** (featured) and **16:10** (list), because the posters are real frames from the films and cropping them to 1.32 cuts subjects. The player becomes a **modal dialog**, which meets the brief's Escape and focus-restoration requirement and removes the layout shift. Self-hosted files only; no YouTube. |
| 17 | Compatibility | `video-library.ts` (5 items, posters, thumbnails, optional WebM), `.home-films`, `#home-film-stage` (kept as the featured trigger container). The poster `<a href=mp4>` stays as the no-JS fallback. Tests: `home-video-gallery.mjs`, and `home-b2b` "exactly 1 `<video>` in the SSR page (the hero)". The dialog's `<video>` is created only on open, so SSR still has 1. |

### 8.2 Layout

```
section.home-films.pub-video.pub-type   bg --pub-surface-blue   padding-block 120
  .pub-section-head : eyebrow "Video" · H2 "Video giới thiệu"
  grid 1fr 1fr, gap 24 (≥1024)
   ├ featured card (company-film): bg #fff radius 16 padding 12 shadow --pub-shadow-card
   │    button.pub-video-thumb aspect 16:9 (630×354 at 1440) radius 10 ; play badge 72px circle (#fff 92% bg, red ▶ 24px) center ; duration chip "2:12" bottom-right
   │    title 20px/700 (--pub-h3 lower bound) + 1-line description 15px muted
   └ list: 4 cards (excerpts) gap 16 ; each bg #fff radius 14 padding 10 ; grid 176px 1fr gap 16
        thumb 176×110 (16:10) radius 8 + play badge 36px ; title 16px/600 2-line clamp ; duration 13.5px muted
```

| Viewport | Spec |
|---|---|
| ≥ 1200 | As above. List card height ≈ 130 → 4 × 130 + 3 × 16 = 568, which matches the featured card height of about 354 + 24 + 80 + 12 ≈ 470–570. Featured card: `align-self:stretch`, thumb grows, `aspect-ratio` min. |
| 1024–1199 | Same 50/50; list thumb 150 × 94 |
| 768–1023 | Featured full width; list in a 2 × 2 grid of vertical cards (thumb 16:10 on top) |
| < 768 | Featured full width (thumb 16:9, play 56 px); list as vertical stack of horizontal cards (thumb 128 × 80) |

### 8.3 Player dialog `D-VID-01`

| Aspect | Spec |
|---|---|
| Element | One `<dialog class="pub-video-dialog" aria-labelledby="pub-video-title">` rendered client-side (portal-free, inside the section). Opened with `showModal()`. |
| Load | Nothing video-related loads before click: thumbs are lazy WebP/AVIF (existing `thumbnail.small/large`). On trigger click, inside the same user gesture, the code creates `<video controls playsinline preload="metadata" poster=…>` with `src` = MP4 (WebM `<source>` second only if present and smaller) and calls `play()`. If autoplay is rejected, it shows the existing status message and leaves the controls focused. |
| Size | `width: min(1120px, 100vw − 48px)`; video `aspect-ratio:16/9; width:100%`; title and description below (16 px). Backdrop `rgba(6,16,36,.82)` with `backdrop-filter: blur(4px)` **only** when `(prefers-reduced-transparency: no-preference)` is supported. |
| Close | Close button (44 × 44, top-right, `aria-label` "Đóng video"), Escape (native `cancel`), backdrop click. On close: `video.pause()`, `removeAttribute('src')`, `load()` (stops buffering), the element is removed and focus returns to the trigger (stored ref). |
| Keyboard | Trigger is a `<button>` (Enter/Space). Focus moves to the close button on open, then the video controls. Tab is contained by `showModal`. |
| Fallback | No JS: thumbs are `<a href="{mp4}">` (existing behaviour). Error: switch to WebM, then the "Mở tệp video" link (existing). |
| Reduced motion | Dialog opens without scale/fade; no autoplay (play button focused). |
| Mobile | Same dialog at full width with 12 px inset. A `playsinline` video with native fullscreen is available. |

Motion: M-VID-01 and M-VID-02, see [06 §8](06-motion-and-interaction-specification.md#8-video).

---

## 9. Footer

### 9.1 Research record

| # | Field | Finding |
|---|---|---|
| 1 | Current Live | `footer.site-footer.reference-footer` (#eaf4ff): logo, legal name H2, tagline, MST, Facebook and Zalo; "Khám phá Minh Đức" nav; "Điểm liên hệ" with 3 offices and map links; "Liên hệ" with phone, email and newsletter button; legal bar with prototype note and policies. 584 px at 1440, 1 086 px at 390. Email overflows at 320. |
| 2 | Weaknesses | Light blue merges with the video section above (same surface). Brand weight is low. No service links. Tall on mobile. |
| 6 | Candidates | A: Success HR dark-blue 4-column footer (white text, uppercase H4). B: Minh Đức Corp light grey with centred logo row and 4 address columns (527 px; 912 px mobile). C: Randstad/Adecco minimal light footer with mega link columns. D: Framer Systems dark footer with oversized wordmark. E: Webflow staffing templates' CTA band plus 4 columns. Scores in [02 §6](02-template-and-reference-research.md#6-footer-candidates). |
| Decision | **A, compacted.** The navy surface closes the page with authority and separates it from the blue-tint video section. It reuses verified Live data only. No CTA band is added (contact is two sections above). |

### 9.2 Layout

```
footer.site-footer.reference-footer.pub-footer.pub-type   bg --pub-surface-navy #0d2147   color rgba(235,242,255,.86)
  .home-content-width   padding-top 72  padding-bottom 0
  grid: 1.5fr 1fr 1fr 1.3fr 1fr ; gap 40
   1 Brand: logo on white chip (radius 12, padding 8 12; same asset as Live) · legal name 15px/800 #fff (h2 kept for semantics) · tagline 14px · MST 13.5px · social icons 40px circles (Facebook, Zalo — existing URLs)
   2 "Khám phá" : existing nav items (Giới thiệu… Liên hệ) + Hoạt động
   3 "Dịch vụ"  : 5 service links (/services/<slug>) — NEW, labels from data.ts
   4 "Văn phòng": 3 offices from company.ts (name 14px/700 #fff + address 14px) with map links
   5 "Liên hệ"  : phone (tel), email (overflow-wrap:anywhere), newsletter button (existing modal, outline white pill 40px)
  legal bar: border-top 1px rgba(255,255,255,.12); padding 20 0; 13px; © year · MST · "Prototype · Nội dung minh họa" · Chính sách bảo mật · Điều khoản sử dụng
```

| Property | Value |
|---|---|
| Column headings | 14 px / 800, uppercase (vi/en), letter-spacing 0.06em, #fff, margin-bottom 16 [Success HR 16 px/800/0.6 px] |
| Links | 14 px / 1.5 / 400, rgba(235,242,255,.86); hover #9cc7ff underline offset 3; row gap 10 |
| Height | ≤ 440 px at 1440 (Live 584); ≤ 1.15 × viewport height at 390 |
| 1024–1199 | grid 1.4fr 1fr 1fr 1.2fr; "Liên hệ" moves under Brand |
| 768–1023 | 2 columns: Brand (span 2), then Khám phá / Dịch vụ, Văn phòng / Liên hệ |
| < 768 | Brand block; then Khám phá and Dịch vụ as two side-by-side columns (13.5 px links); Văn phòng; Liên hệ; legal bar stacked. Target ≤ 960 px at 390 (Live 1 086). |
| Contrast | Link colour on #0d2147 is 12.9:1; heading #fff is 15.8:1 |
| Keep | `reference-footer` class, h2 legal name (`s2-common-audit`), `footer-*` classes used by `s2-qa-flows`, the newsletter modal and every Live URL and contact value. Social profiles are the existing two only. |

Motion: none beyond link hover (180 ms colour).
