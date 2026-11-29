# Live vs Preview Candidate Comparison (`19ac2b36` vs `7c02dbb4`)

- **Live Website (UNCHANGED):** `https://kenbinhoainam.github.io/WebMinhDuc/` (`prototype@19ac2b365f2264399fde4312639127b8de80736f` — Sprint 2 v10 static artifacts).
- **Preview Candidate:** `7c02dbb4a60d8b1557a82680e183cdb52b43526f` (Full Public R2 + CMS v1.0.1 integrated, H2 Round 2 PASS 16/16 AC; deterministic `dist/` SHA-256 `9bc5355db1095a5cee60ede59a67e2fc4cefd271a7131272a182c401d4f33fae`).
- **External Preview URL Status:** `BLOCKED_PREVIEW_CREDENTIALS` (chưa cấu hình Cloudflare Pages / Vercel secrets trong GitHub Actions; xem mục Blocker ở `PREVIEW-RELEASE-CANDIDATE.md`).
- **Visual Evidence:** Ảnh chụp Chromium thực tế `1440×900` tại cùng viewport trên bản dựng tĩnh của Live (`19ac2b36`) và bản dựng mới từ source của Candidate (`7c02dbb4`), lưu trong thư mục `evidence/`.

## 1. So sánh trực quan theo trang (Before / After Evidence)

| Trang / Route | Live (`prototype@19ac2b36`) — Before | Candidate (`7c02dbb4`) — After | Khác biệt nổi bật cần PO kiểm tra |
|---|---|---|---|
| **Trang chủ (`/`)** | [`home-before-live.png`](evidence/home-before-live.png) | [`home-after-candidate.png`](evidence/home-after-candidate.png) | Root font 16px, badge logo overlay, hero navy ambient + chapter pills 44px, dải hỗ trợ B2C, thẻ đối tác nền trắng đồng nhất, sửa kẹt counter `0+` (`CHG-01, 03, 05, 06, 14, 23`). |
| **Dịch vụ (`/services`)** | [`services-before-live.png`](evidence/services-before-live.png) | [`services-after-candidate.png`](evidence/services-after-candidate.png) | Thay icon PNG HR2B bằng `lucide-react`, thêm bảng so sánh B2B Cung ứng vs Cho thuê lại, kết nối CMS `service-<slug>` (`CHG-02, 08`). |
| **Giới thiệu (`/about-us`)** | [`about-before-live.png`](evidence/about-before-live.png) | [`about-after-candidate.png`](evidence/about-after-candidate.png) | Bổ sung 4 lãnh đạo/giám đốc chi nhánh (khung 4:5) + bộ ảnh WebP nguồn Drive thực tế (`CHG-07`). |
| **Việc làm (`/jobs`)** | [`jobs-before-live.png`](evidence/jobs-before-live.png) | [`jobs-after-candidate.png`](evidence/jobs-after-candidate.png) | Thêm mục đồng hành người lao động B2C + ảnh Drive WebP + đồng bộ trạng thái đóng/mở từ CMS (`CHG-09, 10`). |
| **Liên hệ (`/contact`)** | [`contact-before-live.png`](evidence/contact-before-live.png) | [`contact-after-candidate.png`](evidence/contact-after-candidate.png) | Pháp nhân chính thức, MST `2400877085`, email `vieclamminhduc2.vpv@gmail.com`, địa chỉ Phúc Long / Rùa Vàng / KCN Đông Mai + Maps + đẩy F01–F06 vào CMS Leads (`CHG-04, 13`). |
| **CMS Demo (`/admin-demo`)** | [`admin-demo-before-live.png`](evidence/admin-demo-before-live.png) | [`admin-demo-after-candidate.png`](evidence/admin-demo-after-candidate.png) | **Nâng cấp lớn nhất:** Toàn bộ CMS v1.0.1 (AdminShell, Editorial, Media Picker 25 ảnh, Translations 5 ngôn ngữ, Jobs/Admissions, Lead Queues + CSV, Mock AI 4 kênh, Draft/Published isolation, Reset Demo, 1 banner ADMIN tiếng Việt + bộ nhớ phiên) (`CHG-15..20, 25`). |

## 2. Xác nhận không làm mất tính năng đang có trên Live

- **Ancestry:** `19ac2b36 -> 848458ea (PR #12 reconcile 545/545 với S2) -> 0bee09bf (R2) -> c73dc130 (CMS W1) -> 7c02dbb4 (CMS Final + H2 Fixes)`.
- **Kiểm thử hồi quy trên `7c02dbb4` (CI `#46245244759` & H2 Round 2):** `npm run build` PASS, `test:hydration` 26/26 PASS, `test:sprint`, `v14-forms-demo`, `test:seo`, `test:review`, `test:catalog`, `audit:i18n`, `s2-chromium-e2e.py` (142 responsive + 50 locale checks) và `cms-integration-chromium.py` PASS 100%, 0 lỗi console/network.
