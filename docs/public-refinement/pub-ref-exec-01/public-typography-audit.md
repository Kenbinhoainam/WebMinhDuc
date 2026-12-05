# Public Website Flagship — Typography & Font Delivery Audit (`PUB-FINAL`)

- **Target:** `feat/pub-ref-exec-01` -> Draft PR `#71` (`release/cms-only-live-20261202`), verified after latest build and Playwright Chromium / `axe-core` audit.
- **Scope:** Public website (`/` and all localized public routes across `vi`, `en`, `zh`, `ko`, `ja`), while preserving `/admin-demo` (`Roboto` SaaS aesthetic) and locked Header/Hero styling.

---

## 1. Typography System & Scoped Rules

| Layer | Font Family | Weights / Line-height / Tracking | Isolation Guard |
| :--- | :--- | :--- | :--- |
| Public Display Headings (`h1`–`h3` in `.pub-type`) | `'Inter', 'Roboto', system-ui, sans-serif` (`--pub-font-display`) | Refined heading weight `700` on section titles/metrics (reduced from `800`), `line-height: 1.15–1.25` with inner-page Vietnamese diacritic clearance (`>= 1.22`), tight negative tracking `-0.02em` | Scoped under `.pub-type` (`src/public-tokens.css`), preventing leakage into `.site-header` (`Roboto`) or `.admin-page` (`/admin-demo`) |
| Header Navigation (Locked) | `'Roboto', system-ui, -apple-system, sans-serif` | Locked `src/Header.tsx` + `src/sprint-navigation.css` geometry (`80px` desktop bar, `72px` compact bar) | Preserved untouched (`tests/pub-header-parity.mjs` + `tests/header-reference.mjs` PASS) |
| Partner Typographic Fallbacks (`CTTV`, `Jeil-Tech Vina`) | `var(--pub-font-display)` (`Inter`) | Bold crisp centered wordmark inside fixed `104px` tile geometry (`src/home-partners.css`) | Preserved until PO supplies verified official graphic marks (`BLK-PARTNER-ASSETS`) |
| Admin Demo (`/admin-demo`) | `Roboto, system-ui, -apple-system, sans-serif` | Preserved independent SaaS typography & palette | Verified in Playwright: `hasHeader: false`, `bodyFont: "Roboto, system-ui, -apple-system, sans-serif"` |
| Localized Fallbacks (`zh`, `ko`, `ja`) | `'Inter'` + `Noto Sans SC` / `Noto Sans KR` / `Noto Sans JP` | Verified computed `h1Font` and `bodyFont` across `/zh`, `/ko`, `/ja` at `1440px` and `390px` | Tested in Chromium QA (`qa-report.json`) |

---

## 2. Font Preload & Critical CSS Optimization (`scripts/prerender.mjs`)

1. **Homepage (`/` across all 5 locales):**
   - `interFontPreload` (`inter-latin-wght-normal.woff2`) placed immediately after `<meta name="viewport">` alongside `homePosterPreload`.
   - On `'vi'` `/`, `interViFontPreload` (`inter-vietnamese-wght-normal.woff2`) is also preloaded right after `inter-latin-wght-normal.woff2` so Vietnamese stacked diacritics render cleanly without late swap.
   - Inline `<style id="pub-critical-css">` embeds `@font-face` declarations (`unicode-range` split) for both **`Inter`** and **`Roboto`** (`font-display: swap`), plus above-the-fold Header & Hero layout rules so FCP paints immediately with zero flash of unstyled layout even while the entry CSS loads asynchronously (`media="print" onload="this.media='all'"`).
   - Added `@media(max-width:1279px)` sticky header override inside `#pub-critical-css` to match `sprint-navigation.css` and prevent any `1024px–1279px` tablet header jump during first paint.
2. **Route CSS Splitting:**
   - Added `/contact` -> `src/Contact.tsx` (`dist/assets/Contact-p4bjqqsV.css`, `9.65 kB` / `2.34 kB` gzip) to `styledRoutes` in `scripts/prerender.mjs` and split `src/ContactForm.tsx` cleanly from `src/Contact.tsx` so full Contact page CSS stays lazy-loaded off the homepage entry stylesheet.

---

## 3. Verified Visual Captures (`EXIF = 0`)

- Desktop inner About profile typography: [pub-1440-inner-about.webp](evidence/pub-1440-inner-about.webp) (`/about-us#profile`)
- Desktop inner Article typography & Vietnamese diacritics: [pub-1440-inner-article.webp](evidence/pub-1440-inner-article.webp) (`/news/chon-cong-viec-phu-hop`)
- Desktop CMS isolation check: [pub-1440-admin-demo.webp](evidence/pub-1440-admin-demo.webp) (`/admin-demo`)
- Automated typography gates: `node tests/pub-typography.mjs` and `node tests/pub-header-parity.mjs` **PASS**.
