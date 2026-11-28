# SOURCE-GAPS-FOR-PO — Danh sách câu hỏi nguồn còn thiếu cần PO/khách hàng xác nhận (Nhóm B)

- **Nguyên tắc:** Chỉ liệt kê các điểm AI **không thể tự xác minh** từ mã nguồn PR #19 hoặc tài liệu công khai trong repo.
- **Cam kết không chặn nhầm Prototype:**
  - **4 ảnh chân dung lãnh đạo trích từ video** (`leader-*.webp`) và **4 chỉ số minh họa Trang chủ** (`1.200+`, `80+`, `15+`, `95%`) đã được PO cho phép dùng tạm cho prototype → **KHÔNG chặn** nhóm C (Public SDD), nhóm D/E/F/G (CMS mock) hay nhóm H (QA).
  - Toàn bộ **6 mục** dưới đây đều đã có phương án dùng tạm an toàn trên prototype (`noindex`). Nhóm B phân tách rõ giữa **1 mục xác nhận nhanh cho Prototype** và **5 mục thuộc Production Gate**.

---

## 1. Xác nhận nhẹ cho Prototype (tùy chọn — không chặn SDD hay CMS)

| ID | Câu hỏi cần PO chốt | Vì sao AI không thể tự giải quyết | Phương án dùng tạm hiện tại | Tác động nếu hoãn | Giai đoạn |
|---|---|---|---|---|---|
| **GAP-01** | Có muốn đồng bộ nhãn địa điểm tin việc làm mẫu `MD006` (`Bắc Giang` → `Bắc Ninh (Bắc Giang cũ)`) và chuẩn hóa tiêu đề các trang từ `Minh Đức` sang `Minh Đức Vina` trên cả 5 ngôn ngữ không? | Liên quan đến quyết định nhất quán thương hiệu/địa danh trên bản demo và kiểm thử chuỗi hiện có | Giữ nguyên `PR #19` hoặc áp dụng theo đề xuất trong `COPY-CANDIDATE.md` khi PO duyệt SDD của nhóm C | Không đáng kể trên prototype; chỉ còn lệch nhẹ giữa `MD006` và phần văn phòng/lãnh đạo | Prototype Overhaul (qua SDD nhóm C) |

---

## 2. Nguồn cần xác nhận trước Production (KHÔNG chặn Prototype / CMS mock)

| ID | Câu hỏi / Tài sản cần xác nhận | Vì sao AI không thể tự giải quyết | Phương án dùng tạm hiện tại | Tác động nếu hoãn | Giai đoạn |
|---|---|---|---|---|---|
| **GAP-02** | **Ảnh chân dung studio** của 4 nhân sự lãnh đạo (Ông Hà Ngọc Trung, Bà Dương Thị Luyên, Bà Đỗ Thị Thu, Ông Hoàng Văn Trưởng) | Hiện repo chỉ có 4 khung ảnh trích tạm từ phim giới thiệu (`minhduc-r2/leader-*.webp`) | Giữ 4 ảnh trích video theo cho phép tạm thời của PO | Không ảnh hưởng prototype/CMS; chất lượng chân dung chưa đạt chuẩn ấn phẩm chính thức khi ra mắt công khai | Trước Production Launch |
| **GAP-03** | **Số liệu năng lực thật** thay thế 4 chỉ số mẫu Trang chủ (`1.200+`, `80+`, `15+`, `95%`) và **mốc năm lịch sử** (nếu muốn hiển thị tại `/about-us#history`) | Số liệu hiện là nội dung mẫu được cho phép cho prototype; không có báo cáo kiểm toán/số liệu xác thực công khai trong repo | Giữ 4 thẻ chỉ số mẫu (v15/v16) và 3 chặng lịch sử không gắn mốc năm giả định | Bắt buộc xác minh hoặc gỡ bỏ số liệu minh họa trước khi công khai website chính thức (tránh tuyên bố sai lệch) | Trước Production Launch |
| **GAP-04** | **Danh sách trường cao đẳng/đại học liên kết & chương trình tuyển sinh thật** (điều kiện, học phí, lịch tuyển sinh) và **tin tuyển dụng thật** | 3 chương trình tại `/education` và 8 tin việc làm `MD001`–`MD008` (cùng tên KCN) hiện là dữ liệu giả định phục vụ demo | Giữ 3 chương trình & 8 việc làm mẫu kèm nhãn minh họa rõ ràng (`DEC-CMS-11` hỗ trợ đóng/mở thử) | Không thể tiếp nhận hồ sơ thật trên `/jobs` và `/education` cho tới khi nạp dữ liệu xác thực qua CMS production | Trước Production Launch |
| **GAP-05** | **Thông tin pháp lý chính thức**: văn bản Chính sách bảo mật (`/privacy-policy`), Điều khoản sử dụng (`/terms-of-use`) và **số Giấy phép hoạt động cho thuê lại lao động** (nếu doanh nghiệp muốn công bố trên `/services/labor-leasing`) | Repo public không chứa văn bản pháp lý chính thức hay số giấy phép đã ký duyệt | Giữ khung policy prototype (`noindex`) và câu lưu ý trung thực trên `/services/labor-leasing` | Cần hoàn thiện pháp lý trước khi mở công khai và thu thập dữ liệu cá nhân (PII/CV) thật từ F01–F06 | Trước Production Launch |
| **GAP-06** | **Xác nhận quyền sử dụng logo 5 đối tác** (`Luxshare ICT`, `FOXCONN`, `SAMSUNG`, `JEILTECH VINA`, `TACU`) ở môi trường công khai production | `partner-assets.md` ghi PO cho phép hiển thị cho prototype; tài liệu nguồn chỉ liệt kê tên đối tác, chưa kèm văn bản chấp thuận thương hiệu cho web công khai | Giữ 5 logo đối tác trên prototype kèm chú thích trung thực (không suy diễn hợp đồng) | Rủi ro sở hữu trí tuệ/thương hiệu nếu công khai rộng rãi khi chưa có xác nhận quyền dùng logo | Trước Production Launch |

---

## 3. Ghi chú về bảo mật nguồn riêng tư

- Không yêu cầu PO gửi lại toàn bộ thư mục Google Drive hay video đã xử lý.
- Mọi tài liệu nội bộ, hợp đồng, số liệu thương mại riêng hoặc thông tin cá nhân thật **không đưa vào repository public** `Kenbinhoainam/WebMinhDuc`; khi cần chuyển giao cho giai đoạn production sẽ dùng kênh/kho riêng tư theo chính sách `docs/governance/source-of-truth.md`.
