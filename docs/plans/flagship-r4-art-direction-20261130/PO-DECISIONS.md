# PO-DECISIONS — Phân tách Phạm vi Triển khai Ngay vs Quyết định Mới Cần PO Phê duyệt

- **Tài liệu:** `PO-DECISIONS.md` · **Workstream:** Task R4 (Flagship Art Direction & UX Elevation)
- **Nguyên tắc quản trị:**
  - **Không mở lại** 5 quyết định đã chốt (`DEC-PUB-01..05` tại PR `#37`) và CMS v1.0.1 (`DEC-CMS-01..11` tại PR `#20/#23`).
  - Tách bạch tuyệt đối giữa **Phần A (Triển khai ngay theo Spec đã duyệt)** và **Phần B (6 quyết định Art Direction / UX mới — `SPEC_PENDING_PO`)** để PO duyệt trong một lượt duy nhất.

---

## PHẦN A — Phạm vi Triển khai Ngay trong W1/W2 (Đã có Căn cứ trong Public SDD PR `#37`)

Không cần xin PO phê duyệt lại; đưa thẳng vào checklist kỹ thuật của `UI-01..06` sau khi W0 mở khóa:

1. **Sửa toàn bộ lỗi kiểm định thuộc `AC-PUB-01..25` đã đo trên Preview:**
   - Pill logo `104×60px` ổn định trên màn kết sáng + top-veil + safe-zone submenu `>=324px` (`AC-PUB-01..04`).
   - Bảng so sánh `/services` chuyển thẻ xếp cặp `<768px`, giữ 1 form F01 inline cuối 4 trang B2B, giữ nhánh tuyển sinh (`AC-PUB-05..09`).
   - Gợi ý SĐT F03, nút Hotline trong `EmptyJobs`, đồng bộ `MD002` + `MD006` → `"Bắc Ninh (Bắc Giang cũ)"` (giữ slug), Toast `T22` góc dưới trái, nhịp dọc Home `<=6,200px` @1440 / `<=7,900px` @390 (`AC-PUB-10..14`).
   - Gộp 4 cảnh báo minh họa `/education` thành 1 banner (`CNT-030`), khóa F06 chương trình đóng + nút chuyển F05 bảo toàn nháp (`AC-PUB-15..19`).
   - Sửa crop `/contact` bằng thẻ `<img>` thực & gỡ `::after`, thêm chú thích trung thực `"Cty TNHH MD668 VINA"` dưới Phúc Long; thêm `#leadership` vào `ChapterNav` `/about-us`; thống nhất `"Minh Đức Vina"` 5 locale & EN ASCII `Hai Phong`/`Hai Duong`; dọn 22 entry HR2B chết & 3 dead export; chuyển `404` sang `PageMasthead`; chuẩn hóa toàn bộ transition về `<=320ms` (`AC-PUB-20..25`).
2. **Sửa lỗi kỹ thuật & WCAG 2.1 AA hiển nhiên (Defect Fixes không đổi IA/Brand):**
   - Sửa `.site-search input { outline: none }`, bổ sung `role="alert"` ở `Contact.tsx:138`, sửa focus race condition Drawer → Search, sửa `html[lang="ko"] { word-break: keep-all }`.
   - Khôi phục `.header-saved` trên mobile `<=575px`, nâng 6 touch target `<44px` đạt `>=44×44px`, thêm `padding-bottom` tránh `SupportTools` đè chữ ở `390px`.
   - Sửa 6 lỗi contrast (`1.1:1`, `2.85:1`, `3.04:1`, `3.28:1`, `4.14:1`, `4.48:1`), sửa `overflow: clip` cắt bóng đổ trên `.motion-visible`, sửa `AnimatedNumberGroup` flash `1200+→0→1200+`, sửa bug `App.tsx:122` truyền sai tên dịch vụ & `JobsPages.tsx:615` ẩn `employmentType`/`skillLevel`.
   - Hợp nhất 15+ mã xanh & 5 mã đỏ hardcode về token `brand-colors.css` + bổ sung semantic tokens (`success/warning/danger/info`) + gom 34 breakpoint về 5 mốc chuẩn + thống nhất 1 trục container `1280px`.

---

## PHẦN B — 6 Quyết định Mới Cần PO Phê duyệt (`SPEC_PENDING_PO`)

