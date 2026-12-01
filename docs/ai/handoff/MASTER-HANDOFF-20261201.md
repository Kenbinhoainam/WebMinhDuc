# MinhDucWeb — MASTER succession handoff

**Snapshot:** 01/12/2026, ICT · **Status:** READY_FOR_SUCCESSOR_ACCEPTANCE (not a transfer of account ownership or new execution authorization).

## 1. Role and scope

The receiving MASTER is the single coordination point for the project, independent of any AI provider. PO remains the final authority for scope, new SDD choices, access, release, and commercial commitments. Do not treat the outgoing MASTER's chat history as a canonical source. Read GitHub and exact approvals; escalate conflicts. The objective is a flagship staffing-company Public Website and custom CMS, with strong B2B communication, a clear B2C recruitment/education journey, five locales (VI/EN/ZH/JA/KO), accessibility, responsive coverage, and a controlled transition from prototype to production. Quality target 95–100/100; approved minimum 90/100 with no Hard Gate FAIL.

- Repository: https://github.com/Kenbinhoainam/WebMinhDuc
- Master tracker: https://github.com/Kenbinhoainam/WebMinhDuc/issues/40
- Live GitHub Pages: https://kenbinhoainam.github.io/WebMinhDuc/
- Legacy Worker version observed during R4/UI-07 audit: https://64a3562e-webminhduc.keybinhoainam.workers.dev/ — **not the approved current candidate URL**. Confirm actual alias and immutable version in #43.
- Preferred Codex environment: WebMinhDuc; alternative executors are allowed if capability and permissions are verified.
- Customer/source materials and original media are private input where applicable; obtain authorized access from PO through a private channel, not a public issue. Never share credentials or raw personal information.

## 2. Operating rules

Read AGENTS.md, docs/governance/source-of-truth.md, docs/governance/github-operations-policy.md, docs/ai/multi-agent-protocol.md, docs/ai/relay/TASK-CONTRACT.md, docs/operations/preview-first-policy.md on current verified source. Use Spec-Driven Development: distinguish requirements, proposed choices, approvals, implementation, test, acceptance, release. Preserve already approved choices; new behavior, design beyond approved scope, rights, architecture, or production/commercial changes require specific approval. No blanket approval inferred from this handoff.

GitHub is the single source of truth for code and sanitized documentation. Record work item, agent/runtime, branch/worktree, exact base/stage-start/head SHAs, allowed paths, evidence, tests and blockers. One writer per file, distinct branches, integrator owns shared files. No claims of dispatched agents or passed tests without evidence. Prefer actual tool capabilities over fictional model/subagent availability. Recheck remote HEAD and verify diffs after every write. Keep historical artifacts; do not merge old unrelated branches wholesale, delete refs or rewrite history without specific authorization. Preserve existing private access boundaries; no PII, raw private Drive identifiers, passwords, API keys or contracts in public GitHub.

Preview First: integrate candidates only into authorized Preview flow, exact artifact/source/version mapping, independent QA and PO acceptance. No Live release, default-branch merge, production provisioning or real data without applicable separate authorization.

## 3. Verified GitHub snapshot

| Ref | Full SHA | Meaning |
|---|---|---|
| main | 0ae3b3e4c836ffdd06c7ccc87c2d450bcbd164ab | clean source + governance |
| preview | 804807beab0a81b4ae521d5fdbc6fd31e5b580ec | clean source with hosting fixes; latest verified Preview build |
| prototype | 994141da4d153c6a148e93dfde270c5578f7d39e | Live Pages branch; do not alter |
| tested CMS baseline | 7c02dbb4a60d8b1557a82680e183cdb52b43526f | historical H2 16 AC/30 subcases/5 demos PASS |
| previous release receipt | 4485f93bf689acf1719c9344c74369d68a0f5efb | PO-authorized R2+CMS release; not current branch HEAD |

Refs are time-bound, refresh on acceptance. Latest verified issue list: 8 open #6, #8, #16, #40, #42, #43, #46, #47. Latest open PR list: 14 (#14, #17, #30, #33, #37, #39, #44, #45, #48, #49, #50, #51, #52, #54). This is not a merge/closure instruction. #53 hosting fix integrated into Preview per #43 checkpoint; preserve provenance.

