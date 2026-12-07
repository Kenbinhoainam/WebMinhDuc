# MinhDucWeb — Corporate Blue V6: Reference Fidelity Matrix (13 PO References & Final Conformance)

**Branch:** `release/pub-v6-cms-v5-1-integrated`  
**Deployed Rollback Base SHA (`PR #73`):** `cca10ef75fe21e2e50fdd40c8685928cf618300e`  
**Policy Alignment:** Direct Official Prototype Release — official targets `https://kenbinhoainam.github.io/WebMinhDuc/` & `/admin-demo/`. Zero separate Hosted Preview.

---

## 1. PO Reference Intake Matrix (13/13 Mapped)

| # | Mapped Route | Business Purpose & Design Focus |
|---|---|---|
| **01** | `/services/labor-supply` | Giới thiệu & cung ứng nhân lực — split hero, 2×2 pain cards, 6-step navy bar, `01–05` benefits, open capability rows |
| **02** | `/services/labor-leasing` | Cho thuê lao động — deduplicated `field-team.webp` capability media, full process & FAQ parity |
| **03** | `/services/recruitment` | Headhunt & lao động tay nghề — `5px` left-accent `.md-ref-fee-highlight` callout card (preserves no `.info-fee-table` & no partner band invariant) |
| **04** | `/services/college-admissions` | Tuyển sinh cao đẳng & đại học — borderless `01–04` roadmap columns + `business-team.webp` study-mode card |
| **05** | `/services/hr-consulting` | Setup tổ chức & phần mềm DN — 5-pillar radial architecture diagram + horizontal 5-medallion setup roadmap |
| **06** | `/jobs?skillLevel=Phổ+thông` | Việc làm lao động phổ thông — full-width blue search banner + white category strip + 2-col sticky sidebar + card grid |
| **07** | `/jobs?skillLevel=Tay+nghề` | Việc làm lao động có tay nghề — differentiated `skillLevel` filter & skill metadata |
| **08** | `/jobs/:slug` | Chi tiết việc làm — Corporate Blue detail hero + `#EAF5FD` benefits card + sticky sidebar |
| **09** | `/careers` | Tuyển dụng nội bộ — `#EAF5FD` internal openings, `4px` blue card bars, 4-medallion process timeline, 4 rails, 11-photo gallery |
| **10** | `/education` | Tuyển sinh (`Từ xa` & `Chính quy`) — full `1240px` card directory + `#dang-ky` architectural medallion + `F05/F06` tabs |
| **11** | `/news` | Tin tức & Hoạt động — 2-col featured split (`Bài chọn lọc` + right 3-item stack) + centered category filters + 3-col archive + long-form `/news/:slug` reader |
| **12** | `/` | Homepage Corporate Blue V6 — transparent-to-glass `80px` Locked Header, daylight `hero-arch`, dual wave, intro video modal, 4 stats, 3-card HR rail, 12 partners, 3/6/3 news, CTA & footer |
| **13** | `/about-us` | Hồ sơ năng lực & Giới thiệu — `#profile`, `#open-letter` (`DEC-V6-01`), `#history`, `#vision-mission`, `#core-values`, `#leadership` (3 cleared leaders), `#partners`, `#achievements` (`DEC-V6-02` 3 redacted certificates + modal), `#activities`, `#business-contact` |

---

## 2. Section Fidelity & Intentional Deviations

- **`INTENTIONAL_APPROVED_DEVIATION` Boundaries:**
  - **Locked Header (All Public Routes):** `80px` desktop height, `7` nav groups / `14` items, `5` flags, Search/Saved icons (`src/Header.tsx`, `src/sprint-navigation.css`, `src/locale-selector.css` untouched vs `cca10ef7`).
  - **Anti-Fabrication Guards:** Omit unverified `"3–7 ngày"` claim on `labor-supply`, omit Gender (`Giới tính`) job filter, preserve `"Tình huống minh họa · Nhân vật giả định"` testimonials & `"Trao đổi khảo sát"` service scope (zero invented pricing/client claims), omit unverified intake countdown `"09/08/2026"` / `"168 chỉ tiêu"` on `/education`, and preserve exact 3 FAQs per service (`tests/s2-b2b-flows.mjs`).
  - **Strict 3-Leader Non-Regression (`PR #73`):** Exclusively render the 3 PO-cleared executives (`Ông Hà Ngọc Trung`, `Bà Dương Thị Luyến`, `Bà Đỗ Thị Thu`) in a symmetric 3-column desktop grid.

