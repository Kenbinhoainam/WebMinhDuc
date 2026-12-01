# Kể Chuyện Thị Giác, Bản Đồ Media Nâng Cấp & Quản Trị Ảnh Ý Niệm AI (Chuẩn R4 + Delta 2026-12-01)

- **Mã tài liệu:** `MD-CMI-MEDIA-02`
- **Tác giả:** `MEDIA-01` (Visual Asset Director & Media Performance Architect)
- **Ngày lập:** `2026-12-01` (ICT)
- **Nhánh làm việc:** `docs/content-media-intelligence-issue-47` · **Base:** `main@0ae3b3e4` · **Writer Receipt:** `#47#issuecomment-7304967089`
- **Đồng bộ bắt buộc:** Task R2 (`PR #51` @ `4850940d`) · Art Direction R4 (`PR #49` @ `01f08a5d`, `DEC-R4-01..06`) · CMS Option A (`PR #50` @ `681ba607`) · Kiểm định Delta 27 ảnh PO ([`MEDIA-DELTA-AUDIT-20261201.md`](MEDIA-DELTA-AUDIT-20261201.md)) · Nguồn bảng `MDxEeF_Website` (Rev 168).

---

## 1. Kiến Trúc Kể Chuyện Thị Giác Song Hành (B2B FDI & B2C Người Lao Động / Người Học)

Thiết kế hình ảnh Minh Đức Vina theo định hướng **Hướng A — Industrial Precision Editorial (`DEC-R4-01..06`)** lấy trục màu **Navy `#10233d`** kết hợp **Xanh/Đỏ thương hiệu Minh Đức**, typography `Plus Jakarta Sans` + `Be Vietnam Pro`, và **nguyên tắc trung thực tuyệt đối**: ưu tiên ảnh thực tế công ty có kiểm định quyền, dán nhãn rõ ràng cho ảnh ý niệm AI, và loại bỏ 100% ảnh stock vô hồn hoặc ảnh mirror HR2B.

```mermaid
flowchart LR
  subgraph B2B["Hành trình Doanh nghiệp FDI (Tin cậy & Quy mô)"]
    B1["Hero Video 16:9 + Poster HQ (MD-IMG-0023)"] --> B2["Khối 4 KPI Navy #10233d + About 4:3 (MD-IMG-0035)"]
    B2 --> B3["Dịch vụ Bento 2+3 (16:10 + 4:3): Hiện trường + Văn phòng (WEB-12)"]
    B3 --> B4["Chứng nhận TONLY 2026 (WEB-23 & WEB-27) + 5 Đối tác FDI"]
    B4 --> B5["Lãnh đạo Studio (WEB-24/25) + Form Tư vấn nhanh"]
  end
  subgraph B2C["Hành trình Người lao động & Người học (Ấm áp & Minh bạch)"]
    C1["Hero CTA Tìm việc + Hội trường tiếp nhận (WEB-04)"] --> C2["Bộ lọc việc làm + Điều phối viên hỗ trợ (MD-IMG-0040)"]
    C2 --> C3["Tuyển sinh / Học tập (/education — AI minh bạch đến khi có R3)"]
    C3 --> C4["Văn hóa Minh Đức (/careers lưới tĩnh: MD-0170/0173 + WEB-20)"]
    C4 --> C5["Ứng tuyển / Liên hệ Chi nhánh (WEB-05)"]
  end
```

### 1.1 Quy Chuẩn Đồng Bộ Màu Sắc & Ánh Sáng Trên 4 Miền Thị Giác (Hài Hòa Navy `#10233d`)

| Miền Hình Ảnh | Tài Sản Tiêu Biểu | Tinh Chỉnh Tiền Xử Lý (Pre-Export Color Grade) | Mục Tiêu Thị Giác R4 |
|---|---|---|---|
| **1. Ngoại cảnh Trụ sở & Chi nhánh** | `MD-IMG-0023`, `MD-IMG-0035`, `WEB-20261201-05`, `-06` | Cân bằng trắng trung tính `5500K`, nâng nhẹ độ tương phản vùng tối (`+6%`), giữ sắc xanh biển hiệu trung thực không bệt cyan. | Sáng sạch, khẳng định pháp nhân có thật tại Bắc Ninh. |
| **2. Văn phòng & Điều phối hiện trường** | `WEB-20261201-12`, `-04`, `MD-IMG-0040` | Khử nhẹ ám vàng/xanh đèn tuýp (`WB -120K`, tint `+2`), làm sáng gương mặt tự nhiên, cắt sạch vật thừa tiền cảnh. | Chuyên nghiệp, nhịp độ vận hành thực tế chuẩn B2B. |
| **3. Vinh danh, Sự kiện & Văn hóa** | `WEB-20261201-23`, `-27`, `MD-IMG-0170`, `0173`, `0128`, `0116`, `WEB-20261201-20` | Hạ nhẹ độ rực đỏ bão hòa quá mức (`-8%` red saturation) trên nền LED/cờ để không chói khi đặt cạnh bề mặt Navy `#10233d`. | Trang trọng, ấm áp nhưng vẫn giữ sự điềm tĩnh biên tập. |
| **4. Chân dung Studio Lãnh đạo** | `WEB-20261201-24`, `WEB-20261201-25` *(và Shoot 1 `PO-R2-10`)* | Khóa nền thẻ `#F5F7FA` có viền mảnh `1px solid #E2E8F0` + bóng đổ cực nhẹ để đồng nhất PNG RGB và RGBA trong lưới 4 cột. | Chuẩn mực quản trị doanh nghiệp FDI. |

---

## 2. Bản Đồ Media Nâng Cấp Theo Từng Trang & Khu Vực (11 Nhóm Trang · 44 Vị Trí R2 + Delta 2026-12-01)

> **Quy ước cột Loại thay đổi (`Delta`):**
> - **`UPGRADED_DELTA`**: Nâng cấp trực tiếp bằng ảnh mới thắng cuộc ngày `2026-12-01` (`WEB-20261201-*`).
> - **`R4_LAYOUT_ALIGNED`**: Kế thừa ảnh thắng cuộc R2 nhưng cập nhật khung tỷ lệ/bố cục khớp `DEC-R4-01..06` (About 4:3, Bento 2+3, Careers lưới tĩnh).
> - **`INHERITED_R2`**: Kế thừa nguyên trạng bản đồ R2 (`PR #51`) đã đạt `PASS`.
> - **`PO_GATED`**: Vị trí có điều kiện xác nhận PO trước khi xuất bản (`PO-DELTA-01..06` / `PO-R2-05..10`).

### 2.1 Nhóm 1 & 2 — Trang Chủ (`/`)

