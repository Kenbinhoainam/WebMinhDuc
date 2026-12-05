# Partner Logo, Authentic Photography & Claim Clearance Summary (`PUB-REF-EXEC-01`)

- **Verified Code SHA:** `283cc0d7e72a9146dd8b4f708e1e9dca750cc828`
- **Scope:** Partner logo identity/usage-rights resolution (`§2`), official company photography review (`§3`), sanitized derivative inventory, and consolidated **5-Item PO Release Blocker Decision Batch (`§7`)**.
- **Privacy Compliance:** Zero restricted source links, folder/file IDs, raw internal filenames, or personal names appear in this document or repository history.

---

## 1. Partner Logo Identity & Usage-Rights Clearance Matrix (`BLK-LOGO-01`)

PO has **already authorized publishing the supplied 12-entry partner list**; do **not** ask PO to re-approve the list. Official brand-owner marks require verifiable trademark usage rights and exact entity disambiguation:

| # | Supplied List Entry | Preview Tile (`src/partners.ts`) | Verified Legal Entity / Corporate Group | Identity Status | Official Asset Usage Rights | Implementation & PO Action |
| ---: | --- | --- | --- | --- | --- | --- |
| 1 | `Merry/Luxshare` | `Merry & Luxshare` — `Merry & Luxshare (Vietnam) Co., Ltd.` | Registered JV (`Công ty TNHH Merry & Luxshare (Việt Nam)`, VSIP Bắc Ninh / Hải Phòng) between Merry Electronics & Luxshare-ICT | **VERIFIED (JV)** | **No open license** (existing `luxshare.svg` represents Luxshare-ICT alone, not the JV, and lacks third-party web license) | Typographic wordmark; no PO re-approval needed (supply JV SVG + permission only if graphic mark desired) |
| 2 | `Goertek` | `Goertek` — `Khoa học Kỹ thuật Goertek Vina` | Công ty TNHH Khoa học Kỹ thuật Goertek Vina (Quế Võ & Nam Sơn – Hạp Lĩnh IPs, Bắc Ninh; Goertek Inc.) | **VERIFIED** | **No open commercial license** (brand guidelines restrict third-party trademark display without written consent) | Typographic wordmark; authorized |
| 3 | `Foxconn/Fuyu` | `Foxconn` — `Fuyu Precision Component Co., Ltd.` | Công ty TNHH Công nghệ Chính xác Fuyu (Quang Châu & Vân Trung IPs, Bắc Giang; Hon Hai / Foxconn subsidiary) | **VERIFIED (Subsidiary)** | **No open commercial license** (`public/partners/foxconn.svg` is a legacy transparent white header capture lacking third-party license) | Typographic wordmark with exact subsidiary subline; authorized |
| 4 | `Jinko Solar` | `Jinko Solar` — `Jinko Solar Việt Nam` | Jinko Solar (Vietnam) Industries Co., Ltd. (Sông Khoai IP, Quảng Ninh; JinkoSolar Holding) | **VERIFIED** | **No open commercial license** (brand kit restricted to press/approved partners) | Typographic wordmark; authorized |
| 5 | `TCL/Tonly` | `TCL · Tonly` — `Tonly Electronics Technology Vietnam` | Công ty TNHH Kỹ thuật Điện tử Tonly Việt Nam (Đông Mai IP, Quảng Ninh; TCL Technology / Tonly ODM ecosystem) | **VERIFIED (ODM Affiliate)** | **No open commercial license** (written trademark consent required) | Combined `TCL · Tonly` typographic mark resolving group + local factory; authorized |
| 6 | `CTTV` | `CTTV` | Ambiguous acronym in Northern Vietnam industrial context; not verified | **UNRESOLVED (DO NOT GUESS)** | **UNRESOLVED** | **Safe text mark only** — requires **PO clarification of exact legal entity (`BLK-LOGO-01`)** |
| 7 | `Pegatron` | `Pegatron` — `Công ty TNHH Pegatron Việt Nam` | Công ty TNHH Pegatron Việt Nam (Deep C / Đình Vũ – Cát Hải IP, Hải Phòng; Pegatron Corp.) | **VERIFIED** | **No open commercial license** | Typographic wordmark; authorized |
| 8 | `BJ Bumjin` | `BJ Bumjin` — `Bumjin Electronics Vina Co., Ltd.` | Công ty TNHH Bumjin Electronics Vina (Đông Mai IP, Quảng Ninh; distinct from `BJ Tech Vina Co., Ltd.` in Bắc Ninh) | **VERIFIED (Distinguished)** | **No open commercial license** | Typographic wordmark pinning Đông Mai facility; authorized |
| 9 | `Jeil-Tech Vina` | `Jeil-Tech Vina` — `Co., Ltd.` | Jeil-Tech Vina Co., Ltd. (parent GLOVITECH, Bắc Ninh) | **VERIFIED** | **No open commercial license** (legacy text/raster placeholder only) | Typographic wordmark; authorized |
| 10 | `Gelex` | `Gelex` — `Tập đoàn Gelex` | Công ty Cổ phần Tập đoàn GELEX (industrial, electrical equipment & industrial-park group) | **VERIFIED** | **No open commercial license** | Typographic wordmark; authorized |
| 11 | `Frasers Property` | `Frasers Property` — `Vietnam` | Frasers Property Vietnam (industrial park & commercial real-estate developer/partner ecosystem) | **VERIFIED (IP Developer)** | **No open commercial license** | Typographic wordmark; authorized |
| 12 | `Ducar` | `Ducar` | Multiple unrelated regional/global brands share spelling; not verified | **UNRESOLVED (DO NOT GUESS)** | **UNRESOLVED** | **Safe text mark only** — requires **PO clarification of exact legal entity (`BLK-LOGO-01`)** |

