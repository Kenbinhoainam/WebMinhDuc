# Direct Official Prototype Release Packet — Corporate Blue V6 (Strict Canva & HR2B Motion Conformance) + Hardened CMS V5.1

- **Release Target State:** `PUBLIC_CORPORATE_BLUE_V6_EXACT_CANVA_HR2B_MOTION_PR_READY` *(awaiting remote CI verification & PO authorization)*
- **Authorized Official Prototype Targets:**
  - **Public Website:** `https://kenbinhoainam.github.io/WebMinhDuc/`
  - **CMS V5.1 Demo:** `https://kenbinhoainam.github.io/WebMinhDuc/admin-demo/`
- **Hosted Preview Policy:** **Direct Official Prototype Release** — no separate Hosted Preview or Cloudflare Preview deployment is required prior to authorized GitHub Pages publication, while Workers (`/`) compatibility remains verified.
- **Tooling Rule:** **ZERO Claude usage.**

---

## 1. Source Lineage & Locked Surface Guarantees

| Role | Branch / Ref | Commit SHA / Digest |
|---|---|---|
| **Active Official GitHub Pages Release (`PR #81` / Batch 03 R3)** | `feat/visual-assets-batch-03` | Source SHA `6194a7822a152f6d7c0010e5d9f1ac6d8c9b87be` · Actions release run `48235034319` · GitHub Pages tar SHA-256 `03d5b0f694f57c893dd804598e5c3b65e22078b28a9788824a282253c953d6db` |
| **Prior Live Baseline & Rollback Anchor (`PR #80` / `PUB-SVC-DS-01`)** | `feat/pub-svc-ds-01-services-directory` | Source SHA `6fdeb3ebacead39718beceb1a2514eb6625d827d` · Actions release run `48216019503` · GitHub Pages tar SHA-256 `7c31c91f78c768b4be060111f7b41fefec340d27801f69b6baa436f400031d0d` |
| **Prior Live Baseline (`PR #77` Wave E)** | `feat/cms-v2-public-hotfix` | Source SHA `5ebaacfa0437a7c35a0ac785fc67d27f4d7d462a` · Actions release run `48031961328` · GitHub Pages tar SHA-256 `0f65832999f5b590621c239bbc664beb8463568ca6ea00d8d4cdd1013d96649c` |
| **Visual Asset System — Batch 02 (`PR #78` — integrated)** | `feat/visual-assets-batch-02` | Source SHA `4fb1b9c7b2ec6e807b48c0689f9abc253b922059` · Actions release run `48064147986` |
| **Visual Asset System — Batch 01 (`PR #76` — integrated)** | `feat/visual-assets-batch-01` (merged ancestor `f38f7a3c`) | Source SHA `f38f7a3ccb0a2e1e0987e48319ef9a25e3b18437` |
| **Visual Asset System — Batch 03 R3 (`PR #81` — RELEASED)** | `feat/visual-assets-batch-03` (branched from `6fdeb3eb`) | Source SHA `6194a7822a152f6d7c0010e5d9f1ac6d8c9b87be` · `CI Preview Gate` run `48233960515` · `Governance CI` run `48233960669` · Release run `48235034319` (`success`) · PO Approval `https://github.com/Kenbinhoainam/WebMinhDuc/pull/81#issuecomment-7541230325` |

- **Unified Candidate Scope:** Combines 14-target visual/sizing audit fixes (`DEF-01`..`DEF-06`) with the container rail & `/contact` sticky-map alignment and `/about-us#open-letter` isolated portrait cutout (`openletter-leader-duong-thi-luyen-cutout.webp`, preserving existing Leadership cards and authentic executive identity; `0` generative AI assets integrated yet). Locked header (`Header.tsx`, `sprint-navigation.css`, `locale-selector.css`), CMS V5.1 Light/Dark/System (`cms-v5/`, `/admin-demo/`), security scripts, and `release-and-rollback.yml` remain unchanged from `369f9824`.