| Mã Vị Trí | Khu Vực / Component | Nền R2 (`PR #51`) | Lựa Chọn Nâng Cấp `2026-12-01` | Loại Delta | Tỷ Lệ (Desktop / Tablet / Mobile) | Tiêu Điểm (`object-position`) | Cắt / Xử Lý Tiền Xuất | Lý Do Kể Chuyện & R4 |
|---|---|---|---|---|---|---|---|---|
| `P0-01` | Hero Poster (`HomeHero.tsx:198`, **LCP**) | `MD-IMG-0023` (`16:9`) | **`MD-IMG-0023`** *(chờ R3 kiểm tra bản phim 1080p)* | `INHERITED_R2` | `16:9` / `16:9` / `16:9` | `46% 48%` | `L4 T0 R89 B100` (cắt thân cây phải) | Xóa mờ lá cây của `poster-1s`; giữ 16:9 chuẩn PO v16. |
| `P0-02` | Hero End-Screen BG (`hero-media.css`) | `REPO-AI-ATRIUM` | **`REPO-AI-ATRIUM`** *(gắn nhãn `AI_CONCEPTUAL_LABELED`)* | `INHERITED_R2` | Full stage / Auto mobile | `50% 45%` | Sửa CSS subpath `/WebMinhDuc/`; không hộp kính | Tuân thủ PO v16: sáng/xanh thương hiệu, độ tương phản chữ Navy. |
| `P0-03` | Hero End-Screen Logo (`HomeHero.tsx:224`) | `REPO-BRAND-LOGO-TRANS` | **`MD-BRAND-0001` (SVG + 2× WebP `768×548`)** | `INHERITED_R2` | `1.40:1` (`contain`) | `50% 50%` | Bỏ quầng sáng logo (PO v16) | Sắc nét trên màn 2×/3×, không vỡ chữ. |
| `P0-04` | Home About Feature (`Home.tsx:52`) | `MD-IMG-0035` (`1:1` tròn) | **`MD-IMG-0035`** *(hoặc dự phòng `WEB-20261201-05`)* — **khung chữ nhật `4:3` bo `12px`** | **`R4_LAYOUT_ALIGNED`** | **`4:3` / `4:3` / `4:3`** *(Đổi từ `1:1` theo `DEC-R4-03`!)* | `46% 48%` | `L4 T0 R88 B100` (cắt người ngoài cùng cổng phải) | Khớp **`DEC-R4-03`**: hình tròn cũ mất 22% diện tích góc; khung `4:3` bo `12px` hiển thị trọn bảng hiệu & đội ngũ 8 nhân sự. |
| `P0-05` | Service Bento Card 1 — *Cung ứng lao động* (**Core**) | `MD-IMG-0040` (`1.03:1`) | **`MD-IMG-0040`** *(nền chính)* + Scrim Navy `#10233d` | **`R4_LAYOUT_ALIGNED`** | **`16:10` / `16:10` / `4:3`** *(Bento hàng 1 — `DEC-R4-03`)* | `44% 44%` | `L2 T6 R96 B98` | Phù hợp tự nhiên với ảnh rộng `2.14:1`, giữ trọn điều phối viên & công nhân FDI. |
| `P0-06` | Service Bento Card 2 — *Cho thuê lại lao động* (**Core**) | `REPO-AI-CAMPUS` (`1.03:1`) | **`REPO-AI-CAMPUS`** *(`AI_CONCEPTUAL_LABELED`)* | **`R4_LAYOUT_ALIGNED`** | **`16:10` / `16:10` / `4:3`** *(Bento hàng 1 — `DEC-R4-03`)* | `62% 52%` | Gắn nhãn ý niệm trung thực; chờ R3/Shoot 2 | Phối cảnh nhà máy hiện đại hài hòa Navy `#10233d`. |
| `P0-07` | Service Bento Card 3 — *Tuyển dụng nhân sự* | `REPO-VID-STILL-WORKING` (`576p`) | **`WEB-20261201-12`** (`2560×1920`, phòng họp backdrop Minh Đức!) | **`UPGRADED_DELTA`** | **`4:3` / `4:3` / `4:3`** *(Bento hàng 2 — `DEC-R4-03`)* | `50% 42%` | **`L18 T10 R87 B84`** (xóa tiêu lệnh, tủ tên, dây điện/chai) | **Đột phá độ nét!** Thay ảnh cắt phim 576p mờ bằng đội ngũ thật đồng phục + tường logo Minh Đức chuẩn khung `4:3`. |
| `P0-08` | Service Bento Card 4 — *Tuyển sinh ĐH/CĐ* | `REPO-AI-LEARNING` (`1.03:1`) | **`REPO-AI-LEARNING`** *(`AI_CONCEPTUAL_LABELED`)* | **`R4_LAYOUT_ALIGNED`** | **`4:3` / `4:3` / `4:3`** *(Bento hàng 2 — `DEC-R4-03`)* | `58% 52%` | Gắn nhãn ý niệm; ưu tiên thay từ 32 video R3 `trường lào cai quảng ninh` | Xóa stock micro cũ; giữ minh bạch đến khi có ảnh trường học thật. |
| `P0-09` | Service Bento Card 5 — *Tư vấn & Phần mềm nhân sự* | `REPO-VID-STILL-MEETING` (`576p`) | **`WEB-20261201-13`** (góc làm việc tập trung với laptop) *hoặc* **`REPO-VID-STILL-MEETING`** | **`UPGRADED_DELTA`** | **`4:3` / `4:3` / `4:3`** *(Bento hàng 2 — `DEC-R4-03`)* | `50% 46%` | **`L4 T16 R90 B82`** (xóa dây điện/chai & tủ phải) | Tách biệt trực quan với Card 3 (`-12` cười hướng ống kính vs `-13` tập trung xử lý dữ liệu laptop). |
| `H-04` | Home Partners Strip (`Home.tsx:97`) | 5 logo (`REPO-PARTNER-LOGOS`) | **5 logo đã sửa lỗi `JEILTECH VINA` (`PO-DELTA-04`)** + `loading="lazy"` *(+ badge giải thưởng TONLY nếu duyệt `PO-DELTA-01`)* | **`PO_GATED`** | Nội tại (`max-h: 40px`) | `50% 50%` | Xóa `luxshare.webp` mồ côi; sửa `glovitech.webp` & tỷ lệ thật | Loại lỗi sai logo & tăng tốc LCP trang chủ. |
| `H-05` | Home News Lead & 3 Desks (`HomeEditorial.tsx`) | `0040`, `0023`, `0170`, `0128` | **`WEB-20261201-23`** *(nếu có bài vinh danh TONLY)* hoặc **`MD-IMG-0040`**, **`WEB-20261201-12`**, **`MD-IMG-0170`**, **`WEB-20261201-04`** | **`UPGRADED_DELTA`** | `16:9` (Lead) / `3:2` (3 thẻ) | Theo từng bài | Thừa kế từ Bảng 2.5 | Đa dạng ngữ cảnh, 0 trùng lặp ảnh trên trang chủ. |
| `H-06` | Home Video Gallery (`HomeVideoGallery.tsx`) | `MD-IMG-0023`, `MD-IMG-0040`, 3 excerpt | **`MD-IMG-0023`** (`company-film`), **`MD-IMG-0040`** (`photo-story`), giữ 3 poster trích đoạn đồng bộ | `INHERITED_R2` | `16:9` (Stage & Thumbs) | `50% 50%` | Dựng lại `team-photo-story.mp4` trong W2 (bỏ `field-team`/`0122`) | Đảm bảo toàn bộ playlist sạch 100%. |

---

### 2.2 Nhóm 3, 4 & 5 — Giới Thiệu (`/about-us`), Hồ Sơ Năng Lực (`#profile`) & Lãnh Đạo (`#leadership`)

