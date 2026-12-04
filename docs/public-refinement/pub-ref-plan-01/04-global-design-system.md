# PUB-REF-PLAN-01 · 04 — Global design system (Public homepage scope)

**Rule:** every token below is **added** to the existing system. Existing tokens in `src/brand-colors.css` and `src/brand-type.css` keep their names and values, so the header, the CMS Admin Demo and other pages do not shift.

New tokens use the `--pub-*` prefix. They are declared once in a new file, `src/public-tokens.css`, owned by `PUB-WP-01`. That file is imported in `src/main.tsx` right after `brand-colors.css` and before `styles.css`, which keeps the "base before components" CSS order required by AGENTS.md.

## 1. Typography

### 1.1 Verified reference (Success HR, live CSS, 2026-12-04)

| Element | Family | Desktop | Mobile |
|---|---|---|---|
| Base (`html`) | Roboto, `font-feature-settings:'tnum'` | 12 px root | — |
| Hero title | Roboto 700, uppercase | 60 / 1.15 | 32 / 1.15 |
| Section H2 (modular sections) | **Inter** 700–800, LS −0.2 to −0.5 px | 36–44 / 1.2–1.25 | 26–28 |
| Eyebrow | Inter 600–800, uppercase, LS 1.4–2.6 px | 13–14 | 11–13 |
| Section body | Inter 400 | 15–16.5 / 1.6–1.65 | 14–14.5 |
| Card H3 | Inter 700–800 | 18–26 / 1.25–1.35 | 20–22 |
| Large stat | Inter 800, LS −1 px, tnum | 60 / 1 | 50 |
| Footer heading | Inter 800, uppercase, LS 0.6 px | 16 | 16 |
| Footer links | Inter 400 | 14 / 1.45 | 14 |

Success HR loads its fonts from Google Fonts (static weights). The **typographic voice** is Inter at heavy weight with tight negative tracking for headings, roomy 1.6 body leading, and uppercase tracked eyebrows.

The prototype already self-hosts **Inter Variable (wght 100–900, OFL)** in latin and vietnamese subsets. The decision is therefore to **re-scale, not re-license**:

- no new font files;
- no Google Fonts requests;
- no new dependency.

### 1.2 Family assignment

| Token | Value | Applies to |
|---|---|---|
| `--font-body` (existing) | `'Roboto', system-ui, …` | **Unchanged.** It still feeds the header, the CMS Admin Demo and every element outside the new scope. This is how header parity is kept. |
| `--font-display` (existing) | `'Inter', 'Roboto', …` | Unchanged. |
| `--pub-font-text` (new) | `'Inter', 'Roboto', system-ui, -apple-system, 'Segoe UI', sans-serif` | Main-content text inside `.pub-type` (see 1.4). |
| `--pub-font-heading` (new) | `var(--font-display)` | Headings inside `.pub-type`. |

**CJK and Korean fallbacks:** add `--pub-font-text` overrides in `public-tokens.css` under `html[lang="zh-Hans"]`, `html[lang="ko"]` and `html[lang="ja"]`. Copy the existing fallback stacks in `brand-type.css`, but put `'Inter'` first so Latin glyphs and digits stay Inter.

### 1.3 Type scale tokens

`clamp()` values interpolate between 390 px and 1440 px viewports.

| Token | Size | Line-height | Weight | Tracking | Use |
|---|---|---|---|---|---|
| `--pub-eyebrow` | 13 px (12 px < 768) | 1.4 | 700 | 0.14em, uppercase (vi/en only) | Section kicker, with a 28×2 px red bar before it |
| `--pub-h2` | `clamp(28px, 1.43vw + 22.4px, 42px)` | 1.2 | 800 | −0.012em | Section headings |
| `--pub-h2-compact` | `clamp(24px, 1vw + 20px, 34px)` | 1.22 | 800 | −0.01em | Contact, video and news headings inside panels |
| `--pub-h3` | `clamp(20px, 0.57vw + 17.8px, 26px)` | 1.3 | 700 | −0.005em | Card titles |
| `--pub-h3-solution` | `clamp(22px, 0.76vw + 19px, 30px)` | 1.25 | 700 | 0 | Solution-card titles (HR2B = 30 px at 1440) |
| `--pub-lead` | `clamp(16px, 0.19vw + 15.3px, 18px)` | 1.6 | 400 | 0 | Section leads |
| `--pub-body` | 16 px | 1.65 | 400 | 0 | Body copy (Success HR 15–16.5) |
| `--pub-small` | 14 px | 1.5 | 500 | 0 | Meta, dates, captions, footer links |
| `--pub-stat` | `clamp(48px, 0.57vw + 45.8px, 54px)` | 1 | 800 | −0.02em, tnum | Stat numerals (HR2B = 54 px at 1440, 52 px mobile) |
| `--pub-stat-sup` | `0.56em` | 1 | 700 | — | The "+" sits as a superscript (`vertical-align: top; position: relative; top: -0.1em`) |
| `--pub-button` | 15 px | 1.2 | 600 | 0.005em | Matches the existing `.btn` at ≥ 1024 px, so CTA geometry is unchanged |

