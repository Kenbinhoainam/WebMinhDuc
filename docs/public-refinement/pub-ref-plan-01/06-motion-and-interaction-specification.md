# PUB-REF-PLAN-01 · 06 — Motion and interaction specification

## 1. Principles and global guards

1. **Content first.** Every element is fully visible in SSR HTML. Motion only enhances it after hydration (existing `RevealFrame` and `data-reveal` contract). No animation delays LCP or blocks scrolling.
2. **Two expressive moments, everything else quiet.** The HR2B stat counter and the solution-card reveal are the signature interactions. All other sections use one shared fade-up.
3. **Reversible reveal (AGENTS rule).** Elements reveal on entering the reading zone and reset when scrolled back past the bottom edge. This uses the existing `motion.tsx` two-observer pattern, with an 8 px hysteresis band against flicker. Focused or interacted elements are never hidden (existing guard).
4. **Stagger ≤ 300 ms total per group (v16).** HR2B's 300/500/700/900 ms AOS delays are compressed to 0/100/200/300 ms. Durations stay close to the reference.
5. **Reduced motion** (`prefers-reduced-motion: reduce`): no translate, scale, clip or counting. Final values and states are shown immediately. Only opacity crossfades of ≤ 120 ms remain for hover and overlay states. Autoplay rails stop (existing).
6. **Composite-only properties:** `transform`, `opacity` and `clip-path` (one-time panorama reveal). Never animate width, height, top, box-shadow on scroll, or filter on large images.
7. **No new libraries.** CountUp.js, AOS and Swiper (all detected on HR2B) are re-implemented with the existing `motion.tsx` (IntersectionObserver plus a single shared rAF) and `useHomeCarousel.ts`.
8. **Off-screen and hidden tab:** every rAF loop and autoplay pauses when its section is < 5 % visible or `document.hidden` (existing behaviour, must remain).

## 2. Motion tokens (new; declared in `src/public-tokens.css`)

| Token | Value | Use |
|---|---|---|
| `--pub-ease-out` | `cubic-bezier(.22, 1, .36, 1)` | Reveals |
| `--pub-ease-std` | `ease` | Hover states (HR2B uses `ease` 0.3 s) |
| `--pub-ease-ui` | `cubic-bezier(.4, 0, .2, 1)` | Buttons (HR2B 0.15 s) |
| `--pub-ease-aos` | `cubic-bezier(.455, .03, .515, .955)` | HR2B AOS curve, used for stat and solution entrances |
| `--pub-dur-hover` | 300 ms | Card overlay and reveal |
| `--pub-dur-ui` | 150 ms | Button colour |
| `--pub-dur-reveal` | 700 ms | Section reveal (AOS reference 1000 ms, shortened for perceived speed) |
| `--pub-dur-image-hover` | 400 ms | News/video image scale (Minh Đức Corp 0.4 s) |
| `--pub-shift-reveal` | 32 px | Generic fade-up distance |
| `--pub-shift-stat` | 48 px | Stat card entrance distance (HR2B 100 px, halved to avoid "jumpy" feel at the 1320 container) |
| `--pub-stagger` | 100 ms | Per item, max 3 steps |

All tokens collapse to `0ms` / `0px` under reduced motion via the existing `:root` block pattern in `brand-colors.css` (copy the pattern into `public-tokens.css`).

## 3. About + Stat counter

| ID | Trigger | Animation | Spec |
|---|---|---|---|
| M-ABOUT-01 | Head block enters (existing `RevealFrame`, `effect="left"` on copy, `effect="right"` on body column) | opacity 0→1, translateX ∓24 px → 0 | 700 ms `--pub-ease-out`; body column delay 100 ms |
| M-ABOUT-02 | Panorama 15 % visible | `clip-path: inset(0 0 12% 0 round 20px)` → `inset(0 0 0 0 round 20px)` plus image `scale(1.06)`→1 | 900 ms `--pub-ease-out`. Reversible. Reduced motion: none. |
| M-STAT-01 | `.pub-stats` group enters | Each card opacity 0→1, translateY 48→0 | 700 ms `--pub-ease-aos`; delays 0/100/200/300 ms (HR2B 300/500/700/900, 1000 ms, 100 px) |
| M-STAT-02 | Counter group passes the trigger | Count 0 → value | See below |
| M-STAT-03 | Card hover/focus (≥ 1024, `hover:hover`) | Photo layer opacity 0→1; text colours → #fff | 300 ms `ease` (HR2B identical) |

**M-STAT-02 counter, matched to HR2B (CountUp.js v2.9 config measured live):**

| Parameter | HR2B measured | MDV implementation |
|---|---|---|
| Duration | 4000 ms | **4000 ms** |
| Easing | easeOutExpo, `v = end·(1 − 2^(−10t/d))·1024/1023` | Same formula, implemented in `AnimatedNumberGroup` as `easing: 'expo-out'` |
| Perceived settle | 20 → 2.5 s, 80 → 3.2 s, 500 → 3.96 s | Same curve |
| Start | Card's AOS delay (0.3–0.9 s) | Each card starts its count with its M-STAT-01 delay (0–300 ms) |
| Trigger | `rect.bottom < innerHeight` (whole block visible), scroll-spy 200 ms | Use the existing observer with threshold: group bottom inside the viewport (IntersectionObserver `threshold: 1` on `.pub-stats`, falling back to 0.6 when the block is taller than the viewport) |
| Replay | Resets to 0 when fully out of view; replays on re-entry | Existing re-arm logic (re-arms when fully off-screen). Off-screen and SSR values stay **final** (existing contract), never "0". |
| Format | separator "." | `vi`: `10.000`; `en`: `10,000`; zh/ko/ja: locale `Intl.NumberFormat`. Item 3 pads to 2 digits ("03"). |
| A11y | — | Visible digits `aria-hidden`; `.motion-sr-only` holds the final value and label (existing). No `aria-live`. |

