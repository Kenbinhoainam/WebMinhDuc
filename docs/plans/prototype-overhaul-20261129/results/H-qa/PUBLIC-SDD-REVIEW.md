# PUBLIC-SDD-REVIEW — Kênh nghiệm thu đặc tả giao diện công khai mới (Chặng H1.5)

- **Nhóm thực hiện:** H — QA độc lập, demo và hồ sơ nghiệm thu (`Refs #24`, `#22`)
- **Trạng thái hiện tại:** **`WAITING_FOR_GROUP_C_CANDIDATE` (NOT_RUN ở thời điểm chốt H1)**
- **Ngày lập khung:** `2026-11-29`
- **Nguồn đã đối chiếu để kiểm chứng khi C chưa bàn giao:**
  - Snapshot nhánh từ xa `git branch -r` và danh sách PR mở `#1`–`#32` tại thời điểm chạy H1: đã có PR `#30` (Nhóm B @ `ae3cf8623f95d7240a08f4f984d2328968a4f939`), PR `#31` (Nhóm A @ `f0e82782f8eae228087c3c04798e6bcf93d68546`), PR `#32` (Nhóm D W1 @ `334cf974946031d405308644b3f39becf995fbda`), **chưa có nhánh/PR `results/C-design/` của Nhóm C**.
  - Đặc tả lịch sử P1 PR `#15` @ `0185c3face87833d456165ea9c6e4ec5b3b0f11c`, P2 Candidate lịch sử PR `#18` @ `89713bb25de5613983184193bf2782299ec870d2`, code nền R2 PR `#19` @ `0bee09bfabafe5e6119906c05156f377eaa70133`, và hợp đồng Nhóm C tại `docs/ai/tasks/prototype-overhaul-20261129/C-PUBLIC-SDD.md` @ `6c9e13697a09d52b6ca7cb5d69cacbab46366de3`.

> **Ranh giới thẩm quyền (bắt buộc):**
> 1. H1.5 chỉ đánh giá kỹ thuật và tính kiểm chứng được của 5 SPEC/AC Candidate do Nhóm C bàn giao; **H không tự phê duyệt thiết kế thay Project Owner (`PO Approved`)** và **không biến biên bản review đặc tả thành lệnh cho phép sửa code giao diện công khai**.
> 2. Mọi nhận xét của H phân loại rõ mức độ (`BLOCKER`, `MAJOR`, `MINOR`, `NOTE`); Nhóm C cập nhật tài liệu Candidate trong `results/C-design/`, H kiểm lại đúng phần thay đổi trước khi MASTER trình PO duyệt từng mục.

---

## 1. Dữ liệu đầu vào H1 bàn giao trước cho Nhóm C (để khóa P1 Delta & 5 SPEC mới)

Nhóm C có thể tham chiếu trực tiếp `R2-BASELINE-QA.md` và `FINDINGS.csv` của H1 để tránh đề xuất lại các mục đã được R2 xử lý hoặc bỏ sót các điểm còn tồn tại thực tế trên `0bee09bfabafe5e6119906c05156f377eaa70133`:

1. **Các hạng mục P1 đã được xác minh KHÔNG TÁI HIỆN trên R2 (`0bee09b`) trong điều kiện đã kiểm:**
   - Gốc chữ `16px` toàn site, loại bỏ `1vw` scaling và font thừa `googlesansflex`/`montserrat`; `0` request `/mirror/www.hr2b.com/` trên giao diện chạy thật (`IMP-07` phần root font, `IMP-09`, `IMP-17`).
   - Ngưỡng cuộn tạm dừng video Hero `>= 80px` (`40px` giữ `playing`, `160px` chuyển `paused`), 4 nút chương video `44px` nhảy đúng mốc `00:00`/`00:21`/`00:57`/`01:09`, phim `132.13s` kết thúc hiện màn kết thương hiệu không loop (`IMP-02` phần ngưỡng cuộn, PR19 §2).
   - Bộ đếm `AnimatedNumberGroup` giữ giá trị cuối `1.200+ / 80+ / 15+ / 95%` khi ở ngoài khung nhìn, nhảy trang nhanh hoặc chụp full-page (`IMP-05`).
   - 5 thẻ đối tác nền trắng đồng nhất, `tacu.webp` xanh đậm rõ nét, nút tạm dừng marquee nằm trong dòng chảy bố cục (`>= 44px`) và dừng thực sự chuyển động (`IMP-04`).
   - `/admin-demo` sát ngay dưới header (`gap = 0px` tại `320`, `390`, `1440`, `1920`), lưu chỉnh sửa `MD-001..006` trong phiên, có nút xóa bộ lọc khi rỗng (`IMP-03`, `IMP-15c`).
   - `/education*` làm sáng nhóm `Dịch vụ` thay vì `Việc làm` (`IMP-11` theo phương án A đã triển khai).
   - Bảng phân biệt *Giới thiệu & cung ứng nhân lực* vs *Cho thuê lao động* có mặt trên `/services`, cuộn ngang gọn trong wrapper ở `390px` (`0px` tràn trang) (`IMP-18` phần bảng trên `/services`).
   - Pháp nhân `Công ty TNHH Nhân lực Minh Đức Vina`, `MST: 2400877085`, email `vieclamminhduc2.vpv@gmail.com`, liên kết bản đồ/chỉ đường `>= 44px`, bo góc input `8px` (`IMP-12a/b`, `DEC-UI-03`).

