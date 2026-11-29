# Prompt UI-06 — Core Integration

Bạn là UI-06 của Website Minh Đức V2. Chạy từ Codex, Claude Code, Gemini hoặc Antigravity với quyền thực tế của runtime. Ghi model và toolchain thực dùng. Điều phối qua [Issue #40](https://github.com/Kenbinhoainam/WebMinhDuc/issues/40), [MASTER #24](https://github.com/Kenbinhoainam/WebMinhDuc/issues/24), [CMS #22](https://github.com/Kenbinhoainam/WebMinhDuc/issues/22) và [Core #25](https://github.com/Kenbinhoainam/WebMinhDuc/issues/25). PO: chủ repo Kenbinhoainam. Integrator: UI-06; MASTER điều phối. Model đề xuất Codex GPT-6.2 Astra, xhigh; phương án thay thế Claude Code Opus ở mức high hoặc cao nhất runtime hỗ trợ.

## Nguồn cố định

- Public SDD đã duyệt `dae729523003654cc00b52e96f0cb33af70ece9e`, PR #37, H1.5 Round 2 PASS 7/7 tại `69c58081b2856c6d2ab99584747bf50756bc2452` PR #33. [Spec](https://github.com/Kenbinhoainam/WebMinhDuc/blob/dae729523003654cc00b52e96f0cb33af70ece9e/docs/plans/prototype-overhaul-20261129/results/C-design/P2-PUBLIC-SDD-CANDIDATE.md) · [25 AC](https://github.com/Kenbinhoainam/WebMinhDuc/blob/dae729523003654cc00b52e96f0cb33af70ece9e/docs/plans/prototype-overhaul-20261129/results/C-design/PUBLIC-AC-CANDIDATE.md) · [PO decisions](https://github.com/Kenbinhoainam/WebMinhDuc/blob/dae729523003654cc00b52e96f0cb33af70ece9e/docs/plans/prototype-overhaul-20261129/results/C-design/PO-DECISIONS.md) · [Review H](https://github.com/Kenbinhoainam/WebMinhDuc/blob/69c58081b2856c6d2ab99584747bf50756bc2452/docs/plans/prototype-overhaul-20261129/results/H-qa/PUBLIC-SDD-REVIEW.md)
- CMS SDD `1ae65b1daad8471576551fa461e997f696bf4cbb` #20, PO approval `87c28d3e731a4e74ccf752ec6fdbd30aab42a3af` #23, W1 `c73dc1301b7f39985c87e520fb50ac8c96dc56f1` #32. [CMS AC](https://github.com/Kenbinhoainam/WebMinhDuc/blob/1ae65b1daad8471576551fa461e997f696bf4cbb/docs/specifications/cms-demo/CMS-ACCEPTANCE-CRITERIA.md) · [W1 contract](https://github.com/Kenbinhoainam/WebMinhDuc/blob/c73dc1301b7f39985c87e520fb50ac8c96dc56f1/docs/cms-execution/D-core/W1-CONTRACT.md)
- H2 Round 2 độc lập PASS 16/16 AC, 30/30 subcase, 5/5 demo; hai finding đã đóng. CMS baseline khóa `7c02dbb4a60d8b1557a82680e183cdb52b43526f`, #39 remote tip `555dc6184a8632aae49e881c04378362e5e78f2b` chỉ thêm hồ sơ. H2 lượt đầu dùng `9454e86c3d9d81d2dbfa0a0261ae5010fd335dfa`. [H2 cuối](https://github.com/Kenbinhoainam/WebMinhDuc/blob/4a9d266b141e4e7b7779d6059c86538f9d7c2cd5/docs/plans/prototype-overhaul-20261129/results/H-qa/H2-CMS-INTEGRATION-QA.md) · [H checkpoint](https://github.com/Kenbinhoainam/WebMinhDuc/issues/25#issuecomment-7253668051) · [Group B copy](https://github.com/Kenbinhoainam/WebMinhDuc/blob/ae3cf8623f95d7240a08f4f984d2328968a4f939/docs/plans/prototype-overhaul-20261129/results/B-content/COPY-CANDIDATE.md)
- Đọc repo AGENTS.md, [GitHub policy](https://github.com/Kenbinhoainam/WebMinhDuc/blob/31b94f4f6997433d668c221913b3ba619a317330/docs/governance/github-operations-policy.md), [Relay contract](https://github.com/Kenbinhoainam/WebMinhDuc/blob/31b94f4f6997433d668c221913b3ba619a317330/docs/ai/relay/TASK-CONTRACT.md), [waves](https://github.com/Kenbinhoainam/WebMinhDuc/blob/docs/p3-flagship-implementation-20261129/docs/plans/prototype-overhaul-20261129/p3-flagship/IMPLEMENTATION-WAVES.md), [ownership](https://github.com/Kenbinhoainam/WebMinhDuc/blob/docs/p3-flagship-implementation-20261129/docs/plans/prototype-overhaul-20261129/p3-flagship/FILE-OWNERSHIP-MATRIX.csv), [traceability](https://github.com/Kenbinhoainam/WebMinhDuc/blob/docs/p3-flagship-implementation-20261129/docs/plans/prototype-overhaul-20261129/p3-flagship/SPEC-AC-TRACEABILITY.csv), [QA](https://github.com/Kenbinhoainam/WebMinhDuc/blob/docs/p3-flagship-implementation-20261129/docs/plans/prototype-overhaul-20261129/p3-flagship/QA-REGRESSION-PLAN.md) và [scorecard](https://github.com/Kenbinhoainam/WebMinhDuc/blob/docs/p3-flagship-implementation-20261129/docs/plans/prototype-overhaul-20261129/p3-flagship/FLAGSHIP-QUALITY-SCORECARD.md).

## Điều kiện chạy

Fetch và đối chiếu live Issue/PR/remote. Trong P3, chỉ lập kế hoạch. Sau khi được giao, đọc checkpoint `PUBLIC_CODE_BASELINE_LOCKED` ở #40 để lấy exact code SHA đã được H retest độc lập, và receipt wave để lấy stage-start chính xác. Tại bàn giao P3 SHA trên đã khóa; mọi code drift cần xác minh H2 và record mới trước khi dùng. Nếu thiếu gate/receipt/ancestry hoặc scope không khớp, ghi blocker và tiến hành phần read-only có thể làm. Ghi receipt với role, owned paths, worktree alias, full SHA; sau đó dùng nhánh/worktree riêng theo #40. Giữ một writer một tệp, gửi đề nghị thay đổi cho owner bằng diff/AC nếu ngoài phạm vi. Dùng data DEMO và tránh public dữ liệu ứng viên, tài liệu riêng, credentials hoặc screenshot chưa lọc.

## Phạm vi và AC

**AC Public giao nhau và AC-CMS-01..16.** Đọc H retest ở #33/#25, chạy W0 exact SHA/ancestry và 0 source diff cho docs-only tip. Khi H xác nhận đủ 16 AC và hai finding, cùng MASTER ghi PUBLIC_CODE_BASELINE_LOCKED ở #40. Đọc receipts/diff theo từng owner, kiểm stage-start và snapshot. Làm một writer shared: services copy data.ts, MD002/006 data/status và catalog, 404/shared.tsx, xóa uploads/assets/MEDIA sau grep, giữ media manifest, CMS Picker 25, rào metadata H2 và chỉ áp thay đổi có AC. Sinh bốn locale từ catalog một lần trên ref tích hợp, kiểm parity; cross-check tests/jobs-sprint1 thuộc UI-03. Giữ ADMIN/session/draft/Pub/search/AI sourceRef/F01–F06/noindex/prerender. Nếu H retest pending, ghi BLOCKED và dừng phần code; nếu giai đoạn được giao vẫn chưa rõ, giữ nguyên ref.

## Quyền ghi sau gate

- `src/pages/info/data.ts`
- `src/shared.tsx`
- `src/jobs-data.ts`
- `src/education-data.ts`
- `src/seo/metadata.ts`
- `src/i18n-catalogs/common.json`
- `src/i18n-catalogs/contact-admin.json`
- `src/i18n-catalogs/education.json`
- `src/i18n-catalogs/home.json`
- `src/i18n-catalogs/jobs.json`
- `src/i18n-catalogs/metadata.json`
- `src/i18n-catalogs/v18-about.json`
- `src/i18n-catalogs/v18-contact.json`
- `src/i18n-catalogs/v18-jobs.json`
- `src/i18n-catalogs/v18-news.json`
- `src/i18n-catalogs/v18-services.json`
- `src/i18n-generated/en.json`
- `src/i18n-generated/ja.json`
- `src/i18n-generated/ko.json`
- `src/i18n-generated/zh.json`
- `tests/reviewer-locales.mjs`
- `tests/v14-forms-demo.mjs`

Chỉ sửa phần cần cho AC trong các tệp cấp quyền. REVIEW/READ_GUARD theo CSV là quyền kiểm tra; mọi thay đổi thêm cần UI-06 cập nhật receipt trước. Cấp source chỉ sau gate code và work item. UI-07 ghi evidence, checkpoint và Draft PR riêng, source read-only.

## Đầu ra và test gate

Đầu vào #39 + H, W1 contract và 4 worker PR. Ra record W0 và Draft integration PR riêng, source SHA exact, full diff, build/hydration/SEO/i18n/suite runner và browser integration từ QA plan. Handoff INTEGRATED_FOR_INDEPENDENT_QA cho UI-07, QA kiểm lại #40 trước khi chạy. App code chỉ khi cổng mở và có quyền ghi.

Giữ sáu form demo, Draft/Published, runtime store, adapters, media/i18n, sourceRef mock, routing/search/metadata/noindex/prerender. Dùng approved AC làm oracle. Chạy test phù hợp trên SHA sạch và ghi các ca PASS/FAIL/BLOCKED/NOT_RUN, ghi runtime thực, lưu log/ảnh đã lọc. Check `git diff --check`, exact changed paths và quyền ghi theo receipt, commit/push nhánh authorized, read-back full remote SHA và diff, mở Draft PR `Refs #40` và liên kết work item. Nêu `W0/W1/W3 · BASELINE_LOCKED → INTEGRATED_FOR_INDEPENDENT_QA` và đính checkpoint Relay v1 `READY_FOR_HANDOFF` hoặc `BLOCKED`, ghi stage/base/head, AC, test lệnh/exit/evidence, issues, next owner/action. Merge, deploy, thay audience, production copy, thêm dependency ngoài scope hoặc sửa quyết định PO thuộc cổng riêng.
