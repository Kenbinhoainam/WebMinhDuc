# Integration report · W3 chưa mở

Candidate SHA, integration branch thực tế, module heads và artifact hiện đều chưa được cấp. Public source triển khai trong lượt này có 0 file. W1 chưa có FOUNDATION_READY. W2, W3 và W4 chưa chạy. Thay đổi docs của PR #44 được tách khỏi ref source dự kiến `24d8db82fb2331f7f1639c14121d9e4ce6246340`.

| UI-06 kiểm khi nhận module | Bằng chứng cần gắn vào đúng integration SHA |
|---|---|
| Lineage và ownership | Base W0, foundation, từng module head, PR, receipt và changed files. Kiểm merge-base, trạng thái clean, giao cắt allowlist, xác minh diff so với foundation và kiểm lại ENOENT. |
| Shared component, token và CSS | Đối chiếu thứ tự imports, selector trùng, computed styles Header/Hero/Masthead, T0–T4, screen state và responsive ở các seam. Chỉ dọn code chết khi chỉ ra caller/usage và test tương ứng. |
| CMS-P01..06 và F01–F06 | Kiểm session-only, reset/hard reload, guard dữ liệu chưa lưu, visibility của Draft/Published trong Public/search, queue demo, ADMIN VI, file và flow bị chặn. Chạy bộ test CMS store/editorial/jobs-leads/AI và các ca form. |
| 5 locale và SEO | Thu delta từng module, áp dụng catalog đúng owner, sinh en/ja/ko/zh một lần rồi kiểm generated diff. Chạy test:catalog, audit:i18n, test:seo; kiểm canonical/hreflang/sitemap/noindex trong root profile riêng. |
| Build và hydration | npm ci, npm run build, npm run test:hydration theo mount mà test hỗ trợ. Root Preview có build, render deep-link, console và asset network check độc lập. |
| Accessibility, media, performance | Đối chiếu bàn phím, Escape/focus, reduced motion, 200% zoom, overflow; kiểm kích thước transfer, ảnh fallback, video 16:9, poster và quyền dùng media; lưu ảnh/trace trên cùng fixture và viewport. |

Sau khi kiểm, UI-06 ghi từng lệnh với exit code, profile, SHA và evidence; chuyển đúng artifact hợp lệ lên Preview theo quyền. Chỉ ký `INTEGRATED_FOR_INDEPENDENT_QA` sau khi xác minh remote SHA và bàn giao một checkout sạch. [QA gốc](https://github.com/Kenbinhoainam/WebMinhDuc/blob/eff34a4cf5dfb0a4c949830be00788d15046a0ee/docs/plans/prototype-overhaul-20261129/p3-flagship/QA-REGRESSION-PLAN.md) · [QA handoff](QA-HANDOFF.md)

Khi hai foundation đạt, UI-06 tích hợp hai lineage qua receipt độc lập và quyền ghi của từng tệp. Dành manifest riêng cho full SHA Public, CMS-01 và CMS-02. Bộ gate W4 gồm 25 Public AC + 16 CMS AC/30 subcase/5 demo + 14 CMS UX AC trên một candidate. [Quyết định Option A](https://github.com/Kenbinhoainam/WebMinhDuc/issues/46#issuecomment-7279154924)