| Mã Quyết định | Chủ đề | Phương án Đề xuất (Recommended) | Phương án Thay thế | Tác động & Wave | Trạng thái |
|---|---|---|---|---|---|
| **`DEC-R4-01`** | **Art Direction tổng thể & Bộ Font Display/Body** | **Chọn Hướng A (*Industrial Precision Editorial*)** + giữ `Inter/Roboto` ở W1 để không chậm tiến độ, **HOẶC** duyệt nâng cặp font tự host sang **`Plus Jakarta Sans` (Display) + `Be Vietnam Pro` (Body)** (hỗ trợ tiếng Việt vượt trội, thoát cảm giác template AI). | Giữ nguyên `Inter` + `Roboto` hoàn toàn (chỉ nâng cấp thang chữ & tracking) — Effort thấp hơn 0.5 ngày nhưng độ khác biệt thị giác thấp hơn. | `src/brand-type.css` + self-hosted `.woff2` (`W1 / UI-01`) | **`SPEC_PENDING_PO`** |
| **`DEC-R4-02`** | **Kích hoạt Dải Neo Tối Navy (`#10233d`) trên Trang chủ & Bảng So sánh** | Kích hoạt token `--md-surface-dark` (`#10233d`) đã có sẵn cho **Khối 4 chỉ số KPI trên Trang chủ**, **Header bảng so sánh `/services`** và **dải pháp nhân đáy Footer** để tạo chiều sâu Flagship và đồng bộ với Sidebar của `/admin-demo/`. | Giữ 100% nền sáng/xanh pastel như hiện tại. | `home-reference.css`, `info.css`, `footer-reference.css` (`W1/W2`) | **`SPEC_PENDING_PO`** |
| **`DEC-R4-03`** | **Nâng cấp Bố cục Ảnh About Home (`4:3` thay vòng tròn `50%`) & Grid 5 Dịch vụ Bento `2+3`** | (1) Đổi khung ảnh About trên Trang chủ từ tròn `50%` sang khung biên tập `4:3` bo `12px`; (2) Đổi grid `/services` từ `3+2` hẫng góc sang **Asymmetric Bento `2+3`** (2 dịch vụ cốt lõi hàng trên `16:10`, 3 dịch vụ còn lại hàng dưới `4:3`) kèm directional bottom scrim sáng ảnh. | Giữ khung tròn About và grid `3+2` cũ (chỉ sửa màng phủ tối). | `home-reference.css`, `service-showcase.css` (`W2 / UI-02, UI-03`) | **`SPEC_PENDING_PO`** |
| **`DEC-R4-04`** | **Mở rộng UX Chi tiết trên `/about-us`, `/careers` & `/consultation`** | (1) Hiển thị mô tả đội ngũ `AboutTeam` trực tiếp trên thẻ thay vì giấu sau Modal; (2) Chuyển 2 trong 4 carousel thừa trên `/careers` thành lưới tĩnh gọn; (3) Cho phép `/consultation` chọn nhu cầu B2B (F01) hoặc Chung (F02) và đính kèm ngày/giờ vào payload `demo-submissions`. | Giữ nguyên Modal ở `AboutTeam`, 4 carousel ở `/careers` và khóa `F02` ở `/consultation`. | `AboutPage.tsx`, `CareersSections.tsx`, `Consultation.tsx` (`W2 / UI-03, UI-05`) | **`SPEC_PENDING_PO`** |
| **`DEC-R4-05`** | **Xử lý Mâu thuẫn Active Nav trên `/education`** | Đồng bộ `sectionHasChild()` (`src/navigation.ts:48-49`) để khi ở `/education`, thanh menu highlight **`Việc làm`** (khớp đúng vị trí submenu `Việc làm → Tuyển sinh` tại `navigation.ts:39`) thay vì nhảy sang `Dịch vụ`. | Giữ `sectionHasChild` trỏ `Dịch vụ` như hiện tại (chấp nhận mâu thuẫn thị giác khi bấm từ submenu Việc làm). | 1 dòng ở `src/navigation.ts:49` (`W1 / UI-01` hoặc `UI-06`) | **`SPEC_PENDING_PO`** |
| **`DEC-R4-06`** | **Áp dụng Rubric 100 Điểm Ứng viên (`FLAGSHIP-SCORECARD.md` §2) & CMS UX Elevation (`#46`)** | Phê duyệt bộ trọng số 9 trục (100 điểm, ngưỡng `>=90` + 0 Hard Gate FAIL) cho `UI-07` chấm song song P3 Scorecard ở W4, đồng thời xác nhận đồng bộ Design Tokens Hướng A sang track CMS Flagship UX (`#46`). | Chỉ dùng bảng PASS/FAIL 11 dòng của P3 Scorecard hiện hành, không chấm điểm tổng 100. | Tài liệu QA W4 (`UI-07`) & Issue `#46` | **`SPEC_PENDING_PO`** |

---

## PHẦN C — Các Hạng mục Phụ thuộc Đầu vào R1–R3 (Sẽ Cập nhật Bản Chốt Sau Bàn giao R1–R3)

Khi các nhóm **R1** (Corporate facts & copy), **R2** (Curated photography & rights clearance), và **R3** (Corporate film poster & chapters) hoàn tất bàn giao trên `#47`:

1. **Slot Ảnh thật (R2):** Nạp ảnh ngang đã duyệt bản quyền & xóa PII vào `PageMasthead` split-card (`/services/:slug`, `/about-us`, `/contact`, `/jobs`) thay thế các ảnh dọc 3:4 hoặc ảnh ý niệm khi có ảnh thực địa tương đương.
2. **Slot Số liệu & Pháp nhân (R1):** Thay thế nhãn số liệu mẫu (`1.200+`, `80+`, `15+`, `95%`), thông tin đối tác và mô tả năng lực bằng số liệu đã xác minh từ R1 (nếu có); không tự bịa số liệu trước khi R1 chốt.
3. **Slot Video Poster & Chapters (R3):** Cập nhật ảnh poster WebP tối ưu và mốc chapter chuẩn của phim giới thiệu 132,13s vào Hero Intro Bar mà không đổi hành vi phát 16:9 không loop.
