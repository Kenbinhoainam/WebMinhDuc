# Hosted Preview Visual Evidence & Whole-Page Review (`PUB-REF-EXEC-01`)

- **Verified Code SHA (`feat/pub-ref-exec-01`):** `283cc0d7e72a9146dd8b4f708e1e9dca750cc828`
- **Revision-Pinned Hosted Preview URL (`noindex`):** https://20575fc8-webminhduc.keybinhoainam.workers.dev/
- **Cloudflare Deployment UUID / Workers Build:** `20575fc8-e84f-44c7-8f1e-643b5bef1f14` / `e2cb6344-6349-4c68-8738-462da50f38a4`
- **Deterministic `preview-dist.tar` SHA-256 (`CI Preview Gate` run `47474782545`):** `51a53a4b4fec0638e4b07dba17a51ffb57e5571e81980697563ef0a267e78508`
- **Hosted Artifact Metadata:** All **29** WebP screenshots were captured in Chromium (`145.0.7632.6`) directly from `https://20575fc8-webminhduc.keybinhoainam.workers.dev/` and stripped of all EXIF metadata (`exif=0` verified across 29/29 files).

---

## 1. Capture Methodology & Visual Hygiene

1. **Desktop Full-Page Captures (`1440`, `1920`):** Captured by scrolling strictly downward in `no-preference` motion mode so bidirectional `[data-reveal-frame]` blocks settled into visible state and the `#about` `4000ms` `expo-out` stat counter finished (`10+`, `500+`, `03`, `10.000+`), with `.site-header`/floating support tools rendered once at `y=0` and hidden on scrolled overlap slices before stitching.
2. **Mobile Full-Page Captures (`390`, `375`):** Captured via native Playwright `fullPage: true` under `reducedMotion: 'reduce'` (eager-loading lazy images and settling stat counters to `10+`, `500+`, `03`, `10.000+`) so every vertical band displays cleanly without slice seams.
3. **Individual Section Captures (`1440`, `390`):** Dedicated Header & Hero states (`01a`..`01c`), open Video dialog (`07b`), and inner-page typography checks (`09a`, `09b`) keep `.site-header` active. Non-header section element crops (`02a`..`08`, `390-02`..`390-08`) temporarily hide `.site-header`, `.support-tools`, `.floating-tools`, and off-screen `fixed` `.skip-link` (`top: -100px`) solely during capture so fixed controls never overlap section bounds.
4. **Private Comparisons Held Locally (Out of Git):** Third-party external reference screenshots and the local comparison sheet matching private company photographs are excluded from the repository per privacy and third-party rights controls.

---

## 2. Sanitized Hosted Visual Evidence Index (29 WebP Artifacts)

### A. Full Homepage Captures (Desktop & Mobile)

| Artifact | Viewport | Dimensions | Bytes | EXIF | Preview Notes |
| --- | --- | --- | ---: | ---: | --- |
| [preview-1440-full.webp](evidence/preview-1440-full.webp) | Desktop `1440` | `1440×7635` | `651,342 B` | `0` | Complete 7-section flow + compact navy footer (`9+`/`462+` mid-tick in top slice; settled `10+` verified in `02a`) |
| [preview-1920-full.webp](evidence/preview-1920-full.webp) | Desktop `1920` | `1920×7848` | `709,662 B` | `0` | Wide container (`1320px` rhythm), settled `10+ / 500+ / 03 / 10.000+` metrics |
| [preview-390-full.webp](evidence/preview-390-full.webp) | Mobile `390` | `390×9975` | `409,252 B` | `0` | Native `fullPage`, `0` clipped headings, `Tin nổi bật` ordered first in News |
| [preview-375-full.webp](evidence/preview-375-full.webp) | Mobile `375` | `375×10013` | `403,018 B` | `0` | Native `fullPage` narrow mobile width check (`0` overflow, balanced button stacking) |

### B. Individual Section, State & Inner-Page Captures

