# MDV2-CMI-DATA-01 — Gói Dữ liệu Mẫu & Đặc tả Seed cho Public Website và CMS (`/admin-demo`)

- **Mã tài liệu:** `MDV2-CMI-DATA-01`
- **Issue / Nhánh:** Issue `#47` · Branch `docs/content-media-intelligence-issue-47`
- **Base SHA:** `main@0ae3b3e4c836ffdd06c7ccc87c2d450bcbd164ab` · **Writer Receipt:** `#47#issuecomment-7304967089`
- **Đối tượng sử dụng:** Public Website Engineering Agents (**W2 / W3**), CMS Engineering Agents (**CMS-01 / CMS-02** — Option A `PO-CMS-F01..F06`, 16 AC + 14 UX AC), Independent QA (**UI-07**).
- **Quy tắc an toàn dữ liệu:**
  - `[VERIFIED_FACT]` = Dữ liệu doanh nghiệp xác minh từ `MDxEeF_Website` Rev 168 (2026-12-01) / ảnh thật chọn lọc `WEB-20261201-01..27`.
  - `[DEMO_CONTENT_SYNTHETIC]` = 100% dữ liệu tổng hợp / minh họa phục vụ Prototype & kiểm thử AC — **ZERO PII thật** từ Tab 2 `Nhân viên công ty`.
  - `[PO_GATED_DRAFT]` = Dữ liệu chờ quyết định PO (`PO-CMI-01`..`PO-CMI-12`), không tự động xuất bản Public trước khi có xác nhận.

---

## 1. Đặc tả Delta Dữ liệu Doanh nghiệp, Đối tác & Lãnh đạo (`src/company.ts`, `src/partners.ts`, `AboutPage.tsx`)

### 1.1. Delta `src/company.ts`

| Trường | Giá trị đề xuất | Phân loại | Ghi chú kỹ thuật & Điều kiện PO |
|---|---|---|---|
| `legalName` | `'Công ty TNHH Nhân lực Minh Đức Vina'` | `[VERIFIED_FACT]` (`R006`) | Giữ nguyên trạng. |
| `formerName` | `'Công ty TNHH MD 668 VINA'` | `[PO_GATED: PO-CMI-05]` | Hiện có trong `main@0ae3b3e` nhưng chưa có trong `INDEX` Rev 168; xác minh GCNĐKDN trước Production. |
| `taxId` | `'2400877085'` | `[PO_GATED: PO-CMI-05]` | Giữ nguyên ở Prototype; xác minh GCNĐKDN trước Production. |
| `phone` / `tel` | `'081 8919666'` / `'0818919666'` | `[VERIFIED_FACT]` (`R009`) | Hotline chính thức duy nhất; **không** thay bằng SĐT phụ biển hiệu `039.234.xxxx`. |
| `zalo` | `'https://zalo.me/0329138082'` | `[VERIFIED_FACT]` (`R010`) | Giữ nguyên trạng. |
| `facebook` | `'https://www.facebook.com/md668.com.vn'` | `[VERIFIED_FACT]` (`R011`) | Chưa có URL TikTok trong Rev 168. |
| `email` | `'vieclamminhduc2.vpv@gmail.com'` | `[PO_GATED: PO-CMI-04]` | `R015` ghi rõ `Gmail đội Telesale (Cấu hình Sheets)`. Giữ tạm Prototype; tách email công khai tên miền doanh nghiệp trước Production. |
| `offices[0]` | `name: 'Phúc Long'`, `address: 'Khu dân cư dịch vụ TDP Phúc Long, Phường Nếnh, TP Bắc Ninh'` | `[VERIFIED_FACT]` (`R012`) | Link Maps hiện tại khớp xác minh. |
| `offices[1]` | `name: 'Rùa Vàng'`, `address: 'Khu đô thị Rùa Vàng, Lạng Giang, Bắc Ninh'` | `[VERIFIED_FACT]` (`R013`) + `[PO_GATED: PO-CMI-03]` | Cập nhật sang link Maps đầy đủ từ `R013` và đối chiếu lại `officeMapIds[1]` trong `Contact.tsx:183` nếu CID thay đổi. |
| `offices[2]` | `name: 'KCN Đông Mai'`, `address: 'KCN Đông Mai, Quảng Ninh'` | `[VERIFIED_FACT]` (`R014`) | Link Maps hiện tại khớp xác minh. |
| `offices[3]` *(tùy chọn)* | *(Chưa khai báo — chờ địa chỉ Chi nhánh Hải Phòng)* | `[PO_GATED: PO-CMI-03]` | Chỉ thêm khi PO cung cấp địa chỉ chính thức cho Chi nhánh Hải Phòng (`R019`). |

### 1.2. Delta `src/partners.ts` & `src/PartnerLogo.tsx`

> **CẢNH BÁO SỬA LỖI QUAN TRỌNG (W2):** `src/PartnerLogo.tsx:8` hiện đang ánh xạ `'JEILTECH VINA'` tới tệp `/WebMinhDuc/partners/glovitech.webp` (sai thương hiệu). Cần gỡ ánh xạ sai ngay trong W2: dùng text mark chuẩn hoặc thay bằng tệp logo đúng của Jeiltech - Vina sau khi PO cấp và duyệt `PO-R2-08`.