| Mã Vị Trí | Khu Vực / Component | Nền R2 (`PR #51`) | Lựa Chọn Nâng Cấp `2026-12-01` | Loại Delta | Tỷ Lệ (Desktop / Tablet / Mobile) | Tiêu Điểm | Cắt / Xử Lý Tiền Xuất | Lý Do Kể Chuyện & R4 |
|---|---|---|---|---|---|---|---|---|
| `P0-10` | `/about-us` Photo Masthead (**LCP**, neo `#profile` theo PO v24) | `MD-IMG-0023` | **`MD-IMG-0023`** | `INHERITED_R2` | `21:9` / `16:9` / `16:9` | `46% 34%` | `L4 T0 R89 B100`; sửa lỗi mobile `object-fit: contain` | Khẳng định trụ sở chính & 16 nhân sự ngay đầu trang. |
| `AB-02` | `/about-us#profile` — Ảnh quy mô hồ sơ (tùy chọn) | `MD-IMG-0170` (40MP) | **`MD-IMG-0170`** (`3:2`) | `INHERITED_R2` | `16:9` / `3:2` / `4:3` | `50% 58%` | `L4 T22 R96 B94`, `WB -200K` | Chứng minh quy mô nhân sự nội bộ vững mạnh. |
| `AB-03A/B/C` | `/about-us#history` — 3 Mốc Lịch Sử | `meeting-10s`, `working-60s`, `worker-gatherings` | **Slide 1:** `REPO-VID-STILL-MEETING` · **Slide 2:** **`WEB-20261201-12`** (cropped) · **Slide 3:** **`WEB-20261201-04`** (cropped `L14%`) | **`UPGRADED_DELTA`** | `16:9` / `16:9` / `16:9` | `50% 45%` | Đồng nhất `object-fit: cover` (không pillarbox) | Kể mạch phát triển: Khởi đầu → Chuẩn hóa văn phòng (`-12`) → Mở rộng hội trường quy mô lớn (`-04`). |
| `LD-01` | `/about-us#leadership` — Lãnh đạo 1 *(Ông Hà Ngọc Trung — TGĐ / Chủ tịch HĐQT)* | `REPO-LEADER-01` (`480×600` mờ) | **Preview:** **`WEB-20261201-27`** *(cắt bán thân trên `4:5`)* → **Production:** Shoot 1 (`PO-R2-10`) | **`UPGRADED_DELTA` + `PO_GATED`** | `4:5` / `4:5` / `4:5` | `38% 18%` | Cắt gọn bán thân `L8 T6 R62 B58` để loại sân khấu/bóng vai | Sắc nét hơn ảnh video cũ ở Preview; vẫn cần Shoot 1 để đồng bộ nền studio trắng cho Production. |
| `LD-02` | `/about-us#leadership` — Lãnh đạo 2 *(Bà Dương Thị Luyên — GĐ CN Bắc Giang)* | `REPO-LEADER-02` (`MD-LEAD-0001` hạn chế) | **`WEB-20261201-24`** (`1232×1277` PNG studio — PO tuyển chọn) | **`UPGRADED_DELTA` + `PO_GATED`** | `4:5` / `4:5` / `4:5` | `50% 18%` | Xuất AVIF/WebP `240/480/720/960w`; lưu đồng thuận `PO-R2-10` | Studio chuẩn doanh nhân; đã tách khỏi thư mục hạn chế. |
| `LD-03` | `/about-us#leadership` — Lãnh đạo 3 *(Bà Đỗ Thị Thu — GĐ CN Hải Dương)* | `REPO-LEADER-03` (cắt video góc lục giác!) | **`WEB-20261201-25`** (`596×816` PNG RGBA studio mới!) | **`UPGRADED_DELTA` + `PO_GATED`** | `4:5` / `4:5` / `4:5` | `50% 16%` | **KHÔNG UPSCALE:** chỉ xuất `240/480/596w`, CSS `max-width: 298px`, nền `#F5F7FA` | Xóa sạch lỗi góc lục giác xấu xí; khớp hoàn toàn phong cách với `-24`! |
| `LD-04` | `/about-us#leadership` — Lãnh đạo 4 *(Ông Hoàng Văn Trưởng — GĐ CN Quảng Ninh · Đã gỡ khỏi `INDEX` Rev 168, chờ `PO-CMI-01`)* | `REPO-LEADER-04` (`480×600` mờ áo da) | **Gỡ nếu PO chốt 3 lãnh đạo (`PO-CMI-01` Nhánh A)**; nếu giữ 4 lãnh đạo (Nhánh B) → tạm giữ Preview & **BẮT BUỘC Shoot 1 (`PO-R2-10`)** trước Production | `INHERITED_R2` *(PO-Gated)* | `4:5` / `4:5` / `4:5` | `50% 20%` | Cân sáng nhẹ giảm chói | Khoảng trống duy nhất nếu giữ 4 lãnh đạo; chuyển bố cục 3 cột cân đối nếu chốt 3 lãnh đạo. |
| `AB-06` | `/about-us` — Team Overview (`.md-team-photo`, hiển thị mô tả trực tiếp theo `DEC-R4-04`) | `MD-IMG-0040` | **`MD-IMG-0040`** | **`R4_LAYOUT_ALIGNED`** | `16:9` / `16:9` / `4:3` | `46% 48%` | `L2 T6 R96 B98` | Khớp `DEC-R4-04` (mô tả hiện trực tiếp bên cạnh ảnh hiện trường thực). |
| `AB-07A..D` | `/about-us#activities` — 4 Thẻ Hoạt Động Tập Thể | `0170`, `0173`, `0128`, `0116` (`3:2`) | **`MD-IMG-0170`**, **`MD-IMG-0173`**, **`WEB-20261201-05`** *(cắt `L18/R14`, chi nhánh Lạng Giang)*, **`MD-IMG-0116`** *(cắt lề, trao quà Tết)* | **`UPGRADED_DELTA`** | **`3:2` / `3:2` / `3:2`** *(Đồng nhất R4)* | `50% 54%` | `WEB-05`: `L18 T0 R86 B100` (`PO-R2-05`); `0116`: `L12 R82` | Tăng tính đại diện mạng lưới chi nhánh (`-05`) bên cạnh Tết/Tất niên. |
| **`AB-08` *(NÂNG CẤP)*** | **`/about-us#achievements` — Khối Thành Tựu & Giải Thưởng** | Chỉ thẻ chữ (`NONE-TYPOGRAPHIC`) | **Cặp đôi Flagship:** **`WEB-20261201-23`** *(Cúp + Cờ TONLY 2026 Top 1)* + **`WEB-20261201-27`** *(TGĐ Hà Ngọc Trung phát biểu song ngữ)* | **`UPGRADED_DELTA` + `PO_GATED`** | **`4:3` (hoặc `1:1`) + `4:5`** song hành thẻ mốc thành tựu | `-23`: `50% 50%`<br>`-27`: `42% 30%` | `-27`: cắt `R8% B8%` xóa bóng vai; duyệt `PO-DELTA-01` (**KHÔNG dùng `-26`** chứa tên đối thủ) | **Bước nhảy vọt niềm tin B2B!** Biến khối chữ thuần thành chứng cứ Top 1 FDI xác thực 2026. |

---

### 2.3 Nhóm 6 — Dịch Vụ (`/services` & 5 Trang Chi Tiết — Khớp Bento `2+3` R4)

| Mã Vị Trí | Tuyến Trang & Vị Trí | Nền R2 (`PR #51`) | Lựa Chọn Nâng Cấp `2026-12-01` | Loại Delta | Tỷ Lệ (D / T / M) | Tiêu Điểm | Cắt / Xử Lý Tiền Xuất | Lý Do Kể Chuyện |
|---|---|---|---|---|---|---|---|---|
| `SV-01` | `/services` Masthead (**LCP**) | `REPO-AI-CAMPUS` | **`REPO-AI-CAMPUS`** *(`AI_CONCEPTUAL_LABELED`)* | `INHERITED_R2` | `21:9` / `16:9` / `16:9` | `62% 52%` | Nhãn ý niệm rõ ràng; chờ R3/Shoot 2 | Tổng quan công nghiệp xanh/trắng khớp đầu bảng so sánh Navy `#10233d` (`DEC-R4-02`). |
| `SV-02` | `/services/labor-supply` Masthead (**LCP**) | `MD-IMG-0040` | **`MD-IMG-0040`** *(Bổ sung ảnh quy mô **`WEB-20261201-04`** trong thân trang)* | **`UPGRADED_DELTA`** | `21:9` / `16:9` / `16:9` | `46% 42%` | `0040`: `L2 T6 R96 B98`; `-04`: `L14%` xóa `OURHOME` | Kết hợp hiện trường nhà máy (`0040`) + năng lực tiếp nhận số lượng lớn (`-04`). |
| `SV-03` | `/services/labor-supply` Ảnh Dọc Kế Hoạch | `MD-IMG-0056` | **`MD-IMG-0056`** *(làm mờ bokeh `LUXSHAREICT`)* | `INHERITED_R2` | `3:4` / `3:4` / `4:5` | `52% 48%` | Xoay EXIF `6→1` + làm mờ bokeh hậu cảnh | Đúng khung dọc `3:4` chuyên viên cầm tập `"HỒ SƠ"`. |
| `SV-04` | `/services/labor-leasing` Masthead (**LCP**) | `REPO-AI-CAMPUS` | **`REPO-AI-CAMPUS`** *(`AI_CONCEPTUAL_LABELED`)* | `INHERITED_R2` | `21:9` / `16:9` / `16:9` | `62% 50%` | Giữ nhãn ý niệm bắt buộc (PO v16) | Chờ ảnh nhà máy thật được khách hàng FDI cấp phép (Shoot 2 / R3). |
| `SV-05` | `/services/recruitment` Masthead (**LCP**) | `REPO-VID-STILL-WORKING` (`576p`) | **`WEB-20261201-12`** (`2560×1920`, phòng họp thương hiệu!) | **`UPGRADED_DELTA`** | `16:9` / `16:9` / `4:3` | `50% 42%` | **`L18 T10 R87 B84`** (sạch 100% vật thừa/tủ tên) | Thay thế ảnh 576p mờ bằng độ nét cao gấp ~3×, rõ tường logo Minh Đức Vina. |
| `SV-06` | `/services/college-admissions` Masthead (**LCP**) | `REPO-AI-LEARNING` | **`REPO-AI-LEARNING`** *(`AI_CONCEPTUAL_LABELED`)* | `INHERITED_R2` | `16:9` / `16:9` / `4:3` | `58% 52%` | **KHÔNG dùng `WEB-20261201-17` (EI GROUP bị chặn!)**; chờ 32 video R3 | Bảo vệ an toàn thương hiệu tuyệt đối. |
| `SV-07` | `/services/hr-consulting` Masthead (**LCP**) | `REPO-VID-STILL-MEETING` (`576p`) | **`WEB-20261201-12`** *(hoặc **`WEB-20261201-13`** cho khối minh họa quy trình)* | **`UPGRADED_DELTA`** | `16:9` / `16:9` / `4:3` | `50% 44%` | `L18 T10 R87 B84` (`-12`) / `L4 T16 R90 B82` (`-13`) | Minh họa đội ngũ tư vấn tổ chức & vận hành quy trình thực tế. |

