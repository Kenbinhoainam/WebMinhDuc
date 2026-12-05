# Quality Assurance, Accessibility & Independent Review Report (`PUB-FINAL`)

- **Branch / Stage:** `feat/pub-ref-exec-01` -> Draft PR `#71` (`release/cms-only-live-20261202`), incrementally completing `PUB-FINAL-01..10` and `DEC-06..DEC-10`.
- **Policy:** `ZERO CLAUDE USAGE`. Independent QA conducted via Gemini subagent (`research`), automated Node/DOM suites, Python governance/EXIF checks, Playwright Chromium functional checks, and `axe-core` WCAG 2.1 A/AA audits.

---

## 1. Automated Unit, Catalog, SEO, Hydration & CMS Regression Suites

All active `npm run` scripts and domain `.mjs` suites executed cleanly (`exit 0`) against the latest source state with `Node v24.22.3`:

- **Production build & localization:** `npm.cmd run build` (`prebuild` catalog check, `tsc -b`, `vite build`, `vite build --ssr`, `node scripts/prerender.mjs`) — **PASS**.
- **`npm run test`** (`tests/jobs-logic.mjs`, 22 checks) — **PASS**.
- **`npm run test:catalog`** (`tests/catalog-parity.mjs`: 5-locale parity & freshness) — **PASS**.
- **`npm run test:seo`** (`tests/route-data.mjs`, `tests/seo-output.mjs` [245 pages], `tests/preload-output.mjs`) — **PASS**.
- **`npm run test:hydration`** (`tests/hydration.mjs` across 26 localized & parameterized routes) — **PASS**.
- **`npm run test:review`** (`tests/reviewer-flows.mjs`, `tests/reviewer-locales.mjs`, `tests/jobs-headline-locales.mjs`) — **PASS**.
- **`npm run test:flagship`** (`navigation.mjs`, `locale-selector.mjs`, `partners.mjs`, `test:carousel`, `test:motion`, `media.mjs`, `image-fallback.mjs`, `test:hero`, `flagship-review.mjs`) — **PASS**.
- **`npm run test:sitemap`** (`tests/sitemap-destinations.mjs`, `tests/sitemap-review.mjs`) — **PASS**.
- **`npm run test:header`** (`tests/header-reference.mjs`, `tests/header-hover-review.mjs`) — **PASS**.
- **`npm run test:reference`** (`reference-structure.mjs`, `home-reference-motion.mjs`, `info-v13.mjs`, `editorial-content.mjs`, `editorial-reference.mjs`, `home-video-gallery.mjs`) — **PASS**.
- **Public refinement & CMS suites:** `admin-demo.mjs`, `admin-interaction.mjs`, `education-validation.mjs`, `consultation.mjs`, `pub-typography.mjs`, `pub-header-parity.mjs`, `v14-forms-demo.mjs`, `business-info.mjs`, `about-anchors.mjs`, `home-b2b.mjs`, `support-tools.mjs`, `cms-ai.mjs`, `cms-editorial.mjs`, `cms-jobs-leads.mjs`, `cms-w1-store.mjs` — **all PASS**.
- **Governance doc linter:** `python scripts/governance/check-docs.py` (`86` managed files, `8` issue forms, `0` errors) — **PASS**.

### Excluded / Historical Test Scripts (Reported Explicitly)

- **`tests/jobs-sprint1.mjs` (Windows environment skip):** Uses POSIX `/tmp/minhduc-jobs-sprint1-test.mjs` import path on Windows host; executed cleanly under Linux CI (`ubuntu-latest`) in `Governance CI`.
- **Legacy `s2-*` harness scripts (7 historical scripts not part of `npm run` scripts):** `s2-common-audit.mjs`, `s2-qa.mjs`, `s2-trace-content.mjs` (require archived `docs/sdd/SEL-2026.11.27-v1.0.0/` fixtures), `s2-common-audit-ui.mjs` & `s2-other-pages.mjs` (assert pre-CMS-V5 `.admin-cms` / `?type=F02` behavior superseded on base branch `release/cms-only-live-20261202`), `s2-residual.mjs` (asserts clean `git diff --quiet HEAD -- src` before commit), and `s2-trace-reviewer.mjs` (requires CI env commit SHA variable).

---

