# FLAGSHIP-BASELINE-SCORECARD — Before Baseline (`UI-07`)

- **Baseline Tested:**
  - **Preview URL:** `https://64a3562e-webminhduc.keybinhoainam.workers.dev/` (Cloudflare Workers root-mounted)
  - **Live URL:** `https://kenbinhoainam.github.io/WebMinhDuc/` (`prototype@994141da4d153c6a148e93dfde270c5578f7d39e`)
  - **Local Source SHA:** `0ae3b3e4c836ffdd06c7ccc87c2d450bcbd164ab` (`main`, 0 bytes diff in `src/` vs `7c02dbb4a60d8b1557a82680e183cdb52b43526f`)
- **Methodology:** Evaluated against the 11 dimensions in [FLAGSHIP-QUALITY-SCORECARD.md](https://github.com/Kenbinhoainam/WebMinhDuc/blob/eff34a4cf5dfb0a4c949830be00788d15046a0ee/docs/plans/prototype-overhaul-20261129/p3-flagship/FLAGSHIP-QUALITY-SCORECARD.md). Baseline `Before` reflects actual measurements against the **new Public SDD (25 AC)** and **CMS Baseline (16 AC)**; `After` remains `NOT_RUN` pending `UI-06` W3 candidate handoff.

---

## Scorecard Summary

| Group | Approved Scope Checked | Before Evidence & Measurements | Before | After |
|---|---|---|---|---|
| **1. Visual & Brand Identity** | Hero 16:9 navy container, light brand finish, `104×60` pill, real photo crops, contact/about mastheads (`AC-01..04, 20, 21`) | 16:9 poster/video framing & blocked-video fallback pass; **FAIL** on submenu overlap (`11,939–16,507 px²`), `.brand` losing light pill (`92×66px`, `rgba(0,0,0,0)`) on ended state, `/contact` `::after` signboard crop, and `/about-us` dark scrim hiding faces (`FND-BL-02, 03, 07, 08`). | **FAIL** | `NOT_RUN` |
| **2. Typography, Spacing & Hierarchy** | Contrast `>=4.5:1`, Home 8-block rhythm `<=6200/7900px`, 0 overflow, clean hierarchy (`AC-01..06, 14, 21, 22`) | 0 horizontal overflow across all 206 checks; **FAIL** on Home height (`6,934 px` @1440 / `8,804 px` @390), `404` dark `.page-hero` low-contrast breadcrumb (`#183653` on `#263543`), and CMS `+ Tạo bài viết mới` square button clipping (`FND-BL-12, 15, 17`). | **FAIL** | `NOT_RUN` |
| **3. Copy & UX Writing** | Service copy, CTA/hint/empty/closed states, single demo banner, honest Maps note, consistent `Minh Đức Vina` (`AC-07, 08, 11..13, 15..17, 20, 23`) | Empty search & closed job copy pass; **FAIL** on missing Google Maps `"Cty TNHH MD668 VINA"` note (`FND-BL-07`), brand inconsistency (`Minh Đức` / `明德` / `민득` / `ミンドゥック` + EN `Hải Phòng/Hải Dương`, `FND-BL-09`), and repeated `(minh họa)` in `<option>`. | **FAIL** | `NOT_RUN` |
| **4. B2B / B2C Conversion** | F01 listing/detail/ADMIN, F02, Jobs filter/save/F03/F04, F05/F06 open/closed & attachments (`AC-05..20`) | F01–F06 queues, `AttachmentPicker` (>5MB/>3 files), and closed F06 submit blocking work; **FAIL** on `/services` mobile table clipping col 3 (`FND-BL-04`), duplicate F01 modal+inline on `/services/:slug` (`FND-BL-05`), and F06 missing proactive alert + clearing fields on switch to F05 (`FND-BL-06`). | **FAIL** | `NOT_RUN` |
| **5. Micro-interactions & Motion** | `T0–T4` `<=320ms`, bidirectional `RevealFrame` preserving `:focus-within`, rail pause, `reduced-motion` (`AC-04, 14, 22, 25`) | `0` CSS transitions `>320ms`, `RevealFrame` bidirectional `.motion-pending`/`.motion-visible` verified, `reduced-motion` disables Hero finish animation (`none`), `.ed-feature-pause` translated in 5 locales; `T22` save toast (`OPT-03A`) not yet implemented (`FND-BL-14`). | **PARTIAL** | `NOT_RUN` |
| **6. Responsive** | `320, 360, 390, 430, 768, 1024, 1280, 1440, 1920px`, `844×390` landscape, `200%` zoom, `>=44px` touch (`AC-02..07, 10, 14..16, 19..21, 24`) | `0px` page horizontal overflow across all 11 viewports & `720×450` 200% zoom; **FAIL** on `/services` inner table `620px` clipping at `390px` & `720px` (`FND-BL-04`) and sub-44px targets on `/consultation` (`13×13px`), `/education` (`41×44px`), `/khong-ton-tai-404` (`310×20px`) (`FND-BL-12, 13`). | **FAIL** | `NOT_RUN` |
| **7. Accessibility & Reduced Motion** | Keyboard `Tab`, `Escape` focus return, `aria-live`, landmarks/H1, WCAG 2.5.3/2.5.8, `reduced-motion` (`AC-02..04, 07..13, 16..19, 21..25`) | Skip-link (`3px #075fb9`), single `<h1>`, `Escape` focus return on submenu/ChapterNav/drawer/CMS modals pass; **FAIL** on Lighthouse `label-content-name-mismatch` (WCAG 2.5.3 on `.language-trigger` & service cards, `FND-BL-11`), `404` contrast (`FND-BL-12`), and touch targets (`FND-BL-13`). | **FAIL** | `NOT_RUN` |
| **8. Multilingual (5 Locales)** | `vi`, `en`, `zh-Hans`, `ko`, `ja` parity, fallback VI transparency, ADMIN VI, EN ASCII, brand metadata (`AC-09, 13..16, 21..23, AC-CMS-07/16`) | `audit:i18n`, `catalog:parity`, `html[lang]` across 5 locales, and ADMIN VI roundtrip pass; **FAIL** on brand transliterations (`明德`/`민득`/`ミンドゥック`), EN `Hải Phòng/Hải Dương`, and legacy HR2B key in `common.json` (`FND-BL-09, 16`). | **FAIL** | `NOT_RUN` |
| **9. Design System Consistency** | Token reuse, `8px` inputs / `12px` cards, semantic badges, `PageMasthead` 404, image error frame (`AC-10, 15, 16, 20..25`) | `8px` input radius in Education/CMS passes; **FAIL** on `.education-form-card` `border-radius: 0px` (`FND-BL-18`), `404` legacy `.page-hero` (`FND-BL-12`), broken `<img>` transparent parent (`FND-BL-12`), and dead HR2B exports (`FND-BL-16`). | **FAIL** | `NOT_RUN` |
| **10. Performance & Technical SEO** | Build, prerender, hydration, SEO, 0 HR2B requests, lab metrics (`AC-04, 24, 25`) | `19/19` local suites (`hydration` 26/26, `test:seo`, `build`) PASS, `0` HR2B requests, `CLS = 0.004`; **FAIL** on Preview broken canonical (`https://kenbinhoainam.github.io/`, `FND-BL-01`), Mobile Lighthouse Perf **67** / **TBT 3,810 ms** (`3.2 MB` MP4 + `10.4 s` main-thread, `FND-BL-10`). | **FAIL** | `NOT_RUN` |
| **11. CMS Integration** | `16` CMS AC / `30` subcases, Draft/Published, 25 media, AI mock/`sourceRef`, F01–F06, Reset (`AC-CMS-01..16`, `DEMO-01..05`) | **16/16 CMS AC PASS** (`tests/cms-integration-chromium.py` PASS live on Preview + 4 Node CMS suites `EXIT=0` + `0` forbidden requests + `0` storage leaks). Minor UI polish noted under `#46` (`FND-BL-17`). | **PASS** | `NOT_RUN` |

---

## Baseline Totals & Readiness

- **Public SDD (`AC-PUB-01..25` on Before Baseline):** `9 PASS` (`AC-03, 04, 08, 09, 10, 11, 13, 18, 19, 22` — wait: `10 PASS`, `1 PARTIAL` [`AC-06`], `14 FAIL` [`AC-01, 02, 05, 07, 12, 14, 15, 16, 17, 20, 21, 23, 24, 25`]). *(Exact breakdown in `REGRESSION-MATRIX.csv`.)*
- **CMS Baseline (`AC-CMS-01..16` & `DEMO-01..05`):** **`16/16 AC PASS`** on both local `0ae3b3e4` and Workers Preview!
- **Next Gate:** Await `UI-06` W3 integrated candidate SHA (`INTEGRATED_FOR_INDEPENDENT_QA`) to run **Phase C (After Audit & Before/After Comparison)**.
