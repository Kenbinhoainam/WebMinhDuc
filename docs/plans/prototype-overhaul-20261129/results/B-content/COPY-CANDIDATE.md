# COPY-CANDIDATE — Copy ứng viên, chuẩn Media Picker và bảng thuật ngữ 5 ngôn ngữ (Nhóm B)

- **Phạm vi:** Tài liệu ứng viên bàn giao cho nhóm **C (Public SDD)** trình PO duyệt từng mục và tham chiếu cho **D/E/F/G/H**. Không tự sửa mã nguồn app.
- **Code base đối chiếu:** PR #19 @ `0bee09bfabafe5e6119906c05156f377eaa70133`.
- **Quy ước gắn nhãn bắt buộc:**
  - `[THẬT — ĐÃ XÁC MINH]`: thông tin đã đối chiếu từ nguồn xác minh Minh Đức Vina (`company.ts`, `MDxEeF_Website`, video/ảnh gốc).
  - `[DEMO — GIỮ NHÃN]`: dữ liệu minh họa/mẫu phục vụ prototype, không được biến thành tuyên bố thật.
  - `[ĐỀ XUẤT MỚI — CHỜ C/PO DUYỆT]`: đề xuất biên tập copy cho đợt cải tổ Public SDD; chỉ triển khai khi được PO duyệt.
  - `AI_CANDIDATE_PENDING_REVIEW`: bản dịch ứng viên do AI soạn trong tài liệu này (không gọi tính năng dịch AI của CMS); cần người kiểm duyệt trước khi xuất bản chính thức.

---

## 1. Copy ứng viên theo Route / Section / ID (Trước vs Sau)

### 1.1. Global — Header, Footer & Nhãn hệ thống

