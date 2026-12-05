# Public Website Typography Audit & Inner-Page Remediations (`PUB-REF-EXEC-01`)

- **Verified Code SHA:** `283cc0d7e72a9146dd8b4f708e1e9dca750cc828`
- **Hosted Revision-Pinned Preview:** https://20575fc8-webminhduc.keybinhoainam.workers.dev/
- **Scope:** Preserve `Inter` across all public pages, audit inner-page heading scale/weight/line-height/wrapping at Desktop (`1440`) and Mobile (`390`), and leave locked `.site-header`, `.home-hero`, and CMS `/admin-demo` untouched.

---

## 1. Typography Architecture & Preload Accuracy

Public typography is scoped in [`src/public-tokens.css`](../../../src/public-tokens.css) so `.site-header`, `.home-hero`, and CMS `/admin-demo` retain their existing token isolation:

```css
.pub-type,
.site-header ~ main#main > :not(.home-hero) {
  --font-body: var(--pub-font-text);
  font-family: var(--pub-font-text);
}
```

- **Font Stack:** `'Inter', 'Roboto', system-ui, -apple-system, 'Segoe UI', sans-serif`, locally self-hosted variable `.woff2` subsets (`src/brand-type.css`; `0` third-party font CDN requests).
- **CJK / Korean Handling:** `html[lang="zh-Hans"]`, `html[lang="ko"]`, and `html[lang="ja"]` retain `'Inter'` first for Latin glyphs and tabular numerals alongside OS CJK/Hangul stacks, setting `letter-spacing: 0` and generous line height (`word-break: keep-all` for `ko`).
- **SSR Font Preload (Corrected vs. Earlier Audit Note):** [`scripts/prerender.mjs`](../../../scripts/prerender.mjs) emits an early `<link rel="preload" as="font" crossorigin>` **only** for `inter-latin-wght-normal.woff2` (`48 KB`). `inter-vietnamese-wght-normal.woff2` loads cleanly via `@font-face` `unicode-range` without contending for first-packet mobile preload bandwidth alongside the Hero poster.
- **Locked Surfaces Preserved:**
  1. `.site-header` sits outside `main#main` and retains `--font-display` (`Inter` `15.12px / 650`) on nav links and `--font-body` (`Roboto`) on utilities (`0.0000%` Header parity).
  2. `.home-hero` is excluded via `:not(.home-hero)`.
  3. `/admin-demo` mounts without `.site-header` and without `.pub-type`, keeping `--font-body: Roboto`.

---

## 2. Inner-Page Heading Diacritic Remediation (`src/public-tokens.css`)

Review of inner public pages under `Inter` identified legacy heading rules in [`page-system-v18.css`](../../../src/page-system-v18.css) (`line-height: 1.12` / `1.16`, `letter-spacing: -0.035em`), [`editorial-reference.css`](../../../src/editorial-reference.css) (`1.12–1.17`, `-0.04em`), [`info.css`](../../../src/info.css) (`1.15`), and [`Careers.css`](../../../src/Careers.css) (`1.13`) where multi-line Vietnamese stacked diacritics (`Đ`, `Ứ`, `Ể`, `Ồ`) tightened inter-line vertical clearance.

