# Public Flagship Freeze & CMS V5.1 Integration Handoff (`DEC-09`)

- **From:** Public Website Flagship Agent (`feat/pub-ref-exec-01` -> Draft PR `#71`)
- **To:** Dedicated CMS Integration Agent (`CMS-SYNC-01`)
- **Baseline:** Draft PR `#71` targeting `release/cms-only-live-20261202` (`5588a517436677817fd0531de5a19ccfbdab070e`), continuing cleanly from stage-start SHA `92d2468abc382e0c2a12ba4cbe9e44554bc56257`.
- **Policy:** `DEC-09` (Unified Preview-First Prototype: Public Flagship + CMS V5.1 at `/admin-demo`; **NO Live deployment**; **do NOT modify locked Header/Hero or redesign public pages during CMS sync**).

---

## 1. Changed-Path Inventory Since Stage-Start SHA (`92d2468`)

### A. Public Source & Styles (`src/`)

- `src/ContactForm.tsx` *(new split module from `Contact.tsx`)*
- `src/App.tsx`, `src/Consultation.tsx`, `src/Contact.tsx`, `src/pages/info/components.tsx` *(import `ContactForm` directly so full Contact CSS lazy-loads off homepage entry bundle)*
- `src/HomeAbout.tsx`, `src/home-about.css`, `src/pages/info/ServicesPages.tsx` *(`PO_CONFIRMED` metrics `10+`/`500+`/`03`/`10.000+` with `data-claim="po_confirmed"`, `720w` panorama rung, mobile `2×2` stats grid)*
- `src/partners.ts`, `src/PartnerLogo.tsx`, `src/PartnersGrid.tsx`, `src/HomePartners.tsx`, `src/home-partners.css`, `src/pages/info/AboutPage.tsx`, `src/pages/info/PartnersPage.tsx`, `src/pages/info/partners-reference.css`, `src/shared.tsx` *(12 PO-authorized entries, 10 official SVG/WebP marks + 2 safe typographic fallbacks `CTTV` & `Jeil-Tech Vina`, `6×2` static Showcase wall)*
- `src/company.ts` *(canonical hotline `0364 562 868`, `tel:+84364562868`, `email: vieclamminhduc2.vpv@gmail.com`)*
- `src/HomeContact.tsx`, `src/contact-home.css` *(refactored to 3 clean siblings; mobile `<= 1023px` form-first order + side-by-side `.form-mode`)*
- `src/HomeHero.tsx`, `src/hero-assets.json`, `src/pub-media-manifest.json` *(`768w` hero poster + `720w` about panorama AVIF/WebP registrations, `decoding="sync"` on hero poster)*
- `src/EditorialCard.tsx`, `src/editorial-data.ts`, `src/home-editorial.css` *(distinct local thumbnails for 7 homepage news cards, mobile horizontal compact enterprise rows, `fetchPriority="low"`)*
- `src/HomeVideoGallery.tsx`, `src/home-video-gallery.css` *(aligned 50/50 grid, tighter playlist spacing)*
- `src/Footer.tsx`, `src/footer-reference.css` *(`decoding="async" fetchPriority="low"` logo, weight `700`)*
- `src/ServiceShowcase.tsx`, `src/service-showcase.css` *(strengthened bottom card scrims)*
- `src/public-tokens.css` *(display heading weight refinements `800 -> 700`)*
- `src/home-reference.css` *(below-the-fold `.home-hero ~ section { content-visibility: auto; contain-intrinsic-size: auto 720px; }`, excluding `footer.site-footer`)*
- `src/main.tsx` *(deferred `React.startTransition(() => hydrateRoot(root, app))` after `requestAnimationFrame -> setTimeout(0)`)*
- `src/i18n-catalogs/home.json`, `src/i18n-catalogs/v18-news.json`, `src/i18n-generated/{en,ja,ko,zh}.json` *(regenerated via `npm run generate:locales`)*

### B. Build / Prerender (`scripts/`)

- `scripts/prerender.mjs` *(added `/contact` to `styledRoutes`; placed `homePosterPreload` + `interFontPreload` [+ `interViFontPreload` on `'vi'` `/`] immediately after viewport meta; added inline `<style id="pub-critical-css">` with Inter + Roboto `@font-face`, `1024px–1279px` sticky header match, `.video-control.is-idle`, `.motion-sr-only`, async stylesheet swap on `/`, and relocated entry `<script type="module">` to `</body>` with `fetchpriority="low"`)*

