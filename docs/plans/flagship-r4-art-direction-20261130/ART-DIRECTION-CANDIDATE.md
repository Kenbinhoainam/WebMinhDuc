# ART-DIRECTION-CANDIDATE — 3 Định hướng Thiết kế Flagship & Phương án Ưu tiên

- **Tài liệu:** `ART-DIRECTION-CANDIDATE.md` · **Workstream:** Task R4 (Flagship Art Direction & UX Elevation)
- **Trạng thái:** `CANDIDATE_FOR_PO_REVIEW` (tách rõ phần triển khai ngay theo Public SDD PR `#37` và phần cần quyết định mới từ PO).
- **Bất biến được bảo toàn tuyệt đối ở cả 3 hướng:**
  - Sitemap 2 cấp đúng **7 nhóm / 14 mục con** (`src/navigation.ts`), desktop hover không mũi tên, mobile drawer.
  - Đủ **5 ngôn ngữ** (`vi`, `en`, `zh-Hans`, `ko`, `ja`) có quốc kỳ.
  - Logo thương hiệu Minh Đức Vina nguyên bản, Video giới thiệu 16:9 gốc (132,13s, không loop, màn kết thương hiệu 2 CTA).
  - 6 biểu mẫu `F01–F06` (biên nhận demo trong bộ nhớ phiên), CMS contracts `CMS-P01..06` và cấu trúc 8 khối trang chủ.

---

## 1. Tổng quan 3 Định hướng Nghệ thuật Khác biệt

| Trục định hướng | **Hướng A — Industrial Precision Editorial** *(Khuyến nghị ưu tiên)* | **Hướng B — Warm Human-Centric Workforce** | **Hướng C — Executive Dark-Anchor Authority** |
|---|---|---|---|
| **Khái niệm cốt lõi** | Kiến trúc công nghiệp chính xác kết hợp biên tập cao cấp (B2B FDI chuẩn mực + B2C minh bạch) | Ấm áp, gần gũi con người & cộng đồng người lao động miền Bắc | Đẳng cấp tư vấn điều hành cấp cao kiểu Korn Ferry / McKinsey |
| **Cảm giác thương hiệu** | Đáng tin cậy, kỷ luật, chuyên nghiệp chuẩn nhà máy FDI Nhật/Hàn/Đài/Âu | Thân thiện, nhân bản, dễ tiếp cận với công nhân phổ thông & sinh viên | Quyền lực, tinh hoa, hướng tới ban giám đốc & tập đoàn lớn |
| **Tỷ lệ bề mặt** | 65% Trắng sắc nét · 25% Sương kiến trúc lạnh/ấm · 10% Navy sâu `#10233d` | 60% Trắng kem ấm `#faf9f6` · 30% Xanh dịu · 10% Đỏ ấm | 40% Navy đậm `#0d1e36` · 45% Trắng · 15% Xám đá |
| **Độ phù hợp 2 nhóm B2B + B2C** | **Rất cao (Cân bằng tối ưu 50/50)** | Cao cho B2C, hơi nhẹ đô cho FDI B2B | Rất cao cho FDI B2B, hơi xa cách với công nhân phổ thông |
| **Khả năng triển khai trên codebase hiện tại** | **Cao (85% tái dùng CSS/DOM, nâng cấp token + layout sạch)** | Trung bình–Cao (cần chỉnh lại tone màu nền & ảnh nhiều hơn) | Trung bình (nhiều dải dark-mode làm tăng rủi ro tương phản 5 locale & ảnh hiện có) |

---

## 2. Phân tích Chi tiết Từng Hướng Thiết kế

### HƯỚNG A (KHUYẾN NGHỊ ƯU TIÊN): **Industrial Precision Editorial**
> *"Kỷ luật của nhà máy FDI hiện đại — Sự rõ ràng của một đối tác nhân lực tin cậy."*

