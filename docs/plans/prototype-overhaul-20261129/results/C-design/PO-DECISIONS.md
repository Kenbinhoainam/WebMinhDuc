# PO DECISIONS — Ghi nhận Phê duyệt Có Điều kiện (`DEC-PUB-01` → `DEC-PUB-05`)

- **Nhóm cập nhật:** Group C (`Refs #24`).
- **Trạng thái hiệu lực:** **`CONDITIONAL APPROVAL (PHÊ DUYỆT CÓ ĐIỀU KIỆN)`** — PO đã phê duyệt có điều kiện toàn bộ 5 dòng `DEC-PUB-01` → `DEC-PUB-05`. Phê duyệt **chính thức có hiệu lực sau khi Group H xác nhận toàn bộ `REV-C-01` → `REV-C-07` đã được xử lý đầy đủ tại H1.5 Round 2**.
- **Nguyên tắc:** Không yêu cầu PO duyệt lại các lựa chọn đã chốt bên dưới; không tự đánh dấu H1.5 Round 2 Pass; không mở lại CMS-P01–P06, DEC-CMS-01–11, Discovery hay stack. Luồng CMS (D/E/F/G) tiếp tục độc lập không bị chặn.

---

## 1. Bảng ghi nhận 5 Quyết định PO (Conditional Approval)

