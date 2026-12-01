# MDV2-CMI-COPY-01 — Chiến lược Nội dung, Kiến trúc Copy Toàn trang & Ma trận 5 Ngôn ngữ

- **Mã tài liệu:** `MDV2-CMI-COPY-01`
- **Issue / Nhánh:** Issue `#47` · Branch `docs/content-media-intelligence-issue-47`
- **Base SHA:** `main@0ae3b3e4c836ffdd06c7ccc87c2d450bcbd164ab` · **Writer Receipt:** `#47#issuecomment-7304967089`
- **Liên kết đồng bộ:** [`REQUIREMENT-DELTA-AND-FACTS.md`](./REQUIREMENT-DELTA-AND-FACTS.md) (`MDV2-CMI-REQ-01`), [`DEMO-DATA-PACKAGE-PUBLIC-CMS.md`](./DEMO-DATA-PACKAGE-PUBLIC-CMS.md) (`MDV2-CMI-DATA-01`), PR #37 (`COPY-CANDIDATE.md`), PR #49 (`R4-PO-APPROVAL-AND-WAVE-SCOPE.md` · `DEC-R4-01..06`), PR #50 (`CMS-FLAGSHIP-PO-APPROVAL.md` · Option A).

---

## 1. Khung Định vị Chiến lược & Giọng điệu Thương hiệu

### 1.1. Tỷ trọng định vị B2B-chính / B2C-rõ (`BIZ-01` + R4 Hướng A)

Website **Công ty TNHH Nhân lực Minh Đức Vina** vận hành theo kiến trúc **Hai luồng rõ ràng — Một chuẩn tin cậy**, khớp trực tiếp với phong cách **Hướng A — Industrial Precision Editorial** (`DEC-R4-01`: Display *Plus Jakarta Sans*, Body *Be Vietnam Pro*, dải nhấn Navy `#10233d`):

| Trục đối tượng | Tỷ trọng trình bày | Nhu cầu cốt lõi cần giải quyết ngay | Đường dẫn chuyển đổi chuẩn |
|---|---:|---|---|
| **B2B — Doanh nghiệp & Nhà máy FDI miền Bắc** *(Chính)* | **~65%** | Cần đối tác cung ứng nhân lực theo đợt/ca, cho thuê lao động đúng pháp lý, tuyển lao động tay nghề và tổ chức quy trình nhân sự tại Bắc Ninh, Quảng Ninh, Hải Phòng, Thái Nguyên. | Trang chủ / Hồ sơ năng lực (`/about-us#profile`) → Dịch vụ (`/services`) → Đối tác & Bằng chứng → **Biểu mẫu `F01` (Gửi nhu cầu nhân lực)** hoặc Hotline `081 8919666`. |
| **B2C — Người lao động, Ứng viên nội bộ & Người học** *(Rõ ràng, không bị che khuất)* | **~35%** | Cần thông tin vị trí minh bạch (KCN, ca làm, thu nhập tham khảo), lộ trình nhận việc rõ ràng, ứng tuyển nhanh không cần tạo tài khoản, hoặc tìm hiểu Tuyển sinh / Gia nhập đội ngũ Minh Đức. | Hero CTA phụ (`Tìm việc`) / Khối hỗ trợ NLĐ / Menu `Việc làm` → Bộ lọc 8 chiều (`/jobs`) → Chi tiết việc làm → **`F03`** (việc nhà máy) · **`F04`** (nội bộ `/careers`) · **`F05/F06`** (tuyển sinh `/education`). |

### 1.2. Năm nguyên tắc biên tập "Industrial Precision Editorial"

1. **Chuẩn xác & có thể kiểm chứng:** Không dùng khẩu hiệu sáo rỗng ("số 1 thị trường", "cam kết 100% có việc", "tuyển trong 24h" khi chưa có SLA đã duyệt). Mọi bằng chứng năng lực tách bạch rõ giữa **`[VERIFIED_FACT]`** (địa điểm, 5 đối tác, giải thưởng TONLY 2026 khi được duyệt) và **`[DEMO_CONTENT]`** (4 chỉ số KPI mẫu, tin tuyển dụng mẫu, 3 chương trình tuyển sinh mẫu).
2. **Nhất quán thương hiệu tuyệt đối:** Tên pháp nhân đầy đủ `Công ty TNHH Nhân lực Minh Đức Vina`; tên ngắn chuẩn trên tiêu đề và 5 ngôn ngữ là **`Minh Đức Vina`** (không trộn lẫn tên rời rạc `Minh Đức` ở tiêu đề chính hay bản phiên âm `明德` / `민득` / `ミンドゥック` ở CJK).
3. **Sạch nhãn minh họa, không lặp gây nhiễu:** Kế thừa quy tắc v14 và PR #37: nội dung marketing không chèn chữ `(minh họa)` lặp lại trong từng thẻ/option; mỗi trang có dữ liệu mẫu dùng **đúng 01 ghi chú ngữ cảnh trang trọng, rõ ràng**.
4. **Cấu trúc dễ quét trên nền Navy `#10233d` & nền sáng (`DEC-R4-02`):** Tiêu đề H1/H2 ngắn gọn (`≤ 12` từ tiếng Việt), đoạn mở bài tối đa 2–3 câu (`≤ 45` từ), ưu tiên bảng so sánh và danh sách có cấu trúc cho độc giả HR/Quản lý nhà máy.
5. **Khóa chặt hợp đồng Sitemap & Biểu mẫu:** Bảo toàn **100%** cấu trúc **7 nhóm menu chính / 14 mục con** (`src/navigation.ts`), giữ nguyên trường bắt buộc/tùy chọn của **6 biểu mẫu `F01–F06`** (`MDV2-REQ-01` §3), **không** thay đổi luồng `/consultation` (`DEC-R4-04`), và chuyển trạng thái active của `/education` về nhóm `Việc làm` (`DEC-R4-05`).

### 1.3. Bản đồ Sitemap chuẩn (7 Nhóm / 14 Mục con — Bảo toàn nguyên trạng)

