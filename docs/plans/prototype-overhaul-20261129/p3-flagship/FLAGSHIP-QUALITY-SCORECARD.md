# Scorecard chất lượng Flagship

Dùng hai lần trên cùng bộ màn hình và fixture, trước ở CMS baseline khóa sau H2 và sau ở candidate UI-06 giao. Mỗi ô hiện **NOT_RUN → NOT_RUN** vì P3 kiểm hồ sơ và source mapping. UI-07 ghi kết quả từng dòng, AC đã chạy và link bằng chứng. [QA regression plan](QA-REGRESSION-PLAN.md)

## Cách chấm bằng bằng chứng

- Ghi `PASS` khi tất cả kiểm tra áp dụng đạt, `FAIL` nếu một kỳ vọng đã duyệt không đạt, `BLOCKED` nếu thiếu điều kiện thực thi và `NOT_RUN` nếu chưa thực hiện. Baseline có thể FAIL theo AC Public mới. Ghi số đo hoặc nhận xét cần kiểm chứng trước khi ghi điểm.
- Mỗi dòng ghi before/after SHA, route, state, viewport/locale, tester và evidence. Với thiết kế/copy, dùng ảnh ghép và ghi nhận cụ thể logo/crop/heading/CTA theo SDD. Các nhận xét cảm tính tự do không tạo điểm và không thay thế AC. Báo coverage thực tế theo số AC và subcase, kèm cases còn thiếu.
- Phán định Flagship yêu cầu 25 AC Public có bằng chứng, CMS regression đạt và reviewer xác nhận các cổng. Không tổng hợp thành điểm phần trăm với trọng số tự đặt. Scope mới được ghi change request riêng với tác động và PO decision trước khi đưa vào backlog triển khai.

| Nhóm | Kiểm tra theo phạm vi đã duyệt | Bằng chứng trước/sau | Before → after |
|---|---|---|---|
| Visual và nhận diện | Hero 16:9 nền navy, màn kết sáng/cân brand, pill 104×60 ổn định; ảnh thật/crop bảo toàn bảng hiệu và khuôn mặt; nội dung ý niệm gắn đúng ngữ cảnh (01–04,20,21). | Ảnh playing/ended, modal/safe-zone, Contact/About; DOM geometry, screenshot reference pins. | NOT_RUN → NOT_RUN |
| Typography / spacing / hierarchy | Tương phản ≥4.5:1 ở trạng thái yêu cầu; heading và CTA đọc được, Home giữ 8 khối, ≤6200/7900px; long title ≥90 ký tự và 0 overflow (01–06,14,21,22). | Contrast samples, h1/chapter hierarchy, scrollHeight ở 1440/390, ảnh trang news. | NOT_RUN → NOT_RUN |
| Copy / UX Writing | CNT-021..025 cho 5 dịch vụ; CTA/hint/empty/closed đúng mục, minh họa giáo dục một banner, Maps đúng tên thực tế, tên Minh Đức Vina nhất quán (07–08,11–13,15–17,20,23). | Diff các key/copy được duyệt, ảnh lỗi/hiển thị 5 locale, 0 claim không có nguồn. | NOT_RUN → NOT_RUN |
| B2B/B2C conversion | F01 listing/detail/ADMIN, F02, bộ lọc/lưu việc/F03/F04, F05/F06 closed/open và file; mỗi luồng chặn có kết quả quan sát được (05–19,20). | E2E route+CTA+receipt; 0 hồ sơ khi chặn; không tuyên bố uplift hoặc submit thật nếu không có đo. | NOT_RUN → NOT_RUN |
| Micro-interactions và motion | T0–T4 0/120/180/240/320ms, T22 4s có pause hover/focus và đóng được; reveal hai chiều không flicker và giữ focus, rail pause, giảm chuyển động (04,14,22,25). | Computed transition, scroll/focus trace, video ngắn nếu có; tách duration UI khỏi timer toast/media tự nhiên. | NOT_RUN → NOT_RUN |
| Responsive | 320/390, 768/1024, 1280/1440, 1920 theo AC; 0 tràn ngang, 200% zoom, CTA chạm ≥44px; safe-zone desktop và crop mobile (02–07,10,14–16,19–21,24). | Bảng viewport/zoom, screenshot ở trạng thái dài nhất, đo rectangle/fold. | NOT_RUN → NOT_RUN |
| A11y / keyboard / reduced motion | Submenu keyboard Escape trả focus, chip/remove, report errors & alerts, aria-live, landmark/H1, 44px và cơ chế giảm motion (02–04,07–13,16–19,21–25). | Focus/DOM trace, kiểm contrast, báo chính xác thiết bị và trợ năng thực chạy. | NOT_RUN → NOT_RUN |
| Đa ngôn ngữ | 5 locale UI, catalog parity, fallback VI minh bạch, ADMIN VI, EN ASCII Hai Phong/Hai Duong, metadata brand (09,13–16,21–23, AC-CMS-07/16). | Browser lang/title/labels, scan và hash dữ liệu generated. | NOT_RUN → NOT_RUN |
| Nhất quán Design System | Tái dùng tokens, form radius 8px/card 12px, trạng thái warning/success, PageMasthead 404 và ảnh lỗi có frame (10,15,16,20–25). | Audit CSS theo component, computed styles, xác minh 0 override trùng vô ích. | NOT_RUN → NOT_RUN |
| Hiệu năng / kỹ thuật | Build, prerender, hydration và SEO; poster 16:9 giữ chiều cao, tài nguyên HR2B 0 request, ảnh lỗi ổn định (04,24,25). | Bundle size và request waterfall trước/sau trong cùng profile, median từ các lần đo nếu có; LCP/CLS lab khi có thiết bị, ghi chênh và giải thích. | NOT_RUN → NOT_RUN |
| CMS integration | 16 AC và 30 subcase, published/draft, media 25, AI mock/sourceRef, 6 forms, routing/search/metadata, FND-H2 retest (09,13,14,16–20,22–25). | Matrix CMS với artifact/exit log và screenshots đã lọc, 5 demo lặp sau Reset. | NOT_RUN → NOT_RUN |

Các đề nghị mới cần PO phê duyệt nếu phát sinh: đổi brand/ảnh/phông ngoài SDD, đổi IA hoặc menu 7/14, bổ sung animation đang OFF, thay video, tracking/analytics hoặc KPI conversion, benchmark budget mới, nội dung/legal/media production, CMS thật hoặc dịch vụ bên ngoài. Thu số đo và nhận xét chất lượng trong scope không tự tạo yêu cầu thiết kế mới. Các mục production đã biết theo [PO Decisions](https://github.com/Kenbinhoainam/WebMinhDuc/blob/dae729523003654cc00b52e96f0cb33af70ece9e/docs/plans/prototype-overhaul-20261129/results/C-design/PO-DECISIONS.md) tiếp tục được theo dõi ở chặng tương ứng.
