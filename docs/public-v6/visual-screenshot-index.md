# Visual Screenshot & Reference Index — Corporate Blue V6 + Hardened CMS V5.1

> **Path Hygiene Note:** High-resolution browser screenshots and quantitative QA JSON bundles are generated outside the public git repository in local QA storage and linked via route/viewport matrices below so `scripts/governance/check-docs.py` verifies `0` broken repository paths and zero local workstation paths are exposed.

---

## Route-to-Reference & Coverage Matrix

| # | Route & Purpose | Mapped PO Reference | Key Visual & Functional Verification Targets |
|---|---|---|---|
| **1** | `/` — Homepage Corporate Blue V6 | Ref 12 (Homepage) | `80px` transparent-to-glass Locked Header, daylight `hero-arch`, dual wave, intro video modal, 4 stats (`10+`, `500+`, `03`, `10.000+`), 3-card HR rail, 12 partners, 3/6/3 news, `0364 562 868` CTA & footer |
| **2** | `/about-us` — Hồ sơ năng lực & Giới thiệu | Ref 13 (About Us) | `about-hero` reception backdrop, settled 4 stats, Open Letter representative portrait & signature (`DEC-V6-01`), 4 timelines, 2×2 Vision/Mission, 5 values, 3 cleared leaders (`LOW-08` studio mat), 12 partners, 3 redacted certificates + `"Xem tài liệu"` modal (`DEC-V6-02`), `#business-contact` |
| **3** | `/services` — All Services Overview | Corporate Blue V6 Grid | Consistent Corporate Blue hero (without decorative caption per `DEC-V6-04`), 4 stat cards, 5 service cards & consult CTA |
| **4** | `/services/labor-supply` — Giới thiệu & cung ứng nhân lực | Ref 01 | Split hero, 2×2 pain cards, 6-step navy bar, `01–05` benefits, open capability rows + `0364 562 868`, 4×2 partners, 3 FAQs |
| **5** | `/services/labor-leasing` — Cho thuê lao động | Ref 02 | Deduplicated `field-team.webp` capability media, full process & FAQ parity |
| **6** | `/services/recruitment` — Headhunt & lao động tay nghề | Ref 03 | `5px` left-accent `.md-ref-fee-highlight` callout card (preserves no `.info-fee-table` & no partner band invariant) |
| **7** | `/services/college-admissions` — Tuyển sinh cao đẳng & đại học | Ref 04 | Borderless `01–04` roadmap columns (`LOW-01`) + `business-team.webp` study-mode card |
| **8** | `/services/hr-consulting` — Setup tổ chức & phần mềm DN | Ref 05 | `BusinessSetupDiagram` (`LOW-09`) with progressive `0/22/36/22/0px` pillar stagger and flush SVG radial dots (`1440px`), centered hub above mobile stack (`390px`), `01–05` timeline |
| **9** | `/jobs` (Default, `Phổ thông`, `Tay nghề`, `/saved-jobs`) — Việc làm | Refs 06 & 07 | Single left `MD00X` monogram badge, aligned `↗` arrow (`LOW-03`), mobile FAB clearance (`LOW-04`), high-priority mobile/desktop preload (`LOW-07`) |
| **10** | `/jobs/:slug` — Chi tiết việc làm & trạng thái đóng | Ref 08 | Vibrant Corporate Blue detail hero + `#EAF5FD` benefits card + sticky sidebar (`0364 562 868`) |
| **11** | `/careers` — Tuyển dụng nội bộ | Ref 09 | `#EAF5FD` internal openings, `4px` blue card bars, mobile `390px` `y=0` FAB separation above `.jobs-filters` (`LOW-06`), 4-medallion dashed process timeline, 4 rails, 11-photo gallery |
| **12** | `/education` — Tuyển sinh (`Từ xa` & `Chính quy`) | Ref 10 | Full `1240px` card directory without decorative caption (`DEC-V6-04`), `#dang-ky` emblem & `F05/F06` tabs, LCP preload (`LOW-07`) |
| **13** | `/news` — Tin tức & Hoạt động (+ `prefers-reduced-motion`) | Ref 11 | Aligned `.ed-feature` height & balanced reduced-motion `[333, 333]` stack (`LOW-05`) |
| **14** | `/news/:slug` — Long-form Article Reader | Editorial Pattern | `760px` long-form column, collapsible `#article-toc`, sapo box, sticky right rail |
| **15** | `/contact` & `/partners` — Liên hệ & Đối tác | Corporate Blue V6 System | Canonical `0364 562 868` contact panels; `/partners` renders single 12-partner matrix + `Chia sẻ minh họa` without redundant logo strip (`LOW-09`) |
| **16** | `/admin-demo/` — Locked CMS V5.1 (Light & Dark) | Locked CMS V5.1 (`PR #73`) | Zero Public CSS leakage (`hasPubTypeOnRoot: false`), crisp Light & Dark (`rgb(17, 17, 19)`) isolation, exact `dist/admin-demo/index.html` parity |
