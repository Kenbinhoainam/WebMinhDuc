# DEMO-RUNBOOK — Kịch bản trình diễn B2B/B2C, 5 kịch bản CMS mẫu & Checklist Preview nội bộ

- **Nhóm lập:** H — QA độc lập, demo và hồ sơ nghiệm thu (`Refs #24`, `#22`)
- **Phạm vi tài liệu:** Running order phục vụ diễn tập nội bộ và phiên trình diễn sau khi tích hợp CMS; **thời lượng chỉ là ước lượng để diễn tập (rehearsal), không tự ấn định ngày/giờ họp khách hàng** (quyết định lịch & đối tượng xem thuộc Project Owner tại MASTER).
- **Nguồn đặc tả khóa:**
  - `CMS-ACCEPTANCE-CRITERIA.md` & `CMS-DEMO-SPEC.md` @ `1ae65b1daad8471576551fa461e997f696bf4cbb` (PR `#20`)
  - `CMS-APPROVAL-v1.0.1.md` & `CMS-IMPLEMENTATION-PLAN-v1.0.0.md` @ `87c28d3e731a4e74ccf752ec6fdbd30aab42a3af` (PR `#23`)
  - Code nền R2 đã kiểm ở H1: `0bee09bfabafe5e6119906c05156f377eaa70133` (PR `#19`)

---

## 1. Quy tắc dữ liệu & an toàn khi trình diễn

1. **Chỉ dùng dữ liệu mô phỏng (Demo-only):** Ví dụ tên `"Doanh nghiệp mẫu QA"`, `"Ứng viên mẫu Minh"`, số điện thoại `"0900 000 111"` hoặc `"000 000 0103"` (để kích hoạt cảnh báo trùng mẫu `MD-003`), tệp PDF mẫu rỗng `< 10 KB`. Tuyệt đối không nhập CCCD, CV thật, số điện thoại cá nhân thật hay hợp đồng khách hàng lên phiên chia sẻ màn hình.
2. **Truyền thông trung thực về phạm vi prototype:** Nêu rõ toàn bộ biểu mẫu, biên tập CMS và Trợ lý AI trong bản này chạy trên **bộ nhớ phiên trình duyệt (in-memory)**, không gọi API AI trả phí, không tự đăng mạng xã hội, không ghi cơ sở dữ liệu thật; tải lại trang (`F5`) hoặc bấm `Khôi phục mẫu` sẽ đưa dữ liệu về trạng thái seed chuẩn.
3. **Màn hình chuẩn bị sẵn (1 cửa sổ trình duyệt sạch, thu phóng `100%`, đề xuất `1440×900` hoặc `1920×1080` + DevTools Responsive `390×844` khi cần minh họa mobile):**
   - **Tab 1 (Chính — SPA Tiếng Việt):** `/` (điều hướng xuyên suốt giữa trang công khai và `/admin-demo` bằng các liên kết nội bộ SPA `<Link>` để giữ nguyên bộ nhớ phiên).
   - **Tab 2 (Đối chiếu đa ngôn ngữ):** `/ja/` hoặc `/en/` (dùng riêng cho `DEMO-01` ranh giới ngôn ngữ ADMIN và `DEMO-02` bản dịch `JA v1 → JA v2`, không bấm `<a href>` reload làm mất phiên Tab 1).

---

## 2. Running Order tổng thể (Ước lượng diễn tập: ~25–30 phút)

Thứ tự dưới đây kết nối mạch lạc hai hành trình kinh doanh (**B2B nhà máy/FDI** và **B2C người lao động/học viên**) với **5 kịch bản CMS đã duyệt (`DEMO-01` → `DEMO-05`)**, bảo đảm trạng thái dữ liệu của bước trước không làm hỏng bước sau:

| Thứ tự | Khối trình diễn | Gắn hành trình | Trạng thái Seed/Reset ĐẦU khối | Màn hình / Route mở | Điểm nhấn quan sát | Trạng thái / Thao tác CUỐI khối | Thời lượng diễn tập (ước lượng) |
|---|---|---|---|---|---|---|---|
| **Mở đầu** | **Hành trình công khai R2 (B2B + B2C nhanh)** | B2B & B2C | Phiên mới mở sạch (`REV-SEED`) | `/` → `/services` → `/about-us` → `/jobs` | Hero phim 16:9 + 4 nút chương (`00:00`..`01:09`) + màn kết slogan *"Kết nối việc làm - kiến tạo tương lai"*; 4 thẻ chỉ số mẫu; 5 đối tác + nút Pause; bảng phân biệt *Cung ứng* vs *Cho thuê* trên `/services`; pháp nhân `MST 2400877085`. | Giữ nguyên phiên sạch để vào `DEMO-01`. | ~4 phút |
| **1** | **`DEMO-01` — Không gian quản trị & Bảo vệ dữ liệu chưa lưu** (`AC-01, 13, 14, 16`) | Nền tảng vận hành | Seed sạch (`6` hồ sơ `MD-001..006`, `15` bài `REV-SEED`, `8` việc làm, `3` CT tuyển sinh, `0` nháp AI) | Tab 2: `/ja/admin-demo` → `/ja/`<br>Tab 1: `/admin-demo?section=overview` → `content` → `leads` → `/` → `/admin-demo` | Giao diện ADMIN luôn tiếng Việt (`lang="vi"`, `noindex`) kể cả khi vào từ `/ja/admin-demo`, quay ra `/ja/` khôi phục đúng `ja`; tạo 1 bài nháp + sửa `MD-001`, đi ra `/` rồi quay lại vẫn giữ nguyên KPI; thử đủ **3 nút guard chưa lưu** (*Tiếp tục chỉnh sửa / Lưu nháp & rời đi / Bỏ thay đổi & rời đi*). | Bấm **`Khôi phục mẫu` → Xác nhận** để trả về đúng `15` bài `REV-SEED` sạch trước `DEMO-02`. | ~4 phút |
| **2** | **`DEMO-02` — Biên tập, Xuất bản, Kho Media & Bản dịch 5 ngôn ngữ** (`AC-02, 03, 04, 06, 07`) | B2B thương hiệu & B2C cẩm nang lao động | Sau Reset (`15` bài `REV-SEED`; chuẩn bị sẵn tên 2 bài seed dùng chung `community-meeting.webp` và bài có bản dịch `JA v1`) | `/admin-demo?section=content` & `?section=media` ↔ `/news`, `/news/:slug`, `/` (và phiên `/ja`) | (1) Chặn lưu bài rỗng (`AC-02`); (2) Tạo bài mới + gắn ảnh thật Minh Đức + lưu **Nháp** → kiểm `/news` chưa lộ bài; (3) Gõ thêm vào tiêu đề rồi bấm thẳng **`Xuất bản mẫu`** → khóa `Slug`, bài lên **đầu `/news` & khối tin mới trên `/`**, cập nhật SEO runtime (`AC-04`); (4) Đổi `alt`/`caption` bài A chỉ cập nhật bài A, bài B dùng chung ảnh giữ nguyên (`AC-06`); (5) Bản dịch `EN missing` hiện fallback VI có nhãn, sửa `JA v2` lưu nháp chưa đổi public cho tới khi `Xuất bản mẫu` (`AC-07`); sửa khối giới thiệu Trang chủ. | **Bấm `Khôi phục mẫu` → Xác nhận** để đảm bảo seed sạch trước `DEMO-03`. | ~6 phút |
| **3** | **`DEMO-03` — Đóng/mở Việc làm (F03/F04) & Chương trình Tuyển sinh (F05/F06)** (`AC-05`) | B2C ứng viên & học viên | Seed sạch (`MD001` F03, `MD007` F04 đang `active`; 3 CT tuyển sinh đang `open`; F06 có `1` bản ghi `MD-006`) | `/admin-demo?section=jobs` (`tab=jobs`, `tab=education`) ↔ `/jobs`, `/jobs/cong-nhan-lap-rap-bac-ninh`, `/careers`, `/education?form=F06`, `/education/chinh-quy-cong-nghe?form=F06`, `/education?form=F05` | (1) Đóng `MD001` & `MD007` → ẩn khỏi danh sách đang tuyển, trang chi tiết báo *"Vị trí đã đóng"* và khóa CTA ứng tuyển cả desktop & mobile; (2) Tạm đóng `tu-xa-quan-tri` → gửi **F06 bị chặn ở mọi đường vào** (kể cả đổi dropdown từ trang chương trình khác), `0` biên nhận / `0` bản ghi tăng thêm; đổi dropdown sang `chinh-quy-cong-nghe` đang mở thì nộp thành công `01` hồ sơ; (3) **F05 (Tư vấn)** vẫn nhận câu hỏi bình thường cho chương trình đóng. | **BẮT BUỘC bấm `Khôi phục mẫu` → Xác nhận** ngay cuối `DEMO-03` để mở lại `MD001`, `MD007` và `tu-xa-quan-tri` cho `DEMO-04` và `DEMO-05`. | ~5 phút |
| **4** | **`DEMO-04` — Trợ lý AI mô phỏng 4 kênh từ Snapshot xuất bản** (`AC-08, 09, 10, 15`) | Marketing B2B/B2C | Seed sạch sau Reset của `DEMO-03` (`MD001` `REV-SEED` đang mở) | `/admin-demo?section=content` → `?section=ai` → `?section=content` | (1) Tạo 1 bài chỉ ở trạng thái **Nháp** → sang `section=ai` thấy nút tạo bị khóa + cảnh báo (`AC-08`); (2) Trên bài đã xuất bản `A` (`REV-001`), sửa nháp thành `B` (chưa xuất bản) → AI vẫn chỉ đọc đúng snapshot `A` (`REV-001`), không lộ nháp `B`; (3) Sinh đủ **4 kênh** (*Website, Facebook, Zalo, Kịch bản TikTok theo mốc giây*), bật thử công tắc lỗi → `Thử lại` (`AC-09`); (4) Hiệu đính tab Website → **`Lưu thành bản nháp CMS & mở Editor`** giữ `sourceRef` ở trạng thái Nháp; sửa tab Facebook → **`Sao chép`** & **`Lưu vào danh sách nháp MXH`** (`AC-10`). | **Giữ nguyên dữ liệu đã tạo** (không Reset ở đây) hoặc tạo nhanh thêm 1 thay đổi nhỏ ở `jobs`/`media` để `DEMO-05` trình diễn màn Khôi phục toàn diện cả 6 phân hệ. | ~5 phút |
| **5** | **`DEMO-05` — Khép kín F01–F06, Cảnh báo trùng F03, Xuất CSV & Khôi phục toàn bộ** (`AC-11, 12, 15`) | B2B (`F01, F02`) + B2C (`F03–F06`) + Vận hành | `MD001`, `MD007` và 3 CT tuyển sinh đang `open` (có sẵn dữ liệu CMS/AI từ `DEMO-04`) | `/services/labor-leasing` hoặc `/contact?form=F01`, `/contact?form=F02`, `/jobs/cong-nhan-lap-rap-bac-ninh` (`F03`), `/jobs/chuyen-vien-tuyen-dung-bac-ninh` (`F04`), `/education?form=F05`, `/education?form=F06` → `/admin-demo?type=...&id=DEMO-xxxx` | (1) Gửi mẫu đủ `F01`–`F06` (tại `F03` nhập SĐT `000 000 0103` trên `MD001` để thấy huy hiệu + banner **cảnh báo trùng chuẩn hóa với `MD-003`** không chặn xử lý); (2) Đi từ liên kết biên nhận cũ vào thẳng modal chi tiết `section=leads`; (3) Lọc hàng đợi, phân công, đổi 3 trạng thái, bấm **`Xuất CSV mẫu`** khớp bộ lọc; (4) Mở `Khôi phục mẫu` → bấm **`Hủy` / `Escape`** (dữ liệu 6 phân hệ còn nguyên) → bấm **`Xác nhận Khôi phục mẫu`** → toàn bộ 6 phân hệ (gồm cả Media & Bản dịch) về seed sạch. | Kết thúc ở trạng thái seed sạch, sẵn sàng cho câu hỏi phát sinh của người xem. | ~5 phút |

