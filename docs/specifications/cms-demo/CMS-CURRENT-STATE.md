# CMS-CURRENT-STATE — Đánh giá hiện trạng CMS/ADMIN (P1-CMS)

- **Mã tài liệu:** `MDV2-CMS-P1-v1.0.1-CANDIDATE` *(cập nhật theo review MASTER PR #21 `c1cba2b9`, giữ nguyên baseline mã nguồn PR #19)*
- **Trạng thái:** `CANDIDATE_FOR_PO_APPROVAL` (Tài liệu đánh giá hiện trạng & SDD; **chưa chỉnh sửa mã nguồn**)
- **Ngày lập / cập nhật:** `28/11/2026`
- **Chủ thể doanh nghiệp:** Công ty TNHH Nhân lực Minh Đức Vina (MST `2400877085`; không sử dụng bất kỳ tài sản hay dữ liệu nào từ `minhduccorp.com.vn`)

---

## 1. Xác minh Baseline GitHub & Môi trường thực tế

Đã xác minh trực tiếp qua `gh` CLI và `git` từ remote `https://github.com/Kenbinhoainam/WebMinhDuc` tại thời điểm lập tài liệu (`28/11/2026`):

| Nhánh / PR | Trạng thái GitHub | Base → Head | Commit SHA xác minh trực tiếp | Đối chiếu thông tin nền |
|---|---|---|---|---|
| `prototype` (default branch) | Live branch | — | `19ac2b365f2264399fde4312639127b8de80736f` | Chưa chứa code PR #12 và PR #19 |
| **PR #19** (`feat/mdv2-r2-flagship-redesign`) | `OPEN` (Draft) | `feat/s2-reconcile-and-complete` → `feat/mdv2-r2-flagship-redesign` | **`0bee09bfabafe5e6119906c05156f377eaa70133`** | **Khớp nguyên vẹn** |
| **PR #12** (`feat/s2-reconcile-and-complete`) | `OPEN` (Draft) | `prototype` → `feat/s2-reconcile-and-complete` | **`848458ea60900ceebaa8f131550cbf8d2417f1bc`** | **Khớp nguyên vẹn** |
| **PR #18** (`docs/mdv2-p2-ui-sdd-v2-candidate`) | `OPEN` (Draft) | `prototype` → `docs/mdv2-p2-ui-sdd-v2-candidate` | `89713bb25de5613983184193bf2782299ec870d2` | Design System & UI SDD P2 candidate |
| **PR #17** (`docs/kt-stack-selection-20261128`) | `OPEN` (Draft) | `chore/8-github-control-center` → `docs/kt-stack-selection-20261128` | `cf46bb48fde2ccdb9a98644787f827b8e317e48c` | `ADR-0001` (`KT01–KT06`, Spring Boot) |
| **PR #15** (`docs/mdv2-p1-flagship-ui-audit`) | `OPEN` (Draft) | `prototype` → `docs/mdv2-p1-flagship-ui-audit` | `0185c3face87833d456165ea9c6e4ec5b3b0f11c` | UI/UX Audit P1 (P36 = `/admin-demo`) |
| **PR #9** (`chore/8-github-control-center`) | `OPEN` (Draft) | `prototype` → `chore/8-github-control-center` | `983c90e523d61da3a6eadb34d50dd1894dd2d639` | Governance, `MDV2-REQ-01`, `MDV2-FUNC-01` |
| **Issue #7** | `OPEN` | Theo dõi Sprint 2 (`Draft PR #3`) | — | Vẫn đang mở; không tự đóng |

### Khác biệt quan trọng giữa các nhánh mã nguồn
- **Không dùng `prototype@19ac2b36` làm mốc phân tích CMS:** Nhánh `prototype` và Site preview cũ chưa có các sửa đổi đã làm ở PR #12 (`848458ea`) và PR #19 (`0bee09bf`).
- **Thay đổi đã có trên PR #12 (`848458ea`) so với `prototype` (`19ac2b36`):**
  - `src/AdminDemo.tsx`: đồng bộ `?type=` và `?id=` qua `useSearchParams`; bổ sung hộp thoại xác nhận `Khôi phục mẫu` (`confirmReset`); bổ sung khôi phục focus (`listHeading`, `recordTrigger`, `closeRecord`); bỏ hoàn toàn bộ chọn vai trò cũ (chỉ giữ nhãn tĩnh `ADMIN mô phỏng`); bổ sung trạng thái `Có thay đổi chưa lưu` cho tab CMS; thêm `tabIndex={0}` cho `.admin-table-wrap`.
  - `src/admin-demo-data.ts`: bổ sung chống công thức spreadsheet (`'=`, `'+`, `'-`, `'@`, `\t`, `\r`) + UTF-8 BOM `\ufeff` + CRLF cho `toCsv()`.
  - `src/admin-demo.css`: đảm bảo vùng chạm `min-height: 44px`, `:focus-visible`, lưới bộ lọc 2 cột ở `801px–1023px`.
- **Thay đổi mới bổ sung trên PR #19 (`0bee09bf`) so với PR #12 (`848458ea`):**
  - `src/demo-submissions.ts`: thêm `sampleEdits` + `getSampleEdit(id)` để các chỉnh sửa trên 6 bản ghi mẫu `MD-001`–`MD-006` không bị mất khi rời `/admin-demo` sang trang khác rồi quay lại trong cùng phiên SPA.
  - `src/AdminDemo.tsx`: hợp nhất `getSampleEdit(record.id)` lúc khởi tạo; tách hàm `clearFilters()` và bổ sung nút `Xóa bộ lọc` khi bộ lọc không ra kết quả.
  - `src/admin-demo.css`: xóa khoảng đệm trên thừa (`padding-top: 0`, giải quyết `IMP-03`); thêm `padding-bottom: 84px` để né nút `SupportTools`.
  - `src/editorial-data.ts`: thay 4 ảnh bìa tin tức sang ảnh thật Minh Đức tối ưu WebP (`minhduc-r2/*`, `minhduc-v16/*`).
  - `src/brand-colors.css` & `src/brand-type.css`: chuẩn hóa `--header-height`, `--md-radius-sm/md/lg/pill`, `--md-surface-dark`, `--md-ink-strong`, root `16px` và font fallback CJK (`zh-Hans`, `ko`, `ja`).

> **Khuyến nghị baseline cho đợt triển khai sau khi duyệt:** Mọi nhánh code CMS mẫu trong tương lai **phải xây trên PR #19 (`0bee09bf`) hoặc nhánh kế thừa đã merge của PR #19**, không xây trên `prototype@19ac2b36`.

---

## 2. Phân loại mức độ bằng chứng

Để tránh nhầm lẫn giữa giao diện đã có, tài liệu định hướng và phần chưa kiểm thử, báo cáo phân tách rõ 4 mức bằng chứng:

1. **Đã xác minh từ source (`SOURCE_VERIFIED`):** Đọc trực tiếp tệp trên `origin/feat/mdv2-r2-flagship-redesign` (`0bee09bf`) qua `git show` / `git diff` (bao gồm `src/AdminDemo.tsx`, `src/admin-demo-data.ts`, `src/admin-demo.css`, `src/demo-submissions.ts`, `src/App.tsx`, `src/Header.tsx`, `src/Footer.tsx`, `src/SupportTools.tsx`, `src/Contact.tsx`, `src/Consultation.tsx`, `src/JobsPages.tsx`, `src/CareersSections.tsx`, `src/Education.tsx`, `src/editorial-data.ts`, `src/editorial-content.ts`, `src/EditorialPages.tsx`, `src/HomeEditorial.tsx`, `src/jobs-data.ts`, `src/education-data.ts`, `src/media-manifest.json`, `src/i18n.tsx`, và các tệp `tests/`).
2. **Đã kiểm chứng khi chạy (`RUNTIME_RECORDED` — kế thừa có dẫn nguồn):** Kết quả chạy test tự động và Playwright Chrome được ghi nhận trong mô tả PR #19 (`0bee09bf`) và `QA-RESULTS-ANTIGRAVITY.md` của PR #12 (`848458ea`). **Lưu ý minh bạch:** Phiên lập đặc tả tài liệu lần này **không cài `node_modules` và không chạy lại trình duyệt trực tiếp**; mọi tiêu chí nghiệm thu mới của CMS mẫu đều ghi `Chưa kiểm tra`.
3. **Chỉ được mô tả trong tài liệu (`DOC_ONLY`):** Yêu cầu/kiến trúc đã ghi trong Discovery v0.2 (`docs/sprint-1/`), PR #9 (`MDV2-REQ-01`, `MDV2-FUNC-01`), PR #17 (`ADR-0001`), PR #18 (`MDV2-UI-SDD-v2.0.0-CANDIDATE`), chưa có mã chạy trong prototype.
4. **Chưa đủ bằng chứng (`INSUFFICIENT_EVIDENCE`):** Phần chưa có test tự động bao phủ hoặc chưa đo thực tế (Lighthouse/CWV, thiết bị vật lý thật, screen reader audio, test tự động cho `getSampleEdit()` cross-route và nút `Xóa bộ lọc` mới thêm ở PR #19).

---

## 3. Kiểm tra chi tiết 9 hạng mục hiện trạng (trên PR #19 @ `0bee09bf`)

### 3.1. Route `/admin-demo`, layout, sidebar và điều hướng
- **Route (`SOURCE_VERIFIED`):** `src/App.tsx:87` khai báo `<Route path="/admin-demo" element={<AdminDemo/>}/>` (lazy load dòng 29). Do router bọc `basename` theo locale (`src/main.tsx:19,30`, `src/seo/routes.ts:33`), route được prerender ở cả 5 ngôn ngữ (`/admin-demo`, `/en/admin-demo`, `/zh/admin-demo`, `/ko/admin-demo`, `/ja/admin-demo`).
- **Layout vỏ ngoài (`SOURCE_VERIFIED`):** `/admin-demo` nằm bên trong vỏ website công khai gồm `<Header/>`, `<Footer/>` và `<SupportTools/>` (`src/App.tsx:87`). Không có menu dẫn từ `Header`/`Footer`/`navigation.ts` tới `/admin-demo`; người dùng vào trực tiếp qua URL hoặc qua liên kết biên nhận sau khi gửi biểu mẫu F01–F06.
- **Sidebar & điều hướng nội bộ (`SOURCE_VERIFIED`):** `src/AdminDemo.tsx:62` gồm `<aside className="admin-side">` rộng `230px` trên desktop với liên kết `<Link to="/">` (`MINH ĐỨC WORKSPACE / DEMO`) và **2 nút** điều khiển `#admin-panel` (`aria-pressed`, không phải `role="tab"`):
  1. `Hồ sơ tiếp nhận` (`activeTab === 'queue'`)
  2. `Nội dung website` (`activeTab === 'cms'`)
- **Vai trò (`SOURCE_VERIFIED`):** Chỉ có nhãn tĩnh `<span>ADMIN mô phỏng</span>` (`AdminDemo.tsx:62`). Không có dropdown đổi vai trò (`tests/admin-interaction.mjs:22` kiểm tra `document.querySelector('.admin-top select') === null`). Tuy nhiên các chuỗi dịch vai trò cũ (`"Vai trò minh họa"`, `"Marketing mẫu"`, `"Tuyển dụng mẫu"`) vẫn còn sót trong `src/i18n-catalogs/contact-admin.json:266-289`.
- **Responsive (`SOURCE_VERIFIED`):** `src/admin-demo.css:1-14` có breakpoint `<=450px`, `<=800px`, `801px–1023px`, `>=1024px`; `min-height: 44px` cho `button, select, input`. Giới hạn: trên mobile (`<=800px`), header công khai + thanh sidebar ngang + header `.admin-top` + banner DEMO chồng nhiều tầng trước khi tới dữ liệu chính; nút `SupportTools` cố định góc phải có nguy cơ che vùng thao tác cuối trang (PR #15 `IMP-08`).

### 3.2. Sáu hàng đợi F01–F06
- **Đã có (`SOURCE_VERIFIED`):** `src/admin-demo-data.ts:2-10` định nghĩa đủ 6 nhóm (`F01` Nhu cầu doanh nghiệp, `F02` Liên hệ chung, `F03` Ứng tuyển việc làm, `F04` Tuyển dụng nội bộ, `F05` Tư vấn tuyển sinh, `F06` Hồ sơ tuyển sinh) cùng 6 bản ghi mẫu khởi tạo (`MD-001` đến `MD-006`).
- **Kết nối với biểu mẫu website (`SOURCE_VERIFIED`):** Tất cả 6 biểu mẫu F01–F06 (`src/Contact.tsx:119-123`, `src/JobsPages.tsx:384-387`, `src/Education.tsx:121-122`, `src/Consultation.tsx:109-110`) đều gọi `createDemoSubmission()` tạo mã `DEMO-0001…` đẩy vào `src/demo-submissions.ts`. Ngoại lệ nhỏ: `Consultation.tsx:75-81` không hiển thị link nhảy thẳng tới `/admin-demo` và không ghi ngày/giờ hẹn vào payload ADMIN (bị khóa bởi cổng `P38-F2`).
- **Bốn thẻ KPI (`SOURCE_VERIFIED`):** Hiển thị số đếm theo toàn bộ `records` (`Tổng hồ sơ mẫu`, `Mới`, `Đang xử lý`, `Đã đóng`).

### 3.3. Tìm kiếm, bộ lọc, xem chi tiết, phụ trách, trạng thái và kết quả xử lý
- **Tìm kiếm & lọc (`SOURCE_VERIFIED`):** `AdminDemo.tsx:25-26, 51-58, 65` hỗ trợ tìm theo chuỗi con không phân biệt hoa thường trên `id`, `name`, `phone`, `linkId`, `detail`; lọc theo `Nguồn` (tự sinh từ dữ liệu hiện có), `Phụ trách` (`Chưa phân công`, `Lan (mẫu)`, `Mai (mẫu)`), `Trạng thái` (`Mới`, `Đang xử lý`, `Đã đóng`), và lọc theo tab hàng đợi đồng bộ URL `?type=`. Khi danh sách rỗng có nút `Xóa bộ lọc`.
- **Chi tiết & cập nhật (`SOURCE_VERIFIED`):** Nút `Xem →` (`aria-haspopup="dialog"`) mở `<Modal>` đồng bộ URL `?id=`, hiển thị đủ `fields` thông qua `fieldLabels` (`AdminDemo.tsx:11, 66`), cho đổi trực tiếp `Người phụ trách`, `Trạng thái`, `Kết quả xử lý` và lưu ngay vào `demo-submissions.ts`. Khi mở deep-link `?id=` không tồn tại trong phiên sẽ hiện thông báo `role="status"`: `"Không tìm thấy mã mô phỏng trong phiên này."`
- **Giới hạn nghiệp vụ so với Discovery v0.2 (`DOC_ONLY`):** Hiện dùng 3 trạng thái chung (`Mới`, `Đang xử lý`, `Đã đóng`), chưa tách bộ trạng thái chi tiết theo từng biểu mẫu `H3` (ví dụ F01 có 6 bước, F03 có 7 bước, F06 có 6 bước) và chưa có nhật ký lịch sử đổi người phụ trách/trạng thái (`audit log`).

### 3.4. Cảnh báo hồ sơ F03 trùng theo số điện thoại và việc làm
- **Thuật toán (`SOURCE_VERIFIED`):** `src/admin-demo-data.ts:11-12`:
  - `normalizePhone(phone)` loại bỏ toàn bộ ký tự không phải chữ số (`/\D/g`).
  - `duplicates(records, record)` chỉ so khớp khi `record.type === 'F03' && r.type === 'F03' && r.id !== record.id && r.linkId === record.linkId && normalizePhone(r.phone) === normalizePhone(record.phone)`.
- **Hành vi UI (`SOURCE_VERIFIED`):** Hiển thị banner cảnh báo vàng `.admin-warning` bên trong modal chi tiết (`AdminDemo.tsx:66`), ghi rõ các mã trùng và nêu rõ `"Cảnh báo minh họa, không chặn xử lý."`. Kiểm thử đã xác minh F05/F06 cùng số mẫu `0000000105` không kích hoạt cảnh báo này (`tests/admin-demo.mjs`, `tests/admin-interaction.mjs`).
- **Giới hạn:** Không có huy hiệu cảnh báo trùng ngay trên dòng bảng (chỉ thấy khi mở modal chi tiết); chưa có luồng gộp hồ sơ trùng (thuộc mục hoãn chờ chốt `O02`/`O03`).

### 3.5. CSV mẫu và khôi phục dữ liệu
- **Xuất CSV (`SOURCE_VERIFIED`):** `toCsv()` (`src/admin-demo-data.ts:13-21`) xuất đúng **11 cột** (`id, type, name, phone, source, owner, status, result, linkId, received, detail`) theo danh sách `filtered` hiện tại, có UTF-8 BOM (`\ufeff`), xuống dòng CRLF (`\r\n`), trung hòa tiền tố công thức spreadsheet (`=`, `+`, `-`, `@`, `\t`, `\r`), tải tệp tên `minh-duc-du-lieu-mau.csv`. Giới hạn: không xuất cột mở rộng trong `fields` và không có chỉ báo toast sau khi tải.
- **Khôi phục dữ liệu (`SOURCE_VERIFIED`):** Nút `Khôi phục mẫu` mở hộp thoại xác nhận `<Modal title="Khôi phục mẫu">` (`AdminDemo.tsx:67-73`) với nút `Hủy` (giữ nguyên dữ liệu) và `Khôi phục mẫu` (gọi `resetDemoSubmissions()`, khôi phục 6 bản ghi mẫu, xóa bộ lọc/query, đặt lại nội dung CMS cục bộ). Lưu ý nhỏ: bộ đếm `sequence` trong `src/demo-submissions.ts:6` không đặt về `0` sau khi reset (bản ghi gửi tiếp sau reset sẽ tăng tiếp số thứ tự `DEMO-xxxx`).

### 3.6 & 3.7. Tab "Nội dung website", lưu nháp, xuất bản thử và tác động lên website xem trước *(KIỂM TRA TRỌNG TÂM)*
- **Hiện trạng mã nguồn (`SOURCE_VERIFIED` — `src/AdminDemo.tsx:30-35, 65`):**
  - Chỉ có **01 ô `<textarea rows={4}>`** có nhãn `"Thông điệp giới thiệu"` khởi tạo bằng chuỗi cứng `'Cùng Minh Đức kết nối cơ hội và nhân lực.'`.
  - Hai nút `"Lưu bản nháp"` và `"Xuất bản thử"` thực thi **cùng một thao tác gán state cục bộ** `setContent(draft)` và chỉ khác đúng chuỗi nhãn `publication`:
    - `onClick={()=>{setContent(draft);setPublication('Đã lưu bản nháp mẫu')}}`
    - `onClick={()=>{setContent(draft);setPublication('Đã xuất bản mẫu')}}`
- **Kết luận kiểm chứng trọng tâm (`SOURCE_VERIFIED`):**
  - **Nút "Xuất bản thử" KHÔNG làm thay đổi bất kỳ nội dung nào trên website xem trước (`Home`, `EditorialPages`, `JobsPages`, `Education`, `ServicesPages`, `Header`).**
  - Quét `git grep` trên toàn bộ mã nguồn PR #19 xác nhận biến `content`, `draft`, `publication` và chuỗi `'Cùng Minh Đức kết nối cơ hội và nhân lực.'` chỉ tồn tại cục bộ bên trong `src/AdminDemo.tsx`.
  - Không có sự tách biệt giữa phiên bản nháp (`draftVersion`) và phiên bản đang xuất bản (`publishedVersion`).
  - Không thể quản lý danh sách bài viết (15 bài), không chỉnh được việc làm (8 tin `MD001`–`MD008`) hay chương trình tuyển sinh (3 chương trình), không có media picker, không quản lý trạng thái 5 ngôn ngữ, và chưa có Trợ lý AI tạo bản nháp.

### 3.8. Cơ chế lưu trữ khi chuyển trang, tải lại trang hoặc reset
Xác minh trực tiếp từ `src/AdminDemo.tsx:21-31`, `src/demo-submissions.ts:4-20`, `src/i18n.tsx:49`, `src/saved-jobs.ts:12`:

| Loại dữ liệu | Nơi lưu hiện tại | Chuyển trang nội bộ SPA (`/admin-demo` ↔ `/`) | Tải lại trang (`F5`) / Mở tab mới | Đổi ngôn ngữ trên Header (`<a href>`) | Bấm `Khôi phục mẫu` |
|---|---|---|---|---|---|
| Hồ sơ gửi thử mới (`DEMO-xxxx`) | Bộ nhớ module `records` (`demo-submissions.ts`) | **Giữ nguyên** | Mất (về rỗng) | Mất (do `<a href>` tải lại toàn trang) | Xóa sạch |
| Chỉnh sửa trên `MD-001`..`MD-006` | Bộ nhớ module `sampleEdits` (`demo-submissions.ts`, mới ở PR #19) | **Giữ nguyên** | Mất (về mẫu gốc) | Mất | Khôi phục mẫu gốc |
| Tab đang mở (`queue`/`cms`), bộ lọc `search`/`source`/`owner`/`status` | `useState` cục bộ trong `AdminDemo.tsx` | **Mất** (unmount) | Mất | Mất | Xóa bộ lọc |
| Nội dung CMS (`draft`/`content`/`publication`) | `useState` cục bộ trong `AdminDemo.tsx` | **Mất** (unmount) | Mất | Mất | Về chuỗi mặc định |
| Query `?type=` và `?id=` | URL (`useSearchParams`) | Giữ nếu quay lại cùng URL | Giữ URL nhưng `?id=DEMO-...` báo không tìm thấy | Giữ query nhưng mất bản ghi `DEMO-...` | Xóa khỏi URL |
| Việc làm đã lưu (`saved-jobs`) | `localStorage` (`minhduc.saved-jobs.v1`) | Giữ nguyên | Giữ nguyên | Giữ nguyên | Không ảnh hưởng |

### 3.9. Khả năng tái sử dụng component, dữ liệu, style và kiểm thử
- **Tái sử dụng tốt ngay (`SOURCE_VERIFIED`):**
  - `Modal` (`src/shared.tsx`), `demo-submissions.ts`, `admin-demo-data.ts`.
  - Bộ dữ liệu nguồn có sẵn: `src/editorial-data.ts` (15 bài) + `src/editorial-content.ts` (sections), `src/jobs-data.ts` (8 việc làm `MD001`–`MD008`, cờ `internal`, `status: 'active'|'closed'`), `src/education-data.ts` (3 chương trình), `src/pages/info/data.ts` (5 dịch vụ).
  - Kho ảnh thật đã xác minh trong `src/media-manifest.json` & `public/assets/` (**21 ảnh thật Minh Đức**): 3 ảnh hoạt động R2 + 4 ảnh lãnh đạo R2 (`minhduc-r2/`), 6 ảnh v16 (`minhduc-v16/`), 6 ảnh v18 (`minhduc-v18/`), 2 khung phim doanh nghiệp (`minhduc-meeting-10s.webp`, `minhduc-working-60s.webp`); cùng 4 ảnh ý niệm AI/minh họa có gắn nhãn rõ (`industrial-campus.webp`, `learning-space.webp` trong `minhduc-v18/` & `media-manifest.json`; `business-team.webp`, `admissions-seminar.webp` trong `public/assets/editorial/`). *(Tuyệt đối loại trừ 27 mục ảnh mirror HR2B cũ còn nằm trong `media-manifest.json`.)*
  - Token Design System PR #18/PR #19 (`src/brand-colors.css`, `src/brand-type.css`, `lucide-react` đã cài sẵn trong `package.json:30`).
- **Ràng buộc kỹ thuật cần chú ý trước khi mở rộng (`SOURCE_VERIFIED`):**
  1. `src/HomeEditorial.tsx:10-20`, `src/Header.tsx:26-45`, `src/CareersSections.tsx:21-66` tính danh sách bài viết/việc làm **một lần ở top-level khi import module**. Muốn website xem trước cập nhật tức thời sau khi bấm `Xuất bản mẫu`, cần chuyển các phép tính này vào hook đọc từ store bộ nhớ phiên dùng chung (`useSyncExternalStore`).
  2. Prototype chạy SSR prerender (`scripts/prerender.mjs`, `src/entry-server.tsx`). Vì vậy, khi dùng `useSyncExternalStore` cần cung cấp `getServerSnapshot` ổn định/bất biến, dữ liệu seed nhất quán lúc hydrate và không truy cập `window`/`document` trong quá trình prerender.
  3. `src/seo/RouteMetadata.tsx:9-24` hiện thiết lập `document.title`, `meta[name="description"]` và `document.documentElement.lang` hoàn toàn từ `localizedSeo(pathname, locale)` tĩnh. Để đáp ứng SEO runtime cho bài mới/đã sửa (`AC-CMS-04`) và ranh giới `lang="vi"` cho `/admin-demo` (`DEC-CMS-02`), cần nối `RouteMetadata.tsx` với dữ liệu xuất bản mẫu runtime và giữ `noindex`.
  4. `src/Education.tsx:97-152` hiển thị `<select name="program">` chứa đủ 3 chương trình trên cả `/education` lẫn mọi `/education/:slug`, và hàm `submit()` hiện chưa kiểm tra trạng thái đóng của chương trình được chọn. Do đó tính năng tạm đóng tuyển sinh trong `CMS-P03` là hành vi mẫu mới cần chặn ở mọi đường vào F06 (`DEC-CMS-11`).
  5. Mảng `events` (3 sự kiện) đang viết cứng nội tuyến trong `src/EditorialPages.tsx:243-249` và lặp lại trong `src/seo/routes.ts:29` (khuyến nghị chưa đưa sự kiện vào đợt CMS mẫu đầu tiên để giảm rủi ro lệch prerender).
  6. Các test hiện có (`tests/s2-other-pages.mjs:172-193`, `tests/s2-qa-extra.mjs:132-146`, `tests/s2-motion-browser-final.py:198-208`) đang truy vấn DOM cứng vào `.admin-side button` theo chỉ số `0`/`1`, `.admin-cms textarea`, `.admin-cms button` và `.admin-cms p:last-child`; đồng thời `tests/admin-interaction.mjs:22` khóa `.admin-top select === null`. Khi nâng cấp giao diện CMS ở giai đoạn code sau này phải cập nhật test tương ứng có kiểm soát.
  7. **Xung đột đa ngôn ngữ ADMIN (phát hiện từ đối chiếu PR #9 / PR #17 vs PR #15 / PR #18):** Đã ghi nhận và được PO chốt tại `CMS-DECISIONS.md` (`DEC-CMS-02 / DEC-CONFLICT-01`).

---

## 4. Bảng tổng hợp hiện trạng P1-CMS

| Hạng mục | Đã có | Bằng chứng | Giới hạn | Kế thừa thế nào | Cần bổ sung |
|---|---|---|---|---|---|
| **1. Route, Layout & Điều hướng ADMIN** | Route `/admin-demo`, sidebar 2 mục (`Hồ sơ tiếp nhận`, `Nội dung website`), nhãn tĩnh `ADMIN mô phỏng`, xóa khoảng trống đầu trang | `SOURCE_VERIFIED`: `src/App.tsx:87`, `src/AdminDemo.tsx:62`, `src/admin-demo.css:1-14`; `RUNTIME_RECORDED`: PR #19 Chrome check | Dùng chung Header/Footer/SupportTools công khai gây chồng thanh trên mobile và nhiễu ngữ cảnh quản trị; không có trang Tổng quan; tab không lưu vào URL | Giữ route `/admin-demo`, giữ 1 vai trò `ADMIN mô phỏng`, giữ nguyên 44px touch target & focus-visible | Khung quản trị riêng (đã chốt `DEC-CMS-01`), 6 mục điều hướng đồng bộ `?section=`, màn Tổng quan (`CMS-P01`), ranh giới `lang="vi"` (`RouteMetadata.tsx`) |
| **2. Sáu hàng đợi hồ sơ F01–F06** | Đủ 6 nhóm F01–F06, 6 bản ghi mẫu `MD-001..006`, 4 KPI, nhận hồ sơ trực tiếp từ 6 form website (`DEMO-xxxx`) | `SOURCE_VERIFIED`: `src/admin-demo-data.ts:2-10`, `src/demo-submissions.ts:7-10`, `src/Contact.tsx`, `src/JobsPages.tsx`, `src/Education.tsx`; `RUNTIME_RECORDED`: `tests/v14-forms-demo.mjs`, `tests/s2-chromium-e2e.py` | `Consultation.tsx` chưa có link vào `/admin-demo` và chưa gửi giờ hẹn (`P38-F2`); 3 trạng thái chung (giữ cho prototype theo `DEC-CMS-04`, ma trận `H3` áp dụng ở production) | Giữ nguyên 100% cơ chế tiếp nhận `demo-submissions.ts`, giữ URL deep-link `?type=&id=`, giữ 6 hàng đợi | Đưa vào mục `Hồ sơ F01–F06` (`section=leads`), đồng bộ token màu/radius/icon từ Design System PR #18 (`CMS-P05`) |
| **3. Tìm kiếm, bộ lọc & chi tiết hồ sơ** | Tìm kiếm tự do, lọc Nguồn/Phụ trách/Trạng thái, `Xóa bộ lọc`, modal chi tiết hiển thị `fields`, sửa Phụ trách/Trạng thái/Kết quả | `SOURCE_VERIFIED`: `src/AdminDemo.tsx:11,25-26,51-66`; `RUNTIME_RECORDED`: `tests/s2-other-pages.mjs`, `tests/s2-qa-flows.mjs`; `INSUFFICIENT_EVIDENCE`: chưa có test tự động riêng cho `clearFilters()` & `getSampleEdit()` | Sửa xong không có nhật ký lịch sử; bộ lọc mất khi chuyển route SPA | Kế thừa toàn bộ bộ lọc, `fieldLabels`, modal chi tiết và lưu sửa qua `updateDemoSubmission()` | Chuẩn hóa khoảng cách/độ tương phản bảng và badge trạng thái theo Design System; bổ sung test tự động cho `clearFilters()` và persisted edits |
| **4. Cảnh báo trùng F03** | Chuẩn hóa chữ số điện thoại + khớp `linkId` cho `F03`; hiện banner vàng `.admin-warning` không chặn thao tác | `SOURCE_VERIFIED`: `src/admin-demo-data.ts:11-12`, `src/AdminDemo.tsx:66`; `RUNTIME_RECORDED`: `tests/admin-demo.mjs`, `tests/s2-qa-extra.mjs` | Chỉ thấy khi mở modal chi tiết, chưa hiện huy hiệu ở dòng bảng; chưa có gộp trùng (hoãn `O02`/`O03`) | Giữ nguyên thuật toán `normalizePhone` + `duplicates` | Thêm huy hiệu cảnh báo trùng nhỏ trên hàng bảng F03 và thẻ tổng quan "Cần kiểm tra" (chỉ cảnh báo, không tự gộp) |
| **5. CSV mẫu & Khôi phục mẫu** | Xuất CSV đúng danh sách đã lọc, UTF-8 BOM, CRLF, chống formula injection; Reset có modal xác nhận Hủy/Khôi phục | `SOURCE_VERIFIED`: `src/admin-demo-data.ts:13-21`, `src/AdminDemo.tsx:60-61,67-73`; `RUNTIME_RECORDED`: `tests/s2-other-pages.mjs`, `tests/s2-qa-extra.mjs` | CSV chưa xuất `fields`; reset không đặt lại `sequence`; reset hiện chỉ dọn `demo-submissions` và 1 biến `draft` cục bộ | Giữ nguyên `toCsv()` và modal xác nhận Reset | Mở rộng `Reset` để khôi phục đồng bộ toàn bộ `cms-demo-store` (bài viết, việc làm, tuyển sinh, media metadata, bản dịch, nháp AI) + thông báo trạng thái rõ |
| **6. Tab "Nội dung website" & Xuất bản thử** | 01 ô textarea `"Thông điệp giới thiệu"`, 2 nút `Lưu bản nháp` / `Xuất bản thử`, nhãn `Có thay đổi chưa lưu` | `SOURCE_VERIFIED`: `src/AdminDemo.tsx:30-35,65`; `RUNTIME_RECORDED`: `tests/s2-other-pages.mjs:172-193` | **Chỉ đổi nhãn state cục bộ; "Xuất bản thử" KHÔNG thay đổi website xem trước; mất ngay khi rời `/admin-demo`**; chưa tách bản nháp vs bản đã xuất bản | Kế thừa khối `Thông điệp giới thiệu trang chủ` như một trong các khối nội dung mẫu | Xây dựng `CMS-P02`: 15 bài + tạo mới, 2 khối trang, tách `draftVersion`/`publishedVersion` (`revisionId`), xuất bản đúng nội dung đang thấy, khóa slug seed (`DEC-CMS-10`), thứ tự bài mới xác định, guard chưa lưu |
| **7. Quản lý Việc làm & Tuyển sinh trong CMS** | **Chưa có** trong `/admin-demo` (chỉ có dữ liệu tĩnh `jobs-data.ts`, `education-data.ts` và trang công khai) | `SOURCE_VERIFIED`: `src/jobs-data.ts`, `src/JobsPages.tsx`, `src/education-data.ts`, `src/Education.tsx:97-152` | Không chỉnh được tin/chương trình từ ADMIN; `Education.tsx` chưa kiểm tra trạng thái đóng của chương trình được chọn khi gửi F06 | Kế thừa 8 tin `MD001–MD008` (F03/F04) và 3 chương trình (F05/F06); giữ nguyên khóa `id`/`slug` & cấu trúc trường F03–F06 | Bổ sung `CMS-P03`: danh sách + trình sửa đại diện có `draftVersion`/`publishedVersion`, chuyển trạng thái `Đang tuyển/Đã đóng` (F03 & F04) và hành vi mẫu `Tạm đóng đăng ký` chặn F06 theo chương trình được chọn ở mọi đường vào (`DEC-CMS-11`) |
| **8. Media & Bản dịch 5 ngôn ngữ** | **Chưa có** trong `/admin-demo`; có sẵn kho ảnh thật WebP trong `media-manifest.json` và pipeline i18n 5 ngôn ngữ cho trang công khai | `SOURCE_VERIFIED`: `src/media-manifest.json`, `public/assets/minhduc-r2|v16|v18`, `src/i18n-runtime/catalog.ts`; `DOC_ONLY`: `L1–L4` (`MDV2-LNG-001/002`) | Còn 27 mục mirror HR2B trong `media-manifest.json`; chưa quản lý alt/caption theo phiên bản hay tách bản dịch nháp vs xuất bản | Kế thừa bộ ảnh thật đã audit (21 ảnh) + 4 ảnh ý niệm có nhãn; giữ tiếng Việt là nguồn gốc | Bổ sung `CMS-P04`: bộ chọn Media (lọc bỏ 27 ảnh HR2B), alt/caption lưu riêng từng snapshot bài viết, panel `Ngôn ngữ (5)` gắn theo `draftVersion`/`publishedVersion` và fallback VI có nhãn |
| **9. Trợ lý nội dung AI mẫu** | **Chưa có** trong mã nguồn | `SOURCE_VERIFIED`: không tồn tại trong `src/`; **Hạng mục mở rộng đã được PO chọn** (prototype mô phỏng, production tích hợp API thật sau khi duyệt tương ứng; khác các tính năng chưa chọn như tự đăng MXH/sinh video/dịch AI) | Chưa có luồng mô phỏng tạo bản nháp 4 kênh từ snapshot đã xuất bản | Tận dụng snapshot `publishedVersion` (`REV-SEED`/`REV-xxx`) từ `CMS-P02` & `CMS-P03` và thông tin pháp nhân từ `src/company.ts` | Bổ sung `CMS-P06`: AI chỉ đọc `publishedVersion` (`DEC-CMS-09`), chặn nguồn chỉ có nháp, tạo nháp mô phỏng 4 kênh (Website, Facebook, Zalo, kịch bản TikTok), chống bịa đặt, truy vết `sourceRef` có `revisionId`, sửa tay, lưu nháp CMS hoặc sao chép có phản hồi thực |
| **10. Lưu trữ phiên & Khả năng tái sử dụng** | `demo-submissions.ts` giữ hồ sơ + `sampleEdits` trong phiên SPA; không dùng backend hay lưu PII lên trình duyệt | `SOURCE_VERIFIED`: `src/demo-submissions.ts:1-20`, `src/HomeEditorial.tsx:10-20`, `src/Header.tsx:26-45`, `src/seo/RouteMetadata.tsx:9-24` | Dữ liệu CMS mất khi chuyển trang; một số trang và `RouteMetadata` đọc mảng/metadata tĩnh | Kế thừa triết lý bộ nhớ phiên (ephemeral in-memory) của `demo-submissions.ts` | Tạo `cms-demo-store` bộ nhớ phiên (`useSyncExternalStore` tương thích SSR prerender) nối với các trang xem trước + `RouteMetadata.tsx`, giữ `noindex` và reset đồng bộ |

---

## 5. Kết luận P1-CMS & Điểm chuyển sang P2-CMS

1. **Phần đã vững và phải bảo toàn nguyên vẹn:** Hàng đợi F01–F06, luồng gửi form → nhận `DEMO-xxxx` → mở chi tiết trong `/admin-demo`, cảnh báo trùng F03, xuất CSV an toàn, xác nhận Reset và vai trò duy nhất `ADMIN mô phỏng`.
2. **Khoảng trống lớn nhất cần đóng bằng CMS mẫu:** Tab `"Nội dung website"` hiện chỉ là một ô text cục bộ mang tính minh họa nhãn trạng thái, **không chứng minh được cho khách hàng** quy trình quản trị bài viết/việc làm/tuyển sinh/ảnh/5 ngôn ngữ, **không phản ánh kết quả xuất bản lên website xem trước**, và **chưa có Trợ lý AI tạo bản nháp 4 kênh có kiểm soát**.
3. **Ba quyết định trọng tâm đã được PO chốt (`28/11/2026`):** Dùng khung quản trị riêng (`DEC-CMS-01`), giao diện ADMIN chỉ tiếng Việt (`DEC-CMS-02`), và giữ 3 trạng thái hồ sơ thống nhất cho prototype / áp dụng ma trận `H3` cho production (`DEC-CMS-04`). Các đề xuất phạm vi/thiết kế còn lại (`DEC-CMS-03`, `05`, `06`, `07`, `08`, `09`, `10`, `11`) được tổng hợp rõ để PO duyệt trong [CMS-DEMO-SPEC.md](CMS-DEMO-SPEC.md) và [CMS-DECISIONS.md](CMS-DECISIONS.md).
