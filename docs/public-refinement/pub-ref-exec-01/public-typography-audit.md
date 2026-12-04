# Public Website Typography Audit & Adoption Mapping (`PUB-REF-EXEC-01`)

**Scope Reference:** Master Review §05.A — Public Website Typography (`Inter` body/display system)  
**Target Branch:** `feat/pub-ref-exec-01` (base `release/cms-only-live-20261202` @ `5588a517436677817fd0531de5a19ccfbdab070e`)  
**Audited Builds:** `304d0231ccfec8679b00426823de2cc701bf17e2` (full Chrome CDP text-node & inner-page audit) and `d698869f6bc3792931c91be1e3b1b7228e1301b5` (WCAG 2.5.3 ARIA remediation + repo gate `tests/pub-typography.mjs`).

---

## 1. Implementation Mechanism (`src/public-tokens.css`)

Public typography is scoped in [`src/public-tokens.css`](../../../src/public-tokens.css) using two non-invasive selectors that isolate the Header, Hero, and CMS Admin Demo:

```css
.pub-type,
.site-header ~ main#main > :not(.home-hero) {
  --font-body: var(--pub-font-text);
  font-family: var(--pub-font-text);
}
```

- **Font stack (`--pub-font-text`):** `'Inter', 'Roboto', system-ui, -apple-system, 'Segoe UI', sans-serif` (using existing locally hosted `Inter` variable `.woff2` subsets for Vietnamese and Latin in [`src/brand-type.css`](../../../src/brand-type.css); zero third-party CDN font requests).
- **CJK / Korean locales:** `html[lang="zh-Hans"]`, `html[lang="ko"]`, and `html[lang="ja"]` place `'Inter'` first for Latin glyphs and tabular numbers while falling back cleanly to `'Noto Sans SC'/'PingFang SC'/'Microsoft YaHei'`, `'Noto Sans KR'/'Apple SD Gothic Neo'/'Malgun Gothic'`, and `'Noto Sans JP'/'Hiragino Kaku Gothic ProN'/'Yu Gothic'` respectively, with `line-height: 1.75` and `letter-spacing: 0` on headings (plus `word-break: keep-all` for `ko`).
- **Preload hints:** [`scripts/prerender.mjs`](../../../scripts/prerender.mjs) emits early `<link rel="preload" as="font">` hints for both `inter-vietnamese-wght-normal.woff2` and `inter-latin-wght-normal.woff2` along with `hero-poster` AVIF/WebP responsive `imagesrcset`.
- **Isolation guarantees:**
  1. `.site-header` is never wrapped in `.pub-type` and is not a descendant of `main#main`. Header nav items retain `--font-display` (`Inter` `15.12px / 650`), while search/saved/locale controls retain `--font-body` (`Roboto` `12px`/`16px`).
  2. `.home-hero` is explicitly excluded via `:not(.home-hero)` to preserve byte-level poster/endcard parity with the Live Hero.
  3. `/admin-demo` renders without `.site-header` and without `.pub-type`, keeping its `Roboto` `--font-body` isolation.

---

## 2. CDP Rendered Platform Font Verification (`CSS.getPlatformFontsForNode`)

Verified in real headless Chrome (Playwright + Chrome DevTools Protocol `CSS.getPlatformFontsForNode`) against the built `dist/` bundle (`typography-audit.json` and `qa-followup.json`):