| Group | Artifact | Dimensions | Bytes | Verified Visual State |
| --- | --- | --- | ---: | --- |
| **Header & Hero** | [preview-1440-01a-hero-poster.webp](evidence/preview-1440-01a-hero-poster.webp) | `1440×900` | `70,634 B` | Transparent desktop header overlaid on 16:9 poster (`hero-poster-1024`) + chapter pills & dual CTAs |
| **Header & Hero** | [preview-1440-01b-hero-endcard.webp](evidence/preview-1440-01b-hero-endcard.webp) | `1440×900` | `97,570 B` | Light architectural endcard (`data-show-brand`), dark-blue header nav transition, logo + slogan + 2 CTAs + replay toggle |
| **Header & Hero** | [preview-1440-01c-header-scrolled.webp](evidence/preview-1440-01c-header-scrolled.webp) | `1440×900` | `156,446 B` | Frosted light-glass scrolled header over `#about` top (`80px` desktop header locked) |
| **Header & Hero** | [preview-390-01-hero.webp](evidence/preview-390-01-hero.webp) | `390×844` | `39,466 B` | Mobile `72px` header row + unobstructed 16:9 Hero media + CTAs |
| **About & Stats** | [preview-1440-02a-about.webp](evidence/preview-1440-02a-about.webp) | `1440×896` | `156,252 B` | Documentary panorama (`50% 18%` crop), 3 compliance pills, dual actions, settled `10+ / 500+ / 03 / 10.000+` + visible `.pub-stats-note` disclaimer |
| **About & Stats** | [preview-1440-02b-about-stat-hover.webp](evidence/preview-1440-02b-about-stat-hover.webp) | `1296×163` | `20,796 B` | Desktop hover on stat card 1 reveals office backdrop scrim + crisp white `10+` typography |
| **About & Stats** | [preview-390-02-about.webp](evidence/preview-390-02-about.webp) | `390×1176` | `77,124 B` | Mobile `4:3` panorama + horizontal touch stat rail with permanent photo scrim + disclaimer |
| **Services** | [preview-1440-03a-services-default.webp](evidence/preview-1440-03a-services-default.webp) | `1440×1395` | `130,456 B` | 3-up tall card carousel + Prev/Next controls + Play/Pause button + 3-pillar Worker strip |
| **Services** | [preview-1440-03b-services-hover.webp](evidence/preview-1440-03b-services-hover.webp) | `1296×501` | `70,052 B` | Hover state on Card 1 showing `#0d2147` navy scrim, detailed summary, red CTA pill |
| **Services** | [preview-1440-03c-services-focus.webp](evidence/preview-1440-03c-services-focus.webp) | `1296×501` | `60,734 B` | Keyboard `Tab` `:focus-visible` ring + navy overlay expansion on Card 2 (`Cho thuê lao động`) |
| **Services** | [preview-390-03-services.webp](evidence/preview-390-03-services.webp) | `390×1665` | `54,822 B` | Mobile `1.3`-card carousel strip + stacked Worker CTA & pillars |
| **Partners** | [preview-1440-04-partners.webp](evidence/preview-1440-04-partners.webp) | `1440×739` | `43,042 B` | Clean `6×2` white tile grid with resolved corporate naming (`Merry & Luxshare`, `Foxconn / Fuyu`, `TCL · Tonly`, `BJ Bumjin`, `CTTV`, `Ducar`) |
| **Partners** | [preview-390-04-partners.webp](evidence/preview-390-04-partners.webp) | `390×904` | `23,970 B` | Mobile `2×6` symmetric tile grid without marquee distraction |
| **Contact** | [preview-1440-05a-contact-f02.webp](evidence/preview-1440-05a-contact-f02.webp) | `1440×1110` | `83,208 B` | Default `F02` general inquiry form anchored cleanly beside navy contact panel (`081 8919666`, email, office) |
| **Contact** | [preview-1440-05b-contact-f01.webp](evidence/preview-1440-05b-contact-f01.webp) | `1440×1443` | `91,844 B` | Switched `F01` enterprise staffing mode expanding factory shift/quantity/role fields |
| **Contact** | [preview-390-05-contact-f02.webp](evidence/preview-390-05-contact-f02.webp) | `390×1547` | `51,330 B` | Single-column mobile dark gradient panel + rounded white form sheet |
| **News** | [preview-1440-06-news.webp](evidence/preview-1440-06-news.webp) | `1440×1176` | `119,068 B` | Asymmetric 3-column grid (2 enterprise cards / tall featured overlay card / 4 compact worker & HR cards) |
| **News** | [preview-390-06-news.webp](evidence/preview-390-06-news.webp) | `390×2070` | `107,456 B` | `Tin nổi bật` elevated first (`order: -1`) above `Dành cho doanh nghiệp` and `Người lao động` list |
| **Video** | [preview-1440-07a-video.webp](evidence/preview-1440-07a-video.webp) | `1440×1047` | `70,908 B` | 50/50 stage & playlist card grid with duration badges (`2:12`, `0:18`, `0:12`, `0:16`, `0:23`) |
| **Video** | [preview-1440-07b-video-modal.webp](evidence/preview-1440-07b-video-modal.webp) | `1440×900` | `47,986 B` | Accessible `<dialog>` player modal with focus-trapped close control, native `<video controls>`, and file link |
| **Video** | [preview-390-07-video.webp](evidence/preview-390-07-video.webp) | `390×1221` | `53,774 B` | Single-column video player poster + stacked playlist items |
| **Footer** | [preview-1440-08-footer.webp](evidence/preview-1440-08-footer.webp) | `1440×432` | `46,886 B` | 5-column `#0b2a66`/`#0d2147` compact footer (`432px <= 440px`), tax ID, offices, direct contact, subscribe CTA |
| **Footer** | [preview-390-08-footer.webp](evidence/preview-390-08-footer.webp) | `390×928` | `43,602 B` | Structured mobile 2-column exploration/services links + offices & direct contact (`928px <= 960px`) |
| **Inner Typography** | [preview-1440-09a-inner-about.webp](evidence/preview-1440-09a-inner-about.webp) | `1440×900` | `119,036 B` | `/about-us` masthead + scoped `Inter` `H2` (`Hồ sơ năng lực`, `line-height: 1.22`, clear stacked diacritics) |
| **Inner Typography** | [preview-1440-09b-inner-article.webp](evidence/preview-1440-09b-inner-article.webp) | `1440×900` | `81,244 B` | `/news/chon-cong-viec-phu-hop` article `H1` (`1.22` line-height, `-0.02em` tracking) + sidebar rails |

