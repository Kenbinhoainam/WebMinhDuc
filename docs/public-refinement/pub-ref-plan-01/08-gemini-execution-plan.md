# PUB-REF-PLAN-01 · 08 — Gemini execution plan and task contracts

## 1. Common contract header (applies to every package)

| Field | Value |
|---|---|
| Parent task | `PUB-REF-EXEC-01`. Issue [#62](https://github.com/Kenbinhoainam/WebMinhDuc/issues/62); privacy [#63](https://github.com/Kenbinhoainam/WebMinhDuc/issues/63) |
| Requirement / SDD | MDV2-REQ-01 v0.1.0-DRAFT; MDV2-REQ-REG v0.1.0-DRAFT; MDU-SDD v1.0.0; this blueprint `PUB-REF-PLAN-01` at the planner candidate SHA in [10](10-gemini-handoff.md) |
| Exact base SHA | `5588a517436677817fd0531de5a19ccfbdab070e` (`release/cms-only-live-20261202`). Re-verify with `git ls-remote origin release/cms-only-live-20261202` before the receipt. If it moved, **stop and report**; do not rebase silently. |
| Integration branch | `feat/pub-ref-exec-01`, worktree alias `pub-exec`, owner **G-INT**: Gemini integration owner, the single writer of shared files |
| WP branches | `feat/pub-ref-exec-01-wpNN`, created from `feat/pub-ref-exec-01` **after WP-01 is merged into it**. Each has its own worktree (`pub-exec-wpNN`). G-INT merges each back with `--no-ff` after review. |
| Draft PR | `feat/pub-ref-exec-01` → `release/cms-only-live-20261202` (Draft). The Cloudflare Workers Git integration builds the branch Preview automatically, as for PR #68. |
| Globally forbidden paths | `src/Header.tsx`; `src/sprint-navigation.css`; `src/locale-selector.css`; header rules in `src/styles.css` (`.site-header*`, `.header-*`, `.brand`, `.desktop-*`, `.drawer-*`, `.language-*`, `.menu-button`); `src/admin-demo*`, `src/admin-demo/**`, `src/cms-demo-store.ts`, `src/cms-demo-types.ts`, `src/cms-demo-ai.ts`; F01/F03–F06 logic (`src/Contact.tsx` field/validation/submit code, `src/JobsPages.tsx` forms, `src/Education.tsx` forms, `src/sharedformvalidation.ts`, `src/demo-submissions.ts`); `src/navigation.ts` (sitemap 7/14); `.github/**`; `AGENTS.md`; `package.json` dependencies (no additions); branches `main`, `prototype`, `gh-pages`, `preview`. |
| Global rules | <ul><li>One writer per path (matrix §3).</li><li>No new runtime dependency.</li><li>Five locales: every new or changed string goes through G-INT into the catalogs, followed by `npm run generate:locales`.</li><li>No HR2B or Minh Đức Corp assets or code.</li><li>No private data in commits, PRs or logs.</li><li>Commit and push every logical step, then read back the remote SHA.</li><li>No deploy to Live. No merge to the default branch.</li></ul> |
| Evidence folder | Screenshots and reports are attached to PR comments. Optional sanitized summaries go under `docs/public-refinement/pub-ref-exec-01/` (G-INT only). Private evidence never goes in git. |
| Status vocabulary | `READY_FOR_HANDOFF` / `BLOCKED` with codes (`BLOCKED_ASSET_HANDOFF`, `BLOCKED_PREVIEW_CONFIG`, `BLOCKED_PREVIEW_CREDENTIALS`, `BLOCKED_GITHUB_PUSH`, `BLOCKED_PRIVACY`) |

## 2. Dependency graph and parallelism

```mermaid
flowchart LR
  WP01["WP-01 Foundation: tokens, extraction, fonts (G-INT)"] --> WP02["WP-02 Assets + Hero media"]
  WP01 --> WP03["WP-03 About + Stats"]
  WP01 --> WP04["WP-04 Solutions"]
  WP01 --> WP05["WP-05 Partners"]
  WP01 --> WP06["WP-06 Contact F02"]
  WP01 --> WP07["WP-07 News + Video"]
  WP01 --> WP08F["WP-08a Footer"]
  WP02 -. "derivatives (names fixed in 03)" .-> WP03
  WP02 -. derivatives .-> WP04
  WP02 -. derivatives .-> WP06
  WP03 --> WP08["WP-08b Homepage integration + i18n (G-INT)"]
  WP04 --> WP08
  WP05 --> WP08
  WP06 --> WP08
  WP07 --> WP08
  WP08F --> WP08
  WP02 --> WP08
  WP08 --> WP09["WP-09 Visual, responsive, a11y, perf QA (independent reviewer)"]
  WP09 -->|"defects"| WP08
  WP09 --> WP10["WP-10 Immutable Preview + handoff (G-INT)"]
```

**Parallel lanes after WP-01:** WP-02, WP-03, WP-04, WP-05, WP-06, WP-07 and WP-08a are independent by file ownership.

- **Asset names:** WP-03, WP-04 and WP-06 reference the derivative filenames fixed in [03 §4.3](03-content-and-asset-governance.md#43-asset-pipeline-rules-gemini). WP-02 delivers its asset step first; until then, those packages build against the existing Live images.
- **Strings:** each lane hands G-INT a strings table (vi source plus en/zh/ko/ja proposals). G-INT applies all of them in WP-08b.

## 3. One-writer-per-path matrix

| Path | Owner |
|---|---|
| `src/public-tokens.css` (new), `src/main.tsx` (one import line), `src/Home.tsx`, `scripts/prerender.mjs`, `tests/preload-output.mjs`, `tests/reference-structure.mjs`, `src/i18n-catalogs/**`, `src/i18n-generated/**`, `tests/pub-header-parity.mjs` (new), `tests/pub-typography.mjs` (new) | **G-INT** (WP-01, WP-08b, WP-10) |
| `src/HomeHero.tsx`, `src/hero-media.css`, `src/hero-assets.json`, `src/media-manifest.json`, `public/assets/minhduc-pub/**` (new), new hero rungs and posters under `public/assets/`, removal of `public/optimized/**`, `public/mirror/**` and the unused WebM, `tests/hero-review.mjs`, `tests/hero-responsive.mjs`, `tests/hero-lifecycle.mjs`, `tests/media.mjs`, `tests/image-fallback.mjs` | WP-02 |
| `src/HomeAbout.tsx` (new, extracted by WP-01 then owned by WP-03), `src/home-about.css` (new), `src/motion.tsx`, `src/cms-demo-seeds.ts` (**only** the `home-intro` title/excerpt/detail strings), `tests/home-metric-replay.mjs`, `tests/home-reference-motion.mjs`, `tests/motion.mjs`, `tests/motion-repeat-review.mjs`, `tests/cms-editorial.mjs` (only if it asserts the old seed text) | WP-03 |
| `src/HomeSolutions.tsx` (new, extracted), `src/ServiceShowcase.tsx`, `src/service-showcase.css`, `src/useHomeCarousel.ts` (interval/duration constants and options only), `src/pages/info/data.ts` (**only** the `photo` field of `labor-leasing`), `tests/home-carousel.mjs`, `tests/info-carousel.mjs` | WP-04 |
| `src/HomePartners.tsx` (new, extracted), `src/PartnersStrip.tsx` (add `PartnersGrid` export; `PartnersStrip` unchanged), `src/partners.ts` (add `homePartners`), `src/home-partners.css` (new), `tests/partners.mjs`, `tests/home-b2b.mjs` | WP-05 |
| `src/HomeContact.tsx` (new, extracted), `src/contact-home.css` (new), `tests/home-business-intro.mjs`. `src/Contact.tsx` is **read-only**: if `ModeSelector` must be exported, G-INT makes that one-line `export` change in WP-08b. | WP-06 |
| `src/HomeEditorial.tsx`, `src/EditorialCard.tsx` (add variants only), `src/home-editorial.css`, `src/HomeVideoGallery.tsx`, `src/home-video-gallery.css`, `src/video-library.ts` (no content changes; type additions only), `tests/home-video-gallery.mjs`, `tests/editorial-reference.mjs` | WP-07 |
| `src/Footer.tsx`, `src/footer-reference.css`, `tests/s2-common-audit.mjs` and `tests/s2-qa-flows.mjs` (footer assertions only) | WP-08a |
| QA reports (PR comments), new `tests/pub-*.mjs` QA scripts **proposed** (G-INT commits them) | WP-09 (independent reviewer: read-only on `src/**`) |

`home-reference.css` is shared by legacy home rules. It is owned by **G-INT**. Lanes do not edit it; G-INT deletes rules that become dead after each merge.

---

## 4. Task contracts

### PUB-WP-01 — Baseline verification, typography and shared visual foundation

| Field | Contract |
|---|---|
| Owner | G-INT |
| Branch | `feat/pub-ref-exec-01` (created from base SHA) |
| Allowed paths | `src/public-tokens.css`, `src/main.tsx`, `src/Home.tsx`, `src/HomeAbout.tsx`, `src/HomeSolutions.tsx`, `src/HomePartners.tsx`, `src/HomeContact.tsx` (new files by **verbatim extraction**), `scripts/prerender.mjs`, `tests/preload-output.mjs`, `tests/pub-header-parity.mjs`, `tests/pub-typography.mjs` |
| Dependencies | None |
| Design spec | [04](04-global-design-system.md) entire; [06 §2](06-motion-and-interaction-specification.md#2-motion-tokens-new-declared-in-srcpublic-tokenscss) tokens |
| Steps | <ol><li>Writer receipt on #62. Verify Live (`index.html` SHA-256 equals `prototype:index.html`), base SHA and a clean worktree.</li><li>`npm ci`, then `npm run build`. Run the full current test list (all `test:*` scripts plus `tests/home-b2b.mjs`) and record **baseline pass/fail** before any edit.</li><li>Capture the **header computed-style snapshot** (Playwright) at 1440 and 390, at scroll 0 and 200, plus drawer and dropdown open. Store the JSON as the fixture for `tests/pub-header-parity.mjs`. Do the same for the baseline screenshots of the 7 widths ([09 §2](09-visual-acceptance-contract.md#2-viewport-matrix)).</li><li>Extract `About`, `Solutions`, `Partners` and `BusinessContact` from `Home.tsx` into the four new files **without changing the rendered markup**. Prove it by comparing the SSR HTML of `/` before and after: it must be byte-identical except for whitespace.</li><li>Add `public-tokens.css` (tokens, `.pub-type` scope, `.pub-section-head`, `.pub-eyebrow`, `.pub-text-link`, `.pub-media`, reduced-motion block) and import it after `brand-colors.css`.</li><li>Add the Inter latin preload to `prerender.mjs` and update `preload-output.mjs` to expect poster + 1 font.</li><li>Commit, push, read back the SHA.</li></ol> |
| Acceptance | <ul><li>SSR `/` identical after extraction.</li><li>Header snapshot test passes with zero diffs.</li><li>`pub-typography.mjs` passes: tokens exist and `.pub-type` resolves to Inter.</li><li>The build passes.</li><li>All baseline-passing tests still pass.</li></ul> |
| Tests | `npm run build`, `npm run test:header`, `node tests/pub-header-parity.mjs`, `node tests/pub-typography.mjs`, `npm run test:seo`, `npm run test:hydration`, `npm run test:catalog` |
| Evidence | Baseline test table; header snapshot JSON hash; SSR diff output (empty) |
| Handoff | Integration branch SHA → the parallel lanes open their WP branches from it |

### PUB-WP-02 — Asset curation implementation and Hero optimization

| Field | Contract |
|---|---|
| Owner | Gemini lane A |
| Allowed paths | See matrix (WP-02 row) |
| Dependencies | WP-01. Out-of-band source files for MDV-PH-01/03/04/05/06/11 (private handoff). |
| Design spec | [05 §2](05-homepage-section-blueprints.md#2-hero--performance-only), [07 §3](07-performance-engineering-plan.md#3-hero-media-plan), [03 §4](03-content-and-asset-governance.md#4-photo-inventory-and-art-direction) |
| Asset mapping | [03 §4.2](03-content-and-asset-governance.md#42-asset-to-section-mapping), with derivative names per [03 §4.3](03-content-and-asset-governance.md#43-asset-pipeline-rules-gemini) |
| Steps | <ol><li>**Assets first:** produce every derivative (AVIF + WebP, sizes and ceilings from 03 §4.3), strip metadata, blur the signage phone number in the PH-06 contact background, add `media-manifest.json` entries with `consent:"pending"`. Push.</li><li>Encode `hero-576` and `hero-480` per 07 §3.2. Verify with `ffprobe` (duration 132.13 ± 0.05 s, fps 30, size, faststart) and record a table.</li><li>Generate poster AVIF/WebP at 640 and 1024 from the same frame.</li><li>`HomeHero.tsx`: replace attach-on-mount with the 07 §3.3 sequence (`load` + `requestIdleCallback` + intersect + `canAutoplay()`), pick the rung by viewport, keep every state, label, CTA and the focus logic, poster `<picture>`. `hero-assets.json`: `{mp4:{576,480}, poster:{avif:{640,1024}, webp:{640,1024}}}`. Remove the WebM key only if the error path still falls back to the file link.</li><li>Grep-prove the unused `public/optimized/**`, `public/mirror/**` and the WebM have no references, then remove them. Record bytes.</li></ol> |
| Acceptance | <ul><li>Hero is visually identical: pixel diff ≤ 0.5 % at the poster and end-card states, 7 widths.</li><li>No `.mp4` request before `load` (waterfall).</li><li>Reduced-motion and Save-Data emulation show the brand/fallback state with a working play button.</li><li>Mobile gets the 480 rung; desktop 576.</li><li>LCP element is the poster `<img>` inside `<picture>`.</li><li>Every hero test passes, updated only where the asset paths changed.</li></ul> |
| Tests | `npm run test:hero`, `node tests/media.mjs`, `node tests/image-fallback.mjs`, `npm run test:seo` (preload), plus a manual DevTools waterfall (Fast 4G, 4× CPU) |
| Evidence | ffprobe table; byte table before and after; waterfall screenshots (mobile/desktop); hero screenshots |
| Handoff | Asset list with final paths to G-INT and lanes B/C/E |

### PUB-WP-03 — About and Stat Counter

| Field | Contract |
|---|---|
| Owner | Gemini lane B |
| Allowed paths | Matrix, WP-03 row |
| Dependencies | WP-01. WP-02 assets (panorama and hover images); until they exist, use the existing `recruitment-field` image as a placeholder in the panorama slot. |
| Design spec | [05 §3](05-homepage-section-blueprints.md#3-about-minh-đức--stat-counter) (copy, grid, card spec, responsive), [06 §3](06-motion-and-interaction-specification.md#3-about--stat-counter) |
| Steps | <ol><li>Rebuild `HomeAbout.tsx` markup: section classes `section-home-about pub-about pub-type`, keep `#about`, keep the CMS binding (heading/lead/detail with `LocaleProvider` handling), add the eyebrow, proof list, CTA row and panorama `<picture>`.</li><li>Stats: `homeStats` data with `claimStatus`, rendered as `.home-figures.pub-stats > a.home-figure.pub-stat` (keep the `home-figure` class) with label, numeral (`AnimatedNumber`), `<sup>` suffix, arrow, and the lazy hover picture.</li><li>`motion.tsx`: add the `duration`, `easing` and `staggerMs` props on the group and `pad` on the number. Defaults keep existing callers identical.</li><li>Update the `home-intro` seed strings in `cms-demo-seeds.ts` (vi only; translations go via G-INT catalogs). **Decision D-ABOUT-01:** if PO or G-INT rules that the seed edit counts as a "CMS change", revert that commit and keep the current CMS copy. The design does not depend on the copy.</li><li>CSS in `home-about.css` only, using tokens.</li></ol> |
| Acceptance | [09 §4.3](09-visual-acceptance-contract.md#43-about--stat-counter) all items |
| Tests | `npm run test:motion` (updated expectations for the home instance: 4000 ms expo-out, start delays 0/100/200/300), `node tests/home-reference-motion.mjs`, `node tests/cms-editorial.mjs`, `node tests/about-anchors.mjs`, `npm run test:hydration`, plus a new assertion: SSR shows final values `10+`, `500+`, `03`, `10.000+` and each card has `data-claim="unverified"` |
| Evidence | Screenshots at 1920/1440/1280/768/390/375/320; hover state at 1440; counter frame samples (t = 0/500/1000/2000/4000 ms) |
| Handoff | Strings table → G-INT |

### PUB-WP-04 — Service Showcase (Giải pháp nhân lực toàn diện)

| Field | Contract |
|---|---|
| Owner | Gemini lane C |
| Allowed paths | Matrix, WP-04 row |
| Dependencies | WP-01; WP-02 (MDV-PH-01 derivative for labor-leasing) |
| Design spec | [05 §4](05-homepage-section-blueprints.md#4-giải-pháp-nhân-lực-toàn-diện), [06 §4](06-motion-and-interaction-specification.md#4-solutions) |
| Steps | <ol><li>`ServiceCards`: card structure `a.service-gallery-card.pub-solution-card > picture.bg + .wrap-content(.title, .icon, .content, .cta)`. Keep one link per card; the CTA is a `span` inside the link.</li><li>Ratio and size per breakpoint; arrows placed outside at ≥ 1200 and below otherwise; pause button kept.</li><li>CSS hover/focus-within reveal at ≥ 1024 with `(hover:hover)`; touch and < 1024 layouts show title, description and affordance at rest.</li><li>`useHomeCarousel.ts`: make the interval 3500 and slide 500 configurable (defaults remain for other callers, e.g. careers and info carousels).</li><li>Change the `labor-leasing` photo to the MDV-PH-01 derivative.</li><li>Worker strip: restyle with tokens only (no content or route change).</li></ol> |
| Acceptance | [09 §4.4](09-visual-acceptance-contract.md#44-solutions) |
| Tests | `npm run test:carousel`, `node tests/home-b2b.mjs` (5 cards, hrefs, 5 unique images), `node tests/reference-structure.mjs`, `node tests/home-reference-motion.mjs` |
| Evidence | Rest, hover and focus screenshots at 1440/1280; 1024; 768; 390 at rest and after the swipe; keyboard walk-through GIF or frames |

### PUB-WP-05 — Customers & Partners

| Field | Contract |
|---|---|
| Owner | Gemini lane D |
| Allowed paths | Matrix, WP-05 row |
| Dependencies | WP-01 |
| Design spec | [05 §5](05-homepage-section-blueprints.md#5-khách-hàng--đối-tác), [03 §5](03-content-and-asset-governance.md#5-customer-marks) |
| Steps | <ol><li>`partners.ts`: add `homePartners` (12 entries, exact names, `verified:false`, no `logo`).</li><li>`PartnersGrid` in `PartnersStrip.tsx`: `ul.pub-partners-grid > li.pub-partner-tile`, each with a mark and sub-label. The accessible text is the full name (mark plus sub joined), with a `title` attribute.</li><li>`HomePartners.tsx`: section head (eyebrow, H2, description) plus the grid plus the `/partners` link. Section classes `section-home-partners pub-partners pub-type`.</li><li>Do not touch `PartnersStrip` behaviour for other pages.</li></ol> |
| Acceptance | [09 §4.5](09-visual-acceptance-contract.md#45-partners) |
| Tests | `node tests/partners.mjs` (updated: the home grid has 12 tiles and no `.partners-strip` on home; other pages unchanged), `node tests/home-b2b.mjs`, `node tests/info-v13.mjs` |

### PUB-WP-06 — Common Contact F02

| Field | Contract |
|---|---|
| Owner | Gemini lane E |
| Allowed paths | Matrix, WP-06 row (`Contact.tsx` read-only) |
| Dependencies | WP-01; WP-02 (contact background derivative) |
| Design spec | [05 §6](05-homepage-section-blueprints.md#6-liên-hệ--common-f02) incl. **D-CON-01** |
| Steps | <ol><li>`HomeContact.tsx`: keep `section#business-contact.home-b2b-contact` with `tabIndex=-1` and `aria-labelledby`, and add `pub-contact pub-type`.</li><li>Panel markup: background `<picture>` with `alt=""`, gradient, info column (eyebrow, H2 "Liên hệ với chúng tôi", lead, 3 contact rows from `company.ts`) and form card (H3 by mode, `ModeSelector generalFirst`, `ContactForm mode={mode} lockMode source="home-contact"`).</li><li>Mode state: default `F02`. When `location.hash === '#business-contact'` and the navigation key changes, set `F01` and pass `businessEntryKey={location.key}`, then focus the first F01 field (existing pattern from `ContactPage`).</li><li>Styling only in `contact-home.css`, scoped under `.pub-contact`. **Zero edits** to field schema, validation, submission, receipt or error code.</li></ol> |
| Acceptance | [09 §4.6](09-visual-acceptance-contract.md#46-contact) |
| Tests | `node tests/home-business-intro.mjs` (updated: H2 id and tel href retained; `.form-mode` now present on home with F02 first), `node tests/home-b2b.mjs` (update the "no `.form-mode`" assertion to "F02 default, F01 via hash"), `npm run test:review`, `node tests/s2-b2b-flows.mjs` if present, and the F01–F06 flow tests unchanged and passing |
| Evidence | Default F02, F01 via the hero CTA, validation error state, receipt state at 1440 and 390; keyboard path |

### PUB-WP-07 — News and Introduction Video

| Field | Contract |
|---|---|
| Owner | Gemini lane F |
| Allowed paths | Matrix, WP-07 row |
| Dependencies | WP-01 |
| Design spec | [05 §7](05-homepage-section-blueprints.md#7-tin-tức), [05 §8](05-homepage-section-blueprints.md#8-video-giới-thiệu) incl. **D-VID-01**, [06 §7–8](06-motion-and-interaction-specification.md#7-news) |
| Steps | <ol><li>`HomeNews`: keep the selection logic and rearrange into the 3/6/3 grid: B = lead, A = workers × 2, C = employers × 2 + hr × 2. Add `homeOverlay` and `homeCompact` variants to `EditorialCard`. Column headers link to the category pages. Keep the view-all link and the `/events` link.</li><li>`HomeVideoGallery`: featured and list composition; `<button>` triggers inside an `<a href=mp4>` no-JS fallback pattern (progressive enhancement: the button replaces the link after hydration); one `<dialog>` player per D-VID-01; keep error and autoplay-blocked messages.</li><li>CSS in the owned files only.</li></ol> |
| Acceptance | [09 §4.7](09-visual-acceptance-contract.md#47-news), [09 §4.8](09-visual-acceptance-contract.md#48-video) |
| Tests | `node tests/home-video-gallery.mjs` (updated for the dialog: open, Escape, focus return, src removed on close, one `<video>` in SSR), `node tests/editorial-reference.mjs`, `node tests/editorial-content.mjs`, `npm run test:seo` |

### PUB-WP-08 — Footer (08a) and Homepage integration (08b)

| Field | 08a Footer (lane G) | 08b Integration (G-INT) |
|---|---|---|
| Allowed paths | `src/Footer.tsx`, `src/footer-reference.css`, footer assertions in `tests/s2-common-audit.mjs` and `tests/s2-qa-flows.mjs` | `src/Home.tsx`, `src/home-reference.css` (dead-rule removal), `src/i18n-catalogs/**`, `src/i18n-generated/**`, `tests/reference-structure.mjs`, the `Contact.tsx` one-line export if needed |
| Dependencies | WP-01 | All lanes merged |
| Spec | [05 §9](05-homepage-section-blueprints.md#9-footer) | [05 §0](05-homepage-section-blueprints.md#0-unified-homepage-composition), [04](04-global-design-system.md) |
| Steps | Navy 5-column footer; services column from `pages/info/data.ts`; offices, phone, email and socials from `company.ts` unchanged; `overflow-wrap:anywhere` on email; keep classes and the h2 | <ol><li>Merge the lanes in the order 02 → 03 → 04 → 05 → 06 → 07 → 08a and resolve conflicts (shared files are G-INT only, so conflicts should be nil).</li><li>Apply every strings table to the catalogs and run `npm run generate:locales`; check en/zh/ko/ja quality manually for the new keys.</li><li>Update `reference-structure.mjs` (the same 7 section classes, plus `pub-*` modifiers and `[data-reveal]` presence).</li><li>Remove dead CSS.</li><li>Verify the unified rhythm (backgrounds alternate per [04 §3](04-global-design-system.md#3-grid-container-rhythm)).</li><li>Run the full build and every test.</li></ol> |
| Acceptance | [09 §4.9](09-visual-acceptance-contract.md#49-footer) | All of [09](09-visual-acceptance-contract.md) §3–§5 pass in a self-check before WP-09 |

### PUB-WP-09 — Visual refinement and responsive, functional, accessibility and performance QA

| Field | Contract |
|---|---|
| Owner | **Independent reviewer** (a separate Gemini agent that did not write WP-02…08; read-only on `src/**`) |
| Dependencies | WP-08b SHA |
| Scope | Run all of [09](09-visual-acceptance-contract.md) (viewport matrix × 5 locales for home; header parity; per-section checklists; regression checklist), and [07 §5](07-performance-engineering-plan.md#5-measurement-protocol-gemini-pub-wp-09) (5 + 5 Lighthouse runs, candidate vs Live control), axe-core scan (0 critical/serious) at 1440 and 390, keyboard-only walkthrough, screen reader spot check (NVDA + Chrome) on About, Solutions, Contact and the Video dialog, and 200 % zoom at 1280. |
| Output | A defect list (`DEF-xx`, severity, section, viewport, locale, screenshot, expected vs actual) as a PR comment. G-INT or the lane fixes the defects; WP-09 re-verifies until no Critical or High defect remains. Medium defects need PO-visible justification. |
| Acceptance | Zero Critical/High; budgets met or justified; header parity 0 diff; F01–F06 flows pass; no overflow at 320; no broken links (`npm run test:sitemap` plus a link crawl of home) |

### PUB-WP-10 — Immutable Preview and final handoff

| Field | Contract |
|---|---|
| Owner | G-INT |
| Steps | <ol><li>Freeze the candidate SHA (after WP-09 passes).</li><li>Confirm the Cloudflare Workers branch Preview built **that exact SHA** (bot comment and check run) and record the Preview URL and Workers deployment/revision ID.</li><li>Confirm `ci-preview-gate.yml` succeeded for the SHA and record `preview-dist.tar` SHA-256 and the uploaded artifact digest (same procedure as PR #68).</li><li>Smoke the Preview URL at 1440 and 390 in vi and en (home, `/contact`, one service page, `/admin-demo` load).</li><li>Post the Checkpoint v1 JSON on #62 and update the Draft PR body. Status `READY_FOR_HANDOFF` plus the release blockers ([00 §4](00-executive-design-direction.md#4-publication-blockers-preview-may-proceed-live-release-may-not)).</li></ol> |
| If Preview cannot build | `BLOCKED_PREVIEW_CONFIG` / `BLOCKED_PREVIEW_CREDENTIALS` with evidence. Never deploy through an alternative route. |
| Forbidden | Deploying to Live, merging to `prototype`/`main`/`preview`, running `pages:prepare` |

## 5. Estimated effort (for scheduling, not commitment)

| WP | Size | Notes |
|---|---|---|
| 01 | M | Extraction plus snapshot fixtures |
| 02 | M–L | Encoding and asset generation dominate |
| 03 | M | |
| 04 | M | |
| 05 | S | |
| 06 | S–M | |
| 07 | M | Dialog plus test rewrite |
| 08a | S | |
| 08b | M | i18n review of 5 locales |
| 09 | M | Repeat until clean |
| 10 | S | |
