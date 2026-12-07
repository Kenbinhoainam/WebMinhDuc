# Motion Research & Specification Matrix — Live `hr2b.com` vs Corporate Blue V6

## 1. Fresh Empirical Live Inspection of `https://www.hr2b.com/` (`MOT-01`..`MOT-14`)

Direct browser inspection (`1440×900` desktop + `390×844` mobile) across `/`, `/vi/`, `/about-us/`, `/vi/ve-chung-toi/`, `/vi/dich-vu/dich-vu-tu-van-nhan-su/`, `/vi/dich-vu/dich-vu-tinh-luong/`, `/hr2b-careers/`, `/vi/viec-lam-hr2b/`, `/vi/co-hoi-viec-lam/`, `/vi/tin-tuc/`, `/vi/lien-he/` and served `core.min.css`, `main.min.css`, `core.min.js`, `main.min.js` measured:

- **Motion Stack on `hr2b.com`:**
  - `AOS` (`Ai.default.init({ offset: 100 })`, defaults `once: false`, `mirror: false`, `easing: "ease"`, `duration: 400`, overridden per element to `data-aos-duration="1000"`).
  - `Swiper` (`new me(...)`): `.section-home-solution .swiper-column-auto.auto-3-column` (`speed: 500`, `autoplay: { delay: 3500 }`), `.section-home-customer .wrap-slide-infinity` (`linear`, `speed: 3000`, `delay: 0.5`), `.section-about-3` dual synced Swipers (`300ms`/`500ms`).
  - `CountUp.js v2.9.0`: `{ duration: 4, separator: ".", decimal: ".", enableScrollSpy: true, scrollSpyDelay: 200, scrollSpyOnce: false, easeOutExpo }`. Empirical sampling measured `~3,422ms–4,046ms` (`["6","23","147"]` at 15ms → `["15","61","379"]` at 654ms → `["20","80","497"]` at 2765ms → `["20","80","500"]` at 3422ms).
  - `jQuery v3.6.4` `.slideToggle()` (`300ms`) for contact toggles; `.helpie-faq` instant accordion; `lozad.js v1.16.0`; `Fancybox`. **Zero** GSAP, WOW.js, Animate.css, Slick, Owl, Splide.
- **Bidirectional Scroll & Repeat (`once: false`):**
  - Scroll down activates `.aos-animate` once `rect.top < innerHeight - 100` (`~800px` at `900px` viewport).
  - Scroll back up removes `.aos-animate` below threshold (`scrollY = 700px` / `rect.top = 857px` -> removed; scrolling down to `720px` cleanly replayed AOS & `CountUp`).
- **Accessibility Gaps on Live HR2B:**
  - `main.min.css` contains **`0` `@media (prefers-reduced-motion: reduce)` rules** (only `core.min.css` scopes FontAwesome spins).
  - `.item-solution:hover` is desktop-only `@media (min-width:1024px)`, hiding `.content`/`.btn` (`opacity: 0`) at `390×844` mobile.
  - `.section-home-solution` carousel does NOT pause on hover/focus.

---

## 2. Reconciled HR2B Motion Specification (`MinhDucWeb` Corporate Blue V6)

