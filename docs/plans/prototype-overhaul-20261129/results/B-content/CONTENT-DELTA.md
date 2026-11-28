# CONTENT-DELTA — Kiểm kê chênh lệch nội dung, media và đa ngôn ngữ (Nhóm B)

- **Phạm vi:** Tài liệu nội dung phục vụ cải tổ Public Prototype và đồng bộ CMS Prototype (`Refs #24`). Không chỉnh sửa mã nguồn ứng dụng hay sổ MASTER.
- **Code base đối chiếu:** PR #19 (`feat/mdv2-r2-flagship-redesign`) @ `0bee09bfabafe5e6119906c05156f377eaa70133`.
- **CMS approved spec:** PR #20 @ `1ae65b1daad8471576551fa461e997f696bf4cbb` + PO approval PR #23 @ `87c28d3e731a4e74ccf752ec6fdbd30aab42a3af`.
- **Gói công việc gốc:** PR #29 (`docs/prototype-overhaul-pack-20261129`) @ `6c9e13697a09d52b6ca7cb5d69cacbab46366de3`.
- **Danh tính pháp nhân cố định:** **Công ty TNHH Nhân lực Minh Đức Vina** (`MST: 2400877085`; tên cũ `Công ty TNHH MD 668 VINA`). Hoàn toàn không sử dụng dữ liệu từ `minhduccorp.com.vn` (đã xác minh `0` tham chiếu trong `src/`).

---

## 1. Tóm tắt điều hành (Executive Summary)

PR #19 đã kế thừa tốt phần lớn nền tảng nội dung thật của Minh Đức Vina (pháp nhân, MST, 3 điểm liên hệ kèm link bản đồ, 5 đối tác đã duyệt, 4 nhân sự lãnh đạo, phim doanh nghiệp 132,13 giây kèm 4 chương, bảng so sánh 2 mô hình dịch vụ, khối đồng hành người lao động, và 1.801 khóa dịch phủ đủ 5 ngôn ngữ với `0` khóa thiếu).

Tuy nhiên, kiểm kê chi tiết cho thấy **7 chênh lệch trọng tâm** cần xử lý ở đợt cải tổ Public (nhóm C lập SDD) và đồng bộ CMS (nhóm D/E/F triển khai, nhóm H kiểm thử):

