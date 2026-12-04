# PUB-REF-PLAN-01 · 01 — Live baseline audit

## 1. Verified provenance (2026-12-04 19:20 ICT)

| Item | Verified value | Method |
|---|---|---|
| Live URL | https://kenbinhoainam.github.io/WebMinhDuc/ → HTTP 200, root HTML 63 869 B, `Last-Modified: Mon, 30 Nov 2026 04:37:07 GMT`, entry `assets/index-04X-ERFH.js` + `assets/index-DkRG7Jsn.css` | HTTP fetch |
| Pages config | `build_type: legacy`, source `prototype` `/` | GitHub API `GET /repos/…/pages` |
| Latest `github-pages` deployment | `994141da4d153c6a148e93dfde270c5578f7d39e`, ref `prototype`, 2026-11-30 04:36:56Z | GitHub API deployments |
| `prototype` | `994141da4d153c6a148e93dfde270c5578f7d39e`. Its root `index.html` is byte-identical to Live: both are 63 869 B with SHA-256 `595287a2a31d6f0c0b4cc1577eb3101481db0363b36f0a558e8aa264e9646415`, measured by the planner on 2026-12-04. | `git ls-remote`; `git cat-file blob` versus the Live HTTP body |
| Historical Live source | `7c02dbb4a60d8b1557a82680e183cdb52b43526f` (publish commit `4485f93b…`) | #67 receipt; DEPLOYMENT-AUDIT.md |
| `main` | `0ae3b3e4c836ffdd06c7ccc87c2d450bcbd164ab` (governance-only clean main) | `git rev-parse` |
| `preview` | `804807beab0a81b4ae521d5fdbc6fd31e5b580ec` (0 app-source diff vs `7c02dbb4`) | `git rev-parse`; PR #68 |
| CMS-only candidate | `release/cms-only-live-20261202` @ `5588a517436677817fd0531de5a19ccfbdab070e`. PO-approved for Live on 2026-12-02 (#67 comment 7344912598), artifact tar SHA-256 `8a741b8c…e837`. Cloudflare Workers Preview revision `6afa05c3-bcba-46ed-9830-b5f14603c2e6`. | #67 / PR #68 |
| **CMS-only on Live?** | **No.** `prototype` and the Pages deployment are unchanged since 2026-11-30. The approved CMS release has not been published. This blueprint does not act on that; the PO or a release owner must handle it separately. | Deployment list |
| Diff `prototype`(source) → `5588a517` in `src/` | Exactly 15 files, all `src/admin-demo*` (CMS). Public source identical. | `git diff --stat` |
| **Selected implementation base** | `5588a517436677817fd0531de5a19ccfbdab070e`. It preserves the Live Public Website and the latest approved CMS. The rejected Flagship redesign branches (`feat/mdv2-r2-flagship-redesign`, `integration/ui06-flagship-preview`, etc.) are **not** used. | — |
| Preview environment | Cloudflare Workers Git integration, worker `webminhduc`; branch preview URLs are posted by the Cloudflare bot on each PR (pattern `<branch>-webminhduc.<account>.workers.dev`); CI `ci-preview-gate.yml` produces the deterministic `preview-dist.tar` | PR #68 bot and CI |
| Writer ownership | Planner receipt [#62 comment 7411394133](https://github.com/Kenbinhoainam/WebMinhDuc/issues/62#issuecomment-7411394133) on `docs/pub-ref-plan-01`. No other open receipt exists on the homepage source paths (latest #62 receipts concern S3-PRE-02/03 docs and the private Platform repo). | Issue #62 thread |
| Open PRs touching the base | #68 (CMS-only, base `preview`); #65, #66, #48, #17 (docs); #64 and #45 (chore). None edit homepage source. | GitHub API |

## 2. Homepage section inventory (Live)

Captured with Playwright and Chrome 158 at DPR 1, after scroll-reveal settled. Baseline screenshots for 1440 and 390 are committed under [`evidence/baseline/`](evidence/baseline/). The full 7-width set (320/375/390/768/1280/1440/1920) is kept privately.

| # | Section (selector) | Heading | 1920 | 1440 | 1280 | 768 | 390 | 320 |
|---|---|---|---|---|---|---|---|---|
| 0 | `header.site-header` | — | 80 | 80 | 80 | 80 | 72 | 72 |
| 1 | `section.home-hero` | H1 "Giải pháp nhân lực cho nhà máy và doanh nghiệp FDI miền Bắc" | 1015 | 846 | 752 | 699 | 612 | 621 |
| 2 | `section#about.section-home-about` | "Giới thiệu Minh Đức Vina" | 722 | 699 | 671 | 516 | 943 | 940 |
| 3 | `section.section-home-solution` | "Giải pháp nhân lực toàn diện" | 1170 | 1136 | 1057 | 1238 | 1494 | 1620 |
| 4 | `section.section-home-partners` | "Đối tác tiêu biểu" | 498 | 471 | 446 | 388 | 388 | 388 |
| 5 | `section#business-contact.home-b2b-contact` | "Gửi nhu cầu nhân lực" (F01) | 1155 | 1140 | 1116 | 1536 | 1765 | 1801 |
| 6 | `section.home-editorial` | "Tin tức & cẩm nang" | 1220 | 1187 | 1096 | 1055 | 1513 | 1474 |
| 7 | `section.home-films` | "Video giới thiệu" | 878 | 870 | 798 | 969 | 927 | 906 |
| 8 | `footer.site-footer.reference-footer` | "CÔNG TY TNHH NHÂN LỰC MINH ĐỨC VINA" | 586 | 584 | 551 | 748 | 1086 | 1130 |
| | **Document height** | | 7 244 | 6 932 | 6 486 | 7 191 | 8 801 | 8 954 |

No horizontal overflow at any width. One defect at 320 px: the footer email wraps mid-domain.

| Evidence | 1440 | 390 |
|---|---|---|
| Header | ![](evidence/baseline/live-1440-01-header.webp) | ![](evidence/baseline/live-390-01-header.webp) |
| About | ![](evidence/baseline/live-1440-03-about.webp) | ![](evidence/baseline/live-390-03-about.webp) |
| Solutions | ![](evidence/baseline/live-1440-04-solutions.webp) | ![](evidence/baseline/live-390-04-solutions.webp) |
| Partners | ![](evidence/baseline/live-1440-05-partners.webp) | ![](evidence/baseline/live-390-05-partners.webp) |
| Contact | ![](evidence/baseline/live-1440-06-contact.webp) | ![](evidence/baseline/live-390-06-contact.webp) |
| News | ![](evidence/baseline/live-1440-07-news.webp) | ![](evidence/baseline/live-390-07-news.webp) |
| Video | ![](evidence/baseline/live-1440-08-video.webp) | ![](evidence/baseline/live-390-08-video.webp) |
| Footer | ![](evidence/baseline/live-1440-09-footer.webp) | ![](evidence/baseline/live-390-09-footer.webp) |

## 3. Current typography (computed)

| Element | Value |
|---|---|
| `body` | Roboto (self-hosted variable), 16 px |
| H2 `.home-heading` | Inter 700, `clamp(32px,3vw,52px)` → 43.2 px at 1440, 32 px at 390; line-height 1.13; letter-spacing −0.032em; `#1b489d` |
| News H2 | Inter 750, `clamp(31px,3.2vw,50px)`, `#174784`. Inconsistent with the other H2s. |
| Header nav | Inter 650, clamp(14px,1.05vw,17px) = 15.12 px at 1440; white over the hero and `#173861` when scrolled |
| Hero CTA | 15 px / 600, pill, 48 px high (`#bd1e2d` primary) |
| Fonts loaded | Inter latin 48 256 B, Inter vi 10 252 B, Roboto latin 43 136 B, Roboto vi 14 340 B (wght 100–900, swap, no preload) |

**Header measurements** (the locked parity target; full snapshot in WP-01):

| Viewport | Measurements |
|---|---|
| 1440 | 80 px high. Brand chip 104×60 (logo 82×50). 7 nav items evenly spaced (51.4 px gaps), 44 px high. Search, saved and locale controls are 44 px; locale 82×44. |
| 1440, scrolled | `#fafcfffa`, `0 2px 12px #17366015`, logo 92×66 |
| 390 | 72 px, sticky white, logo 76×58, 4 controls of 44 px |

## 4. Performance baseline

See [07 §1](07-performance-engineering-plan.md#1-baseline-live-2026-12-04-lab-only). In short:

| Metric | Mobile | Desktop |
|---|---|---|
| Performance score | 88 | 98 |
| LCP | 2.55 s | 0.61 s |
| TBT | 278 ms | 48 ms |
| CLS | 0.004 | 0.001 |
| Transfer | 4.77 MB (83–92 % video) | 4.25 MB |

## 5. Source map (base `5588a517`)

| Section | Component | CSS | Data | Tests asserting markup |
|---|---|---|---|---|
| Hero | `src/HomeHero.tsx` | `hero-media.css` | `hero-assets.json` | hero-review, hero-responsive, hero-lifecycle, media, s2-w2-extra-* |
| About + figures | `Home.tsx` `About()` | `home-reference.css` | CMS `home-intro`; `metrics` const | home-metric-replay, home-reference-motion, home-b2b, cms-editorial, s2-common-audit |
| Solutions | `Home.tsx` `Solutions()` + `ServiceShowcase.tsx` `ServiceCards` | `service-showcase.css`, `home-reference.css` | `pages/info/data.ts`; CMS `service-*` | home-b2b, reference-structure, home-carousel, info-carousel, s2-qa-flows |
| Partners | `Home.tsx` `Partners()` + `PartnersStrip.tsx` | `partners-strip-controls.css`, `home-reference.css` | `partners.ts`, `PartnerLogo.tsx` | partners, home-b2b, home-reference-motion, info-v13 |
| Contact | `Home.tsx` `BusinessContact()` + `Contact.tsx` `ContactForm` | `home-reference.css`, `contact-reference.css`, `form-experience-v16.css` | `company.ts` | home-business-intro, home-b2b, reviewer-flows |
| News | `HomeEditorial.tsx` `HomeNews` | `home-editorial.css` | `editorial-data.ts`, CMS articles | reference-structure, editorial-reference, s2-trace-* |
| Video | `HomeVideoGallery.tsx` | `home-video-gallery.css` | `video-library.ts` | home-video-gallery, home-b2b |
| Footer | `Footer.tsx` (rendered by `App.tsx`) | `footer-reference.css` | `company.ts`, `navigation.ts` | s2-common-audit, s2-qa-flows |
| Header | `Header.tsx` | `styles.css`, `sprint-navigation.css`, `locale-selector.css` | `navigation.ts` | header-reference, header-hover-review, navigation, locale-selector |

**Section order lock:** `tests/reference-structure.mjs:62` expects exactly `['home-hero','section-home-about','section-home-solution','section-home-partners','home-b2b-contact','home-editorial','home-films']`. This already matches the PO order (Hero → About → Solutions → Partners → Contact → News → Video). The blueprint keeps these class names.

**i18n:** a custom JSX runtime translates Vietnamese literals through catalogs (`src/i18n-catalogs/*.json`, explicit name list in `scripts/generate-locales.mjs`). Copy changes need catalog edits, then `npm run generate:locales`; `prebuild` enforces it with `--check`.

**CSS order:** `brand-type.css` → `brand-colors.css` → `styles.css` → `reference-base.css` → `flagshipvisual.css` (main.tsx), then `jobs.css`, `info.css` and `sprint-navigation.css` (App.tsx), then per-component CSS.