---

### 2.4 Nhóm 7 & 8 — Việc Làm (`/jobs`, `/careers`, `/saved-jobs`) & Tuyển Sinh (`/education` — Active Việc Làm theo `DEC-R4-05`)

| Mã Vị Trí | Tuyến Trang & Vị Trí | Nền R2 (`PR #51`) | Lựa Chọn Nâng Cấp `2026-12-01` | Loại Delta | Tỷ Lệ (D / T / M) | Tiêu Điểm | Cắt / Xử Lý Tiền Xuất | Lý Do Kể Chuyện & R4 |
|---|---|---|---|---|---|---|---|---|
| `JB-01` | `/jobs` & `/saved-jobs` Masthead CSS Accent | `MD-IMG-0035` | **`MD-IMG-0035`** *(hoặc `WEB-20261201-05`)* | `INHERITED_R2` | `4:3` / `16:9` / `21:9` | `48% 50%` | Sửa CSS subpath `/WebMinhDuc/` | Đội ngũ tư vấn thân thiện đón ứng viên. |
| `JB-03` | `/jobs` Ảnh Sự Kiện Trên Nếp Gấp (**LCP**, sửa `JobsPages.tsx:381`) | `REPO-VID-STILL-WORKERS-HALL` (`576p`) | **`WEB-20261201-04`** (`2560×1920` hội trường tiếp nhận lao động!) | **`UPGRADED_DELTA`** | `3:2` / `3:2` / `4:3` | `54% 48%` | **`L14 T6 R98 B96`** xóa góc `OURHOME`; **`loading="eager" fetchPriority="high"`** | Độ nét cao gấp 4× ảnh trích phim; thể hiện rõ điều phối viên đồng phục hỗ trợ trực tiếp! |
| `JB-02` | `/jobs` Khối Hỗ Trợ Người Lao Động | `MD-IMG-0040` | **`MD-IMG-0040`** | `INHERITED_R2` | `16:10` / `16:10` / `4:3` | `46% 48%` | `L2 T6 R96 B98` | Đồng hành sát sao cùng công nhân tại KCN. |
| `JB-04` | `/jobs/:slug` OpenGraph (`og:image`) | `MD-IMG-0040` | **`MD-IMG-0040`** (`1200×630`) | `INHERITED_R2` | `1.91:1` | `46% 46%` | Tĩnh `<= 120 KB`, giữ thân trang tuyển dụng sạch | Tối ưu tỷ lệ bấm nút Ứng tuyển. |
| `P0-12` | `/careers` Split Masthead (**LCP**) | `MD-IMG-0173` (40MP) | **`MD-IMG-0173`** | `INHERITED_R2` | `3:2` / `3:2` / `4:3` | `50% 56%` | Cắt trần/chai bàn; `loading="eager" fetchPriority="high"` | Năng lượng tập thể vẫy tay chào đón ứng viên nội bộ. |
| `JB-06A/B` | `/careers` 2 Câu Chuyện Vai Trò (`MD007`, `MD008`) | `MD-IMG-0040` (`2fr`) + `MD-IMG-0056` (`1fr`) | **`MD-IMG-0040`** (`16:10`) + **`WEB-20261201-13`** *(hoặc `MD-IMG-0056` làm mờ bokeh)* (`3:4`) | **`UPGRADED_DELTA`** | `16:10` + `3:4` | `42% 46%` / `50% 44%` | `WEB-13` sạch hoàn toàn nhãn đối tác bên thứ ba | Phản ánh 2 chân dung thực: điều phối hiện trường (`0040`) & chuyên viên văn phòng (`-13`). |
| `JB-07` | `/careers` Thư Viện Đời Sống Nhân Sự (**9 Ảnh — Lưới Tĩnh theo `DEC-R4-04`**) | 9 ảnh R2 (`0170`, `0173`, `0023`, `0035`, `0040`, `0128`, `0158`, `0116`, `0120`) | **9 ảnh tinh tuyển (lưới tĩnh 3×3 `3:2`, `loading="lazy"`):** `MD-IMG-0170`, `MD-IMG-0173`, `MD-IMG-0023`, **`WEB-20261201-06`** *(Lạng Giang bắn tim)*, `MD-IMG-0040`, **`WEB-20261201-12`** *(họp văn phòng)*, `MD-IMG-0128`, **`WEB-20261201-20`** *(team building Đảo Ti Tốp)*, `MD-IMG-0116` | **`UPGRADED_DELTA` + `R4_LAYOUT_ALIGNED`** | **`3:2` / `3:2` / `4:3`** *(Lưới tĩnh 3 cột Desktop, 2 cột Tablet — `DEC-R4-04`)* | Theo từng ảnh | `WEB-20`: cắt `L10%` xóa thùng rác xanh; sửa **`CareersSections.tsx:243` `loading="lazy"`** | Cân bằng hoàn hảo: văn phòng + hiện trường + chi nhánh + tất niên + du lịch gắn kết! |
| `ED-01/02` | `/education` & `/education/:slug` | `REPO-AI-LEARNING` | **`REPO-AI-LEARNING`** *(`AI_CONCEPTUAL_LABELED`)* — chờ 32 video R3 `trường lào cai quảng ninh` | `INHERITED_R2` | `16:9` / `16:9` / `4:3` | `58% 52%` | **CHẶN cứng `WEB-20261201-17` (EI GROUP) & `-16` (học sinh THPT vị thành niên)** | An toàn tuyệt đối về bản quyền và Nghị định 13. |

---

### 2.5 Nhóm 9, 10 & 11 — Tin Tức (`/news`), Sự Kiện (`/events`), Đối Tác (`/partners`) & Liên Hệ (`/contact`, `/consultation`)