1. **Kho Media Picker chưa khớp tuyệt đối giữa `media-manifest.json` và `DEC-CMS-06` (Ưu tiên P0):** `src/media-manifest.json` hiện có `53` mục (`21` ảnh thật Minh Đức + `2` ảnh ý niệm `industrial-campus`/`learning-space` + `3` ảnh thương hiệu/cũ `minh-duc-logo.jpg`, `minh-duc-about.webp`, `hero-poster.jpg` + `27` ảnh mirror HR2B). Trong khi đó, `2` ảnh ý niệm đang dùng trên thẻ dịch vụ (`public/assets/editorial/business-team.webp` và `admissions-seminar.webp`) **chưa có trong `media-manifest.json`**. Cần tách rõ whitelist `21 ảnh thật + 4 ảnh ý niệm = 25 mục` cho CMS Media Picker và loại trừ tuyệt đối `27` ảnh HR2B (không xóa hàng loạt tệp lịch sử).
2. **Dấu vết tham chiếu HR2B còn sót trong mã nguồn & catalog dịch (Ưu tiên P0):** `src/pages/info/data.ts` còn hằng số `export const assets` trỏ tới 9 đường dẫn upload cũ của HR2B (không còn được import ở đâu); `src/i18n-catalogs/common.json` còn khóa cũ `"Prototype · Hình ảnh tham chiếu từ HR2B"` (cùng bản dịch tương ứng ở `en/zh/ko/ja`). Cần dọn trong đợt code tiếp theo để không gây hiểu nhầm thương hiệu.
3. **Chưa nhất quán tên thương hiệu qua 5 ngôn ngữ (Ưu tiên P1):** Trong tiếng Việt có `23` lần dùng `Minh Đức Vina` và `128` lần dùng `Minh Đức` (nhiều tiêu đề trang/footer chỉ ghi `Về Minh Đức`, `Liên hệ Minh Đức`). Ở `zh/ko/ja`, cùng một thương hiệu bị dịch pha trộn giữa chữ Latin (`Minh Đức Vina`) và phiên âm (`明德`, `明德Vina`, `민득`, `민득 비나`, `ミンドゥック`).
4. **Lệch địa danh hành chính ở tin việc làm mẫu `MD006` (Ưu tiên P1):** `company.ts` và `AboutPage.tsx` đã cập nhật địa danh mới (`Lạng Giang, Bắc Ninh`, `Bắc Ninh (Bắc Giang cũ)`, `Hải Phòng (Hải Dương cũ)`), nhưng tin mẫu `MD006` (`src/jobs-data.ts`) vẫn ghi `location: 'Bắc Giang'`.
5. **Mật độ copy CTA & nhãn demo giữa các trang chưa đồng đều (Ưu tiên P1):** Một số đoạn giới thiệu trên Trang chủ, Dịch vụ và Tuyển sinh còn lặp cụm *"minh họa"* ngay trong câu marketing thay vì tách rõ sang nhãn ngữ cảnh/form demo theo quy tắc v14; ngược lại, bảng đối chiếu dịch vụ và khối hỗ trợ người lao động trên `/` và `/jobs` đã viết tốt, cần giữ mạch giọng trung thực, không tự thêm SLA/cam kết pháp lý.
6. **Phân ranh nội dung CMS quản lý vs tĩnh trên public (Ưu tiên P1):** Theo `DEC-CMS-03/10/11`, đợt CMS đầu tiên quản lý `15` bài viết + tạo mới, `2` khối trang (thông điệp giới thiệu Trang chủ + mô tả ngắn 5 dịch vụ), `8` việc làm (`MD001`–`MD008`) và `3` chương trình tuyển sinh (có hành vi mới: tạm đóng đăng ký chặn F06). `3` sự kiện tại `/events` hiện viết cứng trong `src/EditorialPages.tsx` và nằm ngoài phạm vi CMS đợt 1 — cần giữ nguyên nhãn lịch mẫu và ghi chú rõ cho C/H.
7. **Khoảng trống nguồn cần xác nhận cho giai đoạn Production — KHÔNG chặn Prototype (Ưu tiên P2):** Ảnh studio thay cho 4 ảnh chân dung trích từ video, số liệu thật thay 4 chỉ số mẫu (`1.200+`, `80+`, `15+`, `95%`), trường/chương trình tuyển sinh thật, tin tuyển dụng thật, giấy phép cho thuê lại lao động (nếu công bố) và văn bản pháp lý chính thức (`privacy`/`terms`).

---

## 2. Bảng Delta theo mức độ ưu tiên (Giữ / Thay / Thiếu)

### 2.1. Ưu tiên P0 — Ảnh hưởng trực tiếp đến thương hiệu, ranh giới CMS và tính đúng đắn

| ID | Khu vực / Tệp PR #19 | Trạng thái phân loại | Hiện trạng tại `0bee09bf` | Hành động đề xuất | Owner tiếp nhận |
|---|---|---|---|---|---|
| **DLT-01** | Media Picker & `src/media-manifest.json` | **Cần biên tập / chuẩn hóa** | 53 mục trong manifest (21 thật + 2 ý niệm + 3 brand/legacy + 27 HR2B); thiếu 2 ảnh ý niệm `editorial/business-team.webp` và `admissions-seminar.webp` | Giữ nguyên tệp lịch sử (không xóa hàng loạt); xây danh mục picker chuẩn `21 thật + 4 ý niệm` có nhãn `Ảnh thật Minh Đức` / `Ảnh ý niệm minh họa`; loại trừ tuyệt đối 27 ảnh HR2B khỏi picker (`DEC-CMS-06`) | D (store/catalog), E (Media Panel), H (QA) |
| **DLT-02** | `src/pages/info/data.ts` (`export const assets`) & `src/i18n-catalogs/common.json` | **Cần biên tập (dọn rác HR2B)** | `data.ts` còn object `assets` trỏ 9 URL HR2B (dead code); `common.json` còn khóa `"Prototype · Hình ảnh tham chiếu từ HR2B"` | Loại bỏ dead export `assets` và khóa dịch HR2B trong đợt code sau khi SDD/W1 cho phép; thay nhãn footer/fallback thống nhất thành `"Prototype · Nội dung minh họa"` | C (ghi nhận SDD), D (dọn shared catalog khi tích hợp), H (kiểm tra hồi quy) |
| **DLT-03** | Danh tính pháp nhân & liên hệ (`src/company.ts`, `Footer.tsx`, `Contact.tsx`) | **Kế thừa nguyên trạng** | `Công ty TNHH Nhân lực Minh Đức Vina`, `MST: 2400877085`, `081 8919666`, `vieclamminhduc2.vpv@gmail.com`, Zalo, Facebook, 3 địa chỉ (Phúc Long, Rùa Vàng, KCN Đông Mai) + Google Maps | Giữ nguyên 100%, không tự ý sửa thông tin pháp nhân/liên hệ đã xác minh | Tất cả nhóm (C, D, E, F, H) |
| **DLT-04** | Nghiệp vụ 6 biểu mẫu F01–F06 (`Contact.tsx`, `JobsPages.tsx`, `Education.tsx`, `AttachmentPicker.tsx`) | **Kế thừa nguyên trạng** | F01–F06 giữ đúng trường bắt buộc/tùy chọn, kiểm tra định dạng, đính kèm PDF/DOC/DOCX ≤ 5 MB, biên nhận bộ nhớ phiên (`DEMO-xxxx`) | Không thay đổi cấu trúc trường hay thêm nghiệp vụ qua copy; chỉ bổ sung thông báo chặn F06 khi chương trình bị `Tạm đóng đăng ký` trong CMS (`DEC-CMS-11`) | C (SDD UI/copy trạng thái), F (triển khai F06 guard), H (QA) |

