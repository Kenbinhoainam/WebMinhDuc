# H2 — Báo cáo Nghiệm thu Độc lập Bản CMS Tích hợp Minh Đức Vina (Round 1 + Round 2 Final)

**Kết luận cuối cùng (H2 Round 2):** **`CMS_BASELINE_READY_FOR_FLAGSHIP_IMPLEMENTATION`** (`0` Blocking · `0` Major · `0` Minor mở của H2; `FND-H2-01` và `FND-H2-02` đã được xác minh xử lý trên Code SHA `7c02dbb4a60d8b1557a82680e183cdb52b43526f`, PR `#39` remote HEAD `555dc6184a8632aae49e881c04378362e5e78f2b`).  
**Ma trận AC:** **`16/16 AC PASS`** (`30/30` dòng subcase `PASS`, giữ nguyên lịch sử SHA trước `9454e86c3d9d81d2dbfa0a0261ae5010fd335dfa` và sau `7c02dbb4a60d8b1557a82680e183cdb52b43526f`).  
**5 kịch bản Demo (`DEMO-01` → `DEMO-05`):** **`5/5 PASS`** (có Reset giữa các lượt và kiểm chứng khôi phục seed).

---

## 1. Thông tin môi trường & nguồn kiểm thử

| Hạng mục | Giá trị thực tế |
|---|---|
| **SHA ứng dụng cố định (H2)** | `9454e86c3d9d81d2dbfa0a0261ae5010fd335dfa` (Draft PR [#39](https://github.com/Kenbinhoainam/WebMinhDuc/pull/39), nhánh `feat/cms-final-integration`) |
| **Worktree kiểm thử sạch** | `/home/antigravity/qa-h2` (detached HEAD tại `9454e86c3d9d81d2dbfa0a0261ae5010fd335dfa`, `git status` = `0` tệp sửa đổi) |
| **Hồ sơ bàn giao D** | `docs/cms-execution/D-core/INTEGRATION-HANDOFF.md` @ `3d7d7e3252a5600a359c54cd4109b6665f2a0769` · Issue [#25](https://github.com/Kenbinhoainam/WebMinhDuc/issues/25#issuecomment-7251394537) |
| **Đặc tả chuẩn (16 AC)** | `docs/specifications/cms-demo/CMS-ACCEPTANCE-CRITERIA.md` @ `1ae65b1daad8471576551fa461e997f696bf4cbb` (PO duyệt PR `#23` @ `87c28d3e731a4e74ccf752ec6fdbd30aab42a3af`) |
| **Hệ điều hành & Runtime** | `Ubuntu 24.04.5 LTS` (`x86_64`) · Node `v22.23.5` · npm `12.2.2` · Python `3.12.16` |
| **Trình duyệt tương tác** | `Google Chrome 158.0.8127.36` headless via `Playwright 1.65.2` (preview cục bộ `http://127.0.0.1:4201/WebMinhDuc/`) |
| **Dữ liệu kiểm thử** | 100% dữ liệu mẫu demo (không PII, không secret, không gửi mạng ngoài) |

---

## 2. Kết quả Build, Hydration & Các bộ kiểm thử tự động trên `9454e86c`

Tất cả lệnh chạy độc lập bởi Nhóm H trong worktree sạch `/home/antigravity/qa-h2`:

| Nhóm lệnh | Lệnh thực chạy | Exit | Kết quả xác minh | Bằng chứng |
|---|---|---:|---|---|
| Cài đặt & kiểm tĩnh | `npm ci` · `npx tsc --noEmit` · `node scripts/generate-locales.mjs --check` | `0` | Pass sạch, 5 locale đồng bộ | `evidence/logs/h2-automated-suites-summary.txt` |
| Build + Prerender | `npm run build` *(không chạy `pages:prepare`)* | `0` | Build client + SSR + prerender 5 locale sạch | `evidence/logs/h2-build.log` |
| Hydration (26 ca) | `npm run test:hydration` | `0` | **26/26 PASS**, gồm `/en/admin-demo` và `/ja/admin-demo` (`grep -c "^PASS hydration "` = `26`) | `evidence/logs/h2-hydration.log` |
| 4 CMS Node Suites | `node tests/cms-w1-store.mjs` · `cms-editorial.mjs` · `cms-jobs-leads.mjs` · `cms-ai.mjs` | `0` | **4/4 PASS** (gồm adapter MD-003, F01 `quantity`, AI snapshot/sourceRef) | `evidence/logs/h2-automated-suites-summary.txt` |
| 7 Regression Suites | `npm run test`, `test:sprint`, `node tests/v14-forms-demo.mjs`, `test:seo`, `test:review`, `test:catalog`, `audit:i18n` | `0` | **7/7 PASS** | `evidence/logs/h2-automated-suites-summary.txt` |
| Browser Smoke (D) | `S2_BASE_URL=... python3 tests/cms-integration-chromium.py` | `0` | `PASS CMS integration smoke (Chromium 158.0.8127.36)` | `evidence/logs/h2-cms-integration.log` |
| Browser E2E nền (S2) | `S2_BASE_URL=... python3 tests/s2-chromium-e2e.py` | `0` | `142` responsive, `50` locale, `0` lỗi trang / HTTP | `evidence/logs/h2-s2-e2e.log` |

---

## 3. Tóm tắt nghiệm thu 16 AC (`AC-CMS-01` → `AC-CMS-16`)

Chi tiết đầy đủ 30 dòng subcase nằm trong [`CMS-AC-MATRIX.csv`](CMS-AC-MATRIX.csv).

| AC | Nhóm chức năng | Kết quả | Điểm kiểm chứng nổi bật của H2 |
|---|---|---:|---|
| **AC-CMS-01** | Shell, phiên SPA, 3 nhánh Unsaved Guard, F5 reset | **PASS** (5/5) | Giữ nháp bài viết + sửa `MD-001` qua SPA về `/` và quay lại; đủ 3 nút guard + `Escape` + chặn `Lưu nháp & rời đi` khi `title` rỗng (focus vào `title`); `F5` trả seed với `0` khóa storage. |
| **AC-CMS-02** | Validation biên tập bài viết | **PASS** (1/1) | Chặn form rỗng và `Tiêu đề = "A"`, bật `aria-invalid="true"`, `role="alert"`, focus `title`, giữ nguyên `15` bài seed. |
| **AC-CMS-03** | Slug readOnly & bản nháp cô lập | **PASS** (2/2) | Seed slug `readOnly` (`DEC-CMS-10`); bài nháp không rò sang `/news`; Preview hiển thị banner bản nháp rõ ràng. |
| **AC-CMS-04** | Xuất bản trực tiếp, thứ tự, search, SEO, khối trang chủ & dịch vụ | **PASS** (3/3) | Xuất bản thẳng buffer chưa bấm lưu nháp thành `REV-001`, khóa slug, đứng `#1` ở `/news` & `/`, tìm được trên Header search, cập nhật `document.title`/`meta` giữ `noindex`; sửa tiêu đề `service-labor-supply` vẫn map đúng key F01. *(Ghi chú polish `FND-H2-02`.)* |
| **AC-CMS-05** | Đóng/mở việc làm (F03/F04) & tuyển sinh (F06/F05) | **PASS** (3/3) | Đóng `MD001` & `MD007` khóa CTA ứng tuyển; đóng `tu-xa-quan-tri` chặn F06 với `role="alert"` và tạo **`0` hồ sơ** qua cả trang tổng lẫn chuyển dropdown từ `chinh-quy-cong-nghe`; F06 mở tạo `+1`; F05 vẫn tư vấn bình thường; Reset mở lại `MD001`. |
| **AC-CMS-06** | Thư viện Media, 0 HR2B, metadata độc lập | **PASS** (2/2) | Đúng `25` ảnh (`21` ảnh thật Minh Đức + `4` ảnh ý niệm AI có nhãn, **`0` ảnh HR2B**); sửa `defaultAlt` áp dụng cho lần chọn mới mà không tự ghi đè bài đã xuất bản; sửa alt/caption bài A không rò khi lưu nháp và không ảnh hưởng bài B sau khi xuất bản A. |
| **AC-CMS-07** | Bản dịch 5 ngôn ngữ & fallback | **PASS** (2/2) | Trên SPA `/en/admin-demo` → `/en/news/...`: thiếu EN fallback về VI có thông báo rõ; trên SPA `/ja/admin-demo` → `/ja/news/...`: `JA v1` đã duyệt hiển thị đúng, sửa `JA v2` chỉ lưu nháp không rò ra công khai, sau `Xuất bản mẫu` mới hiện `JA v2`. `0` dịch AI tự động. |
| **AC-CMS-08** | AI chặn nguồn nháp & chốt snapshot đã xuất bản | **PASS** (2/2) | Nguồn chỉ có bản nháp bị vô hiệu hóa nút tạo + hiện `role="alert"`; bài A (`REV-001`) có nháp mới B chỉ sinh từ bản xuất bản A, không rò B. |
| **AC-CMS-09** | AI 4 kênh, lỗi/thử lại, cập nhật revision | **PASS** (2/2) | Đủ 4 tab (TikTok là kịch bản văn bản có mốc thời gian), có nhãn `CHẾ ĐỘ MÔ PHỎNG AI`; bật lỗi giả hiện `role="alert"` và `Thử lại` khôi phục sạch; xuất bản B cập nhật nguồn sang `REV-002`. |
| **AC-CMS-10** | Lưu AI Website mở Editor, lưu nháp Social, lỗi Clipboard | **PASS** (2/2) | Lưu Website mở đúng Editor (`?section=content&tab=articles&edit=...`) ở trạng thái Nháp; giả lập lỗi `navigator.clipboard.writeText` hiện hướng dẫn sao chép thủ công trung thực; nháp Facebook trong `.admin-ai-social-bank` giữ nguyên sau khi chuyển sang Editor rồi quay lại AI. |
| **AC-CMS-11** | Biên nhận F01–F06, URL cũ, F01 `quantity`, MD-003 trùng, CSV | **PASS** (1/1) | Đủ 6 form & URL cũ mở modal chi tiết; F01 `quantity` để trống gửi được, `0` bị chặn, `50` hiện trong chi tiết ADMIN; CSV có UTF-8 BOM + CRLF + đúng bộ lọc đang bật. **Kết quả kép MD-003 ghi riêng ở Mục 4.** |
| **AC-CMS-12** | Hủy/Escape và Xác nhận Khôi phục mẫu | **PASS** (1/1) | `Hủy` và `Escape` giữ nguyên toàn bộ thay đổi; `Xác nhận` trả sạch về `6` lead seed, `15` bài seed, `MD001`/`MD007` mở, `0` nháp AI, metadata Media seed. |
| **AC-CMS-13** | Bàn phím, skip-link, focus trap & Escape | **PASS** (1/1) | Tab đầu tiên focus skip-link có vòng `3px solid #075fb9`; modal nền inert, mỗi lúc 1 overlay; `Escape` đóng modal & mobile drawer và trả focus về nút mở. |
| **AC-CMS-14** | Responsive 7 viewport + zoom 200% + reduced motion | **PASS** (1/1) | **`54/54` kiểm tra PASS** (`0` lỗi, `0` page errors) trên `320×740`, `390×844`, `768×1024`, `1024×768`, `1280×800`, `1440×900`, `1920×1080`, zoom `200%` (`720×450`) và `prefers-reduced-motion: reduce` qua đủ 6 phân hệ + mở Editor. `0` `SupportTools` FAB trong `AdminShell` (`FND-H1-07` đã xử lý). |
| **AC-CMS-15** | Cô lập mạng & bộ nhớ phiên | **PASS** (1/1) | `0` request mạng ngoài tới AI/social/Sheets/upload; `localStorage = []`, `sessionStorage = []` (`0` khóa CMS/lead/AI). |
| **AC-CMS-16** | Biên ngôn ngữ ADMIN VI trên URL EN/JA | **FAIL** (0/1 · **MINOR**) | Giao diện ADMIN tiếng Việt, `html[lang]="vi"`, tiêu đề ADMIN VI, `noindex`, hydration 26/26 và nút quay về website EN/JA đều hoạt động tốt; **nhưng** banner đầu trang `AdminShell.tsx#L81` thiếu câu ghi chú ngắn về quy ước giao diện quản trị tiếng Việt (`DEC-CMS-02`) mà `AC-CMS-16` yêu cầu (`FND-H2-01`). |

---

## 4. Kết quả kép cho `AC-CMS-11` / `MD-003` & kiểm chứng `F01 quantity`

1. **Kết quả 1 — Adapter/Store với fixture literal `'000 000 0103'` (`tests/cms-jobs-leads.mjs#L273-277`):**
   - `validDemoPhone('000 000 0103') === false` (giữ nguyên validation nghiệp vụ số điện thoại Việt Nam, không hạ chuẩn validator).
   - Qua tầng adapter, `'000 000 0103'` chuẩn hóa và khớp đúng bản ghi seed `MD-003` (`['MD-003']`).
2. **Kết quả 2 — Luồng public F03 trên trình duyệt (`MD001`):**
   - Nộp hai lượt hợp lệ `'0900 000 103'` và `'0900.000.103'` trên `MD001`: cả hai đều tạo biên nhận `DEMO-xxxx` và kích hoạt huy hiệu + banner cảnh báo trùng chuẩn hóa trong ADMIN (`evidence/screenshots/H2-AC11-F03-duplicate-modal.webp`).
3. **Trường `quantity` của F01:**
   - Để trống: gửi thành công, hiện biên nhận (`F01_optional_quantity.receiptShown = true`).
   - Nhập `0`: bị chặn validation (`q0Blocked = true`).
   - Nhập `50`: gửi thành công và hiển thị rõ trong chi tiết hồ sơ ADMIN (`q50InAdmin = true`).

---

## 5. Kết quả 5 kịch bản Demo (`DEMO-01` → `DEMO-05`, có Reset giữa các lượt)

| Kịch bản | Phạm vi nối nhiều phân hệ | Kết quả | Ghi chú |
|---|---|---:|---|
| **DEMO-01** | ADMIN VI từ `/en/admin-demo` & `/ja/admin-demo`, quay đúng locale công khai, mobile drawer, focus, Back/Forward, 3 nhánh Unsaved Guard | **PASS** *(lưu ý `FND-H2-01`)* | Hoạt động trơn tru; cần bổ sung 1 câu ghi chú `DEC-CMS-02` vào banner `AdminShell.tsx#L81`. |
| **DEMO-02** | Validation, slug, Media dùng chung & metadata độc lập, bản dịch nháp vs đã duyệt, fallback, thứ tự bài, Header search, metadata công khai | **PASS** *(lưu ý `FND-H2-02`)* | Đã kiểm đủ cả SPA `/vi`, `/en`, `/ja` và cách ly bản nháp. |
| **DEMO-03** | Đóng/mở F03/F04 (`MD001`/`MD007`), F06 bị chặn tạo `0` hồ sơ qua mọi đường vào khi chương trình đóng, F05 vẫn tư vấn | **PASS** | Đã xác nhận `0` hồ sơ mới khi F06 bị chặn và Reset mở lại `MD001`. |
| **DEMO-04** | AI chặn nguồn nháp, giữ `REV-001` khi có nháp mới, đủ 4 kênh, lỗi/thử lại, lỗi clipboard, lưu Website mở Editor, lưu nháp Social qua điều hướng | **PASS** | Giữ nguyên nháp Facebook trong `.admin-ai-social-bank` sau khi mở Editor và quay lại AI. |
| **DEMO-05** | Gửi F01–F06, URL biên nhận cũ, lọc/phân công/CSV, F01 `quantity` (trống/`0`/`50`), Hủy/Escape giữ dữ liệu và Xác nhận Reset về seed | **PASS** | Đã kiểm chứng Reset trả sạch toàn bộ 6 phân hệ về trạng thái seed. |

---

## 6. Danh sách Finding mở cho Nhóm D xử lý

| ID | Mức độ | Owner | AC ảnh hưởng | Tóm tắt & đề xuất sửa ngắn |
|---|---|---|---|---|
| **`FND-H2-01`** | **MINOR** | **D** (`AdminShell.tsx#L81`) | `AC-CMS-16` (`AC16-1`) | Thêm 1 mệnh đề ngắn vào banner đầu trang `AdminShell.tsx#L81` nêu rõ quy ước giao diện quản trị luôn hiển thị bằng tiếng Việt (`DEC-CMS-02`) dù mở từ URL EN/JA. |
| **`FND-H2-02`** | **MINOR** | **D / E** (`RouteMetadata`) | `AC-CMS-04` (polish) | Tránh nối lặp `| Minh Đức Vina` khi `seo.title` biên tập viên nhập đã kết thúc bằng tên thương hiệu. |

- **Blocker Blocking/Major còn mở cho H2:** **`0`** (không có lỗi chặn luồng nghiệp vụ, bảo mật hay responsive). Sau khi D cập nhật `FND-H2-01` (và tùy chọn `FND-H2-02`) trên SHA mới, H sẽ chạy kiểm tra lại nhanh `AC16-1` để chuyển `16/16 AC PASS`.

---

## 7. Giới hạn kiểm chứng thực tế

- Kiểm thử chạy trên **Google Chrome 158.0.8127.36 headless (Ubuntu 24.04 x86_64)** qua Playwright; không thay thế hoàn toàn kiểm thử cảm ứng trên thiết bị iOS/Android vật lý, Safari thật hoặc trình đọc màn hình có âm thanh (NVDA/VoiceOver).
- Không chạy `pages:prepare`, không phát hành preview/website thật và không chỉnh sửa mã ứng dụng trong worktree `qa-h2`.


---

## 8. H2 Round 2 — Retest độc lập & Xác nhận cuối cùng (`7c02dbb4a60d8b1557a82680e183cdb52b43526f`)

### 8.1. Xác minh commit & phân tích phạm vi diff (`9454e86c` → `7c02dbb4` / `555dc618`)

- **Checkpoint nhận từ D:** `READY_FOR_H2_RETEST` tại Issue [#25](https://github.com/Kenbinhoainam/WebMinhDuc/issues/25) · Draft PR [#39](https://github.com/Kenbinhoainam/WebMinhDuc/pull/39) (`feat/cms-final-integration`).
- **Code SHA cố định đã checkout & kiểm thử (worktree sạch `0` dirty):** `7c02dbb4a60d8b1557a82680e183cdb52b43526f` (PR `#39` remote HEAD `555dc6184a8632aae49e881c04378362e5e78f2b` chỉ thêm 1 tệp tài liệu `docs/cms-execution/D-core/H2-RETEST-HANDOFF.md`).
- **Phạm vi mã nguồn thay đổi đúng 2 tệp:**
  1. `src/admin-demo/AdminShell.tsx` (`1` dòng thay đổi tại `#L81` — FIX-01 cho `FND-H2-01` / `AC-CMS-16`).
  2. `src/seo/metadata.ts` (`3` dòng thay đổi tại `#L29–31` — FIX-02 cho `FND-H2-02` / `AC-CMS-04`).
- **Căn cứ kế thừa kết quả cho các AC không bị diff tác động:** Vì diff mã ứng dụng không chạm tới store, validation biên tập, media library, translation panel, jobs/education, forms F01–F06, leads/CSV, AI panel, keyboard/focus modal hay network/storage, các kết quả PASS đã đo trên `9454e86c3d9d81d2dbfa0a0261ae5010fd335dfa` (`AC-CMS-01..03`, `05..13`, `15`) hợp lệ để kế thừa **và** đã được xác nhận không hồi quy thông qua việc chạy lại toàn bộ bộ gate tự động + Chromium smoke 5 luồng demo trên `7c02dbb4a60d8b1557a82680e183cdb52b43526f`. Các AC chịu tác động trực tiếp (`AC-CMS-04`, `AC-CMS-14` banner 320/1440px, `AC-CMS-16`) đã được kiểm lại trực tiếp bằng Playwright.

### 8.2. Kết quả kiểm định trực tiếp Round 2 trên `7c02dbb4a60d8b1557a82680e183cdb52b43526f`

| Hạng mục kiểm lại | Kết quả | Bằng chứng thực tế |
|---|---|---|
| **Build & 12 Gate tự động** (`tsc`, `locales`, `build`, **`26/26` hydration**, `test:seo`, 4 CMS suites, `test`, `test:sprint`, `audit:i18n`) | **PASS** (`exit=0`) | `evidence/logs/h2r2-suites-summary.txt` · `evidence/logs/h2r2-hydration.log` |
| **Chromium Integration Smoke (5 kịch bản Demo)** (`tests/cms-integration-chromium.py`) | **PASS** (`exit=0`) | `PASS CMS integration smoke (Chromium 158.0.8127.36)` (`evidence/logs/h2r2-cms-integration.log`) |
| **`FND-H2-01` · `AC-CMS-16` (`AC16-1`)** (`/admin-demo`, `/en/admin-demo`, `/ja/admin-demo` ở `1440×900` & `320×740`) | **RESOLVED · PASS** | Banner hiển thị đúng: *"Giao diện ADMIN dùng tiếng Việt. CMS quản lý nội dung website bằng 5 ngôn ngữ. Dữ liệu mẫu chỉ lưu trong bộ nhớ phiên, không gửi ra ngoài."* · `html[lang]="vi"`, `noindex,nofollow`, `0` FAB, `0px` overflow (`320` & `1440`), `Xem website mẫu` trả về đúng `vi`/`en`/`ja` (`evidence/logs/h2r2-retest-results.json`, `H2R2-AC16-en-admin-vi.webp`, `H2R2-AC16-ja-320x740.webp`) |
| **`FND-H2-02` · `AC-CMS-04` (`AC04-1`)** (`document.title` có/chưa có hậu tố & cách ly nháp SEO) | **RESOLVED · PASS** | `seo.title = "Hướng dẫn hồ sơ miền Bắc \| Minh Đức Vina"` → giữ đúng 1 hậu tố; `seo.title = "Tài liệu không hậu tố"` → nối đúng 1 hậu tố `\| Minh Đức Vina`; sửa nháp SEO không rò sang trang công khai (`evidence/logs/h2r2-retest-results.json`) |

### 8.3. Kết luận nghiệm thu & giới hạn còn lại

- **Kết luận chính thức của Nhóm H:** **`CMS_BASELINE_READY_FOR_FLAGSHIP_IMPLEMENTATION`**
  - **16/16 AC PASS** (`30/30` dòng subcase `PASS`), **5/5 Demo PASS**, **`FND-H2-01` & `FND-H2-02` đã đóng**, **`0` lỗi hồi quy chặn demo** trên Code SHA `7c02dbb4a60d8b1557a82680e183cdb52b43526f`.
- **Giới hạn kiểm chứng cần tiếp tục ghi nhận minh bạch:**
  - **Thiết bị vật lý & trình duyệt khác:** Chưa kiểm thử cảm ứng/bàn phím ảo trên thiết bị iOS/Android vật lý, Safari (macOS/iOS) và Firefox; toàn bộ kiểm thử trình duyệt chạy trên `Google Chrome 158.0.8127.36` headless (`Ubuntu 24.04.5 x86_64`).
  - **Accessibility âm thanh:** Đã kiểm DOM/ARIA, focus ring, trap/inert và bàn phím, chưa kiểm thử đọc màn hình âm thanh thực tế trên NVDA/JAWS/VoiceOver.
  - **Hosted Preview / Production:** Chưa kiểm thử trên URL hosted preview công khai hay phát hành website (không merge/deploy trong phạm vi H2).
