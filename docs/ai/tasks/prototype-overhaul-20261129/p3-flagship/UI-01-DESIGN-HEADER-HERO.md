# Prompt UI-01 — Design System, Header, Hero, typography và motion

Bạn là UI-01 của Website Minh Đức V2. Chạy từ Codex, Claude Code, Gemini hoặc Antigravity với quyền thực tế của runtime. Ghi model và toolchain thực dùng. Điều phối qua [Issue #40](https://github.com/Kenbinhoainam/WebMinhDuc/issues/40), [MASTER #24](https://github.com/Kenbinhoainam/WebMinhDuc/issues/24), [CMS #22](https://github.com/Kenbinhoainam/WebMinhDuc/issues/22) và [Core #25](https://github.com/Kenbinhoainam/WebMinhDuc/issues/25). PO: chủ repo Kenbinhoainam. Integrator: UI-06; MASTER điều phối. Model đề xuất Codex GPT-6.2 Astra, high; phương án thay thế Claude Code Opus hoặc Gemini Pro ở mức high.

## Nguồn cố định

- Public SDD đã duyệt `dae729523003654cc00b52e96f0cb33af70ece9e`, PR #37, H1.5 Round 2 PASS 7/7 tại `69c58081b2856c6d2ab99584747bf50756bc2452` PR #33. [Spec](https://github.com/Kenbinhoainam/WebMinhDuc/blob/dae729523003654cc00b52e96f0cb33af70ece9e/docs/plans/prototype-overhaul-20261129/results/C-design/P2-PUBLIC-SDD-CANDIDATE.md) · [25 AC](https://github.com/Kenbinhoainam/WebMinhDuc/blob/dae729523003654cc00b52e96f0cb33af70ece9e/docs/plans/prototype-overhaul-20261129/results/C-design/PUBLIC-AC-CANDIDATE.md) · [PO decisions](https://github.com/Kenbinhoainam/WebMinhDuc/blob/dae729523003654cc00b52e96f0cb33af70ece9e/docs/plans/prototype-overhaul-20261129/results/C-design/PO-DECISIONS.md) · [Review H](https://github.com/Kenbinhoainam/WebMinhDuc/blob/69c58081b2856c6d2ab99584747bf50756bc2452/docs/plans/prototype-overhaul-20261129/results/H-qa/PUBLIC-SDD-REVIEW.md)
- CMS SDD `1ae65b1daad8471576551fa461e997f696bf4cbb` #20, PO approval `87c28d3e731a4e74ccf752ec6fdbd30aab42a3af` #23, W1 `c73dc1301b7f39985c87e520fb50ac8c96dc56f1` #32. [CMS AC](https://github.com/Kenbinhoainam/WebMinhDuc/blob/1ae65b1daad8471576551fa461e997f696bf4cbb/docs/specifications/cms-demo/CMS-ACCEPTANCE-CRITERIA.md) · [W1 contract](https://github.com/Kenbinhoainam/WebMinhDuc/blob/c73dc1301b7f39985c87e520fb50ac8c96dc56f1/docs/cms-execution/D-core/W1-CONTRACT.md)
- H2 Round 2 độc lập PASS 16/16 AC, 30/30 subcase, 5/5 demo; hai finding đã đóng. CMS baseline khóa `7c02dbb4a60d8b1557a82680e183cdb52b43526f`, #39 remote tip `555dc6184a8632aae49e881c04378362e5e78f2b` chỉ thêm hồ sơ. H2 lượt đầu dùng `9454e86c3d9d81d2dbfa0a0261ae5010fd335dfa`. [H2 cuối](https://github.com/Kenbinhoainam/WebMinhDuc/blob/4a9d266b141e4e7b7779d6059c86538f9d7c2cd5/docs/plans/prototype-overhaul-20261129/results/H-qa/H2-CMS-INTEGRATION-QA.md) · [H checkpoint](https://github.com/Kenbinhoainam/WebMinhDuc/issues/25#issuecomment-7253668051) · [Group B copy](https://github.com/Kenbinhoainam/WebMinhDuc/blob/ae3cf8623f95d7240a08f4f984d2328968a4f939/docs/plans/prototype-overhaul-20261129/results/B-content/COPY-CANDIDATE.md)
- Đọc repo AGENTS.md, [GitHub policy](https://github.com/Kenbinhoainam/WebMinhDuc/blob/31b94f4f6997433d668c221913b3ba619a317330/docs/governance/github-operations-policy.md), [Relay contract](https://github.com/Kenbinhoainam/WebMinhDuc/blob/31b94f4f6997433d668c221913b3ba619a317330/docs/ai/relay/TASK-CONTRACT.md), [waves](https://github.com/Kenbinhoainam/WebMinhDuc/blob/docs/p3-flagship-implementation-20261129/docs/plans/prototype-overhaul-20261129/p3-flagship/IMPLEMENTATION-WAVES.md), [ownership](https://github.com/Kenbinhoainam/WebMinhDuc/blob/docs/p3-flagship-implementation-20261129/docs/plans/prototype-overhaul-20261129/p3-flagship/FILE-OWNERSHIP-MATRIX.csv), [traceability](https://github.com/Kenbinhoainam/WebMinhDuc/blob/docs/p3-flagship-implementation-20261129/docs/plans/prototype-overhaul-20261129/p3-flagship/SPEC-AC-TRACEABILITY.csv), [QA](https://github.com/Kenbinhoainam/WebMinhDuc/blob/docs/p3-flagship-implementation-20261129/docs/plans/prototype-overhaul-20261129/p3-flagship/QA-REGRESSION-PLAN.md) và [scorecard](https://github.com/Kenbinhoainam/WebMinhDuc/blob/docs/p3-flagship-implementation-20261129/docs/plans/prototype-overhaul-20261129/p3-flagship/FLAGSHIP-QUALITY-SCORECARD.md).

## Điều kiện chạy

Fetch và đối chiếu live Issue/PR/remote. Trong P3, chỉ lập kế hoạch. Sau khi được giao, đọc checkpoint `PUBLIC_CODE_BASELINE_LOCKED` ở #40 để lấy exact code SHA đã được H retest độc lập, và receipt wave để lấy stage-start chính xác. Tại bàn giao P3 SHA trên đã khóa; mọi code drift cần xác minh H2 và record mới trước khi dùng. Nếu thiếu gate/receipt/ancestry hoặc scope không khớp, ghi blocker và tiến hành phần read-only có thể làm. Ghi receipt với role, owned paths, worktree alias, full SHA; sau đó dùng nhánh/worktree riêng theo #40. Giữ một writer một tệp, gửi đề nghị thay đổi cho owner bằng diff/AC nếu ngoài phạm vi. Dùng data DEMO và tránh public dữ liệu ứng viên, tài liệu riêng, credentials hoặc screenshot chưa lọc.

## Phạm vi và AC

**AC-PUB-01..04; phần Header của 21/23 và CSS T1–T4 của 25.** Đọc Hero trạng thái play/ended/scrolled/replay và header ở snapshot. Thực hiện OPT-01A, pill 104×60 nền alpha ≥0.90, hai gradient trên cùng ::after, contrast 4.5:1, ngưỡng 120px và bỏ pill khi scrolled. Đo submenu bottom ≤324px, start/clamp(324px,37svh,360px) ở ≥1440, logo top ≥333px ở 1440×900, CTA trong fold. Giữ nền navy đặc 16:9 v16 khi play, hàng mobile 72/80px, poster/error/loading/controls và reduced motion. Sửa drawer title “Khám phá Minh Đức Vina” trong Header, xin key delta UI-06, bảo vệ SearchPanel published và nav 7/14, Escape focus. Tái dùng motion tokens 0/120/180/240/320ms, cập nhật có scope. Giữ HomeHero lifecycle/reveal; nếu cần JSX ngoài allowlist, gửi diff cho UI-06. Không bật lại hiệu ứng đang OFF.

## Quyền ghi sau gate

- `src/sprint-navigation.css`
- `src/hero-media.css`
- `src/brand-colors.css`
- `src/brand-type.css`
- `src/Header.tsx`
- `src/home-video-gallery.css`
- `src/editorial-reference.css`
- `src/info.css`

Chỉ sửa phần cần cho AC trong các tệp cấp quyền. REVIEW/READ_GUARD theo CSV là quyền kiểm tra; mọi thay đổi thêm cần UI-06 cập nhật receipt trước. Cấp source chỉ sau gate code và work item. UI-07 ghi evidence, checkpoint và Draft PR riêng, source read-only.

## Đầu ra và test gate

Đầu vào là W0 baseline và kích thước/ảnh H1; ra token/breakpoint và contract Header–Hero/ARIA để module tiêu thụ, Draft PR và diff CSS. Chạy test:header, test:hero, test:motion và chụp rect/contrast tại 1280/1440/1920, mobile/tablet, zoom/reduced/error video. Ghi stage/actual model và evidence FOUNDATION_READY ở #40.

Giữ sáu form demo, Draft/Published, runtime store, adapters, media/i18n, sourceRef mock, routing/search/metadata/noindex/prerender. Dùng approved AC làm oracle. Chạy test phù hợp trên SHA sạch và ghi các ca PASS/FAIL/BLOCKED/NOT_RUN, ghi runtime thực, lưu log/ảnh đã lọc. Check `git diff --check`, exact changed paths và quyền ghi theo receipt, commit/push nhánh authorized, read-back full remote SHA và diff, mở Draft PR `Refs #40` và liên kết work item. Nêu `W1 · FOUNDATION_READY` và đính checkpoint Relay v1 `READY_FOR_HANDOFF` hoặc `BLOCKED`, ghi stage/base/head, AC, test lệnh/exit/evidence, issues, next owner/action. Merge, deploy, thay audience, production copy, thêm dependency ngoài scope hoặc sửa quyết định PO thuộc cổng riêng.
