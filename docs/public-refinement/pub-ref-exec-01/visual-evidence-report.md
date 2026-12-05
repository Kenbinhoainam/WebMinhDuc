# Visual & Cross-Viewport Evidence Report (`PUB-FINAL`)

- **Capture Method:** Headless Chromium (`playwright-core`) against the latest `npm run build` output (`http://127.0.0.1:4173/WebMinhDuc/`), using `behavior: 'instant'` section scrolling on mobile to exercise real viewport reveals (`MotionReveal` / `RevealFrame` / `content-visibility: auto`).
- **Metadata Hygiene:** `28/28` WebP captures in `docs/public-refinement/pub-ref-exec-01/evidence/` were re-encoded without metadata (`EXIF = 0`, `ICC = 0`) and verified pixel-by-pixel via visual inspection. All legacy `283cc0d7` `preview-*.webp` files were removed.
- **Viewport Overflow Check (`1920`, `1440`, `1024`, `768`, `390`, `375`):** `0` horizontal overflows (`scrollWidth === clientWidth`) and `0` broken images across all checked viewports and localized routes (`/`, `/en`, `/zh`, `/ko`, `/ja`, `/about-us#profile`, `/partners`, `/services`, `/contact`, `/jobs`, `/news`, `/admin-demo`).

---

## 1. Desktop & Responsive (`1440px`, `1024px`, `768px`) Visual Inventory

| Capture | Dimensions | Size | Verified visual state |
| :--- | :--- | ---: | :--- |
| [pub-1440-hero.webp](evidence/pub-1440-hero.webp) | `1440×900` | `63,164 B` | Transparent desktop header overlay on 16:9 poster (`0` overlap), bottom band H1, 4 timestamp chapter pills, dual CTAs |
| [pub-1440-about.webp](evidence/pub-1440-about.webp) | `1440×900` | `99,372 B` | Settled PO stats (`10+`, `500+`, `03`, `10.000+`), 2.25:1 documentary panorama (`about-team`), obsolete unverified disclaimer removed |
| [pub-1440-services.webp](evidence/pub-1440-services.webp) | `1440×900` | `73,938 B` | Crisp service showcase cards with strengthened bottom scrim contrast |
| [pub-1440-services-hover.webp](evidence/pub-1440-services-hover.webp) | `1440×900` | `70,354 B` | Hover state revealing navy detail overlay + `Khám phá giải pháp` CTA on first service card |
| [pub-1440-partners.webp](evidence/pub-1440-partners.webp) | `1440×738` | `38,166 B` | `6×2` static logo wall: 10 verified official logo tiles + 2 honest safe text tiles (`CTTV`, `Jeil-Tech Vina`); 0 broken `<img>` |
| [pub-1440-partners-page.webp](evidence/pub-1440-partners-page.webp) | `1440×900` | `77,408 B` | Dedicated `/partners` subpage with masthead + clean enterprise partner presentation |
| [pub-1440-contact-f02.webp](evidence/pub-1440-contact-f02.webp) | `1440×1128` | `82,350 B` | Two-column desktop layout: canonical hotline `0364 562 868`, `vieclamminhduc2.vpv@gmail.com`, default F02 form (`3` clean siblings) |
| [pub-1440-contact-f01.webp](evidence/pub-1440-contact-f01.webp) | `1440×1477` | `93,580 B` | Switched F01 staffing mode (`Gửi nhu cầu nhân lực`) showing extended factory shift/quantity/role fields |
| [pub-1440-contact-receipt.webp](evidence/pub-1440-contact-receipt.webp) | `1440×1053` | `83,368 B` | Interactive F02 session-only submission receipt (`DEMO-0001`) |
| [pub-1440-news.webp](evidence/pub-1440-news.webp) | `1440×1176` | `125,724 B` | Asymmetric 3/6/3 grid; 7 distinct local editorial thumbnails (`event-hall`, `industrial-campus`, `recruitment-field`, etc.) |
| [pub-1440-video.webp](evidence/pub-1440-video.webp) | `1440×969` | `62,860 B` | 50/50 stage & playlist grid (`align-items: start`, zero dead flex gap) |
| [pub-1440-video-modal.webp](evidence/pub-1440-video-modal.webp) | `1440×900` | `44,648 B` | Accessible `<dialog>` player modal with close control and `<video controls>` |
| [pub-1440-footer.webp](evidence/pub-1440-footer.webp) | `1440×432` | `45,636 B` | Compact navy footer (`432px`), Tax ID `2400877085`, 3 offices, canonical phone/email, subscribe & policy links |
| [pub-1440-inner-about.webp](evidence/pub-1440-inner-about.webp) | `1440×900` | `51,948 B` | `/about-us#profile` structured Web Profile (`Hồ sơ năng lực`, Vision/Mission/Core Values, 4 metric summary items, 0 PDF embed) |
| [pub-1440-inner-article.webp](evidence/pub-1440-inner-article.webp) | `1440×900` | `73,516 B` | `/news/chon-cong-viec-phu-hop` article `H1` (`1.22` line-height diacritic clearance) + sidebar rails |
| [pub-1440-admin-demo.webp](evidence/pub-1440-admin-demo.webp) | `1440×900` | `58,898 B` | `/admin-demo` CMS V5 workspace isolated from public `.site-header` and styled strictly in `Roboto` |
| [pub-1024-hero.webp](evidence/pub-1024-hero.webp) | `1024×768` | `73,444 B` | Tablet landscape sticky header + hero without pre-hydration vertical jump (verified critical-CSS `@media(max-width:1279px)` fix) |
| [pub-768-hero.webp](evidence/pub-768-hero.webp) | `768×1024` | `56,418 B` | Portrait tablet header (`80px`) and clean hero framing |