- **Fix Applied ([`src/public-tokens.css`](../../../src/public-tokens.css#L261-L299)):** Added a strictly scoped rule under `.site-header ~ main#main > :not(.home-hero):not(.pub-type)` raising inner-page `H1`/`H2`/`.service-card-title` `line-height` to `1.22` (`minRatio >= 1.20` everywhere), easing tracking (`-0.02em` on `H1`, `-0.015em` on `H2`/service card titles, `0` in `zh-Hans`/`ko`/`ja`), and guarding regression via [`tests/pub-typography.mjs`](../../../tests/pub-typography.mjs).
- Header, Hero, Homepage `.pub-type`, and CMS `/admin-demo` rules remain untouched.

---

## 3. Complete 13-Route Computed Typography & Overflow Matrix (`283cc0d7`)

Measured in headless Playwright Chromium across all 12 public inner routes plus the `/admin-demo` control route at both `1440×900` and `390×844` (`tight` = any `main h1/h2/h3` with computed `lineHeight / fontSize < 1.200`):

| Route | Headings Checked (`h1/h2/h3`) | Before Fix (`Min Ratio` observed in CSS/DOM) | Remediated `1440×900` (`minRatio`, `overflow`, `headerFF`, `mainFF`) | Remediated `390×844` (`minRatio`, `overflow`, `headerFF`, `mainFF`) | Status |
| --- | ---: | --- | --- | --- | --- |
| `/about-us` | `28` | `1.160` (`H2`), `1.180` (`H3`) | **`1.220`**, `0px`, `Roboto`, `Inter`, `tight: []` | **`1.220`**, `0px`, `Roboto`, `Inter`, `tight: []` | PASS |
| `/services` | `8` | `1.180` (`.service-card-title`) | **`1.220`**, `0px`, `Roboto`, `Inter`, `tight: []` | **`1.220`**, `0px`, `Roboto`, `Inter`, `tight: []` | PASS |
| `/services/labor-supply` | `17` | `1.180` (`.service-card-title`) | **`1.220`**, `0px`, `Roboto`, `Inter`, `tight: []` | **`1.220`**, `0px`, `Roboto`, `Inter`, `tight: []` | PASS |
| `/jobs` | `11` | `1.160–1.220` | **`1.220`**, `0px`, `Roboto`, `Inter`, `tight: []` | **`1.220`**, `0px`, `Roboto`, `Inter`, `tight: []` | PASS |
| `/education` | `6` | `1.150` (`H2`) | **`1.200`**, `0px`, `Roboto`, `Inter`, `tight: []` | **`1.200`**, `0px`, `Roboto`, `Inter`, `tight: []` | PASS |
| `/news` | `8` | `1.150–1.220` | **`1.220`**, `0px`, `Roboto`, `Inter`, `tight: []` | **`1.220`**, `0px`, `Roboto`, `Inter`, `tight: []` | PASS |
| `/news/chon-cong-viec-phu-hop` | `14` | `1.120` (`H1`) | **`1.200`**, `0px`, `Roboto`, `Inter`, `tight: []` | **`1.200`**, `0px`, `Roboto`, `Inter`, `tight: []` | PASS |
| `/consultation` | `2` | `1.160` (`H2`) | **`1.220`**, `0px`, `Roboto`, `Inter`, `tight: []` | **`1.220`**, `0px`, `Roboto`, `Inter`, `tight: []` | PASS |
| `/partners` | `4` | `1.180` (`H2`) | **`1.220`**, `0px`, `Roboto`, `Inter`, `tight: []` | **`1.220`**, `0px`, `Roboto`, `Inter`, `tight: []` | PASS |
| `/careers` | `25` | `1.130` (`H2`), `1.180` (`jobs-heading`) | **`1.220`**, `0px`, `Roboto`, `Inter`, `tight: []` | **`1.220`**, `0px`, `Roboto`, `Inter`, `tight: []` | PASS |
| `/testimonials` | `4` | `1.180` (`H2`) | **`1.220`**, `0px`, `Roboto`, `Inter`, `tight: []` | **`1.220`**, `0px`, `Roboto`, `Inter`, `tight: []` | PASS |
| `/contact` | `7` | `1.160–1.220` | **`1.220`**, `0px`, `Roboto`, `Inter`, `tight: []` | **`1.220`**, `0px`, `Roboto`, `Inter`, `tight: []` | PASS |
| `/admin-demo` *(Isolated Control)* | `3` | `1.250` (`Roboto`) | **`1.250`**, `0px`, `headerFF: none`, `mainFF: Roboto` | **`1.250`**, `0px`, `headerFF: none`, `mainFF: Roboto` | PASS (Untouched) |

Visual verification captures: [preview-1440-09a-inner-about.webp](evidence/preview-1440-09a-inner-about.webp) (`/about-us`) and [preview-1440-09b-inner-article.webp](evidence/preview-1440-09b-inner-article.webp) (`/news/chon-cong-viec-phu-hop`).
