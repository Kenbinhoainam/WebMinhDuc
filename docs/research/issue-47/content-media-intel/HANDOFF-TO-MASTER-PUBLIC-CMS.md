# MDV2-CMI-HANDOFF-01 — Báo cáo Tổng hợp & Bàn giao Content & Media Intelligence (Issue `#47` · Delta `2026-12-01`)

- **Mã tài liệu:** `MDV2-CMI-HANDOFF-01`
- **Trạng thái bàn giao:** `READY_FOR_HANDOFF — PO_DECISION_REQUIRED_BEFORE_APP_WRITES`
- **Issue điều phối:** [`#47`](https://github.com/Kenbinhoainam/WebMinhDuc/issues/47) · Cross-refs: [`#40`](https://github.com/Kenbinhoainam/WebMinhDuc/issues/40) (MASTER & Public Website W1–W5), [`#46`](https://github.com/Kenbinhoainam/WebMinhDuc/issues/46) (CMS Flagship Option A)
- **Nhánh / Base SHA:** `docs/content-media-intelligence-issue-47` (từ `main@0ae3b3e4c836ffdd06c7ccc87c2d450bcbd164ab`)
- **Writer Receipt:** [`#47#issuecomment-7304967089`](https://github.com/Kenbinhoainam/WebMinhDuc/issues/47#issuecomment-7304967089)
- **Nguồn đối chiếu mới nhất:** Sổ dữ liệu PO alias **`MDxEeF_Website` (Rev 168 · cập nhật `2026-12-01T07:44:22Z`)** + Thư mục ảnh PO tuyển chọn mới **`web` (`27` tệp tải lên `2026-12-01`, mã hóa công khai `WEB-20261201-01`..`WEB-20261201-27`)**.
- **Ranh giới tuyệt đối:** **0 chỉnh sửa mã nguồn ứng dụng (`src/`, `public/`, `scripts/`, workflows)**, **0 thay đổi Preview/Live**, **0 URL/ID Google Sheets hay Drive**, **0 PII nhân viên** từ Tab 2 (`Nhân viên công ty`).

---

## 1. Mục lục 6 Hồ sơ Bàn giao (Disjoint Ownership & Cross-Verified)

Hai subagent chuyên trách **`CONTENT-01`** và **`MEDIA-01`** đã thực hiện song song trên các đường dẫn tách biệt, kế thừa trọn vẹn PR #30 (Group B), PR #37 (Public SDD), PR #49 (R4 Art Direction PO Approval), PR #50 (CMS Option A PO Approval), PR #51 (R2 Media Audit 96 thư mục / 1.010 tệp / 201 ảnh / 44 slot) và bằng chứng video Sprint 1 v14/v16 **mà không nghiên cứu lại các nội dung đã có bằng chứng**:

| # | Tệp tài liệu | Tác giả | Nội dung chính |
|---:|---|---|---|
| 1 | [`REQUIREMENT-DELTA-AND-FACTS.md`](REQUIREMENT-DELTA-AND-FACTS.md) | `CONTENT-01` | Đối chiếu `MDxEeF_Website` Rev 168 với `MDV2-REQ-01`, SDD & codebase `main@0ae3b3e`; tách bạch **18 Verified Facts**, **9 Demo Content Boundaries**, **12 Requirement Deltas (`REQ-DELTA-01..12`)** và **Sổ Phân loại Quyền riêng tư**. |
| 2 | [`CONTENT-STRATEGY-AND-PAGE-COPY.md`](CONTENT-STRATEGY-AND-PAGE-COPY.md) | `CONTENT-01` | Khung định vị **B2B ~65% / B2C ~35%** khớp `BIZ-01` & R4 Hướng A; kiến trúc copy chi tiết toàn bộ route trong sitemap 7 nhóm / 14 mục con; ma trận quản trị **5 ngôn ngữ Public (`vi`, `en`, `zh`, `ko`, `ja`) + ADMIN chỉ `vi`** và bảo toàn `1.801` khóa catalog (`npm run generate:locales`). |
| 3 | [`DEMO-DATA-PACKAGE-PUBLIC-CMS.md`](DEMO-DATA-PACKAGE-PUBLIC-CMS.md) | `CONTENT-01` | Đặc tả delta `company.ts` / `partners.ts` / `AboutPage.tsx` (nhánh 3 vs 4 lãnh đạo); bộ việc làm `MD001`–`MD008` (+`MD009`–`MD010`), 3 chương trình tuyển sinh, 15+1 bài viết cẩm nang (gồm bài #16 `draft` TONLY 2026); bộ **CMS Option A Seed Pack** (`ContentPanel`, `LeadsPanel` `F01–F06` 100% tổng hợp + bộ 3 ca kiểm thử trùng khóa `F03`, `TranslationPanel`, `AiPanel` `SourceRef`). |
| 4 | [`MEDIA-DELTA-AUDIT-20261201.md`](MEDIA-DELTA-AUDIT-20261201.md) | `MEDIA-01` | Kế thừa R2 (`4850940d`) & Video v14/v16; kiểm định thị giác & kỹ thuật **27/27 ảnh mới** (`WEB-20261201-01..27`: `1` Hạng S, `9` Hạng A/A-, `10` Hạng B, `5` Hạng C, `2` Loại cứng); tổng hợp khoảng trống **Task R3** (535 video Drive); kiểm định logo đối tác (phát hiện lỗi `JEILTECH VINA` → `glovitech.webp`). |
| 5 | [`VISUAL-STORYTELLING-AND-MEDIA-MAPPING.md`](VISUAL-STORYTELLING-AND-MEDIA-MAPPING.md) | `MEDIA-01` | Kịch bản kể chuyện thị giác B2B/B2C khớp R4 (`DEC-R4-01..06`); nâng cấp ma trận **11 target / 44 slot** (so sánh `R2 Baseline → 2026-12-01 Upgrade`), tọa độ crop, focal point, `alt/caption` 5 ngôn ngữ, thang responsive AVIF+WebP (khóa `<= 298px` Retina cho `WEB-20261201-25`), ngân sách CWV, **Quy chế ảnh ý niệm AI có đạo đức** và **Bản đồ Delta Thư viện Media CMS (`25 → 29` ảnh tinh tuyển)**. |
| 6 | [`HANDOFF-TO-MASTER-PUBLIC-CMS.md`](HANDOFF-TO-MASTER-PUBLIC-CMS.md) | Orchestrator (QA) | Tài liệu hiện tại: đối soát chéo giữa `CONTENT-01` & `MEDIA-01`, hợp nhất **1 Lô Quyết định PO duy nhất (không trùng lặp)**, phân gói bàn giao hành động riêng cho **MASTER**, **Public Website Agent** và **CMS Agent**, cùng bằng chứng kiểm định bảo mật/PII. |

---

## 2. Sáu Phát hiện Cốt lõi Từ Đợt Cập nhật PO `2026-12-01`

1. **Bằng chứng B2B xác thực có giá trị đột phá (`VERIFIED_FACT` → `PO_GATED`):** Bộ ảnh mới xác nhận **TONLY** vinh danh **Công ty TNHH Nhân lực Minh Đức Vina** — **TOP 1 / "Đơn vị cung ứng nhân lực xuất sắc 2026"**. Cặp ảnh thắng cuộc là **`WEB-20261201-23`** (Hạng S: cúp pha lê + cờ lưu niệm siêu nét, **0 khuôn mặt/0 tên đối thủ**) và **`WEB-20261201-27`** (Ông Hà Ngọc Trung phát biểu song ngữ Việt–Trung). **Tuyệt đối không dùng nguyên bản `WEB-20261201-26`** vì màn LED sau lưng hiển thị rõ tên 4 đối thủ Top 2–5.
2. **Thay đổi Ban lãnh đạo & chân dung mới (`INDEX R017–R019` vs `AboutPage.tsx`):**
   - `INDEX` Rev 168 chỉ còn **3 lãnh đạo** (Ông Hà Ngọc Trung, Bà Dương Thị Luyên, Bà Đỗ Thị Thu); **Ông Hoàng Văn Trưởng (GĐ CN Quảng Ninh)** không còn trong `INDEX` và không có ảnh trong thư mục `web`, dù Chi nhánh 2 vẫn là `KCN Đông Mai, Quảng Ninh` (`R014`) và chưa có địa chỉ văn phòng Hải Phòng cho Bà Đỗ Thị Thu (`R019`).
   - Ảnh chân dung mới nâng cấp lớn cho Preview: **`WEB-20261201-24`** (Bà Luyên studio nền trắng `1232×1277`) và **`WEB-20261201-25`** (Bà Thu studio nền trắng `596×816` RGBA — xóa hoàn toàn khung lục giác vỡ cũ, bắt buộc khóa hiển thị `<= 298px` @ `2×` Retina).
   - Sửa lỗi chính tả tồn sẵn trong `src/cms-demo-seeds.ts:24,26` (`Dương Thị Luyến` → `Luyên`, `Hoàng Văn Trường` → `Trưởng`).
3. **Phát hiện lỗi gán sai logo đối tác (`HIGH`):** `src/PartnerLogo.tsx:8` hiện tải `/WebMinhDuc/partners/glovitech.webp` cho đối tác **`JEILTECH VINA`**, đồng thời còn tệp mồ côi `public/partners/luxshare.webp` và đặt `loading="eager"` cho cả 5 logo dưới màn hình.
4. **Phát hiện hoạt động Du học / Ngoại ngữ liên kết EI Group (`PROPOSED REQUIREMENT` — KHÔNG tự ý hiển thị):** Ảnh `WEB-20261201-17` ghi nhận nhân sự đồng phục Minh Đức trước `"Tập đoàn Giáo dục và Đầu tư EI — Văn phòng đại diện Lạng Giang"` in hotline `0818.919.666` (+ SĐT phụ đã che `0982.xxx.xxx`). Phạm vi `MDV2-REQ-01` hiện chỉ gồm **Tuyển sinh Cao đẳng & Đại học trong nước** → phải giữ là đề xuất mới (`REQ-DELTA-08`) chờ PO chốt phạm vi + quyền thương hiệu EI Group.
5. **Nâng cấp mạnh chất lượng ảnh vận hành thật & sàng lọc an toàn thương hiệu:**
   - **Thắng cuộc đưa vào Preview:** `WEB-20261201-12` (phòng họp có tường logo + khẩu hiệu thật `"Kết nối việc làm - Kiến tạo tương lai"`, `2560×1920`, thay thế khung video 576p mờ), `WEB-20261201-04` (hội trường tiếp nhận đông đảo người lao động có điều phối viên mặc đồng phục, cắt `L14%` `OURHOME`), `WEB-20261201-05`/`-06` (mặt tiền chi nhánh Lạng Giang 16 nhân sự, cắt `L18/R14` + kiểm chứng SĐT biển hiệu `039.234.xxxx`), `WEB-20261201-20` (team building Đảo Ti Tốp cho `/careers`, cắt `L10%`).
   - **Loại cứng (`HARD REJECT`) & Chặn quyền:** `WEB-20261201-02` (xòe tiền mặt trước cổng — rủi ro thương hiệu B2B), `WEB-20261201-03` (áo bia `333 export` ngay tiền cảnh), `WEB-20261201-16` (học sinh vị thành niên THPT Lạng Giang Số 3 thiếu đồng thuận phụ huynh + băng-rôn `SATORI`), `WEB-20261201-17` (nhãn hiệu `EI GROUP`).
6. **Củng cố ranh giới Bảo mật & Quyền riêng tư (`BLOCKED_PRIVACY`):**
   - PO đã thay đường dẫn kho ảnh gốc `162 GB` trong `INDEX R020` bằng thư mục chọn lọc `web` (`27` ảnh) — giảm đáng kể rủi ro nhiễm thư mục ảnh thẻ nhân viên cho đợt nạp mới (nhưng 2 cảnh báo `CRITICAL` của R2 về phân quyền kho cũ `ESC-01` và tệp CSV lịch sử `ESC-02` vẫn cần PO xử lý riêng theo `PO-R2-01` / `PO-R2-02`).
   - **Tab 2 `Nhân viên công ty`** (`72` hồ sơ nhân sự × `26` cột PII gồm hợp đồng, ngày sinh, SĐT, địa chỉ, email cá nhân, tài khoản ngân hàng) bị khóa tuyệt đối **`RESTRICTED_PII — BLOCKED_PRIVACY`**; **0** ký tự nào từ Tab 2 xuất hiện trong bất kỳ tệp công khai hay seed demo nào.
   - Email `vieclamminhduc2.vpv@gmail.com` (`R015`) được gắn nhãn là **`Gmail đội Telesale (Cấu hình Sheets)`** → gắn cờ tách khỏi email công khai tên miền doanh nghiệp trước Production.

---

## 3. Lô Quyết định PO Hợp nhất (Deduplicated Crosswalk: `PO-CMI` + `PO-DELTA` + `PO-R2`)

> Bảng dưới đây hợp nhất và khử trùng lặp toàn bộ quyết định từ `CONTENT-01` (`PO-CMI-01..12`), `MEDIA-01` (`PO-DELTA-01..06`) và các quyết định R2 liên quan (`PO-R2-01..12`) thành **1 danh sách duy nhất theo mức ưu tiên** để MASTER trình PO phê duyệt trong một lượt.

| Ưu tiên | Mã Hợp nhất | Mã Liên kết | Câu hỏi / Quyết định PO cần chốt | Khuyến nghị mặc định cho **Preview** | Cổng trước **Production** |
|:---:|---|---|---|---|---|
| **P0** | **`DEC-CMI-01`** | `PO-CMI-01` · `PO-DELTA-06` · `PO-R2-10` | **Ban lãnh đạo 3 hay 4 người?** Xác nhận gỡ Ông Hoàng Văn Trưởng (khớp `INDEX R017–R019`, chuyển lưới 3 cột) hay giữ đủ 4 người; và ai phụ trách CN2 KCN Đông Mai, Quảng Ninh? | Dùng cặp studio mới `WEB-20261201-24` (Bà Luyên), `-25` (Bà Thu, khóa `<=298px`) + cắt bán thân `-27` (Ông Trung) cho Preview theo đúng lựa chọn 3 hoặc 4 người của PO. | **Bắt buộc Shoot 1** đồng bộ nền studio + văn bản đồng thuận Nghị định 13/2023/NĐ-CP. |
| **P0** | **`DEC-CMI-02`** | `PO-CMI-02` · `PO-DELTA-04` | **Chuẩn hóa chức danh & tên tỉnh:** (a) Chốt chức danh Ông Hà Ngọc Trung = `Chủ tịch HĐTV kiêm Giám đốc điều hành` (theo `R017` của Công ty TNHH, không dùng `HĐQT`); (b) Chốt quy ước tên tỉnh: thuần mới (`Bắc Ninh`, `Hải Phòng`) hay kèm ngoặc (`Bắc Ninh (Bắc Giang cũ)`, `Hải Phòng (Hải Dương cũ)`) trên cả Lãnh đạo & Việc làm (`MD002`/`MD006`). | Chốt chức danh theo `R017`; đồng bộ 1 quy ước tên tỉnh duy nhất trên cả 5 ngôn ngữ. | 100% khớp hồ sơ pháp lý & địa chỉ chi nhánh. |
| **P0** | **`DEC-CMI-03`** | `PO-CMI-06` · `PO-DELTA-01` | **Giải thưởng TONLY TOP 1 — Đơn vị cung ứng nhân lực xuất sắc 2026:** Có duyệt hiển thị trên `/about-us#achievements`, `/partners`, `/` (và thêm `TONLY` vào danh sách đối tác) không? | **Duyệt hiển thị cặp siêu sạch `WEB-20261201-23` (cúp+cờ) + `-27` (phát biểu)**; **KHÔNG dùng nguyên bản `-26`** (chứa tên 4 đối thủ Top 2–5). Trước khi PO duyệt, giữ bài/block ở trạng thái `draft` trong CMS. | Văn bản/email xác nhận quyền trưng bày thương hiệu & giải thưởng từ TONLY. |
| **P0** | **`DEC-CMI-04`** | `PO-CMI-07` · `PO-DELTA-04` · `PO-R2-08` | **Sửa lỗi `JEILTECH VINA` → `glovitech.webp` & quyền logo đối tác:** Xác nhận `Glovitech` có phải công ty mẹ hợp lệ không hay lỗi gắn nhầm tệp? Duyệt hiển thị KCN & lĩnh vực xác minh của 5 đối tác trên `/partners`. | Gỡ ánh xạ `glovitech.webp` (chuyển sang text mark sạch hoặc thay logo đúng của Jeiltech Vina); xóa tệp mồ côi `public/partners/luxshare.webp`; đổi `loading="lazy"`. | Văn bản chấp thuận trưng bày thương hiệu 5 (hoặc 6) đối tác hoặc duy trì text mark. |
| **P0** | **`DEC-CMI-05`** | `PO-CMI-10` · `PO-DELTA-05` · `PO-R2-04..07` | **Phê duyệt bộ ảnh Delta + cắt tiền xử lý + dọn `37.24 MiB` rác:** Duyệt dùng `WEB-20261201-04/-05/-06/-12/-13/-20/-23/-24/-25/-27` (đã cắt sạch `OURHOME`, lề biển hiệu, thùng rác), loại cứng `-02` (xòe tiền) & `-03` (áo bia `333`), và dọn `162` tệp HR2B/orphan/stock ở W1. | **Chấp thuận 100%** khi cấp Writer Receipt W1–W2; không xóa hàng loạt khi chưa quét tham chiếu code. | Hoàn tất đồng thuận Nghị định 13/2023/NĐ-CP (`PO-R2-09`) & xử lý `ESC-01`/`ESC-02` (`PO-R2-01..03`). |
| **P0** | **`DEC-CMI-06`** | `PO-CMI-08` · `PO-DELTA-02` | **Phạm vi Du học / Ngoại ngữ & EI Group (`WEB-20261201-17`):** Giữ `/education` trong phạm vi **Cao đẳng & Đại học trong nước** (`MDV2-REQ-01`) hay mở rộng sang Du học & hợp tác EI Group? | **CHẶN (`BLOCKED_RIGHTS`)** — giữ nguyên phạm vi Cao đẳng/Đại học và **không** đăng ảnh `WEB-20261201-17` trên Preview. | Chỉ mở rộng sau Change Request `MDV2-REQ-01` + văn bản cấp phép thương hiệu EI Group. |
| **P1** | **`DEC-CMI-07`** | `PO-CMI-03` · `PO-R2-05` | **Địa chỉ văn phòng & SĐT biển hiệu:** (a) Có bổ sung địa chỉ Chi nhánh Hải Phòng cho Bà Đỗ Thị Thu (`R019`) không? (b) Xác nhận cập nhật link Maps đầy đủ cho CN1 Rùa Vàng (`R013`) và **không** công bố SĐT phụ biển hiệu `039.234.xxxx` thay Hotline `081 8919666`. | Giữ 3 cơ sở xác minh, cập nhật link Maps `R013`, giữ duy nhất Hotline `081 8919666`. | Bổ sung địa chỉ CN Hải Phòng nếu có văn phòng tiếp khách thực tế. |
| **P1** | **`DEC-CMI-08`** | `PO-CMI-04` · `PO-CMI-05` | **Email Telesale (`R015`), MST `2400877085`, tên cũ `MD 668 VINA` & TikTok:** Xác nhận có giữ tạm `vieclamminhduc2.vpv@gmail.com` & MST trên Prototype; có URL TikTok chính thức không? | Giữ tạm trên Prototype kèm ghi chú nội bộ; chưa thêm nút TikTok khi chưa có URL. | Chuyển sang email tên miền doanh nghiệp tách khỏi tài khoản cấu hình Sheets (`MDV2-DEC-007`); đối chiếu GCNĐKDN. |
| **P1** | **`DEC-CMI-09`** | `PO-CMI-09` · `PO-CMI-12` | **Khẩu hiệu & 5 ngôn ngữ:** Chốt chính tả khẩu hiệu Hero `"Kết nối việc làm - Kiến tạo tương lai"` + `"Nhân lực là tài sản"`; xóa khóa tồn dư `HR2B` tại `common.json:278`; giữ nguyên dạng Latin `Minh Đức Vina` trên cả 5 ngôn ngữ. | **Chấp thuận 100%** và chạy `npm run generate:locales` + `test:catalog` + `audit:i18n`. | Rà soát bản ngữ cho các chuỗi `AI_CANDIDATE_PENDING_REVIEW`. |
| **P1** | **`DEC-CMI-10`** | `PO-DELTA-03` | **Ảnh CSR THPT Lạng Giang Số 3 (`WEB-20261201-16`):** Có học sinh vị thành niên & băng-rôn `SATORI`. | **Giữ lưu trữ, chưa đăng** lên website. | Chỉ đăng khi có đồng thuận phụ huynh (Nghị định 13) + cắt `L20%` băng-rôn `SATORI`. |

*(Ghi chú: **`PO-CMI-11`** / `DEC-R4-04` & `DEC-R4-05` đã được PO phê duyệt trước đó tại PR #49 `@01f08a5d`, chỉ cần giữ đồng bộ khi triển khai W2/W3.)*

---

## 4. Gói Bàn giao Trực tiếp Theo Vai trò (MASTER · Public Website Agent · CMS Agent)

### 4.1. Gửi MASTER Agent (Tracker [`#40`](https://github.com/Kenbinhoainam/WebMinhDuc/issues/40))
- **Tình trạng hồ sơ nghiên cứu `#47`:** Khoảng trống R1 (Business/Content Delta trên Rev 168) và Delta R2/R3 (`27` ảnh `web` mới + tổng hợp video v14/v16 & backlog 535 video) đã được hoàn thiện thành bộ 6 tài liệu sạch trên Draft PR này.
- **Hành động ưu tiên của MASTER:**
  1. Đưa **Lô quyết định `DEC-CMI-01`..`DEC-CMI-10`** (Mục 3) vào gói trình PO cùng các quyết định tồn đọng của R2 (`PO-R2-01..03` về bảo mật kho Drive cũ & CSV lịch sử) và W0 (`#43`).
  2. Bảo toàn cổng thực thi: **Không** cấp phép chỉnh sửa `src/`/`public/` cho đến khi W0 hoàn tất & có Writer Receipt rõ từng đường dẫn cho W1 (`UI-01`, `CMS-01`), W2 (`UI-02..05`, `CMS-02`), W3 (`UI-06`).
  3. Theo dõi tách bạch 4 mục tiêu **Task R3** còn lại trên 535 video Drive (`R3-P0`: 32 video `trường lào cai quảng ninh` cho `/education` + kiểm tra master `1080p` & bản nén di động `<= 8 MiB` cho phim doanh nghiệp `132,13s`; `R3-P1`: ngoại cảnh công nghiệp sạch + dựng lại `team-photo-story.mp4`).

### 4.2. Gửi Public Website Agent (`UI-01`..`UI-06` · Trackers [`#40`](https://github.com/Kenbinhoainam/WebMinhDuc/issues/40), [`#42`](https://github.com/Kenbinhoainam/WebMinhDuc/issues/42), [`#43`](https://github.com/Kenbinhoainam/WebMinhDuc/issues/43))
> **Chỉ triển khai sau khi nhận Writer Receipt chính thức & quyết định PO tương ứng; tuyệt đối tuân thủ Preview-First (không đẩy thẳng lên Live).**

- **W1 / Foundation (`UI-01` + `UI-06`):**
  - Đồng bộ token R4 (`DEC-R4-01..06`), sửa điều hướng `/education` active `Việc làm` (`src/navigation.ts:49`, `DEC-R4-05`), dọn `162` tệp HR2B/orphan/stock (`37,24 MiB`, `PO-R2-04`) + tệp mồ côi `public/partners/luxshare.webp`.
  - Chuẩn hóa pipeline ảnh `sharp` xuất song song AVIF+WebP + xóa EXIF/GPS, áp dụng thang độ rộng (`480w`/`768w`/`1200w`/`1600w`), **khóa riêng `240/480/596w` (cấm upscale, CSS `max-width: 298px`) cho `WEB-20261201-25`**, và thiết lập LCP preload duy nhất mỗi route (`MD-IMG-0023` làm poster Hero trên `/`).
- **W2 / Trang nội dung & Dữ liệu (`UI-02`..`UI-05`):**
  - Áp dụng copy & dữ liệu mẫu tại [`CONTENT-STRATEGY-AND-PAGE-COPY.md`](CONTENT-STRATEGY-AND-PAGE-COPY.md) và [`DEMO-DATA-PACKAGE-PUBLIC-CMS.md`](DEMO-DATA-PACKAGE-PUBLIC-CMS.md) (bảo toàn 100% sitemap 7/14, 6 form `F01–F06`, luồng `/consultation` và cấu trúc `Job`/`Article`/`Education`).
  - Áp dụng bản đồ nâng cấp 44 slot tại [`VISUAL-STORYTELLING-AND-MEDIA-MAPPING.md`](VISUAL-STORYTELLING-AND-MEDIA-MAPPING.md): nâng `WEB-20261201-12` (phòng họp thương hiệu), `-04` (hội trường tiếp nhận), `-05/-06` (chi nhánh Lạng Giang), `-24/-25/-27` (lãnh đạo Preview), `-20` (văn hóa `/careers`), và cặp `-23` + `-27` (TONLY 2026 — **chỉ bật sau `DEC-CMI-03`**).
  - Sửa lỗi **`src/PartnerLogo.tsx:8`** (`JEILTECH VINA` → `glovitech.webp`), đổi 5 logo sang `loading="lazy"`, sửa `JobsPages.tsx:381` (`loading="eager" fetchPriority="high"`), `CareersSections.tsx:243` (`loading="lazy"`), `EditorialPages.tsx:176` (`fetchPriority="high"`).
  - Bắt buộc gắn nhãn công khai không thể tắt `AI_CONCEPTUAL_LABELED` cho mọi ảnh `origin: 'illustration'` (`flagship-atrium`, `industrial-campus`, `learning-space`).
- **W3 / Tích hợp & 5 Ngôn ngữ (`UI-06`):**
  - Xóa khóa tồn dư `HR2B` tại `src/i18n-catalogs/common.json:278`, chuẩn hóa `Minh Đức Vina` trên cả 15 tệp `src/i18n-catalogs/*.json` (`1.801` khóa), chạy `npm run generate:locales` và xác minh PASS toàn bộ `npm run test:catalog`, `npm run audit:i18n`, `npm run test:review`, `npm run test:flagship`, `npm run build` rồi xuất bản **Preview Website**.

### 4.3. Gửi CMS Agent (`CMS-01` / `CMS-02` · Tracker [`#46`](https://github.com/Kenbinhoainam/WebMinhDuc/issues/46))
> **Tuân thủ tuyệt đối PO Option A (`PO-CMS-F01..06`, `AC-CMS-UX-01..14`, hoãn `F07/F08`), 16 AC baseline, giao diện ADMIN chỉ tiếng Việt (`lang="vi"`), dữ liệu trong phiên/reset, cô lập draft/published và AI mô phỏng không gọi API ngoài.**

- **Sửa lỗi & nâng cấp `src/cms-demo-seeds.ts` + `src/admin-demo-data.ts`:**
  - Sửa lỗi chính tả `Dương Thị Luyến` → `Dương Thị Luyên` (dòng 24) và `Hoàng Văn Trường` → `Hoàng Văn Trưởng` (dòng 26, hoặc gỡ theo `DEC-CMI-01`).
  - Nâng danh mục Media Picker từ `25` ảnh cũ lên **`29` ảnh tinh tuyển Preview** (`-9` ảnh stock/lỗi PII, giữ `16` ảnh sạch, `+5` R2 thắng cuộc, `+8` Delta mới gồm `6` sẵn sàng + `2` TONLY chờ `DEC-CMI-03`). **Chặn tuyệt đối** `WEB-02`, `WEB-03`, `WEB-16`, `WEB-17`, `WEB-26` khỏi Picker.
  - Bổ sung 1 bài viết & 1 block `award-tonly-2026` ở trạng thái **`draft` (`publishedVersion: null`)** để demo luồng duyệt/xuất bản CMS mà không lộ ra Public trước `DEC-CMI-03`.
  - Nạp gói **`LeadsPanel` `F01–F06` 100% tổng hợp** (`0900 000 001`..`0900 000 009`, **0 PII thật**) bao gồm bộ 3 ca kiểm thử khóa trùng lặp `F03` (`normalizedPhone + jobId`: trùng cùng tin `MD001`, không trùng khi khác tin `MD002`), cùng 3 kịch bản `TranslationPanel` (5 locale + fallback VI + validation) và 3 mẫu kịch bản `AiPanel` có `SourceRef` chuẩn (`PO-CMS-F06`).
- **Mở rộng siêu dữ liệu nhẹ cho `MediaPanel.tsx` (`MediaAssetV2` — cầu nối sang Production R2-D Phần B):**
  - Thêm hiển thị trực quan `category`, `rightsStatus`, `focalPoint`, `maxRenderWidthPx` (cảnh báo `<= 298px` cho `WEB-20261201-25`) và khóa cứng `requiresAiDisclosure: true` khi `origin === 'illustration'`.

---

## 5. Bằng chứng Kiểm định Độc lập & Rà soát Bảo mật (QA Summary)

| Kiểm tra | Kết quả | Chi tiết xác minh |
|---|:---:|---|
| **Phạm vi mã nguồn (`git diff --name-only`)** | **PASS** | `0` tệp sửa đổi ngoài `docs/research/issue-47/content-media-intel/`; `0` chạm vào `src/`, `public/`, `scripts/`, `.github/`, `package.json`. |
| **Quét bảo mật, PII & liên kết riêng tư** | **PASS** | `0` URL/ID Google Sheets, `0` URL/ID Google Drive, `0` đường dẫn máy cục bộ, `0` dữ liệu từ Tab 2 `Nhân viên công ty`, `0` SĐT phụ chưa che (`039.234.xxxx`, `0982.xxx.xxx`). |
| **Đối soát chéo `CONTENT-01` ↔ `MEDIA-01`** | **PASS** | Đã phát hiện & sửa 4 điểm lệch nhỏ trong bước tổng hợp: đồng nhất mã ảnh TONLY (`WEB-20261201-23` + `-27`, không dùng nguyên bản `-26`) trong 2 tệp của `CONTENT-01`, sửa chính tả `Ông Hoàng Văn Trưởng` & nối chéo `PO-CMI-01` trong 2 tệp của `MEDIA-01`. |
| **Governance docs validator (`scripts/governance/check-docs.py`)** | **PASS** | `0` lỗi cấu trúc, liên kết nội bộ và danh mục tệp quản trị. |
| **Build / Browser E2E / Preview Deploy** | **`NOT_RUN`** | Gói nghiên cứu & đặc tả thuần tài liệu (read-only đối với mã ứng dụng); không phát sinh bản build hay deploy Preview/Live. |
| **Khai báo Blocker minh bạch** | **`BLOCKED_PRIVACY`** | Bảng ánh xạ nguyên bản `Asset ID ↔ Drive ID` và kiểm kê Tab 2 `Nhân viên công ty` được giữ ngoài repository công khai, chờ PO chỉ định Private GitHub Repository được phê duyệt (`PO-R2-03`). |