```ts
// Đặc tả dữ liệu mở rộng đề xuất cho /partners (giữ tương thích mảng partners[] hiện có cho tests/partners.mjs)
export type PartnerProfile = {
  id: string;
  name: string;        // Tên hiển thị chuẩn hóa theo MDxEeF_Website Rev 168 R026-R030
  zone: string;        // Khu vực KCN đã xác minh
  sector: string;      // Lĩnh vực sản xuất đã xác minh
  logoStatus: 'verified_pending_clearance' | 'text_fallback_fix_mismatch' | 'po_gated_new';
};

export const partnerProfiles: readonly PartnerProfile[] = [
  {
    id: 'luxshare-ict',
    name: 'Luxshare - ICT',
    zone: 'KCN Bắc Ninh / Bắc Giang',
    sector: 'Linh kiện điện tử, thiết bị thông minh',
    logoStatus: 'verified_pending_clearance', // [VERIFIED_FACT R026 · PO-R2-08]
  },
  {
    id: 'foxconn',
    name: 'Foxconn',
    zone: 'KCN Vân Trung / Quang Châu',
    sector: 'Điện tử, linh kiện công nghệ cao',
    logoStatus: 'verified_pending_clearance', // [VERIFIED_FACT R027 · PO-R2-08]
  },
  {
    id: 'samsung',
    name: 'Samsung',
    zone: 'KCN Bắc Ninh / Thái Nguyên',
    sector: 'Thiết bị di động, điện tử gia dụng',
    logoStatus: 'verified_pending_clearance', // [VERIFIED_FACT R028 · PO-R2-08]
  },
  {
    id: 'jeiltech-vina',
    name: 'Jeiltech - Vina',
    zone: 'KCN Vân Trung, Bắc Ninh',
    sector: 'Sản xuất, gia công thiết bị viễn thông (mặt hàng nhôm)',
    logoStatus: 'text_fallback_fix_mismatch', // [VERIFIED_FACT R029 · SỬA LỖI glovitech.webp]
  },
  {
    id: 'tacu',
    name: 'TACU',
    zone: 'KCN Vân Trung',
    sector: 'Đối tác sản xuất tiêu biểu',
    logoStatus: 'verified_pending_clearance', // [VERIFIED_FACT R030 · PO-R2-08]
  },
  // [PO_GATED: PO-CMI-06] Chỉ mở sau khi PO duyệt bổ sung đối tác & xác nhận quyền hiển thị thương hiệu:
  // {
  //   id: 'tonly',
  //   name: 'TONLY',
  //   zone: 'Miền Bắc (xác nhận khu vực với PO)',
  //   sector: 'Đối tác vinh danh Minh Đức Vina — TOP 1 Đơn vị cung ứng nhân lực xuất sắc 2026',
  //   logoStatus: 'po_gated_new',
  // },
];
```

### 1.3. Nhánh điều kiện cho Mảng Ban lãnh đạo (`AboutPage.tsx`) & Sửa lỗi chính tả (`cms-demo-seeds.ts`)

- **Bắt buộc sửa lỗi chính tả ngay (W2/CMS-02):** Trong `src/cms-demo-seeds.ts:24`, đổi `'Chân dung Dương Thị Luyến'` → **`'Chân dung Dương Thị Luyên'`**; nếu còn giữ ảnh dòng 26, đổi `'Hoàng Văn Trường'` → **`'Hoàng Văn Trưởng'`**.
- **Nhánh A (Mặc định theo `INDEX R017–R019` — chờ xác nhận `PO-CMI-01`):** 3 lãnh đạo:
  1. `Ông Hà Ngọc Trung` · `Chủ tịch HĐTV kiêm Giám đốc điều hành` · `Trụ sở chính · Bắc Ninh` · Asset ứng viên mới `WEB-20261201-27` (hoặc giữ `REPO-leader-ha-ngoc-trung` cho đến khi qua kiểm duyệt crop R2).
  2. `Bà Dương Thị Luyên` · `Giám đốc Chi nhánh Bắc Ninh` *(hoặc `Giám đốc Chi nhánh Bắc Ninh (Bắc Giang cũ)` theo `PO-CMI-02`)* · Asset ứng viên mới `WEB-20261201-24`.
  3. `Bà Đỗ Thị Thu` · `Giám đốc Chi nhánh Hải Phòng` *(hoặc `Giám đốc Chi nhánh Hải Phòng (Hải Dương cũ)` theo `PO-CMI-02`)* · Asset ứng viên mới `WEB-20261201-25`.
- **Nhánh B (Nếu PO yêu cầu giữ đủ 4 người):** Bổ sung lại mục 4 `Ông Hoàng Văn Trưởng` · `Giám đốc Chi nhánh Quảng Ninh` · `Chi nhánh Quảng Ninh · KCN Đông Mai` · Asset hiện hành `REPO-leader-hoang-van-truong`.

---

## 2. Bộ Dữ liệu Việc làm Nâng cấp (`MD001`–`MD008` + 2 Tin mở rộng `MD009`–`MD010`) `[DEMO_CONTENT_SYNTHETIC]`

> **Bảo toàn tương thích kiểm thử:** Giữ nguyên toàn bộ 8 mã `MD001`–`MD008`, đúng `slug`, đúng `Job` interface và thuộc tính lọc (`location`, `industrialPark`, `skillLevel`, `employmentType`, `shift`, `schedule`, `status`, `internal`) để không phá vỡ `tests/jobs-logic.mjs` và `tests/jobs-sprint1.mjs`. Mọi mức lương, địa điểm KCN và điều kiện dưới đây là **`[DEMO_CONTENT_SYNTHETIC]`**.

### 2.1. Tinh chỉnh 8 vị trí cốt lõi (`MD001`–`MD008`)