1. **Design Concept:** Lấy cảm hứng từ kiến trúc công nghiệp hiện đại miền Bắc (kính, thép xanh đậm, ánh sáng tự nhiên, đường lưới chính xác) kết hợp tư duy biên tập rõ ràng. Loại bỏ hoàn toàn cảm giác "xanh pastel template AI" bằng **đường kẻ kiến trúc `1px`**, **bề mặt trắng tinh khiết + xám sương lạnh `#f4f7fb`**, và **các dải neo Navy đậm `#10233d`** đặt có chủ đích tại các điểm chứng minh năng lực.
2. **Brand Expression:** Minh Đức Vina hiện lên như một **đối tác hạ tầng nhân lực bài bản** (không phải môi giới thời vụ): màu xanh thương hiệu `#1b489d` giữ vai trò nhận diện & điều hướng, Navy sâu `#10233d` giữ vai trò uy tín & cấu trúc, đỏ Minh Đức `#bd1e2d` được tiết chế nghiêm ngặt chỉ dành cho CTA chuyển đổi chính, đường kẻ eyebrow và dấu hiệu trạng thái trọng yếu.
3. **Typography Hierarchy:**
   - *Trong phạm vi SDD hiện hành (W1 ngay lập tức):* Chuẩn hóa triệt để thang chữ `Inter` (Display, `font-weight: 700`, tight tracking `-0.03em` cho Latin, `0` cho CJK) + `Roboto` (Body, `16px / 1.65`), khóa `tabular-nums` cho toàn bộ số liệu, lương, timestamp, MST.
   - *Đề xuất nâng cấp PO (`DEC-R4-01`, `SPEC_PENDING_PO`):* Nâng cặp font sang **`Plus Jakarta Sans` (Display) + `Be Vietnam Pro` / `Inter` (Body)** (hỗ trợ dấu tiếng Việt xuất sắc, tự host `.woff2`, fallback `Noto Sans SC/KR/JP` cho CJK) để tạo cá tính thương hiệu khác biệt hoàn toàn với template Inter+Roboto đại trà.
4. **Color System:**
   - Canvas: `#ffffff` · Surface Mist: `#f4f7fb` · Surface Tinted: `#eaf2fc` · **Anchor Dark: `#10233d`** (kích hoạt từ `--md-surface-dark`).
   - Ink Primary: `#0f243d` (tương phản 14.8:1 trên trắng) · Ink Secondary: `#425b76` (6.8:1) · Hairline Border: `#d2dfee`.
   - Brand Accent: Primary Red `#bd1e2d` (hover `#971827`) · Brand Blue `#1b489d` (hover `#143a7b`).
   - Semantic Tokens (mới): Success `#157347` / `#e8f5ee`, Warning `#9a5b00` / `#fff6e5`, Danger `#b42318` / `#fef0ef`, Info `#1558b0` / `#ebf3ff`.
5. **Layout:** Một trục lưới duy nhất: **`1280px` content rail** (`1440px` header/wide shell), 12 cột desktop (`24px` gutter), 8 cột tablet, 4 cột mobile. Sửa triệt để grid 5 dịch vụ từ `3+2` hẫng góc sang **bố cục Asymmetric Bento 2+3** (2 dịch vụ cốt lõi *Cung ứng nhân lực* & *Cho thuê lao động* chiếm hàng trên tỷ lệ lớn `1fr 1fr` dạng ngang `16:10`, 3 dịch vụ còn lại xếp hàng dưới `1fr 1fr 1fr` cân đối 100% không thừa khoảng trắng!).
6. **Imagery Treatment:** Ảnh thật Minh Đức luôn sắc nét ở nửa trên với **directional bottom scrim** (`0% → 45% → 88%`), bo góc chuẩn `12px`, viền mảnh `1px solid rgba(16,35,61,.08)`. Ảnh chân dung/bảng hiệu văn phòng (`/contact`) dùng khung split `<img>` đúng tỷ lệ `4:3` (không cắt đầu/bảng hiệu). Ảnh About Home đổi từ vòng tròn `50%` sang khung biên tập `4:3` có thẻ chú thích địa bàn Bắc Ninh – Quảng Ninh.
7. **Motion Language:** Kỷ luật `T0–T4 (0/120/180/240/320ms)`, 1 đường cong giảm tốc `cubic-bezier(0.22, 1, 0.36, 1)` thống nhất giữa CSS và JS. Xóa toàn bộ transition `>320ms`, sửa `overflow: clip` sau khi reveal xong, thêm micro-interaction tinh tế (arrow nudge `2px`, bookmark micro-pop, nav underline trượt mượt, toast `T22` góc dưới trái).
8. **Header / Hero Experience:** Giữ trọn `DEC-PUB-01 (OPT-01A)`: Video 16:9 nền navy đặc, pill logo `104×60px` giữ ổn định quang học cả ở màn kết sáng (không biến mất làm chìm chữ `MINH ĐỨC` trên khung cửa kính tối như hiện tại!), thêm top-veil tinh tế cho thanh menu trên màn kết sáng và safe-zone submenu `>= 324px` ở `1440px`.
9. **B2B / B2C Journey:**
   - **B2B:** Hero CTA `"Gửi nhu cầu nhân lực"` → Giải pháp 2+3 → Dải neo Navy đậm hiển thị 4 chỉ số + bằng chứng KCN → Bảng so sánh mô hình → Form F01 rút gọn nhóm trực quan (có thanh tiến độ 2 nhóm: Thông tin liên hệ + Quy mô nhân lực).
   - **B2C:** Hero CTA `"Tìm việc"` → Thanh tìm việc + bộ lọc nhanh (KCN, tay nghề, ca) → Thẻ việc làm nổi bật mức thu nhập & nút `"Xem & Ứng tuyển"` rõ ràng + nút lưu việc có Toast `T22` → Khối hỗ trợ Zalo/Hotline 1 chạm.