### Verified Continuation Scope Over `5601570352e180e37442c1677a7c88d6028edda0`
1. **Locked Surfaces Untouched (`0` diff lines):** `src/Header.tsx`, `src/sprint-navigation.css`, `src/locale-selector.css`, `cms-v5/src/**`, `src/admin-demo/**`, `scripts/security/**`, `src/education-data.ts`.
2. **Homepage Canva Page 1 Consultation Form (`src/HomeContact.tsx`, `src/contact-home.css`):** Replaced Homepage F01/F02 tab switch with one general consultation card matching Canva Page 1 (`Để lại thông tin nhận tư vấn`: Name, Phone, Email optional, Company optional, 6 canonical Services, Notes), persisting `company`, `service` (`context`), and `notes` into CMS V5.1 `F02` Leads without changing `/contact`, `/services/*` `F01`, or CMS UI.
3. **Cinematic Hybrid Video Modal (`src/VideoLightboxDialog.tsx`, `src/video-modal.css`, `src/HomeAbout.tsx`, `src/HomeVideoGallery.tsx`):** Fixed missing `<dialog.pub-video-dialog>` styling regression across desktop & mobile; unified both sections into one accessible lightbox component featuring dark-navy blurred backdrop, viewport-capped 16:9 stage (`scrollHeight === clientHeight`), speed selector (`0.75x–1.5x`), collapsible 5-video drawer, chapter seek bar, buffering/error/retry/gesture states, scroll lock, and Escape/backdrop/unmount focus cleanup.
4. **Withheld Legacy Asset Purge & External Asset Handoff System:** Purged active usage of `team-flag-salute.webp` in `src/editorial-data.ts` (replaced with audited `culture-birthday.webp`); built the private offline-only ChatGPT Visual Asset Handoff package (manifest, inventory, art direction, P0–P2 prompts, placement sheet, provenance register, and deterministic image validator/integrator) strictly outside the public repository.
5. **MASTER `POST-01..06` Closure:**
   - `POST-01` (`src/CorporateLayers.tsx`, `src/corporate-v6-pages.css`): Rebuilt `BusinessSetupDiagram` into left-anchored 5 stacked isometric Corporate Blue discs with card-anchored dashed horizontal connectors across staggered 2-column pillars.
   - `POST-02` (`src/pages/info/AboutPage.tsx`): Reconciled `#open-letter` closing to institutional `Trân trọng,` / `Công ty TNHH Nhân lực Minh Đức Vina` (preserving all 3 leaders in `#leadership`).
   - `POST-03` (`src/pages/info/ServicesPages.tsx`, `src/cms-demo-bridge.ts`): Cleared hardcoded program IDs from general `F05` student admissions inquiries.
   - `POST-04` (`package.json`, `.github/workflows/ci-preview-gate.yml`): Integrated `npm run test:v6` (`tests/rev-v6-contracts.mjs`) into CI preview gate.
   - `POST-05`: Captured section/route before/after Playwright evidence across all `14` Canva targets (`0` broken images, `0` overflows, `0` Axe critical/serious violations across `8` routes, Firefox + WebKit smoke pass).
   - `POST-06` (`.github/workflows/ci-preview-gate.yml`, `docs/releases/*.json`, `docs/public-v6/*.md`): Reconciled rollback baseline from `cca10ef7` to live release `5601570352e180e37442c1677a7c88d6028edda0` (`23711f9040ca2a37078efc36649e874afb4fc12af094b32413b15644b1ba475a`).

---

## 2. Verified Local Pre-Push Gate Summary

| Gate Category | Evidence & Scope | Verified Result |
|---|---|---|
| **GitHub Pages (`/WebMinhDuc/`) + Strict Scan** | `npm run build` + `scan-artifact.mjs --dir dist` | `636` files, `402` scanned text files -> **`findings_count: 0`, `status: "PASS"`** |
| **Workers Profile (`/`) + Strict Scan** | `WORKERS_CI=1 npm run build` + `scan-artifact.mjs --dir dist` | **`0` findings, `status: "PASS"`** |
| **SAST, CMS Unit, XLSX, i18n & Governance** | `sast-static-check.mjs`, `cms-v5` `typecheck` + `test:data`, `test:xlsx`, `audit:i18n`, `verify-po-approval`, `prepare-rollback-artifact`, `check-docs.py`, `npm audit --omit=dev` | `234` code files + `5` workflows = **`0` findings**; `33/33` Vitest; `0` UI i18n leaks; `86/86` managed docs = `errors: []`; **`0` production vulns** |
| **Deterministic `dist/` Checksums** | Local manifest (`636` files, `100,076,466` B) | Manifest SHA-256 `bf56dfa0a2be1bb4ead8ad281ba49ef8a0bca62c351a7ebbd702b619ee1a3af2`; `index.html` `1c1aadeae25a42bb3ea007ea2f18aee3893934e1456b0549eeed3153c1bf7703`; `admin-demo/index.html` `c0304fa8bf55664ba1766d33cc7a251a808f6f80ab2c2ab80f10b933501a59d3` (**byte parity verified**) |
| **Canonical, Unlinked & CMS E2E Suites** | `tsc --noEmit`, all `12` canonical npm suites + `rev-v6-contracts.mjs` + `6` reconciled unlinked suites + `cms-demo-integration.mjs --no-screenshots` | **`0` failures** (`Matrix 138 cells`, `Axe 28 audits`, `DEMO-01..DEMO-09`; 3 legacy inline `/admin-demo` Sprint-2 tests cleanly recorded as superseded by CMS V5.1) |
| **Playwright Multi-Browser, 5-Locale & Axe** | `74` captures (`320–1920px`), `10` Firefox/WebKit checks, `35` mobile locale checks, `11` Axe public routes | **`0` errors, `0` overflows, `0` broken images**; **`0` critical/serious `axe` violations across all `11` Public audits** |
| **Lighthouse (`6 / 6` Gzip Runs)** | Home, About, Article Reader × Desktop & Mobile | Desktop: **100 / 100 / 100** Perf (`100` A11y / `100` BP); Mobile: **98 / 99 / 98** Perf (`100` A11y / `100` BP, `LCP 1656–2258ms`, `CLS 0–0.0269`) |
| **Independent Visual & Motion Review (Gemini)** | Read-Only Reviewer | **`APPROVED_WITH_MINOR_NOTES`** (**`15 / 15` targets scored `95–98 / 100`**, `0` Critical/High/Medium, `REV-01`..`REV-13` **PASS**) |

