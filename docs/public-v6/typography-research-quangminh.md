# Typography Research & Implementation — `quangminhholdings.vn` Benchmark

## 1. Empirical Browser Inspection (`https://quangminhholdings.vn/`)

Direct browser inspection (`1280×800` and `390×844`) measured Quang Minh Holdings' typographic system:
- **Self-hosted via `next/font/google` (`0` external Google Fonts CDN calls):**
  - **Display Heading Stack (`--font-display`):** `Montserrat` (`700` and `800` weights across Vietnamese, Latin, Latin-ext `.woff2` subsets) + `Montserrat Fallback` (`local("Arial")`).
  - **UI & Body Stack (`--font-sans`):** `Be Vietnam Pro` (`400`, `500`, `600`, `700` across Vietnamese, Latin-ext, and Latin `.woff2` subsets) + `Be Vietnam Pro Fallback` (`local("Arial"); ascent-override: 90.61%; descent-override: 24.01%; line-gap-override: 0.00%; size-adjust: 110.36%`).
- **Vietnamese Diacritic Adaptation:** Title-case display line heights on `--pub-h1-hero` / `--pub-h2` are calibrated at `1.18–1.22` to prevent stacked diacritics (`Ộ`, `Ệ`, `Ể`) from colliding with adjacent descenders while preserving `Montserrat`'s geometric display structure.

---

## 2. Stage F `--font-body` Fix & Multi-Locale Stacks (`src/brand-type.css`)

| Context / Selector | Computed Fix & Stack | Stage F Measured Verification (`motion_metrics.json`) |
|---|---|---|
| **Public Body (`:root`, `en`, `vi`)** | Updated `--font-body` from `'Roboto', ...` to **`'Be Vietnam Pro', 'Be Vietnam Pro Fallback', Inter, Roboto, system-ui, -apple-system, sans-serif`** across `:root` and localized blocks | **Verified across all 15 Public desktop targets:** computed `bodyFont` resolves **`"Be Vietnam Pro", "Be Vietnam Pro Fallback", Inter, Roboto, ...` (`16px`)** *(closing Stage E `AG-Q03` finding where body prose previously fell back to `Roboto`)* |
| **Public Headings (`h1`, `h2`)** | `Montserrat, "Montserrat Fallback", "Be Vietnam Pro", Inter, Roboto, system-ui, sans-serif` (`700`/`800`) | **Verified computed `h1Size`:** Home `42.48px`, About `48px`, Jobs `51.84px`, Job Detail `32px`, Careers `42px`, Education `50px`, News `40px`, Reader `38px`, Contact `57.6px` |
| **Services Hero Pill Boundary (`03`–`07`)** | `.cb-pill` contains `<h1>{titleNode}</h1>` (`Be Vietnam Pro`, `13px`) paired with prominent visual sub-tagline `<h2>` above hero prose | Intentional boundary preserving locked integration contracts (`tests/info-carousel.mjs:180`, `tests/s2-b2b-flows.mjs:79`); passes `0` Axe heading/contrast violations across all 5 service routes |
| **CJK (`zh-Hans`, `ko`, `ja`)** | Preserves `'Montserrat'` / `'Be Vietnam Pro'` leading for Latin/numbers before `'Noto Sans SC'` / `'Noto Sans KR'` / `'Noto Sans JP'` fallback fonts | `letter-spacing: 0`, Korean `word-break: keep-all`, zero wrapping defects across 5-locale QA |
| **Locked Header & CMS V5.1 Isolation** | Locked `.site-header` (`Inter`/`Roboto`) & `/admin-demo/` Tailwind CSS (`"Inter Variable", Inter, ...`, `24px` H1 / `14px` body) remain untouched | **Verified:** `16_admin-demo-light` and `17_admin-demo-dark` both compute `"Inter Variable", Inter, ...` (`24px` / `14px`) with `0` Public font bleed |

---

## 3. Licensing & Self-Hosted WebFont Inventory (`195 KB` V6 Addition)

Both `Montserrat` and `Be Vietnam Pro` are self-hosted in `public/assets/fonts/` under **SIL Open Font License 1.1** (`montserrat-OFL.txt`, `be-vietnam-pro-OFL.txt`):
- `montserrat-{vietnamese,latin}-700.woff2` (`12,928 B` + `37,956 B`)
- `be-vietnam-pro-{vietnamese,latin}-{400,500,600,700}.woff2` (`11,532`–`22,152 B` each)
- Zero external font requests (`fonts.googleapis.com` / `fonts.gstatic.com` completely absent from shipped output).