---

## 3. Verified Resolution Ledger (`LOW-01`–`LOW-09`, `MED-01`, `MED-02`, `DEC-V6-01`–`05`)

| Item | Scope & Target | Verified Implementation & Quantitative Evidence | Verdict |
|---|---|---|---|
| **LOW-01 – LOW-05** | `college-admissions`, `hr-consulting`, `/jobs`, `/careers`, `/news` | Borderless 4-col roadmap (`borderTopWidth: "0px"`, `boxShadow: "none"`), single left `MD00X` monogram badge + right-aligned `↗` (`maxRightEdgeGap: 0`), `/jobs` mobile FAB spacing (`gapFormToFab: 20px`, `gapBtnToFab: 34px`), aligned `.ed-feature` height (`diff: 1px`) & reduced-motion stack (`[333, 333]`) | **VERIFIED FIXED** |
| **MED-02** | `/about-us` hero stats | Capture harness awaits counter settlement (`10+`, `500+`, `03`, `10.000+`) | **RESOLVED** |
| **DEC-V6-01** | `/about-us#open-letter` | Replaced dashed emblem placeholder with `leader-duong-thi-luyen.webp` (`decV601PortraitLoaded: true`) + typed attribution (`Ông Hà Ngọc Trung — Chủ tịch HĐTV kiêm Giám đốc điều hành`) across 5 locales | **PASS** |
| **DEC-V6-02** | `/about-us#achievements` | Published 3 EXIF-stripped, PII/account-redacted WebP scans (`cert-labor-leasing.webp` `569×805`, `cert-business-registration.webp` `596×842`, `cert-escrow-deposit.webp` `596×843`) + settled interactive `"Xem tài liệu"` `Modal` viewer (`certModalImgOk: true`, `certModalClosed: true`) | **PASS** |
| **DEC-V6-03** | Home & About stats | Kept verified illustrative metrics (`10+`, `500+`, `03`, `10.000+`); removed obsolete warning key (`hasObsoleteStatWarning: false`) | **PASS** |
| **DEC-V6-04** | `/services`, `/partners`, `/education` | Removed decorative `imageCaption` under architectural renders (`mastheadCaptions: 0` on all 3 routes) while retaining `imageAlt` and real activity captions | **PASS** |
| **MED-01 (DEC-V6-05)** | `src/i18n.tsx:44` + Locked CMS | Updated `.language-trigger` `aria-label` (`${localeCodes[locale]} · ${languageLabel[locale]} · ${localeNames[locale]}`) outside Locked `Header.tsx` (`0` Header lines modified) -> **`0` `axe` violations across all 15 Public audits**. Remaining 2 controls live inside Locked CMS `cms-v5/src/**` | **PASS** |
| **LOW-06 (DEC-V6-05)** | `/careers` `390px` mobile | Adjusted mobile `.careers-page` spacing so `.support-launcher` (`fabBottom: 832`) clears `.jobs-filters` (`filterTop: 869`, `gapFabToFilterTop: 37px`, `intersectsFilter: false`) at `y=0` | **PASS** |
| **LOW-07 (DEC-V6-05)** | `/jobs` & `/education` LCP | Switched mobile masthead CSS backdrop to `hero-arch-mobile-480.webp` and added SSR head hero preloads -> `/jobs` Mobile Perf **100** (`LCP 1439ms`, `CLS 0`), `/education` Mobile Perf **97** (`LCP 2636ms`, `CLS 0`) | **PASS** |
| **LOW-08 (DEC-V6-05)** | `/about-us#leadership` | Applied `#EEF3F8` studio framing mat (`rgb(238, 243, 248)`), `border-radius: 14px`, crisp inset border, `object-position: center 12%`, `transform: none` | **PASS** |
| **LOW-09 (DEC-V6-05)** | `/partners` & `/services/hr-consulting` | Added `hidePartners` on `ServiceCustomers` (`duplicatePartnersStripCount: 0`); upgraded `BusinessSetupDiagram` SVG (`viewBox="0 0 348 520"`) and pillar card indents to progressive `[0, 22, 36, 22, 0]` px radial stagger with flush dots (`gapDotCenterToCardLeft: [0,0,0,0,0]`) | **PASS** |
