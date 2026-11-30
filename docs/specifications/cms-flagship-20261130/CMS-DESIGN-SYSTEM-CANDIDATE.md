# CMS-DESIGN-SYSTEM-CANDIDATE

**SPEC_PENDING_PO · CMS-01 cung cấp primitive · CMS-02 dùng theo hợp đồng**

Dùng mặt nền sáng trung tính, sidebar xanh đậm, viền đủ rõ cho thao tác, nhãn trạng thái bằng chữ. Chỉ dùng xanh thương hiệu cho hành động chính hoặc lựa chọn hiện tại. Mỗi vùng tác vụ có một hành động chính, trạng thái và bước tiếp theo thấy ngay. Dùng biểu tượng để hỗ trợ nhận diện, với nhãn nhìn thấy ở thao tác khó đoán hoặc có hệ quả.

## Token

| Nhóm | Đề xuất | Quy tắc |
|---|---|---|
| Nền và brand | Canvas `#f6faff`, surface `#fff`, sidebar `--md-surface-dark / #12263f`, primary `--md-blue / #1b489d`, hover `--md-blue-hover / #143a7b` | Alias trong scope CMS, đọc token Public theo gói hiện có. Hover sidebar khác active. |
| Chữ và viền | Ink `--md-ink / #183653`, muted `--md-muted / #486178`, viền điều khiển `#758ba1`, viền phân vùng `--md-rule / #c6d9ec` | Viền phân vùng nhẹ chỉ để phân cách. Tương phản tính toán, ink/trắng 12.42:1, muted/trắng 6.45:1, trắng/primary 8.54:1, viền control/trắng 3.52:1. Kiểm lại cặp thực tế lúc implement. |
| Trạng thái | Nháp `#334155 / #edf2f7`, đạt `#166534 / #dcfce7`, cảnh báo `#78350f / #fef3c7`, lỗi `--md-red / #bd1e2d` trên trắng | Dùng text, icon tùy ngữ cảnh. Tránh dùng màu “đạt” cho nháp đã đánh dấu duyệt nếu cạnh badge đã xuất bản. |
| Focus | Sáng `--md-focus / #075fb9`, sidebar focus trắng. Ring 3 px, offset 3 px theo SDD, bù clipping ở scroll container | Normal text ≥4.5:1, large text ≥3:1, dấu hiệu UI cần thiết ≥3:1. Focus xanh trên sidebar chỉ 2.43:1 nên dùng focus sáng. |
| Font | Roboto nội dung, Inter heading và số. Font đã tự host. Fallback hệ thống theo `lang` với JA/KO/ZH. H1 22/28 hẹp, 26/34 rộng, H2 18/24. Nội dung 14/21, input ≥16 px | Metadata 13/18, cho wrap. Số KPI và cột số dùng tabular numbers nếu font hỗ trợ. |
| Kích thước | spacing 4/8/12/16/24/32, radius 8 control / 12 surface, control ≥44×44, bảng row tối thiểu 48 px, sidebar 232–256 px | Container padding 12 px ở 320–390, 16–24 tablet, 24–32 desktop. Text column editor khoảng 65–80 ký tự hoặc phần không gian thích hợp. |
| Motion | 120 ms hover/focus, 160–200 ms mở vùng/dialog, ease-out | Tôn trọng reduced-motion bằng chuyển trạng thái ngay, giữ điều khiển hiện có. Không kéo dài thao tác, không delay thông báo và không tự chuyển focus vì animation. |