| # | Nhóm menu cấp 1 | Route gốc | Các mục con cấp 2 (14 mục) | Ghi chú `DEC-R4-05` & Quy ước |
|---:|---|---|---|---|
| 1 | **Trang chủ** | `/` | *(Không có submenu)* | Hero phim 132.13s → Màn kết thương hiệu |
| 2 | **Giới thiệu** | `/about-us` | (1) Hồ sơ năng lực `/about-us#profile` · (2) Quá trình hình thành và phát triển `/about-us#history` · (3) Đối tác tiêu biểu `/about-us#partners` · (4) Thành tựu và dấu ấn `/about-us#achievements` | Giữ redirect `/e-brochure` → `/about-us#profile` (Quyết định v24) |
| 3 | **Dịch vụ** | `/services` | (5) Giới thiệu và cung ứng nhân lực `/services/labor-supply` · (6) Cho thuê lao động `/services/labor-leasing` · (7) Headhunt - lao động có tay nghề `/services/recruitment` · (8) Chương trình tuyển sinh cho các trường cao đẳng đại học `/services/college-admissions` · (9) Setup cơ cấu tổ chức và phần mềm cho doanh nghiệp `/services/hr-consulting` | Bento `2+3` trên `/services` (`DEC-R4-03`) |
| 4 | **Việc làm** | `/jobs` | (10) Lao động phổ thông `/jobs?skillLevel=Ph%E1%BB%95%20th%C3%B4ng#job-listings` · (11) Lao động có tay nghề `/jobs?skillLevel=Tay%20ngh%E1%BB%81#job-listings` · (12) Tuyển sinh `/education` | **`DEC-R4-05`:** `/education` & `/education/:slug` active nhóm **Việc làm** (sửa `src/navigation.ts:49`) |
| 5 | **Tuyển dụng nội bộ** | `/careers` | *(Không có submenu)* | Lưới tĩnh thay 2/4 carousel (`DEC-R4-04`); biểu mẫu `F04` |
| 6 | **Tin tức** | `/news` | (13) Thông tin về lao động `/news?category=workers#news-listings` · (14) Hoạt động của Minh Đức Vina `/events` | 3 chuyên mục cân bằng B2B / B2C / Góc nhân sự |
| 7 | **Liên hệ** | `/contact` | *(Không có submenu)* | Kèm `/consultation` (chọn giờ tư vấn giữ nguyên luồng) |

---

## 2. Kiến trúc Copy chi tiết theo từng Trang & Phân khu (All Routes)

> Quy ước nhãn nguồn trong bảng copy: `[VERIFIED_FACT]` = Xác minh từ `MDxEeF_Website` Rev 168 / ảnh thật · `[DEMO_CONTENT]` = Dữ liệu mẫu prototype · `[PROPOSED_COPY]` = Copy nâng cấp đề xuất cho W2/W3 · `[PO_GATED]` = Chỉ hiển thị khi PO duyệt quyết định tương ứng.

### 2.1. Header, Thanh tìm kiếm & Footer Microcopy

