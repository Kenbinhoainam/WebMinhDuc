# R4 — Biên bản phê duyệt PO và phạm vi W1–W5

**30/11/2026 ICT · R4_APPROVED · PROTOTYPE_SCOPE · IMPLEMENTATION_GATED_W0**

PO phê duyệt sáu lựa chọn theo đúng snapshot [PR #49](https://github.com/Kenbinhoainam/WebMinhDuc/pull/49) @ `9547cd50bd778d06be52664db91fe30fc1213afb`. Lựa chọn DEC-R4-01 ban đầu giữ Inter/Roboto được thay thế theo chỉ đạo tiếp theo của PO: **Hướng A + Plus Jakarta Sans/Be Vietnam Pro**. Năm quyết định còn lại không đổi. Bảo toàn 10 tài liệu candidate tại SHA gốc; biên bản này là delta quyết định có hiệu lực.

## 1. Quyết định có hiệu lực

| ID | Lựa chọn cuối của PO | Phạm vi thực thi |
|---|---|---|
| DEC-R4-01 | Hướng A + Plus Jakarta Sans/Be Vietnam Pro | Industrial Precision Editorial; Display = Plus Jakarta Sans, Body = Be Vietnam Pro; self-host WOFF2, subset Latin/Vietnamese đủ dấu, font-display: swap; bảo toàn fallback CJK cho zh/ja/ko và test 5 locale. Chốt weight thực có, license OFL/nguồn chính thức, tránh synthetic bold và font request ngoài. Áp dụng Design System Public và token tương thích CMS Option A. |
| DEC-R4-02 | Áp dụng navy | #10233d cho khối 4 KPI Home, header bảng so sánh /services và dải pháp nhân đáy Footer. Đo contrast và giữ màu brand. |
| DEC-R4-03 | Ảnh 4:3 + Bento 2+3 | Ảnh About Home khung 4:3 bo 12px; /services 2 thẻ dịch vụ cốt lõi 16:10 + 3 thẻ 4:3, scrim có chủ đích, responsive đúng spec. Không tự cấp quyền dùng ảnh chưa rõ quyền. |
| DEC-R4-04 | Duyệt UX, giữ nghiệp vụ form | AboutTeam mô tả hiển thị trực tiếp; 2 trong 4 carousel /careers chuyển lưới tĩnh. Giữ form /consultation, F01/F02 hiện hành, payload, date/time, validation và receipt; không mở lựa chọn F01 mới hay đổi schema. |
| DEC-R4-05 | Chuyển về Việc làm | /education và route con active Việc làm, khớp submenu; thay thế quyết định active Dịch vụ trước đây riêng chiều điều hướng này. Không đổi sitemap 7 nhóm/14 mục con. |
| DEC-R4-06 | Duyệt thang 100 + Hard Gate | Áp dụng rubric 9 trục tại FLAGSHIP-SCORECARD.md §2 (15/12/15/10/10/12/10/6/10), ngưỡng >=90/100 và 0 Hard Gate FAIL, cùng P3 scorecard. Mục tiêu chất lượng 95–100 không đồng nghĩa tự chấm đạt. Giữ 25 Public AC, 16 CMS AC và thêm 14 CMS UX AC đã duyệt. |

## 2. Phạm vi Wave cập nhật

| Wave | Owner / gate | Delta đã duyệt |
|---|---|---|
| W0 | UI-06 #43 | Vẫn BLOCKED_PREVIEW_BUILD theo checkpoint #43 comment 7282431072. Source CI đạt; phải xác minh log, cấu hình Wrangler/assets, origin, exact deployment SHA/digest và smoke. Không dùng Worker version prototype làm bằng chứng source Preview. |
| W1 | UI-01 #42, UI-06; CMS-01 #46 chạy song song khi ownership không trùng | Thực hiện foundation Public đã duyệt + Hướng A, bộ font mới, token navy/semantic, typography, header/hero, focus, motion, breakpoint. UI-06 cấp receipt mở rộng chính xác cho file font, license, preload và navigation; không giả định allowlist 8 file cũ bao phủ các path mới. Kiểm tra metrics chữ, CLS, không mất dấu VI, CJK fallback, 320–1920px, zoom 200%. CMS-01 theo Option A và token contract chung, một writer cho mỗi file. |
| W2 | UI-02/03/04/05 sau FOUNDATION_READY; CMS-02 sau CMS foundation | Navy tại KPI/services/footer, About 4:3, Bento 2+3, AboutTeam mô tả, Careers grid, cải thiện các route theo Public SDD. Consultation giữ nguyên nghiệp vụ. Media mới chỉ dùng sau quyền/crop/privacy approval. CMS-02 giữ F01–F06, UX-01..14, F07/F08 hoãn. |
| W3 | UI-06 sole integration | Tích hợp exact SHA, bảo toàn Cloudflare root fix, CMS contracts, 5 locale, SEO/hydration, form và payload. Đồng bộ font assets, token và CSS; test cả root Preview và Pages profile không deploy Live. |
| W4 | UI-07 độc lập | 25 Public AC + 16 CMS AC/30 subcase/5 demo + 14 CMS UX AC; rubric 100 và P3 scorecard, hard gates, visual before/after, contrast, keyboard, reduced motion, responsive, font/locale/network/CLS; ghi NOT_RUN/BLOCKED trung thực. Verify DEC-R4-01..06 bằng test cases theo quyết định (không đổi mã AC cũ khi chưa có mapping). |
| W5 | MASTER/PO | Candidate Preview đúng source SHA/deployment, report Before/After và scorecard, xác minh PO Design Freeze, production handoff. Không phát hành Live trước phê duyệt riêng. |

## 3. Ràng buộc và điều kiện chưa mở

- Phê duyệt bổ sung R4 không thay thế Public SDD #37 @ dae729523003654cc00b52e96f0cb33af70ece9e ngoài các delta cụ thể; không thay đổi CMS Option A #50.
- R2 quyền ảnh, video, privacy và asset purge vẫn là batch riêng; R1/R3/UI-07 handoff chờ đối chiếu.
- Không phê duyệt production ADR, commercial baseline, API/backend/database thật, deployment Live hoặc quyền công bố PII.
- W0 phải đạt và UI-06/MASTER cấp source writer receipt mới trước code. Không ghi đè branch source/Live. Design approval không phải QA PASS.
- [W0 checkpoint](https://github.com/Kenbinhoainam/WebMinhDuc/issues/43#issuecomment-7282431072) · [CMS approval](https://github.com/Kenbinhoainam/WebMinhDuc/issues/46#issuecomment-7279154924) · [MASTER #40](https://github.com/Kenbinhoainam/WebMinhDuc/issues/40).

**Trạng thái:** R4_DESIGN_APPROVED — W1_W5_SCOPE_UPDATED — WAITING_W0_AND_WRITER_RECEIPTS.