| Mã quyết định / SPEC | Trạng thái PO | Phương án PO đã chốt | Điều kiện hiệu lực (H1.5 Round 2) | Tác động, Effort & Thứ tự phối hợp CMS |
|---|---|---|---|---|
| **`DEC-PUB-01`**<br>([`SPEC-PUB-01`](P2-PUBLIC-SDD-CANDIDATE.md#spec-pub-01--hero-màn-kết-header-overlay--vùng-an-toàn-submenu-trên-trang-chủ-)) | **`CONDITIONAL APPROVAL`** | **Approve `OPT-01A`.** Giữ video `16:9` và nền đặc xanh navy theo v16; sửa tấm đệm sáng logo `.brand` (`104×60px`), ghép multi-layer top-veil trên `.hero-brand-finish::after` và áp dụng safe-zone submenu (`align-content: start; padding-top: clamp(324px, 37svh, 360px)` tại `>=1440px`). | Chờ H xác nhận đã xử lý `REV-C-02` (toán học safe-zone `1440×900`) & `REV-C-06` (ghép 2 lớp gradient `::after`). | `0.5–1 ngày` · Chỉ CSS (`hero-media.css`, `sprint-navigation.css` rà soát với **D**) · Không chặn CMS. |
| **`DEC-PUB-02`**<br>([`SPEC-PUB-02`](P2-PUBLIC-SDD-CANDIDATE.md#spec-pub-02--chuyển-đổi-dịch-vụ-b2b-so-sánh-mô-hình-trên-mobile-services--thống-nhất-1-luồng-f01-servicesslug)) | **`CONDITIONAL APPROVAL`** | **Approve `OPT-02A` + `CNT-021..025`.** Mobile `<768px` dùng thẻ xếp cặp theo tiêu chí (`0` cuộn ngang); giữ **1 form F01 inline duy nhất** (`#service-inquiry`) cuối trang chi tiết 4 dịch vụ B2B; giữ rẽ nhánh `/services/college-admissions` sang `/education?form=F05|F06#dang-ky`. | Chờ H xác nhận đã bổ sung dòng hồi quy `college-admissions` trong `AC-PUB-07` (`REV-C-06`). | `1–1.5 ngày` · Xếp sau CMS **E (W2A)** trên `ServicesPages.tsx`, phối hợp **D + E** trên `data.ts` & catalog; giữ CMS Block 2 `service-<slug>`. |
| **`DEC-PUB-03`**<br>([`SPEC-PUB-03`](P2-PUBLIC-SDD-CANDIDATE.md#spec-pub-03--phễu-việc-làm-b2c--f03-jobs-jobsslug-saved-jobs--nhịp-đọc-trang-chủ-)) | **`CONDITIONAL APPROVAL`** | **Approve Core + `OPT-03A` + `OPT-03B`.** Kế thừa chip lọc `44px` & `role="status"` của R2; thêm gợi ý SĐT VN trên F03, nút Hotline trong `<EmptyJobs>`, badge ngữ nghĩa & đồng bộ tin đóng F03/F04; bật toast lưu việc góc dưới trái (`T22`); **đồng bộ cả `MD002` (PO bổ sung) và `MD006` sang `"Bắc Ninh (Bắc Giang cũ)"`** (giữ nguyên 2 slug); rút gọn nhịp dọc `/` giữ đủ 7 section `Home.tsx` + `Footer`. | Chờ H xác nhận đã xử lý `REV-C-01` (phạm vi `MD002` + `MD006` & cập nhật test/4 locale), `REV-C-05` (phối hợp **D + F** trên `jobs-data.ts`) & `REV-C-07` (nhãn nút `"Xem hồ sơ mẫu"`). | `1.5–2 ngày` · Xếp sau CMS **E + F (W2)** trên `Home.tsx` & `JobsPages.tsx`, phối hợp **D + F** trên `jobs-data.ts` (`cms-demo-seeds.ts`). |
| **`DEC-PUB-04`**<br>([`SPEC-PUB-04`](P2-PUBLIC-SDD-CANDIDATE.md#spec-pub-04--độ-tin-cậy--trạng-thái-f05f06-trên-tuyển-sinh-education-educationslug)) | **`CONDITIONAL APPROVAL`** | **Duyệt toàn bộ `SPEC-PUB-04`.** Đồng bộ token (`8px` input, `12px` card, pill `44px`), gộp lặp nhãn minh họa thành **01 banner ngữ cảnh** (`CNT-030`), hoàn thiện UI badge `Tạm đóng đăng ký` + cảnh báo `role="alert"` trên F06 tại **mọi đường vào** (kể cả `AC-CMS-05(4c)`) + nút 1 chạm chuyển sang tab F05 bảo toàn nháp. | Chờ H xác nhận đã xử lý `REV-C-03` (bổ sung đường vào `AC-CMS-05(4c)` vào `AC-PUB-16`) & `REV-C-05` (phối hợp **D + F** trên `education-data.ts`). | `1 ngày` · Phối hợp **D + F (W2B)** trên `Education.tsx` & `education-data.ts`; khớp trực tiếp `DEC-CMS-11` / `AC-CMS-05`. |
| **`DEC-PUB-05`**<br>([`SPEC-PUB-05`](P2-PUBLIC-SDD-CANDIDATE.md#spec-pub-05--template-nội-dung-tin-cậy-pháp-nhân-5-locale--chuẩn-hóa-token-about-us-contact-news-404)) | **`CONDITIONAL APPROVAL`** | **Approve + `OPT-05A`.** Sửa crop bảng hiệu `/contact` (chuyển sang thẻ `<img>` thực trong split-card, gỡ `::after`), sáng mặt tập thể `/about-us` & thêm neo `#leadership` trong `ChapterNav` (giữ menu 7/14), chuẩn hóa **`Minh Đức Vina`** trên 5 locale + `OPT-05A` (`Hai Phong`/`Hai Duong` ASCII trên `/en/about-us`), dọn tài nguyên HR2B có kiểm tham chiếu trước khi xóa (`uploads`, `assets`, `MEDIA`, key `common.json`; tách whitelist `21+4=25` về `cms-demo-seeds.ts`), `404` `<PageMasthead>`, và motion `T1–T4`. | Chờ H xác nhận đã xử lý `REV-C-04` (gỡ xung đột `media-manifest.json` vs `cms-demo-seeds.ts`), `REV-C-05` (đủ 3 dead export HR2B & rào `AC-CMS-11` cho `Contact.tsx`) & `REV-C-07` (`<img>` thực trên `/contact`). | `1–1.5 ngày` · Không chạm `EditorialPages.tsx` hay `media-manifest.json`; phối hợp **D** trên `shared.tsx`, `data.ts`, `common.json`; rào `AC-CMS-11` trên `Contact.tsx`. |

---

## 2. Quyết định bổ sung của PO (Đã chốt — Không mở lại)

| Chủ đề | Quyết định PO đã ghi nhận | Tác động phạm vi |
|---|---|---|
| **Google Maps Phúc Long (`cid=10667900336702973064`)** | Giữ nguyên tên hiển thị hiện tại `"Cty TNHH MD668 VINA"` trên Google Maps, kèm dòng chú thích trung thực trên website (`/contact`). **Việc cập nhật Google Maps nằm ngoài code và không phải blocker prototype.** | Chú thích trên website chỉ ghi nhận thực tế tên hiển thị trên Google Maps thuộc điểm tiếp nhận của Công ty TNHH Nhân lực Minh Đức Vina (`MST: 2400877085`), không suy diễn thành tên pháp nhân lịch sử nếu không có bằng chứng. |
| **Phạm vi bổ sung `MD002` (`OPT-03B`)** | Mở rộng đồng bộ địa điểm từ chỉ `MD006` sang **cả `MD002` (`src/jobs-data.ts#L25`) và `MD006` (`#L29`)** thành `"Bắc Ninh (Bắc Giang cũ)"`. | Giữ nguyên 2 slug (`kiem-tra-chat-luong-bac-giang`, `dong-goi-thoi-vu-bac-giang`); bắt buộc cập nhật `tests/reviewer-locales.mjs`, `tests/jobs-sprint1.mjs` và sinh lại 4 locale khi triển khai. |

---

## 3. Các mục giữ NGOÀI phạm vi 5 SPEC (Không thay đổi)

| Mục giữ ngoài phạm vi | Trạng thái | Ghi chú |
|---|---|---|
| **Hiệu ứng khóa từ Sprint 2 (`MDU-DEC-GATE-01`):** `MI02-4`, `MI03-4`, `MO05-1`, `MO08-2`, `MS01-4` | **Giữ OFF** | Không bật lại trong 5 SPEC. |
| **Nguồn dữ liệu thật Production (`GAP-02`–`GAP-06`):** ảnh studio 4 lãnh đạo, số liệu thật, đối tác trường/việc thật, pháp lý/giấy phép cho thuê lao động, văn bản quyền logo đối tác | **Gate Production (không chặn prototype)** | Giữ dữ liệu/ảnh mẫu có nhãn minh bạch trong prototype. |
| **Refactor toàn cục `src/styles.css`, `src/info.css` & 66 key trùng `generate-locales.mjs`** | **Backlog hậu CMS / Production** | Không làm cùng đợt CMS W2 để tránh rủi ro hồi quy. |
| **Sửa seed `MD-003` (`'000-000-0103'`) cho `AC-CMS-11` (`FND-H1-01`) & sửa `headcount` trong `s2-chromium-e2e.py` (`FND-H1-06`)** | **Owner: F + D + H** | Lỗi kỹ thuật trong phạm vi đã duyệt. |