10. **Responsive Behavior:** Chuẩn hóa về **5 breakpoint chuẩn** (`480 / 640 / 768 / 1024 / 1280px` + container wide `1440px`), xóa sạch 34 breakpoint rời rạc. Khôi phục nút Việc đã lưu trên mobile (`<=575px`), đảm bảo 100% touch target `>= 44×44px`, bảng so sánh chuyển sang thẻ xếp cặp dưới `768px`, `0px` tràn ngang từ `320px` đến `1920px` và `200%` zoom.
11. **Before / After Intent:** Chuyển từ "website HR2B đổi màu xanh pastel với nhiều lớp CSS chắp vá" → **"Nền tảng nhân lực công nghiệp Flagship sắc sảo, chuẩn FDI, đồng bộ hoàn toàn giữa Public và CMS"**.

---

### HƯỚNG B: **Warm Human-Centric Workforce**
> *"Gần gũi, minh bạch và đồng hành cùng từng người lao động & nhà máy."*

- **Design Concept:** Nhấn mạnh yếu tố con người Việt Nam — dùng nền giấy ấm (`#faf9f6`, `#f2efe9`) kết hợp xanh Minh Đức `#1b489d` và đỏ ấm `#c22735`, giảm độ "lạnh công nghiệp".
- **Brand Expression:** Cảm giác thân thiện, tin cậy như một trung tâm kết nối việc làm cộng đồng chất lượng cao; ưu tiên ảnh chân dung thực địa, câu chuyện người lao động và nút Hotline/Zalo nổi bật.
- **Typography Hierarchy:** `Be Vietnam Pro` (Display + Body, trọng số mềm hơn `600/700`, line-height thoáng `1.7`), bo góc lớn hơn (`16px` card, `999px` pill controls).
- **Color System:** Warm Paper `#faf9f6`, Warm Sand `#f1ede6`, Navy Ink `#1a2b42`, Brand Blue `#1b489d`, Brand Red `#bd1e2d`.
- **Layout:** Bố cục thẻ rộng thoáng, tăng tỷ trọng khối *Đồng hành người lao động* và *Câu chuyện tuyển dụng*.
- **Imagery Treatment:** Tăng độ sáng ảnh thật, dùng khung bo `16px` kèm viền ấm, hạn chế tối đa phủ tối.
- **Motion Language:** Mềm mại hơn (`180–280ms`, `cubic-bezier(0.16, 1, 0.3, 1)`), ưu tiên fade nhẹ và trượt ngắn `6px`.
- **Header / Hero Experience:** Giữ video 16:9; màn kết chuyển sang nền sáng ấm có dải kính mờ nhẹ phía trên header.
- **B2B / B2C Journey:** Rất mạnh cho B2C (công nhân phổ thông, tuyển sinh F05/F06), nhưng độ "sắc" cho giám đốc nhân sự FDI Hàn/Nhật/Đài yếu hơn Hướng A.
- **Responsive Behavior:** Ưu tiên mobile-first (`320/390px`) với thanh hành động nhanh Hotline/Zalo.
- **Before / After Intent:** Giảm cảm giác lạnh lẽo, tăng thiện cảm B2C; nhưng có rủi ro trông giống cổng việc làm phổ thông hơn là đối tác nhân lực B2B quy mô lớn.

---

### HƯỚNG C: **Executive Dark-Anchor Authority**
> *"Tư vấn nhân lực & tổ chức doanh nghiệp đẳng cấp tập đoàn."*

