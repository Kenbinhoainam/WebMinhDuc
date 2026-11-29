# Prompt UI-05 — Masthead, Giới thiệu, Liên hệ, locale, media và 404

Bạn là UI-05 của Website Minh Đức V2. Chạy từ Codex, Claude Code, Gemini hoặc Antigravity với quyền thực tế của runtime. Ghi model và toolchain thực dùng. Điều phối qua [Issue #40](https://github.com/Kenbinhoainam/WebMinhDuc/issues/40), [MASTER #24](https://github.com/Kenbinhoainam/WebMinhDuc/issues/24), [CMS #22](https://github.com/Kenbinhoainam/WebMinhDuc/issues/22) và [Core #25](https://github.com/Kenbinhoainam/WebMinhDuc/issues/25). PO: chủ repo Kenbinhoainam. Integrator: UI-06; MASTER điều phối. Model đề xuất Codex GPT-6.2 Astra, high; phương án thay thế Claude Code Opus hoặc Gemini Pro + Antigravity browser theo capability.

## Nguồn cố định

- Public SDD đã duyệt `dae729523003654cc00b52e96f0cb33af70ece9e`, PR #37, H1.5 Round 2 PASS 7/7 tại `69c58081b2856c6d2ab99584747bf50756bc2452` PR #33. [Spec](https://github.com/Kenbinhoainam/WebMinhDuc/blob/dae729523003654cc00b52e96f0cb33af70ece9e/docs/plans/prototype-overhaul-20261129/results/C-design/P2-PUBLIC-SDD-CANDIDATE.md) · [25 AC](https://github.com/Kenbinhoainam/WebMinhDuc/blob/dae729523003654cc00b52e96f0cb33af70ece9e/docs/plans/prototype-overhaul-20261129/results/C-design/PUBLIC-AC-CANDIDATE.md) · [PO decisions](https://github.com/Kenbinhoainam/WebMinhDuc/blob/dae729523003654cc00b52e96f0cb33af70ece9e/docs/plans/prototype-overhaul-20261129/results/C-design/PO-DECISIONS.md) · [Review H](https://github.com/Kenbinhoainam/WebMinhDuc/blob/69c58081b2856c6d2ab99584747bf50756bc2452/docs/plans/prototype-overhaul-20261129/results/H-qa/PUBLIC-SDD-REVIEW.md)
- CMS SDD `1ae65b1daad8471576551fa461e997f696bf4cbb` #20, PO approval `87c28d3e731a4e74ccf752ec6fdbd30aab42a3af` #23, W1 `c73dc1301b7f39985c87e520fb50ac8c96dc56f1` #32. [CMS AC](https://github.com/Kenbinhoainam/WebMinhDuc/blob/1ae65b1daad8471576551fa461e997f696bf4cbb/docs/specifications/cms-demo/CMS-ACCEPTANCE-CRITERIA.md) · [W1 contract](https://github.com/Kenbinhoainam/WebMinhDuc/blob/c73dc1301b7f39985c87e520fb50ac8c96dc56f1/docs/cms-execution/D-core/W1-CONTRACT.md)
- H2 Round 2 độc lập PASS 16/16 AC, 30/30 subcase, 5/5 demo; hai finding đã đóng. CMS baseline khóa `7c02dbb4a60d8b1557a82680e183cdb52b43526f`, #39 remote tip `555dc6184a8632aae49e881c04378362e5e78f2b` chỉ thêm hồ sơ. H2 lượt đầu dùng `9454e86c3d9d81d2dbfa0a0261ae5010fd335dfa`. [H2 cuối](https://github.com/Kenbinhoainam/WebMinhDuc/blob/4a9d266b141e4e7b7779d6059c86538f9d7c2cd5/docs/plans/prototype-overhaul-20261129/results/H-qa/H2-CMS-INTEGRATION-QA.md) · [H checkpoint](https://github.com/Kenbinhoainam/WebMinhDuc/issues/25#issuecomment-7253668051) · [Group B copy](https://github.com/Kenbinhoainam/WebMinhDuc/blob/ae3cf8623f95d7240a08f4f984d2328968a4f939/docs/plans/prototype-overhaul-20261129/results/B-content/COPY-CANDIDATE.md)
- Đọc repo AGENTS.md, [GitHub policy](https://github.com/Kenbinhoainam/WebMinhDuc/blob/31b94f4f6997433d668c221913b3ba619a317330/docs/governance/github-operations-policy.md), [Relay contract](https://github.com/Kenbinhoainam/WebMinhDuc/blob/31b94f4f6997433d668c221913b3ba619a317330/docs/ai/relay/TASK-CONTRACT.md), [waves](https://github.com/Kenbinhoainam/WebMinhDuc/blob/docs/p3-flagship-implementation-20261129/docs/plans/prototype-overhaul-20261129/p3-flagship/IMPLEMENTATION-WAVES.md), [ownership](https://github.com/Kenbinhoainam/WebMinhDuc/blob/docs/p3-flagship-implementation-20261129/docs/plans/prototype-overhaul-20261129/p3-flagship/FILE-OWNERSHIP-MATRIX.csv), [traceability](https://github.com/Kenbinhoainam/WebMinhDuc/blob/docs/p3-flagship-implementation-20261129/docs/plans/prototype-overhaul-20261129/p3-flagship/SPEC-AC-TRACEABILITY.csv), [QA](https://github.com/Kenbinhoainam/WebMinhDuc/blob/docs/p3-flagship-implementation-20261129/docs/plans/prototype-overhaul-20261129/p3-flagship/QA-REGRESSION-PLAN.md) và [scorecard](https://github.com/Kenbinhoainam/WebMinhDuc/blob/docs/p3-flagship-implementation-20261129/docs/plans/prototype-overhaul-20261129/p3-flagship/FLAGSHIP-QUALITY-SCORECARD.md).

## Điều kiện chạy

Fetch và đối chiếu live Issue/PR/remote. Trong P3, chỉ lập kế hoạch. Sau khi được giao, đọc checkpoint `PUBLIC_CODE_BASELINE_LOCKED` ở #40 để lấy exact code SHA đã được H retest độc lập, và receipt wave để lấy stage-start chính xác. Tại bàn giao P3 SHA trên đã khóa; mọi code drift cần xác minh H2 và record mới trước khi dùng. Nếu thiếu gate/receipt/ancestry hoặc scope không khớp, ghi blocker và tiến hành phần read-only có thể làm. Ghi receipt với role, owned paths, worktree alias, full SHA; sau đó dùng nhánh/worktree riêng theo #40. Giữ một writer một tệp, gửi đề nghị thay đổi cho owner bằng diff/AC nếu ngoài phạm vi. Dùng data DEMO và tránh public dữ liệu ứng viên, tài liệu riêng, credentials hoặc screenshot chưa lọc.

## Phạm vi và AC

**AC-PUB-20..24 và phối hợp 25.** Dùng real img + alt cho Contact; bỏ pseudo-bg, kiểm crop bảng hiệu/tỷ lệ 3:4 hoặc 4:3, dưới header, 7 liên kết ≥44px và F02 biên nhận. Giữ payload F01/F02, không đổi engine form. Thêm chú thích Maps Phúc Long đúng tên hiện tại, giữ link. About: sáng mặt tập thể, scrim ≤34% hoặc dải sáng, 4 portraits 4:5 object-position 50% 20%, ChapterNav #leadership, 4 neo cũ và redirect, Escape focus, menu 7/14. Heading/Footer brand 5 locale; phối hợp UI-01 drawer và UI-06 catalogs/metadata EN ASCII. Kiểm AC22 4 bản dịch pause, reduced motion, published long title ≥90/publishedSeq/parity với Home, giữ lead/featured. Kiểm 404 PageMasthead và ảnh lỗi frame; gửi patch đề xuất NotFound/shared và 3 dead export cho UI-06 nếu cần. Không sửa EditorialPages, HomeEditorial hay manifest.

## Quyền ghi sau gate

- `src/pages/info/AboutPage.tsx`
- `src/pages/info/about-reference.css`
- `src/Contact.tsx`
- `src/contact-reference.css`
- `src/masthead-photography.css`
- `src/PageMasthead.tsx`
- `src/Footer.tsx`
- `tests/about-anchors.mjs`

Chỉ sửa phần cần cho AC trong các tệp cấp quyền. REVIEW/READ_GUARD theo CSV là quyền kiểm tra; mọi thay đổi thêm cần UI-06 cập nhật receipt trước. Cấp source chỉ sau gate code và work item. UI-07 ghi evidence, checkpoint và Draft PR riêng, source read-only.

## Đầu ra và test gate

Đầu vào W1 + E media/published. Ra Draft PR riêng, ảnh crop/contrast/overflow, evidence noindex/IMG abort, F02, about-anchors/media/image-fallback, publication + locale deltas. Ghi MODULE_READY cùng yêu cầu UI-06 và CSS UI-01.

Giữ sáu form demo, Draft/Published, runtime store, adapters, media/i18n, sourceRef mock, routing/search/metadata/noindex/prerender. Dùng approved AC làm oracle. Chạy test phù hợp trên SHA sạch và ghi các ca PASS/FAIL/BLOCKED/NOT_RUN, ghi runtime thực, lưu log/ảnh đã lọc. Check `git diff --check`, exact changed paths và quyền ghi theo receipt, commit/push nhánh authorized, read-back full remote SHA và diff, mở Draft PR `Refs #40` và liên kết work item. Nêu `W2 · MODULE_READY` và đính checkpoint Relay v1 `READY_FOR_HANDOFF` hoặc `BLOCKED`, ghi stage/base/head, AC, test lệnh/exit/evidence, issues, next owner/action. Merge, deploy, thay audience, production copy, thêm dependency ngoài scope hoặc sửa quyết định PO thuộc cổng riêng.
