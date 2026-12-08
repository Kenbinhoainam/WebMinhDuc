# Motion Research & Specification Matrix — Live `hr2b.com` vs Corporate Blue V6 (`REV-09` + Stage F Calibration)

## 1. Empirical Live Baseline on `https://www.hr2b.com/` (`MOT-01`..`MOT-14`)

Direct browser inspection (`1440×900` desktop + `390×844` mobile) across live `https://www.hr2b.com/` established the motion contract:
- **Scroll Reveals (`AOS` `offset: 100`):** `1000ms` duration, `ease` easing, `100px` translation travel (`fade-up`/`left`/`right`), `scale(.6)` zoom (`zoom-in-up`), bidirectional offscreen reset (`once: false`, re-arms below bottom fold), and Home KPI card stagger **`300ms` / `500ms` / `700ms` / `900ms`**.
- **KPI Counter (`CountUp.js v2.9.0`):** `duration: 4` (`4000ms`), `.` thousands separator, `scrollSpyDelay: 200`, `easeOutExpo`, resets offscreen and replays on reverse scroll.
- **Interactive Hover & UI:** `.btn` `300ms`, primary UI `150ms cubic-bezier(.4, 0, .2, 1)`, anchor links `200ms linear`, `.zoom-img` `500ms ease-in-out scale(1.05)`, play-button pulse rings (`1.4x` mobile / `1.6x` desktop, `2s ease-out infinite`).
- **Accessibility Safeguards Over HR2B:** Added full `@media (prefers-reduced-motion: reduce)` zero-displacement/instant-value rules, touch-visible Solution card CTAs, and `>= 44px` carousel Play/Pause controls.

---

## 2. Stage F Motion Bug Fixes & Specificity Reconciliation

Independent Motion QA (`AG-Q02`) uncovered five runtime CSS/DOM defects that masked HR2B behavior in early V6 integration — all fixed and verified live in Stage F:

| Component / File | Stage E Root Cause | Stage F Fix Applied |
|---|---|---|
| `src/home-about.css` | Base rule `.pub-about .home-figures.pub-stats > .home-figure + .home-figure.pub-stat` carried `(0,7,0)` specificity, overriding `--motion-t3` / `--stat-delay` (`300/500/700/900ms`) | Wrapped base sibling rule in `:where(...)` so `(0,5,0)` `.motion-pending` / `.motion-visible` rules control all 4 stat cards uniformly (`0.3s`, `0.5s`, `0.7s`, `0.9s` delays, `1s ease`, `.motion-released` clean after settle) |
| `src/motion.css` | `[data-reveal-frame] { overflow: clip; }` vertically clipped bottom padding of frosted Value orbs, Leadership cards, Vision/Mission panel, and Contact copy during/near reveal transition | Changed pending frames to `overflow-x: clip; overflow-y: visible;` and `.motion-visible` to `overflow: visible;`, restricting full clip strictly to `[data-reveal="media"]` |
| `src/contact-home.css`, `src/home-partners.css`, `src/service-showcase.css` | Overrides dropped `1000ms ease`, `delayMs`, `.motion-released`, `:focus-within`, or used `scale(.92)` instead of `scale(.6)` on Home Solutions | Restored longhand `opacity 1s ease`, `transform 1s ease`, `delayMs`, `.motion-released`, `:focus-within` lock, and exact `scale(.6)` pending zoom |
| `src/pages/info/AboutPage.tsx`, `ServicesPages.tsx`, `CareersSections.tsx`, `JobsPages.tsx` | Inner `<RevealFrame>` wrappers left empty `#EAF4FE` outer card shells pending; Services grid cards staggered `0/150/300ms` instead of HR2B cadence | Moved `<RevealFrame>` outside panel/card wrappers (`VisionMission`, `CoreValues`, `Leadership`, `career-process-grid`, `job-description-block`), removed per-benefit delays, and normalized Services cards to `300 + (i % 3) * 100` (`300/400/500ms`) |
| `scratch/capture_unified_gallery.mjs` + `build_review_galleries.py` | Full-page Playwright screenshots at `y = 0` triggered bidirectional `exit` reset (`opacity: 0`) on below-fold sections | Implemented progressive viewport-slice capture (`_slices/`, hiding fixed header/FAB on slices `> 0`) stitched into true settled full-page renders via `stitchManifest` (`30` canvases) |

---

## 3. Verified Live Stage F Telemetry (`motion_metrics.json`)

Measured against compiled production bundle (`dist/`) in headless Chromium (`1440×900` & `390×844` + `reducedMotion: 'reduce'`):

| Motion Surface | Measured Result in `motion_metrics.json` | Status |
|---|---|---|
| **Home Stat Cards Stagger** | Cards `1..4` computed `transitionDuration: "1s, 1s, 0.3s, 0.3s"`, `transitionTimingFunction: "ease, ease, ease, ease"`, **`transitionDelay: "0.3s"`, `"0.5s"`, `"0.7s"`, `"0.9s"`** (`framePending: false` once entered) | **VERIFIED** |
| **KPI `expo-out` CountUp** | `200ms`: `["10+2+", "500+0+", "0300", "10.000+0+"]` (raw sr+visual DOM span concat) -> `700ms`: `["10+7+", "500+333+", "0301", "10.000+3.324+"]` -> `1400ms`: `["10+9+", "500+486+", "0302", "10.000+9.443+"]` -> `2200ms`: `["10+10+", "500+500+", "0303", "10.000+9.988+"]` -> settled `10+ / 500+ / 03 / 10.000+` | **VERIFIED** |
| **Solutions Carousel** | `scrollBefore: 12` -> `3300ms` auto-advance -> **`scrollAfterAuto: 408` (`advanced: true`)**; `.pub-solution-card` hover -> **`transitionDuration: "0.5s"`**, **`transform: "matrix(1.05, 0, 0, 1.05, 0, 0)"`**, `solutionCtaBottomGap: 16px` | **VERIFIED** |
| **Services 2-Column FAQ Independence** | Toggling Left Col #1 item left Right Col Y-coordinates identically unchanged: `beforeRightY: [365, 366, 445, 446, 545, 546]` === `afterRightY: [365, 366, 445, 446, 545, 546]` (**`unchanged: true`**) | **VERIFIED** |
| **`prefers-reduced-motion: reduce`** | Computed `revealTransitionDuration: "0s"`, stats rendered immediately (`"10+10+"`, `"500+500+"`, `"0303"`, `"10.000+10.000+"`), scroll-driven recordings confirm zero bounce/displacement | **VERIFIED** |
| **Recorded `.webm` Evidence** | `motion/01_home_motion.webm`, `02_about_motion.webm`, `03_services_motion.webm`, `04_home_reduced_motion.webm` generated cleanly in external review gallery | **VERIFIED** |
