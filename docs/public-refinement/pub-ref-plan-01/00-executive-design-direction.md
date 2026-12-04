# PUB-REF-PLAN-01 · 00 — Executive design direction

| Field | Value |
|---|---|
| Task | `PUB-REF-PLAN-01`: deep homepage research and principal design blueprint. Planning only. |
| Executor task | `PUB-REF-EXEC-01` (Gemini, Preview-first). Contracts `PUB-WP-01` … `PUB-WP-10` are in [08](08-gemini-execution-plan.md). |
| Authority | PO direction [#62 comment 7410684522](https://github.com/Kenbinhoainam/WebMinhDuc/issues/62#issuecomment-7410684522); writer receipt [#62 comment 7411394133](https://github.com/Kenbinhoainam/WebMinhDuc/issues/62#issuecomment-7411394133); S3-PO-14 (no HR2B assets or mirror); AGENTS.md v14–v24 decisions; [Preview-First Policy](../../operations/preview-first-policy.md). |
| Requirements | MDV2-REQ-01 v0.1.0-DRAFT; MDV2-REQ-REG v0.1.0-DRAFT; MDU-SDD v1.0.0 (SEL-2026.11.27). AC IDs used: AC-B2B-01, AC-VIS-03, AC-RWD-01/04, AC-MOT-CORE-03, AC-NAV-01. |
| Implementation base | `release/cms-only-live-20261202` @ `5588a517436677817fd0531de5a19ccfbdab070e`. This is the Live public source (`7c02dbb4…`) plus the 15 PO-approved CMS-only files. See [01](01-live-baseline-audit.md). |
| Status | `PUBLIC_FLAGSHIP_HOMEPAGE_BLUEPRINT_READY_FOR_GEMINI_EXECUTION` |

## 1. Direction in one paragraph

The homepage should feel like a **quiet, precise industrial-corporate product**. The header and the hero film stay exactly as they are on Live. Below the hero, every section uses one system:

- Inter Variable typography set to the Success HR scale.
- A 1320 px container on a 12-column grid.
- 18 px card radii and hairline borders.
- Navy and brand blue, with brand red kept for primary actions and numerals.
- Authentic Minh Đức photography only where it is truthful and consented.

Motion is restrained, scroll-reversible and capped at 300 ms of stagger. Two moments are deliberately expressive and follow HR2B closely:

- the **stat counter**;
- the **solution card reveal**.

Everything else serves reading and conversion: the partners wall, contact, news, the video gallery and the footer.

## 2. Final decision per section

| # | Section | Primary reference (locked) | Final design (one solution) | Detail |
|---|---|---|---|---|
| 1 | Header | Current Live | **Unchanged.** The header keeps its pixel and behaviour parity and its own Roboto/Inter typography. | [05 §1](05-homepage-section-blueprints.md#1-header--locked) |
| 2 | Hero | Current Live | **Same design and content.** Media pipeline is rebuilt: poster-first LCP; video attached after load and idle; a 576p/480p H.264 ladder; the existing WebM kept only as a never-prefetched fallback. | [05 §2](05-homepage-section-blueprints.md#2-hero--performance-only), [07](07-performance-engineering-plan.md) |
| 3 | About + Stat Counter | Open research + HR2B counter | **"Documentary panorama".** Split headline/copy, then a 21:9 authentic team panorama. Four HR2B-style stat cards overlap the panorama's lower edge. | [05 §3](05-homepage-section-blueprints.md#3-about-minh-đức--stat-counter) |
| 4 | Giải pháp nhân lực toàn diện | HR2B "Human resource solutions" | **HR2B card rail.** 3 visible cards at 0.84 ratio. Hover or focus reveals a dark overlay, icon, description and CTA. The worker strip is kept beneath. | [05 §4](05-homepage-section-blueprints.md#4-giải-pháp-nhân-lực-toàn-diện) |
| 5 | Khách hàng & Đối tác | Success HR partners | **Static 6×2 tile wall** (200×96 tiles). The 12 PO-listed names are shown as typographic marks until official logos are cleared. The marquee is removed from the homepage. | [05 §5](05-homepage-section-blueprints.md#5-khách-hàng--đối-tác) |
| 6 | Liên hệ | Success HR contact | **Rounded photo and gradient panel** with a white form card. Reuses the common `ContactForm`, with F02 as the default and F01 still reachable for AC-B2B-01. | [05 §6](05-homepage-section-blueprints.md#6-liên-hệ--common-f02) |
| 7 | Tin tức | Minh Đức Corp news | **3 / 6 / 3 editorial grid.** A centre lead overlay, a left category column and a right compact list. Uses the existing model and routes. | [05 §7](05-homepage-section-blueprints.md#7-tin-tức) |
| 8 | Video giới thiệu | Minh Đức Corp video | **50 / 50 featured and list.** Poster-first. Click opens a native `<dialog>` player with Escape handling and focus return. Self-hosted, no YouTube. | [05 §8](05-homepage-section-blueprints.md#8-video-giới-thiệu) |
| 9 | Footer | Open research | **Compact navy corporate footer.** Five columns, target height of 440 px or less on desktop. Uses only verified contact data. | [05 §9](05-homepage-section-blueprints.md#9-footer) |

## 3. What is deliberately not done

- No header redesign. No change to routes, F01/F03–F06, locales or the CMS Admin Demo.
- No new runtime dependencies. CountUp, AOS, Swiper and GSAP are **not** added; the existing `motion.tsx`, `useHomeCarousel.ts` and native CSS are sufficient.
- No HR2B or Minh Đức Corp code, media, icons or copy. Only measured geometry and timing are re-implemented originally.
- No unsupported claims or uncleared logos in a release. See the blockers below.

## 4. Publication blockers (Preview may proceed; Live release may not)

| ID | Blocker | Owner | Effect |
|---|---|---|---|
| `BLK-CLAIM-01` | **"10 năm+"**: the profile says "since 2016". The current legal entity was first registered in 2019. | PO | Preview shows the PO value with a `data-claim="unverified"` flag; not releasable without a PO wording decision. |
| `BLK-CLAIM-02` | **"500+ doanh nghiệp đồng hành"** is not supported. The documents say "more than 30 strategic partners". | PO | Same as above. |
| `BLK-CLAIM-03` | **"10.000+ đối tác & khách hàng"** is not supported. | PO | Same as above. |
| `BLK-CLAIM-04` | **"03 chi nhánh"**: the profile pages list branches inconsistently. | PO | Same as above. Footer offices stay as they are on Live. |
| `BLK-LOGO-01` | No written permission or official files for the 12 customer logos. CTTV and Ducar identities are unverified. Frasers Property may be a landlord rather than a customer. | PO | Typographic marks only. No logo files are added. |
| `BLK-CONSENT-01` | No image-consent records for identifiable staff or workers. Shots inside client factories (PH-03/04) need client permission. PH-16 may show minors. | PO | Authentic photos are allowed on noindex Preview **only** for assets already of the type published on Live; release needs consent evidence. PH-16 is excluded. |
| `BLK-CONTACT-01` | Official phone and email differ across sources. | PO | Keep the Live `company.ts` values unchanged. |

All evidence is held privately. Sanitized facts are in [03](03-content-and-asset-governance.md).

## 5. Package index

| Doc | Purpose |
|---|---|
| [01](01-live-baseline-audit.md) | Verified Live provenance, section inventory, baseline metrics |
| [02](02-template-and-reference-research.md) | Reference measurements, template comparison and scoring |
| [03](03-content-and-asset-governance.md) | Company facts, claims, photo inventory, asset mapping and crops |
| [04](04-global-design-system.md) | Tokens: type, colour, grid, spacing, radius, elevation |
| [05](05-homepage-section-blueprints.md) | Section blueprints with wireframes and measurements |
| [06](06-motion-and-interaction-specification.md) | Motion and interaction tokens and per-section choreography |
| [07](07-performance-engineering-plan.md) | Baseline, budgets, hero media ladder, measurement protocol |
| [08](08-gemini-execution-plan.md) | Work packages, ownership, dependency graph, task contracts |
| [09](09-visual-acceptance-contract.md) | Viewport matrix, per-section acceptance and regression checklists |
| [10](10-gemini-handoff.md) | Executor prompt, checkpoint and handoff record |
| [WRITER-RECEIPT](WRITER-RECEIPT.md) | Planner write scope and verification |