| Mã | Slug | Tiêu đề | Địa điểm · KCN | Thuộc tính lọc (`skillLevel` / `employmentType` / `shift` / `schedule` / `status`) | Luồng Form | Điểm nâng cấp copy (ngắn gọn, rõ ca & quy trình) |
|---|---|---|---|---|---|---|
| `MD001` | `cong-nhan-lap-rap-bac-ninh` | `Công nhân lắp ráp linh kiện điện tử` *(hoặc giữ nguyên `Công nhân lắp ráp linh kiện`)* | `Bắc Ninh` · `KCN Yên Phong` | `Phổ thông` · `Chính thức` · `Ngày` · `Xoay ca` · **`active`** | `F03` | Nêu rõ môi trường phòng sạch, đào tạo thao tác từ đầu, lịch xoay ca và mức lương tham khảo `8–11 triệu/tháng` được trao đổi trước khi nhận việc. |
| `MD002` | `kiem-tra-chat-luong-bac-giang` | `Nhân viên kiểm tra chất lượng (QC)` | `Bắc Giang` *(hiển thị đồng bộ theo `PO-CMI-02`)* · `KCN Tân Hưng` | `Phổ thông` · `Chính thức` · `Ngày` · `Cố định` · **`active`** | `F03` | Làm rõ kiểm tra ngoại quan theo tiêu chuẩn mẫu, ghi chép biểu mẫu ca, không yêu cầu kinh nghiệm trước; thu nhập tham khảo `9–12 triệu/tháng`. |
| `MD003` | `nhan-vien-kho-thai-nguyen` | `Nhân viên kho & đóng gói` | `Thái Nguyên` · `KCN Sông Công` | `Phổ thông` · `Chính thức` · `Ngày` · `Cố định` · **`active`** | `F03` | Nhấn mạnh kiểm đếm, sắp xếp mã hàng, phối hợp giao nhận và tuân thủ an toàn kho vận; thu nhập tham khảo `8–10 triệu/tháng`. |
| `MD004` | `van-hanh-may-quang-ninh` | `Công nhân vận hành máy sản xuất` | `Quảng Ninh` · `KCN Đông Mai` | `Tay nghề` · `Chính thức` · `Đêm` · `Xoay ca` · **`active`** | `F03` | Gắn trực tiếp với khu vực Chi nhánh 2 (`KCN Đông Mai`); mô tả theo dõi thông số máy, bàn giao ca và ưu tiên có chứng chỉ nghề; thu nhập tham khảo `9–13 triệu/tháng`. |
| `MD005` | `ky-thuat-bao-tri-bac-ninh` | `Kỹ thuật viên bảo trì cơ điện` | `Bắc Ninh` · `KCN Yên Phong` | `Tay nghề` · `Chính thức` · `Ngày` · `Cố định` · **`closed`** | `F03` *(bị khóa)* | Giữ nguyên trạng thái **`closed`** để kiểm thử AC chặn nộp đơn trên tin đã đóng; thu nhập tham khảo `11–15 triệu/tháng`. |
| `MD006` | `dong-goi-thoi-vu-bac-giang` | `Nhân viên đóng gói thời vụ` | `Bắc Giang` *(theo `PO-CMI-02`)* · `KCN Tân Hưng` | `Phổ thông` · `Thời vụ` · `Đêm` · `Xoay ca` · **`active`** | `F03` | Làm rõ tính chất thời vụ theo đợt đơn hàng, xác nhận thời hạn & lịch thanh toán ngay khi tư vấn; thu nhập tham khảo `7–9 triệu/tháng`. |
| `MD007` | `chuyen-vien-tuyen-dung-bac-ninh` | `Chuyên viên tuyển dụng` | `Bắc Ninh` · *(Nội bộ)* | `Tay nghề` · `Chính thức` · `Ngày` · `Cố định` · **`active`** · `internal: true` | `F04` | Làm rõ vai trò tiếp nhận yêu cầu từ nhà máy, tư vấn ứng viên và theo dõi ngày nhận việc; thu nhập tham khảo `9–14 triệu/tháng`. |
| `MD008` | `cong-tac-vien-tuyen-dung-quang-ninh` | `Cộng tác viên tuyển dụng` | `Quảng Ninh` · *(Nội bộ)* | `Phổ thông` · `Thời vụ` · `Ngày` · `Cố định` · **`active`** · `internal: true` | `F04` | Nhấn mạnh kết nối địa bàn Quảng Ninh, truyền đạt thông tin đã xác nhận và tôn trọng quyền riêng tư ứng viên; thu nhập `Trao đổi khi tư vấn`. |

### 2.2. Hai vị trí mở rộng tùy chọn (`MD009`–`MD010`) `[OPTIONAL_DEMO_EXPANSION]`

> Giúp trang `/jobs` (với `PAGE_SIZE = 6`) hiển thị đầy đủ cả **phân trang 2 trang** cho việc làm nhà máy (`7` tin nhà máy active + `1` closed) và phủ thêm các KCN trọng điểm có trong `INDEX` (`KCN Vân Trung`, `KCN Quang Châu`). Kỹ sư W2 chỉ nạp nếu cập nhật đồng bộ kỳ vọng số lượng trong `tests/jobs-logic.mjs`.

```json
[
  {
    "id": "MD009",
    "slug": "ky-thuat-vien-smt-van-trung-bac-ninh",
    "title": "Kỹ thuật viên vận hành dây chuyền SMT",
    "location": "Bắc Ninh",
    "industrialPark": "KCN Vân Trung",
    "type": "Toàn thời gian",
    "salary": "12–16 triệu/tháng",
    "category": "Kỹ thuật",
    "skillLevel": "Tay nghề",
    "employmentType": "Chính thức",
    "shift": "Đêm",
    "schedule": "Xoay ca",
    "status": "active",
    "tags": ["Có tay nghề", "Điện tử SMT", "Xoay ca"],
    "intro": "Vị trí minh họa dành cho kỹ thuật viên có kinh nghiệm vận hành hoặc thiết lập dây chuyền gắn linh kiện bề mặt (SMT) tại khu công nghiệp phía Bắc.",
    "tasks": [
      "Thiết lập chương trình chạy máy và theo dõi chất lượng mối hàn trong suốt ca sản xuất.",
      "Phối hợp bộ phận chất lượng xử lý nhanh lỗi phát sinh trên dây chuyền.",
      "Ghi nhận nhật ký vận hành, vật tư tiêu hao và bàn giao kỹ thuật giữa hai ca."
    ],
    "requirements": [
      "Tốt nghiệp trung cấp/cao đẳng ngành điện tử, cơ điện tử hoặc có kinh nghiệm vận hành dây chuyền SMT.",
      "Sẵn sàng làm việc theo lịch xoay ca ngày/đêm đã thống nhất.",
      "Cẩn thận, tuân thủ nghiêm quy định phòng sạch và an toàn thiết bị."
    ],
    "benefits": [
      "Trao đổi rõ khung thu nhập, phụ cấp ca đêm và chế độ bảo hiểm trước khi nhận việc.",
      "Được hướng dẫn quy trình vận hành chuẩn tại dây chuyền thực tế.",
      "Đội ngũ Minh Đức Vina đồng hành hỗ trợ thủ tục phỏng vấn và tiếp nhận."
    ]
  },
  {
    "id": "MD010",
    "slug": "to-truong-gia-cong-co-khi-quang-chau",
    "title": "Tổ trưởng sản xuất gia công cơ khí",
    "location": "Bắc Ninh",
    "industrialPark": "KCN Quang Châu",
    "type": "Toàn thời gian",
    "salary": "13–17 triệu/tháng",
    "category": "Sản xuất",
    "skillLevel": "Tay nghề",
    "employmentType": "Chính thức",
    "shift": "Ngày",
    "schedule": "Cố định",
    "status": "active",
    "tags": ["Quản lý tổ", "Cơ khí - Nhôm", "Ca ngày"],
    "intro": "Vị trí minh họa phù hợp với nhân sự có kinh nghiệm điều phối nhóm sản xuất trong nhà máy gia công cơ khí, linh kiện kim loại.",
    "tasks": [
      "Phân công công việc đầu ca cho thành viên trong tổ theo kế hoạch sản xuất ngày.",
      "Giám sát chất lượng sản phẩm, tiến độ sản lượng và việc tuân thủ an toàn lao động.",
      "Tổng hợp báo cáo cuối ca và phối hợp bộ phận nhân sự khi cần bổ sung lao động."
    ],
    "requirements": [
      "Có kinh nghiệm làm tổ trưởng hoặc trưởng nhóm tại nhà máy sản xuất cơ khí/điện tử.",
      "Kỹ năng giao tiếp, hướng dẫn thao tác và xử lý tình huống trên chuyền tốt.",
      "Đọc hiểu biểu mẫu kế hoạch sản xuất và báo cáo ca cơ bản."
    ],
    "benefits": [
      "Lộ trình phỏng vấn trực tiếp cùng quản lý sản xuất của doanh nghiệp.",
      "Thông tin phạm vi trách nhiệm, ca làm và chế độ được làm rõ ngay từ vòng tư vấn.",
      "Môi trường làm việc có quy trình rõ ràng tại khu công nghiệp trọng điểm."
    ]
  }
]
```