2. **Các điểm CẦN NHÓM C ĐỐI CHIẾU / ĐẶC TẢ RÕ trong 5 SPEC Candidate (từ bằng chứng H1):**
   - **Hero & Header ở desktop rộng (`1280–1920px`):** (a) Logo header có badge sáng rõ trên nền đang phát, nhưng khi video chuyển sang màn kết sáng (`ended`/`paused`) badge trắng tắt nên chữ xanh đậm của logo đặt trực tiếp lên mảng kính kiến trúc có vùng tương phản biến thiên; (b) Khi mở hover submenu `Dịch vụ` trên màn kết ở `1280–1920px`, khung `.desktop-subnav` (`bottom = 336px`) đè lên `.hero-finish-logo` (nhưng không che slogan và 2 CTA); (c) Hai bên khung `16:9` trên màn hình rộng hiện dùng nền đặc `#101d34` theo quy tắc v16 — nếu C đề xuất đổi sang nền ambient/full-bleed thì phải ghi rõ là đề xuất thay đổi thiết kế để PO chọn, không coi là lỗi kỹ thuật tự sửa.
   - **Trang chi tiết dịch vụ (`/services/:slug`):** Vẫn còn đồng thời CTA mở Modal F01 ở đầu trang và biểu mẫu F01 đầy đủ ở cuối trang (`IMP-18` phần tinh gọn điểm gọi F01).
   - **Bản đồ nhúng `/contact` & ảnh masthead/watermark (`IMP-12c`, `IMP-14`):** Cần gắn chặt với bảng nguồn của Nhóm B (PR `#30` `SOURCE-GAPS-FOR-PO.md`) về CID Google Maps chính thức và ảnh thay thế không cắt bảng hiệu / không lặp watermark góc.
   - **Nhịp trang chủ B2B/B2C (`IMP-16`), hệ bo góc/token còn dư trong CSS cũ (`IMP-07`/`IMP-13`), và dọn nợ kỹ thuật `NotFound` / `media-manifest.json` (`IMP-20`).**
   - **Xung đột quyền sở hữu tệp với CMS đang chạy:** Nhóm E/F sẽ chạm `Home.tsx`, `HomeEditorial.tsx`, `ServiceShowcase.tsx`, `ServicesPages.tsx`, `JobsPages.tsx`, `CareersSections.tsx`, `Education.tsx` theo hợp đồng CMS. C bắt buộc tách rõ phạm vi để không sửa chồng khi chưa tích hợp CMS.

---

## 2. Checklist kiểm định bắt buộc khi Nhóm C bàn giao 5 SPEC/AC Candidate

Khi nhận permalink commit của Nhóm C trên nhánh `results/C-design/`, H1.5 chấm từng SPEC (`SPEC-PUB-01`..`05`) theo 7 tiêu chí sau:

