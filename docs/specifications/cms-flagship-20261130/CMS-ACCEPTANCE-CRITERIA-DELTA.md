# CMS-ACCEPTANCE-CRITERIA-DELTA

**SPEC_PENDING_PO · 14 ca đề xuất mặc định, 1 ca tuỳ chọn · 15/15 NOT_RUN**

Giữ trọn [16 AC gốc](https://github.com/Kenbinhoainam/WebMinhDuc/blob/1ae65b1daad8471576551fa461e997f696bf4cbb/docs/specifications/cms-demo/CMS-ACCEPTANCE-CRITERIA.md), [30 subcase H2](https://github.com/Kenbinhoainam/WebMinhDuc/blob/4a9d266b141e4e7b7779d6059c86538f9d7c2cd5/docs/plans/prototype-overhaul-20261129/results/H-qa/CMS-AC-MATRIX.csv) và [5 demo](https://github.com/Kenbinhoainam/WebMinhDuc/blob/4a9d266b141e4e7b7779d6059c86538f9d7c2cd5/docs/plans/prototype-overhaul-20261129/results/H-qa/DEMO-RUNBOOK.md). Kết quả H2 là baseline lịch sử; lượt nghiệm thu candidate dùng SHA mới và thực thi lại đủ các ca được chọn. Dùng [CMS-UX-AC-MATRIX.csv](CMS-UX-AC-MATRIX.csv) để log từng ca, một hàng có precondition, action, kết quả, phủ thiết bị, quyết định và evidence.

| AC gốc | Oracle giữ nguyên | Ca UX liên quan |
|---|---|---|
| AC-CMS-01 | Phiên SPA, ba nhánh dirty guard, F5 về seed | UX-01, UX-02, UX-03, UX-04, UX-11 |
| AC-CMS-02 | Validation, ngăn record rỗng, focus field lỗi | UX-03, UX-08, UX-14 |
| AC-CMS-03 | Slug hợp lệ và khóa seed, ảnh/alt/caption, nháp và preview đúng | UX-03, UX-05, UX-06 |
| AC-CMS-04 | Publish từ buffer, snapshot/slug/thứ tự/runtime SEO, một hậu tố brand | UX-03, UX-06 |
| AC-CMS-05 | Jobs F03/F04 và F06 theo intake đã publish, F05 giữ hành vi | UX-09, UX-15 |
| AC-CMS-06 | Media default/usage isolation và hai bài dùng chung một ảnh | UX-05 |
| AC-CMS-07 | Draft/Published cho năm locale, fallback VI | UX-06, UX-07, UX-08, UX-09 |
| AC-CMS-08 | Không tạo AI từ nguồn chỉ có draft, cô lập bài AI mới | UX-02, UX-12, UX-13 |
| AC-CMS-09 | Bốn kênh, snapshot đã publish, mô phỏng lỗi và retry | UX-12, UX-13 |
| AC-CMS-10 | Edit, Save/Copy đúng output và sourceRef | UX-02, UX-13 |
| AC-CMS-11 | F01–F06, receipt URL, duplicate F03 và CSV active filter | UX-10, UX-11 |
| AC-CMS-12 | Reset toàn bộ dữ liệu phiên, Media và Bản dịch | UX-02, UX-04, UX-05, UX-07, UX-09, UX-10, UX-14 |
| AC-CMS-13 | Keyboard/focus, Escape, dialogs | UX-01, UX-03, UX-04, UX-05, UX-06, UX-07, UX-08, UX-10, UX-11, UX-12, UX-13, UX-14, UX-15 |
| AC-CMS-14 | Responsive và không tràn ngang toàn trang | UX-01, UX-02, UX-03, UX-05, UX-06, UX-07, UX-08, UX-09, UX-10, UX-11, UX-13, UX-14, UX-15 |
| AC-CMS-15 | Không API AI thật, đăng ngoài hoặc lưu ngầm PII | UX-04, UX-10, UX-11, UX-12, UX-13, UX-14 |
| AC-CMS-16 | ADMIN VI và quay public đúng locale | UX-01, UX-06, UX-07, UX-14 |

## Ca mới cần PO duyệt

| Mã | Tác vụ và kết quả cần thấy | Wave |
|---|---|---|
| AC-CMS-UX-01 | **Shell & ngữ cảnh.** Sáu đích, mục active và hover phân biệt, đúng một aria-current trong nav. Đổi section có focus heading, Escape trả Menu. Vai trò mô phỏng và notice giữ nghĩa VI/5 locale/bộ nhớ phiên. Về public JA, admin lang vi/noindex. | CMS-01 |
| AC-CMS-UX-02 | **Queue và KPI.** Heading và ít nhất một mục queue thấy ở màn đầu với viewport chuẩn và fixture có hàng. Đúng lập thứ tự/dedupe/tối đa 5 cũ. Mở đúng record trong 1 lần. KPI AI và Jobs mô tả thống kê theo logic cũ. | CMS-01 |
| AC-CMS-UX-03 | **Editor.** Lưu / Xem trước / Xuất bản cùng vùng ngay sau heading và trạng thái, trước field nội dung. Thất bại focus trường sai, không thêm record. Publish trực tiếp 1 lần sau dữ liệu hợp lệ, rõ revision hiển thị, giữ slug và SEO cũ. Enter giữ submit Lưu nháp. | CMS-02 |
| AC-CMS-UX-04 | **Unsaved Guard và Reset.** Tiếp tục/Escape giữ buffer và focus hợp lệ. Lưu hợp lệ lưu draft rồi rời, lưu lỗi ở editor focus field. Bỏ giữ bản lưu gần nhất và không publish. Reset giữ confirm riêng, trở về seed và focus/feedback hợp lệ. F5 dùng beforeunload native nếu đủ điều kiện. | CMS-01 |
| AC-CMS-UX-05 | **Media/Picker.** Grid/List giữ lọc/count, metadata phân biệt mặc định/đã gắn và nguồn đã biết. Gắn ảnh bằng đúng 1 lần chọn sau mở picker, trả focus. Đổi default không đổi usage draft/published hiện có. Reset trả seed, không upload. | CMS-02 |
| AC-CMS-UX-06 | **Preview nội dung.** Draft đọc buffer JA mới nếu hợp lệ, Published đọc JA cũ. Với locale thiếu nguồn hiển thị locale actual VI và nhãn fallback. Published unavailable khi thiếu revision. Đóng trả focus, không đổi Public SEO hoặc draft. | CMS-02 |
| AC-CMS-UX-07 | **Bản dịch.** VI nguồn + 4 locale được đọc. Phân biệt trạng thái nháp/đang hiển thị; đọc VI mà không đổi locale hoặc tối đa 1 lần mở vùng mobile. Không tự hạ duyệt, không tự publish. Preview/public vẫn theo snapshot/fallback cũ. | CMS-02 |
| AC-CMS-UX-08 | **Validation locale ẩn.** Error alert ghi locale; vùng locale sai mở và focus trường hiện có; không lưu/xuất bản khi lỗi. Giữ validation gốc, test JA sửa đúng mới lưu. Kiểm portal/section mở trước focus nếu dùng. | CMS-02 |
| AC-CMS-UX-09 | **Jobs và Tuyển sinh.** Trước publish thấy hai trục khác nhau, F03/F04/F06 giữ trạng thái cũ. Sau publish, F03/F04 và F06 theo đúng bản ghi chọn/đường vào. F05 tiếp tục theo baseline. Giữ khóa ID/slug và validation. | CMS-02 |
| AC-CMS-UX-10 | **Tìm kiếm, lọc và CSV.** Queue hiện tên + mã, N khớp đúng collection, link Xem và CSV truy cập không cuộn ngang ở 320 và zoom. CSV UTF-8 BOM/CRLF, cùng tập lọc, escape công thức theo baseline. Reset filter không đụng record. | CMS-02 |
| AC-CMS-UX-11 | **Chi tiết Leads.** Đúng detail trong 1 lần từ receipt và giữ mở khi hàng rời filter. Feedback cập nhật trong phiên. Focus về opener còn hiện hoặc heading kết quả. Cảnh báo trùng cùng job không chặn, case adapter không đổi validator. Giữ focus trap/Escape. | CMS-02 |
| AC-CMS-UX-12 | **Nguồn AI và Retry.** Chặn nguồn chưa từng xuất bản; nguồn đủ điều kiện dùng published, không dùng draft. Lỗi không thay output cũ và sourceRef; Retry dùng nguồn/tùy chọn đang chọn, tắt mô phỏng theo baseline. Không có request AI thật. | CMS-02 |
| AC-CMS-UX-13 | **Output và kho nháp AI.** Tab khả dụng có focus/selection đúng. Website lưu nháp và mở editor, bản social lưu/sao chép đúng text đã sửa và provenance. Kho nháp có đích cùng trang, lỗi copy giữ nội dung và feedback. Không publish, đăng hoặc gửi ra ngoài. | CMS-02 |
| AC-CMS-UX-14 | **Tính nhất quán và a11y.** Không tràn ngang toàn trang hoặc che hành động/focus. Controls target ≥44px, contrast chữ 4.5:1 hoặc 3:1 chữ lớn, dấu UI cần thiết 3:1, focus visible. State thật có feedback theo mục đích. Không spinner giả, không màu là chỉ báo duy nhất. | CMS-01 + CMS-02 |
| AC-CMS-UX-15 | **Lối vào Tuyển sinh.** Mở đúng tab và record trong 2 lần, slash/prefix và focus đúng. AC giữ NOT_RUN nếu không chọn, đánh N/A tại đợt QA theo quyết định. | CMS-01 |

## Các ca hồi quy có khả năng bị bỏ sót

- AC01/12 giữ Escape, lưu lỗi, bỏ thay đổi, Back/Forward, beforeunload, Reset và F5. Test riêng reset từ editor dirty bằng confirm riêng, dùng seed gồm 15 bài, 8 việc làm, 3 chương trình, 6 leads, 0 nháp AI và default filters. Xác nhận MD005 closed và MD001/MD007 active theo seed. Không vô tình lưu browser storage.
- AC04 đo Public/SEO ngay sau publish, title có đúng một brand suffix, kiểm home/service render và F01 canonical service key. Các draft SEO và draft Media cách ly.
- AC07 kiểm JA v1 đã xuất bản, JA v2 đang sửa/đã đánh dấu, EN hoặc locale thiếu bản phù hợp dùng VI. Locale trong CMS Preview đổi preview tại chỗ. Các entry Admin locale phản ánh về đúng Public locale; việc đổi ngôn ngữ Public hoặc hard reload theo ranh giới phiên gốc.
- AC11 dùng hai fixture tách biệt. Mẫu literal prefix 0 của MD-003 khớp qua adapter và bị validator Public từ chối. Cặp số F03 hợp lệ đã dùng trong H2 cùng job tạo cảnh báo không chặn. Giữ validation F01 số lượng tùy chọn, 0 chặn và 50 hiển thị. Test các biên nhận cũ, CSV có BOM, CRLF, giữ escaping công thức.
- AC15 xác minh 0 lời gọi AI thật, 0 tích hợp xuất bản bên ngoài, 0 storage CMS/PII ngoài session store. Dùng fixture mẫu trong tất cả ảnh/log.

Mỗi ca kèm SHA source, SHA build, URL/locale, seed/revision, viewport thực tế, zoom, browser/device, keyboard/SR/motion, bước, kết quả và link ảnh/log. QA đánh `PASS`, `FAIL`, `NOT_RUN` hoặc `N/A` với lý do và bằng chứng. Sửa delta ở cùng phiên bản nếu PO chọn phương án B. [Preview checklist](CMS-PREVIEW-COMPARISON-CHECKLIST.md)