### 2.2. Ưu tiên P1 — Nâng chất lượng biên tập, tính nhất quán đa ngôn ngữ và trải nghiệm B2B/B2C

| ID | Khu vực / Tệp PR #19 | Trạng thái phân loại | Hiện trạng tại `0bee09bf` | Hành động đề xuất | Owner tiếp nhận |
|---|---|---|---|---|---|
| **DLT-05** | Chuẩn hóa tên thương hiệu 5 ngôn ngữ (`src/i18n-catalogs/*.json`, inline `t()`) | **Cần biên tập** | VI: lẫn `Minh Đức` (128) và `Minh Đức Vina` (23); ZH: lẫn `Minh Đức Vina` / `明德` / `明德Vina`; JA: lẫn `Minh Đức Vina` / `ミンドゥック`; KO: lẫn `Minh Đức Vina` / `민득` / `민득 비나` | Áp dụng quy tắc chuẩn trong `COPY-CANDIDATE.md` §5: giữ nguyên tên thương hiệu Latin **`Minh Đức Vina`** ở tất cả tiêu đề chính, metadata SEO, pháp nhân và lần nhắc đầu mỗi trang trên cả 5 locale (có thể dùng dạng ngắn `Minh Đức` trong thân văn VI, tránh dịch phiên âm rời rạc ở ZH/KO/JA) | C (quy chuẩn SDD), D (sinh lại locale ở checkpoint tích hợp) |
| **DLT-06** | Tin việc làm mẫu `MD006` (`src/jobs-data.ts`) | **Dữ liệu mẫu giữ nhãn / Cần biên tập nhẹ** | `MD006` ghi `location: 'Bắc Giang'`, trong khi `company.ts` và `AboutPage.tsx` dùng `Bắc Ninh (Bắc Giang cũ)` | Cập nhật nhãn hiển thị hoặc ghi chú nhất quán thành `Bắc Ninh (khu vực Bắc Giang cũ)` (giữ nguyên slug nếu đã khóa test, hoặc ghi nhận trong bản cập nhật data mẫu) | C / F (xác nhận với test suite trước khi đổi) |
| **DLT-07** | Copy trang Dịch vụ & Tuyển sinh (`pages/info/data.ts`, `education-data.ts`, `Education.tsx`) | **Cần biên tập (Đề xuất mới chưa duyệt)** | Một số đoạn mô tả dịch vụ `college-admissions` và 3 chương trình tuyển sinh lặp cụm *"chương trình minh họa"* / *"giả định"* ngay trong thân thẻ, làm giảm tính tự nhiên khi demo khách hàng | Rút gọn copy marketing sắc nét hơn, chuyển tuyên bố demo về đúng 1 banner/nhãn ngữ cảnh gọn gàng theo quyết định v14 (chi tiết trong `COPY-CANDIDATE.md`) | C (đưa vào P2 SDD trình PO duyệt) |
| **DLT-08** | Trang chủ: Hero, 2 khối CMS (`About` + `Services`), Worker Support, Video Gallery | **Kế thừa nguyên trạng + chuẩn bị nối CMS** | Video 132,13s + 4 chương (`00:00`, `00:21`, `00:57`, `01:09`) + màn kết slogan `"Kết nối việc làm - kiến tạo tương lai"` + 2 CTA; 4 chỉ số mẫu; 5 dịch vụ; 3 trụ cột hỗ trợ người lao động; 5 đối tác; 5 clip thư viện video | Giữ nguyên cấu trúc và nội dung gốc; kết nối 2 khối `Thông điệp giới thiệu Trang chủ` và `Mô tả tóm tắt 5 dịch vụ` với CMS store (`DEC-CMS-03`) mà không tác động Hero video hay 4 chỉ số | C (giữ bố cục), D/E (nối CMS store), H (QA) |
| **DLT-09** | `/about-us` (`AboutPage.tsx`) | **Kế thừa nguyên trạng** | Đủ 4 neo menu (`#profile`, `#history`, `#partners`, `#achievements`) + khối Ban lãnh đạo (4 người) + Đội ngũ (4 vai trò) + `#activities` (4 ảnh thật) | Giữ nguyên cấu trúc neo (v24) và 4 nhân sự lãnh đạo hiện hành; bổ sung ghi chú minh bạch ở cấp quản trị rằng 4 ảnh chân dung trích video là ảnh tạm cho prototype | C, H |
| **DLT-10** | `/news` (15 bài seed) & `/events` (3 sự kiện mẫu) | **Kế thừa nguyên trạng (CMS quản lý 15 bài; Events ngoài W1)** | 15 bài seed đầy đủ 3 chuyên mục (`7` Người lao động, `4` Doanh nghiệp, `4` Góc nhân sự); 3 sự kiện viết cứng trong `EditorialPages.tsx` | Kế thừa 15 bài làm `REV-SEED` (`Đã duyệt làm mẫu demo`) và khóa slug (`DEC-CMS-10`); giữ nguyên 3 sự kiện kèm `SampleDate` ngoài CMS đợt 1 (`DEC-CMS-03`) | D/E (CMS 15 bài), C/H (giữ ranh giới Events) |