| Khu vực | Nhãn / Copy đề xuất (VI) | Nguồn / Quy tắc áp dụng |
|---|---|---|
| **Logo Alt & Aria** | `Minh Đức Vina — Trang chủ` | `[VERIFIED_FACT]` · Đồng nhất tên thương hiệu |
| **Tìm kiếm nhanh (Header)** | Placeholder: `Tìm dịch vụ, việc làm, cẩm nang…` · Trạng thái rỗng: `Chưa tìm thấy nội dung phù hợp. Thử từ khóa khác hoặc xem danh mục Việc làm / Dịch vụ.` | `[PROPOSED_COPY]` |
| **Bộ chọn ngôn ngữ** | 5 quốc kỳ + tên bản địa: `Tiếng Việt`, `English`, `简体中文`, `한국어`, `日本語` | Bảo toàn 100% (`MDV2-REQ-01` §5) |
| **Footer — Pháp nhân (trên dải Navy `#10233d` theo `DEC-R4-02`)** | Tiêu đề: `CÔNG TY TNHH NHÂN LỰC MINH ĐỨC VINA` · Mô tả: `Cung ứng nguồn nhân lực · Tư vấn & giới thiệu việc làm · Cung ứng lao động phổ thông nhà máy` · Dòng pháp lý: `Mã số thuế (MST): 2400877085` *(gắn cờ xác minh `PO-CMI-05`)* | `[VERIFIED_FACT]` (`R006`, `R007`) + `[PO_GATED: PO-CMI-05]` |
| **Footer — Cột Khám phá** | Tiêu đề: `Khám phá Minh Đức Vina` (thay `Khám phá Minh Đức`) + 6 nhóm menu + `Hoạt động của Minh Đức Vina` | `[PROPOSED_COPY]` (PR #37) |
| **Footer — Cột Điểm liên hệ** | Tiêu đề: `Văn phòng & chi nhánh` · 3 điểm xác minh: **Phúc Long (Trụ sở chính)**, **Rùa Vàng (Chi nhánh 1)**, **KCN Đông Mai (Chi nhánh 2)** *(mở rộng thành 4 nếu PO chốt CN Hải Phòng theo `PO-CMI-03`)* | `[VERIFIED_FACT]` (`R012–R014`) |
| **Footer — Cột Liên hệ & Bản tin** | Hotline: `081 8919666` · Email: `vieclamminhduc2.vpv@gmail.com` *(chờ `PO-CMI-04` trước Production)* · Nút: `Đăng ký nhận bản tin` · Trạng thái modal: `Biểu mẫu minh họa trong prototype. Email không được gửi hoặc lưu ra ngoài.` | `[VERIFIED_FACT]` + `[DEMO_CONTENT]` |
| **Footer — Dải bản quyền đáy** | `© 2026 Công ty TNHH Nhân lực Minh Đức Vina · MST: 2400877085. Prototype · Nội dung minh họa` *(xóa hoàn toàn khóa cũ có chữ `HR2B` trong `common.json:278`)* | `[PROPOSED_COPY]` (`REQ-DELTA-12`) |

---

### 2.2. Trang chủ (`/`)

| Phân khu | Vai trò & Cấu trúc | Copy đề xuất chuẩn (VI) | Nhãn & Ràng buộc |
|---|---|---|---|
| **1. Hero Video & Màn kết (`HomeHero.tsx`)** | Phim gốc 132.13s, tỷ lệ 16:9, không loop. Khi kết thúc/tạm dừng hiện Logo tách nền + Khẩu hiệu + đúng 2 CTA trên nền sáng/xanh (Quyết định v16). | **H1 (thanh giới thiệu):** `Giải pháp nhân lực cho nhà máy và doanh nghiệp FDI miền Bắc` <br> **4 mốc chương phim:** `00:00 Giới thiệu` · `00:21 Lãnh đạo` · `00:57 Hệ sinh thái` · `01:09 Đối tác FDI` <br> **Màn kết — Khẩu hiệu chính:** `Kết nối việc làm - Kiến tạo tương lai` *(chuẩn hóa chữ hoa `Kiến tạo` khớp tường trụ sở `WEB-20261201-11`)* <br> **Màn kết — Dòng phụ trợ:** `Nhân lực là tài sản · Đồng hành cùng nhà máy và doanh nghiệp FDI miền Bắc.` *(khớp biển hiệu `WEB-20261201-05`)* <br> **2 CTA duy nhất:** Chính: `Gửi nhu cầu nhân lực` (`/#business-contact`) · Phụ: `Tìm việc` (`/jobs`) | `[VERIFIED_FACT]` (`R016`, `FACT-16`) + `[PO_GATED: PO-CMI-09]` |
| **2. Giới thiệu & 4 Chỉ số KPI (`#about`)** | Khối văn bản gắn CMS `home-intro` + ảnh khung **`4:3` bo `12px`** (`DEC-R4-03`) + dải 4 KPI trên nền **Navy `#10233d`** (`DEC-R4-02`). | **H2:** `Giới thiệu Minh Đức Vina` <br> **Đoạn mở (CMS `excerpt`):** `Minh Đức Vina đồng hành cùng doanh nghiệp sản xuất và nhà máy FDI phía Bắc trong việc xây dựng nguồn nhân lực ổn định, minh bạch từ khâu làm rõ yêu cầu đến tiếp nhận thực tế.` <br> **Đoạn chi tiết (CMS `detail`):** `Từ các văn phòng tại Bắc Ninh và Quảng Ninh, chúng tôi kết nối nhân lực theo ca, lao động có tay nghề và tư vấn quy trình nhân sự, đồng thời hỗ trợ người lao động tiếp cận thông tin công việc rõ ràng.` <br> **CTA:** `Xem hồ sơ năng lực` (`/about-us#profile`) <br> **4 Thẻ KPI (nền Navy `#10233d`):** `1200+ Kết nối việc làm` · `80+ Nhu cầu doanh nghiệp` · `15+ Khu vực kết nối` · `95% Mức độ hài lòng` *(kèm `aria-label` & ghi chú nhỏ tinh gọn: `Chỉ số tham khảo cho bản prototype — xác minh trước khi vận hành chính thức`)* | Copy: `[PROPOSED_COPY]` (CMS-bound) <br> 4 KPI: `[DEMO_CONTENT]` (Quyết định v15/v16) |
| **3. Giải pháp nhân lực toàn diện (Bento `2+3`)** | Theo `DEC-R4-03`: 2 thẻ dịch vụ cốt lõi (`16:10` phía trên) + 3 thẻ dịch vụ chuyên sâu (`4:3` phía dưới). Gắn CMS blocks `service-*`. | **H2:** `Giải pháp nhân lực toàn diện` <br> **Hàng trên (2 thẻ cốt lõi `16:10`):** <br> 1. `Giới thiệu & cung ứng nhân lực` — *Tìm nguồn, sàng lọc và giới thiệu nhân lực phù hợp với lịch ca và tiến độ tiếp nhận của nhà máy.* <br> 2. `Cho thuê lao động` — *Phương án bổ sung nhân lực linh hoạt theo mùa vụ, đơn hàng tăng cao hoặc dự án có thời hạn xác định.* <br> **Hàng dưới (3 thẻ `4:3`):** <br> 3. `Headhunt & lao động tay nghề` — *Tuyển chọn kỹ thuật viên, lao động có tay nghề và nhân sự chuyên môn theo tiêu chí riêng.* <br> 4. `Tuyển sinh cao đẳng & đại học` — *Tư vấn định hướng, hình thức học từ xa hoặc chính quy và hướng dẫn chuẩn bị hồ sơ tuyển sinh.* <br> 5. `Setup tổ chức & phần mềm doanh nghiệp` — *Rà soát cơ cấu tổ chức, quy trình vận hành và nhu cầu phần mềm quản lý nhân sự.* <br> **CTA:** `Xem tất cả dịch vụ` (`/services`) | `[PROPOSED_COPY]` (nối CMS `service-*`, PR #37 + `DEC-R4-03`) |
| **4. Dải đồng hành Người tìm việc (B2C Strip)** | Cân bằng luồng B2C ngay dưới khối dịch vụ; 3 trụ cột + 2 nút lọc trực tiếp. | **Kicker:** `Dành cho người tìm việc` <br> **H3:** `Đồng hành & hỗ trợ người lao động tại nhà máy miền Bắc` <br> **3 trụ cột (kế thừa nguyên trạng):** (1) `Minh bạch trước khi nhận việc` · (2) `Hướng dẫn & đón tiếp theo đợt` · (3) `Đồng hành trong quá trình làm việc` <br> **2 CTA:** `Việc làm phổ thông` · `Việc làm có tay nghề` | `[VERIFIED_FACT]` (kế thừa `Home.tsx:23–27`, `SPEC-R2-05`) |
| **5. Đối tác tiêu biểu & Điểm nhấn ghi nhận** | Dải 5 đối tác xác minh + 1 khung tùy chọn (PO-gated) cho giải thưởng TONLY 2026. | **H2:** `Đối tác tiêu biểu` · **Dẫn nhập:** `Các doanh nghiệp sản xuất và nhà máy tiêu biểu tại khu công nghiệp phía Bắc trong hồ sơ kết nối của Minh Đức Vina.` · **5 đối tác:** `Luxshare - ICT`, `Foxconn`, `Samsung`, `Jeiltech - Vina`, `TACU` · **CTA:** `Xem danh sách đối tác` (`/partners`) <br> **[Khung tùy chọn `PO_GATED: PO-CMI-06`]:** Badge `Dấu ấn hợp tác 2026` · `TONLY vinh danh Công ty TNHH Nhân lực Minh Đức Vina — TOP 1 Đơn vị cung ứng nhân lực xuất sắc 2026` → Link `/about-us#achievements`. | 5 đối tác: `[VERIFIED_FACT]` (`R026–R030`) <br> Khung TONLY: `[PO_GATED: PO-CMI-06]` |
| **6. Gửi nhu cầu nhân lực (`#business-contact`)** | Form `F01` khóa chế độ (`lockMode`), 100% trường xác nhận. | **H2:** `Gửi nhu cầu nhân lực` <br> **Mô tả:** `Cho chúng tôi biết vị trí, số lượng, lịch ca và khu vực nhà máy cần tuyển. Đội ngũ Minh Đức Vina sẵn sàng tiếp nhận và trao đổi phương án phù hợp.` *(không cam kết giờ phản hồi chưa duyệt)* <br> **Hotline trực tiếp:** `081 8919666` | `[PROPOSED_COPY]` (PR #37) + F01 nguyên trạng |
| **7. Tin tức & Cẩm nang + Thư viện Video** | `HomeNews` (1 bài nổi bật + 3 chuyên mục) & `HomeVideoGallery` (5 clip từ phim gốc & bộ ảnh). | **H2 Tin tức:** `Tin tức & cẩm nang` · Link: `Xem tất cả bài viết` (`/news`) · Link đáy: `Hoạt động của Minh Đức Vina` (`/events`) <br> **H2 Video:** `Góc nhìn thực tế tại Minh Đức Vina` (hoặc giữ nguyên tiêu đề hiện hành của `HomeVideoGallery.tsx` + 5 mô tả xác minh trong `video-library.ts`). | Kế thừa `HomeEditorial.tsx` & `video-library.ts` |

---

### 2.3. Giới thiệu (`/about-us` — 7 phân khu tích hợp)

| Neo / Phân khu | Copy đề xuất chuẩn (VI) | Nguồn & Xử lý Delta |
|---|---|---|
| **Masthead & ChapterNav** | Tiêu đề: `Về Minh Đức Vina` *(thay `Về Minh Đức`)* · Mục lục neo: `Hồ sơ năng lực` (`#profile`), `Quá trình hình thành và phát triển` (`#history`), `Đối tác tiêu biểu` (`#partners`), `Hoạt động tập thể` (`#activities`), `Thành tựu và dấu ấn` (`#achievements`). | `[PROPOSED_COPY]` (PR #37) · Giữ đúng 4 neo submenu v24 |
| **`#profile` — Hồ sơ năng lực** | **H2:** `Hồ sơ năng lực` · **Lead:** `Nhân lực cho nhà máy miền Bắc` <br> **Đoạn giới thiệu:** `Từ các điểm kết nối tại Bắc Ninh và Quảng Ninh, Công ty TNHH Nhân lực Minh Đức Vina phối hợp cùng nhà máy làm rõ vị trí, lịch ca và yêu cầu kỹ năng trước khi kết nối ứng viên phù hợp.` <br> **3 Giá trị:** Tầm nhìn · Sứ mệnh · Giá trị cốt lõi (`Minh bạch trong thông tin. Tận tâm trong hỗ trợ. Trách nhiệm trong từng kết nối.`) <br> **4 Thẻ phạm vi thật (`VERIFIED_FACT`):** `05 Nhóm dịch vụ` · `03 Điểm kết nối` *(04 nếu thêm CN Hải Phòng)* · `B2B Hướng tới doanh nghiệp` · `FDI Định hướng kết nối` | `[VERIFIED_FACT]` (giữ v24; không dùng số liệu mẫu trong khối phạm vi thật này) |
| **`#history` — Quá trình hình thành & phát triển** | **H2:** `Quá trình hình thành và phát triển` · **Lead:** `Từ việc lắng nghe nhu cầu tuyển dụng tại địa phương đến mở rộng hệ sinh thái giải pháp nhân lực cho nhà máy.` <br> **3 giai đoạn:** `Khởi đầu từ kết nối` · `Đồng hành từng bước` · `Mở rộng giải pháp` *(không bịa năm thành lập khi chưa xác minh GCNĐKDN)* | Kế thừa `AboutPage.tsx:59–63` (an toàn pháp lý) |
| **`#partners` — Đối tác tiêu biểu** | **H2:** `Đối tác tiêu biểu` · **Lead:** `Các đối tác sản xuất được giới thiệu trong hồ sơ thông tin Minh Đức Vina.` · Hiển thị 5 đối tác (`Luxshare - ICT`, `Foxconn`, `Samsung`, `Jeiltech - Vina`, `TACU`) + Link `/partners`. | `[VERIFIED_FACT]` (`R026–R030`, sửa logo Jeiltech theo `PO-CMI-07`) |
| **`#leadership` — Ban lãnh đạo & Giám đốc chi nhánh** | **H2:** `Ban lãnh đạo & Giám đốc chi nhánh` <br> **Nhánh A — Theo `MDxEeF_Website` Rev 168 (3 lãnh đạo, mặc định chờ `PO-CMI-01`):** <br> 1. `Ông Hà Ngọc Trung` — `Chủ tịch HĐTV kiêm Giám đốc điều hành` · `Trụ sở chính · Bắc Ninh` <br> 2. `Bà Dương Thị Luyên` — `Giám đốc Chi nhánh Bắc Ninh` *(hoặc `Bắc Ninh (Bắc Giang cũ)` theo `PO-CMI-02`)* <br> 3. `Bà Đỗ Thị Thu` — `Giám đốc Chi nhánh Hải Phòng` *(hoặc `Hải Phòng (Hải Dương cũ)` theo `PO-CMI-02`)* <br> **Nhánh B — Nếu PO giữ 4 lãnh đạo:** Bổ sung lại `Ông Hoàng Văn Trưởng` — `Giám đốc Chi nhánh Quảng Ninh` (`Chi nhánh KCN Đông Mai · Quảng Ninh`). <br> **Dẫn nhập tương ứng:** Đồng bộ đúng danh sách tỉnh có lãnh đạo phụ trách (Bắc Ninh, Hải Phòng[, Quảng Ninh]). | `[VERIFIED_FACT]` + **`[PO_GATED: PO-CMI-01, PO-CMI-02]`** |
| **`#team` — Đội ngũ Minh Đức sẵn sàng hỗ trợ** | **Theo `DEC-R4-04`:** Hiển thị **trực tiếp** mô tả ngắn và CTA ngay trên từng thẻ trong 4 thẻ chuyên môn (bỏ rào cản bắt buộc bấm modal mới đọc được mô tả): <br> 1. `Tư vấn nhân sự` — *Lắng nghe nhu cầu vị trí, lịch ca và số lượng để cùng doanh nghiệp chuẩn bị phương án nhân lực.* → `Xem dịch vụ` (`/services`) <br> 2. `Tư vấn & giới thiệu việc làm` — *Giúp người lao động đối chiếu khu vực KCN, thu nhập tham khảo và lịch ca trước khi ứng tuyển.* → `Xem việc làm` (`/jobs`) <br> 3. `Tư vấn tuyển sinh` — *Trao đổi về hình thức học từ xa/chính quy, điều kiện và danh mục hồ sơ cần chuẩn bị.* → `Xem chương trình` (`/education`) <br> 4. `Cung ứng nhân lực theo đợt` — *Làm rõ quy mô tuyển, nơi tiếp nhận và ngày cần người cho từng đợt bổ sung tại nhà máy.* → `Gửi nhu cầu nhân lực` (`#business-contact`) | `[PROPOSED_COPY]` (triển khai `DEC-R4-04`) |
| **`#activities` — Hoạt động tập thể** | **H2:** `Những kết nối tạo nên Minh Đức Vina` · Bộ 4–6 ảnh hoạt động thật (`Gặp gỡ cuối năm`, `Trao quà tất niên`, `Mừng sinh nhật đồng nghiệp`, `Đồng hành cùng người lao động`, tùy chọn bổ sung `Tiếp sức mùa thi 2025 tại THPT Lạng Giang Số 3` nếu qua cổng R2). | `[VERIFIED_FACT]` + `[PO_GATED: PO-CMI-10]` |
| **`#achievements` — Thành tựu và dấu ấn** | **H2:** `Thành tựu và dấu ấn` <br> **3 Nguyên tắc đồng hành (giữ nguyên làm nền):** `Thông tin rõ ràng` · `Hỗ trợ gần gũi` · `Phối hợp cùng doanh nghiệp` <br> **[Khối nổi bật `PO_GATED: PO-CMI-06` / `PO-DELTA-01`]:** <br> - **Eyebrow:** `Ghi nhận từ đối tác sản xuất · 2026` <br> - **H3:** `TOP 1 — Đơn vị cung ứng nhân lực xuất sắc 2026 (TONLY)` <br> - **Mô tả:** `Tại sự kiện tổng kết nhà cung cấp năm 2026 của TONLY, Công ty TNHH Nhân lực Minh Đức Vina được trao danh hiệu TOP 1 "Đơn vị cung ứng nhân lực xuất sắc 2026", ghi nhận tinh thần phối hợp ổn định và minh bạch trong hoạt động cung ứng nhân lực nhà máy. Đại diện công ty, Ông Hà Ngọc Trung đã có bài phát biểu chia sẻ kinh nghiệm đồng hành cùng đối tác.` <br> - **Ảnh minh chứng ưu tiên (khớp `MEDIA-01`):** `WEB-20261201-23` (Hạng S: cúp pha lê & cờ lưu niệm TONLY 2026, 0 khuôn mặt/đối thủ) và `WEB-20261201-27` (Ông Hà Ngọc Trung phát biểu song ngữ `"Nhà cung cấp xuất sắc phát biểu"`). **Không dùng nguyên bản `WEB-20261201-26`** (sân khấu Top 5 chứa tên 4 đối thủ cạnh tranh). | Nguyên tắc: `[VERIFIED_FACT]` <br> Khối TONLY: **`[PO_GATED: PO-CMI-06]`** |

---

### 2.4. Dịch vụ (`/services` & 5 trang chi tiết `/services/:slug`)

#### A. Trang tổng hợp `/services`
- **Masthead:** `Giải pháp nhân sự` (ảnh phối cảnh `industrial-campus.webp` kèm caption bắt buộc `Phối cảnh minh họa không gian khu công nghiệp`).
- **Directory Intro:** H2 `Giải pháp nhân lực cho nhà máy và doanh nghiệp` · Mô tả: `Từ cung ứng nhân lực theo ca đến tuyển dụng tay nghề và rà soát quy trình vận hành — chọn nhóm dịch vụ phù hợp với bài toán của doanh nghiệp.` · 2 CTA: `Gửi nhu cầu nhân lực` (mở modal/F01) + `Tôi đang tìm việc` (`/jobs`).
- **Bento `2+3` (`DEC-R4-03`):** 2 thẻ cốt lõi `16:10` (`labor-supply`, `labor-leasing`) + 3 thẻ `4:3` (`recruitment`, `college-admissions`, `hr-consulting`).
- **Bảng so sánh 2 mô hình cốt lõi (Header nền Navy `#10233d` theo `DEC-R4-02`):** Kế thừa nguyên trạng 4 tiêu chí xác minh trong `ServicesPages.tsx:17–38` (`Tình huống phù hợp`, `Trọng tâm triển khai`, `Quản lý & phối hợp`, `Điều kiện cần thống nhất`).
- **Dải 3 chỉ số mô phỏng:** Giữ nhãn minh bạch `Số liệu mô phỏng cho giao diện` (`1.200+`, `80+`, `15+`).

#### B. Năm trang chi tiết `/services/:slug`

| Slug | Tiêu đề (H1) & Câu mở bài (H2 Prompt) | Mô tả mở đầu (Intro) & Khối quyết định | Lưu ý đặc thù / Cổng kiểm soát |
|---|---|---|---|
| `labor-supply` | **H1:** `Giới thiệu & cung ứng nhân lực` <br> **Prompt:** `Doanh nghiệp cần bao nhiêu nhân sự, tại KCN nào và vào thời điểm nào?` | Minh Đức Vina tiếp nhận kế hoạch tuyển dụng theo dây chuyền, tìm nguồn, sàng lọc hồ sơ và phối hợp bàn giao ứng viên theo đúng lịch ca và tiến độ tiếp nhận của nhà máy. <br> **Khối quyết định:** Bảng *Ví dụ kế hoạch tiếp nhận theo đợt* (Đợt A/B · Bắc Ninh · Ca Ngày/Đêm) + ảnh thực địa `recruitment-field.webp`. | CTA chính: `Gửi nhu cầu nhân lực` (F01) · Link phụ: `Xem việc phổ thông`. |
| `labor-leasing` | **H1:** `Cho thuê lao động` <br> **Prompt:** `Dây chuyền nào cần bổ sung linh hoạt và trong khung thời gian bao lâu?` | Giải pháp cho thuê lao động đáp ứng biến động đơn hàng theo mùa vụ hoặc dự án ngắn hạn; phạm vi công việc, thời hạn thuê lại và trách nhiệm pháp lý được rà soát và thống nhất rõ giữa các bên trước khi triển khai. <br> **Khối quyết định:** 3 mốc trách nhiệm (`Thời hạn`, `Đầu mối phối hợp`, `Điều kiện pháp lý triển khai`). | **Cấm tự thêm số giấy phép hoạt động** khi chưa xác minh văn bản gốc từ PO. |
| `recruitment` | **H1:** `Headhunt & lao động tay nghề` <br> **Prompt:** `Vị trí chuyên môn này cần kiểm tra những tiêu chí kỹ năng nào?` | Minh Đức Vina tìm kiếm và kết nối kỹ thuật viên bảo trì, vận hành thiết bị, tổ trưởng sản xuất và nhân sự chuyên môn theo tiêu chí tay nghề và quy trình đánh giá thống nhất cùng doanh nghiệp. <br> **Khối quyết định:** Mẫu tiêu chí đánh giá `Kỹ thuật viên bảo trì`. | CTA chính: `Gửi nhu cầu nhân lực` (F01) · Link phụ: `Xem việc tay nghề`. |
| `college-admissions` | **H1:** `Tuyển sinh cao đẳng & đại học` <br> **Prompt:** `Bạn đang tìm hình thức học từ xa linh hoạt hay học chính quy tập trung?` | Minh Đức Vina giới thiệu thông tin định hướng tuyển sinh, giúp người học so sánh hình thức học từ xa và chính quy, đồng thời hướng dẫn chuẩn bị bộ hồ sơ đăng ký. <br> **Khối quyết định:** So sánh `Từ xa` vs `Chính quy` + Link `/education`. | Giữ nguyên FAQ 2 về dữ liệu chương trình minh họa. **Không** chèn Du học/EI Group trước `PO-CMI-08`. CTA: `Tư vấn tuyển sinh` (`F05`) & `Nộp hồ sơ tuyển sinh` (`F06`). |
| `hr-consulting` | **H1:** `Setup tổ chức & phần mềm doanh nghiệp` <br> **Prompt:** `Khâu quản lý nhân sự nào đang phải xử lý thủ công hoặc nhập lại dữ liệu?` | Minh Đức Vina cùng doanh nghiệp rà soát cơ cấu phòng ban, phân quyền quy trình và đánh giá nhu cầu phần mềm hỗ trợ chấm công, tuyển dụng và điều phối vận hành. <br> **Khối quyết định:** Quy trình 3 bước (`Tiếp nhận nhu cầu` → `Phân công` → `Theo dõi phản hồi`) + 3 nội dung thống nhất (`Hiểu hiện trạng`, `Rõ phương án`, `Hỗ trợ vận hành`). | Giữ nguyên FAQ 3 disclaimer: *Nội dung tư vấn tổng quát không thay thế ý kiến pháp lý chuyên biệt.* |

---

### 2.5. Đối tác (`/partners`)

- **Masthead:** Tiêu đề `Đối tác & kết nối` · Mô tả: `Các doanh nghiệp sản xuất và nhà máy tiêu biểu tại khu công nghiệp phía Bắc trong hồ sơ thông tin của Minh Đức Vina.`
- **Khối danh sách 5 đối tác xác minh (`R026–R030`):** Nâng cấp từ dải logo đơn lẻ sang lưới thẻ thông tin có kiểm chứng (kèm tên, khu vực KCN, lĩnh vực sản xuất — xem dữ liệu chi tiết tại `DEMO-DATA-PACKAGE-PUBLIC-CMS.md` §1.2). Sửa lỗi `JEILTECH VINA` → `glovitech.webp` theo `PO-CMI-07`.
- **Khối ghi nhận TONLY 2026 (`[PO_GATED: PO-CMI-06]`):** Nếu PO duyệt, đặt ngay dưới dải 5 đối tác như minh chứng kết quả hợp tác thực tế.
- **Chia sẻ minh họa (`ServiceCustomers`):** Giữ nhãn rõ `Tình huống minh họa · Nhân vật giả định`.
- **CTA đáy trang:** `Bắt đầu một cuộc trao đổi` → `Gửi nhu cầu nhân lực` (`/about-us#business-contact`) & `Xem việc đang tuyển` (`/jobs`).

---

### 2.6. Việc làm (`/jobs`, `/jobs/:slug`, `/saved-jobs`) & Tuyển dụng nội bộ (`/careers`)

| Route | Kiến trúc Copy & Yêu cầu UX | Ràng buộc nghiệp vụ |
|---|---|---|
| **`/jobs`** | **Masthead:** `Cơ hội việc làm tại nhà máy miền Bắc` · Mô tả: `Lọc nhanh theo khu công nghiệp, trình độ, ca làm và hình thức tuyển. Minh bạch thông tin trước khi nhận việc.` <br> **1 Banner ngữ cảnh mẫu duy nhất:** `Các tin tuyển dụng dưới đây là dữ liệu minh họa để trải nghiệm bộ lọc và luồng ứng tuyển trên prototype; chưa phải thông báo tuyển dụng chính thức.` <br> **Bộ lọc 8 chiều (giữ nguyên khóa):** Địa điểm · Khu công nghiệp · Trình độ (`Phổ thông`/`Tay nghề`) · Hình thức tuyển (`Chính thức`/`Thời vụ`) · Ca làm việc (`Ngày`/`Đêm`) · Lịch ca (`Xoay ca`/`Cố định`) · Loại công việc · Trạng thái (`Đang tuyển`/`Đã đóng`). <br> **Khối Hỗ trợ NLĐ:** Kế thừa nguyên trạng (`SPEC-R2-05`) kèm Hotline `081 8919666` & Zalo `0329138082`. | `[DEMO_CONTENT]` · Tin `status: 'closed'` hiển thị rõ `Đã đóng` và **khóa biểu mẫu `F03`**. |
| **`/jobs/:slug`** | Hiển thị mã tin ổn định (`MD001`..), trạng thái tuyển, mô tả công việc, yêu cầu, quyền lợi, và biểu mẫu **`F03`** (việc nhà máy: chỉ yêu cầu `Họ tên` + `Số điện thoại`; `jobId` tự động gán theo tin — không tự thêm trường CV bắt buộc) hoặc **`F04`** (việc nội bộ `MD007`/`MD008`: `Họ tên`, `Số điện thoại`, `Vị trí` bắt buộc; `Email` & `CV` tối đa 3 tệp JPG/JPEG/PNG/PDF/DOC/DOCX, 5 MB/tệp, tổng 15 MB tùy chọn). | Khóa chặt `MDV2-REQ-01` §3 (`F03` & `F04`). |
| **`/saved-jobs`** | Tiêu đề: `Việc làm đã lưu` · Mô tả: `Danh sách được lưu tạm trên trình duyệt hiện tại để bạn so sánh ca làm và khu vực trước khi ứng tuyển.` · Trạng thái rỗng: `Bạn chưa lưu vị trí nào.` + CTA `Khám phá việc làm` (`/jobs`). | Kế thừa nguyên trạng `saved-jobs.ts`. |
| **`/careers`** | **Masthead:** `Gia nhập đội ngũ Minh Đức Vina` · Mô tả: `Tìm hiểu các vị trí tư vấn nhân sự, tuyển dụng và cộng tác viên kết nối người lao động tại Minh Đức Vina.` <br> **Thay đổi UX theo `DEC-R4-04`:** Giữ thanh/lưới cho danh sách vị trí mở (`MD007`, `MD008`), **chuyển 2 trong 4 carousel** (`Công việc hằng ngày` & `Quyền lợi theo vị trí`) thành **lưới tĩnh dễ quét** (không cần mũi tên/auto-scroll khi chỉ có 3 thẻ), giữ carousel có nút Pause cho `Hoạt động của Minh Đức` & `Câu hỏi về ứng tuyển nội bộ` (hoặc giữ tối đa 2 rail). <br> **Quy trình 4 bước `F04`:** `01 Chọn vị trí` → `02 Điền thông tin mẫu` → `03 Đính kèm CV nếu muốn` → `04 Xem mã mô phỏng`. | Tuân thủ `DEC-R4-04` & `F04` nguyên trạng. |

---

### 2.7. Tuyển sinh (`/education`, `/education/:slug`)

- **Điều hướng active (`DEC-R4-05`):** Nhóm menu **`Việc làm`** được tô trạng thái `active` trên `/education` và `/education/:slug`.
- **Masthead `/education`:** Eyebrow `Tuyển sinh` · H1 `Tuyển sinh cao đẳng & đại học` · Mô tả: `Tìm hiểu hình thức học từ xa linh hoạt hoặc chính quy tập trung, đối chiếu hồ sơ cần chuẩn bị và gửi yêu cầu tư vấn.` · 2 CTA: `Xem chương trình` (`#programs`) · `Tư vấn tuyển sinh` (`?form=F05#dang-ky`).
- **Banner ngữ cảnh duy nhất (kế thừa PR #37, loại bỏ lặp chữ `(minh họa)` trong từng thẻ/option):**
  > `Dữ liệu chương trình tuyển sinh trên prototype mang tính minh họa, chưa gắn với cơ sở đào tạo cụ thể. Vui lòng xác nhận lịch học, điều kiện tuyển sinh, học phí và văn bằng thực tế trước khi đăng ký.`
- **2 Nhóm hình thức học:** `#distance-learning` (**Từ xa**: `Quản trị kinh doanh`, `Kế toán`) và `#full-time-learning` (**Chính quy**: `Công nghệ kỹ thuật chính quy`).
- **Biểu mẫu 2 tab (`#dang-ky`):** Giữ nguyên 100% trường xác nhận của **`F05`** (Tư vấn tuyển sinh: `Họ tên*`, `SĐT*`, `Chương trình` gồm `Khác / Chưa rõ`, `Nội dung cần tư vấn`) và **`F06`** (Hồ sơ đăng ký: `Họ tên*`, `SĐT*`, `Email`, `Chương trình`, `Tệp hồ sơ` max 3 tệp / 5 MB mỗi tệp / 15 MB tổng).
- **Ghi chú cổng mở rộng (`REQ-DELTA-EDU-01` / `PO-CMI-08`):** Không hiển thị nội dung Du học (Đức, Anh, Úc, Mỹ, Canada, Nhật, Hàn, Đài Loan), tiếng Đức/IELTS hay thương hiệu Tập đoàn Giáo dục EI cho đến khi PO duyệt thay đổi phạm vi và có văn bản cấp phép thương hiệu.

---

### 2.8. Tin tức, Hoạt động, Liên hệ, Tư vấn & Pháp lý

| Route | Copy chuẩn hóa & Lưu ý triển khai |
|---|---|
| **`/news` & `/news/:slug`** | **Masthead:** `Tin tức & cẩm nang` · Mô tả: `Kinh nghiệm lập kế hoạch nhân lực cho nhà máy, cẩm nang tìm việc minh bạch và câu chuyện từ đội ngũ Minh Đức Vina.` <br> **3 Chuyên mục:** `Dành cho doanh nghiệp` (B2B) · `Dành cho người lao động` (B2C) · `Góc nhân sự` (Nội bộ & vận hành). <br> **CTA cuối bài viết:** Tự động điều hướng đúng đối tượng — bài B2B dẫn tới `Gửi nhu cầu nhân lực` (`/#business-contact`), bài B2C/Góc nhân sự dẫn tới `Xem việc làm` (`/jobs`). <br> **Banner fallback đa ngôn ngữ:** Hiển thị trung thực bằng đúng ngôn ngữ giao diện khi bản dịch chưa có hoặc chưa duyệt (`status !== 'approved'`). |
| **`/events` & `/events/:slug`** | **Masthead:** `Hoạt động của Minh Đức Vina` · Mô tả: `Gặp gỡ người lao động, trao đổi kế hoạch nhân lực cùng doanh nghiệp và hoạt động gắn kết cộng đồng.` <br> **Lịch sự kiện mẫu (`sampleDate: 2026-11-25`):** Giữ rõ nhãn `Lịch chương trình minh họa` và nút liên kết tới bộ ảnh hoạt động thật `/about-us#activities`. |
| **`/contact`** | **Masthead:** `Liên hệ Minh Đức Vina` · Mô tả: `Đội ngũ Minh Đức Vina sẵn sàng lắng nghe nhu cầu nhân lực của doanh nghiệp và hỗ trợ người lao động tìm việc.` <br> **Khối thông tin pháp nhân:** `CÔNG TY TNHH NHÂN LỰC MINH ĐỨC VINA` · `MST: 2400877085` *(chờ `PO-CMI-05`)* · 3 văn phòng (`Phúc Long`, `Rùa Vàng`, `KCN Đông Mai` — link Maps mới `R013`) · Hotline `081 8919666` · Email `vieclamminhduc2.vpv@gmail.com` *(chờ `PO-CMI-04`)* · Zalo & Facebook · Link `/consultation`. <br> **Biểu mẫu:** Tab chuyển `Liên hệ chung (F02)` ↔ `Gửi nhu cầu nhân lực (F01)` giữ nguyên 100% trường và validation. |
| **`/consultation`** | **Theo `DEC-R4-04`:** Giữ nguyên hoàn toàn luồng 2 bước (`Chọn ngày và giờ` → `Thông tin liên hệ F02`), 4 khung giờ (`09:00`, `10:30`, `14:00`, `15:30`), validation ngày hiện tại/tương lai, payload và biên nhận mô phỏng. |
| **`/privacy-policy` & `/terms-of-use`** | Giữ nguyên thẻ `Bản dự thảo cho prototype` và cấu trúc 5 mục hiện hành (`EditorialPages.tsx:395`). Cập nhật tiêu đề phụ sang `Sử dụng website Minh Đức Vina` / `Liên hệ Minh Đức Vina` và giữ rõ lưu ý rà soát tuân thủ **Nghị định 13/2023/NĐ-CP** trước khi tiếp nhận dữ liệu thật trên Production. |

---

## 3. Quản trị 5 Ngôn ngữ & Ma trận Thuật ngữ (`vi`, `en`, `zh`, `ko`, `ja` + ADMIN `vi`)

### 3.1. Nguyên tắc quản trị đa ngôn ngữ bắt buộc

1. **Tách biệt Public và ADMIN:**
   - **Public Website:** Hỗ trợ đầy đủ 5 ngôn ngữ: Tiếng Việt gốc (`vi`), Tiếng Anh (`en`), Tiếng Trung giản thể (`zh` / `zh-Hans` trong CMS), Tiếng Hàn (`ko`), Tiếng Nhật (`ja`).
   - **ADMIN / CMS (`/admin-demo`):** **Chỉ dùng tiếng Việt (`lang="vi"`)** theo `MDV2-REQ-01` §5 & `DEC-CMS-02`. Không dịch giao diện quản trị sang tiếng Anh/CJK.
2. **Chuẩn hóa tên thương hiệu Latin trên cả 5 ngôn ngữ (`REQ-DELTA-12`):**
   - Kiểm tra trực tiếp `src/i18n-catalogs/` cho thấy `v18-about.json`, `v18-jobs.json`, `v18-services.json` hiện còn rải rác các bản phiên âm `明德` / `明德维纳`, `민득`, `ミンドゥック`.
   - **Quy tắc mới:** Giữ nguyên **`Minh Đức Vina`** bằng chữ Latin trên toàn bộ tiêu đề, metadata SEO, alt text và thân bài ở cả 5 ngôn ngữ; chỉ dịch phần hậu tố pháp nhân khi cần (`Human Resources Co., Ltd.` / `人力资源有限责任公司` / `인력 유한회사` / `人材有限会社`).
3. **Quy ước tên tỉnh/chi nhánh (`PO-CMI-02`):**
   - *Phương án A (theo `INDEX` Rev 168 thuần tên mới):* `Bắc Ninh` / `Hải Phòng` / `Quảng Ninh` / `Thái Nguyên`.
   - *Phương án B (chuyển tiếp dễ tra cứu cho nhà máy FDI quen tên cũ):* `Bắc Ninh (Bắc Giang cũ)` / `Hải Phòng (Hải Dương cũ)`.
   - Ma trận bên dưới cung cấp sẵn bản dịch cả hai phương án để kỹ sư W2 áp dụng ngay sau khi PO chốt `PO-CMI-02`.
4. **Quy tắc Fallback trung thực:** Với nội dung tạo/sửa qua CMS (`Article`, `Job`, `Education`, `Block`), chỉ bản dịch có `status === 'approved'` mới hiển thị ở locale tương ứng; trạng thái `missing` hoặc `draft` bắt buộc fallback về bản gốc `vi` kèm thẻ `lang="vi"` và thông báo fallback đúng ngôn ngữ giao diện.

### 3.2. Ma trận thuật ngữ & chuỗi mới/cập nhật 5 ngôn ngữ (`AI_CANDIDATE_PENDING_REVIEW`)

> **Trạng thái bắt buộc:** Mọi bản dịch chuỗi mới/cập nhật dưới đây mang trạng thái **`AI_CANDIDATE_PENDING_REVIEW`** — cần rà soát bản ngữ trước khi xuất bản Production.

| Mã chuỗi | Tiếng Việt gốc (`vi`) | Tiếng Anh (`en`) | Tiếng Trung giản thể (`zh`) | Tiếng Hàn (`ko`) | Tiếng Nhật (`ja`) |
|---|---|---|---|---|---|
| `GL-01` | `Công ty TNHH Nhân lực Minh Đức Vina` | `Minh Đức Vina Human Resources Co., Ltd.` | `Minh Đức Vina 人力资源有限责任公司` | `Minh Đức Vina 인력 유한회사` | `Minh Đức Vina 人材有限会社` |
| `GL-02` | `Kết nối việc làm - Kiến tạo tương lai` | `Connecting Careers - Building Futures` | `连接就业 · 共创未来` | `일자리를 잇고 미래를 열다` | `仕事をつなぎ、未来を築く` |
| `GL-03` | `Nhân lực là tài sản` | `People Are Our Greatest Asset` | `人才是核心资产` | `인재는 소중한 자산` | `人材はかけがえのない財産` |
| `GL-04` | `Về Minh Đức Vina` | `About Minh Đức Vina` | `关于 Minh Đức Vina` | `Minh Đức Vina 소개` | `Minh Đức Vina について` |
| `GL-05` | `Liên hệ Minh Đức Vina` | `Contact Minh Đức Vina` | `联系 Minh Đức Vina` | `Minh Đức Vina 문의` | `Minh Đức Vina へのお問い合わせ` |
| `GL-06` | `Khám phá Minh Đức Vina` | `Explore Minh Đức Vina` | `探索 Minh Đức Vina` | `Minh Đức Vina 둘러보기` | `Minh Đức Vina を知る` |
| `GL-07` | `Gửi nhu cầu nhân lực` | `Request Workforce Support` | `提交用工需求` | `인력 수요 제출` | `人材ニーズを送信` |
| `GL-08` | `Giới thiệu & cung ứng nhân lực` | `Recruitment & Labor Supply` | `人才推荐与劳务供应` | `인력 소개 및 공급` | `人材紹介・労務供給` |
| `GL-09` | `Cho thuê lao động` | `Labor Leasing` | `劳务派遣` | `근로자 파견` | `労働者派遣` |
| `GL-10` | `Headhunt & lao động tay nghề` | `Headhunting & Skilled Labor` | `猎头与技能人才招聘` | `헤드헌팅 및 숙련 인력` | `ヘッドハンティング・技能人材` |
| `GL-11` | `Tuyển sinh cao đẳng & đại học` | `College & University Admissions` | `大专与本科招生咨询` | `전문대·대학교 입학 안내` | `短大・大学進学案内` |
| `GL-12` | `Setup tổ chức & phần mềm doanh nghiệp` | `Org Structure & HR Software Setup` | `企业组织架构与软件搭建` | `조직 체계 및 기업 소프트웨어 구축` | `組織体制・業務ソフト導入支援` |
| `GL-13` | `Prototype · Nội dung minh họa` *(thay khóa HR2B)* | `Prototype · Illustrative content` | `原型 · 演示内容` | `프로토타입 · 예시 콘텐츠` | `プロトタイプ · サンプル内容` |
| `GL-14` | `Bắc Ninh (Bắc Giang cũ)` | `Bắc Ninh (formerly Bắc Giang)` | `北宁（原北江）` | `박닌(구 박장)` | `バクニン（旧バクザン）` |
| `GL-15` | `Hải Phòng (Hải Dương cũ)` | `Hải Phòng (formerly Hải Dương)` | `海防（原海阳）` | `하이퐁(구 하이즈엉)` | `ハイフォン（旧ハイズオン）` |
| `GL-16` | `Chủ tịch HĐTV kiêm Giám đốc điều hành` | `Chairman of the Members' Council & CEO` | `成员委员会主席兼总经理` | `사원총회 의장 겸 대표이사` | `社員総会議長 兼 代表取締役` |
| `GL-17` *(PO-Gated)* | `TOP 1 — Đơn vị cung ứng nhân lực xuất sắc 2026 (TONLY)` | `TOP 1 — Outstanding Workforce Supplier 2026 (TONLY)` | `TOP 1 — 2026年度优秀人力资源供应商（TONLY）` | `TOP 1 — 2026 우수 인력 공급사 (TONLY)` | `TOP 1 — 2026年 優秀人材供給パートナー（TONLY）` |
| `GL-18` | `Dữ liệu chương trình tuyển sinh trên prototype mang tính minh họa, chưa gắn với cơ sở đào tạo cụ thể. Vui lòng xác nhận lịch học, điều kiện tuyển sinh, học phí và văn bằng thực tế trước khi đăng ký.` | `Admissions programs shown in this prototype are illustrative samples and do not represent a specific institution. Please verify schedules, eligibility, tuition, and credentials before enrolling.` | `本原型展示的招生项目为示例内容，不代表具体院校。报名前请确认实际课程安排、招生条件、学费及学历证书信息。` | `이 프로토타입의 입학 과정은 특정 교육기관을 대표하지 않는 예시 데이터입니다. 등록 전 실제 수업 일정, 지원 자격, 등록금 및 학위 정보를 확인해 주세요.` | `本プロトタイプに掲載されている進学プログラムはサンプルであり、特定の教育機関を示すものではありません。出願前に実際の日程・要件・学費・資格をご確認ください。` |

### 3.3. Kiểm kê 15 tệp Catalog & Quy trình đồng bộ bắt buộc (Zero Key Drift)

Hiện trạng `main@0ae3b3e` có đúng **`1,801` khóa dịch** phân bổ trên **`15` tệp** trong `src/i18n-catalogs/*.json` (`common.json`: 148, `contact-admin.json`: 218, `education.json`: 199, `home.json`: 160, `info-existing.json`: 204, `info.json`: 11, `jobs.json`: 262, `metadata.json`: 80, `v18-about.json`: 74, `v18-careers.json`: 60, `v18-contact.json`: 23, `v18-jobs.json`: 28, `v18-news.json`: 225, `v18-services.json`: 104, `visual.json`: 5).

**Quy trình bắt buộc cho kỹ sư W2/W3 mỗi khi thêm hoặc sửa bất kỳ chuỗi hiển thị nào:**
1. Cập nhật đầy đủ 4 khóa (`en`, `zh`, `ko`, `ja`) cho chuỗi tiếng Việt mới/sửa trong đúng tệp `src/i18n-catalogs/*.json` (không xóa khóa cũ khi còn component tham chiếu).
2. Chạy sinh lại bản dịch đã biên dịch:
   ```bash
   npm run generate:locales
   ```
   *(lệnh thực thi `node scripts/generate-locales.mjs` theo `package.json:18`; lưu ý `predev` và `prebuild` tự động chạy `--check`, build sẽ thất bại nếu quên sinh lại).*
3. Chạy kiểm định đủ 3 cổng đa ngôn ngữ:
   ```bash
   npm run test:catalog && npm run audit:i18n && npm run test:review
   ```
4. Xác minh trực quan không cắt chữ, không gãy dấu tiếng Việt với bộ font `Plus Jakarta Sans` / `Be Vietnam Pro` và fallback CJK cho `zh`, `ko`, `ja` theo `DEC-R4-01`.