---

## 3. Bộ 3 Chương trình Tuyển sinh Nâng cấp (`src/education-data.ts`) `[DEMO_CONTENT_SYNTHETIC]`

> Bảo toàn 3 slug gốc (`tu-xa-quan-tri`, `chinh-quy-cong-nghe`, `tu-xa-ke-toan`), bỏ lặp từ `(minh họa)` trong thân thẻ và dùng 1 banner ngữ cảnh duy nhất ở đầu trang `/education` và `/education/:slug`.

| Slug | Tiêu đề & Hình thức | Mô tả ngắn (Card `description`) | Nội dung chi tiết nâng cấp (`detail`) | Lưu ý SEO (`seo.title` / `seo.description`) |
|---|---|---|---|---|
| `tu-xa-quan-tri` | **Quản trị kinh doanh** · `Từ xa` | `Trang bị kiến thức quản trị vận hành, nhân sự và tổ chức công việc theo lịch học trực tuyến linh hoạt cho người đang đi làm.` | `Hình thức học từ xa phù hợp với người lao động và nhân sự doanh nghiệp muốn chủ động sắp xếp thời gian học ngoài ca làm việc. Trọng tâm tham khảo gồm quản trị căn bản, tổ chức vận hành, lập kế hoạch và kỹ năng điều phối nhóm. Lịch học trực tuyến, hình thức thi, thời lượng đào tạo, học phí và văn bằng cần được xác nhận trực tiếp với đơn vị đào tạo trước khi đăng ký.` | `Quản trị kinh doanh từ xa` / `Tìm hiểu lộ trình học từ xa ngành Quản trị kinh doanh, danh mục hồ sơ tham khảo và đăng ký tư vấn.` |
| `chinh-quy-cong-nghe` | **Công nghệ kỹ thuật chính quy** · `Chính quy` | `Đào tạo tập trung nền tảng kỹ thuật, thực hành thiết bị và kỹ năng làm việc tại môi trường nhà máy sản xuất.` | `Hình thức chính quy dành cho người học mong muốn môi trường học tập tập trung kết hợp giờ thực hành chuyên môn. Khung tham khảo tập trung vào kiến thức kỹ thuật nền tảng, an toàn lao động, đọc hiểu tài liệu kỹ thuật và thực hành vận hành thiết bị. Điều kiện xét tuyển, lịch học tại lớp, thực tập doanh nghiệp và học phí cần được xác nhận với trường trước khi nộp hồ sơ.` | `Công nghệ kỹ thuật chính quy` / `Khám phá chương trình Công nghệ kỹ thuật chính quy, lịch học tập trung và hướng dẫn chuẩn bị hồ sơ.` |
| `tu-xa-ke-toan` | **Kế toán** · `Từ xa` | `Củng cố nghiệp vụ kế toán doanh nghiệp, chứng từ và báo cáo tài chính cơ bản theo tiến độ tự học có hướng dẫn.` | `Chương trình theo hình thức từ xa hỗ trợ người đi làm bổ sung kiến thức kế toán căn bản, xử lý chứng từ, theo dõi công nợ và lập báo cáo nội bộ. Thời gian học, yêu cầu dự thi, mức học phí theo tín chỉ và điều kiện tốt nghiệp cần được xác nhận trực tiếp với cơ sở đào tạo chính thức.` | `Kế toán từ xa` / `Tìm hiểu chương trình Kế toán từ xa, lộ trình học linh hoạt cho người đi làm và đăng ký tư vấn.` |

---

## 4. Danh mục 15 Bài viết Cẩm nang Nâng cấp + 01 Bài Draft PO-Gated (`src/editorial-data.ts`)

> Giữ nguyên 100% 15 `slug` hiện có để bảo toàn đường dẫn và kiểm thử (`tests/editorial-content.mjs`, `tests/editorial-reference.mjs`), nâng cấp tiêu đề/sapo theo giọng văn B2B-chuẩn xác & gắn Asset ID sạch (kết hợp R2 & `WEB-20261201-*`).

### 4.1. Mười lăm bài viết hiện hành (`status: 'published'` — `[DEMO_CONTENT_SYNTHETIC]`)