> **Intentionally untouched:** `vite.config.ts`, `src/AdminDemo.tsx`, `src/cms-demo-*.ts`, `src/cms-public.ts`, `src/demo-submissions.ts`, `src/Header.tsx`, `src/sprint-navigation.css`, `src/locale-selector.css`.

### C. Static Media Assets (`public/`)

- Added responsive images (`EXIF = 0`): `public/assets/minhduc-pub/{hero-poster-768,about-team-720}.{avif,webp}`.
- Added 11 official partner assets: `public/partners/{bumjin.webp,ducar.webp,foxconn-official.svg,frasers-property.svg,gelex.webp,goertek.webp,jinko-solar.webp,merry.svg,pegatron.svg,tcl.svg,tonly.webp}` (alongside `luxshare.svg`).
- Left 5 superseded files on disk unreferenced (`foxconn.svg`, `glovitech.webp`, `luxshare.webp`, `samsung.svg`, `tacu.webp`); safe for later repository hygiene cleanup.

### D. Tests & Documentation (`tests/`, `docs/public-refinement/pub-ref-exec-01/`)

- Updated tests: `about-anchors.mjs`, `business-info.mjs`, `home-b2b.mjs`, `home-business-intro.mjs`, `home-reference-motion.mjs`, `info-v13.mjs`, `partners.mjs`, `preload-output.mjs`, `reference-structure.mjs`, `s2-event-cta.py`.
- Updated/added sanitized docs & EXIF-free evidence (`28` `evidence/pub-*.webp` files): `asset-clearance-summary.md`, `cms-integration-freeze-handoff.md`, `contact-and-asset-audit.md`, `ebrochure-and-profile-audit.md`, `handoff-summary.md`, `performance-report.md`, `privacy-audit-issue-63.md`, `public-typography-audit.md`, `qa-report.md`, `visual-evidence-report.md`.

---

## 2. Build, Prerender, Routing & Deployment Contract

1. **Build pipeline (`package.json`):**
   - `prebuild`: `node scripts/generate-locales.mjs --check` (always re-run `npm run generate:locales` after any `src/i18n-catalogs/*.json` change!).
   - `build`: `tsc -b && vite build && vite build --ssr src/entry-server.tsx --outDir .ssr && node scripts/prerender.mjs` (requires Node >= 20/24; locally verified on `Node v24.22.3`).
2. **Base path & Cloudflare Workers CI (`scripts/hosting-profile.mjs`, `vite.config.ts`):**
   - Default base path is `/WebMinhDuc/`. When building for Cloudflare Workers Preview (`WORKERS_CI=1`), `hosting-profile.mjs` adapts paths cleanly to `/` root mounting.
   - **Windows build caveat:** `vite.config.ts:15` compares path segments using `process.cwd() + '/src/'`, which produces mixed path separators on Windows unless normalizing or building on POSIX Linux (`ubuntu-latest` / Cloudflare Workers CI). Do **not** assume Windows Vite `ssr` / `bundle` chunk keys match Linux unless verified cleanly on Linux CI (`Governance CI` and `CI Preview Gate` run on `ubuntu-latest`).
3. **Prerender `styledRoutes` (`scripts/prerender.mjs:8-18`):**
   - `/admin-demo` is explicitly listed in `styledRoutes` (`[/^\/admin-demo$/, 'src/AdminDemo.tsx']`) so lazy route CSS (`AdminDemo-*.css`) is injected into prerendered HTML `<head>` for all five localized paths (`/admin-demo`, `/en/admin-demo`, `/zh/admin-demo`, `/ko/admin-demo`, `/ja/admin-demo`). If CMS V5.1 splits additional sub-chunks or dynamic imports inside `/admin-demo`, `visit(entry)` in `routeStyles()` walks `chunk.imports` automatically—verify `manifest['src/AdminDemo.tsx']` remains the client entry key or update `styledRoutes`.
4. **Homepage `/` vs. Inner Routes HTML Structure (`scripts/prerender.mjs:88-98`):**
   - `/` (per locale: `/`, `/en/`, `/zh/`, `/ko/`, `/ja/`) swaps the main stylesheet to async `media="print" onload="this.media='all'"`, injects `#pub-critical-css`, and moves the entry `<script type="module">` to `</body>`.
   - `/admin-demo` uses the standard blocking `<link rel="stylesheet">` path + `routeStyles('/admin-demo')` + `interFontPreload`—preserving deterministic first paint without homepage critical-CSS coupling.
