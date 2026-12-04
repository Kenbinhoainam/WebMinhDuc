# PUB-REF-PLAN-01 · 02 — Template and reference research

> **Method.** References were inspected live in a browser on 2026-12-04 at 1440 / 1024 / 390 px. CSS values come from rendered stylesheets, `boundingBox()` measurements and sampled runtime behaviour. Where the sandbox blocked `getComputedStyle`, the value was read from the site's loaded CSS.
>
> Reference screenshots are third-party material. They are kept **privately** and referenced here by evidence ID (`EV-…`). Only measurements and judgements are published.
>
> No template was purchased, cloned or migrated. No proprietary code, media or copy is reused.
>
> **Host verification:** the browser host's step-end origin facts confirm visits to hr2b.com, successhrvn.com, minhduccorp.com.vn, abb.com and siemens.com. Webflow/Framer demo and Adecco/Randstad/ManpowerGroup visits were made inside multi-step scripts and are evidenced by saved screenshots, which the planner inspected, not by host step-end facts.

## 1. Locked PO references: verified status

| Reference | Section(s) | Status | Evidence |
|---|---|---|---|
| https://www.successhrvn.com/ | Typography; Khách hàng & Đối tác; Liên hệ với chúng tôi | ACCESSIBLE | EV-SHR-TYPE, EV-SHR-PART-*, EV-SHR-CON-* |
| https://www.hr2b.com/ | Stat counter; Human resource solutions | ACCESSIBLE | EV-HR2B-STATS-*, EV-HR2B-SOL-* |
| https://minhduccorp.com.vn/ | Homepage news; homepage video (+ footer) | ACCESSIBLE | EV-MDC-NEWS-*, EV-MDC-VID-*, EV-MDC-FOOT |

No `SOURCE_BLOCKED` occurred for any locked reference.

### 1.1 Success HR: measured facts used

| Topic | Measured |
|---|---|
| Fonts | Google Fonts CSS v1: Roboto 100/300/400/700/900 and Inter 100/300/400/700/900. Base `html{font-size:12px; font-family:Roboto; font-feature-settings:'tnum'}`. |
| Modular-section typography | Inter: H2 36–44 px / 700–800 / LS −0.2…−0.5 px; eyebrows 13–14 px uppercase LS 1.4–2.6 px; body 15–16.5 px / 1.6–1.65; footer H4 16 px / 800 / uppercase |
| Partners | Static `ul` grid 6 × 2, gap 16, max-width 1280; tile 200 × 96, padding 10 × 14, 1 px `#e3ebf7`, radius 12, shadow `0 1px 2px rgba(11,42,102,.04)`; logos `max-height:66px`, full colour; hover `translateY(-3px)`, border `#c5d6f2`, shadow `0 10px 24px rgba(11,42,102,.10)`, `.25s ease`. Mobile 3 × 4, tile 126.7 × 70, gap 10, logo max-height 48. **The page overflows at 1024 px** (fixed 1320 container), which is not adopted. |
| Contact | Section `#f9f9f9`. Panel 1200 × 640, radius 18, shadow `0 18px 44px rgba(12,52,140,.25)`, building photo `62% 40% / cover` with a 90° gradient `rgba(10,52,150,.97) → .25`. Info 520 px left; white form card 520 × 572, radius 16, padding 30/32. Inputs 49 px, bg `#f3f7fd`, 1 px `#d0def3`, radius 10, icons inside. Row 1 two columns. Submit 65 px gradient, radius 12. **No `<label>` elements, `outline:0` and no focus style**: an accessibility defect that is not adopted. Mobile stacks info (430 px) over the card. |

### 1.2 HR2B: measured facts used

