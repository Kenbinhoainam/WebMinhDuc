# MinhDucWeb — Corporate Blue V6: Reference Fidelity Matrix (14 Canva Targets + `REV-01`..`REV-13`)

**Branch:** `refine/pub-v6-strict-reference-conformance`  
**Prior Candidate Anchor (`PR #74`):** `098d7a725c687efca61bd5f5f7ef2dfadb8a6b13`  
**Deployed Rollback Base SHA (`PR #75`):** `5601570352e180e37442c1677a7c88d6028edda0` *(run `47901691752`)*  
**Independent Reviewer Verdict:** Verified across `14` Canva targets (`01`..`14` + `02b`) + `POST-01..06` continuation hardening.

---

## 1. Strict High-Fidelity Reference Matrix (14 Canva Pages + Open Letter Detail)

| Target | Mapped Route | Canva Spec Alignment & Visual Focus | Reviewer Score |
|---|---|---|---|
| **01** | `/` | Homepage Corporate Blue V6 — `80px` glass Locked Header, daylight `hero-arch-1920`, dual curve, Cinematic Hybrid `<VideoLightboxDialog>` (navy stage, speed, chapters, collapsible drawer), `4` KPI stats, `3000ms` HR rail w/ Pause button, `12` partners, 3-col News Bento (`culture-birthday.webp` replacing withheld legacy asset), single Canva P1 consultation form (6 services, zero F01/F02 tabs) & footer | **97/100** |
| **02** | `/about-us` | Hồ sơ năng lực & Giới thiệu — `about-hero-1920` reception backdrop, settled 4 hero stats, Open Letter + `#history` 4 crimson metallic discs & compact strip, Vision/Mission asymmetric panel, frosted Core Values, 3 cleared cutouts (`#leadership`), 12 partners, 3 redacted certs + `#activities` + `#business-contact` | **97/100** |
| **02b** | `/about-us#open-letter` | Open Letter spotlight — sky-cloud gradient backdrop, borderless transparent `leader-duong-thi-luyen-cutout.webp`, `POST-02` institutional signoff (`Trân trọng,` + `Công ty TNHH Nhân lực Minh Đức Vina`) across 5 locales | **98/100** |
| **03** | `/services/labor-supply` | Giới thiệu & cung ứng nhân lực — split hero, 2×2 pain cards, 6-step navy bar, `01–05` benefits w/ SVG pale-blue watermarks, open capability rows, FAQ grid (`37.34` lowest visual diff) | **97/100** |
| **04** | `/services/labor-leasing` | Cho thuê lao động — 7/7 matching bands, dark capability checklist overlay, 2×3 FAQ grid & `500ms scale(1.05)` hover zoom | **97/100** |
| **05** | `/services/recruitment` | Headhunt & lao động tay nghề — `8/8` bands including 4-step cooperation cards + stacked FAQ (`0.6%` aspect parity, `38.34` diff) | **97/100** |
| **06** | `/services/hr-consulting` | Setup tổ chức & phần mềm DN (`Canva P6`) — frosted scrim hero over foliage, `POST-01` 5 stacked isometric blue discs + horizontal dashed connectors -> staggered 2-col pillars (`01..05`), 5-step roadmap, 2×2 target grid w/ center photo, 4 setup scopes, 3 principles, shared-validation F01 `<CompactSetupContact />` | **96/100** |
| **07** | `/services/college-admissions` | Tuyển sinh cao đẳng & đại học (`Canva P7`) — dark hero, elevated partner card, borderless `01–04` roadmap + outline CTA, unified royal-blue `<AdmissionsCoopBand />` w/ `POST-03` general F05 (`program: ''`, no hardcoded slug) & F01 switching | **95/100** |
| **08** | `/jobs?skillLevel=Phổ+thông` | Việc làm lao động phổ thông — full-width search strip + 3-tab subnav + 2-col sticky sidebar (`Việc làm` / grouped `Công ty` tabs per `REV-04`) + 2×2 cards | **98/100** |
| **09** | `/jobs?skillLevel=Tay+nghề` | Việc làm lao động có tay nghề — matching structure & active skill filter pill | **98/100** |
| **10** | `/jobs/:slug` | Chi tiết việc làm (`Canva P10`) — architectural hero + blended search bar, elevated detail sheet, `#EAF5FD` salary/meta pills, inline F03/F04 & modal unmount isolation (`REV-01`) | **97/100** |
| **11** | `/careers` | Tuyển dụng nội bộ (`Canva P11`) — hero-overlapping `.jobs-filters`, ordered positions + `CAREER-OPEN` (`REV-02`), Why Join 2×2, 4 `#1D6EE8` steps, inline F04 & gallery | **96/100** |
| **12** | `/education` | Tuyển sinh (`Canva P12`) — centered dark masthead, 4+4 `6:5` `Chính quy`/`Từ xa` + companion cards (`REV-03`), circular Minh Đức emblem + claim-safe `01–04` medallions, royal-blue `#dang-ky` card (`Đăng ký tư vấn tuyển sinh` + tuition subtitle) | **95/100** |
| **13** | `/news` | Tin tức & Hoạt động (`Canva P13`) — `hero-arch-1920` banner, centered category pills, auto-rotating Featured bento w/ Pause button, 3×3 paginated archive (`1..2`) | **96/100** |
| **14** | `/news/:slug` | Long-form Article Reader (`Canva P14`) — `760px` column, collapsible icon `#article-toc`, sapo box, `<ReaderConsultationCard />` F01 form box above `Cùng chuyên mục` / `Có thể bạn quan tâm` & 3-card `Bài viết mới` strip | **97/100** |