| Asset ID | Vị trí | Copy hiện tại (`PR #19 @ 0bee09bf`) | Copy ứng viên đề xuất | Nhãn & Bằng chứng |
|---|---|---|---|---|
| `CNT-002` | Footer legal & `common.json` | `"Prototype · Nội dung minh họa"` (Footer) / còn sót khóa `"Prototype · Hình ảnh tham chiếu từ HR2B"` (`src/i18n-catalogs/common.json`) | Giữ nguyên `"Prototype · Nội dung minh họa"`; **xóa** khóa cũ `"Prototype · Hình ảnh tham chiếu từ HR2B"` khỏi `common.json` và 4 tệp locale sinh | `[ĐỀ XUẤT MỚI — CHỜ C/PO DUYỆT]` (dọn rác tham chiếu cũ; PR #19 đã không còn dùng ảnh HR2B trên UI) |
| `CNT-002` | Footer brand & MST | `"CÔNG TY TNHH NHÂN LỰC MINH ĐỨC VINA"` · `"Cung ứng nhân lực · Tư vấn và giới thiệu việc làm"` · `"Mã số thuế (MST): 2400877085"` | **Kế thừa nguyên trạng** | `[THẬT — ĐÃ XÁC MINH]` (`src/company.ts`, `src/Footer.tsx`) |
| `CNT-002` | Footer nav heading | `"Khám phá Minh Đức"` | `"Khám phá Minh Đức Vina"` | `[ĐỀ XUẤT MỚI — CHỜ C/PO DUYỆT]` (đồng nhất tên thương hiệu) |

### 1.2. Trang chủ (`/`)

| Asset ID | Vị trí | Copy hiện tại (`PR #19 @ 0bee09bf`) | Copy ứng viên đề xuất | Nhãn & Bằng chứng |
|---|---|---|---|---|
| `CNT-006` | Hero End-Screen Slogan & 2 CTA | Slogan: `"Kết nối việc làm - kiến tạo tương lai"` · CTA 1: `"Gửi nhu cầu nhân lực"` · CTA 2: `"Tìm việc làm"` | **Kế thừa nguyên trạng** (đã chốt theo `DEC-UI-01/06` và v16) | `[THẬT — ĐÃ XÁC MINH]` (`src/HomeHero.tsx`) |
| `CNT-007` | About Intro — **CMS Block 1** | H2: `"Giới thiệu Minh Đức Vina"` · P1: `"Minh Đức kết nối nhà máy phía Bắc với người lao động, từ lúc làm rõ vị trí đến khi hai bên trao đổi về công việc."` · P2: `"Doanh nghiệp có thể trao đổi về nhân lực theo ca, lao động tay nghề và quy trình quản lý. Minh Đức cũng hỗ trợ người tìm việc và người học tìm hiểu các cơ hội phù hợp."` | Giữ H2; ứng viên rút gọn tăng nhịp B2B/B2C: P1: `"Minh Đức Vina kết nối nhà máy, doanh nghiệp FDI miền Bắc với nguồn lao động phù hợp từ khâu khảo sát vị trí, lịch ca đến khi tiếp nhận nhân sự."` · P2: `"Từ các điểm kết nối tại Bắc Ninh và Quảng Ninh, chúng tôi đồng hành cùng doanh nghiệp xây dựng phương án nhân lực rõ ràng và hỗ trợ người lao động tiếp cận công việc minh bạch."` | `[ĐỀ XUẤT MỚI — CHỜ C/PO DUYỆT]` (không thêm SLA/số liệu; khớp `DEC-CMS-03` Block 1) |
| `CNT-008` | 4 Animated Metrics | `1200+` Kết nối việc làm · `80+` Nhu cầu doanh nghiệp · `15+` Khu vực kết nối · `95%` Mức độ hài lòng | **Kế thừa nguyên trạng** cho prototype (kèm ghi chú nội bộ cần xác minh số thật trước production) | `[DEMO — GIỮ NHÃN]` (PO cho phép ở v15/v16/PR #19) |
| `CNT-010` | Worker Support Strip | Kicker: `"Dành cho người tìm việc"` · H3: `"Đồng hành & hỗ trợ người lao động tại nhà máy miền Bắc"` · 3 trụ cột + 2 CTA lọc Phổ thông / Tay nghề | **Kế thừa nguyên trạng** (giọng văn rõ ràng, không cam kết quá mức) | `[THẬT — ĐÃ XÁC MINH]` (`SPEC-R2-05`, `src/Home.tsx`) |
| `CNT-012` | B2B Quick Contact (`#business-contact`) | H2: `"Gửi nhu cầu nhân lực"` · Mô tả: `"Cho chúng tôi biết vị trí, số lượng và địa điểm bạn cần. Minh Đức sẵn sàng trao đổi để tìm phương án phù hợp."` | Ứng viên (chuẩn hóa tên): `"Cho chúng tôi biết vị trí, số lượng, lịch ca và khu vực nhà máy cần tuyển. Đội ngũ Minh Đức Vina sẽ tiếp nhận và trao đổi phương án phù hợp."` | `[ĐỀ XUẤT MỚI — CHỜ C/PO DUYỆT]` (không cam kết thời gian phản hồi SLA chưa xác minh) |

### 1.3. Giới thiệu (`/about-us`)

| Asset ID | Vị trí | Copy hiện tại (`PR #19 @ 0bee09bf`) | Copy ứng viên đề xuất | Nhãn & Bằng chứng |
|---|---|---|---|---|
| `CNT-015` | PageMasthead | `"Về Minh Đức"` | `"Về Minh Đức Vina"` | `[ĐỀ XUẤT MỚI — CHỜ C/PO DUYỆT]` (đồng nhất thương hiệu) |
| `CNT-016` | `#profile` Hồ sơ năng lực | H2: `"Hồ sơ năng lực"` · Lead: `"Nhân lực cho nhà máy miền Bắc"` · CTA: `"Gửi nhu cầu nhân lực"` / `"Xem các dịch vụ"` | **Kế thừa nguyên trạng** (khớp quyết định v24) | `[THẬT — ĐÃ XÁC MINH]` (`src/pages/info/AboutPage.tsx`) |
| `CNT-018` | Ban lãnh đạo (4 nhân sự) | Ông Hà Ngọc Trung (Chủ tịch HĐTV kiêm GĐĐH) · Bà Dương Thị Luyên (GĐ CN Bắc Ninh - Bắc Giang cũ) · Bà Đỗ Thị Thu (GĐ CN Hải Phòng - Hải Dương cũ) · Ông Hoàng Văn Trưởng (GĐ CN Quảng Ninh) | **Kế thừa nguyên trạng** tên và chức danh | `[THẬT — ĐÃ XÁC MINH]` (ảnh chân dung tạm trích video — không phải blocker prototype) |

### 1.4. Dịch vụ (`/services` & `/services/:slug`) — **CMS Block 2**

| Asset ID | Slug | Mô tả ngắn hiện tại (`short` / `card.detail`) | Copy ứng viên đề xuất | Nhãn & Bằng chứng |
|---|---|---|---|---|
| `CNT-020` | `/services` bảng so sánh | Bảng 4 tiêu chí phân biệt `Giới thiệu & cung ứng nhân lực` và `Cho thuê lao động` | **Kế thừa nguyên trạng** (đã tránh cam kết SLA/pháp lý chưa xác minh) | `[THẬT — ĐÃ XÁC MINH]` (`SDD-02`, `ServicesPages.tsx`) |
| `CNT-021` | `labor-supply` | Short: `"Kết nối người lao động và doanh nghiệp theo nhu cầu thực tế."` · Detail: `"Nhà máy xác nhận ca và lịch nhận việc. Minh Đức trao đổi nguồn ứng viên theo từng đợt."` | Short: `"Tìm nguồn, sàng lọc và giới thiệu nhân lực phù hợp với lịch ca và dây chuyền của nhà máy."` · Detail: `"Làm rõ vị trí, ca làm và tiến độ tiếp nhận để phối hợp cung ứng theo từng đợt."` | `[ĐỀ XUẤT MỚI — CHỜ C/PO DUYỆT]` (nối CMS Block 2) |
| `CNT-022` | `labor-leasing` | Short: `"Trao đổi phương án nhân lực linh hoạt cho kế hoạch vận hành."` · Detail: `"Xác định khoảng thời gian và số người cần cho từng ca."` | Short: `"Phương án bổ sung lao động linh hoạt theo thời hạn, mùa vụ hoặc đơn hàng tăng cao."` · Detail: `"Thống nhất rõ phạm vi công việc, thời hạn và điều kiện pháp lý áp dụng trước khi triển khai."` | `[ĐỀ XUẤT MỚI — CHỜ C/PO DUYỆT]` (giữ lưu ý pháp lý, không tự thêm số giấy phép) |
| `CNT-023` | `recruitment` | Short: `"Tìm kiếm và kết nối nhân sự có kinh nghiệm, kỹ năng phù hợp."` · Detail: `"Phạm vi tìm kiếm, tiêu chí kỹ năng và các bước đánh giá là cơ sở trao đổi phí tuyển chọn."` | Short: `"Tuyển chọn lao động có tay nghề, kỹ thuật viên và nhân sự chuyên môn theo tiêu chí riêng."` · Detail: `"Thống nhất tiêu chí kỹ năng, quy trình đánh giá và phạm vi tuyển chọn trước khi tìm nguồn."` | `[ĐỀ XUẤT MỚI — CHỜ C/PO DUYỆT]` |
| `CNT-024` | `college-admissions` | Short: `"Tìm hiểu cơ hội học tập từ xa và chính quy."` · FAQ 2: `"Các chương trình trên prototype là dữ liệu minh họa, chưa gắn với trường cụ thể."` | Giữ nguyên FAQ 2 rõ ràng; tinh gọn Short: `"Tư vấn định hướng, hình thức học từ xa hoặc chính quy và hướng dẫn chuẩn bị hồ sơ tuyển sinh."` | `[ĐỀ XUẤT MỚI — CHỜ C/PO DUYỆT]` + `[DEMO — GIỮ NHÃN]` |
| `CNT-025` | `hr-consulting` | Short: `"Cùng làm rõ cấu trúc, quy trình và nhu cầu phần mềm quản lý."` · FAQ 3: `"Nội dung tư vấn tổng quát không thay thế ý kiến pháp lý chuyên biệt."` | Giữ nguyên FAQ 3 (disclaimer pháp lý); tinh gọn Short: `"Đồng hành rà soát cơ cấu tổ chức, quy trình vận hành và nhu cầu phần mềm quản lý nhân sự."` | `[ĐỀ XUẤT MỚI — CHỜ C/PO DUYỆT]` |

### 1.5. Việc làm (`/jobs`), Tuyển dụng nội bộ (`/careers`), Tuyển sinh (`/education`), Liên hệ (`/contact`)

| Asset ID | Vị trí | Copy hiện tại (`PR #19 @ 0bee09bf`) | Copy ứng viên đề xuất | Nhãn & Bằng chứng |
|---|---|---|---|---|
| `CNT-026` | `/jobs` ghi chú dữ liệu & `MD006` | `"Vị trí và thu nhập minh họa, chưa phải thông báo tuyển dụng."` · `MD006`: `location: 'Bắc Giang'` | Giữ nguyên nhãn minh họa; đề xuất đồng bộ nhãn hiển thị địa điểm `MD006` sang `"Bắc Ninh (Bắc Giang cũ)"` nếu không ảnh hưởng test lọc | `[DEMO — GIỮ NHÃN]` (`src/jobs-data.ts`) |
| `CNT-027` | `/jobs` Worker Support | H2 `"Đồng hành & hỗ trợ người lao động"` + 3 mục + CTA Hotline/Zalo | **Kế thừa nguyên trạng** | `[THẬT — ĐÃ XÁC MINH]` (`SPEC-R2-05`) |
| `CNT-030` | `/education` & `/education/:slug` | Mỗi option select có đuôi `(minh họa)`, thân bài lặp *"chương trình giả định"*, *"chương trình minh họa"* | Rút gọn lặp chữ trong mô tả thẻ thành câu giới thiệu tự nhiên về hình thức Từ xa/Chính quy, giữ đúng **01 banner ngữ cảnh rõ ràng** ở đầu trang và trang chi tiết: `"Dữ liệu chương trình tuyển sinh trên prototype mang tính minh họa, chưa gắn với cơ sở đào tạo cụ thể. Vui lòng xác nhận lịch học, điều kiện và học phí thực tế trước khi đăng ký."` | `[ĐỀ XUẤT MỚI — CHỜ C/PO DUYỆT]` + `[DEMO — GIỮ NHÃN]` (theo quy tắc v14) |
| `CNT-033` | `/contact` Masthead | `"Liên hệ Minh Đức"` | `"Liên hệ Minh Đức Vina"` | `[ĐỀ XUẤT MỚI — CHỜ C/PO DUYỆT]` |

---

## 2. Trạng thái 6 Biểu mẫu F01–F06 & Nhãn Demo (KHÔNG đổi cấu trúc trường)

> **Ràng buộc bắt buộc:** Giữ nguyên 100% trường bắt buộc/tùy chọn, quy tắc kiểm tra tệp (`PDF/DOC/DOCX ≤ 5 MB`), hành vi bộ nhớ phiên (`DEMO-xxxx`) và không thêm nghiệp vụ mới bằng cách đổi copy.

| Mã Form | Tuyến đường | Trường bắt buộc (`*`) & Tùy chọn (CỐ ĐỊNH) | Copy trạng thái / biên nhận chuẩn | Ghi chú CMS (`DEC-CMS-11`) |
|---|---|---|---|---|
| **F01** | `/`, `/about-us#business-contact`, `/services/*`, `/contact?form=F01` | Bắt buộc: `name`, `phone`, `location`, `notes`. Tùy chọn: `email`, `company`, `jobrole`, `quantity`, `shift` (`Ngày`/`Đêm`/`Xoay ca`/`Khác`), `needdate`, `service`. | Tiêu đề biên nhận: `"Đã hoàn tất gửi thử"` · Ghi chú demo: `"Dữ liệu mẫu chỉ lưu trong bộ nhớ phiên hiện tại để trải nghiệm, không gửi ra ngoài. Vui lòng không nhập thông tin cá nhân thật."` | Kế thừa nguyên trạng (`CMS-P05`) |
| **F02** | `/contact`, `/consultation` | Bắt buộc: `name`, `phone`. Tùy chọn: `email`, `message` (+ `date`/`time` trên `/consultation`). | Giữ nhãn biên nhận gửi thử và ghi chú `/consultation`: `"Trang trải nghiệm chọn giờ tư vấn mẫu, không tạo lịch hẹn thật."` | Kế thừa nguyên trạng (`CMS-P05`) |
| **F03** | `/jobs/:slug` | Bắt buộc: `name`, `phone`, `position` (readonly). Tùy chọn: `email`, `cv` (`AttachmentPicker` PDF/DOC/DOCX ≤ 5 MB). | Khi vị trí `closed`: `"Vị trí này hiện đã tạm đóng tiếp nhận hồ sơ mẫu. Bạn có thể xem các vị trí đang mở khác hoặc liên hệ Hotline 081 8919666 để được tư vấn."` | Cảnh báo trùng `SĐT + linkId` trong CMS (`CMS-P05`) |
| **F04** | `/careers` (`MD007`, `MD008`) | Bắt buộc: `name`, `phone`, `position` (readonly). Tùy chọn: `email`, `cv` (`AttachmentPicker` PDF/DOC/DOCX ≤ 5 MB). | Giữ cùng chuẩn biên nhận demo như F03; ghi rõ vị trí tuyển dụng nội bộ Minh Đức Vina | Kiểm hồi quy trên `MD007` (`AC-CMS-05`) |
| **F05** | `/education?form=F05`, `/education/:slug?form=F05` | Bắt buộc: `name`, `phone`. Tùy chọn: `program` (giữ `"Chưa chọn"`/`"Khác / Chưa rõ"` + 3 chương trình), `question`. | Tiếp tục nhận tư vấn ngay cả khi chương trình đang tạm đóng đăng ký hồ sơ | Giữ nguyên trường & luôn mở theo `DEC-CMS-11` |
| **F06** | `/education?form=F06`, `/education/:slug?form=F06` | Bắt buộc: `name`, `phone`. Tùy chọn: `email`, `program`, `document` (`AttachmentPicker` PDF/DOC/DOCX ≤ 5 MB). | **Thông báo chặn khi chương trình đang chọn bị `Tạm đóng đăng ký` trong CMS (`DEC-CMS-11`):** `"Chương trình này hiện đang tạm đóng tiếp nhận hồ sơ đăng ký (mẫu). Bạn vẫn có thể chuyển sang tab Tư vấn tuyển sinh (F05) để để lại câu hỏi."` | Không tạo biên nhận `DEMO-xxxx` khi bị chặn; giữ nguyên cấu trúc trường |

---

## 3. Kiểm kê Media Picker (21 ảnh thật + 4 ảnh ý niệm; loại trừ 27 ảnh HR2B)

> **Quy tắc `DEC-CMS-06` & B3:** Kho Media Picker dùng đúng **25 ảnh** (`21 ảnh thật Minh Đức` + `4 ảnh ý niệm minh họa có nhãn`). **Tuyệt đối không đưa 27 ảnh mirror HR2B vào picker**, đồng thời **không xóa hàng loạt** tệp lịch sử trong repo.

### 3.1. Nhóm A — 21 Ảnh thật Minh Đức Vina (`Ảnh thật Minh Đức`)

| # | Đường dẫn tệp (`public/...`) | Nhóm nguồn | Provenance & Quyền | Hướng dẫn Crop Mobile / Desktop | Alt / Caption mặc định gợi ý |
|---:|---|---|---|---|---|
| 1 | `/assets/minhduc-r2/team-flag-salute.webp` | R2 Drive | Ảnh tập thể thật Minh Đức Vina (PR #19) · Được công bố | Desktop `16:9` / `21:9` giữ biển hiệu phía trên; Mobile `4:3` căn giữa toàn đội ngũ | Alt: `"Tập thể Công ty TNHH Nhân lực Minh Đức Vina trước biển hiệu trụ sở"` |
| 2 | `/assets/minhduc-r2/community-meeting.webp` | R2 Drive | Ảnh hoạt động thật Minh Đức Vina (PR #19) · Được công bố | Desktop `16:10`; Mobile `4:3` căn giữa khuôn mặt người trao đổi | Alt: `"Đội ngũ Minh Đức Vina trao đổi và hỗ trợ người lao động"` |
| 3 | `/assets/minhduc-r2/yearend-celebration.webp` | R2 Drive | Ảnh tiệc tất niên thật (PR #19) · Được công bố | Desktop `16:9`; Mobile `4:3` căn giữa sân khấu | Alt: `"Tập thể Minh Đức Vina trong buổi tiệc tất niên"` |
| 4 | `/assets/minhduc-r2/leader-ha-ngoc-trung.webp` | R2 Video | Trích khung video gốc (ảnh tạm PO cho phép; thay ảnh studio ở production) | Crop chân dung `4:5` căn mặt `object-position: 50% 20%`, không cắt đỉnh đầu | Alt: `"Chân dung ông Hà Ngọc Trung — Chủ tịch HĐTV kiêm Giám đốc điều hành Minh Đức Vina"` |
| 5 | `/assets/minhduc-r2/leader-duong-thi-luyen.webp` | R2 Video | Trích khung video gốc (ảnh tạm PO cho phép) | Crop chân dung `4:5` căn `50% 20%` | Alt: `"Chân dung bà Dương Thị Luyên — Giám đốc Chi nhánh Bắc Ninh (Bắc Giang cũ)"` |
| 6 | `/assets/minhduc-r2/leader-do-thi-thu.webp` | R2 Video | Trích khung video gốc (ảnh tạm PO cho phép) | Crop chân dung `4:5` căn `50% 20%` | Alt: `"Chân dung bà Đỗ Thị Thu — Giám đốc Chi nhánh Hải Phòng (Hải Dương cũ)"` |
| 7 | `/assets/minhduc-r2/leader-hoang-van-truong.webp` | R2 Video | Trích khung video gốc (ảnh tạm PO cho phép) | Crop chân dung `4:5` căn `50% 20%` | Alt: `"Chân dung ông Hoàng Văn Trưởng — Giám đốc Chi nhánh Quảng Ninh"` |
| 8 | `/assets/minhduc-v16/team-yearend.webp` | v16 Drive | `DSCF7800.JPG` (SHA `64b52de5`) · Đã audit v16 | Desktop `3:2`; Mobile `4:3` giữ toàn khung nhóm | Alt: `"Tập thể Minh Đức Vina chụp ảnh kỷ niệm tại buổi tất niên"` |
| 9 | `/assets/minhduc-v16/yearend-gifts.webp` | v16 Drive | `DSCF7810.JPG` (SHA `738b03f5`) · Đã audit v16 | Desktop `3:2`; Mobile `4:3` căn giữa nhóm cầm quà | Alt: `"Hoạt động trao quà cuối năm trong buổi gặp gỡ của Minh Đức Vina"` |
| 10 | `/assets/minhduc-v16/culture-birthday.webp` | v16 Drive | Ảnh nội bộ thật · Đã audit v16 (`v16-media.json`) | Desktop `3:2`; Mobile `4:3` căn giữa bàn bánh sinh nhật | Alt: `"Tập thể Minh Đức Vina mừng sinh nhật đồng nghiệp"` |
| 11 | `/assets/minhduc-v16/recruitment-field.webp` | v16 Drive | Ảnh hiện trường thật · Đã audit v16 | Desktop `3:4` hoặc `4:5` (khung dọc/vuông); Mobile `4:5` không cắt bìa hồ sơ | Alt: `"Nhân viên Minh Đức Vina cầm hồ sơ tuyển dụng tại hiện trường"` |
| 12 | `/assets/minhduc-v16/recruitment-event.webp` | v16 Drive | Ảnh hội trường tuyển dụng thật · Đã audit v16 | Desktop `16:9` / `3:2`; Mobile `4:3` giữ 2 bảng thông tin | Alt: `"Hoạt động hướng dẫn và tiếp nhận người lao động tại hội trường tuyển dụng"` |
| 13 | `/assets/minhduc-v16/community.webp` | v16 Drive | Ảnh hoạt động cộng đồng thật · Đã audit v16 | Desktop `3:2`; Mobile `4:3` căn giữa nhóm | Alt: `"Hoạt động cộng đồng của tập thể Minh Đức Vina"` |
| 14 | `/assets/minhduc-v18/about-team.webp` | v18 Drive | Ảnh tập thể thật (`4000×1868`, `v18/media.json`) | Desktop `16:9`; Mobile `4:3` căn giữa hàng người | Alt: `"Đội ngũ Minh Đức Vina trong hoạt động tập thể"` |
| 15 | `/assets/minhduc-v18/contact-team.webp` | v18 Drive | Ảnh đội ngũ trước biển hiệu (`3000×4000`, `v18/media.json`) | Ảnh dọc `3:4` — tránh ép vào khung ngang thấp trên desktop | Alt: `"Đội ngũ Minh Đức Vina chụp ảnh cùng hoa trước biển hiệu công ty"` |
| 16 | `/assets/minhduc-v18/field-team.webp` | v18 Drive | Ảnh hiện trường thật (`v18/media.json`) | Desktop `16:10`; Mobile `4:3` giữ cổng nhà xưởng và đội ngũ | Alt: `"Đội ngũ Minh Đức Vina trao đổi công việc ngoài hiện trường"` |
| 17 | `/assets/minhduc-v18/birthday-gifts.webp` | v18 Drive | Ảnh sinh nhật thật (`v18/media.json`) | Desktop `3:2`; Mobile `4:3` | Alt: `"Đồng nghiệp Minh Đức Vina nhận quà trong buổi tiệc sinh nhật"` |
| 18 | `/assets/minhduc-v18/red-gifts.webp` | v18 Drive | Ảnh trao túi quà thật (`v18/media.json`) | Desktop `3:2`; Mobile `4:3` | Alt: `"Hoạt động trao quà tri ân của Minh Đức Vina"` |
| 19 | `/assets/minhduc-v18/event-hall.webp` | v18 Drive | Ảnh hội trường thật (`v18/media.json`) | Desktop `16:9`; Mobile `4:3` | Alt: `"Không gian hội trường trong buổi trao đổi và hướng dẫn của Minh Đức Vina"` |
| 20 | `/assets/minhduc-meeting-10s.webp` | v14 Video | Khung 10s phim doanh nghiệp gốc (`minhduc-media-v14.md`) | `16:9` nguyên khung, không cắt sát đầu người họp | Alt: `"Đội ngũ Minh Đức Vina họp trao đổi kế hoạch quanh bàn làm việc"` |
| 21 | `/assets/minhduc-working-60s.webp` | v14 Video | Khung 60s phim doanh nghiệp gốc (`minhduc-media-v14.md`) | `16:9` nguyên khung | Alt: `"Nhân sự Minh Đức Vina xem tài liệu và trao đổi công việc tại văn phòng"` |

### 3.2. Nhóm B — 4 Ảnh ý niệm minh họa (`Ảnh ý niệm — không phải cơ sở thật`)

| # | Đường dẫn tệp (`public/...`) | Trạng thái trong `media-manifest.json` | Provenance & Quy tắc gắn nhãn | Alt / Caption bắt buộc |
|---:|---|---|---|---|
| 22 | `/assets/minhduc-v18/industrial-campus.webp` | Đã có (`1600×900`) | Ảnh AI kiến trúc khu công nghiệp (`v18/media.json`) · Không đại diện cơ sở thật | Alt/Caption: `"Phối cảnh minh họa không gian khu công nghiệp"` |
| 23 | `/assets/minhduc-v18/learning-space.webp` | Đã có (`1600×900`) | Ảnh AI không gian học tập (`v18/media.json`) · Không đại diện trường thật | Alt/Caption: `"Phối cảnh minh họa không gian học tập"` |
| 24 | `/assets/editorial/business-team.webp` | **Chưa có trong `media-manifest.json`** (D/E cần đăng ký vào catalog picker) | Ảnh minh họa đội ngũ doanh nghiệp (`960×780`, đang dùng ở thẻ dịch vụ `recruitment`) | Alt/Caption: `"Hình ảnh minh họa hoạt động trao đổi tuyển chọn nhân sự"` |
| 25 | `/assets/editorial/admissions-seminar.webp` | **Chưa có trong `media-manifest.json`** (D/E cần đăng ký vào catalog picker) | Ảnh minh họa hội thảo tuyển sinh (`960×788`, đang dùng ở thẻ dịch vụ `college-admissions`) | Alt/Caption: `"Hình ảnh minh họa hoạt động tư vấn tuyển sinh"` |

### 3.3. Nhóm loại trừ khỏi Media Picker

- **27 ảnh mirror HR2B** (`public/optimized/mirror/www.hr2b.com/...` trong `src/media-manifest.json`): **Cấm hiển thị trong CMS Media Picker** (`DEC-CMS-06`). **Không xóa hàng loạt** tệp lịch sử khỏi repo trong đợt này.
- **Tài sản hệ thống riêng** (`minh-duc-logo-transparent.webp`, `minh-duc-logo.jpg`, `minh-duc-about.webp`, `hero-poster.jpg`, `minhduc-poster-1s.webp`, `flagship-atrium.webp`, 5 logo đối tác trong `public/partners/`): Giữ riêng cho layout hệ thống, không trộn vào Media Picker bài viết.

---

## 4. Thuật ngữ đa ngôn ngữ & Bản dịch ứng viên (5 Locale Public + ADMIN VI)

- **Phạm vi:** Public hỗ trợ 5 ngôn ngữ (`vi`, `en`, `zh`, `ko`, `ja`); ADMIN (`/admin-demo`) chỉ dùng `vi` (`lang="vi"` theo `DEC-CMS-02`).
- **Tình trạng hiện tại tại `0bee09bf`:** `1.801` khóa trong `src/i18n-catalogs/*.json`, **`0` khóa thiếu**. Tuy nhiên có **3 nhóm thuật ngữ chưa nhất quán** cần chuẩn hóa ở đợt tích hợp tiếp theo.

### 4.1. Bảng chuẩn thuật ngữ (Terminology Glossary)

| Thuật ngữ chuẩn (VI) | EN | ZH (Giản thể) | KO | JA | Ghi chú xử lý |
|---|---|---|---|---|---|
| **Công ty TNHH Nhân lực Minh Đức Vina** | Minh Đức Vina Human Resources Co., Ltd. | Minh Đức Vina 人力资源有限责任公司 | Minh Đức Vina 인력 유한회사 | Minh Đức Vina 人材有限会社 | Giữ nguyên tên riêng Latin `Minh Đức Vina` |
| **Minh Đức Vina** (tiêu đề / lần nhắc đầu) | Minh Đức Vina | Minh Đức Vina | Minh Đức Vina | Minh Đức Vina | Thay dần các bản dịch rời rạc `明德` / `민득` / `ミンドゥック` ở tiêu đề & metadata |
| **Giới thiệu & cung ứng nhân lực** | Recruitment & Labor Supply | 人才推荐与劳务供应 | 인력 소개 및 공급 | 人材紹介・労務供給 | Nhất quán giữa Menu, Services và bảng so sánh |
| **Cho thuê lao động** | Labor Leasing | 劳务派遣 | 근로자 파견 | 労働者派遣 | Giữ lưu ý điều kiện pháp lý, không hứa hẹn quá phạm vi |
| **Gửi nhu cầu nhân lực** | Submit Workforce Request | 提交用工需求 | 인력 수요 제출 | 人材ニーズを送信 | CTA chính B2B trên Hero, Home, About, Services |
| **Prototype · Nội dung minh họa** | Prototype · Sample content | 原型 · 演示内容 | 프로토타입 · 예시 콘텐츠 | プロトタイプ · サンプル内容 | Thay thế hoàn toàn khóa cũ có chữ `HR2B` trong `common.json` |

### 4.2. Bản dịch ứng viên cho các chuỗi mới / đề xuất (`AI_CANDIDATE_PENDING_REVIEW`)

> **Trạng thái bắt buộc:** Toàn bộ bản dịch ứng viên dưới đây do AI soạn thảo trong tài liệu nghiên cứu nhóm B (KHÔNG dùng tính năng dịch AI của CMS) và mang trạng thái **`AI_CANDIDATE_PENDING_REVIEW`** — cần rà soát bản ngữ trước khi xuất bản production.

| Khóa VI ứng viên | EN (`AI_CANDIDATE_PENDING_REVIEW`) | ZH (`AI_CANDIDATE_PENDING_REVIEW`) | KO (`AI_CANDIDATE_PENDING_REVIEW`) | JA (`AI_CANDIDATE_PENDING_REVIEW`) |
|---|---|---|---|---|
| `Về Minh Đức Vina` | `About Minh Đức Vina` | `关于 Minh Đức Vina` | `Minh Đức Vina 소개` | `Minh Đức Vina について` |
| `Liên hệ Minh Đức Vina` | `Contact Minh Đức Vina` | `联系 Minh Đức Vina` | `Minh Đức Vina 문의` | `Minh Đức Vina へのお問い合わせ` |
| `Khám phá Minh Đức Vina` | `Explore Minh Đức Vina` | `探索 Minh Đức Vina` | `Minh Đức Vina 둘러보기` | `Minh Đức Vina を知る` |
| `Chương trình này hiện đang tạm đóng tiếp nhận hồ sơ đăng ký (mẫu). Bạn vẫn có thể chuyển sang tab Tư vấn tuyển sinh (F05) để để lại câu hỏi.` | `This program is currently paused for sample applications. You can still switch to Admissions Consultation (F05) to leave a question.` | `该项目目前暂停接收演示报名资料。您仍可切换至招生咨询（F05）留言咨询。` | `이 과정은 현재 예시 지원서 접수가 일시 중단되었습니다. 입학 상담(F05) 탭으로 전환하여 문의하실 수 있습니다.` | `このプログラムは現在、サンプル出願の受付を一時停止しています。入学相談（F05）タブからご質問いただけます。` |
| `Bắc Ninh (Bắc Giang cũ)` | `Bắc Ninh (formerly Bắc Giang)` | `北宁（原北江）` | `박닌(구 박장)` | `バクニン（旧バクザン）` |
