# Public Website Flagship — Performance & Mobile LCP Report (`PUB-FINAL`)

- **Build command (`Node v24.22.3`):** `npm.cmd run build` (`tsc -b && vite build && vite build --ssr src/entry-server.tsx --outDir .ssr && node scripts/prerender.mjs`)
- **Environment note:** Local benchmarks below were measured on `http://127.0.0.1:4173/WebMinhDuc/` using Node HTTP/1.1 + gzip compression against the fresh `dist/` build. Hosted Cloudflare Workers Preview runs (HTTP/2 + Brotli on root `/`) are recorded on Issue `#62` and Draft PR `#71` after push.

---

## 1. Optimization Delta Implemented (`feat/pub-ref-exec-01` vs. Stage-Start `92d2468`)

1. **Responsive image rungs (`EXIF = 0`):**
   - Added `public/assets/minhduc-pub/hero-poster-768.avif` (`17,264 B`) and `hero-poster-768.webp` (`20,016 B`); wired `posterSrcSet` cleanly in `src/hero-assets.json` + `src/HomeHero.tsx` (`decoding="sync"`).
   - Added `public/assets/minhduc-pub/about-team-720.avif` (`29,632 B`) and `about-team-720.webp` (`47,456 B`) for mobile/tablet panorama sizing in `src/HomeAbout.tsx`.
   - Added `fetchPriority="low"` and `decoding="async"` on below-the-fold Partner (`PartnerLogo.tsx`), News (`EditorialCard.tsx`), Stat hover (`HomeAbout.tsx`), and Footer (`Footer.tsx`) images.
2. **Critical Rendering Path (`scripts/prerender.mjs`):**
   - Placed `homePosterPreload` (`imagesrcset` AVIF) + `interFontPreload` (+ `interViFontPreload` on `'vi'` `/`) immediately after `<meta name="viewport">`.
   - Inlined `<style id="pub-critical-css">` covering core Header, Hero, `.video-control.is-idle`, `Inter` + `Roboto` `@font-face` (`swap`), and `1024px–1279px` header sticky alignment; converted entry `<link rel="stylesheet">` on `/` routes to non-blocking `media="print" onload="this.media='all'"` with `<noscript>` fallback.
   - Relocated entry `<script type="module">` on `/` routes to before `</body>` with `fetchpriority="low"`.
   - Added `/contact` -> `src/Contact.tsx` to `styledRoutes` and extracted `src/ContactForm.tsx` (`Contact-p4bjqqsV.css`, `9.65 kB` / `2.34 kB` gzip split off entry CSS).
3. **Hydration & Below-the-Fold Paint (`src/main.tsx`, `src/home-reference.css`):**
   - Deferred `React.startTransition(() => hydrateRoot(root, app))` via `requestAnimationFrame` -> `setTimeout(0)` so first Hero paint is never blocked by full-tree hydration.
   - Scoped `.home-hero ~ section { content-visibility: auto; contain-intrinsic-size: auto 720px; }` (explicitly excluding `footer.site-footer` so mobile footer always paints completely on scroll).

---

## 2. Fresh Production Bundle Footprint (`dist/`)

| Asset | Raw Size | Gzip Size | Notes |
| :--- | ---: | ---: | :--- |
| `dist/assets/index-CjzfrILK.css` | `147.66 kB` | `26.48 kB` | Shared entry CSS (loaded async `media="print"` on `/`; Contact CSS lazy-split) |
| `dist/assets/index-BCwjhmFq.js` | `472.82 kB` | `149.86 kB` | Client entry bundle (`fetchpriority="low"`, deferred to `</body>` on `/`) |
| `dist/assets/Contact-p4bjqqsV.css` | `9.65 kB` | `2.34 kB` | Lazy route CSS for `/contact` (`styledRoutes`) |
| `dist/assets/Contact-CNOKVq6j.js` | `4.89 kB` | `2.10 kB` | Lazy route JS for `/contact` |
| `dist/assets/AdminDemo-BtHVSnuP.css` | `29.65 kB` | `5.81 kB` | Isolated `/admin-demo` stylesheet |
| `dist/assets/AdminDemo-DeJub09k.js` | `106.46 kB` | `30.36 kB` | Isolated `/admin-demo` bundle |

---

## 3. Local Gzip Lighthouse Results (5 Mobile + 5 Desktop, Latest Build)

Measured against `http://127.0.0.1:4173/WebMinhDuc/` via `lighthouse` (5 runs per form factor, median reported):

| Form Factor | Median Perf | Run Scores | A11y | FCP | LCP | TBT | CLS | Speed Index |
| :--- | ---: | :--- | ---: | ---: | ---: | ---: | ---: | ---: |
| **Desktop** (5 runs) | **99** | `[99, 97, 98, 99, 99]` | **100** | `287 ms` | `755 ms` | `28 ms` | `0.0008` | `871 ms` |
| **Mobile** (5 runs) | **86** | `[88, 83, 83, 91, 86]` | **100** | `1207 ms` | `3575 ms` | `224 ms` | `0.0044` | `2290 ms` |

### Observations & Lab-vs-Field Caveat

- **Desktop stability:** Performance holds at **99** median (`LCP 755 ms`, `CLS 0.0008`, `A11y 100`).
- **Mobile FCP vs. TBT behavior:** Adding `Roboto` `@font-face` into inline `#pub-critical-css` improved median Mobile FCP (`1360 ms -> 1207 ms`) and LCP (`3626 ms -> 3575 ms`). On local single-origin HTTP/1.1, pulling FCP earlier shifts the full async `147.66 kB` stylesheet activation/recalc window (`t ~ 1210 ms`, right at FCP) inside Lighthouse's TBT measurement window, creating simulated-CPU variance (`TBT` ranged `32 ms` / Perf `91` on Run 4 up to `333 ms` / Perf `83` on Run 2; median `224 ms` / Perf `86`).
- **Lab vs. Field Disclosure:** All Lighthouse scores above are **synthetic lab simulations** (throttled Moto G Power / simulated 4G under local HTTP/1.1 gzip) and **do not measure real-user Chrome UX Report (CrUX) field Core Web Vitals** across live mobile devices. Hosted Cloudflare Workers Preview (HTTP/2 + Brotli at `/`) 5+5 Lighthouse runs are recorded after push in Draft PR `#71` and Issue `#62`.