| Mã Vị Trí | Tuyến Trang & Vị Trí | Nền R2 (`PR #51`) | Lựa Chọn Nâng Cấp `2026-12-01` | Loại Delta | Tỷ Lệ (D / T / M) | Tiêu Điểm | Cắt / Xử Lý Tiền Xuất | Lý Do Kể Chuyện |
|---|---|---|---|---|---|---|---|---|
| `NW-01` | `/news` Split Masthead (**LCP**) | `MD-IMG-0023` | **`MD-IMG-0023`** *(hoặc **`WEB-20261201-23`** nếu mở chuyên mục Vinh danh 2026)* | `INHERITED_R2` | `16:9` / `16:9` / `16:9` | `46% 48%` | Preload AVIF/WebP LCP | Tòa soạn doanh nghiệp sắc nét, đáng tin cậy. |
| `NW-02` | `/news` & `/news/:slug` — Delta 15 Bài Biên Tập *(kế thừa R2 Bảng 9B + nâng cấp 4 bài)* | R2 9B (3 bài còn dùng ảnh 576p `meeting-10s`/`working-60s`) | Giữ nguyên R2 9B, **nâng cấp 4 bài trọng điểm:**<br>• `#4 chuan-bi-truoc-ngay-nhan-viec` → **`WEB-20261201-04`** (cropped)<br>• `#5 kiem-tra-cham-cong-va-bang-luong` → **`WEB-20261201-13`** (cropped)<br>• `#8 ban-giao-giua-tuyen-dung-va-san-xuat` → **`WEB-20261201-12`** (cropped)<br>• `#2 nhung-dip-gap-nhau-cua-nguoi-minh-duc` → thêm inline **`WEB-20261201-20`** (Đảo Ti Tốp, cropped) | **`UPGRADED_DELTA`** | `16:9` thẻ / `3:2` bìa / `1:1` mobile | Theo từng bài | Bổ sung **`fetchPriority="high"`** tại `EditorialPages.tsx:176` | Xóa hầu hết ảnh cắt video 576p trong chuyên mục Tin tức! |
| `EV-01/02/03` | `/events` & `/events/:slug` | Masthead: `MD-IMG-0173`; Accent: `MD-IMG-0120` (`L12%`); Gallery: `0003` + `0170` (`3:2`) | Giữ Masthead **`MD-IMG-0173`** (`3:2`), Accent **`MD-IMG-0120`** (`L12%`), Gallery đồng nhất `3:2`: **`MD-IMG-0170`** + **`WEB-20261201-27`** *(hoặc `MD-IMG-0003` mờ biển SĐT)* | **`UPGRADED_DELTA`** | `3:2` / `3:2` / `4:3` | `50% 56%` | `0120` bắt buộc `L12%` (`PO-R2-06`); không dùng `-16` khi chưa có giấy phụ huynh | Đồng nhất chiều cao cặp ảnh sự kiện, bổ sung dấu ấn hội nghị TONLY 2026. |
| `PT-01` | `/partners` Split Masthead (**LCP**) | `REPO-AI-CAMPUS` | **Giữ `REPO-AI-CAMPUS`** *(`AI_CONCEPTUAL_LABELED`)* làm Masthead + **Bổ sung khối Chứng Nhận Đối Tác FDI (`WEB-20261201-23` TONLY 2026 Top 1)** | **`UPGRADED_DELTA` + `PO_GATED`** | Masthead `16:9` + Proof Card `1:1` / `4:3` | `62% 52%` / `50% 50%` | Phê duyệt `PO-DELTA-01` cho cúp+cờ TONLY | Biến `/partners` từ danh sách tên đơn thuần thành bằng chứng hiệu suất Top 1 thực tế! |
| `PT-02` | Dải 5 Logo Đối Tác (`/partners`, `/about-us#partners`, `/services/:slug`) | `REPO-PARTNER-LOGOS` | **5 logo đã khắc phục lỗi `JEILTECH VINA` (`glovitech.webp`)** + `loading="lazy"` + kích thước thật | **`PO_GATED`** | Nội tại (`max-h: 40px`) | `50% 50%` | Xem `MEDIA-DELTA-AUDIT-20261201.md` §5 & `PO-DELTA-04` | Loại lỗi sai logo & bảo đảm tuân thủ bản quyền (`PO-R2-08`). |
| `CT-01/02` | `/contact` & `/consultation` | `MD-IMG-0035` (`L4 R88`) | **`WEB-20261201-05`** *(16 nhân sự Lạng Giang, cắt `L18/R14`, kiểm chứng `PO-R2-05`)* **hoặc** `MD-IMG-0035` (OG `1200×630`) | **`UPGRADED_DELTA` + `PO_GATED`** | `4:3` / `16:9` / `21:9` | `50% 48%` | Sửa CSS subpath `/WebMinhDuc/`; giữ `/consultation` sạch ảnh | Đón khách hàng doanh nghiệp & ứng viên bằng mặt tiền chi nhánh khang trang. |

---

### 2.6 Bộ Văn Bản `alt` & `caption` Chuẩn 5 Ngôn Ngữ (`vi`, `en`, `zh-Hans`, `ko`, `ja`) Cho Các Vị Trí Trọng Yếu & Delta

> **Nguyên tắc biên tập `alt` / `caption`:** Mô tả chính xác điều người dùng nhìn thấy (khách quan, không nhồi từ khóa SEO, không bịa số liệu/đối tác), giữ đồng nhất ngữ nghĩa trên cả 5 ngôn ngữ phục vụ khách hàng FDI Việt–Anh–Trung–Hàn–Nhật.

| Mã Tài Sản & Ngữ Cảnh | `vi` (Tiếng Việt) | `en` (English) | `zh-Hans` (简体中文) | `ko` (한국어) | `ja` (日本語) |
|---|---|---|---|---|---|
| **`WEB-20261201-23`** *(Cúp & Cờ TONLY 2026 Top 1 — `alt`)* | Cúp pha lê và cờ lưu niệm TONLY 2026 vinh danh Công ty TNHH Nhân lực Minh Đức Vina là Đơn vị cung ứng nhân lực xuất sắc | TONLY 2026 crystal trophy and red-gold pennant honoring Minh Duc Vina Manpower as an Outstanding Workforce Supplier | TONLY 2026 水晶奖杯与锦旗，表彰 Minh Duc Vina 人力资源有限公司荣获“优秀人力供应单位” | 2026 TONLY 우수 인력 공급사 수상 크리스털 트로피와 기념 깃발 — Minh Duc Vina | 2026年TONLY「優秀人材供給パートナー」のクリスタルトロフィーと記念ペナント（Minh Duc Vina） |
| **`WEB-20261201-27`** *(TGĐ Hà Ngọc Trung phát biểu — `alt`)* | Ông Hà Ngọc Trung, đại diện Minh Đức Vina, phát biểu tại lễ vinh danh nhà cung ứng nhân lực xuất sắc năm 2026 | Mr. Ha Ngoc Trung, representative of Minh Duc Vina, delivering remarks at the 2026 Outstanding Workforce Supplier recognition ceremony | Minh Duc Vina 代表何玉忠先生在 2026 年优秀人力供应商表彰大会上发言 | 2026년 우수 인력 공급사 시상식에서 발표하는 Minh Duc Vina 하응옥쭝 대표 | 2026年優秀人材供給パートナー表彰式で登壇・スピーチする Minh Duc Vina 代表ハ・ゴック・チュン氏 |
| **`WEB-20261201-12`** *(Đội ngũ phòng họp thương hiệu — `alt`)* | Đội ngũ chuyên viên Minh Đức Vina mặc đồng phục trao đổi công việc cùng laptop tại phòng họp có biểu trưng công ty | Uniformed Minh Duc Vina specialists collaborating with laptops around the conference table beneath the official company wall sign | 身着工装的 Minh Duc Vina 团队成员在带有公司标识墙的会议室内使用笔记本电脑协作办公 | 회사 로고 월 앞 회의실에서 유니폼을 입고 노트북으로 협업하는 Minh Duc Vina 팀 | 社名ロゴを背にした会議室で、ユニフォーム姿の Minh Duc Vina スタッフがノートPCを囲み打ち合わせする様子 |
| **`WEB-20261201-04`** *(Hội trường tiếp nhận lao động — `alt`)* | Điều phối viên mặc đồng phục Minh Đức Vina hướng dẫn đông đảo người lao động hoàn thiện hồ sơ tại khu vực tiếp nhận | Uniformed Minh Duc Vina coordinators assisting applicants completing onboarding forms inside a large recruitment hall | 身着工装的 Minh Duc Vina 协调员在大型招聘接待厅内指导求职者填写资料 | 대규모 채용 접수장에서 유니폼을 입은 Minh Duc Vina 코디네이터가 지원자들의 서류 작성을 안내하는 모습 | 広い採用受付会場で、ユニフォームを着た Minh Duc Vina コーディネーターが求職者の書類作成をサポートする様子 |
| **`WEB-20261201-05`** *(Chi nhánh Lạng Giang 16 nhân sự — `alt`)* | Tập thể 16 nhân sự Minh Đức Vina mặc đồng phục chụp ảnh trước biển hiệu văn phòng chi nhánh tại Lạng Giang, Bắc Ninh | Sixteen uniformed Minh Duc Vina staff members standing in front of the Lang Giang, Bac Ninh branch storefront sign | 16 名身着统一工装的 Minh Duc Vina 员工在北宁省谅江分支机构招牌前合影 | 박닌성 랑장 지사 간판 앞에서 유니폼을 입고 기념 촬영을 하는 Minh Duc Vina 임직원 16명 | バクニン省ランザン支店の看板前でユニフォーム姿で並ぶ Minh Duc Vina スタッフ16名 |
| **`WEB-20261201-25`** *(Chân dung Bà Đỗ Thị Thu — `alt`)* | Chân dung bà Đỗ Thị Thu, Giám đốc chi nhánh Minh Đức Vina, trong trang phục công sở trang trọng | Studio portrait of Ms. Do Thi Thu, Branch Director at Minh Duc Vina, in formal business attire | Minh Duc Vina 分支机构总监杜氏秋女士的职业正装肖像 | Minh Duc Vina 지사장 도티투의 공식 비즈니스 프로필 사진 | Minh Duc Vina 支店長ド・ティ・トゥ氏の公式ビジネスポートレート |
| **`REPO-AI-CAMPUS`** *(Ảnh ý niệm KCN — `caption` bắt buộc)* | Hình ảnh minh họa ý niệm — không phải cơ sở thực tế của Minh Đức Vina | Conceptual illustration — not an actual Minh Duc Vina facility | 概念示意图——非 Minh Duc Vina 实际办公或厂区设施 | 개념 일러스트 — Minh Duc Vina의 실제 시설이 아닙니다 | コンセプトイメージ図（Minh Duc Vina の実際の施設ではありません） |