| Route / Surface | Element(s) Audited | Computed `font-family` | Actual Rendered Platform Font (CDP) | Result |
| --- | --- | --- | --- | --- |
| `/` (`vi`, `en`) Header | `.site-header .desktop-nav a` | `Inter, Roboto, ...` (`15.12px`, `650`) | `Inter` (custom `.woff2`, e.g. `Inter-Bold`) | PASS (Parity preserved) |
| `/` (`vi`) Header Utility | `.site-header .language-trigger` | `Roboto, system-ui, ...` (`12px`, `700`) | `Roboto` (custom `.woff2`, `2` glyphs) | PASS (Parity preserved) |
| `/` (`vi`, `en`) Hero | `.home-hero h1`, `.hero-finish-slogan` | `Inter, Roboto, ...` | `Inter` (custom `.woff2`) | PASS |
| `/` (`vi`, `en`) Refined Sections | `#about` (`h2`, `p`, `.pub-stat-num span`, `.pub-stat-label`, `.pub-stats-note`), `.pub-solutions` (`h2`, `h3`), `.pub-partners` (`h2`, `.pub-partner-mark`, `.pub-partner-sub`), `#business-contact` (`h2`, `input`, `label`), `.pub-news` (`h2`, `h4`), `.pub-video` (`h2`, `h3`), `footer` (`h2`, `h3`, `a`, `.footer-subscribe`) | `Inter, Roboto, ...` | **100% custom `Inter` glyphs** | PASS |
| `/` (`zh`, `lang="zh-Hans"`) | `#about h2`, `#about p`, `.pub-partner-mark` | `Inter, Roboto, Noto Sans SC, PingFang SC, Microsoft YaHei, ...` | `#about h2`: `Microsoft YaHei (24, sys)`; `#about p`: `Inter (14, custom)` + `Microsoft YaHei (2, sys)`; `.pub-partner-mark`: `Inter (20, custom)` | PASS (Expected Windows system CJK fallback + custom `Inter` Latin/numerals) |
| `/about-us` (`vi`, `en`) | `main h1`, `h2`, `h3`, `p`, `li`, `button`, `input`, `footer a` | `Inter, Roboto, ...` | Custom `Inter` (`0` inner CSS `--font-body` overrides) | PASS |
| `/services` (`vi`, `en`) | `main h1`, `h2`, `p`, `.service-card-title`, `footer a` | `Inter, Roboto, ...` | Custom `Inter` (`0` inner CSS overrides) | PASS |
| `/services/labor-supply` (`vi`, `en`) | `main h1`, `h2`, `td`, `th`, `p`, `footer a` | `Inter, Roboto, ...` | Custom `Inter` (`0` inner CSS overrides) | PASS |
| `/jobs` (`vi`, `en`) | `main h1`, `h2`, `p`, `input`, `button`, `footer a` | `Inter, Roboto, ...` | Custom `Inter` (`0` inner CSS overrides) | PASS |
| `/news` (`vi`, `en`) | `main h1`, `h2`, `p`, `a`, `footer a` | `Inter, Roboto, ...` | Custom `Inter` (`0` inner CSS overrides) | PASS |
| `/news/chon-cong-viec-phu-hop` (`vi`, `en`) | `main h1`, `h2`, `p`, `li`, `footer a` | `Inter, Roboto, ...` | Custom `Inter` (`0` inner CSS overrides) | PASS |
| `/education` (`vi`, `en`) | `main h1`, `h2`, `p`, `input`, `button`, `footer a` | `Inter, Roboto, ...` | Custom `Inter` (`0` inner CSS overrides) | PASS |
| `/contact` (`vi`, `en`) | `main h1`, `h2`, `p`, `input`, `label`, `button`, `footer a` | `Inter, Roboto, ...` | Custom `Inter` (`0` inner CSS overrides) | PASS |
| `/consultation` (`vi`, `en`) | `main h1`, `h2`, `p`, `input`, `label`, `button`, `footer a` | `Inter, Roboto, ...` | Custom `Inter` (`0` inner CSS overrides) | PASS |
| `/admin-demo` (CMS Control) | `body`, `.admin-utilities a/button`, `.admin-menu a`, `.admin-demo a` | `Roboto, system-ui, ...` | `Roboto` custom `.woff2` (`hasPubType: false`, `hasSiteHeader: false`) | PASS (Isolated; see §4 note) |

**Inner-Page Cascade Overrides Found During Scan (`innerOverridesCount`):** **`0`** across all 18 inner-page checks (`9` routes × `vi`/`en`).

---

## 3. Public Inner Pages Scoped Adoption Mapping