### 2.3. Ưu tiên P2 — Khoảng trống nguồn cho giai đoạn Production (KHÔNG chặn Prototype / CMS mock)

| ID | Hạng mục | Trạng thái | Phương án dùng tạm hiện có | Tác động nếu hoãn |
|---|---|---|---|---|
| **DLT-11** | Ảnh chân dung studio 4 nhân sự lãnh đạo | **Dữ liệu tạm được PO cho phép** | 4 ảnh WebP trích từ phim giới thiệu (`public/assets/minhduc-r2/leader-*.webp`) | Không chặn prototype/CMS; cần ảnh studio trước khi ra mắt công khai |
| **DLT-12** | 4 chỉ số Trang chủ (`1.200+`, `80+`, `15+`, `95%`) | **Dữ liệu mẫu được PO cho phép** | Giữ 4 thẻ số và hiệu ứng `AnimatedNumberGroup` như v13/v19 | Không chặn prototype; bắt buộc xác minh số thật trước production |
| **DLT-13** | Danh mục trường & chương trình tuyển sinh thật | **Thiếu nguồn / xác nhận** | 3 chương trình minh họa (`Quản trị kinh doanh`, `Công nghệ kỹ thuật chính quy`, `Kế toán`) có nhãn rõ | Không chặn prototype/CMS; cần xác nhận trường liên kết trước khi nhận hồ sơ thật |
| **DLT-14** | Tin tuyển dụng & KCN thực tế đang tuyển | **Thiếu nguồn / xác nhận** | 8 tin mẫu (`MD001`–`MD008`) kèm nhãn *"Vị trí và thu nhập minh họa"* | Không chặn prototype/CMS; thay bằng dữ liệu thật khi vận hành CMS production |
| **DLT-15** | Giấy phép cho thuê lại lao động & Chính sách bảo mật / Điều khoản chính thức | **Thiếu nguồn / xác nhận** | Hiện chưa công bố số giấy phép; `/privacy-policy` và `/terms-of-use` dùng bản khung prototype | Không chặn prototype (`noindex`); bắt buộc rà pháp lý trước production |
| **DLT-16** | Xác nhận quyền công bố logo 5 đối tác ở bản Production công khai | **Cần xác nhận cho Production** | PO đã cho phép hiển thị 5 logo trên prototype (`partner-assets.md`) | Không chặn prototype; cần xác nhận quyền thương hiệu trước khi công khai rộng rãi |

