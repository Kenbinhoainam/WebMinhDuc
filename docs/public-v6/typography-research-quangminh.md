# Typography Research & Implementation — `quangminhholdings.vn` Benchmark

## 1. Empirical Browser Inspection (`https://quangminhholdings.vn/`)

Direct browser inspection (`webview_browser` DOM `<link>` tags, HTTP `200` `networkRequests()`, full CSS stylesheet `80080a5d1011140f.css` (`61,251` bytes), bounding boxes at `1280×800` and `390×844`) established without ambiguity how Quang Minh Holdings achieves its typographic voice:

### Font Families & Infrastructure Extracted from Quang Minh Holdings
- **Self-hosted via `next/font/google` (0 external Google Fonts CDN calls):**
  - **Display Heading Stack (`--font-display`):** `Montserrat` (weights **`700`** and **`800`** mapped to identical `.woff2` subset files: Vietnamese `bf24a9759715e608-s.p.woff2`, Latin `904be59b21bd51cb-s.p.woff2`, Latin-ext `1f173e5e25f3efee-s.woff2`), backed by `Montserrat Fallback` (`local("Arial")`).
  - **UI & Body Stack (`--font-sans`):** `Be Vietnam Pro` (explicit weights **`400`**, **`500`**, **`600`**, **`700`** across Vietnamese, Latin-ext, and Latin `.woff2` subsets), backed by `Be Vietnam Pro Fallback` (`local("Arial"); ascent-override: 90.61%; descent-override: 24.01%; line-gap-override: 0.00%; size-adjust: 110.36%`).
- **Preload Strategy Observed on Quang Minh:** 10 `<link rel="preload" as="font">` tags (Vietnamese + Latin subsets for `Be Vietnam Pro` 400/500/600/700 + `Montserrat` 700/800).

### Computed Typography Hierarchy Observed on `https://quangminhholdings.vn/`

| Semantic Role | Font Family Stack | Desktop Size (`>=768px`) | Mobile (`390px`) | Weight | Line Height | Letter Spacing |
|---|---|---|---|---|---|---|
| **Hero H1** | `--font-display` (`Montserrat`) | `48px` (`3rem`) | `36px` (`2.25rem`) | `800` | `1.1` (`52.8px` / `39.6px`) | `normal` (`0`) |
| **Eyebrow / Kicker** | `--font-sans` (`Be Vietnam Pro`) | `12px` | `12px` | `600` | `1.333` (`16px`) | `0.2em` |
| **Section Heading (`h2`)** | `--font-display` (`Montserrat`) | `36px–48px` | `30px–36px` | `800` | `1.1–1.15` | `normal` (`0`) |
| **Body Lead / Copy (`p`)** | `--font-sans` (`Be Vietnam Pro`) | `16px` (`15px` card) | `16px` (`15px`) | `400` | `1.625` (`26px`) | `normal` (`0`) |
| **Buttons & CTAs** | `--font-sans` (`Be Vietnam Pro`) | `14px` (`0.875rem`) | `14px` | `700` | `1.4286` (`20px`) | `0.025em` |
| **Header Nav / Footer H4** | `--font-sans` (`Be Vietnam Pro`) | `13px` / `14px` | hamburger / `14px` | `600` / `700` | inherited / `20px` | `0.025em` / `0.1em` |

*Typographic finding from Quang Minh inspection:* When `Montserrat 800` uppercase lines stacked densely at `leading-[1.1]`, Vietnamese tone+circumflex marks (`Ộ`, `Ệ`, `Ể`) sit very close to descenders above them. For Minh Đức Vina's Corporate Blue V6 (`--pub-h1-hero`, `--pub-h2`), we adjusted title-case display line heights slightly upward (`1.18–1.22`) to prevent any Vietnamese diacritic collision while retaining Montserrat's wide geometric authority.

---

## 2. Corporate Blue V6 Typography System & Licensing

Both `Montserrat` and `Be Vietnam Pro` are **SIL Open Font License 1.1** (`public/assets/fonts/montserrat-OFL.txt`, `public/assets/fonts/be-vietnam-pro-OFL.txt`) and self-hosted cleanly in `public/assets/fonts/` — zero external CDN dependency, zero proprietary license risk.

### Bundled Self-Hosted Font Files (V6 Addition = `195 KB` Total Across All Weights)

