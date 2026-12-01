# Production readiness · báo cáo tại W0

**Chưa đủ bằng chứng để PO nghiệm thu Flagship hoặc quyết định release.** R2 + CMS v1.0.1 đã có bằng chứng H2 tại `7c02dbb4a60d8b1557a82680e183cdb52b43526f`. Cloudflare đã build candidate W0 từ nhánh `preview` trên đúng SHA. W0 đạt trên alias và [deployment bất biến](https://05d04fab-webminhduc.keybinhoainam.workers.dev/), cùng khớp artifact CI. Các cổng 25 AC Public, hồi quy CMS độc lập trên candidate tích hợp và PO review thuộc các wave sau. [H2](https://github.com/Kenbinhoainam/WebMinhDuc/issues/25#issuecomment-7253668051) · [Preview receipt](PREVIEW-DEPLOYMENT-RECEIPT.md)

| Phần bàn giao | Hiện trạng | Điều kiện sẵn sàng |
|---|---|---|
| Ứng dụng | React/Vite prototype, 5 locale, admin VI, dữ liệu demo theo phiên | W3 ghi mapping route/component/typed model, queue và trách nhiệm adapter cho Public, CMS, forms |
| Content workflow | Draft/Published và F01–F06 có oracle H2 lịch sử | QA chạy lại publish/search/slug, F01–F06 và reset; giữ ranh giới dữ liệu mô phỏng |
| Kỹ thuật & trải nghiệm | Source lineage và hosting delta đã kiểm; W1–W4 chưa có bản hợp nhất | Full SHA, CI, browser và scorecard trên artifact đúng hosting profile, assets có quyền |
| Vận hành | Deployment `05d04fab-5f69-475d-8cc4-92fa5ec4acd6` đạt smoke và fingerprint 553/553 trên immutable và alias | W1 dùng snapshot W0 làm mốc khôi phục; W5 cần receipt cho candidate mới |
| Hướng chuyển production | Đích dự kiến Next.js/TypeScript, Spring Boot/PostgreSQL và CMS thật | Handoff sau W4 nêu API/DTO ứng viên, nguồn dữ liệu, auth/phân quyền admin, persistence và bảo vệ PII; PO chốt hợp đồng production riêng |

[W0 đã đạt](https://github.com/Kenbinhoainam/WebMinhDuc/issues/40#issuecomment-7305176484). CMS-01 đã nhận receipt foundation. MASTER/Gemini xác nhận writer Public W1 trên #42. PO review Preview tại W5 và quyết định phát hành theo quy trình riêng. [Kế hoạch W1–W5](UPDATED-W1-W5-EXECUTION-PLAN.md) · [MASTER](https://github.com/Kenbinhoainam/WebMinhDuc/issues/40#issuecomment-7270210224)

P-ARCH #48 ở `14117ec541b9bcb58482b53187ee9ab7a40e32fd` còn 9 quyết định PARCH-PO-01..09. Công việc P1 có gate riêng về ADR, yêu cầu/thương mại, synthetic F01, auth, AC và custodian. [MASTER](https://github.com/Kenbinhoainam/WebMinhDuc/issues/40#issuecomment-7281573589)