| Topic | Measured |
|---|---|
| Libraries | CountUp.js 2.9.0, AOS (`offset:100`), Swiper, lozad, jQuery. **None are adopted.** |
| Root scale | `html{font-size:1vw}` ≥ 1200 (1 rem = 14.4 px at 1440); 17 px below |
| Stats block | 4 cards at ≥ 1200 (3 + swipe at 1024; 2.2 at 768; 1.2 at < 768); card 296.25 × 162 (min-height 11.25 rem); gap 30 (15 below 1200); padding 24; radius 18; surface `#FFFDFA` with a 1 px vertical-fade grey gradient border; title top-right Open Sans 700 13.5 px; number 54 px / 700 `#E42824` with `<sup>` 30 px `top:-0.7em`; arrow bottom-right. Hover ≥ 1024: background photo (1.88:1) + 60 % black overlay, white text, `all .3s ease`. < 1024: photo state permanent. |
| Counter | `duration: 4` s, easeOutExpo; scroll-spy trigger when the block bottom is inside the viewport; `scrollSpyOnce:false` (resets to 0 out of view and replays). Samples: 500 reached 434 at 1.42 s, 491 at 2.55 s, 500 at 3.96 s. AOS fade-up 100 px, 1000 ms, delays 300/500/700/900, `cubic-bezier(.455,.03,.515,.955)`. |
| Solutions | Heading centred. 4 cards, 3 visible ≥ 1024 (1.3 < 768, 2.3 at 768); card 405 × 480 (0.844) at 1440, 317 × 422 at 1024, 265 × 307 at 390; gap 30/15; padding 45/24; radius 18 (14 < 1024). Background image (no zoom). `:after` top scrim `rgba(41,41,41,.6) → 0` at 39 %. Hover: `:before #292929` opacity 0 → 1; content block translates down by icon height + 20 px (88.5 px); icon 70.5 px, description and red pill CTA fade in; `all .3s ease`. < 1024: icon, description and CTA are `display:none`. Swiper autoplay 3500 ms, speed 500. Entrance AOS zoom-in-up (100 px, scale .6). Arrows at the sides ≥ 1200, below otherwise. |

### 1.3 Minh Đức Corp: measured facts used

| Topic | Measured |
|---|---|
| Fonts | Montserrat headings, UVF-Bourgeois body |
| News | Container 1170. Columns 3/6/3 (292.5 / 585 / 292.5). Left: overlay card 267.5 × 275 plus 2 horizontal cards (75 px square thumbs). Centre: overlay feature 565 × 500. Right: 5 horizontal cards. Column headers uppercase 15–20 px with a 25 × 3 red bar and a hairline. Overlay gradient `0 → .7` black, white text at bottom 30 px. Titles uppercase 600 with a 2-line clamp; dates red. Card shadow `-9px 13px 21px -1px #00000012`, radius 5. Hover `scale(1.05)` 0.4 s. **No section heading and no view-all link.** Mobile: single-column stack. |
| Video | 50/50 split. Featured white card 560 × 503, thumb 534 × 405 (1.32:1), title below. 3 list cards 560 × 147, thumb 180 × 125, 2-line titles. Play glyph overlay. YouTube via Fancybox: no iframe until click; Escape and close restore focus to the trigger. |
| Footer | Light grey `#EEE`, centred logo row, 4 address columns, red copyright bar; 528 px (912 px at 390) |

## 2. Additional template research (verified demos)

| Template / site | Verified demo | Notable sections | Craft (1–5) | Credibility (1–5) |
|---|---|---|---|---|
| Recrutin (Webflow) | https://recrutin.webflow.io/ | 25/75 intro with scroll-scrubbed text; 3-column odometer stats with hairlines; logo grid; numbered services | 4.5 | 3.5 (placeholder content) |
| AlphaWave (Webflow) | https://alphawave-template.webflow.io/ | Split headline with serif accent; metric callouts; video trigger; dark footer with watermark | 3.5 | 3 |
| Hyrio (Webflow) | https://hyrio.webflow.io/ | Sage "Why choose us" with value cards; tabbed expertise; editorial testimonial card | 4 | 3 (AI portrait, placeholder stats) |
| Silana (Webflow) | https://silana-template.webflow.io/homepages/home-a | 4-stat grid; dark logo band; architectural dark footer with inset CTA | 4 | 3.5 |
| Systems (Framer) | https://systemstemplate.framer.website/ | Dark industrial grid; monospace stats; sticky scroll | 4 | 3 |
| Searchstead (Framer) | — | **UNAVAILABLE**: marketplace page returns "Template unavailable"; search finds no resource | — | — |
| Fintech Staffing Partners (Made in Webflow, staffing) | https://www.fintech-staffing.com/ | 50/50 about; navy sector cards; brand-striped navy footer | 4.5 | 4.5 |
| Lupa Hire (Made in Webflow, staffing) | https://www.lupahire.com/ | Interactive hiring configurator; 8-step process; metrics banner; tabbed mega-footer | 5 | 4.5 |
| FuseGlobal (Made in Webflow, staffing) | https://www.fuseglobal.com/ | Verticalised service cards; 2-column contact form with address column | 4 | 4 |
| Adecco | https://www.adecco.com/ | About flowing into a 4-column impact strip; red impact card contact CTA; black 4-column footer (513 px) | 4 | 5 |
| Randstad | https://www.randstad.com/ | Alternating 50/50 editorial splits; navy and blue blocks | 4 | 5 |
| ManpowerGroup | https://www.manpowergroup.com/ | About plus 74 % stat split; compact; tall footer (1125 px) | 3.5 | 4 |
| Siemens | https://www.siemens.com/en-us/ | Bento; 3-card news with category eyebrows; compact 4-column navy footer (~401 px) | 5 | 5 |
| ABB | https://www.abb.com/global/en | Tabbed about with photo caption card; asymmetric featured news plus 3 × 2 grid; looping hero video with pause; 3-column intent contact | 5 | 5 |

