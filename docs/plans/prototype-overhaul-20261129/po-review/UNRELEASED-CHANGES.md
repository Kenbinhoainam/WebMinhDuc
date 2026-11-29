# Unreleased Prototype Changes Audit (`Live 19ac2b36` vs `Candidate 7c02dbb4`)

- **Authority:** PO Override — Unreleased Prototype Consolidation, Preview & Approval (`29/11/2026`).
- **Public W1–W5 (`UI-01..07`) Status:** **`ON_HOLD_BY_PO`** (Issues `#42`, `#43` paused; W1 receipt `#42#issuecomment-7257433121` suspended; 0 Public W1 code commits).
- **Live Website:** `https://kenbinhoainam.github.io/WebMinhDuc/` (`prototype@19ac2b365f2264399fde4312639127b8de80736f` — serving Sprint 2 v10 static artifacts; `gh-pages@cbce772deaa9f73988d76ce7c1c0a89bc7b5c77b` historical S1 v25).
- **Consolidated Preview Candidate SHA:** `7c02dbb4a60d8b1557a82680e183cdb52b43526f` (PR `#39` remote HEAD `555dc6184a8632aae49e881c04378362e5e78f2b` chỉ thêm 1 tệp tài liệu `H2-RETEST-HANDOFF.md`).

## 1. Full PR & Branch Classification (All OPEN, CLOSED & SUPERSEDED PRs)

| Classification | PRs / Branches | Summary |
|---|---|---|
| **`ALREADY_LIVE`** | Sprint 2 v10 static artifacts (`prototype@19ac2b36`, byte-exact `545/545` với `PR #3 @ 1300df8` theo `SOURCE-RECONCILIATION.md`) | Đang phục vụ trực tiếp trên `https://kenbinhoainam.github.io/WebMinhDuc/`. |
| **`IMPLEMENTED_NOT_LIVE`** (100% integrated in `7c02dbb4`) | **PR `#12`** (`848458ea`), **PR `#19`** (`0bee09bf`), **PR `#32`** (`c73dc130`), **PR `#35`** (`5caa68c5`), **PR `#36`** (`a66dea6a`), **PR `#38`** (`108d8563`), **PR `#39`** (`7c02dbb4` / `555dc618`) | **25 hạng mục thay đổi cụ thể (`CHG-01..CHG-25`)** thuộc đủ 17 nhóm chức năng; toàn bộ là ancestor tuyến tính của `7c02dbb4` và đã đạt H2 Round 2 PASS (`16/16 AC`, `30/30 subcases`, `5/5 demo`). |
| **`IMPLEMENTED_NOT_INTEGRATED`** | **0 hạng mục** | Quét toàn bộ 36 nhánh remote xác nhận không có nhánh code hợp lệ nào ngoài `7c02dbb4` (các nhánh khác có `src/` diff chỉ là lịch sử S1/`gh-pages`/S2 cũ `#3` hoặc CI harness `ci/cms-integration-d19556ae`). |
| **`SUPERSEDED`** | PR `#1`, `#2`, `#3` (+ `qa/s2-*`), `#4`, `#15`, `#18`, `#21`, `#31`, `#34` | Lịch sử Sprint 1, Sprint 2 cũ, P1/P2 cũ, review delta cũ; toàn bộ nhánh giữ nguyên trên remote, không tích hợp lại. |
| **`SPEC_ONLY`** (`ON_HOLD_BY_PO`) | PR `#37` (`dae72952`, Public SDD `SPEC-PUB-01..05` / `AC-PUB-01..25`), PR `#41` (`eff34a4c`, P3 W1–W5 plans & prompts) | Chưa triển khai code; đang tạm dừng theo PO Override, bảo toàn nguyên vẹn. |
| **`DOCUMENTATION_ONLY`** | PR `#9`, `#11`, `#14` (Governance + Relay), PR `#17` (Production KT01–KT06 ADR), PR `#20`, `#23`, `#29` (CMS docs), PR `#30` (Group B Copy), PR `#33` (Group H QA Evidence), PR `#44` (Closeout & PO Review), PR `#45` (Preview-First Policy & CI/CD) | Tài liệu, quy trình và workflow; 0 thay đổi mã ứng dụng. |
| **`BLOCKED`** | External Preview Hosting Publish (`BLOCKED_PREVIEW_CREDENTIALS`), Issue `#6` (`BLOCKED_PRIVACY` / branch protection) | Chưa có Cloudflare Pages / Vercel secrets hoặc Preview repo được PO cấp quyền; build artifact `7c02dbb4` đã sẵn sàng và kiểm chứng SHA-256. |

## 2. Tóm tắt 25 thay đổi chưa lên Live theo 17 nhóm chức năng

Chi tiết từng mã (`CHG-01..CHG-25`), route, mô tả Live vs Candidate, PR/Issue/SHA, kết quả QA và trạng thái PO (`PENDING`) nằm trong [`CHANGE-REVIEW-MATRIX.csv`](CHANGE-REVIEW-MATRIX.csv):