| File (`public/assets/fonts/`) | Role & Weight | Unicode Range | Bytes |
|---|---|---|---|
| `montserrat-vietnamese-700.woff2` | Display headings (`700` / `800`) | Vietnamese (`U+0102..20AB`) | `12,928 B` |
| `montserrat-latin-700.woff2` | Display headings (`700` / `800`) | Basic Latin (`U+0000..FFFD`) | `37,956 B` |
| `be-vietnam-pro-vietnamese-{400,500,600,700}.woff2` | Body, lead, UI labels, CTAs | Vietnamese (`U+0102..20AB`) | `11,532` + `12,172` + `12,176` + `12,468 B` |
| `be-vietnam-pro-latin-{400,500,600,700}.woff2` | Body, lead, UI labels, CTAs | Basic Latin (`U+0000..FFFD`) | `21,168` + `21,892` + `22,032` + `22,152 B` |

- **Metric-Adjusted Fallback `@font-face` (`src/brand-type.css` & `scripts/prerender.mjs`):**
  - `Be Vietnam Pro Fallback`: `local('Arial')`, `ascent-override: 90.61%`, `descent-override: 24.01%`, `line-gap-override: 0.00%`, `size-adjust: 110.36%`.
  - `Montserrat Fallback`: `local('Arial')`, `ascent-override: 85.79%`, `descent-override: 22.25%`, `line-gap-override: 0.00%`, `size-adjust: 112.83%`.
- **Critical CSS + Preload Architecture (`scripts/prerender.mjs`):**
  - Above-the-fold routes (`/` and `/about-us`) inline `#pub-critical-css` and preload `Be Vietnam Pro` (`400`, `600`, `700`), `Montserrat` (`700`), and `Inter` (`vi` also preloads Vietnamese subsets). `500` swaps transparently via `Be Vietnam Pro Fallback`.
  - All stylesheets on `/` and `/about-us` defer render-blocking via `media="print" onload="this.media='all'"` with `<noscript>` fallback (`CLS: 0.0024` desktop Home, `0.001` desktop About).

---

## 3. Multi-Locale Script Stacks & Scoped Isolation Proof (CDP Verified)

| Context / Script | `--pub-font-heading` / `--pub-font-text` Rule | Measured Rendering Verification |
|---|---|---|
| **Vietnamese / English (`vi`, `en`)** | `'Montserrat', 'Montserrat Fallback', ...` & `'Be Vietnam Pro', 'Be Vietnam Pro Fallback', ...` | **CDP `CSS.getPlatformFontsForNode` (`qa_metrics.json`):** `.pub-hero-title` → `Montserrat-Thin-ExtraBold` (`46.2px`, w `800`); `#home-about-title` → `Montserrat-Thin-ExtraBold` (`34px`, w `800`); `#about-profile-heading` → `Montserrat-Thin-ExtraBold` (`52px`, w `800`); `.pub-about-lead` → `BeVietnamPro-Regular` (`15.5px`, w `400`). |
| **Simplified Chinese (`zh-Hans`)** | Keeps `Montserrat` & `Be Vietnam Pro` first for tabular numbers & Latin glyphs, then `'Noto Sans SC', 'PingFang SC', 'Microsoft YaHei'` | `text-transform: uppercase` & negative wide tracking disabled; line-height `1.24–1.3` for crisp Hanzi rendering (`0` overflow at `320px–1920px`). |
| **Korean (`ko`)** | Keeps `Montserrat` & `Be Vietnam Pro` first, then `'Noto Sans KR', 'Apple SD Gothic Neo', 'Malgun Gothic'` | Hangul block spacing & tabular digits cleanly proportioned (`0` overflow across Home & About). |
| **Japanese (`ja`)** | Keeps `Montserrat` & `Be Vietnam Pro` first, then `'Noto Sans JP', 'Hiragino Kaku Gothic ProN', 'Yu Gothic'` | Kana/Kanji headings at `1.24–1.3` line-height (`0` overflow). |
| **Locked Header (Untouched)** | `--font-display: 'Inter', 'Roboto', ...` in `.site-header` | **CDP verified:** `.site-header .desktop-nav-heading > a` renders **`Inter-Bold`** (`15.12px`, weight `650`). Zero bleed from `--pub-font-*`. |
| **Locked CMS V5.1 (Untouched)** | `/admin-demo/` separate Tailwind bundle | **CDP verified:** `cmsH1` renders **`Inter-24pt-SemiBold`** (`24px`, w `600`); `cmsBody` renders **`Inter`** (`14px`, w `400`). |