- **Design & Compliance Rationale (`src/PartnersGrid.tsx`):** [`src/partners.ts`](../../../src/partners.ts) keeps `verified: false` and `logo: undefined` on all 12 entries so [`PartnersGrid.tsx`](../../../src/PartnersGrid.tsx) renders uniform, high-contrast Inter typographic tiles with `0` unpermitted vector scrapes, `0` guessed identities, and `0` `<img>` layout shifts.

---

## 2. Official Company Photography Review (`BLK-CONSENT-01`)

Selected assets mapped from the company's private asset library were inspected strictly offline (outside Git). Private shared-drive access does **not** establish public web publication consent:

| Sanitized ID | Dimensions & Format | Visual Assessment | Publication Blockers & Privacy Constraints | Preview Disposition |
| --- | --- | --- | --- | --- |
| **`MDV-PH-05`** *(+ sibling **`MDV-PH-06`**)* | `2560×1196` | **Distinct 16-person full corporate team** posing in Minh Đức polo uniforms beneath illuminated blue/yellow office fascia (`MINH ĐỨC VINA — Khu đô thị phía Tây - Xã Lạng Giang - Bắc Ninh`). Mild phone/AI denoising at native pixel level (should not be artificially sharpened). **Noticeably distinct from the 8-person flag photo currently published on Live.** | (1) `0` signed staff portrait/publicity consent forms in shared folder (**`BLK-CONSENT-01`**); (2) Physical fascia prints hotline **`039.234.1000`**, conflicting with `081 8919666` in `src/company.ts` (**`BLK-CONTACT-01`**) | **HELD OUT OF GIT** — Keep existing Live `about-team.webp` (`50% 18%` crop) on Preview; private side-by-side comparison board held locally outside Git |
| **`MDV-PH-01`** | `2560×1920` | Authentic outdoor candidate mobilization / industrial-park road arrival scene | (1) Identifiable candidate faces without signed releases (**`BLK-CONSENT-01`**); (2) Visible third-party **`YADEA`** building signage on upper-right edge requires left-shifted crop + third-party facade check | **HELD OUT OF GIT** (`BLK-CONSENT-01`) |
| **`MDV-PH-03`**, **`MDV-PH-04`** | `2560×1920` | Inside client factory canteen / onboarding mealtime with workers in uniform | (1) Many identifiable faces (**`BLK-CONSENT-01`**); (2) Visible client-premise & catering brand signage (`OURHOME`, bilingual Korean/Vietnamese posters) requires written client-premise publication authorization | **HELD OUT OF GIT** (`BLK-CONSENT-01`) |
| **`MDV-PH-11`** | `2560×1920` | Office consultation / meeting table before `MINH ĐỨC VINA` wall emblem | Identifiable staff portraits without signed releases (**`BLK-CONSENT-01`**) | **HELD OUT OF GIT** (`BLK-CONSENT-01`) |