## 3. Scoring method

Weights per brief: Visual craftsmanship 25 · Corporate credibility 20 · Business relevance 20 · UX & conversion 15 · Responsive 10 · Performance & maintainability 10.

Scores are comparative judgements from the inspected screenshots, normalised so that the strongest candidate per section is not automatically maxed. For sections with a locked PO reference, alternatives were scored only to **refine** the locked direction; the locked reference is never replaced.

## 4. About section candidates

| Candidate | Source pattern | Fit with actual MDV photos | Score /100 |
|---|---|---|---|
| A Editorial split + metrics | Success HR intro; Adecco about + 4-column impact strip | Panorama reduced to a half-width crop; signage too small | 75 |
| B Asymmetric photo stack | Recrutin 65/35 portrait + card; Hyrio | Needs a tall portrait; PH-05 is 2.14:1 and the portrait PH-13 is office-only | 71 |
| **C Documentary panorama + overlapping proof cards** | ABB photo + caption card; Siemens bento depth; HR2B stats | **Uses PH-05 at its native ratio**, keeps the signage, and gives the stat cards a surface | **86 (selected)** |
| D HR2B about (circle + copy) | HR2B; current Live | Circle crop is a thumbnail | 67 |
| E Precision editorial, no photo | Randstad/Manpower; Recrutin scroll-scrub intro | Discards the authentic photo; scroll-scrub text hurts readability and reduced motion | 76 |

Full record and rationale: [05 §3.1](05-homepage-section-blueprints.md#31-research-record).

## 5. Section-by-section selection summary

| Section | Locked reference | Alternatives studied (refinement only) | Final | Score of final |
|---|---|---|---|---|
| Typography | Success HR | Siemens, ABB, Recrutin | Inter Variable re-scaled to the Success HR modular-section scale, header isolated | — |
| Hero | Live | ABB looping hero (pause control) | Live design + media pipeline | — |
| About + counter | Open + HR2B counter | A–E above | C + HR2B stat cards | 86 |
| Solutions | HR2B | Systems, Randstad, Hyrio | HR2B geometry/motion + touch-visible content | 88 |
| Partners | Success HR | Recrutin logo grid, Silana dark logo band, Adecco | Success HR 6 × 2 tiles, text marks | 84 |
| Contact | Success HR | FuseGlobal 2-column, ABB intent grid, Adecco | Success HR panel + visible labels + focus + mode selector | 85 |
| News | Minh Đức Corp | ABB asymmetric featured news, Siemens 3-card | MDC 3/6/3 + section head and view-all + sentence-case titles | 83 |
| Video | Minh Đức Corp | ABB, AlphaWave video trigger | MDC 50/50 + native dialog + truthful 16:9 | 82 |
| Footer | Open | See §6 | Compact navy 5-column | 85 |

## 6. Footer candidates

| Candidate | Pattern | Craft | Cred | Rel | UX | Resp | Perf | Total |
|---|---|---|---|---|---|---|---|---|
| **A Navy compact multi-column** | Success HR dark footer, Siemens compact navy (~401 px), Fintech Staffing navy | 21 | 18 | 17 | 12 | 8 | 9 | **85 (selected)** |
| B Light grey, logo row + address columns | Minh Đức Corp | 15 | 15 | 15 | 10 | 6 | 9 | 70 |
| C Light mega-columns | Randstad/Adecco | 17 | 17 | 13 | 12 | 7 | 9 | 75 |
| D Dark with oversized wordmark | ABB, Silana, AlphaWave | 20 | 15 | 12 | 11 | 7 | 8 | 73 |
| E CTA band + columns | Silana inset CTA, Lupa metrics banner | 18 | 15 | 14 | 12 | 7 | 8 | 74 |

**Why A:**

- The navy closes the page with authority and visually separates it from the light-blue video section above.
- It stays at or under 440 px.
- It needs no new content (no oversized wordmark, no duplicated CTA band; the contact block is two sections above).
- It can be built entirely from verified `company.ts` and navigation data.
