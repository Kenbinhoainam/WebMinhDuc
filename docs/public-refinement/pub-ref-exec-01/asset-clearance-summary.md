# Asset, Statistics & Branding Clearance Summary (`PUB-FINAL` / `DEC-06..DEC-10`)

- **Stage branch / base:** `feat/pub-ref-exec-01` -> Draft PR `#71` (`release/cms-only-live-20261202`), building on stage-start SHA `92d2468abc382e0c2a12ba4cbe9e44554bc56257`.
- **PO & Privacy decisions:** [`Issue #62#issuecomment-7433944772`](https://github.com/Kenbinhoainam/WebMinhDuc/issues/62#issuecomment-7433944772), [`Issue #62#issuecomment-7434439773`](https://github.com/Kenbinhoainam/WebMinhDuc/issues/62#issuecomment-7434439773), [`Issue #63#issuecomment-7433948476`](https://github.com/Kenbinhoainam/WebMinhDuc/issues/63#issuecomment-7433948476), [`Issue #63#issuecomment-7434442507`](https://github.com/Kenbinhoainam/WebMinhDuc/issues/63#issuecomment-7434442507).

---

## 1. Corporate Statistics Clearance (`PO_CONFIRMED`)

PO confirmed the four public corporate statistics in `#62#issuecomment-7433944772`. All public metric surfaces (`src/HomeAbout.tsx` and `src/pages/info/ServicesPages.tsx`, plus localized catalog entries across `vi/en/zh/ko/ja`) now use these PO-confirmed values and carry explicit `data-claim="po_confirmed"` status markers.

| Metric | Previous unverified figure | PO-confirmed value | Code & localization surfaces | Status & boundary |
| :--- | :--- | :--- | :--- | :--- |
| Kinh nghiệm | `15+` | **`10+` năm** | `HomeAbout.tsx`, `ServicesPages.tsx`, `src/i18n-catalogs/*.json` | **`PO_CONFIRMED`** (not described as independently audited) |
| Doanh nghiệp đồng hành | `80+` | **`500+` doanh nghiệp** | `HomeAbout.tsx`, `ServicesPages.tsx`, `src/i18n-catalogs/*.json` | **`PO_CONFIRMED`** |
| Chi nhánh | `03` | **`03` chi nhánh** | `HomeAbout.tsx` | **`PO_CONFIRMED`** |
| Đối tác & Khách hàng | `1200+` | **`10.000+` Đối tác & Khách hàng** | `HomeAbout.tsx`, `ServicesPages.tsx`, `src/i18n-catalogs/*.json` | **`PO_CONFIRMED`** |

- The obsolete unverified-statistics disclaimer (`.pub-stats-note`) was removed after implementing the PO-confirmed values.
- Required prototype/demo, privacy, and non-submission notices remain intact across header, forms, `/about-us#profile`, and footer.

---

## 2. Canonical Contact Clearance (`PO_CONFIRMED`)

- **Canonical hotline:** `0364 562 868` (`tel:+84364562868`) in `src/company.ts`, reflected across Footer, HomeContact, `/contact`, `/about-us`, policy pages, metadata/JSON-LD, and five-locale catalogs.
- **Canonical email:** `vieclamminhduc2.vpv@gmail.com`.
- **Verification:** `0` occurrences of obsolete numbers (`0818919666`, `081 8919666`) or legacy domain strings (`md668vina`) in `src/` or prerendered `dist/`.
- **Legacy burned-in media limitation:** Existing signage inside `about-team` panorama and existing video frames depicts historical signage strings (`039.234.1000`, legacy domain typography). Per PO rules, original photography and historical footage were not falsified or altered without clearance (`DEC-06`). Details and remediation recommendations remain tracked in [contact-and-asset-audit.md](contact-and-asset-audit.md) and Issue `#63`.

---

## 3. Authorized Partner Showcase Clearance (`PO_CONFIRMED_RIGHTS` vs. Asset Provenance)

PO explicitly confirmed customer/partner permission to display the 12 authorized entries below (`rightsStatus: 'po_confirmed_rights'`). **PO rights confirmation is tracked separately from asset identity/provenance verification** (`assetStatus` in `src/partners.ts`), and no unverified documentary permission claims are made beyond PO's statement in Issue `#62`.

| # | Display entry (`src/partners.ts`) | Rights status | Asset provenance (`assetStatus`) | Local asset(s) rendered (`public/partners/`) | Security & EXIF |
| -: | :--- | :--- | :--- | :--- | :--- |
| 1 | **Merry & Luxshare-ICT** | `po_confirmed_rights` | `verified_official` | `merry.svg` (`1,637 B`), `luxshare.svg` (`18,680 B`) | Clean SVG XML, 0 scripts/external URLs |
| 2 | **Khoa học Kỹ thuật Goertek Vina — Goertek** | `po_confirmed_rights` | `verified_official` | `goertek.webp` (`300×63`, `1,482 B`) | `EXIF = 0` |
| 3 | **Tập đoàn Foxconn — Fuyu Precision** | `po_confirmed_rights` | `verified_official` | `foxconn-official.svg` (`4,391 B`) | Clean SVG XML |
| 4 | **Jinko Solar Việt Nam** | `po_confirmed_rights` | `verified_official` | `jinko-solar.webp` (`146×59`, `2,058 B`) | `EXIF = 0` |
| 5 | **TCL & Tonly Electronics** | `po_confirmed_rights` | `verified_official` | `tcl.svg` (`2,363 B`), `tonly.webp` (`164×54`, `4,016 B`) | Clean SVG XML + `EXIF = 0` WebP |
| 6 | **CTTV** | `po_confirmed_rights` | **`pending_official_logo`** | Safe typographic fallback (`CTTV`, preserved display name) | N/A (`0` unverified logo guessing) |
| 7 | **Pegatron Việt Nam** | `po_confirmed_rights` | `verified_official` | `pegatron.svg` (`2,014 B`) | Clean SVG XML |
| 8 | **Bumjin Electronics — BJ Bumjin** | `po_confirmed_rights` | `verified_official` | `bumjin.webp` (`188×46`, `2,070 B`) | `EXIF = 0` |
| 9 | **Jeil-Tech Vina** | `po_confirmed_rights` | **`pending_official_logo`** | Safe typographic fallback (`Jeil-Tech Vina`) | N/A (`0` unverified logo guessing) |
| 10 | **Tập đoàn GELEX** | `po_confirmed_rights` | `verified_official` | `gelex.webp` (`400×107`, `7,904 B`) | `EXIF = 0` |
| 11 | **Frasers Property Vietnam** | `po_confirmed_rights` | `verified_official` | `frasers-property.svg` (`5,183 B`) | Clean SVG XML |
| 12 | **Ducar** | `po_confirmed_rights` | `verified_official` | `ducar.webp` (`200×95`, `4,824 B`) | `EXIF = 0` |

- **Removed unapproved/superseded entries from active wall:** `SAMSUNG`, `TACU`, `Glovitech`. Five legacy files remaining on disk in `public/partners/` (`foxconn.svg`, `glovitech.webp`, `luxshare.webp`, `samsung.svg`, `tacu.webp`) are **unreferenced** by active UI components (`PartnersGrid.tsx`, `PartnerLogo.tsx`).
- **Remaining logo blocker:** Standalone official graphic logo files for **`CTTV`** and **`Jeil-Tech Vina`** are requested from PO/partners when available; honest typographic fallback remains active in the 6×2 wall with zero fabricated marks.

---

## 4. Photography (`DEC-06`) & Corporate Profile (`DEC-07`)

- **Photography (`DEC-06`):** `MDV-PH-05`, `MDV-PH-06`, current About photography, and candidate office alternatives were inspected privately and presented directly to PO in the private session artifact (`private-po-photo-review.md`). **No new photography publication clearance has been granted (`BLK-CONSENT-01 = PENDING`)**, and no private photo binary or private folder URL/file ID was added to Git. The public About panorama continues using the existing authorized fallback (`about-team`, enriched with responsive `720w` AVIF/WebP variants, `EXIF = 0`).
- **Editorial News photo distinctness:** Swapped 3 homepage cards in `src/editorial-data.ts` to use distinct existing authorized local scenes (`event-hall.webp`, `industrial-campus.webp`, `recruitment-field.webp`), avoiding visual repetition across the 7 homepage news cards.
- **Corporate Profile (`DEC-07`):** Structured Web Profile at `/about-us#profile` is approved as primary; `/e-brochure` cleanly redirects (`<meta http-equiv="refresh">` + router redirect) to `/about-us#profile`. The original 13-page capability PDF is **not published**. See [ebrochure-and-profile-audit.md](ebrochure-and-profile-audit.md).

---

## 5. Privacy & Issue `#63` Status (`DEC-08`)

- Issue `#63` remains **OPEN** (`DEC-08`) pending separate-scope legacy media cleanup and Drive admin permission verification.
- See [privacy-audit-issue-63.md](privacy-audit-issue-63.md) for the complete privacy firewall verification and CMS V5.1 preflight checklist.