5. **Routing & Redirects:**
   - Public routes across 5 locales: `/`, `/about-us` (`#profile`, `#history`, `#partners`, `#activities`, `#achievements`), `/services`, `/services/:slug`, `/partners`, `/jobs`, `/jobs/:slug`, `/saved-jobs`, `/careers`, `/education`, `/education/:slug`, `/news`, `/news/:slug`, `/events`, `/events/:slug`, `/consultation`, `/contact`, `/privacy-policy`, `/terms-of-use`, `/admin-demo`.
   - `/e-brochure` (and localized variants) emits static `<meta http-equiv="refresh">` + client router redirect to `/about-us#profile`. Preserve this redirect during CMS integration (`DEC-07`).

---

## 3. Shared Files & Boundaries Relevant to CMS V5.1 Integration

| Shared Module | Public Usage | CMS V5 / Admin Demo Interaction & Boundary |
| :--- | :--- | :--- |
| `src/App.tsx` | Lazily loads `AdminDemo`, mounts `/admin-demo` route without `Header`/`Footer`/`SupportTools` | Keep `AdminDemo` outside public layout shell and keep `.pub-type` off `/admin-demo` |
| `src/cms-demo-store.ts` & `src/cms-demo-types.ts` | Read in-memory snapshot via `useSyncExternalStore(subscribeCms, getCmsSnapshot, getCmsServerSnapshot)` in `HomeAbout.tsx`, `HomeEditorial.tsx`, `EditorialPages.tsx`, `JobsPages.tsx`, `Education.tsx` | Any CMS V5.1 state extensions must keep deterministic SSR snapshot parity (`getCmsServerSnapshot`) across all 245 prerendered pages (`tests/hydration.mjs`, `tests/seo-output.mjs`) |
| `src/cms-public.ts` | Tracks live in-session publications (`recordPublication`, `clearPublications`) for public pages | Preserve existing `PO_CONFIRMED` metrics/partners/contact defaults when `publishedSeq === 0` (`HomeAbout.tsx:110`!) |
| `src/demo-submissions.ts` | In-memory F01–F06 submission ledger backing `/admin-demo` Leads queue & public form receipts | Zero network submission, zero unconsented PII persistence; maintain `createDemoSubmission` / `resetDemoSubmissions` contract |
| `src/ContactForm.tsx` & `src/contact-home.css` | Shared F01/F02 business logic rendered cleanly at `#business-contact` and `/contact` | Keep F01–F06 field schemas, attachment limits (`.pdf`/`.doc`/`.docx`, `5 MB` max / `15 MB` total), and `.form-mode` semantics intact |
| `src/company.ts` & `src/partners.ts` | Single canonical source for `0364 562 868`, `vieclamminhduc2.vpv@gmail.com`, and 12 PO-authorized partner records | Do **not** re-introduce obsolete phone numbers or unapproved partner entities (`SAMSUNG`, `TACU`, `Glovitech`, etc.) via CMS seeds |
| `src/styles.css` & `src/public-tokens.css` | Base token/layout sheet imported before public `.pub-type` refinements | CMS styles must stay scoped to `.admin-page` / `AdminDemo.css`; body/admin UI stays strictly **`Roboto`** (no `.pub-type` `Inter` bleed into `/admin-demo`) |

### CMS V5.1 Privacy Preflight Requirements (`DEC-08` / Issue `#63`)

Before integrating or exposing new media upload/AI preview capabilities in CMS V5.1:
1. Enforce strict **in-memory-only / session-only** handling for demo uploads (`src/cms-demo-store.ts`), never uploading user files or PII to external endpoints.
2. Any default media library items in `src/cms-demo-seeds.ts` must reference only PO-cleared public paths with `EXIF = 0`—**never** import unapproved private folder filenames or `MDV-PH-05`/`06` until `BLK-CONSENT-01` is cleared.
3. Preserve AI panel SSR/network-free mock guarantees (`tests/cms-ai.mjs`) and `noindex` Preview-First safeguards (`tests/seo-output.mjs`).

---

## 4. Remaining Blockers & Explicit Writer Ownership Release

- **Remaining blockers at freeze:** `BLK-CONSENT-01` (private team photography publication consent pending), `BLK-PARTNER-ASSETS` (official standalone logo files for `CTTV` and `Jeil-Tech Vina`), and Issue `#63` (open legacy hygiene tracker).
- **Writer Ownership Release:** Upon pushing the freeze commit on `feat/pub-ref-exec-01` and publishing the freeze checkpoint in Issue `#62` and Draft PR `#71`, the Public Website Flagship implementation agent releases active writer ownership of the scoped Public paths above so `CMS-SYNC-01` can integrate CMS V5.1 cleanly without write contention.