---

## 3. Đối chiếu nhanh Kho Media (PR #19 vs CMS `DEC-CMS-06`)

| Nhóm tài sản | Số lượng thực tế tại `0bee09bf` | Vị trí lưu trữ | Trạng thái CMS Media Picker |
|---|---:|---|---|
| **Ảnh thật Minh Đức (v16 + v18 + r2 + video stills)** | **21** | `minhduc-v16/` (6), `minhduc-v18/` (6), `minhduc-r2/` (3 hoạt động + 4 lãnh đạo), `minhduc-meeting-10s.webp`, `minhduc-working-60s.webp` | **ĐƯA VÀO PICKER** (gắn nhãn `Ảnh thật Minh Đức`; 4 ảnh lãnh đạo ghi chú *"Ảnh tạm trích video"*) |
| **Ảnh ý niệm AI / minh họa có nhãn** | **4** | `minhduc-v18/industrial-campus.webp`, `learning-space.webp` (có trong manifest) + `editorial/business-team.webp`, `admissions-seminar.webp` (**chưa có trong manifest**) | **ĐƯA VÀO PICKER** (gắn nhãn `Ảnh ý niệm minh họa — không phải cơ sở thật`; D/E cần bổ sung 2 ảnh `editorial/` vào catalog picker) |
| **Ảnh mirror HR2B lịch sử** | **27** | `public/optimized/mirror/www.hr2b.com/...` (còn khai báo trong `src/media-manifest.json`) | **LOẠI TRỪ TUYỆT ĐỐI KHỎI PICKER** (`DEC-CMS-06`); **KHÔNG** xóa hàng loạt tệp lịch sử |
| **Logo thương hiệu & khung phim/poster hệ thống** | **3** (trong manifest) + file phụ | `minh-duc-logo.jpg`, `minh-duc-about.webp`, `hero-poster.jpg`, `minh-duc-logo-transparent.webp`, `minhduc-poster-1s.webp`, `minhduc-offices-20s.webp`, `minhduc-title-45s.webp` | **KHÔNG ĐƯA VÀO PICKER BÀI VIẾT** (dành riêng cho Header/Footer/Hero hệ thống) |
| **Logo đối tác & Thư viện video** | **5 logo** + **5 clip** | `public/partners/` (`luxshare.svg`, `foxconn.svg`, `samsung.svg`, `glovitech.webp`, `tacu.webp`); `public/assets/minhduc-corporate-*` & `video-library/` | Quản lý cố định theo phạm vi prototype (không nằm trong Media Picker bài viết đợt 1) |

---

## 4. Kiểm kê Đa ngôn ngữ (5 Locale Public + ADMIN VI)

- **Nguồn đã đọc:** Toàn bộ 15 tệp trong `src/i18n-catalogs/` và 4 tệp sinh `src/i18n-generated/{en,zh,ko,ja}.json` tại `0bee09bf`.
- **Độ phủ khóa dịch:** `1.801` khóa dịch trong catalogs; **`0` khóa bị thiếu** ở `en`, `zh`, `ko`, `ja`.
- **Ranh giới ngôn ngữ (`DEC-CMS-02`):** Website công khai dùng 5 ngôn ngữ (`vi`, `en`, `zh`, `ko`, `ja`); giao diện quản trị `/admin-demo` chỉ dùng tiếng Việt (`lang="vi"`).
- **Vấn đề cần xử lý:**
  1. Dọn khóa cũ `"Prototype · Hình ảnh tham chiếu từ HR2B"` trong `src/i18n-catalogs/common.json` (và bản sinh 4 ngôn ngữ).
  2. Chuẩn hóa cách gọi thương hiệu `Minh Đức Vina` ở `zh/ko/ja` (hiện pha trộn `明德`, `민득`, `ミンドゥック` với `Minh Đức Vina`).
  3. Rà soát lại thuật ngữ địa danh `Bắc Ninh (Bắc Giang cũ)` / `Hải Phòng (Hải Dương cũ)` và `MD006` trên cả 5 ngôn ngữ.
  4. Các bản dịch mới cho copy ứng viên ở `COPY-CANDIDATE.md` đều là **bản dịch đề xuất do AI soạn (`AI_CANDIDATE_PENDING_REVIEW`)**, không phải bản dịch từ tính năng AI của CMS và cần review trước khi đưa vào sản xuất.
