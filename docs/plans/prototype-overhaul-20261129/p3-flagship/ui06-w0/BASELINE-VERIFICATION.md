# Baseline verification · 30/11/2026

**W0 BLOCKED.** GitHub xác nhận lineage, cây ứng dụng và bản sửa ENOENT. Cloudflare ghi build thất bại ở đúng ref Preview. W0 còn thiếu một artifact từ source này (hoặc bản sửa được duyệt), mapping phiên bản và kiểm thử trên URL thực. [quyết định MASTER](https://github.com/Kenbinhoainam/WebMinhDuc/issues/40#issuecomment-7270210224) · [Cloudflare check 141652380502](https://github.com/Kenbinhoainam/WebMinhDuc/runs/141652380502)

| Ref đọc lại qua GitHub | Full SHA | Ý nghĩa |
|---|---|---|
| main | `0ae3b3e4c836ffdd06c7ccc87c2d450bcbd164ab` | Source đã dọn static output, index.html trỏ /src/main.tsx |
| preview | `24d8db82fb2331f7f1639c14121d9e4ce6246340` | Source dự kiến cho W0, main + 2/−0 |
| prototype | `994141da4d153c6a148e93dfde270c5578f7d39e` | Nhánh phát hành Pages có cả source và static output |
| gh-pages | `cbce772deaa9f73988d76ce7c1c0a89bc7b5c77b` | Static lịch sử |
| feat/w1-ui01-design-header-hero | `7c02dbb4a60d8b1557a82680e183cdb52b43526f` | Nhánh W1 cũ, trùng source CMS đã test |
| backup/preview-before-prerender-fix-20261130 | `0ae3b3e4c836ffdd06c7ccc87c2d450bcbd164ab` | Ref khôi phục source trước bản sửa |

R2 `0bee09bfabafe5e6119906c05156f377eaa70133` → 17 commit → CMS v1.0.1 `7c02dbb4a60d8b1557a82680e183cdb52b43526f` → 15 commit → main → 2 commit → preview. Merge base của main và prototype là SHA CMS đã test. Cây `src/` trùng ở cả bốn SHA CMS/main/preview/prototype (`c22aa3d31c4b414404b45894613d6e1b803810e7`), cùng cây `public/` (`f3d700a2769b3b14c72dd6f6976652930c6fa5f8`), `tests/` (`bd799b8bc39a5adc2a658bb40623de50a50225cf`), package, lockfile, Vite và tsconfig. Main khôi phục entry Vite và dọn output Pages. Source integration #39 ở `555dc6184a8632aae49e881c04378362e5e78f2b` thêm một tài liệu sau CMS đã test. [diff main → preview](https://github.com/Kenbinhoainam/WebMinhDuc/compare/0ae3b3e4c836ffdd06c7ccc87c2d450bcbd164ab...24d8db82fb2331f7f1639c14121d9e4ce6246340) · [cây CMS](https://github.com/Kenbinhoainam/WebMinhDuc/tree/7c02dbb4a60d8b1557a82680e183cdb52b43526f) · [cây Preview](https://github.com/Kenbinhoainam/WebMinhDuc/tree/24d8db82fb2331f7f1639c14121d9e4ce6246340)

Hai thay đổi ở `scripts/prerender.mjs` gồm `50690dfba03639df403b45b52aca3e525c2bdde4` (chỉ bỏ qua ENOENT khi thiếu inventory QA cũ) và `24d8db82fb2331f7f1639c14121d9e4ce6246340` (chỉ sinh trang QA phụ thuộc khi có inventory). Các lỗi khác tiếp tục throw. Đường prerender 5 locale, 404 và xem-hero vẫn tồn tại. Đối chiếu tĩnh đã đạt. [prerender](https://github.com/Kenbinhoainam/WebMinhDuc/blob/24d8db82fb2331f7f1639c14121d9e4ce6246340/scripts/prerender.mjs#L90-L110)

Hosted build, HTTP/assets, hydration, SEO và smoke đang chờ theo [receipt](PREVIEW-DEPLOYMENT-RECEIPT.md). Runtime WebMinhDuc lỗi khởi tạo ở bước authorization. GitHub được đọc trực tiếp qua API. Kết quả H2 lịch sử trên SHA CMS là 16/16 AC, 30/30 subcase, 5/5 demo. [H2](https://github.com/Kenbinhoainam/WebMinhDuc/issues/25#issuecomment-7253668051)

Tại lượt kiểm, 41 nhánh và 8 PR mở. Nhánh W1 cũ chưa có commit triển khai và chưa thấy PR W1. Ba agent của lượt này chỉ đọc. Thay đổi chưa push của runtime khác nằm ngoài tầm quan sát. Trước khi kích hoạt writer, MASTER đối chiếu receipt/worktree với người giữ quyền cũ. [receipt cũ](https://github.com/Kenbinhoainam/WebMinhDuc/issues/42#issuecomment-7269382722)

Đã đọc [AGENTS.md](https://github.com/Kenbinhoainam/WebMinhDuc/blob/24d8db82fb2331f7f1639c14121d9e4ce6246340/AGENTS.md), [governance](https://github.com/Kenbinhoainam/WebMinhDuc/blob/24d8db82fb2331f7f1639c14121d9e4ce6246340/docs/governance/github-operations-policy.md), [source precedence](https://github.com/Kenbinhoainam/WebMinhDuc/blob/24d8db82fb2331f7f1639c14121d9e4ce6246340/docs/governance/source-of-truth.md), [Agent Relay](https://github.com/Kenbinhoainam/WebMinhDuc/blob/24d8db82fb2331f7f1639c14121d9e4ce6246340/docs/ai/multi-agent-protocol.md), [Task Contract](https://github.com/Kenbinhoainam/WebMinhDuc/blob/24d8db82fb2331f7f1639c14121d9e4ce6246340/docs/ai/relay/TASK-CONTRACT.md) và [Preview First](https://github.com/Kenbinhoainam/WebMinhDuc/blob/24d8db82fb2331f7f1639c14121d9e4ce6246340/docs/operations/preview-first-policy.md).
