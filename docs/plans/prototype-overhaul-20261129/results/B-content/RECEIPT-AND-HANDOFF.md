# RECEIPT-AND-HANDOFF — Biên nhận thực thi và bàn giao đầu vào cho C / H / D-E-F (Nhóm B)

## 1. Execution Receipt (Chuẩn MASTER §7)

- **Group / Issue:** Nhóm **B — Nội dung, media và bản dịch** · `Refs #24` (hub toàn dự án; không tự đóng umbrella).
- **Actual runtime / model:** Antigravity remote Linux VM (`Kenbinhoainam/WebMinhDuc` mounted) · **Gemini** (Antigravity agent — không giả mạo tên tier ngoài hệ thống thực có).
- **Repository & Permissions Verified:** `Kenbinhoainam/WebMinhDuc` (`PUBLIC`, default branch `prototype`, `viewerPermission: ADMIN`, authenticated user `Kenbinhoainam`).
- **Branch & Base / Stage-Start SHA:**
  - Branch: `docs/b-content-overhaul-20261129`
  - Docs base / Stage-start SHA: `6c9e13697a09d52b6ca7cb5d69cacbab46366de3` (`docs/prototype-overhaul-pack-20261129`, PR #29)
  - R2 code base inspected (read-only): `0bee09bfabafe5e6119906c05156f377eaa70133` (`feat/mdv2-r2-flagship-redesign`, PR #19)
  - CMS approved spec inspected (read-only): `1ae65b1daad8471576551fa461e997f696bf4cbb` (PR #20)
  - PO approval & plan inspected (read-only): `87c28d3e731a4e74ccf752ec6fdbd30aab42a3af` (PR #23)
  - Governance & relay docs inspected (read-only): `31b94f4f6997433d668c221913b3ba619a317330` (PR #11)
- **Owned paths (strictly observed):** `docs/plans/prototype-overhaul-20261129/results/B-content/`
  1. `docs/plans/prototype-overhaul-20261129/results/B-content/CONTENT-DELTA.md`
  2. `docs/plans/prototype-overhaul-20261129/results/B-content/CONTENT-ASSET-REGISTER.csv`
  3. `docs/plans/prototype-overhaul-20261129/results/B-content/COPY-CANDIDATE.md`
  4. `docs/plans/prototype-overhaul-20261129/results/B-content/SOURCE-GAPS-FOR-PO.md`
  5. `docs/plans/prototype-overhaul-20261129/results/B-content/RECEIPT-AND-HANDOFF.md`
- **Excluded / Untouched:** Không chỉnh sửa mã nguồn ứng dụng (`src/`, `public/`), không sửa sổ MASTER (`README.md`, `STATE-AND-DECISIONS.md`, `MODEL-ROUTING.md`), không sửa prompt gói, không chạy `pages:prepare`, không merge vào `prototype`/`gh-pages`, không đưa PII/dữ liệu riêng tư vào repo public.

---

## 2. Danh mục nguồn đã đọc & giới hạn kiểm chứng (B2)

### 2.1. Nguồn đã đọc trực tiếp (VERIFIED_READ)

| Nguồn | Commit / Permalink | Kết quả kiểm chứng |
|---|---|---|
| Gói công việc #24 (`B-CONTENT.md`, `README.md`, `STATE-AND-DECISIONS.md`, `MODEL-ROUTING.md`) | `6c9e13697a09d52b6ca7cb5d69cacbab46366de3` | Đọc đầy đủ contract, ownership, danh sách 5 output và quyết định hiệu lực |
| CMS Approved Spec (`CMS-CURRENT-STATE.md`, `CMS-DEMO-SPEC.md`, `CMS-DECISIONS.md`) | `1ae65b1daad8471576551fa461e997f696bf4cbb` | Xác nhận phạm vi CMS-P01–P06, DEC-CMS-01..11, 21+4 ảnh picker vs 27 ảnh HR2B |
| PO Approval (`CMS-APPROVAL-v1.0.1.md`) | `87c28d3e731a4e74ccf752ec6fdbd30aab42a3af` | Xác nhận `MDV2-CMS-APPROVAL-20261129-01` cho prototype |
| Governance (`AGENTS.md`, `GEMINI.md`, `github-operations-policy.md`, `source-of-truth.md`, `TASK-CONTRACT.md`) | `31b94f4f6997433d668c221913b3ba619a317330` | Xác nhận quy tắc repo public, không bịa chứng cứ, Draft PR & `Refs #24` |
| PR #19 body + dữ liệu & trang (`company.ts`, `navigation.ts`, `partners.ts`, `video-library.ts`, `Home.tsx`, `HomeHero.tsx`, `HomeEditorial.tsx`, `ServiceShowcase.tsx`, `AboutPage.tsx`, `ServicesPages.tsx`, `PartnersPage.tsx`, `pages/info/data.ts`, `JobsPages.tsx`, `CareersSections.tsx`, `Education.tsx`, `Contact.tsx`, `Consultation.tsx`, `EditorialPages.tsx`, `Footer.tsx`, `jobs-data.ts`, `education-data.ts`, `editorial-data.ts`, `admin-demo-data.ts`, `careers-media.json`, `media-manifest.json`, 15 tệp `i18n-catalogs/*.json`, 4 tệp `i18n-generated/*.json`) | `0bee09bfabafe5e6119906c05156f377eaa70133` | Kiểm kê trực tiếp 42 mục nội dung/CMS, 53 mục `media-manifest.json`, 1.801 khóa dịch (`0` khóa thiếu), 0 tham chiếu `minhduccorp.com.vn`, phát hiện dead export `assets` và 1 khóa HR2B cũ trong `common.json` |
| Hồ sơ media provenance (`v16-media.json`, `v16-photo-audit.csv`, `v18/media.json`, `minhduc-media-v14.md`, `partner-assets.md`) | `0bee09bfabafe5e6119906c05156f377eaa70133` | Xác nhận nguồn gốc SHA/Drive của ảnh thật v16/v18, video gốc `132,133333s` (SHA `23183a00`), và 5 logo đối tác |

### 2.2. Nguồn chưa đọc / Giới hạn thực tế (B2 Disclosure)

- **Âm thanh lời thoại video gốc (`minhduc-corporate-59381d80.mp4`, file Drive `1i4ZHg9BAApueTxur4KwU_oXxH-NqbMHu`):** Phiên thực thi tài liệu nhóm B không chạy bộ giải mã nhận dạng giọng nói (ASR) trên track âm thanh; do đó **không tự suy diễn lời thoại từ ảnh hay khung hình**. Thông tin chương video (`00:00`, `00:21`, `00:57`, `01:09`) và thông số kỹ thuật (`132,133333s`, `1024×576`, `30fps`, `SHA 23183a00`) được kế thừa trực tiếp từ `src/HomeHero.tsx`, `src/video-library.ts` và `docs/flagship/minhduc-media-v14.md`.
- **Bảng nguồn riêng tư khách hàng (`MDxEeF_Website` / Drive khách hàng hạn chế):** Không trích chép tài liệu hạn chế vào repo public theo chính sách `github-operations-policy.md`; chỉ kế thừa các thông tin công khai đã được xác minh và lưu trong `src/company.ts`, `src/partners.ts`, `docs/flagship/partner-assets.md`.
- **Kiểm thử trình duyệt / Build app:** `NOT_RUN` theo phạm vi tài liệu nhóm B (*"chỉ tài liệu; không sửa app"*). Kiểm tra định dạng CSV và cấu trúc tệp tài liệu đã chạy thực tế (chi tiết ở PR body).

---

## 3. Handoff trực tiếp cho các nhóm tiếp theo

### 3.1. Đầu vào cho Nhóm C (P1 Delta & P2 Public SDD)

Nhóm C có thể bắt đầu ngay P1 delta và 5 SDD Public Candidate mà **không cần hỏi lại nội dung đã có**:
1. **Dữ liệu đã chốt, giữ nguyên trong SDD:** Danh tính pháp nhân (`MST: 2400877085`), 3 văn phòng + Maps, 5 đối tác, 4 nhân sự lãnh đạo, 7 nhóm/14 mục con menu, Video Hero 132,13s + 4 chương + màn kết 2 CTA + slogan `"Kết nối việc làm - kiến tạo tương lai"`, bảng so sánh 2 mô hình dịch vụ, khối đồng hành người lao động, và toàn bộ cấu trúc trường F01–F06.
2. **Đề xuất copy sẵn sàng đưa vào SDD để PO duyệt từng mục (`COPY-CANDIDATE.md`):**
   - Chuẩn hóa thương hiệu `Minh Đức Vina` trên tiêu đề chính và 5 ngôn ngữ (`DLT-05`).
   - Dọn bỏ khóa HR2B cũ trong `common.json` và dead export `assets` trong `src/pages/info/data.ts` (`DLT-02`).
   - Tinh gọn copy Trang chủ (CMS Block 1), 5 Dịch vụ (CMS Block 2) và rút gọn nhãn minh họa lặp trên `/education` (`DLT-07`).
   - Đồng bộ địa danh mẫu `MD006` (`DLT-06`).
3. **Ranh giới thiết kế:** Không biến 4 ảnh lãnh đạo tạm trích video hay 4 chỉ số mẫu thành blocker thiết kế; bảo toàn khung crop `4:5` (`object-position: 50% 20%`) cho chân dung và không ép ảnh dọc `contact-team.webp` (`3:4`) vào khung ngang thấp.

### 3.2. Đầu vào cho Nhóm H (Independent QA — H1 trên R2 & H2 sau CMS)

1. **H1 (QA R2 trên `0bee09bf`):**
   - Xác nhận `0` tham chiếu `minhduccorp.com.vn` và `0` ảnh HR2B render trên giao diện public (lưu ý `src/pages/info/data.ts` còn dead export `assets` và `src/i18n-catalogs/common.json` còn 1 khóa cũ có chữ `HR2B`).
   - Kiểm tra 4 ảnh chân dung `leader-*.webp` không bị cắt đỉnh đầu trên desktop/mobile; ảnh `contact-team.webp` không méo tỷ lệ.
   - Kiểm tra độ phủ 5 locale (`1.801` khóa, `0` khóa thiếu) và ghi nhận lệch thuật ngữ thương hiệu ở `zh/ko/ja` như finding P1 (không chặn R2 baseline).
2. **H2 (QA CMS sau tích hợp):**
   - Xác minh Media Picker hiển thị đúng **25 ảnh (`21 ảnh thật + 4 ảnh ý niệm có nhãn`)**, **0/27 ảnh HR2B** xuất hiện trong picker (`AC-CMS-06`, `DEC-CMS-06`).
   - Xác minh `F06` bị chặn kèm thông báo rõ khi chương trình tuyển sinh đóng ở mọi đường vào, trong khi `F05` vẫn gửi tư vấn bình thường và không đổi cấu trúc trường (`AC-CMS-05`, `DEC-CMS-11`).
   - Xác minh `lang="vi"` cố định trên `/admin-demo` và khôi phục đúng locale khi quay lại public (`AC-CMS-16`, `DEC-CMS-02`).

### 3.3. Lưu ý tích hợp cho Nhóm D / E / F (CMS W1 & Modules)

- **Nhóm D & E (`CMS-P04` Media Picker):** `public/assets/editorial/business-team.webp` (`960×780`) và `public/assets/editorial/admissions-seminar.webp` (`960×788`) hiện **chưa có trong `src/media-manifest.json`**. Cần đăng ký 2 ảnh này vào catalog Media Picker của CMS với nhãn **`Ảnh ý niệm minh họa`** để đủ đúng `21 ảnh thật + 4 ảnh ý niệm = 25 ảnh` theo `DEC-CMS-06`.
- **Nhóm D (Shared i18n):** Khi sinh lại locale ở checkpoint tích hợp, cân nhắc gộp việc xóa khóa HR2B cũ trong `common.json` (khi được phép theo ownership).
- **Nhóm F (`CMS-P03`):** Dùng copy thông báo chặn F06 trong `COPY-CANDIDATE.md` §2 để khớp `DEC-CMS-11`, không thay đổi danh sách trường F05/F06.