---

## 3. Đặc Tả Responsive, Cắt Khung & Core Web Vitals (Đồng Bộ R4 + Delta)

### 3.1 Thang Chiều Rộng (Width Ladder), Mã Hóa Kép AVIF + WebP & Khóa Retina Đặc Biệt

Kế thừa trọn vẹn kiến trúc `sharp` (`^0.34.x`, `libvips` + `libaom` + `libwebp`) từ R2-D và hiệu chỉnh cho 27 ảnh Delta + lưới R4:

| Hồ Sơ Dẫn Xuất (`profile`) | Thang Chiều Rộng (`srcset`) | Tỷ Lệ Cắt Mục Tiêu | Thông Số Nén (`AVIF` / `WebP`) | Trần Dung Lượng Từng Bậc | Ứng Dụng Chính |
|---|---|---|---|---|---|
| **`hero-wide`** | `480w`, `768w`, `1200w`, `1600w`, `1920w` | `16:9` / `21:9` | AVIF `q=50 effort=6` · WebP `q=80 effort=5` | `<= 120 KB` AVIF / `<= 180 KB` WebP (`1920w`) | Hero Poster (`P0-01`), Photo Mastheads (`/about-us`, `/services/*`). |
| **`bento-1610`** *(MỚI R4)* | `480w`, `768w`, `1200w` | `16:10` (`DEC-R4-03`) | AVIF `q=52` · WebP `q=80` | `<= 75 KB` AVIF / `<= 115 KB` WebP (`1200w`) | 2 thẻ dịch vụ cốt lõi hàng trên Bento (`P0-05`, `P0-06`). |
| **`card-43`** *(MỚI R4)* | `480w`, `768w`, `1200w`, `1600w` | `4:3` (`DEC-R4-03`) | AVIF `q=52` · WebP `q=80` | `<= 85 KB` AVIF / `<= 130 KB` WebP (`1200w`) | Home About `4:3` (`P0-04`), 3 thẻ Bento hàng dưới (`P0-07..09`), Chứng nhận TONLY (`WEB-23`). |
| **`card-32`** | `480w`, `768w`, `1200w` | `3:2` | AVIF `q=52` · WebP `q=80` | `<= 75 KB` AVIF / `<= 110 KB` WebP (`1200w`) | Lưới tĩnh `/careers` 9 ảnh (`DEC-R4-04`), `/about-us#activities`, `/events`, `/news`. |
| **`portrait-45`** | `240w`, `480w`, `720w`, `960w` | `4:5` | AVIF `q=55` · WebP `q=82` | `<= 55 KB` AVIF / `<= 85 KB` WebP (`960w`) | Lãnh đạo (`WEB-24`, `WEB-27`), Diễn giả (`WEB-27`). |
| **`portrait-45-capped`** *(Khóa riêng cho `WEB-20261201-25`)* | **`240w`, `480w`, `596w`** *(CẤM upscale lên `720w`/`960w`!)* | `4:5` (cắt nhẹ top/bottom từ `596×816` → `596×745`) | AVIF `q=58` · WebP `q=84` (nền `#F5F7FA` flattened hoặc alpha sạch) | `<= 38 KB` AVIF / `<= 58 KB` WebP (`596w`) | **Bà Đỗ Thị Thu (`WEB-20261201-25`)**: bắt buộc CSS `max-width: 298px` để đạt `2.0×` Retina không vỡ hạt! |
| **`og-social`** | `1200w` (`1200×630`) | `1.91:1` | JPEG `q=82` (tương thích Zalo/FB/LinkedIn 100%) | `<= 120 KB` | OpenGraph toàn bộ 11 tuyến trang. |

### 3.2 Quy Tắc `<picture>`, `sizes`, Zero-CLS, EXIF Scrub & Ngân Sách KB Theo Trang (Cập Nhật R4)

1. **Zero-CLS tuyệt đối:** Mọi thẻ `<img>` bắt buộc khai báo đủ `width`, `height` phản ánh đúng kích thước thực của biến thể mặc định trên đĩa (loại bỏ lỗi `media-manifest.json` cũ ghi `7728×5152` cho tệp `1600w`), kết hợp CSS `aspect-ratio` theo khung R4 (`4 / 3`, `16 / 10`, `3 / 2`, `4 / 5`) và `object-fit: cover` + `object-position` theo Bảng 2.
2. **Đúng 1 ảnh LCP duy nhất mỗi tuyến:** Chỉ ảnh trên nếp gấp nhận `loading="eager" fetchPriority="high" decoding="sync"` kèm `<link rel="preload" as="image" type="image/avif" imagesrcset="..." imagesizes="..." fetchpriority="high">` trong `scripts/prerender.mjs`. Toàn bộ ảnh dưới nếp gấp (bao gồm 9 ảnh lưới tĩnh `/careers`, 5 thẻ Bento, 5 logo đối tác `PartnerLogo.tsx`, 4 lãnh đạo, 2 ảnh TONLY) dùng `loading="lazy" decoding="async"`.
3. **Chuẩn `sizes` cho bố cục R4 mới:**
   - Home About `4:3`: `sizes="(max-width: 600px) calc(100vw - 32px), (max-width: 1023px) 46vw, 560px"`
   - Services Bento Hàng 1 (`2× 16:10`): `sizes="(max-width: 767px) calc(100vw - 32px), (max-width: 1279px) 47vw, 590px"`
   - Services Bento Hàng 2 (`3× 4:3`): `sizes="(max-width: 767px) calc(100vw - 32px), (max-width: 1279px) 31vw, 390px"`
   - Lãnh đạo 4 cột (`4:5`, bảo vệ `WEB-25`): `sizes="(max-width: 480px) calc(100vw - 48px), (max-width: 1023px) 44vw, 280px"`
4. **An toàn vệ sinh dữ liệu & DecompressionBomb:** Mọi ảnh mới (dù 27 ảnh Delta có `0` GPS & `0` EXIF xoay) vẫn chạy qua chuỗi `sharp().rotate()` → cắt/che tọa độ chính xác → resize thang rộng → xuất AVIF+WebP **không `.withMetadata()`** → CI kiểm chứng `0` thẻ EXIF/GPS/IPTC/XMP và `0` tệp vượt trần KB.
5. **Ngân sách KB cập nhật cho các tuyến có thay đổi lớn từ Delta + R4:**