1. **Design System và typography (`CHG-01`, `CHG-02`):** Chuẩn hóa root font `16px` (bỏ `1vw`), CJK font stacks, bỏ font thừa `googlesansflex`/`montserrat`; thay icon PNG HR2B cũ trong `ServiceShowcase` bằng `lucide-react`.
2. **Header, Footer và Navigation (`CHG-03`, `CHG-04`):** Badge logo nổi trên desktop overlay header; `/education*` kích hoạt mục Services; Footer/Contact cập nhật pháp nhân chính thức (`Công ty TNHH Nhân lực Minh Đức Vina`, `MST 2400877085`, `vieclamminhduc2.vpv@gmail.com`).
3. **Trang chủ và Hero (`CHG-05`, `CHG-06`):** Nâng ngưỡng scroll-pause hero lên `>= 80px`, nền navy radial ambient, pill chuyển chương video `44px` thân thiện tắt tiếng có metadata seek guard, slogan end-card xác nhận; dải chính sách hỗ trợ người lao động B2C trên `/`.
4. **Giới thiệu (`CHG-07`):** Bổ sung 4 lãnh đạo & giám đốc chi nhánh xác nhận với ảnh chân dung `4:5` và bộ ảnh WebP từ nguồn Drive thực tế trên `/about-us`.
5. **Dịch vụ (`CHG-08`):** Bảng so sánh B2B Cung ứng lao động vs Cho thuê lại lao động trên `/services` (hỗ trợ cuộn ngang mượt trên mobile) + kết nối CMS `service-<slug>` adapter.
6. **Việc làm (`CHG-09`, `CHG-10`):** Mục đồng hành người lao động B2C + ảnh WebP Drive thực tế trên `/jobs`; đồng bộ trạng thái đóng/mở tin tuyển dụng trực tiếp từ CMS (`MD005`/`MD007`).
7. **Tuyển sinh (`CHG-11`):** Đồng bộ trạng thái đóng/mở chương trình tuyển sinh F06 trực tiếp từ CMS (`JobsPanel`), chặn submit khi đóng và giữ mở F05 tư vấn.
8. **Tin tức (`CHG-12`):** Bộ ảnh WebP Drive thực tế + adapter xuất bản bài mới từ CMS (`publishedSeq` không ghi đè `leadArticle`/`featuredArticles`).
9. **Liên hệ (`CHG-13`):** Địa chỉ xác minh Phúc Long, Rùa Vàng, KCN Đông Mai, liên kết Google Maps, MST `2400877085`, email `vieclamminhduc2.vpv@gmail.com` + kết nối hàng đợi F01–F06 vào CMS Leads.
10. **Hình ảnh, video và đối tác (`CHG-14`, `CHG-15`):** 5 đối tác đã duyệt trên thẻ trắng đồng nhất (logo TACU xanh đậm, nút pause chuyển động không chồng lấn); manifest WebP đa kích thước + CMS Media Picker whitelist 25 ảnh (21 ảnh thật + 4 ảnh ý niệm, 0 HR2B).
11. **CMS (`CHG-16`, `CHG-17`, `CHG-18`, `CHG-19`):** Toàn bộ CMS Demo v1.0.1 tại `/admin-demo`: khung quản trị `AdminShell` + store phiên trong bộ nhớ + Draft/Published isolation + `EditorGuard` + Reset Demo; `ContentPanel` (Editorial) + `MediaPanel` + `TranslationPanel`; `JobsPanel` (Việc làm & Tuyển sinh); `LeadsPanel` (hàng đợi F01–F06, bộ lọc, xuất CSV UTF-8 BOM + CRLF, kiểm trùng MD-003).
12. **AI Mock (`CHG-20`):** `AiPanel` + `cms-demo-ai.ts`: trợ lý soạn thảo mô phỏng 4 kênh (Website draft + 3 kênh social text-only), khóa nguồn theo Published snapshot (`sourceRef`), chặn draft-only, 0 gọi API thật.
13. **Đa ngôn ngữ (`CHG-21`):** Đồng bộ 5 ngôn ngữ (`vi`, `en`, `zh`, `ko`, `ja`) cho toàn bộ nội dung R2 + quy trình dịch CMS có fallback tiếng Việt và banner trạng thái duyệt; ADMIN giữ tiếng Việt rõ quy ước `DEC-CMS-02`.
14. **Responsive (`CHG-22`):** Sửa lỗi tràn ngang phân trang `/news` ở `320px` (PR `#12`); kiểm chứng 142 ca responsive (`320×740`, `390×844` đến `1920×1080`) gồm `/admin-demo` banner `<= 120px` không tràn ngang.
15. **Animation và micro-interactions (`CHG-23`):** Sửa lỗi `AnimatedNumberGroup` kẹt `0+` ngoài màn hình (`IMP-05`); nút dừng chuyển động đối tác nằm trong dòng; kiểm chứng reduced-motion.
16. **SEO, accessibility và kỹ thuật (`CHG-24`):** Đồng bộ `src/` với artifact S2 (`SOURCE-RECONCILIATION.md`); hydration `26/26` (gồm `/en/admin-demo`, `/ja/admin-demo`); sửa lặp hậu tố thương hiệu `localizedSeo` (`FND-H2-02`) và giữ `noindex` trên ADMIN/prototype.
17. **Bug fixes (`CHG-25`):** Gỡ khoảng trống thừa đầu trang `/admin-demo` (`IMP-03`), sửa chặn `popstate` trước `BrowserRouter` trong `EditorGuard`, giữ `article id` khi chuyển trạng thái, giữ cụm từ "bộ nhớ" trong banner ADMIN (`FND-H2-01`), sửa Playwright auto-wait F03 -> ADMIN.