---

## 2. Section Fidelity & Intentional Deviations

- **`INTENTIONAL_APPROVED_DEVIATION` Boundaries:**
  - **Locked Header (All Public Routes):** `80px` desktop height (`72px` mobile), `7` nav groups / `14` items, `5` flags, Search/Saved icons (`src/Header.tsx`, `src/sprint-navigation.css`, `src/locale-selector.css` untouched).
  - **Anti-Fabrication Guards:** Omit unverified `"3–7 ngày"` claim on `labor-supply`, omit Gender/Age job filters, preserve `"Tình huống minh họa · Nhân vật giả định"` testimonials & `"Trao đổi khảo sát"` service scope (zero invented pricing/client claims), omit unverified countdown `"09/08/2026"` / `"168 chỉ tiêu"` on `/education`, retain claim-safe `10+`, `500+`, `03`, `10.000+` stats without repetitive caveat banner (`DEC-V6-03`).
  - **Strict 3-Leader Non-Regression (`PR #73`):** Exclusively render the 3 PO-cleared executives (`Ông Hà Ngọc Trung`, `Bà Dương Thị Luyến`, `Bà Đỗ Thị Thu`).
  - **Canva Page 12 Form Heading Preservation (`cms-demo-integration.mjs:363`):** Restore `<h3>Đăng ký tư vấn tuyển sinh</h3>` for F05 in `src/Education.tsx` for CI E2E contract compatibility while retaining `"Nhận thông tin chi tiết về học phí & lộ trình học"` immediately underneath as a `<p>` subtitle (both pre-translated in all 5 locales).

---

## 3. Resolution Ledger (`REV-01`..`REV-13` & `DEC-V6-01`..`05`)