---

## 3. GitHub CI, Official Pages Workflow Inputs & `github-pages` Deployment Rules

### Step A — Draft PR & Authoritative Ubuntu `pages-dist.tar` Digest
1. Push `refine/pub-v6-strict-reference-conformance` cleanly to `Kenbinhoainam/WebMinhDuc`.
2. Ensure Draft PR (`refine/pub-v6-strict-reference-conformance -> release/cms-v5-1-official-prototype` or configured target) runs `.github/workflows/ci-preview-gate.yml` on `ubuntu-24.04` and records the authoritative GNU `tar` `pages-dist.tar` SHA-256.

### Step B — PO Release Approval Directive (5-Line Structured Format)
Per `scripts/security/verify-po-approval.mjs`, `ALLOWED_APPROVER` (`Kenbinhoainam`) MUST post a plain-text (non-fenced, non-blockquote) comment on the public `Kenbinhoainam/WebMinhDuc` PR or Issue using:

```text
PO_DECISION: APPROVED
ACTION: release
TARGET: official-github-pages
SOURCE_SHA: <EXACT_40_CHAR_REMOTE_SOURCE_SHA>
ARTIFACT_SHA256: <EXACT_64_CHAR_PAGES_DIST_TAR_SHA256_FROM_CI_PREVIEW_GATE>
```

### Step C — `github-pages` Environment Rule & `Live Release & Rollback` Workflow Inputs
`.github/workflows/release-and-rollback.yml` deploys via the `github-pages` environment (`actions/deploy-pages`) after PO approval (`po_approval_url`). Never run `pages:prepare` or push directly to `main`, `prototype`, or `gh-pages`.

---

## 4. Immediate Post-Release Smoke QA Checklist
After PO approval and `release-and-rollback.yml` completion:
1. Verify HTTP `200` on `https://kenbinhoainam.github.io/WebMinhDuc/`, `/about-us`, `/services/hr-consulting`, `/jobs`, `/careers`, `/education`, `/news`, `/news/nhu-cau-tuyen-dung`, `/partners`, and `/admin-demo/`.
2. Verify canonical phone `0364 562 868` / `tel:+84364562868` across home/footer/contact and exact `80px` desktop Locked Header across routes and 5 locales (`VI`, `EN`, `ZH`, `KO`, `JA`).
3. Verify `/about-us#open-letter` representative cutout + `POST-02` institutional signoff (`Trân trọng,` / `Công ty TNHH Nhân lực Minh Đức Vina`), `#leadership` 3 cleared portraits, `#achievements` 3 redacted certificates + modal, `/services/hr-consulting` `POST-01` 5-disc stacked diagram, Homepage single Canva P1 consultation form -> CMS `F02` Leads (`company` & `service`), Cinematic `<VideoLightboxDialog>`, and `/news/:slug` `<ReaderConsultationCard />`.
4. Verify `/jobs` `Công ty` tab, `/careers` `'CAREER-OPEN'`, `/services/college-admissions` `<AdmissionsCoopBand />` (`POST-03`), `/admin-demo/` Light/Dark isolation.

---

## 5. Rollback Runbook (Verified Prior Live Baseline)
If any post-release regression occurs, post a 5-line `ACTION: rollback` comment from `Kenbinhoainam` on `Kenbinhoainam/WebMinhDuc` referencing:
- `action`: `rollback`
- `source_sha`: `6fdeb3ebacead39718beceb1a2514eb6625d827d`
- `expected_artifact_sha256`: `7c31c91f78c768b4be060111f7b41fefec340d27801f69b6baa436f400031d0d`
- `po_approval_url`: `https://github.com/Kenbinhoainam/WebMinhDuc/pull/...#issuecomment-...` *(new rollback comment URL)*
- `reason`: `Rollback to verified PUB-SVC-DS-01 live baseline (Actions release run 48216019503)`