| # | Slug (Giữ nguyên) | Chuyên mục | Ngày | Tiêu đề đề xuất | Sapo nâng cấp (Excerpt) | Asset ID ảnh đề xuất |
|---:|---|---|---|---|---|---|
| 1 | `nhu-cau-tuyen-dung` *(Lead Home)* | `Dành cho doanh nghiệp` | `2026-11-28` | `Lập kế hoạch bổ sung lao động theo từng đợt sản xuất` | `Chuẩn hóa quy mô từng đợt, lịch ca và mốc bàn giao giúp nhà máy và đơn vị cung ứng phối hợp trơn tru ngay từ đầu.` | `REPO-minhduc-working-60s` hoặc `WEB-20261201-09` |
| 2 | `ban-yeu-cau-nhan-luc-cho-nha-may` | `Dành cho doanh nghiệp` | `2026-11-26` | `Một bản yêu cầu nhân lực đủ rõ để bắt đầu tìm nguồn` | `Tóm gọn nhu cầu tuyển dụng vào một bảng thống nhất về vị trí, ca làm, điều kiện làm việc và đầu mối xác nhận.` | `REPO-team-flag-salute` |
| 3 | `theo-doi-pheu-tuyen-dung` | `Dành cho doanh nghiệp` | `2026-11-24` | `Theo dõi phễu tuyển dụng nhà máy: nhìn đúng điểm nghẽn` | `Tách rõ số lượng quan tâm, lịch hẹn phỏng vấn và số người nhận việc thực tế để điều chỉnh nguồn kịp thời.` | `WEB-20261201-08` (hội nghị/họp điều phối) |
| 4 | `don-tiep-lao-dong-moi` *(Featured)* | `Dành cho doanh nghiệp` | `2026-11-22` | `Chuẩn bị ngày đầu làm việc cho người lao động mới` | `Từ cổng tiếp đón, người hướng dẫn ca đến buổi phổ biến an toàn — những chi tiết giúp giảm tỷ lệ nghỉ việc tuần đầu.` | `REPO-minhduc-meeting-10s` |
| 5 | `doc-thong-tin-thu-nhap-va-ca-lam` | `Dành cho người lao động` | `2026-11-27` | `Đọc tin tuyển dụng: tách rõ lương cơ bản, phụ cấp và ca làm` | `Cách đặt câu hỏi kiểm chứng để hiểu đúng thu nhập thực nhận trước khi quyết định nhận việc tại khu công nghiệp.` | `REPO-community-meeting` |
| 6 | `phong-van-nha-may-lan-dau` | `Dành cho người lao động` | `2026-11-25` | `Phỏng vấn nhà máy lần đầu: chuẩn bị câu trả lời từ trải nghiệm thật` | `Không cần giới thiệu cầu kỳ; điều nhà tuyển dụng quan tâm là sự rõ ràng về lịch ca, sức khỏe và tinh thần kỷ luật.` | `REPO-field-team` |
| 7 | `chuan-bi-truoc-ngay-nhan-viec` | `Dành cho người lao động` | `2026-11-23` | `Trước ngày nhận việc: danh sách kiểm tra để bớt cập rập` | `Xác nhận đúng cổng KCN, giấy tờ cần mang, giờ tập trung và đầu mối liên hệ để ngày đầu đi làm thuận lợi.` | `REPO-recruitment-event` |
| 8 | `kiem-tra-cham-cong-va-bang-luong` | `Dành cho người lao động` | `2026-11-21` | `Đối chiếu chấm công và bảng lương: bắt đầu từ dữ liệu nào?` | `Thói quen ghi chép giờ tăng ca và ca đêm theo ngày giúp bạn trao đổi rõ ràng khi số liệu thanh toán có sai lệch.` | `REPO-minhduc-working-60s` |
| 9 | `ho-so-xin-viec` | `Dành cho người lao động` | `2026-11-18` | `Chuẩn bị hồ sơ xin việc tại nhà máy: bắt đầu từ đâu?` | `Danh mục giấy tờ cơ bản thường được yêu cầu và những lưu ý kiểm tra thông tin trước khi nộp hồ sơ.` | `REPO-recruitment-field` |
| 10 | `chon-cong-viec-phu-hop` | `Dành cho người lao động` | `2026-11-15` | `Những câu hỏi nên làm rõ trước khi nhận việc tại KCN` | `Đối chiếu khoảng cách di chuyển, ký túc xá/nhà trọ, lịch xoay ca và chế độ ăn ca để chọn công việc bền vững.` | `WEB-20261201-12` (tư vấn thực địa) |
| 11 | `nhung-dip-gap-nhau-cua-nguoi-minh-duc` | `Góc nhân sự` | `2026-11-27` | `Những dịp gặp nhau của tập thể Minh Đức Vina` | `Từ buổi tiệc tất niên, trao quà tri ân đến sinh nhật đồng nghiệp — bộ ảnh tư liệu ghi lại tinh thần gắn kết của đội ngũ.` | `REPO-yearend-celebration` |
| 12 | `ban-giao-giua-tuyen-dung-va-san-xuat` | `Góc nhân sự` | `2026-11-20` | `Bàn giao từ tuyển dụng sang sản xuất: ai xác nhận điều gì?` | `Quy trình bàn giao có cấu trúc giúp thông tin ứng viên, lịch ca và yêu cầu dây chuyền không bị đứt đoạn.` | `REPO-minhduc-meeting-10s` |
| 13 | `phan-hoi-ung-vien-ro-rang` | `Góc nhân sự` | `2026-11-17` | `Phản hồi ứng viên rõ ràng khi lịch phỏng vấn thay đổi` | `Mẫu thông báo ngắn gọn nêu đủ tình trạng hồ sơ, bước tiếp theo và mốc cập nhật mà không hứa thay nhà máy.` | *(Không ảnh — dùng checklist card)* |
| 14 | `thong-tin-tuyen-dung-minh-bach` | `Góc nhân sự` | `2026-11-12` | `Thông tin tuyển dụng minh bạch tạo nên kết nối bền vững` | `Sự nhất quán giữa tin đăng, nội dung tư vấn và điều kiện tiếp nhận thực tế là nền tảng giữ chân người lao động.` | *(Không ảnh — dùng checklist card)* |
| 15 | `an-toan-thong-tin-khi-tim-viec` *(Featured)* | `Góc nhân sự` | `2026-11-08` | `Giữ an toàn thông tin cá nhân khi tìm việc trực tuyến` | `Cách xác minh kênh liên hệ chính thức, bảo vệ giấy tờ tùy thân và tránh rủi ro thu phí không minh bạch.` | *(Không ảnh — dùng checklist card)* |

### 4.2. Bài viết Dự thảo #16 chờ PO duyệt (`status: 'draft'`, `publishedVersion: null` — `[PO_GATED_DRAFT]`)