| ID | Scope & Target | Implemented Resolution & Verification | Verdict |
|---|---|---|---|
| **REV-01** | `/jobs/:slug` inline apply (`src/JobsPages.tsx`) | `selectPosition` updates `selectedJob.id` (`linkId`), `formType` (`F03/F04`), un-edited `workArea`, & `AttachmentPicker`; `!closed && !applying` unmounts inline card during modal open (`tests/rev-v6-contracts.mjs`). | **PASS** |
| **REV-02** | `/careers` `'CAREER-OPEN'` (`src/CareersSections.tsx`) | Explicit `OTHER_POSITION_ID = 'CAREER-OPEN'` prevents fallback to `openPositions[0].id`; enforces `validatePosition` + `recheckField`. | **PASS** |
| **REV-03** | `/education` companion tracks (`src/Education.tsx`) | Companion cards increment `selectionSeq`, select `'other'`, & prefill track title/mode in `question` without corrupting isolated F05/F06 drafts. | **PASS** |
| **REV-04** | `/jobs` `'Công ty'` tab (`src/JobsPages.tsx`, `src/jobs.css`) | Accessible `role="tablist"` (`#jobs-tab-jobs`, `#jobs-tab-company`), arrow/Home/End keyboard nav, grouped `companyGroups` cards w/ cross-filter CTA & mobile tabs. | **PASS** |
| **REV-05** | `/services/hr-consulting` F01 (`src/pages/info/ServicesPages.tsx`, `src/sharedformvalidation.ts`) | Shared `f01FieldError`, required `name/phone/location/notes`, `aria-describedby`, `recheckField`, focus management & `.form-success` receipt. | **PASS** |
| **REV-06** | `/services/college-admissions` `<AdmissionsCoopBand />` | Dynamically switches partner tracks (`F01`) vs student (`F05`), enforces `canSubmitForm` & field-level focus. | **PASS** |
| **REV-07** | Double-submit & focus safety (All forms) | `submitted.current` guard blocks duplicate submits; resets on retry and restores focus cleanly. | **PASS** |
| **REV-08** | 5-locale parity & unlinked test reconciliation | Updated `v18-{about,careers,jobs,news,services}.json` + regenerated locales (`audit:i18n` `0` UI leaks); reconciled `cms-w1-store`, `s2-b2b-flows`, `s2-b2c`, `s2-other-pages` (About `#history-tab-0..3`); added `tests/rev-v6-contracts.mjs`. | **PASS** |
| **REV-09** | Live HR2B exact motion (`src/motion.tsx`, `motion.css`, `HomeAbout.tsx`) | Aligned `1000ms ease`, `100px` reveal travel, `scale(.6)` zoom, `offsetPx = 100`, `300/500/700/900ms` stat delays, `4000ms` `expo-out` CountUp, `500ms ease-in-out scale(1.05)` hover zoom, `1.4x`/`1.6x` play pulse. | **PASS** |
| **REV-10** | Critical CSS, responsive imagery, Lighthouse & docs | `sizes="110px"` home news thumbnails, `eager`/`high` reader cover priority, `1920w` preloads, synchronous CSS on About/Article, Lighthouse Desktop `100/100/100` & Mobile `98/99/98`, refreshed 6 `docs/public-v6/*.md`. | **PASS** |
| **REV-11** | Preserved & upgraded `1920px` backgrounds | Added `1920×1072` `hero-arch-1920` & `about-hero-1920` `.avif/.webp`; verified `105` decoded WebPs (`0` errors) and `1920×1080` Playwright captures. | **PASS** |
| **REV-12** | `/about-us#history` ARIA visibility & keyboard (`AboutPage.tsx`) | `#history-panel` never `hidden` at rest (`.is-compact`/`.is-expanded`), Arrow/Home/End/Escape handling, first tabpanel button opens detail modal. | **PASS** |
| **REV-13** | `/about-us#open-letter` signature & certs (`AboutPage.tsx`) | Reconciled `POST-02` institutional signoff (`Trân trọng,` / `Công ty TNHH Nhân lực Minh Đức Vina`) + `leader-duong-thi-luyen-cutout.webp` + `DEC-V6-02` 3 redacted certs (3 leaders retained in `#leadership`). | **PASS** |
| **DEC-V6-01 – 05** | Baseline V6 decisions (`MED-01`, `LOW-06`..`09`) | Retained intact (`0` `axe` violations across 14 public targets; `/careers` mobile FAB gap `+37px`; single `/partners` grid; `POST-01` left-anchored 5 stacked isometric discs `BusinessSetupDiagram` with card-anchored dashed connectors). | **PASS** |

---

## 4. Designer Originals Batch 01 Route Separation (`feat/visual-assets-batch-01`)

- Integrated verified designer masters (`D07`, `D01`, `D04`, `D05`) and portrait `AI01` (`MDV-SVC-CARD-RECRUIT-001`, native `1122×1402`) without altering locked `Header`, `CMS V5.1`, `HR2B Motion`, `HomeContact` F02, `<VideoLightboxDialog>`, or control routes (`/services/labor-supply`, `/jobs`, `/contact`).
- Replaced shared `hero-arch-*` / `about-hero-*` references only on target routes via `home-hero-*`, `about-reception-*`, `hq-front-banner-*`, `edu-facade-banner-*`, `edu-facade-intro-*`, and Homepage `svc-card-recruit-portrait-*`, while updating `scripts/prerender.mjs` preloads and critical CSS to match.
- Left all unfinished asset IDs in the private `pending.json` open (including a wide `1600×1066+` master for `MDV-SVC-CARD-RECRUIT-001`).

---

## 5. Visual Asset System — Batch 02 Route & Slot Separation (`feat/visual-assets-batch-02`)

