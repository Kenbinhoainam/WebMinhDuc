# Phương án preview riêng để MASTER review

**Trạng thái** · Chưa phát hành. Source W1 nằm trong [Draft PR #32](https://github.com/Kenbinhoainam/WebMinhDuc/pull/32). Chưa có integration SHA cuối, site ID, deployment revision hoặc URL CMS để nghiệm thu.

| Hạng mục | Phụ trách và thao tác |
|---|---|
| Đích | MASTER/PO xác nhận site preview riêng trên kênh Sites của dự án cùng site ID được phép sau H2. Giữ nguyên site canonical, GitHub Pages và domain hiện tại. |
| Người xem | Áp dụng audience đã được phép của preview riêng, kiểm quyền bằng phiên người xem phù hợp. Giữ noindex và robots trên output phục vụ. |
| Mapping | D đóng băng integration SHA của nhánh feature sau khi tiếp nhận E/F/G. Ghi PRs, runtime/lockfile, kết quả build/hydration/H2, build profile và origin đã duyệt. |
| Phát hành | Owner có quyền ghi lại revision đang chạy, kiểm định danh đích/audience, rồi dùng workflow preview được phép cho đúng source. |
| Kiểm lại | Mở URL thật. Kiểm /admin-demo, receipt, ngôn ngữ VI từ EN/JA, đường dẫn asset, reset và hành trình public SPA. Ghi thời điểm Asia/Bangkok, site/deployment ID, revision, URL, audience, người kiểm và bằng chứng. |
| Quay lui | Nếu sai source, audience hoặc hành trình chính, owner đưa preview về revision trước đã ghi. Nếu là preview mới, owner thu hồi riêng bản preview đó theo quyền phát hành đã cấp. Mở lại đích và ghi trạng thái thực tế. |

D bàn giao build/QA; MASTER điền destination và authorization trước phát hành. PO review sau khi có receipt từ lần mở preview thực tế.
