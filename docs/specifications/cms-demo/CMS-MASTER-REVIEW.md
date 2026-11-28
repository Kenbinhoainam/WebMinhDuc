# CMS-MASTER-REVIEW — Review P1-CMS/P2-CMS trước khi PO duyệt

- **Mã báo cáo:** `MDV2-CMS-REVIEW-v1.0.0`.
- **Ngày review:** 29/11/2026 (Asia/Bangkok).
- **Trạng thái:** `REVIEW_COMPLETE / SDD_NEEDS_AMENDMENTS / IMPLEMENTATION_NOT_AUTHORIZED`.
- **Phạm vi được giao:** MASTER review kết quả P1-CMS/P2-CMS, đối chiếu yêu cầu và source, trình bảng sáu đặc tả để PO quyết định.
- **Hồ sơ được review:** [PR #20](https://github.com/Kenbinhoainam/WebMinhDuc/pull/20), head `5166c05181b1b1620eae5c4cd168a496e013b33c`, gồm đúng bốn tài liệu Markdown.
- **Mã nguồn tham chiếu:** [PR #19](https://github.com/Kenbinhoainam/WebMinhDuc/pull/19), head `0bee09bfabafe5e6119906c05156f377eaa70133`, kế thừa PR #12 `848458ea60900ceebaa8f131550cbf8d2417f1bc`.
- **Giới hạn:** review tài liệu và đọc source; không chạy build/browser/test, không thay code hoặc bốn tài liệu ứng viên, không merge hay triển khai. Các đề xuất dưới đây chưa phải quyết định PO.

## 1. Kết luận

P1-CMS cung cấp đủ căn cứ để kế thừa ADMIN hiện hữu. P2-CMS đi đúng yêu cầu: CMS mẫu ngay trong prototype, sáu phân hệ, một ADMIN, UI quản trị tiếng Việt, nội dung công khai năm ngôn ngữ, AI tạo nháp bốn kênh bằng dữ liệu mô phỏng.

**Chưa đề nghị duyệt nguyên trạng gói v1.0.0 để code.** Cần chỉnh sáu nhóm nội dung R1–R6 dưới đây; giữ phạm vi sản phẩm và hoàn thiện các quy tắc còn có nhiều cách hiểu. Không cần làm lại Discovery hay P1/P2 toàn website.

Toàn bộ 15 AC mang trạng thái **Chưa kiểm tra** là đúng ở giai đoạn SDD. Việc review đặc tả không chứng nhận CMS đã hoạt động, đạt nghiệm thu hay sẵn sàng production.

### Các điểm tốt được giữ lại

- Có code baseline chính xác PR #19, phân biệt source với bản preview cũ.
- CMS mở rộng từ `/admin-demo`, bảo toàn sáu hàng đợi F01–F06.
- Nêu rõ dữ liệu giữ trong cùng phiên SPA, reset khi reload/tab mới; đã giải thích đổi ngôn ngữ qua Header làm reload.
- Phân biệt nháp và nội dung xuất bản mẫu; yêu cầu kết quả quan sát được trên website.
- AI chỉ mô phỏng, có kiểm tra nguồn, lỗi/thử lại, chỉnh sửa và sao chép; TikTok là kịch bản.
- AC có màn hình, trạng thái đầu vào, thao tác và kết quả quan sát được; không tự ghi Pass.

### Quyết định đã được hồ sơ ghi nhận, tiếp tục kế thừa

Theo [CMS-DECISIONS.md](https://github.com/Kenbinhoainam/WebMinhDuc/blob/5166c05181b1b1620eae5c4cd168a496e013b33c/docs/specifications/cms-demo/CMS-DECISIONS.md), không yêu cầu PO lựa chọn lại:

| Quyết định | Nội dung được ghi nhận |
|---|---|
| DEC-CMS-01 | Khung quản trị riêng trên `/admin-demo` |
| DEC-CMS-02 | Giao diện ADMIN tiếng Việt; nội dung công khai vẫn quản lý năm ngôn ngữ |
| DEC-CMS-04 | Hồ sơ prototype giữ ba trạng thái Mới / Đang xử lý / Đã đóng; ma trận nghiệp vụ H3 thuộc giai đoạn production |

Báo cáo này kế thừa sổ quyết định hiện có; không tạo một phê duyệt triển khai thay PO.

## 2. Những điểm cần chỉnh trong đặc tả

### R1 — Xác định chính xác phiên bản nguồn AI được phép dùng

**Mức độ: cần sửa trước code.** Phân hệ: CMS-P02, CMS-P03, CMS-P06.

**Bằng chứng:** [SPEC §3.2, §3.3, §3.6](https://github.com/Kenbinhoainam/WebMinhDuc/blob/5166c05181b1b1620eae5c4cd168a496e013b33c/docs/specifications/cms-demo/CMS-DEMO-SPEC.md) tách `draftVersion` và `publishedVersion`, nhưng phần AI dùng cụm “dữ liệu hiện tại” và chặn theo nhãn Nháp/Chờ kiểm tra. Việc làm/chương trình chỉ mô tả trạng thái tuyển dụng active/closed, open/closed; [AC-CMS-09](https://github.com/Kenbinhoainam/WebMinhDuc/blob/5166c05181b1b1620eae5c4cd168a496e013b33c/docs/specifications/cms-demo/CMS-ACCEPTANCE-CRITERIA.md) lại giả định MD001 “đã duyệt”.

**Rủi ro:** bản nháp AI có thể lấy số liệu vừa sửa nhưng chưa duyệt; hoặc một việc làm đang mở bị tự coi là nội dung đã duyệt. Chưa rõ cách xử lý một nguồn đã xuất bản có bản nháp chỉnh sửa mới.

**Đề xuất tối thiểu để PO duyệt trong phạm vi demo:**

1. AI chỉ đọc snapshot `publishedVersion` của nguồn được xác nhận dùng làm dữ liệu demo. Bản đang tuyển không đồng nghĩa đã duyệt nội dung.
2. Khởi tạo rõ snapshot seed của bài viết, việc làm và tuyển sinh; ghi là **đã duyệt làm mẫu demo**, không suy ra đủ xác minh để đăng thật.
3. Bản nháp mới không thay snapshot được phép dùng. Nguồn chưa có snapshot hợp lệ bị chặn; nguồn có bản xuất bản cũ vẫn có thể dùng đúng bản cũ và hiển thị phiên bản đó.
4. Khi tạo nháp lưu `sourceRef` cùng định danh phiên bản/snapshot; mở nguồn phải nhận biết được phiên bản đã dùng. Không dùng riêng nhãn thời gian HH:MM để phân biệt các revision.
5. Chưa bổ sung quy trình riêng cho nguồn đã duyệt nhưng chưa xuất bản; nếu PO muốn quy trình đó, ghi là quyết định phạm vi riêng.

**AC cần bổ sung vào AC-CMS-08/09/10:** xuất bản nguồn A → sửa một trường dễ nhận biết thành B và chỉ lưu nháp → tạo AI → đầu ra/truy vết vẫn là A; xuất bản B → lần tạo tiếp theo dùng B. Kiểm tra cả bài viết và MD001. Nguồn chỉ có nháp không sinh kết quả.

### R2 — Chốt thao tác xuất bản, đường dẫn và thứ tự nội dung

**Mức độ: cần làm rõ trước code.** Phân hệ: CMS-P02.

**Bằng chứng:** [SPEC §3.2](https://github.com/Kenbinhoainam/WebMinhDuc/blob/5166c05181b1b1620eae5c4cd168a496e013b33c/docs/specifications/cms-demo/CMS-DEMO-SPEC.md) quy định `draftVersion` cập nhật khi Lưu nháp/Chuyển chờ, rồi Xuất bản sao chép `draftVersion`. [AC-CMS-04, bước 4](https://github.com/Kenbinhoainam/WebMinhDuc/blob/5166c05181b1b1620eae5c4cd168a496e013b33c/docs/specifications/cms-demo/CMS-ACCEPTANCE-CRITERIA.md) lại sửa khối Trang chủ và bấm Xuất bản ngay. SPEC cũng cho đổi slug bài cũ trừ sáu slug được test bảo vệ và cam kết bài mới/sửa xuất hiện ở trang 1/khối tin mới.

**Rủi ro:** người dùng nhìn nội dung mới trong editor nhưng xuất bản bản lưu cũ; đổi slug làm hỏng liên kết seed; bài đã xuất bản không xuất hiện tại vị trí mà AC yêu cầu.

**Đề xuất cụ thể:**

- `Xuất bản mẫu` kiểm tra **nội dung đang thấy trong editor**. Khi hợp lệ, tạo bản nháp đã lưu và bản xuất bản từ cùng một dữ liệu đó trong một thao tác; khi không hợp lệ, giữ người dùng ở editor và giữ nguyên bản xuất bản trước.
- Đề nghị PO chọn cách giới hạn slug cho demo: khóa slug của tất cả bài seed; bài mới được đổi slug trước lần xuất bản đầu, sau đó khóa. Đây là đề xuất thay quy tắc chỉ khóa sáu slug, chưa tự coi đã duyệt. Nếu giữ sửa slug sau xuất bản phải đặc tả đầy đủ định danh nội bộ, liên kết cũ và liên kết tham chiếu.
- Quy định một thứ tự xuất bản mẫu xác định được trong phiên, để nội dung vừa xuất bản xuất hiện đúng vị trí đã cam kết ở danh sách/khối tin mới; tránh mở rộng sang thay đổi toàn bộ các khối featured.
- Mọi đường dẫn mở xem trước đi bằng điều hướng SPA để giữ dữ liệu phiên. Nêu rõ reload một bài mới chỉ tồn tại trong phiên sẽ không phục hồi bài đó.

**AC cần bổ sung vào AC-CMS-03/04:** mở editor, sửa nội dung sau lần lưu cuối, bấm Xuất bản → trang xem trước hiển thị đúng nội dung đang thấy. Thử dữ liệu không hợp lệ → bản đang xuất bản không đổi. Kiểm tra slug/đường dẫn và thứ tự bài mới theo phương án PO chọn.

### R3 — Giữ ranh giới nháp/xuất bản cho ảnh và bản dịch

**Mức độ: cần sửa trước code.** Phân hệ: CMS-P02, CMS-P04.

**Bằng chứng:** [SPEC §3.4A](https://github.com/Kenbinhoainam/WebMinhDuc/blob/5166c05181b1b1620eae5c4cd168a496e013b33c/docs/specifications/cms-demo/CMS-DEMO-SPEC.md) cho sửa alt/caption mặc định ở Media hoặc ngay editor; chưa xác định ảnh dùng chung nhiều bài chịu tác động ra sao. §3.4B quy định trạng thái bản dịch Nháp → fallback, nhưng chưa tách bản dịch đang sửa với bản dịch đã xuất bản trước.

**Rủi ro:** đổi alt trong một chỗ làm nội dung đã xuất bản ở nhiều bài thay đổi; hoặc lưu nháp bản dịch mới làm mất bản dịch cũ đã được duyệt.

**Đề xuất:**

- Metadata ở Media là mặc định lúc gắn ảnh vào nội dung. Mỗi phiên bản nội dung lưu alt/caption theo lần sử dụng ảnh của chính nó.
- Sửa mặc định Media không cập nhật âm thầm các bài đã xuất bản; sửa trong editor chỉ tác động bản nháp cho đến khi Xuất bản mẫu.
- Nội dung và trạng thái duyệt của từng locale thuộc đúng phiên bản nháp hoặc xuất bản. Public preview đọc `publishedVersion`; chỉ fallback VI khi bản xuất bản của locale chưa có bản dịch được duyệt.
- Bản JA đang xuất bản được giữ khi người dùng đang sửa bản nháp JA mới. Việc đánh dấu duyệt bản dịch chưa có thao tác xuất bản không tự đổi website.

**AC cần bổ sung vào AC-CMS-06/07:** hai bài A/B dùng cùng ảnh; chỉ lưu nháp alt/caption của A thì public A/B giữ nguyên; xuất bản A chỉ thay A. Bài có JA đã xuất bản v1, lưu nháp JA v2 thì public vẫn v1; xuất bản v2 mới thay đổi. Kiểm tra kết quả cả trong preview CMS và public route bằng điều hướng SPA của phiên locale tương ứng.

### R4 — Tạm đóng tuyển sinh cần chặn theo chương trình được chọn ở mọi đường vào F06

**Mức độ: cần làm rõ phạm vi và AC trước code.** Phân hệ: CMS-P03.

**Bằng chứng:** [SPEC §3.3 và AC-CMS-05](https://github.com/Kenbinhoainam/WebMinhDuc/blob/5166c05181b1b1620eae5c4cd168a496e013b33c/docs/specifications/cms-demo/CMS-DEMO-SPEC.md) chỉ minh họa khóa F06 trên trang chi tiết chương trình đã đóng. [Education.tsx tại PR #19](https://github.com/Kenbinhoainam/WebMinhDuc/blob/0bee09bfabafe5e6119906c05156f377eaa70133/src/Education.tsx) có form ở trang danh sách và các trang chi tiết; dropdown cho chọn các chương trình, hàm submit nhận chương trình đang chọn. Hiện chưa có quy tắc kiểm tra trạng thái chương trình trong submit.

**Suy luận kỹ thuật:** chỉ ẩn CTA của một trang chi tiết có thể vẫn cho gửi chương trình đã đóng từ trang danh sách hoặc trang khác.

**Đề xuất để PO duyệt trong CMS-P03:**

- Ghi rõ tạm đóng tuyển sinh là **hành vi mẫu mới đề xuất**, không gọi là hoàn toàn không thay đổi nghiệp vụ chỉ vì trường form được giữ nguyên.
- F06 kiểm tra trạng thái của chương trình **đang được chọn**, từ snapshot đã xuất bản mẫu tại thời điểm gửi, ở mọi đường vào.
- Chương trình đóng: hiện lý do, không tạo biên nhận/bản ghi F06. Chương trình mở: xử lý theo quy tắc hiện có.
- F05 tiếp tục nhận tư vấn. Không đổi trường bắt buộc/tùy chọn hiện có của F05/F06; các lựa chọn “Chưa chọn”/“Khác” giữ quy tắc đã xác nhận.
- Hồi quy F04 cho việc làm nội bộ cùng các đường F03 khi nối dữ liệu tuyển dụng mới.

**AC-CMS-05 cần bổ sung:** đóng `tu-xa-quan-tri` → vào `/education?form=F06`, chọn chương trình đóng → gửi bị chặn, không tăng hồ sơ; đổi sang chương trình mở → tạo đúng một hồ sơ. Kiểm tra thêm từ trang chi tiết chương trình khác và luồng tư vấn F05.

### R5 — Bổ sung các nhánh AC còn thiếu để kiểm chứng hành vi đã cam kết

**Mức độ: bổ sung đặc tả nghiệm thu; không yêu cầu test runtime ở bước này.**

| AC hiện có | Nội dung cần bổ sung |
|---|---|
| AC-CMS-01, AC-CMS-13 | Kiểm tra kết quả ba nút bảo vệ thay đổi chưa lưu: Tiếp tục/Escape giữ editor và dữ liệu; Lưu & rời với dữ liệu hợp lệ lưu rồi đến đúng đích; dữ liệu không hợp lệ ở lại và focus lỗi; Bỏ & rời mở lại bản lưu gần nhất. Các thao tác này không tự xuất bản. |
| AC-CMS-07 | Bổ sung public preview cho bản dịch/fallback, không chỉ Modal CMS. Thử cả tình huống bản dịch published cũ và draft mới. Dùng đúng contract locale; không đòi giữ dữ liệu sau Header đổi ngôn ngữ gây reload. |
| AC-CMS-12 | Thêm CMS-P04 vào truy vết Reset; chuẩn bị ảnh/alt/caption và bản dịch đã sửa, kiểm tra tất cả trở về seed sau xác nhận. Mỗi kịch bản demo xác định rõ reset/seed để việc đóng MD001 ở một kịch bản không làm sai kịch bản sau. |
| AC-CMS-11 và regression hiện có | Bảo toàn đủ F01–F06 và URL biên nhận cũ, không chỉ hai form chính; kế thừa test còn phù hợp thay vì viết lại toàn bộ. |
| AC-CMS-13/14 | Vào ADMIN từ URL locale khác, kiểm tra UI và metadata tiếng Việt, rồi quay lại public route đúng locale. Chứng minh locale của nội dung xem trước độc lập với UI CMS. |

Thêm ghi chú kỹ thuật để đáp ứng các AC đã có, **không phải quyết định PO mới**:

- [RouteMetadata.tsx](https://github.com/Kenbinhoainam/WebMinhDuc/blob/0bee09bfabafe5e6119906c05156f377eaa70133/src/seo/RouteMetadata.tsx) đang lấy title và document lang từ metadata/locale tĩnh. Cần đưa cơ chế metadata runtime của bài mới/sửa và boundary locale CMS vào phạm vi đối chiếu; chỉ đổi UI không đủ đạt AC-CMS-04.
- Prototype có prerender; nếu dùng `useSyncExternalStore` cần server snapshot phù hợp, dữ liệu seed nhất quán khi hydrate, snapshot ổn định/immutable và không truy cập browser globals khi prerender. Đây là yêu cầu tương thích của giải pháp đã được đề xuất, không phải đổi framework. Nguồn chính thức: [React useSyncExternalStore](https://react.dev/reference/react/useSyncExternalStore).
- Giữ `noindex` và không ghi runtime edits thành bản xuất bản thật.

### R6 — Cập nhật đúng trạng thái chức năng AI đã được chọn

**Mức độ: sửa câu chữ/phạm vi; không cần PO chọn lại.**

**Bằng chứng:** [SPEC §7, hàng Trợ lý AI](https://github.com/Kenbinhoainam/WebMinhDuc/blob/5166c05181b1b1620eae5c4cd168a496e013b33c/docs/specifications/cms-demo/CMS-DEMO-SPEC.md) vẫn ghi production “phạm vi tùy chọn riêng AI-01”. PO đã xác nhận AI tích hợp trong CMS, tạo nháp Website/Facebook/Zalo/kịch bản TikTok từ thông tin đã duyệt; marketing kiểm tra/chỉnh sửa/đăng.

**Cách ghi đề nghị:**

> “Chức năng AI tạo bản nháp bốn kênh trong CMS là hạng mục mở rộng đã được chọn. Prototype mô phỏng; đặc tả kỹ thuật, hạn mức và tích hợp API thật được xử lý ở giai đoạn production sau khi duyệt tương ứng.”

Trong danh sách hoãn, tách **phần triển khai AI thật đã chọn** khỏi các chức năng **chưa được chọn** như tự đăng mạng xã hội, sinh video TikTok hoặc dịch AI. Không ghi giá, VAT, điều kiện hợp đồng hay thông tin riêng của khách hàng trong tài liệu công khai.

## 3. Bảng sáu đặc tả để PO xem xét

Đây là đề nghị review, chưa là phê duyệt. “Đủ để trình duyệt” không có nghĩa đã triển khai hay test Pass.

| Đặc tả | Phạm vi giữ lại | Kết luận review | Điều kiện / lựa chọn cần phản ánh trong bản sửa |
|---|---|---|---|
| CMS-P01 — Khung quản trị & Tổng quan | Layout riêng, 6 mục điều hướng, KPI dữ liệu phiên, reset và xem website | **Đủ hướng thiết kế để trình duyệt** | Giữ DEC-CMS-01/02; bổ sung các nhánh AC ở R5, nhất là locale ADMIN và focus |
| CMS-P02 — Nội dung website | 15 bài seed + bài mới; hai loại khối nội dung đại diện; editor, nháp, preview, xuất bản mẫu | **Cần chỉnh đặc tả** | R1/R2/R3; PO duyệt phạm vi DEC-CMS-03 và phương án slug đề nghị; chốt publish nội dung đang thấy |
| CMS-P03 — Việc làm & Tuyển sinh | 8 việc làm, 3 chương trình; sửa nội dung/trạng thái, giữ ID/slug và liên kết form | **Cần chỉnh đặc tả** | R1/R4; PO chấp nhận rõ hành vi tạm đóng tuyển sinh, F06 bị chặn theo chương trình được chọn và F05 tiếp tục tư vấn |
| CMS-P04 — Media & Bản dịch | Kho ảnh được chọn, alt/caption, panel 5 locale; không upload/dịch AI thật | **Cần làm rõ quy tắc phiên bản** | R3/R5; PO duyệt phạm vi kho ảnh DEC-CMS-06; không làm thay đổi ngầm nội dung đã xuất bản |
| CMS-P05 — Hồ sơ F01–F06 | Kế thừa tiếp nhận, tìm/lọc, phân công, 3 trạng thái, cảnh báo trùng, CSV và reset | **Đủ hướng thiết kế để trình duyệt** | Giữ DEC-CMS-04, hồi quy đủ các form; không thêm gộp hồ sơ/Sheets thật |
| CMS-P06 — Trợ lý AI mẫu | 4 kênh, đầu ra mô phỏng, marketing sửa, lưu CMS hoặc sao chép | **Cần chỉnh đặc tả** | R1/R6; PO duyệt giới hạn nguồn published snapshot cho demo và công tắc lỗi DEC-CMS-07 |

### Các đề xuất còn chờ duyệt theo sổ quyết định

- **DEC-CMS-03:** loại nội dung chỉnh được ở đợt mẫu.
- **DEC-CMS-05:** giữ dữ liệu trong cùng phiên SPA; reload/tab mới/reset trở về seed.
- **DEC-CMS-06:** phạm vi kho Media.
- **DEC-CMS-07:** mô phỏng lỗi AI và truy vết nguồn.
- **DEC-CMS-08:** thực thi trên PR #19 hoặc nguồn kế thừa đã được xác minh.

Cụm “0 câu hỏi mở” trong hồ sơ hiện tại không chuyển các đề xuất này thành Approved. Bản sửa cần giữ trạng thái ứng viên cho tới khi PO duyệt đúng phiên bản.

## 4. Hướng xử lý tài liệu tiếp theo

1. Cập nhật có kiểm soát bốn tài liệu của PR #20; đề nghị phiên bản ứng viên `v1.0.1` và changelog gắn R1–R6.
2. Bổ sung bảng xử lý review: điểm nhận xét, vị trí sửa, cách giải quyết, đề xuất nào cần PO duyệt. Nếu không áp dụng một đề nghị, giải thích bằng căn cứ cụ thể.
3. Giữ ba quyết định đã ghi nhận; không đánh dấu các đề xuất mới Approved thay PO.
4. Giữ tất cả AC ở trạng thái Chưa kiểm tra. Không tạo implementation waves hay code tasks trước phê duyệt SDD.
5. Commit/push tài liệu và xác minh remote SHA. Trình lại bảng sáu đặc tả với phiên bản cuối để PO duyệt; sau đó mới lập kế hoạch triển khai.

Đây là công việc hoàn thiện đặc tả, không phải kế hoạch triển khai mã nguồn.

## 5. Giới hạn review và bàn giao

- Review dựa trên hồ sơ PR #20 tại SHA cố định và phần source PR #19 liên quan; chưa chạy ứng dụng, chưa xem CMS mới vì CMS mới chưa được triển khai.
- Không coi các rủi ro suy luận từ source là lỗi runtime đã tái hiện.
- Không yêu cầu dựng backend, xác thực thật, AI provider thật, API key hoặc kiểm thử mọi thiết bị vật lý để hoàn tất bước duyệt đặc tả.
- Không yêu cầu merge toàn bộ PR hay đóng Issue #7 trước khi hoàn thiện CMS spec.
- Báo cáo là một tệp mới trên nhánh tài liệu riêng, nhằm giữ nguyên bốn tài liệu Gemini để PO/Gemini đối chiếu. Không merge vào `prototype`; việc này không tạo thay đổi Site/Pages trong lượt review.
- Khi có kế hoạch merge vào nhánh phục vụ Pages, phải đánh giá lại ảnh hưởng phát hành theo governance hiện hành.

## Nguồn

- [PR #20](https://github.com/Kenbinhoainam/WebMinhDuc/pull/20) và [P1-CMS tại SHA được review](https://github.com/Kenbinhoainam/WebMinhDuc/blob/5166c05181b1b1620eae5c4cd168a496e013b33c/docs/specifications/cms-demo/CMS-CURRENT-STATE.md).
- [SPEC](https://github.com/Kenbinhoainam/WebMinhDuc/blob/5166c05181b1b1620eae5c4cd168a496e013b33c/docs/specifications/cms-demo/CMS-DEMO-SPEC.md), [AC](https://github.com/Kenbinhoainam/WebMinhDuc/blob/5166c05181b1b1620eae5c4cd168a496e013b33c/docs/specifications/cms-demo/CMS-ACCEPTANCE-CRITERIA.md), [sổ quyết định](https://github.com/Kenbinhoainam/WebMinhDuc/blob/5166c05181b1b1620eae5c4cd168a496e013b33c/docs/specifications/cms-demo/CMS-DECISIONS.md).
- [PR #19](https://github.com/Kenbinhoainam/WebMinhDuc/pull/19), [Education.tsx](https://github.com/Kenbinhoainam/WebMinhDuc/blob/0bee09bfabafe5e6119906c05156f377eaa70133/src/Education.tsx), [RouteMetadata.tsx](https://github.com/Kenbinhoainam/WebMinhDuc/blob/0bee09bfabafe5e6119906c05156f377eaa70133/src/seo/RouteMetadata.tsx), [editorial-data.ts](https://github.com/Kenbinhoainam/WebMinhDuc/blob/0bee09bfabafe5e6119906c05156f377eaa70133/src/editorial-data.ts), [EditorialPages.tsx](https://github.com/Kenbinhoainam/WebMinhDuc/blob/0bee09bfabafe5e6119906c05156f377eaa70133/src/EditorialPages.tsx), [seo/routes.ts](https://github.com/Kenbinhoainam/WebMinhDuc/blob/0bee09bfabafe5e6119906c05156f377eaa70133/src/seo/routes.ts).
- [Master requirements ứng viên](https://github.com/Kenbinhoainam/WebMinhDuc/blob/983c90e523d61da3a6eadb34d50dd1894dd2d639/docs/requirements/master-requirements.md), [GitHub operations policy](https://github.com/Kenbinhoainam/WebMinhDuc/blob/983c90e523d61da3a6eadb34d50dd1894dd2d639/docs/governance/github-operations-policy.md), [source precedence](https://github.com/Kenbinhoainam/WebMinhDuc/blob/983c90e523d61da3a6eadb34d50dd1894dd2d639/docs/governance/source-of-truth.md).
