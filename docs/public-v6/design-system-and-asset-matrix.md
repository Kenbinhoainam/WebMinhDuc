# Corporate Blue V6 Design System & Asset Matrix

## 1. Semantic Palette & Tokens (`src/public-tokens.css` & `src/corporate-v6-pages.css`)

Validated against official Minh Đức Vina brand colors (`#09234F` / `#D51F35`) and WCAG AA/AAA text contrast:

| Role | CSS Token | Value | Purpose |
|---|---|---|---|
| **Deep Navy** | `--cb-navy` / `--pub-ink-heading` | `#09234F` | Display headlines, card titles, active pills, dark process/CTA/detail surfaces (`#061838` footer `--cb-navy-deep`) |
| **Corporate Blue** | `--cb-blue-corp` / `--pub-link` | `#103E8D` | Secondary gradients, interactive links, Leadership panels, high-contrast badge ink |
| **Primary Blue** | `--cb-blue-primary` | `#1764C7` | Kicker accents, focus outlines, Education/filter active tabs |
| **Brand Red** | `--cb-red` / `--pub-accent` | `#D51F35` | Primary CTA buttons (`#B3182B` hover `--cb-red-hover`), accent bars, stat `+` `<sup>`, date/highlight accents |
| **Sky Blue** | `--cb-sky` | `#B9DDF5` | Atmospheric radial glow, card medallion rings (`#A7CBEF` `--cb-border-strong`), dark-band divider lines |
| **Ice Blue** | `--cb-ice` / `--pub-surface-blue` | `#EAF5FD` | Hero base sky, `.info-service-customers` band, salary boxes, metric/badge washes |
| **Canvas** | `--cb-canvas` / `--pub-surface-tint` | `#F6FAFE` | Primary body canvas replacing grey surfaces |
| **Body Ink** | `--cb-ink-body` / `--pub-ink-muted` | `#334E68` / `#4A6580` | Body paragraphs and metadata meeting `>= 4.5:1` contrast over `#F6FAFE` & `#EAF5FD` |
| **Hairline Border** | `--cb-border` | `#CFE2F5` | Crisp `1px` borders on metric tiles, partner cards, certificates, FAQs, testimonial quotes, forms |
| **Shadows & Radius** | `--pub-shadow-card` / `--pub-shadow-panel` | `0 6px 20px rgba(9,35,79,.06)` / `0 16px 40px rgba(9,35,79,.14)` | Restrained elevation (`16px`–`18px` card, `12px` tile, `20px` panel, `10px` input) |

---

## 2. Background Layer Architecture & Cascade Order

1. **Hero Atmospheric Stack:** Clean AVIF/WebP architectural backdrops (`public/assets/minhduc-v6/hero-arch-*` & `about-hero-*`, `alt=""`, `aria-hidden="true"`) + layered directional white/ice scrim + lightweight SVG `HeroCurveDivider` (`src/CorporateLayers.tsx`).
2. **Continuous Corporate Rhythm & Inner-Page CSS Sync:** Seamless CSS canvas transitions (`#F6FAFE -> #EEF6FD -> #E6F2FC -> #F6FAFE`), vector SVG layers (`IndustrialSkyline`, `WorldMapDots` with `useId()`), synchronous inner-route `<link rel="stylesheet">` tags, high-priority hero preloads (`hero-arch-*`, `about-hero-*`, `/jobs`, `/education`), and deferred module scripts (`fetchpriority="low"`).
3. **Specificity Isolation:** `.cb-svc-page .info-service-customers` and `.cb-svc-page .info-contact-section` explicitly override legacy `src/info.css` regardless of Vite chunk order.

---

## 3. Asset Governance Register