| Tuyến Trang | Trần LCP (AVIF / WebP) | Tổng Ảnh Trên Nếp Gấp | Tổng Ảnh Cả Trang (Mobile `390px@2×` / Desktop `1440px`) | Chênh Lệch So Với R2 |
|---|---|---|---|---|
| `/` (Home — Bento `2+3` + About `4:3`) | `<= 95 KB` / `<= 145 KB` | `<= 160 KB` | `<= 580 KB` / `<= 980 KB` | Không tăng tổng tải dù thay `576p` bằng `WEB-12` nhờ AVIF `4:3` đúng cỡ. |
| `/about-us` *(thêm 2 ảnh TONLY `#achievements`)* | `<= 110 KB` / `<= 165 KB` | `<= 160 KB` | `<= 680 KB` / `<= 1.120 KB` *(toàn bộ lazy dưới nếp gấp)* | `+60–70 KB` lazy cho chứng cứ Top 1 TONLY (`-23` + `-27`), không chạm LCP! |
| `/jobs` *(nâng cấp `JB-03` lên `WEB-04`)* | `<= 80 KB` / `<= 120 KB` | `<= 145 KB` | `<= 340 KB` / `<= 550 KB` | Nét gấp 4× mà vẫn dưới trần `<= 120 KB` WebP sau khi sửa lỗi `loading="lazy"`! |
| `/careers` *(lưới tĩnh 9 ảnh R4 + `WEB-06/-12/-20`)* | `<= 105 KB` / `<= 155 KB` | `<= 160 KB` | `<= 550 KB` / `<= 920 KB` | **Giảm `~1,1 MB` tải ban đầu** sau khi đổi 9 ảnh từ `loading="eager"` sang `lazy`. |
| `/partners` *(thêm thẻ TONLY `WEB-23`)* | `<= 85 KB` / `<= 130 KB` | `<= 140 KB` | `<= 270 KB` / `<= 430 KB` | `+50–70 KB` lazy cho chứng cứ giải thưởng, đạt chuẩn siêu nhẹ. |

---

## 4. Quy Chế Quản Trị Ảnh Ý Niệm AI Có Đạo Đức (Tuân Thủ PO v16)

Minh Đức Vina áp dụng **phân loại 3 tầng bất di bất dịch** nhằm ngăn chặn triệt để tình trạng "giả mạo năng lực thực tế" bằng ảnh AI — yếu tố có thể hủy hoại niềm tin của khách hàng nhà máy FDI Nhật/Hàn/Trung/Âu:

### 4.1 Phân Loại 3 Tầng Tài Sản
1. **`VERIFIED_REAL_ASSET` (`origin: 'company'`):** Ảnh/video quay chụp thật đội ngũ, trụ sở, chi nhánh, hội trường tiếp nhận, giải thưởng của Minh Đức Vina đã qua kiểm duyệt quyền & cắt/che PII.
2. **`AI_CONCEPTUAL_LABELED` (`origin: 'illustration'`, `requiresAiDisclosure: true`):** Không gian kiến trúc/ngữ cảnh ý niệm tạo bằng AI, **CHỈ dùng để gợi mở không gian dịch vụ** khi chưa có ảnh thực tế được đối tác cấp phép, và **BẮT BUỘC gắn nhãn công khai không thể tắt**.
3. **`BLOCKED_OR_REJECTED`:** Ảnh vi phạm an toàn thương hiệu (`WEB-02` xòe tiền, `WEB-03` áo bia 333), ảnh vướng nhãn hiệu/đối thủ chưa cấp phép (`WEB-17` EI GROUP, `WEB-26` nguyên bản Top 5), ảnh trẻ vị thành niên thiếu đồng thuận (`WEB-16`), ảnh stock generic và 143 tệp HR2B mirror.

### 4.2 Danh Mục Được Phép vs. Danh Mục Cấm Tuyệt Đối Dùng Ảnh AI

| Trạng Thái | Phạm Vi Vị Trí Cụ Thể | Quy Tắc Bắt Buộc |
|---|---|---|
| **ĐƯỢC PHÉP (`ALLOWLIST`)** — *có lộ trình thay bằng ảnh thật nếu khả thi* | 1. **Màn kết Hero (`/`)**: `flagship-atrium.webp` — không gian kiến trúc sáng/xanh thương hiệu làm nền sau logo & 2 CTA (PO v16).<br>2. **`/services` & `/services/labor-leasing` (+ Bento Card 2)**: `industrial-campus.webp` — phối cảnh ngoại thất khu công nghiệp hiện đại *(giữ đến khi có R3/Shoot 2 được nhà máy cấp phép)*.<br>3. **`/education` & `/services/college-admissions` (+ Bento Card 4)**: `learning-space.webp` — không gian học tập/đào tạo sáng sạch *(ưu tiên thay sớm bằng trích xuất 32 video R3 `trường lào cai quảng ninh` hoặc Shoot 4)*.<br>4. **Sơ đồ/kiến trúc quy trình trừu tượng** (tùy chọn cho `/services/hr-consulting` nếu cần sơ đồ quy trình số hóa không có người thật). | Bắt buộc gán `origin: 'illustration'`, `requiresAiDisclosure: true`, hiển thị chú thích minh bạch 5 ngôn ngữ dưới ảnh hoặc thẻ `role="note"`. **Không bao giờ** vẽ logo Minh Đức giả lên tòa nhà AI để đánh lừa là trụ sở thật! |
| **CẤM TUYỆT ĐỐI (`HARD DENYLIST`)** | 1. **Chân dung Ban Lãnh Đạo** (`/about-us#leadership`) — tuyệt đối không dùng AI tạo mặt hoặc "tút" biến dạng gương mặt lãnh đạo thật.<br>2. **Giải thưởng & Vinh danh** (`/about-us#achievements`, giải TONLY 2026) — không tạo cúp/bằng khen giả.<br>3. **Đội ngũ văn phòng, hoạt động tập thể & văn hóa** (`/about-us`, `/careers`, `/events`).<br>4. **Tuyển dụng hiện trường & hỗ trợ công nhân** (`/jobs`, `/services/labor-supply`).<br>5. **Logo đối tác FDI** (`Luxshare`, `Foxconn`, `Samsung`, `Jeiltech Vina`, `TACU`, `TONLY`). | Bất kỳ PR/bản nhập CMS nào gắn `origin: 'illustration'` vào các vị trí thuộc Hard Denylist phải bị **từ chối ngay ở bước kiểm duyệt CMS/CI**. |

### 4.3 Quy Chuẩn Công Bố Giao Diện & Hướng Dẫn Prompt Ý Niệm Chuẩn R4

- **Chuỗi công bố bắt buộc trên Public UI & CMS (không cho phép biên tập viên xóa):**
  - `vi`: `"Hình ảnh minh họa ý niệm — không phải cơ sở thực tế của Minh Đức Vina."`
  - `en`: `"Conceptual illustration — not an actual Minh Duc Vina facility."`
  - `zh-Hans`: `"概念示意图——非 Minh Duc Vina 实际设施。"`
  - `ko`: `"개념 일러스트 — Minh Duc Vina의 실제 시설이 아닙니다."`
  - `ja`: `"コンセプトイメージ図（Minh Duc Vina の実際の施設ではありません）。"`
- **Hướng dẫn Prompt cho mọi ảnh ý niệm tương lai (khớp `DEC-R4-01..03`):**
  - **Bảng màu & Ánh sáng:** Kiến trúc ban ngày trong trẻo (`5500K`), vật liệu kính-thép-bê tông sáng kết hợp sắc **Deep Navy `#10233d`**, xanh thương hiệu `#0F4C81` và điểm nhấn nhỏ đỏ `#C81E2B` (tỷ lệ <5%); độ tương phản sạch, bố cục có khoảng thở cho text scrim.
  - **Ràng buộc âm bản (Negative Prompt bắt buộc):** `no recognizable human faces, no fake company logos, no readable Vietnamese/English signage text, no brand watermarks, no HR2B layout mimicry, no cluttered desks, no stock handshake clichés, no neon cyberpunk glow`.

---

## 5. Bản Đồ Delta Thư Viện Media CMS (Đồng Bộ `MediaPanel.tsx`, `cms-demo-seeds.ts`, `PR #50` & R2-D Phần B)