## 2. Browser Chromium QA & Accessibility (`axe-core` WCAG 2.1 AA)

Executed in headless Chromium (`playwright-core`) against built output mounted at `http://127.0.0.1:4173/WebMinhDuc/`:

- **Accessibility (`axe-core`, tags `wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa`):** **`0` critical or serious violations** across `/`, `/about-us`, `/partners`, `/contact`, and `/en` (`0` total violations on all 5 routes).
- **Viewports & locales overflow/image check:** `0` horizontal overflows (`scrollWidth === clientWidth`) and `0` broken images across `1920×1080`, `1440×900`, `1024×768`, `768×1024`, `390×844`, and `375×812` across `/`, `/en`, `/zh`, `/ko`, `/ja`, `/about-us#profile`, `/partners`, `/services`, `/contact`, `/jobs`, `/news`, and `/news/chon-cong-viec-phu-hop`. (Headless Chromium logged a routine root `/favicon.ico` 404 when visiting `/e-brochure` meta-refresh stub under subdirectory local static server; `0` application asset or route 404s occurred.)
- **Partner Logo Wall:** `12` rendered tiles, `12` verified `<img>` elements (`merry.svg`, `luxshare.svg`, `goertek.webp`, `foxconn-official.svg`, `jinko-solar.webp`, `tcl.svg`, `tonly.webp`, `pegatron.svg`, `bumjin.webp`, `gelex.webp`, `frasers-property.svg`, `ducar.webp`) with `broken: []`, uniform `104px` tile height on desktop, and honest safe text fallback on `CTTV` and `Jeil-Tech Vina`.
- **Forms & Canonical Contact:** `#business-contact` links verify `tel:+84364562868` and `mailto:vieclamminhduc2.vpv@gmail.com`; live F02 submission creates session-only receipt `DEMO-0001`.
- **Redirect & CMS Isolation:** `/e-brochure` redirects to `/about-us#profile`; `/admin-demo` renders without `.site-header` (`hasHeader: false`) and retains `Roboto, system-ui, -apple-system, sans-serif`.
- **Reduced Motion:** Under `prefers-reduced-motion: reduce`, `#about .pub-stat` counters settle immediately at `10+`, `500+`, `03`, `10.000+` with `opacity: 1`.

---

## 3. Independent QA Reviewer Findings & Fixes Verified

1. **Medium (`1024px–1279px` inline critical CSS header jump):** `scripts/prerender.mjs` `#pub-critical-css` lacked `@media(max-width:1279px)` sticky override matching `sprint-navigation.css`. **Fixed** in `scripts/prerender.mjs` and verified in [pub-1024-hero.webp](evidence/pub-1024-hero.webp).
2. **Visual bug (`footer-390` blank box under `content-visibility: auto`):** Initial mobile footer element capture painted solid navy without child text when `footer.site-footer` was inside `.home-hero ~ section` `content-visibility: auto` scope. **Fixed** by scoping `content-visibility: auto` strictly to `.home-hero ~ section` in `src/home-reference.css` and `scripts/prerender.mjs`; verified complete mobile footer in [pub-390-footer.webp](evidence/pub-390-footer.webp).
3. **Low (`#pub-critical-css` Roboto `@font-face` & `.video-control.is-idle` parity):** Added `Roboto` `@font-face`, `.video-control.is-idle`, and `.motion-sr-only` rules to `#pub-critical-css` in `scripts/prerender.mjs`.
4. **Low (`ServicesPages.tsx` claim provenance alignment):** Added `data-claim="po_confirmed"` to `.md-ref-service-metrics` `<article>` cards in `src/pages/info/ServicesPages.tsx` matching `src/HomeAbout.tsx`.
5. **Privacy & Metadata Firewall (`0` leaks):**
   - `97/97` audited raster assets across `public/partners/`, `public/assets/minhduc-pub/`, and `docs/public-refinement/pub-ref-exec-01/evidence/` have **`EXIF = 0`**.
   - `8/8` SVGs in `public/partners/` parse as valid XML with `0` `<script>` tags and `0` external URLs.
   - `0` obsolete phone numbers (`0818919666`, `081 8919666`) or legacy domain strings (`md668vina`) in `src/` or `dist/`.
   - `0` raw Google Drive folder URLs, file IDs, private camera filenames, or unapproved photos inside Git files.