| Asset / Folder | Purpose & Placement | Format & Resolution | Clearance / Privacy Control | Publication Status |
|---|---|---|---|---|
| `public/assets/minhduc-v6/cert-labor-leasing.webp` | Legal license `02/2026/SBN` card & modal viewer (`#achievements`) | WebP (`569×805`) | Redacted personal DOB, CCCD, issue date & non-canonical phone/email; EXIF stripped | **Published (`DEC-V6-02`)** |
| `public/assets/minhduc-v6/cert-business-registration.webp` | Enterprise Registration Certificate `MST 2400877085` card & modal (`#achievements`) | WebP (`596×842`) | Page 1 only; personal address, capital share, CCCD & legacy phone masked; EXIF stripped | **Published (`DEC-V6-02`)** |
| `public/assets/minhduc-v6/cert-escrow-deposit.webp` | Vietcombank escrow certificate `300.000.000 VNĐ` card & modal (`#achievements`) | WebP (`596×843`) | Masked bank account number, contract number/date & deposit rate; EXIF stripped | **Published (`DEC-V6-02`)** |
| `public/assets/minhduc-r2/leader-{ha-ngoc-trung,duong-thi-luyen,do-thi-thu}.webp` | About Leadership 3-col symmetric grid & Open Letter representative portrait | WebP (`480×600`, EXIF stripped) | Only the 3 PO-cleared executive portraits; studio `#EEF3F8` framing mat (`LOW-08`) applied | **Approved & Published (`DEC-V6-01`, `LOW-08`)** |
| `public/assets/minhduc-v6/hero-arch-{640,768,1024,1376}.{avif,webp}` | Desktop Homepage, inner mastheads & `/education` architectural backdrop | AVIF / WebP | Conceptual AI scene (`alt=""`); decorative `imageCaption` omitted (`DEC-V6-04`) | **Published in prototype** |
| `public/assets/minhduc-v6/hero-arch-mobile-{480,768}.{avif,webp}` | Mobile Homepage architectural backdrop & `/jobs` + `/education` mobile mastheads (`LOW-07`) | AVIF / WebP | Conceptual AI scene (`alt=""`, decorative) | **Published in prototype** |
| `public/assets/minhduc-v6/about-hero-{640,1024,1376}.{avif,webp}` | About Us `#profile` reception backdrop & `/contact` masthead | AVIF / WebP | Conceptual AI scene (`alt=""`, decorative) | **Published in prototype** |
| `public/assets/minhduc-v18/{learning-space,industrial-campus}.webp` | Education & Services Index mastheads, Services & Careers gallery | WebP (`420/640/1024` & `480/960/1600`) | Conceptual / illustrative facility art (`imageCaption` omitted on Services/Partners/Education per `DEC-V6-04`) | **Published in prototype** |
| `public/assets/minhduc-v18/field-team.webp` | Services capabilities, Careers masthead (`"Trao đổi ngoài hiện trường"` real activity caption), AboutTeam | WebP (`420/640/1024`) | Existing audited Minh Đức photography | **Published** |
| `public/assets/editorial/business-team.webp` & `public/assets/minhduc-working-60s.webp` | Vision/Mission, Services capabilities, `college-admissions` comparison, Education `Từ xa` cards | AVIF / WebP | Existing audited editorial & film still assets | **Published** |
| `public/assets/fonts/{be-vietnam-pro,montserrat,inter,roboto}-*.woff2` | Typography families + OFL texts | `.woff2` subsets | **SIL Open Font License 1.1** | **Active self-hosted** |
| `public/assets/minh-duc-logo-transparent.webp` + favicons | Brand lockup (Hero, Header, Footer) & Jobs `MD` card monogram | WebP (`39.7 KB`) + PNG icons / CSS | Official Minh Đức Vina brand mark | **Approved & Published** |
| `public/assets/hero/minhduc-hero-{480p,576p}.mp4` (+ WebM/posters) | Corporate Intro Film & fallback sources (`#about` click-to-load `Modal`) | H.264 / WebM + AVIF poster | PO-approved `132.13s` company video | **Published (click-to-load gated)** |
| **Canonical Contact (`src/company.ts`)** | Hotline & Email (`0364 562 868` / `tel:+84364562868`, `vieclamminhduc2.vpv@gmail.com`) | Structured data + 5 i18n catalogs | Synced with PO decision (legacy phone strings purged) | **Active & Verified** |
| **Partner Logos** (`src/PartnersShowcase.tsx` 12 + `src/PartnersStrip.tsx` 8) | Home/About (`6×2`), Service pages (`4×2` static; deduplicated off `/partners` per `LOW-09`) | Official `.svg` & `.webp` | PO-authorized enterprise partners | **Approved & Published** |
| `about-team.webp`, `contact-team.webp`, `team-flag-salute.webp` | Legacy outdoor photos showing outdated signage | Withheld (`0` active UI uses across `src/`) | Outdated signage hotline | **Strictly Withheld** |
| **Third-Party Reference Editorial Assets** | Layout & typography benchmarks only | Reference only (`0` imported images or headlines) | Prohibited from publication | **Strictly Excluded** |