---

## 2. Mobile (`390×844`) Visual Inventory

| Capture | Dimensions | Size | Verified visual state |
| :--- | :--- | ---: | :--- |
| [pub-390-hero.webp](evidence/pub-390-hero.webp) | `390×844` | `28,766 B` | Compact `72px` header row + hero framing + stacked CTAs without overflow |
| [pub-390-about.webp](evidence/pub-390-about.webp) | `390×844` | `54,024 B` | Mobile intro copy, statutory compliance bullets, and Web Profile CTA |
| [pub-390-about-panorama.webp](evidence/pub-390-about-panorama.webp) | `390×844` | `47,766 B` | Panorama (`about-team-720`) cleanly framed above 2×2 metric cards |
| [pub-390-about-stats.webp](evidence/pub-390-about-stats.webp) | `390×844` | `38,008 B` | Settled `10+`, `500+`, `03`, `10.000+` metrics in mobile `2×2` grid |
| [pub-390-services.webp](evidence/pub-390-services.webp) | `390×844` | `25,860 B` | Touch carousel strip with visible card peek, arrows, and pause button |
| [pub-390-partners.webp](evidence/pub-390-partners.webp) | `390×844` | `28,090 B` | Clean `2×6` mobile partner grid (`Merry & Luxshare`, `Goertek`, `Foxconn`, `Jinko Solar`, `TCL & Tonly`, `CTTV`, `Pegatron`, `BJ Bumjin`, `Jeil-Tech Vina`, `GELEX` visible) |
| [pub-390-contact.webp](evidence/pub-390-contact.webp) | `390×844` | `34,668 B` | Form-first mobile contact layout with side-by-side `.form-mode` toggle pills (`<= 1023px`) |
| [pub-390-news.webp](evidence/pub-390-news.webp) | `390×844` | `37,560 B` | `Tin nổi bật` promoted above compact horizontal mobile rows (`Một bản yêu cầu nhân lực...`) |
| [pub-390-video.webp](evidence/pub-390-video.webp) | `390×844` | `31,848 B` | 16:9 poster player + compact playlist cards stacked below |
| [pub-390-footer.webp](evidence/pub-390-footer.webp) | `390×927` | `41,692 B` | Complete mobile footer (`footer` outside `content-visibility: auto`): 2-column link lists, 3 offices, `0364 562 868`, `vieclamminhduc2.vpv@gmail.com` |