| Mã kiểm | Hạng mục kiểm định đặc tả | Điều kiện đạt (Pass Gate của H1.5) | Mức lỗi nếu vi phạm |
|---|---|---|---|
| **SDD-CHK-01** | Nguồn gốc & pháp nhân | Chỉ dùng dữ liệu **Công ty TNHH Nhân lực Minh Đức Vina** (`MST 2400877085`), nguồn đã xác minh từ R2 / Nhóm B (`ae3cf862`); tuyệt đối không lấy nội dung/tài sản từ `minhduccorp.com.vn` (chỉ tham chiếu bố cục/nhịp thị giác khi được phép) và không biến số liệu mẫu (`1.200+`, `80+`, `15+`, `95%`) thành cam kết thật. | `BLOCKER` |
| **SDD-CHK-02** | Ranh giới baseline đã chốt | Giữ nguyên sitemap 2 cấp **7 nhóm / 14 mục con**, 5 ngôn ngữ công khai (`vi`, `en`, `zh-Hans`, `ko`, `ja`) có quốc kỳ, ADMIN tiếng Việt, 6 biểu mẫu `F01`–`F06` trong bộ nhớ phiên và `noindex`. Mọi đề xuất vượt ranh giới này phải tách thành Option riêng chờ PO quyết định. | `BLOCKER` |
| **SDD-CHK-03** | Tính quan sát & kiểm thử được của AC | Mỗi AC viết theo cấu trúc **Route/URL → Trạng thái đầu → Thao tác → Kết quả đo/quan sát được** (ngưỡng px, contrast, DOM/ARIA, hành vi bàn phím), không dùng tính từ cảm tính ("đẹp hơn", "thoáng hơn") làm tiêu chí nghiệm thu duy nhất. | `MAJOR` |
| **SDD-CHK-04** | Trạng thái biên (Edge states) | Đặc tả đủ trạng thái rỗng/loading/lỗi/thành công, chuỗi dịch dài (`en`, `ja`, `ko`, `zh-Hans`), tiêu đề bài viết dài, ảnh thiếu hoặc fallback, và trạng thái không có dữ liệu lọc. | `MAJOR` |
| **SDD-CHK-05** | Responsive, Zoom & Motion | Bao phủ `320×740`, `390×844`, `768×1024`, `1024×768`, `1280×800`, `1440×900`, `1920×1080`, thu phóng `200%`, vùng chạm `>= 44×44px`, chuyển động trong thang `T0–T4` (`<= 320ms`), giữ reveal hai chiều có ngưỡng chống nhấp nháy và tôn trọng `prefers-reduced-motion: reduce`. | `MAJOR` |
| **SDD-CHK-06** | Quyền dữ liệu & tương thích CMS | Không phá hợp đồng dữ liệu động của CMS đã được PO duyệt (`CMS-P01`–`P06` tại `1ae65b1d`), đặc biệt: thứ tự bài xuất bản mới trên `/` và `/news`, khối giới thiệu trang chủ & tóm tắt 5 dịch vụ, trạng thái đóng/mở `F03`/`F04`/`F06`, và nhãn nguồn gốc ảnh thật vs ảnh ý niệm AI. | `BLOCKER` |
| **SDD-CHK-07** | Phân tách Defect vs New Proposal & File Ownership | Ghi rõ phần nào kế thừa R2, phần nào là sửa lỗi kỹ thuật, phần nào là thiết kế mới cần PO chọn; liệt kê cụ thể tệp dự kiến chạm để MASTER/D khóa cổng chống xung đột với E/F/G. | `MINOR`–`MAJOR` |

---

## 3. Bảng ghi nhận kết quả review H1.5 (sẽ điền trên SHA thực tế của Nhóm C)

| SPEC ID | Tên đề xuất từ C | Input SHA (C) | SDD-CHK-01..07 | Tổng hợp nhận xét (Severity) | Trạng thái review kỹ thuật H1.5 | Quyết định PO |
|---|---|---|---|---|---|---|
| `SPEC-C-01` | *Chờ C bàn giao* | `NONE` | `NOT_RUN` | Chưa có tài liệu trên remote tại thời điểm chốt H1 | `NOT_RUN` | `NOT_SUBMITTED` |
| `SPEC-C-02` | *Chờ C bàn giao* | `NONE` | `NOT_RUN` | Chưa có tài liệu trên remote tại thời điểm chốt H1 | `NOT_RUN` | `NOT_SUBMITTED` |
| `SPEC-C-03` | *Chờ C bàn giao* | `NONE` | `NOT_RUN` | Chưa có tài liệu trên remote tại thời điểm chốt H1 | `NOT_RUN` | `NOT_SUBMITTED` |
| `SPEC-C-04` | *Chờ C bàn giao* | `NONE` | `NOT_RUN` | Chưa có tài liệu trên remote tại thời điểm chốt H1 | `NOT_RUN` | `NOT_SUBMITTED` |
| `SPEC-C-05` | *Chờ C bàn giao* | `NONE` | `NOT_RUN` | Chưa có tài liệu trên remote tại thời điểm chốt H1 | `NOT_RUN` | `NOT_SUBMITTED` |