### W0 critical path
[UI-06 latest checkpoint](https://github.com/Kenbinhoainam/WebMinhDuc/issues/43#issuecomment-7300864243) · [Cloudflare build](https://github.com/Kenbinhoainam/WebMinhDuc/runs/142004726227) · [CI hosted verification](https://github.com/Kenbinhoainam/WebMinhDuc/actions/runs/46576060293/job/142398718304).
- Build ID 5397532e-f05a-4dfa-a6e9-f1c68b23d816 on preview@804807be: success reported; 40/40 Chromium cases, 553/553 matching public file bytes and browser navigation custom HTTP 404 on alias.
- Still **BLOCKED_PREVIEW_CREDENTIALS**: retrieve Deployment ID and immutable URL/version association via authorized Cloudflare log/access, retest immutable URL, record actual source SHA, digest, version/deployment, alias and rollback. Do not claim W0 PASS merely from alias success. Old Worker version 64a3562e was from prototype@994141da; historical canonical errors are not evidence of latest candidate regression.
- [W0 docs PR #44](https://github.com/Kenbinhoainam/WebMinhDuc/pull/44) latest checkpoint docs SHA bc887e15bcbf7b72db02932a3cc07b047a9f61c5; [QA PR #52](https://github.com/Kenbinhoainam/WebMinhDuc/pull/52) QA SHA 9cd50f90c9a34beb588b3682b86ffc702afaa0c4. Read current versions before modifying. No source writers activated in that checkpoint.

## 4. Approved decisions (do not reapprove)

### Public prototype
[Public SDD PR #37](https://github.com/Kenbinhoainam/WebMinhDuc/pull/37) @ dae729523003654cc00b52e96f0cb33af70ece9e: 5 SPEC / 5 effective DEC-PUB / 25 AC, H1.5 Round 2 7/7. [P3 plan PR #41](https://github.com/Kenbinhoainam/WebMinhDuc/pull/41) @ eff34a4cf5dfb0a4c949830be00788d15046a0ee. Maintain sitemap 7 top-level/14 child items, 5 locales, video 16:9/no loop and existing approved behavior except explicit latest decisions.

[R4 binding approval](https://github.com/Kenbinhoainam/WebMinhDuc/blob/01f08a5d8dc8d0f27157afd6a8d4cab90ac804de/docs/plans/flagship-r4-art-direction-20261130/R4-PO-APPROVAL-AND-WAVE-SCOPE.md), [PR #49](https://github.com/Kenbinhoainam/WebMinhDuc/pull/49), approved candidate 9547cd50bd778d06be52664db91fe30fc1213afb, record 01f08a5d8dc8d0f27157afd6a8d4cab90ac804de:
- DEC-R4-01 Industrial Precision Editorial (Direction A), **Plus Jakarta Sans display + Be Vietnam Pro body**, self-host WOFF2, licensed assets, Latin/VI and CJK fallback. Inter/Roboto initial selection superseded.
- DEC-R4-02 navy #10233d in KPI, comparison header and footer base.
- DEC-R4-03 About Home 4:3 and Services Bento 2+3.
- DEC-R4-04 AboutTeam direct descriptions and two Careers carousels to static grid, **keep Consultation form behavior/payload unchanged**.
- DEC-R4-05 active education nav = Việc làm, no sitemap change.
- DEC-R4-06 approved R4 nine-axis 100-point rubric + Hard Gates, retain P3 rubric and actual test evidence, no self-awarded scores.

### CMS prototype
[PR #50 approval](https://github.com/Kenbinhoainam/WebMinhDuc/blob/681ba6073ae890db55e76f82edc077401febde9e/docs/specifications/cms-flagship-20261130/CMS-FLAGSHIP-PO-APPROVAL.md), reviewed SHA a8bf9cdb67d19fe2b35132c840ccff8029da56d9: Option A, PO-CMS-F01..06 + UX-01..14, CTA education F07/UX15 deferred, F08 expanded Unsaved Guard deferred. Existing 16 AC/30 subcases/5 demos, F01..F06, draft/published isolation, in-memory session/reset, Vietnamese ADMIN / 5 public locales, AI mock only. No real API/data. CMS-01 shell/primitive contract then CMS-02 modules; shared typography via UI-06 ownership. [Tracker #46](https://github.com/Kenbinhoainam/WebMinhDuc/issues/46).

### Production direction
KT01–06 direction: Next.js + TypeScript, Spring Boot backend, custom CMS, PostgreSQL, self-managed VPS/cloud; Redis/search only with measured need. Current prototype React/Vite demo is not production. [Architecture PR #17](https://github.com/Kenbinhoainam/WebMinhDuc/pull/17), [P-ARCH PR #48](https://github.com/Kenbinhoainam/WebMinhDuc/pull/48) @ 14117ec541b9bcb58482b53187ee9ab7a40e32fd — 15 docs, 9 PARCH-PO decisions pending in latest #16. Production commercial/requirements approval and scope must be reconciled through authorized private documentation. Do not infer production approval from prototype choices.

## 5. Agent ledger and outstanding handoffs

| Agent | Evidence / status | Next |
|---|---|---|
| R1 business/content | PO reported results; not yet found as GitHub handoff in #47/PR search | obtain existing report, sanitize, evidence + verified facts |
| R2 photo/media | PR #51 @ 4850940d7f9568db9fac39f0a932c07c75a11151 | 96 folders/1,010 files; 201 images audited; 13 P0 slots, 44 total; 12 decisions/rights/privacy still need PO |
| R3 video/motion | PO reported results; not yet found as GitHub handoff | obtain existing report, scene index, verified poster/chapter candidates |
| R4 design | PR #49, 6 decisions approved above | incorporate scope, no redundant approval |
| CMS | PR #50 Option A approved | CMS-01 receipt then CMS-02 |
| UI-06 | PR #44/#52/#53, W0 credentials blocker | close W0, assign exact receipts |
| UI-07 | PR #54 @ 95cbc0296d3f2fdd5f4b5f4601a1049ec3e1e19b | baseline complete; 19 findings (12 major, 5 minor, 2 polish), 206 browser checks, 98 screenshots; run independent After audit on W3 SHA |
| P-ARCH | PR #48 candidate | gather PO gate decisions and Sprint P1 authorization |

[Research #47](https://github.com/Kenbinhoainam/WebMinhDuc/issues/47). R2 reported sensitive media exposure and historical public link issues; verify and contain source access with PO/Drive admin promptly. Do not copy raw personnel files/links/crosswalk into public repo. No automatic bulk deletion of 162 proposed removable files; require usage scan, explicit approval and regression. Use only rights-cleared media; if blocked, retain verified safe fallback. [UI-07 evidence checkpoint](https://github.com/Kenbinhoainam/WebMinhDuc/issues/40#issuecomment-7284700417). Baseline historical test findings (including hero replay timing and canonical mismatch) need exact-current-SHA reproduction before fixes; not equivalent to final QA.

## 6. Execution order and parallelism

1. **W0:** resolve remaining Cloudflare immutable version/deployment proof; confirm source/build digest and owner custody. Obtain approved scope/receipt before code. In parallel, request existing R1/R3 handoffs, settle critical privacy and P0 media decisions, and prepare production PO decision batch. No need to rerun completed research.
2. **W1:** after W0 PASS and explicit writer receipts, UI-01 Public Foundation and CMS-01 Admin Foundation run in parallel only on disjoint paths. Update old W1 allowlist to include approved font/license/preload and nav with shared-path owner. Rebase/replace old branch safely on verified clean Preview source; do not accidentally use historical CMS branch. Require exact FOUNDATION_READY and CMS contract SHA before downstream writers.
3. **W2:** UI-02 B2B services, UI-03 Home/Jobs/Careers, UI-04 education, UI-05 About/contact/editorial/mastheads; separate branch/worktree/allowlist. CMS-02 separate after CMS foundation; integrate approved assets only via assigned media ownership. R1/R3 input may fill approved slots but new claims/design require proof/approval.
4. **W3:** UI-06 sole integration of shared components/data/catalog/SEO, ensure root hosting and Pages compatibility, preserve all six forms and CMS demo semantics. Candidate SHA and clean build, regression evidence.
5. **W4:** UI-07 independent After QA (25 Public AC + 16 CMS AC/30 subcases/5 demos + 14 CMS UX AC = 55 AC groups; new R4 decisions also tested), P3 scorecard + approved 100-point R4 rubric, responsive, five locales, keyboard/focus/contrast/reduced motion, performance/font loading, privacy. Fix/retest actual findings. No Hard Gate FAIL or unresolved blocking defects.
6. **W5:** exact-source/digest/immutable and alias Preview, Before/After, PO review and design freeze. Separate approval before Live release.
7. **Production P1 (parallel preparation, separate implementation gate):** approve PARCH-PO decisions for synthetic F01 vertical slice, exact requirements/commercial revision, ADR/runtime pins, repo/base, auth/QA/staging custody, authorized start. [P1 brief](https://github.com/Kenbinhoainam/WebMinhDuc/blob/14117ec541b9bcb58482b53187ee9ab7a40e32fd/docs/architecture/production/2026-11-30/SPRINT-1-PRODUCTION-BRIEF.md) PB-01 foundation, PB-02 OAS/migration, PB-03 public F01, PB-04 CMS inbox, PB-05 staging QA. No real applicant data, production database, live rollout or optional integrations by default. Only approved slice can start independently of minor prototype polish.

## 7. Incoming MASTER first response

1. Read this file, latest #40 and #43, #46, #47, #16; check remote refs and open PRs/issues.
2. Report capabilities actually available: GitHub read/write, source checkout/build/test/browser, Cloudflare read/deploy, approved private Drive, ability to dispatch agents. Record blocked capabilities without inventing.
3. Reconcile latest checkpoint, active writer receipts, handoffs and pending PO decisions. Do not claim inherited authority to sign or merge.
4. Submit concise status, critical path, parallel tasks, exact next action, decisions needed and evidence. Publish a sanitized takeover receipt in #40 once PO identifies/authorizes successor, including receiving MASTER identifier, timestamp, verified snapshot and accepted boundaries.
5. Treat the existing MASTER as outgoing coordinator after acceptance. PO retains ownership of GitHub, Cloudflare, private sources, budget and release authority.

**Handoff readiness:** prepared from GitHub read-back; not yet accepted by a named receiving MASTER. No permissions changed, application code modified, deployment triggered or production implementation authorized by this document.