| Inner Route Group | Source Module(s) | Current Adoption Status in `feat/pub-ref-exec-01` | Notes |
| --- | --- | --- | --- |
| **Homepage & Footer** (`/`, `/en/`, `/zh/`, `/ko/`, `/ja/`) | `HomeAbout.tsx`, `HomeSolutions.tsx`, `HomePartners.tsx`, `HomeContact.tsx`, `HomeEditorial.tsx`, `HomeVideoGallery.tsx`, `Footer.tsx` | **Full `.pub-type` token adoption** (family, scale, color, tracking, spacing, radii) | `HomeHero.tsx` kept isolated per Hero visual parity gate. |
| **About** (`/about-us`) | `pages/info/AboutPage.tsx`, `src/info.css` | **Base `Inter` font-family inherited** via `.site-header ~ main#main > :not(.home-hero)` (`0` overrides) | Headings (`h1–h4`), body copy, and shared `ServiceCards` + `Footer` render in `Inter`. Existing `info.css` type scale and spacing retained for `reference-structure.mjs` parity. |
| **Services Index & Detail** (`/services`, `/services/:slug`) | `pages/info/ServicesPages.tsx`, `src/info.css`, `src/service-showcase.css` | **Base `Inter` font-family inherited** (`0` overrides) | Renders in `Inter` alongside compact navy `Footer`. |
| **Jobs Listing, Detail & Saved** (`/jobs`, `/jobs/:slug`, `/saved-jobs`) | `pages/JobsPages.tsx`, `src/jobs.css` | **Base `Inter` font-family inherited** (`0` overrides) | Route-split CSS (`jobs.css`) preserves F03/F04 card density while adopting `Inter`. |
| **News Archive & Article Detail** (`/news`, `/news/:slug`, `/events`, `/events/:slug`) | `src/EditorialPages.tsx`, `src/editorial-reference.css`, `src/EditorialCard.tsx` | **Base `Inter` font-family inherited** (`0` overrides) | Route-split `info.css` + `editorial-reference.css` render article headlines and long-form prose in `Inter`. |
| **Education** (`/education`, `/education/:slug`) | `src/Education.tsx`, `src/education-reference.css` | **Base `Inter` font-family inherited** (`0` overrides) | Preserves F05/F06 admissions workflows with `Inter` body text. |
| **Contact & Consultation** (`/contact`, `/consultation`) | `src/Contact.tsx`, `src/Consultation.tsx`, `src/contact-reference.css` | **Base `Inter` font-family inherited** (`0` overrides) | Shares `ContactForm` & renders labels/inputs in `Inter`. |

---

## 4. Baseline Observation & Proposed Phase 2 Delta

1. **CMS `/admin-demo .admin-card h2` Observation:** CDP inspection recorded `.admin-card h2` rendering `Inter (17 glyphs, custom)` on `/admin-demo`. Verification against the untouched base [`src/brand-type.css`](../../../src/brand-type.css#L37-L40) shows `:root { --font-display: 'Inter', 'Roboto', ... }` is pre-existing from `5588a517`, and `src/admin-demo.css` / `src/admin-demo.tsx` were untouched (`0` regression).
2. **Proposed Phase 2 Scope Delta (Deferred — Requires Separate PO Authorization):**
   - Adopting `--pub-h2` / `--pub-h3` / `--pub-body` fluid scale tokens, heading weights/colors (`--pub-ink-heading: #10306b`), and card spacing tokens onto inner-page templates (`src/info.css`, `src/jobs.css`, `src/editorial-reference.css`, `src/education-reference.css`, `src/contact-reference.css`) was intentionally excluded from `PUB-REF-EXEC-01` to respect inner-page structural tests (`tests/info-v13.mjs`, `tests/editorial-reference.mjs`, `tests/jobs-sprint1.mjs`) and Header/CMS freeze boundaries. A dedicated Phase 2 ticket can harmonize inner-page type scales once PO approves inner-page visual baselines.