> **Mục đích kép:** (1) Sẵn sàng nội dung vinh danh **TONLY 2026 TOP 1** khi PO duyệt `PO-CMI-06`; (2) Phục vụ **kiểm thử cô lập Draft vs Published** trong CMS `/admin-demo` (xuất hiện trong hàng đợi Draft của ADMIN nhưng **không** hiển thị trên Public `/news` cho đến khi ADMIN bấm Xuất bản).

- **Slug:** `minh-duc-vina-don-vi-cung-ung-nhan-luc-xuat-sac-2026-tonly`
- **Category:** `Dành cho doanh nghiệp`
- **Status trong CMS:** `draft` (`publishedVersion: null`)
- **Title:** `Minh Đức Vina được TONLY vinh danh TOP 1 — Đơn vị cung ứng nhân lực xuất sắc 2026`
- **Excerpt:** `Ghi nhận sự phối hợp ổn định trong cung ứng nhân lực nhà máy, Công ty TNHH Nhân lực Minh Đức Vina nhận danh hiệu TOP 1 "Đơn vị cung ứng nhân lực xuất sắc 2026" từ đối tác TONLY.`
- **Asset ID đề xuất (khớp `MEDIA-01`):** Ảnh bìa `WEB-20261201-23` (Hạng S: cúp pha lê & cờ lưu niệm TONLY 2026 sạch, 0 tên đối thủ), ảnh trong bài `WEB-20261201-27` (Ông Hà Ngọc Trung phát biểu `"Nhà cung cấp xuất sắc phát biểu"`), ảnh bổ trợ dọc `WEB-20261201-21` / `-22` nếu cần. **Không dùng nguyên bản `WEB-20261201-26`** (sân khấu Top 5 hiển thị tên 4 đối thủ cạnh tranh).
- **Dàn ý 3 mục:** (1) Dấu ấn ghi nhận từ đối tác sản xuất; (2) Giá trị cốt lõi tạo nên sự đồng hành ổn định (`Minh bạch — Tận tâm — Trách nhiệm`); (3) Cam kết tiếp tục nâng chuẩn phối hợp nhân lực cho nhà máy phía Bắc.

---

## 5. Bộ CMS Demo Seed Pack (`/admin-demo` — Option A `PO-CMS-F01..F06`)

> Thiết kế khớp 100% với `src/cms-demo-types.ts`, `src/cms-demo-seeds.ts`, `src/admin-demo-data.ts`, `src/cms-demo-ai.ts` và 16 CMS AC + 14 CMS UX AC (`AC-CMS-UX-01..14`).

### 5.1. `ContentPanel` Blocks (`kind: 'block'`)

| Entity ID | Trạng thái seed | Tiêu đề (`title`) | Tóm tắt (`excerpt`) | Chi tiết (`detail`) | Mục đích kiểm thử CMS |
|---|---|---|---|---|---|
| `home-intro` | `published` (`REV-SEED`) | `Giới thiệu Minh Đức Vina` | `Minh Đức Vina đồng hành cùng doanh nghiệp sản xuất và nhà máy FDI phía Bắc trong việc xây dựng nguồn nhân lực ổn định, minh bạch từ khâu làm rõ yêu cầu đến tiếp nhận thực tế.` | `Từ các văn phòng tại Bắc Ninh và Quảng Ninh, chúng tôi kết nối nhân lực theo ca, lao động có tay nghề và tư vấn quy trình nhân sự, đồng thời hỗ trợ người lao động tiếp cận thông tin công việc rõ ràng.` | Chỉnh sửa, lưu nháp, xem trước 2 mode (`PO-CMS-F03`), xuất bản cập nhật trực tiếp Home `#about`. |
| `service-labor-supply` | `published` (`REV-SEED`) | `Giới thiệu & cung ứng nhân lực` | `Tìm nguồn, sàng lọc và giới thiệu nhân lực phù hợp với lịch ca và tiến độ tiếp nhận của nhà máy.` | `Làm rõ vị trí, ca làm và tiến độ tiếp nhận để phối hợp cung ứng theo từng đợt.` | Kiểm thử phản ánh thay đổi trên Bento Home & `/services/labor-supply`. |
| `service-labor-leasing` | `published` (`REV-SEED`) | `Cho thuê lao động` | `Phương án bổ sung nhân lực linh hoạt theo mùa vụ, đơn hàng tăng cao hoặc dự án có thời hạn xác định.` | `Thống nhất rõ phạm vi công việc, thời hạn và điều kiện pháp lý áp dụng trước khi triển khai.` | Kiểm thử Bento cốt lõi số 2 (`DEC-R4-03`). |
| `service-recruitment` | `published` (`REV-SEED`) | `Headhunt & lao động tay nghề` | `Tuyển chọn kỹ thuật viên, lao động có tay nghề và nhân sự chuyên môn theo tiêu chí riêng.` | `Thống nhất tiêu chí kỹ năng, quy trình đánh giá và phạm vi tuyển chọn trước khi tìm nguồn.` | Kiểm thử Bento hàng dưới. |
| `service-college-admissions` | `published` (`REV-SEED`) | `Tuyển sinh cao đẳng & đại học` | `Tư vấn định hướng, hình thức học từ xa hoặc chính quy và hướng dẫn chuẩn bị hồ sơ tuyển sinh.` | `Hỗ trợ đối chiếu lịch học, điều kiện tuyển sinh và danh mục giấy tờ cần xác nhận với trường.` | Giữ ranh giới Cao đẳng/Đại học (chưa bật `REQ-DELTA-EDU-01`). |
| `service-hr-consulting` | `published` (`REV-SEED`) | `Setup tổ chức & phần mềm doanh nghiệp` | `Rà soát cơ cấu tổ chức, quy trình vận hành và nhu cầu phần mềm quản lý nhân sự.` | `Lắng nghe mục tiêu, nhân sự và quy trình hiện có để đề xuất phương án phù hợp thực tế.` | Kiểm thử khối tư vấn tổ chức. |
| `award-tonly-2026` *(Mới — Draft)* | **`draft`** (`publishedVersion: null`) | `TOP 1 — Đơn vị cung ứng nhân lực xuất sắc 2026 (TONLY)` | `Ghi nhận từ đối tác TONLY dành cho Công ty TNHH Nhân lực Minh Đức Vina năm 2026.` | `[CHỜ PO DUYỆT PO-CMI-06 & QUYỀN THƯƠNG HIỆU TONLY] Khối nội dung nháp dùng để kiểm thử cô lập Draft/Published trước khi xuất bản lên /about-us#achievements.` | Kiểm thử hàng đợi Draft (`PO-CMS-F01`) & cách ly chưa hiện ngoài Public. |