Phối hợp [R4 Design System](https://github.com/Kenbinhoainam/WebMinhDuc/blob/9547cd50bd778d06be52664db91fe30fc1213afb/docs/plans/flagship-r4-art-direction-20261130/DESIGN-SYSTEM-DELTA.md) về brand, type, kích thước control và reduced motion. Bảng này đề nghị xanh thương hiệu cho primary CMS và feedback inline bám vùng thao tác. Style CTA Public và motion/toast Public theo quyết định của P3/R4. Nguồn token gốc. [Brand colors](https://github.com/Kenbinhoainam/WebMinhDuc/blob/7c02dbb4a60d8b1557a82680e183cdb52b43526f/src/brand-colors.css) · [Brand type](https://github.com/Kenbinhoainam/WebMinhDuc/blob/7c02dbb4a60d8b1557a82680e183cdb52b43526f/src/brand-type.css) · [WCAG 2.2](https://www.w3.org/TR/WCAG22/) · [WAI-ARIA Modal Dialog](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/)

## Thành phần và hành vi

| Mẫu | Quy tắc sử dụng và trạng thái |
|---|---|
| Sidebar / Topbar | Sidebar current có `aria-current`, chữ và dấu chỉ thị tương phản. Hover chuyển surface nhẹ. Topbar có nút Menu ở hẹp, vai trò mô phỏng, public link và Reset. Tên vùng ở header nội dung. Skip link đưa focus vào main, toolbar wrap khi hẹp. |
| PageHeader / Breadcrumb / ActionGroup | Tiêu đề + mô tả tối đa một dòng khi đủ chỗ, có thể wrap. Breadcrumb dành cho cấp con. ActionGroup theo thứ tự đọc Lưu nháp → Xem trước → Xuất bản mẫu. Một bản của điều khiển trên DOM. Dùng inline trước, sticky chỉ nếu thử focus không bị che và nội dung vẫn đọc được. |
| Queue / KPI | Một heading cho queue, mỗi mục một đích chính với trạng thái bằng chữ. Tối đa năm mục theo baseline. KPI label + số + định nghĩa. Trạng thái queue rỗng diễn giải khi nào mục xuất hiện, cho mở đích hiện có. |
| Data table / Record list | Desktop dùng bảng có heading/caption truy cập được và aria semantics phù hợp. Hẹp dùng danh sách ngữ nghĩa, mỗi record có title, mã, trạng thái, nút Xem/Chỉnh sửa trực tiếp. Tránh hai tập control cùng tab order. Không suy giảm toán tử filter, cột xuất CSV hoặc ý nghĩa trạng thái. |
| Filter bar | Search có label, source/owner/status nhìn thấy, count dựa trên cùng collection. Hiện rõ bộ lọc active, một hành động làm sạch chỉ reset filter. Empty do lọc khác empty dữ liệu. Filter update giữ focus, thông báo số kết quả ở mức phù hợp. |
| Field / Textarea / Select | Nhãn và từ khóa bắt buộc, mô tả trước lỗi. `aria-invalid`, `aria-describedby`, lỗi cạnh trường, summary cho lỗi ẩn ở nhóm khác. Trường khóa đọc được và giải thích nguyên nhân. Định dạng, danh tính và validation theo spec gốc. |
| Status / Revision / Locale | Nhãn text có chủ ngữ “Bản đang chỉnh” / “Website đang hiển thị”. Trạng thái thực và revision đọc bỏ dấu trang trí. Fallback yêu cầu ghi locale yêu cầu và locale đang hiển thị. |
| Media tile / Picker | Thumbnail tỷ lệ ổn định, text hoặc metadata đặt cạnh. Giữ alt đúng ngữ cảnh, không đọc trùng tên ảnh nếu thumbnail trang trí. Một hành động gắn sau khi đã mở picker. |
| Dialog / Drawer | Dùng hành vi Modal hiện có, role, label, inert, trap, Escape, trả focus. Visual drawer/sheet cho detail nếu được chọn. Reset và discard hiện rõ hệ quả trước xác nhận. Một vùng cuộn nội dung, footer không che focus. |
| Status / Notification | Thành công thực dùng `role=status`, lỗi cần phản hồi dùng `role=alert` đúng lúc. Giữ inline cạnh nơi thao tác, cho đọc lại trạng thái; tránh thông báo lặp từ nhiều live region. Nếu thao tác copy bị từ chối, cho chọn và sao chép thủ công. |
| Loading / Empty / Error | Chỉ busy khi thao tác thật sự chờ, disable đúng submit đang chờ nếu luồng hiện có thực sự bất đồng bộ. Dùng nội dung giữ chỗ có lý do khi ảnh tải, không tạo spinner giả cho store đồng bộ. Empty có hành động trong phạm vi. Lỗi giữ input + CTA sửa/retry theo hiện trạng, không tự phát thành công. |

## Responsive và keyboard

- 320–800 px: sidebar drawer, nội dung một cột, filter wrap, quyền truy cập nút chính không yêu cầu cuộn ngang. 801–1023 px: sidebar desktop theo ngưỡng hiện hành, workspace vẫn một cột khi chật. Từ 1024 px: hai cột ở editor/AI khi vùng nội dung có đủ chỗ, thông tin phụ chuyển về flow nếu không đủ. Wide giữ độ dài dòng và mở rộng bảng.
- Kiểm ở 320, 390, 768, 800, 801, 1024, 1280, 1440, 1920 CSS px, và một lượt zoom trình duyệt 200% riêng. Project target 44px. Kiểm contrast, focus visible, focus không bị che, keyboard xếp theo DOM, SR đọc label/trạng thái/lỗi. Dùng hẹp để đo reflow độc lập với zoom.
- Nếu dùng `role=tab` thực, có liên kết `aria-controls`/tabpanel, roving focus và phím mũi tên/Home/End với channel khả dụng. Điều hướng liên kết dùng `nav` và `aria-current` theo baseline.