Hiện tại `src/cms-demo-seeds.ts` đang khởi tạo **25 ảnh WebP** (`21 company` + `4 illustration`), trong đó chứa **2 ảnh stock phải xóa** (`business-team.webp`, `admissions-seminar.webp`) và nhiều ảnh cũ đã bị R2/Delta loại bỏ (`field-team`, `contact-team`, `community-meeting`, `yearend-celebration`, `yearend-gifts`, `birthday-gifts`, `recruitment-event` chưa che). Dưới đây là **bản đồ bàn giao trực tiếp cho CMS Agent (`CMS-01`/`CMS-02`)**:

### 5.1 Biến Động Danh Mục Kho Ảnh Demo CMS (`25 ảnh cũ` → `29 ảnh tinh tuyển Preview`, gồm `27` sẵn sàng + `2` chờ `PO-DELTA-01`)

| Nhóm Hành Động CMS | Số Lượng | Danh Sách `assetId` / Mã Tài Sản Cụ Thể | Ghi Chú Cho `src/cms-demo-seeds.ts` & `MediaPanel.tsx` |
|---|---:|---|---|
| **XÓA VĨNH VIỄN (Stock & Rác/PII)** | **-9** | `business-team.webp`, `admissions-seminar.webp`, `field-team.webp`, `contact-team.webp`, `community-meeting.webp`, `yearend-celebration.webp`, `yearend-gifts.webp`, `birthday-gifts.webp`, `recruitment-event.webp` *(chưa che)* | Xóa khỏi `descriptions` trong `cms-demo-seeds.ts` và chặn hash trong Production CMS. |
| **GIỮ & CHUẨN HÓA CẮT/TỶ LỆ (Từ R2)** | **16** | `team-flag-salute.webp` (`0023`), `about-team.webp` (`0035` cropped), `culture-birthday.webp` (`0128` cropped), `red-gifts.webp` (`0116` cropped), `event-hall.webp` (`0120` `L12%`), `community.webp` (`0003` blurred), `recruitment-field.webp` (`0056` bokeh), `team-yearend.webp` (`0166` fallback), `leader-ha-ngoc-trung`, `leader-duong-thi-luyen` *(nâng bằng `WEB-24`)*, `leader-do-thi-thu` *(nâng bằng `WEB-25`)*, `leader-hoang-van-truong` *(tạm chờ Shoot 1)*, `minhduc-meeting-10s`, `minhduc-working-60s`, `industrial-campus.webp` *(AI)*, `learning-space.webp` *(AI)* | Giữ nguyên 2 ảnh AI đã gắn nhãn `origin: 'illustration'`; ghi rõ `maxRenderWidthPx: 298` cho `leader-do-thi-thu` (`WEB-25`). |
| **BỔ SUNG MỚI TỪ R2 THẮNG CUỘC** | **+5** | `md-img-0170.webp` (Tất niên 40MP), `md-img-0173.webp` (Vẫy tay 40MP), `md-img-0040.webp` (Điều phối hiện trường), `md-img-0158.webp` (Bữa trưa tập thể đã hạ 200MP), `flagship-atrium.webp` *(AI nền màn kết)* | Bổ sung vào `media-manifest.json` & `cms-demo-seeds.ts` trong Wave W1/W2 sau khi có Writer Receipt. |
| **BỔ SUNG MỚI TỪ DELTA `2026-12-01`** | **+8** *(6 sẵn sàng + 2 `PO-DELTA-01`)* | `web-20261201-04.webp` (Hội trường tiếp nhận, `L14%`), `web-20261201-05.webp` (CN Lạng Giang 16 người, `L18/R14`), `web-20261201-06.webp` (CN Lạng Giang bắn tim), `web-20261201-12.webp` (Phòng họp thương hiệu, `L18/R13/B16`), `web-20261201-13.webp` (Làm việc laptop dọc), `web-20261201-20.webp` (Team building Đảo Ti Tốp, `L10%`), **`web-20261201-23.webp`** *(Cúp+Cờ TONLY 2026 — `PO-DELTA-01`)*, **`web-20261201-27.webp`** *(TGĐ phát biểu — `PO-DELTA-01`)* | **TUYỆT ĐỐI KHÔNG NẠP** `-02` (xòe tiền), `-03` (áo bia 333), `-16` (vị thành niên THPT), `-17` (EI GROUP), `-26` (tên 4 đối thủ) vào CMS picker! |

### 5.2 Nâng Cấp Schema `MediaAsset` Cho CMS Option A (`PR #50`) & Cầu Nối Production (`R2-D` Phần B)

Để tương thích hoàn toàn với `src/cms-demo-types.ts` hiện tại và mở rộng không đứt gãy lên `ProductionMediaAsset` (R2-D §8), đề xuất bổ sung 6 trường siêu dữ liệu nhẹ vào `MediaAsset` trong Wave W1/W2 (CMS Option A):

```ts
export type MediaRightsGate =
  | 'approved_prototype'
  | 'conditional_redaction'
  | 'conditional_trademark'
  | 'conditional_consent';

export type MediaAssetV2 = MediaAsset & {
  category: 'hq_branch' | 'office_team' | 'field_ops' | 'award_proof' | 'leadership' | 'culture' | 'ai_conceptual';
  rightsStatus: MediaRightsGate;
  focalPoint: { x: number; y: number };     // 0..100% — tự đẩy vào object-position khi render
  preferredRatios: ('16:9' | '16:10' | '4:3' | '3:2' | '4:5')[];
  maxRenderWidthPx?: number;                // Ví dụ: 298 cho WEB-20261201-25 (596x816 @ 2x Retina)
  requiresAiDisclosure: boolean;            // Khóa cứng true khi origin === 'illustration'
  altByLocale?: Partial<Record<'vi' | 'en' | 'zh-Hans' | 'ko' | 'ja', string>>;
};
```

### 5.3 Danh Mục Bàn Giao Nhanh Cho Các Nhóm Triển Khai (Wave W1–W5)

| Nhóm Nhận Bàn Giao | Hành Động Cụ Thể Ngay Sau Khi Có Writer Receipt |
|---|---|
| **Engineering Public (`UI-01`..`UI-06`)** | (1) Xóa `162` tệp bloat (`37,24 MiB` HR2B/orphan/stock) + `public/partners/luxshare.webp`; (2) chạy pipeline `sharp` AVIF+WebP với tọa độ cắt chính xác cho R2 + Delta (`WEB-04`, `-05`, `-06`, `-12`, `-13`, `-20`, `-23`, `-24`, `-25` [khóa `<=298px`], `-27`); (3) sửa lỗi `PartnerLogo.tsx:8` (`glovitech.webp`) & `:17` (`loading="lazy"`), `CareersSections.tsx:243` (`loading="lazy"`), `JobsPages.tsx:381` (`loading="eager" fetchPriority="high"`), `EditorialPages.tsx:176` (`fetchPriority="high"`), và khung R4 (`About 4:3`, `Bento 2+3`, `Careers` lưới tĩnh). |
| **Engineering CMS (`CMS-01`, `CMS-02`)** | Cập nhật `src/cms-demo-seeds.ts` theo Bảng 5.1 (xóa 2 stock + ảnh cũ lỗi, nạp ảnh Delta sạch), bổ sung hiển thị huy hiệu `rightsStatus`, `focalPoint`, `maxRenderWidthPx`, tìm kiếm không dấu tiếng Việt và khóa cứng `AI_ILLUSTRATION_NOTICE` 5 ngôn ngữ trong `MediaPanel.tsx`. |
| **Content & SEO (`CONTENT-01`)** | Đồng bộ địa bàn chi nhánh của Bà Đỗ Thị Thu (`Hải Dương` vs `Hải Phòng`) với `PO-DELTA-04`, tích hợp bộ `alt`/`caption` 5 ngôn ngữ ở Mục 2.6 vào catalog dịch thuật, và soạn tin bài vinh danh Top 1 TONLY 2026 ngay khi `PO-DELTA-01` được duyệt. |
| **Task R3 (Video) & Production Shoots** | Khai thác 32 video `trường lào cai quảng ninh`, tìm bản 1080p phim doanh nghiệp + nén mobile `<= 8 MiB`, dựng lại `team-photo-story.mp4`, và triển khai **Shoot 1 (4 Lãnh đạo đồng nhất — `PO-R2-10`)** trước khi Go-Live Production. |