- **Design Concept:** Xen kẽ mạnh mẽ các băng nền tối Navy sâu (`#0c1b33`, `#12263f`) với các khối biên tập trắng có đường kẻ mảnh, theo tinh thần Korn Ferry / McKinsey / BCG.
- **Brand Expression:** Uy quyền, tinh tế, hướng mạnh tới dịch vụ *Headhunt*, *Cho thuê lao động quy mô lớn* và *Setup cơ cấu tổ chức & phần mềm*.
- **Typography Hierarchy:** `Space Grotesk` hoặc `Plus Jakarta Sans` (Display lớn `clamp(40px, 5vw, 68px)`, tracking `-0.035em`) + `Inter` (Body), dùng chỉ mục đánh số (`01 / 02 / 03`) cho từng dịch vụ và quy trình.
- **Color System:** Deep Navy `#0c1b33` (40% trang), Crisp White `#ffffff` (45%), Cool Slate `#f1f5f9` (15%), Accent Crimson `#bd1e2d`.
- **Layout:** Asymmetric editorial grids (tỷ lệ 4:8, 5:7), nhiều khoảng trắng kiến trúc, bảng biểu tối giản không viền dọc.
- **Imagery Treatment:** Ảnh độ tương phản cao, khung vuông sắc (`8px` radius), viền hairline sáng trên nền tối.
- **Motion Language:** Sắc, gọn (`120–240ms`), nhấn mạnh trượt ngang tinh tế của đường kẻ và số đếm.
- **Header / Hero Experience:** Tương phản rất mạnh khi chuyển từ video 16:9 sang dải Navy đầu tiên ngay dưới hero.
- **B2B / B2C Journey:** Xuất sắc cho B2B FDI, nhưng nền tối dày đặc trên mobile dưới ánh nắng nhà máy làm giảm độ dễ đọc cho công nhân phổ thông tìm việc (B2C) và tăng rủi ro contrast trên 5 ngôn ngữ.
- **Responsive Behavior:** Cần kiểm soát chặt tương phản chữ trắng/xám trên nền tối ở màn hình nhỏ và thiết bị độ sáng thấp.
- **Before / After Intent:** Lột xác mạnh nhất về mặt thị giác "luxury corporate", nhưng **chi phí bảo trì contrast cao** và có nguy cơ lệch tệp công nhân phổ thông.

---

## 3. Lựa chọn Ưu tiên & Phân tích Trade-off

### Quyết định Đề xuất: Chọn **Hướng A — Industrial Precision Editorial**

| Tiêu chí đánh giá | Hướng A (Chọn) | Hướng B | Hướng C |
|---|---|---|---|
| **Cân bằng B2B (FDI) & B2C (Công nhân/Học viên)** | **9.5/10** — Uy tín với HR FDI, minh bạch dễ đọc với công nhân | 7.5/10 — Thiên B2C | 7.0/10 — Thiên B2B |
| **Độ tương thích với Public SDD (`SPEC-PUB-01..05`) & CMS** | **9.5/10** — Không phá bất kỳ AC hay DOM contract nào | 8.0/10 | 6.5/10 — Cần sửa nhiều CSS hơn |
| **Hiệu quả trên 5 ngôn ngữ (`vi/en/zh/ko/ja`)** | **9.5/10** — Nền sáng chủ đạo bảo vệ nét CJK nhỏ | 9.0/10 | 7.5/10 — Chữ CJK mảnh trên nền tối dễ lóa |
| **Độ khác biệt (thoát khỏi "template AI")** | **9.0/10** — Lưới 2+3 Bento, dải neo Navy, hairline architecture, directional scrim | 7.5/10 | 9.5/10 |
| **Rủi ro hồi quy trong W1/W2** | **Thấp** | Trung bình | Cao |

### Trade-off Minh bạch
- **Đánh đổi chấp nhận:** Hướng A không "kịch tính tối màu" bằng Hướng C ở trang chủ, nhưng đổi lại **độ đọc vượt trội ngoài thực địa nhà máy**, **khả năng triển khai sạch trong W1/W2 mà không vỡ 25 AC Public + 16 AC CMS**, và **đồng bộ hoàn hảo với giao diện CMS Admin (`/admin-demo/`)** (vốn cần nền sáng để biên tập bảng biểu/nội dung dài).
- **Khả năng tích hợp R1–R3 khi bàn giao:** Hướng A được thiết kế dạng module (slot ảnh thật, slot số liệu xác minh, slot chứng nhận/đối tác), nên khi R1 (facts/copy), R2 (curated photography) và R3 (video posters/chapters) hoàn tất, chỉ cần nạp asset vào đúng tỷ lệ khung đã định nghĩa mà không cần vẽ lại layout.