### 5.2. `LeadsPanel` — Bộ Hồ sơ Tổng hợp `F01–F06` (`[DEMO_CONTENT_SYNTHETIC]` — ZERO REAL PII)

> **Quy tắc tuyệt đối:** Dùng dải số điện thoại tổng hợp **`0900 000 001`..`0900 000 009`** (không thuộc bất kỳ cá nhân thật nào; định dạng 10 số hợp lệ với bộ lọc `normalizePhone` và `validDemoPhone`) và tên đối tượng có chữ **`mẫu`**. Bao gồm **bộ 3 ca kiểm thử trùng lặp `F03`** (`MD-003` + `MD-007` = TRÙNG; `MD-008` = KHÔNG TRÙNG vì khác `jobId`).

| ID | Loại | Họ tên / Đơn vị (Tổng hợp) | Số điện thoại (Tổng hợp) | Nguồn | Phụ trách (mẫu) | Trạng thái | `linkId` | Ngày nhận | Chi tiết mẫu & Mục đích kiểm thử AC |
|---|---|---|---|---|---|---|---|---|---|
| `MD-001` | `F01` | `Doanh nghiệp mẫu Alpha` | `0900 000 001` | `Trang chủ (#business-contact)` | `Chưa phân công` | `Mới` | `—` | `28/11/2026` | `Mẫu: cần 45 công nhân lắp ráp, ca xoay, KCN Yên Phong, Bắc Ninh, dự kiến 15/12.` *(Kiểm thử hàng đợi B2B chưa phân công)* |
| `MD-002` | `F02` | `Liên hệ mẫu Beta` | `0900 000 002` | `Trang Liên hệ` | `Lan (mẫu)` | `Đang xử lý` | `—` | `28/11/2026` | `Mẫu: đề nghị gửi hồ sơ năng lực và trao đổi phương án cho thuê lao động mùa vụ.` *(Kiểm thử F02 đang xử lý)* |
| `MD-003` | `F03` | `Ứng viên mẫu Gamma` | `0900 000 003` | `Tin tuyển dụng` | `Mai (mẫu)` | `Mới` | **`MD001`** | `28/11/2026` | `Mẫu: ứng tuyển tin MD001 — Công nhân lắp ráp linh kiện (KCN Yên Phong).` **[CA GỐC F03]** |
| `MD-004` | `F04` | `Ứng viên nội bộ mẫu Delta` | `0900 000 004` | `Tuyển dụng nội bộ` | `Mai (mẫu)` | `Đã đóng` | `MD007` | `27/11/2026` | `Mẫu: ứng tuyển Chuyên viên tuyển dụng (Bắc Ninh). Đính kèm mẫu: khong-co-tep.` *(Kiểm thử F04 đã đóng)* |
| `MD-005` | `F05` | `Học viên mẫu Epsilon` | `0900 000 005` | `Tuyển sinh` | `Lan (mẫu)` | `Mới` | `tu-xa-quan-tri` | `28/11/2026` | `Mẫu: cần tư vấn lịch học buổi tối ngành Quản trị kinh doanh từ xa.` *(Kiểm thử F05)* |
| `MD-006` | `F06` | `Học viên mẫu Zeta` | `0900 000 006` | `Tuyển sinh` | `Chưa phân công` | `Đang xử lý` | `chinh-quy-cong-nghe` | `28/11/2026` | `Mẫu: hồ sơ đăng ký mẫu ngành Công nghệ kỹ thuật chính quy. Không có tệp thật.` *(Kiểm thử F06)* |
| **`MD-007`** | **`F03`** | `Ứng viên mẫu Gamma (gửi lặp)` | **`0900-000-003`** | `Tin tuyển dụng` | `Chưa phân công` | `Mới` | **`MD001`** | `29/11/2026` | `Mẫu: gửi lặp cùng SĐT chuẩn hóa (0900000003) và cùng mã tin MD001.` **[PHẢI CẢNH BÁO TRÙNG VỚI `MD-003` theo `MDV2-REQ-01` §4]** |
| **`MD-008`** | **`F03`** | `Ứng viên mẫu Gamma (tin khác)` | **`0900.000.003`** | `Tin tuyển dụng` | `Mai (mẫu)` | `Mới` | **`MD002`** | `29/11/2026` | `Mẫu: cùng SĐT chuẩn hóa (0900000003) nhưng khác mã tin (MD002).` **[KHÔNG ĐƯỢC CẢNH BÁO TRÙNG]** |
| `MD-009` | `F01` | `Doanh nghiệp mẫu Omega` | `0900 000 009` | `Trang Dịch vụ` | `Hùng (mẫu)` | `Đang xử lý` | `—` | `29/11/2026` | `Mẫu: cần 10 kỹ thuật viên vận hành máy tại KCN Đông Mai, Quảng Ninh, ca đêm.` *(Kiểm thử lọc đa bản ghi F01 & export CSV an toàn công thức)* |

> **Ghi chú kiểm thử CSV Injection (`toCsv` trong `src/admin-demo-data.ts:17`):** QA có thể nhập thử ghi chú bắt đầu bằng `=CMD(...)` hoặc `+123` qua biểu mẫu F02 để xác nhận tệp CSV xuất ra tự động thêm dấu `'` ở đầu ô theo đúng chuẩn phòng chống formula injection.

### 5.3. `TranslationPanel` — Ma trận Fixture Kiểm thử 5 Ngôn ngữ (`PO-CMS-F04`)