- **Folder Audit Result:** Inspection of the private photography store confirmed **`0` signed model/employee consent forms** and **`0` written client-premise waivers**. No unapproved photos were committed to Git or pushed to Cloudflare Preview.

---

## 3. Public Preview Media Inventory (`public/assets/minhduc-pub/`)

- **56/56 responsive AVIF + WebP derivatives** (`2,235,883 B` total) tracked in [`src/pub-media-manifest.json`](../../../src/pub-media-manifest.json) were generated strictly from already-authorized Live baseline assets with Pillow `exif=b''` (**`exif_len = 0` on 56/56 files**), adding `1320w` desktop panorama (`about-team-1320.avif` `81,231 B`), `420w` mobile/card rungs (`6,889–13,626 B` AVIF), and retuned `640w` targets (`about-team-640.avif` `20,853 B`).
- [`src/media-manifest.json`](../../../src/media-manifest.json) was pruned from **53 → 25 keys** by removing 27 unused legacy reference-mirror keys and 1 unused `/WebMinhDuc/assets/minh-duc-about.webp` key (`0` template/external mirror assets remain).

---

## 4. Single Concise PO Release Blocker Decision Batch (`§7`)

The Preview build is technically ready for visual & functional sign-off at the PO Preview Gate. Before promoting from Preview to Production Live (`release`), PO decision is requested **only** on these 5 items (do **not** re-approve the already-authorized 12-partner publication list):

1. **`BLK-STAT-01` — Four Corporate Statistics:** Verify factual values or supply replacements for **`10+`** (years experience), **`500+`** (partner enterprises), **`03`** (branches), and **`10.000+`** (partners & customers) before removing the visible localized disclaimer (`.pub-stats-note` & `data-claim="unverified"`).
2. **`BLK-CONSENT-01` — Authentic Photography Publication Clearance:** Supply signed employee/candidate portrait & client-premise publication authorization for **`MDV-PH-05`** (priority documentary About panorama) and, if desired for service/news slots, **`MDV-PH-01`**, **`MDV-PH-03`**, **`MDV-PH-04`**, and **`MDV-PH-11`**.
3. **`BLK-LOGO-01` — Unresolved Partner Identities (`CTTV`, `Ducar`) & Optional Logo Kits:** Clarify the exact legal company names for **`CTTV`** and **`Ducar`** only; optionally supply official brand-owner graphic logo files + written permissions if graphic marks are preferred over the uniform typographic tiles for the authorized 12-partner showcase.
4. **`BLK-CONTACT-01` — Verified Hotline & Official Public Email:** Reconcile canonical corporate hotline (**`081 8919666`** currently in `src/company.ts` vs **`039.234.1000`** pictured on office signage) and confirm official public email (**`vieclamminhduc2.vpv@gmail.com`** vs an official corporate-domain inbox).
5. **`BLK-PRIVACY-63` — E-Brochure Privacy Review ([Issue #63](https://github.com/Kenbinhoainam/WebMinhDuc/issues/63)):** Complete PO privacy clearance of `/about-us#profile` e-brochure content/media (identifiable staff and leadership portraits, corporate disclosures, partner references) under active tracker #63.
