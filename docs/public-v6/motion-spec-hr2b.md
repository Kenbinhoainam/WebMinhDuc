# Motion Research & Specification Matrix — `hr2b.com` vs Corporate Blue V6

## 1. Empirical Inspection of `https://www.hr2b.com/`

Direct inspection at `1440×900` (`5145px` height) of live DOM behavior and served `core.min.css` (`570,672 B`), `main.min.css` (`309,940 B`), `core.min.js`, and `main.min.js` established:
- **Motion Stack on `hr2b.com`:** `AOS` (`AOS.init({ offset: 100 })`, `once: false, mirror: false`), `Swiper` (5 sliders), `CountUp.js v2.9.0` (`duration: 4`, `enableScrollSpy: true`, `scrollSpyDelay: 200`, `easeOutExpo`), `Lozad.js`, `jQuery v3.6.4`. No GSAP or Framer Motion.
- **Measured Behavior Highlights:**
  - `AOS` uses large travel (`100px`), long durations (`1000ms`), and heavy sequential delays up to **`900ms`** (`300ms / 500ms / 700ms / 900ms` across the 4 achievement cards).
  - `CountUp v2.9.0` takes **`~3,684ms`** elapsed time (`t=362ms` to `t=4046ms`, `0` → `20/80/500`), reaching ~80% of target in the first ~25% of duration via `easeOutExpo`, resetting cleanly when scrolled away (`once: false`).
  - `Solutions` Swiper runs `delay: 3500ms`, `speed: 500ms`, and **does NOT pause on hover** (`changedDuringHover: true`).
  - `Key Customers` marquee runs `linear` continuous sliding (`speed: 3000ms`, `grayscale(100%)` hover color reveal).
  - **Accessibility Gap on HR2B:** `main.min.css` has **`0` `@media (prefers-reduced-motion)` rules**; `core.min.css` only includes **1** FontAwesome icon spin rule. HR2B ignores OS reduced-motion preferences across AOS, Swiper autoplay, CountUp, hero `<video>`, pulse rings, and hover zooms.

---

## 2. Motion Specification Matrix (Measured HR2B vs Corporate Blue V6)

| Interaction / Element | Measured HR2B Behavior | Corporate Blue V6 Specification & Tokens | Rationale & Accessibility Improvement |
|---|---|---|---|
| **Scroll Reveal Travel & Timing** | `[data-aos]`: `fade-up`/`right`/`left` `100px`, `zoom-in-up` `scale(0.6)`, `duration: 1000ms`, `ease`, stagger up to `900ms` | Native `IntersectionObserver` (`motion.tsx`, `motion.css`, `public-tokens.css`): `--pub-shift-reveal: 24px`, `--pub-shift-stat: 32px`, `--pub-dur-reveal: 650ms`, `--pub-ease-out: cubic-bezier(0.22, 1, 0.36, 1)`, stagger `70ms` (`0 / 70 / 140 / 210ms`, max `280ms`) | Zero heavy animation library overhead; prevents 100px spatial jumps & >900ms content delays while preserving directional reveal feel; includes `:focus-within` safeguard (`opacity: 1; transition: none`) |
| **Viewport Trigger & Bidirectional Replay** | `AOS.init({ offset: 100, once: false, mirror: false })` resets above bottom edge when scrolling up | `RevealFrame` observes intersection; elements smoothly reveal entering reading zone and reset when scrolled past bottom edge; active focus always pinned visible | Matches bidirectional replay requested in AGENTS.md without threshold flicker |
| **Hero Entrance & Video** | Continuous `<video autoplay muted loop>` behind static/broken Swiper text | Above-the-fold static architectural AVIF Hero paints immediately (**LCP `432ms`** desktop / **`1291ms`** mobile) with `0` LCP block; full `132.13s` corporate video moved into `#about` via click-to-load `Modal` (`0` media requests on initial load) | Eliminates pre-paint video bandwidth & distraction while retaining complete intro film and 5-video playlist |
| **Stat Counter (`10+`, `500+`, `03`, `10.000+`)** | `CountUp.js v2.9.0`: `duration: 4s`, `easeOutExpo`, `scrollSpyDelay: 200ms`, resets to `0` off-screen | `AnimatedNumberGroup` (`duration={2200}` ms, `easing="expo-out"`, `staggerMs={140}`, `trigger="bottom"`), paired with `.motion-sr-only` final string (`"10+"`, `"10.000+"`) | Crisp `2.2s` snappy `expo-out` curve feels responsive without dragging; screen readers read final target immediately instead of mid-count ticks |
| **HR Solutions Rail / Carousel** (`ServiceShowcase.tsx`) | Swiper `delay: 3500ms`, `speed: 500ms`, **no hover pause** | Native scroll track + `useHomeCarousel` (`intervalMs = 3000ms`, `--pub-rail-slide: 450ms`), `--pub-ease-std: ease`, **pauses automatically on hover/focus** + visible `<Pause>/<Play>` toggle (`>=44px` tap target) | Exceeds HR2B baseline smoothness while satisfying WCAG 2.2.2 Pause, Stop, Hide |
| **Card Overlay & Image Hover** | `:before` overlay `0.3s ease`, content `translateY(0)`, `.zoom-img` `scale(1.05)` in `0.5s ease-in-out` | Desktop hover/focus reveals summary & CTA over `#09234F` scrim in `--pub-dur-hover: 300ms` + photo hover `scale(1.04)` in `--pub-dur-image-hover: 450ms`; on touch/narrow viewports summary & CTA stay permanently visible (`opacity: 1`) | Preserves tactile desktop polish while eliminating hover-trapped mobile controls |
| **UI Button & Form Controls** | `0.15s cubic-bezier(0.4, 0, 0.2, 1)` | `--pub-dur-ui: 150ms`, `--pub-ease-ui: cubic-bezier(0.4, 0, 0.2, 1)` | Exact match to measured responsive UI timing |
| **Reduced Motion (`prefers-reduced-motion: reduce`)** | **None on HR2B** (except FontAwesome spin icons) | Complete `@media (prefers-reduced-motion: reduce)` parity in `motion.css`, `hero-media.css`, `home-about.css`, `service-showcase.css`, `home-partners.css`, `contact-home.css`, `about-reference.css`: `transition: none`, `animation: none`, `--pub-rail-slide: 0ms`, static metric display | Protects vestibular-sensitive users across 100% of surfaces |