| Entity ID | Loại | `vi` (Gốc) | `en` | `zh-Hans` | `ko` | `ja` | Kịch bản kiểm thử AC tương ứng |
|---|---|---|---|---|---|---|---|
| `nhu-cau-tuyen-dung` | `article` | `published` | `approved` | `approved` | `approved` | `approved` | **Happy path đủ 5 locale:** chuyển đổi cờ trên `/news/nhu-cau-tuyen-dung` hiển thị trọn vẹn từng ngôn ngữ, không hiện banner fallback. |
| `MD001` | `job` | `published` | `approved` | `draft` | `missing` | `missing` | **Mixed status & Fallback trung thực:** `/en/jobs/cong-nhan-lap-rap-bac-ninh` hiển thị bản tiếng Anh đã duyệt; `/zh`, `/ko`, `/ja` hiển thị bản gốc `vi` kèm `lang="vi"` và thông báo fallback trung thực (bản `zh-Hans` ở trạng thái `draft` tuyệt đối không lộ ra Public). |
| `tu-xa-quan-tri` | `education` | `published` | `draft` *(cố ý để trống `title` trong test case validation)* | `missing` | `missing` | `missing` | **Validation & Focus lỗi (`PO-CMS-F04`):** khi bấm `Duyệt bản dịch` cho `en` thiếu tiêu đề, CMS chặn duyệt, hiển thị thông báo lỗi rõ và đưa focus thẳng về trường `title`. |

### 5.4. `AiPanel` — Bộ Mẫu Prompt & Đầu ra Mô phỏng có Nguồn gốc (`PO-CMS-F06`)

> Tuân thủ tuyệt đối `src/cms-demo-ai.ts`: mọi bản nháp sinh ra bắt buộc gắn `sourceRef` (`sourceType`, `sourceId`, `sourceTitle`, `revisionId`, `publishedAt`) từ phiên bản **đã xuất bản (`publishedVersion`)**, giữ nguyên `AI_SCOPE_DISCLOSURE`, `AI_PLACEHOLDER_NOTE` (`[Marketing bổ sung thông tin đã xác minh nếu cần]`), `AI_TIKTOK_SCRIPT_NOTE` (`Đầu ra là kịch bản cho đội quay dựng/marketing, không phải tệp video`), **không gọi API ngoài** và **không tự động đăng bài**.

| Bộ mẫu | Nguồn `SourceRef` | Tông giọng (`AiTone`) | Đầu ra 4 kênh mẫu (Grounded — Không bịa số liệu/SLA) |
|---|---|---|---|
| **Template 1 (B2B Article)** | `article` · `nhu-cau-tuyen-dung` · `REV-SEED` | `b2b` *(Chuyên nghiệp B2B)* | - **Website:** Bài tóm lược 3 mục về chuẩn bị kế hoạch bổ sung lao động theo đợt cho nhà máy.<br>- **Facebook:** Bài đăng B2B chia sẻ 3 yếu tố cần chốt trước khi tìm nguồn (vị trí, ca làm, ngày tiếp nhận) + CTA Hotline `081 8919666`.<br>- **Zalo:** Tin nhắn ngắn gửi phòng nhân sự doanh nghiệp (≤ 120 từ) kèm nút trao đổi qua Zalo `zalo.me/0329138082`.<br>- **Kịch bản TikTok (văn bản):** 3 cảnh (0–5s Hook bài toán thiếu người theo đợt · 5–20s 3 điểm cần chốt trên bảng yêu cầu · 20–30s CTA liên hệ Minh Đức Vina) + nhãn không tạo tệp video. |
| **Template 2 (B2C Job)** | `job` · `MD001` · `REV-SEED` | `recruitment` *(Gần gũi tuyển lao động)* | - **Website:** Tóm tắt công việc, ca làm và lưu ý kiểm chứng thông tin trước khi nhận việc (có nhãn dữ liệu mẫu).<br>- **Facebook:** Mẫu tin tuyển dụng rõ khu vực `KCN Yên Phong — Bắc Ninh`, thu nhập tham khảo `8–11 triệu/tháng`, không yêu cầu kinh nghiệm + `[Marketing bổ sung thông tin đã xác minh nếu cần]`.<br>- **Zalo:** Tin nhắn tuyển dụng ngắn gọn, tách dòng dễ đọc trên điện thoại, dẫn về mã tin `MD001` & Hotline `081 8919666`.<br>- **Kịch bản TikTok (văn bản):** Kịch bản hỏi-đáp 25s về ca làm, đào tạo đầu vào và cách xem chi tiết tin `MD001` trên website. |
| **Template 3 (Education)** | `education` · `tu-xa-quan-tri` · `REV-SEED` | `admissions` *(Tư vấn tuyển sinh)* | - **Website:** Bài hướng dẫn so sánh hình thức học từ xa và danh sách câu hỏi cần xác nhận với trường.<br>- **Facebook:** Bài chia sẻ định hướng học từ xa cho người đi làm + lưu ý xác nhận lịch học/học phí thực tế.<br>- **Zalo:** Tin nhắn tư vấn ngắn dẫn tới tab `Tư vấn tuyển sinh (F05)` trên trang `/education`.<br>- **Kịch bản TikTok (văn bản):** Kịch bản 30s giải đáp 3 câu hỏi phổ biến của người đi làm muốn học hệ từ xa (`lịch học`, `hình thức thi`, `hồ sơ cần chuẩn bị`). |

---

## 6. Danh sách Kiểm định Bàn giao cho W2/W3 & CMS-01/CMS-02

Sau khi áp dụng các thay đổi dữ liệu và copy được PO phê duyệt (`PO-CMI-01`..`PO-CMI-12`) trên nhánh thực thi có Writer Receipt riêng, kỹ sư bắt buộc chạy và ghi nhận bằng chứng toàn bộ lệnh sau trước khi đẩy lên **Preview Website** (theo chính sách Preview-First):

```bash
npm run generate:locales
npm run test:catalog
npm run audit:i18n
npm run test
npm run test:sprint
npm run test:review
npm run test:flagship
npm run test:sitemap
npm run test:reference
npm run build
npm run test:seo
npm run test:hydration
```

**Cổng kiểm tra Quyền riêng tư & Dữ liệu bắt buộc trước khi commit:**
- `0` dòng/tên/SĐT/tài khoản ngân hàng từ Tab 2 `Nhân viên công ty`.
- `0` URL/ID Google Sheets hoặc Google Drive gốc trong mã nguồn và tài liệu công khai.
- `0` chuỗi tồn dư `HR2B` trên giao diện công khai (`src/i18n-catalogs/common.json:278` đã thay thế).
- `0` ánh xạ sai logo `JEILTECH VINA` → `glovitech.webp`.
- Bảo toàn 100% trường bắt buộc/tùy chọn của `F01–F06`, 7 nhóm menu / 14 mục con, 5 ngôn ngữ Public và ADMIN chỉ tiếng Việt.