- **Homepage (`src/HomeContact.tsx`, `src/contact-home.css`):** Bound `home-contact-bg-{640,1024,1600}.{avif,webp}` (`1672×941` master, zero baked text) in a locked `16:9` container with `opacity: 0.22`, desktop `object-position: 18% 72%` (`22% 65%` `<= 1023px`), and a left/bottom dark read scrim (`rgba(9, 35, 79, 0.56)` -> `0.24`) preserving WCAG AA contrast for `#cfe2ff` contact labels.
- **Homepage Solutions Portrait Rail (`src/ServiceShowcase.tsx`, `src/service-showcase.css`):** Bound `svc-card-supply-portrait-*` (`50% 18%`), `svc-card-edu-portrait-*` (`50% 24%`), and `svc-card-hrconsult-portrait-*` (`50% 24%`, `480..1122`, `.avif`/`.webp`) strictly to `variant="home"` cards, preserved Batch 01 `svc-card-recruit-portrait-*` (`recruitment`, `50% 24%`), and kept `labor-leasing` on `minhduc-v18/industrial-campus.webp` (`50% 50%`) after rejecting the defective portrait candidate (`spatial-occlusion` at foreground stone edge).
- **Admissions Decision Frame (`/services/college-admissions`, `src/pages/info/ServicesPages.tsx`, `services-reference.css`):** Bound `admissions-wide-{480,768,1024,1600,1916}.{avif,webp}` (`1916×821` master) in `<ServiceDecision>` with `.cb-admissions-frame-media { overflow: hidden }` and `object-position: center 28%`, preserving responsive group framing while locking desktop `max-height: 410px`.
- **Recruitment Capabilities & About Vision (`/services/recruitment`, `/about-us`, `AboutPage.tsx`, `about-reference.css`):** Bound `svc-recruit-wide-{480,720,1200,1448}.{avif,webp}` (`1448×1086`, `4:3`) strictly in measured `<=589px` slots (`.cb-capabilities-media` and `.about-vm-photo--vision` with `picture { display: contents }`), collapsing `.cb-capabilities-grid` to 1 column and shifting `.cb-capabilities-overlay` below the photo (`position: static`) at `<= 1023px` so faces remain unobstructed across tablet/mobile while preserving `editorial/business-team.webp`, `minhduc-v18/field-team.webp`, `minhduc-v18/learning-space.webp`, and authentic executive/certificate assets for all other routes.

---

## 6. Visual Asset System — Batch 03 Route & Slot Separation (`feat/visual-assets-batch-03`)

- **Homepage Solutions Portrait Rail (`src/ServiceShowcase.tsx`, `src/service-showcase.css`):** Bound `svc-card-leasing-portrait-{480,640,1024,1122}.{avif,webp}` (`1122×1402`, `object-position: center 48%`) strictly to Homepage Card 2 (`labor-leasing`), unifying architectural portrait framing across all 5 Homepage Solution cards with verified top-left scrim contrast and right-side facade logo clearance.
- **Services Directory Grid (`/services`, `ServicesDirectoryPage.tsx`, `services-directory.css`):** Unified card media frames to `aspect-ratio: 16 / 10` (`object-position` tuned per card to protect edges under `scale(1.05)` hover zoom, widening tablet Card 5 `:last-child` split to `56fr : 44fr` so all 4 subjects remain unclipped) and bound `svc-supply-landscape`, `svc-leasing-campus` (`1600w` `RETAIN_EXISTING` re-export), `svc-recruit-landscape` (`82% 18%`), `svc-edu-landscape` (`35% 24%`), and `svc-hrconsult-card` (`50% 45%`, `1120w` small-slot exception), with responsive `sizes` preventing vertical DPR upscaling across mobile/tablet/desktop.
- **Service Detail Heroes (`/services/{labor-supply,college-admissions}`, `ServicesPages.tsx`, `services-reference.css`):** Bound `<picture>` AVIF/WebP `svc-supply-landscape` (`42% 22%`, 5-locale conceptual alt) on `/services/labor-supply` and `svc-edu-landscape` (`35% 24%`) on `/services/college-admissions`, eliminating the previous duplicate `editorial/business-team.webp` reuse while preserving authentic `field-team.webp`, `industrial-campus.webp`, `minhduc-working-60s.webp`, `minhduc-meeting-10s.webp`, and `learning-space.webp` elsewhere.
- **Education Distance Business Track (`/education`, `Education.tsx`, `education.css`):** Bound `svc-recruit-wide` (`4:3` `center 20%`, zero left-edge sleeve cutoff and zero `mobile-2x` upscaling inside `6:5` card geometry) to `tu-xa-quan-tri` while preserving all other program cards and authentic documentary imagery.