**Rules:**

- **Vietnamese diacritics:** never set `line-height` below 1.2 on Vietnamese headings, because stacked marks such as "Ẩ" and "Ỗ" would clip. Never uppercase titles longer than about 40 characters; eyebrows and labels only.
- **CJK (`zh-Hans`, `ja`, `ko`):**
  - no `text-transform`;
  - no negative tracking (override to `0`);
  - body line-height 1.75;
  - `--pub-h2` max 38 px;
  - `word-break: keep-all` for `ko`.
- **Numbers:** `font-variant-numeric: tabular-nums lining-nums` on stats, dates and phone numbers. Locale formatting stays with the existing helpers; the `1.200+` style for `vi` comes from `AnimatedNumber`.
- **Colour:**
  - headings `--pub-ink-heading` (#10306b);
  - body `--pub-ink-body` (#3f566e, contrast 7.6:1 on white);
  - meta `--md-muted` (#486178, 6.6:1).

### 1.4 Scope mechanism (header-safe)

1. Add the class `pub-type` to the **homepage section roots and to `footer.site-footer`**. In this wave it is not added to `<body>`, `<main>` or `.site-header`. The footer is site-wide, so its new typography and design appear on every route by design; [09 §5](09-visual-acceptance-contract.md#5-regression-checklist-whole-site) verifies it on inner pages.
2. `.pub-type { font-family: var(--pub-font-text); color: var(--pub-ink-body); }` and `.pub-type :is(h2,h3,h4) { font-family: var(--pub-font-heading); color: var(--pub-ink-heading); }`.
3. The header is never a descendant of `.pub-type`. **Regression proof:** `tests/header-reference.mjs` and the header computed-style snapshot in [09 §3](09-visual-acceptance-contract.md#3-header-parity-gate) must show identical values before and after.
4. Other public pages keep their current typography in this wave. Extending `pub-type` to inner pages is out of scope and needs a PO decision.

### 1.5 Font loading

| Item | Decision |
|---|---|
| Files | Existing `public/assets/fonts/inter-{latin,vietnamese}-wght-normal.woff2` and `roboto-*`. No new files. |
| Preload | Exactly **one** `<link rel="preload" as="font" type="font/woff2" crossorigin>` for `inter-latin-wght-normal.woff2`, emitted by `scripts/prerender.mjs`. Do not preload Roboto, which only the header uses and which is discovered after the CSS. Update `tests/preload-output.mjs` to allow exactly one poster preload plus one font preload. |
| Subsetting | Not needed: latin is 48.3 KB and vietnamese 10.3 KB, already subset by unicode-range. Budget ≤ 120 KB for all four fonts combined, against a measured 116 KB (115 984 B). |
| `font-display` | Keep `swap`. Add `size-adjust`/`ascent-override` fallback metrics **only if** CLS from font swap is above 0.01 (it is 0.004 today; do not add speculatively). |

## 2. Colour and surfaces

| Token | Value | Notes |
|---|---|---|
| `--pub-ink-heading` | `#10306b` | Navy derived from `--md-blue` #1b489d (L −12 %). Gives Success-HR-like depth (#0b2a66) while staying on-brand. |
| `--pub-ink-body` | `#3f566e` | |
| `--pub-accent` | `var(--md-red)` #bd1e2d | Primary CTA, eyebrow bar, stat numerals, news dates |
| `--pub-link` | `var(--md-blue)` | |
| `--pub-surface` | `#ffffff` | |
| `--pub-surface-tint` | `var(--md-surface-soft)` #f6faff | About and contact section background |
| `--pub-surface-blue` | `var(--md-surface-blue)` #eaf4ff | Video section |
| `--pub-surface-warm` | `#fffdfa` | Stat-card rest surface (HR2B measured #FFFDFA) |
| `--pub-surface-navy` | `#0d2147` | Footer |
| `--pub-overlay-solution` | `rgba(13, 33, 71, 0.94)` | Solution hover overlay. Replaces HR2B's neutral #292929 with brand navy; same opacity behaviour. |
| `--pub-hairline` | `#e3ebf7` | Tile and card borders (Success HR measured) |
| `--pub-hairline-strong` | `#c5d6f2` | Hover border |
| `--pub-gradient-contact` | `linear-gradient(90deg, rgba(13,40,98,.97) 0%, rgba(20,58,123,.9) 34%, rgba(27,72,157,.55) 58%, rgba(27,72,157,.22) 100%)` | Success HR gradient geometry with brand hues; ≤ 768 px uses `linear-gradient(180deg, rgba(13,40,98,.95), rgba(20,58,123,.88))` |
| `--pub-scrim-top` | `linear-gradient(180deg, rgba(10,24,52,.62), rgba(10,24,52,0) 42%)` | Solution card resting title scrim (HR2B 0.6 → 0 over 39 %) |
| `--pub-scrim-bottom` | `linear-gradient(180deg, rgba(0,0,0,0) 15%, rgba(6,18,40,.74) 100%)` | News and video overlays (Minh Đức Corp 0 → 0.7) |

**Contrast:** white text on every overlay must be ≥ 4.5:1 for 16 px text and ≥ 3:1 for headings of 24 px or more. Measure it on the darkest and the lightest image region.

## 3. Grid, container, rhythm

| Token | Value |
|---|---|
| Container | Keep `.home-content-width = min(1320px, 100% − clamp(72px,10vw,160px))`; ≤ 1023: `100% − 64px`; ≤ 639: `100% − 40px`. 1320 px matches Success HR (1320) and HR2B (1275 inner) within 4 %. |
| Columns | 12 columns, `column-gap: 24px` (≥ 1024), 20 px (768–1023), 16 px (< 768). |
| `--pub-section-y` | `clamp(64px, 5.7vw + 42px, 120px)` vertical padding per section (= 64 at 390, 124 → capped 120 at 1440+) |
| `--pub-head-gap` | `clamp(28px, 2vw + 20px, 48px)` between section head and content |
| `--pub-stack-sm / md / lg` | 8 / 16 / 24 px |
| Section rhythm | Backgrounds alternate: Hero → About (tint) → Solutions (white) → Partners (white, hairline top) → Contact (tint) → News (white) → Video (blue tint) → Footer (navy). No two adjacent sections share a coloured background. |

## 4. Shape and elevation

| Token | Value | Origin |
|---|---|---|
| `--pub-radius-card` | 18 px (14 px < 1024) | HR2B solution and stat cards 18 px; mobile 14 px |
| `--pub-radius-tile` | 12 px (10 px < 768) | Success HR partner tiles |
| `--pub-radius-panel` | 18 px | Success HR contact panel |
| `--pub-radius-input` | 10 px | Success HR inputs |
| `--pub-radius-media` | 20 px | About panorama |
| Buttons | Keep the existing `.btn` pill radius and sizes | Header and hero CTAs unchanged |
| `--pub-shadow-tile-hover` | `0 10px 24px rgba(11,42,102,.10)` | Success HR |
| `--pub-shadow-panel` | `0 18px 44px rgba(12,52,140,.18)` | Success HR (.25), softened |
| `--pub-shadow-card` | `0 1px 2px rgba(11,42,102,.04)` | |
| Hairline border | 1 px `--pub-hairline` | |

## 5. Components shared by more than one section (single owner: PUB-WP-01)

| Component / class | Spec |
|---|---|
| `.pub-section-head` | Eyebrow, H2, optional lead (max 60ch) and optional action link at the end. Variants: `--center` (partners), `--split` (about, news: H2 left, action right on desktop). |
| `.pub-eyebrow` | `--pub-eyebrow` + `::before` bar of 28×2 px `--pub-accent` with 12 px gap |
| `.pub-text-link` | 15 px, weight 600, `--pub-link`, arrow icon (lucide `ArrowRight` 18 px) translating 4 px on hover/focus in 180 ms |
| `.pub-media` | `position:relative; overflow:hidden; border-radius:var(--pub-radius-card)`; the `img` has `width:100%; height:100%; object-fit:cover; object-position: var(--focal, 50% 50%)` |
| Focus | Keep the global `:focus-visible` outline: 3 px `--md-focus`, offset 3 px. On dark surfaces use `outline-color:#fff` plus `box-shadow: 0 0 0 6px var(--md-focus)`. |

## 6. Typography specimen (for visual QA)

```
EYEBROW  ▬ VỀ MINH ĐỨC VINA                                  13/1.4 · 700 · +0.14em · #bd1e2d
H2       Cung ứng nhân lực Nhanh – Đủ – Đúng                42/1.2 · 800 · −0.012em · #10306b
         cho nhà máy miền Bắc
LEAD     Công ty TNHH Nhân lực Minh Đức Vina cung ứng và      18/1.6 · 400 · #3f566e
         quản lý nguồn lao động cho doanh nghiệp…
H3       Giới thiệu & cung ứng nhân lực                       30/1.25 · 700 · #fff (solution card)
STAT     10⁺   1.200⁺                                         54/1 · 800 · tnum · #bd1e2d
SMALL    17 Tháng 10, 2026 · Dành cho doanh nghiệp            14/1.5 · 500
```

Diacritic stress line for QA in every locale screenshot: **"Ổn định – Ưu tiên – Đồng hành – Tuyển dụng KCN Quế Võ"**.