---

## 3. Checklist kiểm tra Preview nội bộ (Chỉ chạy sau khi có Receipt triển khai từ D)

> **Tình trạng tại H1:** **`BLOCKED_NO_CMS_PREVIEW_RECEIPT`**.
> - Bản review lịch sử Sprint 2 trên ChatGPT Sites (`https://minhduc-sprint2-approved-review.kenbinhoainam.chatgpt.site/`) trả `HTTP 401` từ môi trường kiểm thử độc lập và là snapshot cũ trước R2/CMS.
> - GitHub Pages hiện hành (`prototype@19ac2b3`) là bản xuất bản Sprint 2 cũ, **tuyệt đối không gọi là bản R2 mới hay CMS mới**.
> - H không tự chạy `pages:prepare` hay tự xuất bản preview khi chưa có lệnh và quyền.

Khi Nhóm D bàn giao **Preview Receipt** hợp lệ, QA độc lập (H2) thực hiện tuần tự 8 bước sau trước khi báo MASTER trình PO:

1. **Xác minh siêu dữ liệu Receipt:** Có đủ `Preview URL`, `Audience / quyền truy cập`, `Branch`, `Full Source SHA`, `Deployment ID / Revision` và thời điểm xuất bản; `Source SHA` phải trùng khít với commit tích hợp đã chạy pass 16 AC.
2. **Kiểm tra HTTP & bảo mật cơ bản:** Mở `Preview URL` trả `HTTP 200` (hoặc xác nhận đúng cơ chế đăng nhập audience được phép; nếu `401`/`403`/`404` ghi ngay `BLOCKED_PREVIEW_ACCESS`), kiểm tra `meta[name="robots"]` chứa `noindex` trên cả `/` và `/admin-demo`.
3. **Đối chiếu dấu vân tay bản dựng (Build Provenance):** Kiểm tra bundle/tài nguyên thực tải trên Preview có đúng thay đổi của commit mục tiêu (không bị CDN/cache phục vụ bản cũ R2 hoặc Sprint 2).
4. **Kiểm tra tải tài nguyên & Console:** `0` lỗi `pageerror`, `0` request `4xx/5xx` cho font, ảnh WebP R2, poster/video Hero (`200`/`206`), và route trực tiếp `/admin-demo`, `/en/admin-demo`, `/ja/admin-demo` không bị `404` khi F5 trên static host.
5. **Diễn tập nhanh 5 kịch bản `DEMO-01` → `DEMO-05` ngay trên Preview URL** theo đúng bảng Mục 2 (kiểm cả Reset sau `DEMO-03` và Reset tổng ở `DEMO-05`).
6. **Kiểm nhanh Mobile Viewport (`390×844`) trên Preview:** Mở `/`, `/services`, `/jobs`, `/education?form=F06`, `/admin-demo` (drawer 6 phân hệ + bảng cuộn ngang + không tràn trang).
7. **Kiểm tra Network & Storage cuối phiên (`AC-CMS-15`):** Xác nhận `0` request ra ngoài tới AI/social/Sheets/upload API và `localStorage`/`sessionStorage` không lưu hồ sơ hay dữ liệu CMS.
8. **Lập biên bản Preview Gate trong `RECEIPT-AND-HANDOFF.md`:** Liệt kê rõ phần đạt, giới hạn thực tế (dữ liệu phiên, thiết bị vật lý/AT chưa đo nếu có) để MASTER trình Project Owner quyết định.