---

## 3. Whole-Page Editorial & Visual Quality Review (`283cc0d7`)

1. **Composition & Section Rhythm:** Alternating `#f6faff` / `#ffffff` / `#eaf4ff` surfaces with a dark navy anchor at `#business-contact` and `footer.pub-footer` establishes clear visual pacing across all `7,635px` (`1440`) and `9,975px` (`390`). Section spacing, hairline dividers, and consistent `18px–20px` card radii hold together cleanly from `1920px` down to `375px`.
2. **Typography & Diacritic Legibility:** Homepage display/body typography renders in `Inter` with balanced weight contrast (`800` section headings vs `500/400` prose and `700` uppercase crimson eyebrows). Scoped inner-page rules in [`src/public-tokens.css`](../../../src/public-tokens.css#L261-L299) prevent upper acute/hook diacritics (`Đ`, `Ứ`, `Ể`, `Ồ`) on `/about-us` and `/news/...` from crowding previous lines.
3. **Remediated Visual Fixes Confirmed in `283cc0d7`:**
   - **Partner Tile Naming (`preview-1440-04-partners.webp`):** Uniform 6×2 typography with resolved subsidiary/JV context (`Merry & Luxshare`, `Foxconn / Fuyu`, `TCL · Tonly`, `BJ Bumjin`) removes awkward hyphen wrapping and eliminates unverified graphic logos.
   - **Mobile News Lead Ordering (`preview-390-06-news.webp`):** `order: -1` promotes `Tin nổi bật` cleanly above enterprise articles on narrow viewports.
   - **About Panorama Framing (`preview-1440-02a-about.webp`):** Raising `object-position` from `50% 34%` to `50% 18%` recovered most of the `CÔNG TY TNHH NHÂN LỰC` signage without pushing staff faces beneath the overlapping stat cards; note an inherent `2.80:1` (`max-height: 472px`) vs `2.14:1` source aspect trade-off still causes the top edge of the blue fascia letters to brush the upper border.
4. **Honest Image-Quality & Duplication Observations (Pending PO Release Blockers):**
   - **Center Lead News Image (`preview-1440-06-news.webp`):** The lead story vertical crop (`636×563`) relies on a video-derived frame grab that shows visible encoding softness compared with crisp `1320w`/`1024w` derivatives elsewhere.
   - **About vs. News Image Reuse:** Both `#about` and the top-left `Dành cho doanh nghiệp` News card currently share `about-team.webp` (`8`-person office photo) until `BLK-CONSENT-01` clearance authorizes replacing the About panorama with `MDV-PH-05` (`16`-person team photo).
