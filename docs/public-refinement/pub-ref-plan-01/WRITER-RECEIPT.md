# PUB-REF-PLAN-01 · Writer receipt and verification record

| Field | Value |
|---|---|
| Task | `PUB-REF-PLAN-01`: Public homepage research and design blueprint (planning only) |
| Date | 2026-12-04 (ICT) |
| Agent | Antigravity planner (Claude Opus 5.5), single Git writer and integrator |
| Receipt comment | [#62 comment 7411394133](https://github.com/Kenbinhoainam/WebMinhDuc/issues/62#issuecomment-7411394133) |
| Repository | `Kenbinhoainam/WebMinhDuc` (public) |
| Base and stage start | `release/cms-only-live-20261202` @ `5588a517436677817fd0531de5a19ccfbdab070e` |
| Branch / worktree | `docs/pub-ref-plan-01` / `pub-ref-plan-01` |
| Allowed paths | `docs/public-refinement/pub-ref-plan-01/**` |
| Forbidden (verified untouched) | `src/**`, `public/**`, `tests/**`, `scripts/**`, `package*.json`, `.github/**`, `AGENTS.md`, every other `docs/**` path, refs `main`/`prototype`/`gh-pages`/`preview` |

## Research dispatch

Actual runtime record, not simulated. Subagents ran through `invoke_subagent`; each was read-only on the repository.

| Role | Type | Output |
|---|---|---|
| HR2B reference measurement (stat block, solution cards) | browser | Measurements, motion samples, screenshots (private) |
| Success HR typography, partners, contact | browser | Typography table, section measurements (private) |
| Minh Đức Corp news, video, footer | browser | Measurements, playback behaviour (private) |
| Webflow templates and staffing showcase | browser | Demo verification, section ratings |
| Framer templates and industry sites | browser | Demo verification, section ratings |
| Live homepage baseline | browser, plus a planner Playwright script for exact widths | Section inventory and screenshots |
| Photo curation and business facts | self (Drive read-only) | Private inventory, contact sheets, sanitized summary |
| Performance baseline | self | Lighthouse 3+3 runs, video audit |
| Source architecture audit | research | Component, test and governance map |

Design decisions, scoring and synthesis were done by the planner.

## Privacy record

- Private and kept outside git: the legal dossier, company profile, 20 photo originals, contact sheets, the photo crosswalk, claim evidence with page references, reference-site screenshots, Lighthouse raw JSON.
- Committed: sanitized facts, sanitized asset IDs, and Live-site baseline screenshots (a public site already).
- No Drive sharing was changed. No `gdrive mutate` command was run.

## Independent review

A read-only reviewer subagent checked the first pushed revision (`701934421af55a438b777afafe53690b0b2e5b39`) against `src/` and `tests/` at base `5588a517`. It found 3 Critical, 5 High, 6 Medium and 1 privacy finding. All were resolved in the following commit:

| Finding | Problem | Resolution |
|---|---|---|
| C1/C2 | Shared suites `home-b2b.mjs` and `reference-structure.mjs` were owned by one lane | Both now belong to G-INT; lanes send assertion diffs and accept on their own tests |
| C3 | `ServiceCards` is shared by the About and Services pages | Redesign moved into a `variant="home"` |
| H1 | Contradiction on the hero WebM | Existing WebM kept as the never-prefetched fallback; no new WebM |
| H2 | `hero-assets.json` changes would break readers | Keys are additive only; G-INT owns the prerender `imagesrcset` in WP-01 |
| H3 | `ModeSelector` export came too late for WP-06 | Moved into WP-01 |
| H4 | Wrong claim about the F01 hash mechanism | Rewritten as new, hydration-safe parent-owned mode state |
| H5 | `home-business-intro.mjs` change was understated | Declared a full rewrite, with the CSS-removal ordering stated |
| M1–M6 | Carousel and counter API wording, the metric-replay rewrite, `card.photo`, budget figures, footer site-wide regression | Corrected |
| P1 | Account-specific Cloudflare subdomain in a public doc | Replaced with a pattern |

## Verification

Results are recorded in the checkpoint comment on #62 after push:

- local link check over this folder;
- path-scope check (`git diff --name-only 5588a517..HEAD` ⊆ allowed paths);
- PII and secret grep;
- `scripts/governance/check-docs.py`.
