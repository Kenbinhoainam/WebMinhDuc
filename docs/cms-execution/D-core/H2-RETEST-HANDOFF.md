# Bàn giao H2 retest · xử lý FND-H2-01 và FND-H2-02

**SHA code cố định để H retest** `7c02dbb4a60d8b1557a82680e183cdb52b43526f` trên `feat/cms-final-integration`. [Draft PR #39](https://github.com/Kenbinhoainam/WebMinhDuc/pull/39) · [Issue #25](https://github.com/Kenbinhoainam/WebMinhDuc/issues/25) · [Receipt writer](https://github.com/Kenbinhoainam/WebMinhDuc/issues/25#issuecomment-7253429063).

Nhóm D nhận stage-start `3d7d7e3252a5600a359c54cd4109b6665f2a0769`. GitHub xác minh SHA ban đầu của bài kiểm H2 `9454e86c3d9d81d2dbfa0a0261ae5010fd335dfa` là ancestor, phần chênh đến stage-start chỉ là hai tài liệu D. Hồ sơ H2 của H ở PR #33 @ `69c58081b2856c6d2ab99584747bf50756bc2452` ghi 15/16 AC, 29/30 subcase PASS. [Ma trận H2](https://github.com/Kenbinhoainam/WebMinhDuc/blob/69c58081b2856c6d2ab99584747bf50756bc2452/docs/plans/prototype-overhaul-20261129/results/H-qa/CMS-AC-MATRIX.csv) · [Findings](https://github.com/Kenbinhoainam/WebMinhDuc/blob/69c58081b2856c6d2ab99584747bf50756bc2452/docs/plans/prototype-overhaul-20261129/results/H-qa/FINDINGS.csv).

| Finding | Nguyên nhân | Tệp sửa | Kiểm chứng |
|---|---|---|---|
| FND-H2-01 · AC-CMS-16 | Banner cũ giải thích dữ liệu mẫu trong phiên nhưng thiếu ghi chú quy ước ngôn ngữ tại DEC-CMS-02. | `src/admin-demo/AdminShell.tsx`, `tests/cms-integration-chromium.py` | Một banner có câu ADMIN tiếng Việt và nội dung website 5 ngôn ngữ trên VI/EN/JA. Kiểm tiêu đề ADMIN, `html.lang`, `noindex`, quay về đúng public locale, Back giữ cập nhật MD-003. Kiểm banner và tràn ngang tại 320×740 và 390×844. |
| FND-H2-02 · AC-CMS-04 | `localizedSeo` luôn nối tên thương hiệu sau khi chọn tiêu đề từ bản đã xuất bản. | `src/seo/metadata.ts`, `tests/cms-w1-store.mjs`, `tests/cms-integration-chromium.py` | Bài seed, bài DEMO xuất bản có hoặc chưa có hậu tố, draft cách ly, VI/EN fallback và bản JA duyệt, meta description, noindex, OG/Twitter và tên WebPage JSON-LD. Chromium kiểm trên bài seed và bài xuất bản trong phiên JA. |

[Log runner của SHA code](https://github.com/Kenbinhoainam/WebMinhDuc/actions/runs/46245244759). Nhóm D dùng GitHub Actions trên nhánh QA sẵn có với ref ghim vào SHA nguồn. Branch PR #39 chứa bản sửa và hồ sơ bàn giao. H dùng SHA code cố định ở trên khi retest hai finding rồi cập nhật matrix/receipt độc lập.

## Kết quả chạy và trạng thái

**READY_FOR_H2_RETEST.** GitHub Actions đã kiểm đúng SHA code ghi trên bằng Node 22.23.5, npm 10.9.9 và Chromium 158.0.8127.36. [Lượt CI đạt](https://github.com/Kenbinhoainam/WebMinhDuc/actions/runs/46245244759)

| Kiểm thử | Kết quả |
|---|---|
| `npm ci`, `npm run build` | PASS. TypeScript, client/SSR và prerender hoàn tất. |
| `npm run test:hydration` | PASS 26/26, gồm /en/admin-demo và /ja/admin-demo. |
| W1 store, Editorial, Jobs/Leads, AI | PASS cả bốn suite. |
| `npm test`, sprint, v14 forms, SEO, reviewer, catalog và audit i18n | PASS toàn bộ. |
| `tests/cms-integration-chromium.py` | PASS. Kiểm AC-CMS-04 và AC-CMS-16, một banner cao tối đa 120 px tại 320 và 390 px, không tràn ngang. |
| `tests/s2-chromium-e2e.py` | PASS 142 kiểm tra responsive và 50 kiểm tra locale. 0 lỗi trang hoặc request. |

Lượt đầu Chromium đạt nhưng `test:review` phát hiện thông báo rút gọn làm mất cụm “bộ nhớ”. Bản sửa giữ lại cụm này trong cùng banner, sau đó chạy lại toàn bộ gate. [Lượt CI đầu](https://github.com/Kenbinhoainam/WebMinhDuc/actions/runs/46245051751)

Nhóm H retest độc lập AC16-1 và ca SEO thuộc AC04-1 trên SHA code đã ghim, rồi cập nhật kết quả H2. Nhóm D ghi trạng thái sẵn sàng retest và giữ lịch sử kiểm thử ban đầu của H.
