# Visual Screenshot & Unified Review Index — Corporate Blue V6 + Locked CMS V5.1

> **Path Hygiene Note:** High-resolution desktop (`1440×900`, `1920×1080`) and mobile (`390×844`) progressive slice captures (`_slices/`), `3-up` comparison plates, 50% alpha blends, diff heatmaps, section crops, `.webm` HR2B motion recordings, and JSON verification reports are stored strictly outside this repository in external QA storage so `scripts/governance/check-docs.py` verifies `0` broken local paths and zero raw reference exports or local workstation paths enter GitHub.

---

## 1. Stage F Unified Capture Index (`34` Route Captures · `30` Progressive Stitches · `18` Targets)

Progressive viewport-slice stitching eliminates bidirectional reverse-scroll false fades (`opacity: 0` at `scrollY = 0`) while hiding fixed header & floating action buttons on `slices > 0` so multi-screen stitched images faithfully reflect real user scrolling without duplicate chrome (except sticky sidebar elements in Reader `14`, expected under sticky slice stitching).

| Target | Route & View | Desktop Stitched Dims (`1440w`) | Mobile Overflow (`390w`) | Broken Imgs / Errors | Highlight Verification Scope |
|---|---|---|---|---|---|
| **01** | `/` — Homepage Corporate Blue V6 | `1440 × 4547` | `0` | `0` | `hero-arch-1920`, click-to-load video modal, KPI `0.3/0.5/0.7/0.9s` stagger (`10+`, `499+/500+`, `02/03`, `9.975+/10.000+`), auto-advancing carousel, `12` partners, equal-height News bento, single Canva P1 form, Footer |
| **02** | `/about-us` — Hồ sơ năng lực & Giới thiệu | `1440 × 5841` | `0` | `0` | `about-hero-1920`, settled stats, `#open-letter`, `#history` strip, Vision/Mission, unobstructed Core Values orbs, 3 cleared cutouts, localized `Goertek`/`Foxconn`/`GELEX` tiles, 3 redacted certs |
| **02b** | `/about-us#open-letter` — Thư ngỏ lãnh đạo | `1440 × 629` | — | `0` | `#open-letter` isolated crop: red `.about-vm-bar`, crisp transparent `400×580` executive cutout, `POST-02` signature, zero programmatic focus outline |
| **03** | `/services/labor-supply` | `1440 × 4181` | `0` | `0` | Split hero, 2×2 pain grid, 6-step bar, `01–05` benefits (`300/400/500ms`), dark checklist, FAQ grid |
| **04** | `/services/labor-leasing` | `1440 × 4140` | `0` | `0` | Split hero, capability checklist, `01–05` benefits, verified independent 2-col FAQ accordions |
| **05** | `/services/recruitment` | `1440 × 4613` | `0` | `0` | Headhunter bands, 4-step cooperation cards (`#427DC9`), CTA & FAQ |
| **06** | `/services/hr-consulting` | `1440 × 5524` | `0` | `0` | Center-aligned isometric discs `01..05`, visible mobile numbers `<960px`, 5-step roadmap, 4 tiers, F01 setup card |
| **07** | `/services/college-admissions` | `1440 × 3399` | `0` | `0` | Flush hero frame + `business-team.webp`, `#427DC9` roadmap contrast (`0` Axe), unified F05/F01 cooperation card |
| **08** | `/jobs?skillLevel=Phổ+thông` | `1440 × 1279` | `0` | `0` | White bordered active chip outside Royal Blue band, unobstructed `Tuyển gấp` badges, `44px` mobile breadcrumb |
| **09** | `/jobs?skillLevel=Tay+nghề` | `1440 × 1279` | `0` | `0` | Skilled-worker filtered directory parity |
| **10** | `/jobs/:slug` | `1440 × 2089` | `0` | `0` | Full visible description sheet (zero empty wrapper), `44×44` mobile search/back/save targets, F03/F04 inline & modal |
| **11** | `/careers` | `1440 × 2483` | `0` | `0` | Open positions + `CAREER-OPEN`, full visible Why Join 2×2 + 4 `#1D6EE8` steps, inline F04 |
| **12** | `/education` | `1440 × 3019` | `0` | `0` | Compact `230–320px` banner, diversified workplace photography, readable dark-blue input placeholders, 1-row 4-col mobile intake badges |
| **13** | `/news` | `1440 × 3239` | `0` | `0` | Featured carousel w/ Pause button, compact `44px` mobile filter tabs, `9/9` full-bleed top-radius eager archive photos |
| **14** | `/news/:slug` | `1440 × 3218` | `0` | `0` | Shrink-wrapped portrait cover photo, darker `#103E8D` back-to-news link (`0` Axe), `#article-toc`, F01 sidebar |
| **15** | `/contact` | `1440 × 2537` | `0` | `0` | Bounded sticky office map (`3` verified offices) with eager `<iframe>` loading on desktop & mobile |
| **16** | `/admin-demo/` — CMS V5.1 (Light) | `1440 × 900` | `0` | `0` | Locked CMS Light Mode (`mdv.theme=light`, `darkModeActive: false`, `Inter Variable` typography) |
| **17** | `/admin-demo/` — CMS V5.1 (Dark) | `1440 × 900` | — | `0` | Locked CMS Dark Mode (`mdv.theme=dark`, `html.dark-mode`, `darkModeActive: true`) |

---

## 2. Section Crops, `1920px` Backgrounds & Motion Artifacts

- **High-Res Section Crops (awaited `>= 1550ms`, `4400ms` on `#about` stats):** `01_home_{hero,about,solutions,editorial,contact}`, `02_about_{profile,openLetter,history,visionMission,coreValues,leadership,achievements}`, `12_education_{masthead,programs,intake}`, `14_article-reader_headAndGrid`.
- **`1920×1080` Top Crops:** `15` uncropped desktop routes confirming crisp backdrop rendering without upscaling artifacts (`REV-11`).
- **Motion `.webm` Evidence (`motion/`):** `01_home_motion.webm`, `02_about_motion.webm`, `03_services_motion.webm`, `04_home_reduced_motion.webm`.
