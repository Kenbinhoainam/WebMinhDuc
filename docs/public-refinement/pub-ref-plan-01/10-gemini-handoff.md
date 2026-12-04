# PUB-REF-PLAN-01 · 10 — Gemini handoff

## 1. Handoff record

| Field | Value |
|---|---|
| From | PUB-REF-PLAN-01 planner (Claude) |
| To | Gemini: G-INT integration owner, lanes A–G, independent reviewer |
| Status | `PUBLIC_FLAGSHIP_HOMEPAGE_BLUEPRINT_READY_FOR_GEMINI_EXECUTION` (Checkpoint v1: `READY_FOR_HANDOFF`) |
| Blueprint commit | The planner candidate SHA is recorded in the Draft PR body and the #62 checkpoint comment. A file cannot contain its own commit SHA. |
| Implementation base | `5588a517436677817fd0531de5a19ccfbdab070e` |
| Private inputs | The photo originals for MDV-PH-01/03/04/05/06/11 and the private evidence index are handed over out of band. They are never committed. |
| PO decisions pending (non-blocking for Preview) | BLK-CLAIM-01…04, BLK-LOGO-01, BLK-CONSENT-01, BLK-CONTACT-01 ([00 §4](00-executive-design-direction.md#4-publication-blockers-preview-may-proceed-live-release-may-not)). D-ABOUT-01 (seed copy edit allowed?) and D-CON-01 (F02 default with F01 via hash) have documented fallbacks. |
| Out-of-scope observation | The PO-approved CMS-only release (`5588a517`) is not yet on Live ([01 §1](01-live-baseline-audit.md#1-verified-provenance-2026-12-04-1920-ict)). Separate release owner. |
| Privacy observation for #63 | The company-profile pages that reproduce legal documents and the organisation chart contain personal data. Any e-brochure viewer that renders those pages must be checked under #63. |

## 2. Executor prompt (paste to Gemini)

```text
TASK PUB-REF-EXEC-01 — MinhDucWeb Public homepage flagship refinement (Preview-first).

Read first, in order: AGENTS.md; docs/ai/multi-agent-protocol.md; docs/operations/preview-first-policy.md;
docs/public-refinement/pub-ref-plan-01/00 → 10 (blueprint at the planner SHA in Issue #62 checkpoint).
Do NOT redo design research. The blueprint's decisions are final within PO scope.

Base: release/cms-only-live-20261202 @ 5588a517436677817fd0531de5a19ccfbdab070e (verify with ls-remote; stop if moved).
Integration branch: feat/pub-ref-exec-01 (G-INT = you, single writer of shared files per 08 §3).
Post a writer receipt on #62 (agent, branch, base SHA, worktree alias, exact allowed paths) before editing.

Execute 08 §4 in order: WP-01 → parallel lanes WP-02..WP-07 + WP-08a (separate worktrees/branches from the
integration branch, one writer per path) → WP-08b integration + i18n (5 locales, npm run generate:locales)
→ WP-09 independent QA (separate agent, read-only on src) with fix loop until 0 Critical/High
→ WP-10 immutable Preview (Cloudflare Workers branch Preview for the exact SHA + ci-preview-gate artifact SHA-256).

Hard rules: header byte/pixel/behaviour parity (09 §3); no change to F01/F03–F06 logic, routes, sitemap,
CMS Admin Demo, package dependencies; no HR2B / Minh Đức Corp assets or code; no private data in git/PR/logs;
original photos only via the out-of-band handoff (else BLOCKED_ASSET_HANDOFF and keep Live images);
unverified claims stay data-claim="unverified"; commit+push each logical step and read back remote SHA;
never deploy Live, never merge prototype/main/preview, never run pages:prepare.

Deliver on #62 + Draft PR (feat/pub-ref-exec-01 → release/cms-only-live-20261202): candidate SHA, test table
(command, exit code), budgets table (07 §2, 5+5 Lighthouse medians vs Live control), screenshot sets per 09 §1–2,
Preview URL + Workers revision + artifact SHA-256 (or BLOCKED_PREVIEW_* with evidence), release-blocker list.
Status READY_FOR_HANDOFF or BLOCKED. PO alone accepts visuals.
```

## 3. Checkpoint v1 (planner)

The canonical JSON is posted on #62 with the verified remote SHA filled in. Its summary:

- `status`: `READY_FOR_HANDOFF`
- `base_sha` = `stage_start_sha` = `5588a517436677817fd0531de5a19ccfbdab070e`
- `changed_files` ⊆ `docs/public-refinement/pub-ref-plan-01/**`
- `preview`: null (planning only; no application change)
- `next_action`: Gemini G-INT posts the PUB-REF-EXEC-01 receipt and starts WP-01