`motion.tsx` change, owned by PUB-WP-03: `AnimatedNumberGroup` already accepts `duration` (default 320); home passes 4000. It gains `easing: 'cubic-out' | 'expo-out'` (default `cubic-out`) and `staggerMs`. `AnimatedNumber` gains `pad?: number`. Tests `home-metric-replay.mjs` (intermediate-frame expectations) are updated for the homepage instance only.

## 4. Solutions

| ID | Trigger | Animation | Spec |
|---|---|---|---|
| M-SOL-01 | Heading enters | fade-up 32 px | 700 ms `--pub-ease-out` |
| M-SOL-02 | Rail enters | Visible cards: opacity 0→1, `translateY(48px) scale(.94)` → none | 700 ms `--pub-ease-aos`, stagger 0/100/200 ms (HR2B zoom-in-up: 100 px, scale .6, which would be too strong for the brand) |
| M-SOL-03 | `:hover` (hover:hover, ≥ 1024) or `:focus-visible`/`:focus-within` | Overlay opacity 0→1; `.wrap-content` translateY(−90 px) → 0; icon, description and CTA opacity 0→1 | **300 ms `ease` on all properties** (HR2B identical); leave transition identical (no asymmetric exit) |
| M-SOL-04 | Rail autoplay | Advance one card | Interval **3500 ms**, slide **500 ms** `--pub-ease-std` (HR2B Swiper delay 3500 / speed 500). Today: `intervalMs` 4500 is passed from `ServiceShowcase.tsx`, and the slide uses `serviceSlideDuration()` = `--motion-t2` 180 ms. The home variant passes 3500 and reads `--pub-rail-slide: 500ms`. Global tokens are unchanged. Existing stop conditions remain: off-screen, hover, focus, press, hidden tab, reduced motion, `#root[inert]`, and the user pause button. |
| M-SOL-05 | Keyboard | ←/→/Home/End move the rail (existing); Tab moves card to card, each card revealing via focus | — |

Touch: tap navigates (one link per card). No hover emulation on touch; the content is already visible at rest on touch layouts ([05 §4.4](05-homepage-section-blueprints.md#44-tablet-and-mobile)).

## 5. Partners

| ID | Spec |
|---|---|
| M-PART-01 | Head fade-up 32 px / 700 ms. Grid tiles fade-up 16 px, 500 ms, stagger by row (row 1: 0 ms, row 2: 100 ms). Tile hover: `translateY(-3px)`, border and shadow change, 250 ms `ease` (Success HR). **No marquee and no autoplay on the homepage.** |

## 6. Contact

| ID | Spec |
|---|---|
| M-CON-01 | Panel opacity 0→1 and translateY 32→0 (700 ms); info column children stagger 0/100/200 ms; form card 100 ms. Inputs: border and box-shadow transition 150 ms. Focus is never animated in a way that delays visibility. The form is never hidden by reveal while any descendant has focus (existing guard). |

## 7. News

| ID | Spec |
|---|---|
| M-NEWS-01 | Columns fade-up 32 px with stagger B(0) → A(100) → C(200). Image hover/focus-within: `scale(1.05)` 400 ms `ease` (Minh Đức Corp). Title colour 180 ms. |

## 8. Video

| ID | Spec |
|---|---|
| M-VID-01 | Featured card and list fade-up (0/100 ms). Thumb hover: image `scale(1.05)` 400 ms; play badge `scale(1.08)` 300 ms. |
| M-VID-02 | Dialog open: backdrop opacity 0→1 (200 ms); panel opacity and `scale(.98)`→1 (240 ms `--pub-ease-out`). Close: reverse at 160 ms. Reduced motion: instant. |

## 9. Hero (unchanged motion)

The current hero choreography stays as it is: entry bar, chapter seek, end-card reveal, scroll-pause at ≥ 80 px, and deferred end card when off-screen. The only behavioural change is *when* the video source attaches ([07 §3](07-performance-engineering-plan.md#3-hero-media-plan)).

## 10. Interaction matrix (all sections)

| Input | Requirement |
|---|---|
| Mouse | Hover states as specified; drag-to-scroll on the solution rail (existing 7 px threshold and click suppression) |
| Touch | Native scroll-snap rails; no hover-only content; targets ≥ 44 × 44 (AC-RWD-01) |
| Keyboard | Every link, card, rail, toggle, dialog and form control is reachable in DOM order, with a visible focus ring (3 px). The rail region has `tabindex=0` and arrow keys. Escape closes the dialog and the header menus (unchanged). |
| Screen reader | Section landmarks via `aria-labelledby`; carousels as `role=region` with `aria-roledescription` kept from existing code; stats read as final values; decorative tiles and hover images use `alt=""`. |
| Pause | Visible pause control for the solution rail (WCAG 2.2.2). Stats and partners have no autoplay, so they need none. |