| ID | Element / Interaction | Empirical Live HR2B Measurement | Calibrated Corporate Blue V6 Implementation | Accessibility & Performance Safeguard |
|---|---|---|---|---|
| `MOT-01` | Header Scroll Transition | `transition: all .15s cubic-bezier(.4, 0, .2, 1)` | Locked `Header.tsx` + `sprint-navigation.css` unchanged; public UI curve aligned (`--motion-t1: 150ms`, `--motion-ease-ui: cubic-bezier(.4,0,.2,1)`) | Transparent over bright sky hero -> crisp frosted light bar on scroll |
| `MOT-02` | Hero Entrance & Play Pulse | Text `300ms`, play button `.3s cubic-bezier(.4,0,.2,1)`, `:hover scale(1.05)`, `@keyframes pulse-border 2s ease-out infinite` (`:after` `1s`) | Above-the-fold static AVIF Hero paints immediately (`0` LCP delay); `#about` video trigger uses `300ms` `scale(1.05)` hover + dual-ring `hr2b-pulse-border 2s ease-out infinite` (`:after` `1s`) | Disabled under `@media (prefers-reduced-motion: reduce)`; video loads only on click |
| `MOT-03` | Scroll Reveal Physics & Stagger | `fade-up/left/right` `100px`, `zoom-in-up` `scale(.6)`, `1000ms`, delays `300 / 400 / 500 / 600 / 700 / 900ms`, `offset: 100` | `RevealFrame`: desktop `900ms` (`720ms` mobile), `56px` Y / `40px` X (`32px`/`24px` mobile), `zoom` `scale(.92)`, `media` `scale(1.05)`, `delayMs` preserved up to `900ms` (`300/500/700/900ms` stats, `300ms` left/right intro), desktop enter offset `100px` | Stable outer `[data-reveal-frame]`, `:focus-within` lock, dynamic `MutationObserver`, SSR `opacity: 1` |
| `MOT-04` | Bidirectional Reverse Scroll | `once: false` re-arms below bottom fold & replays cleanly on second pass | Dual-IntersectionObserver hysteresis (`entrance` at `height - 100px`, `exit` at `height - 24px`, `>= 64px` gap), `300ms` fast delay-free exit reset | Zero threshold flicker; top/horizontal exits never hide content; focused forms stay pinned |
| `MOT-05` | Metric CountUp (`10+`, `500+`, `03`, `10.000+`) | `CountUp v2.9.0`: `4000ms`, `easeOutExpo`, `scrollSpyDelay: 200ms`, resets offscreen & replays | `AnimatedNumberGroup`: `duration={3600}`, `delayMs={200}`, `staggerMs={180}`, `easing="expo-out"` (`~3.98s` total sweep), resets offscreen and replays on reverse scroll | `.motion-sr-only` final localized value for SR; SSR displays final numbers |
| `MOT-06` | Services Carousel | Swiper `500ms`, `3500ms` autoplay (no hover pause) | Native track + `useHomeCarousel` **preserving PO-approved `intervalMs = 3000ms` & `--pub-rail-slide: 450ms`**, `ease`, arrows `150ms` hover | Automatic pause on hover/focus/drag/tab-hidden + visible `>=44px` Play/Pause button |
| `MOT-07` | Partners Logo Showcase | `.section-home-coop` static grid (`300-600ms` AOS stagger) + `.zoom-img` | Static 6×2 `PartnersShowcase` grid (`300ms`/`500ms` reveal) with `300ms` border/lift hover | Zero motion fatigue on 12 logos; clean focus rings |
| `MOT-08` | Card & Image Hover Zoom | `.zoom-img`: `500ms ease-in-out` `scale(1.05)`; `.item-solution`: `.3s ease` scrim/content slide; `.item-news`: `200ms linear` title | `.hr2b-zoom-media` (`500ms ease-in-out` `scale(1.05)`), Solutions overlay `300ms ease`, card elevation `150ms cubic-bezier(.4,0,.2,1)` | Desktop `@media (hover:hover)` only; mobile keeps card copy & CTAs visible |
| `MOT-09..12` | Interactive Tabs / Accordion / Forms / Modals | `.slideToggle(300)` + `180deg` `.3s` chevron; `300ms` modal/drawer; `.15s` buttons; `.3s` focus rings | FAQ CSS `grid-template-rows 300ms`, chevron rotate `300ms`, History & Process tabs crossfade `300ms`, modal `300ms`, inputs `150ms–300ms` | Full keyboard (`ArrowLeft/Right`, `Home/End`, `Escape`), focus restoration, ARIA states |
| `MOT-13..14` | Mobile (`390×844`) & Reduced Motion | AOS enabled on mobile; `0` global reduced-motion rules | Reduced travel (`32px`/`24px`) & duration (`720ms`) on `<768px`; complete `@media (prefers-reduced-motion: reduce)` collapse across every CSS & TSX controller | `0ms` / `0px` displacement; SSR & hydration never flash invisible |
