# MinhDucWeb · Production Architecture Candidate

**MDV2-PARCH v0.1.0-CANDIDATE · 30/11/2026 (Asia/Bangkok) · PRODUCTION_ARCHITECTURE_READY_FOR_PO_REVIEW**

Mốc bắt đầu dự kiến **01/12/2026**, sau Production Implementation Gate. Gói P-ARCH ghi hướng thiết kế để PO ra quyết định trên một SHA cụ thể. PR tài liệu, phê duyệt kỹ thuật, cho phép viết code, mở dữ liệu thật và phát hành là các hành động riêng.

## Phạm vi và bằng chứng

| Nguồn | Kết quả đối chiếu | Cách dùng |
|---|---|---|
| [Sprint 1 register v0.2](https://github.com/Kenbinhoainam/WebMinhDuc/blob/175c2ccda5e352b95373c58d34118fead8892e55/docs/sprint-1/requirements-register.md) và [O01–O10](https://github.com/Kenbinhoainam/WebMinhDuc/blob/175c2ccda5e352b95373c58d34118fead8892e55/docs/sprint-1/open-questions-and-decisions.md) | Nhu cầu B2B/B2C, 5 ngôn ngữ, 6 form, CMS custom, một loại quyền ADMIN, vận hành lead/Sheets được ghi lại | Dùng nhu cầu đã xác nhận, đối chiếu lại các chi tiết triển khai và phạm vi thương mại |
| [MDV2-REQ-01](https://github.com/Kenbinhoainam/WebMinhDuc/blob/0ae3b3e4c836ffdd06c7ccc87c2d450bcbd164ab/docs/requirements/master-requirements.md), [Register](https://github.com/Kenbinhoainam/WebMinhDuc/blob/0ae3b3e4c836ffdd06c7ccc87c2d450bcbd164ab/docs/requirements/requirements-register.md), [AC index](https://github.com/Kenbinhoainam/WebMinhDuc/blob/0ae3b3e4c836ffdd06c7ccc87c2d450bcbd164ab/docs/acceptance/acceptance-baseline.md) | Master v0.1.0-DRAFT, 50 mã D/AC/HD có mục lục. Đã đối chiếu HR-WEB-01 v1.2 và hai bản nghiệm thu v1.2, gồm bản chi tiết và bản tóm tắt. Cả ba là draft | HR-WEB-01 giữ vai trò nguồn lịch sử. Các bước nghiệm thu khách hàng đầy đủ và đầu vào thương mại được dẫn chiếu bằng ID/version trong quyết định theo quyền truy cập |
| [Issue #16](https://github.com/Kenbinhoainam/WebMinhDuc/issues/16), [ADR-0001 @ cf46bb48](https://github.com/Kenbinhoainam/WebMinhDuc/blob/cf46bb48fde2ccdb9a98644787f827b8e317e48c/docs/decisions/ADR-0001-production-tech-stack-candidate.md), [PR #17](https://github.com/Kenbinhoainam/WebMinhDuc/pull/17) | KT01–KT06 đã được PO chọn. PR #17 còn Draft | Next.js/TypeScript, Spring Boot/Java, custom CMS, PostgreSQL, VPS/Cloud tự quản. Chốt ADR và baseline ở gate |
| [Public SDD PR #37](https://github.com/Kenbinhoainam/WebMinhDuc/pull/37) @ `dae729523003654cc00b52e96f0cb33af70ece9e`, [P3 checkpoint](https://github.com/Kenbinhoainam/WebMinhDuc/issues/40#issuecomment-7253715654) | H1.5 Round 2 PASS 7/7, 5 DEC-PUB có hiệu lực cho prototype. Public AC 25/25 NOT_RUN ở snapshot P3 | Lấy hành vi và visual intent làm đầu vào chuyển đổi, rà chênh lệch W0–W5 trước khi chốt UI production |
| [CMS SDD PR #20](https://github.com/Kenbinhoainam/WebMinhDuc/pull/20), [Approval @ 87c28d3e](https://github.com/Kenbinhoainam/WebMinhDuc/blob/87c28d3e731a4e74ccf752ec6fdbd30aab42a3af/docs/specifications/cms-demo/CMS-APPROVAL-v1.0.1.md), [PR #39](https://github.com/Kenbinhoainam/WebMinhDuc/pull/39), [H2 QA](https://github.com/Kenbinhoainam/WebMinhDuc/blob/4a9d266b141e4e7b7779d6059c86538f9d7c2cd5/docs/plans/prototype-overhaul-20261129/results/H-qa/H2-CMS-INTEGRATION-QA.md) | Prototype CMS v1.0.1. H2 trên `7c02dbb4a60d8b1557a82680e183cdb52b43526f` đạt 16/16 AC, 30/30 subcase, 5/5 demo. HEAD PR #39 `555dc6184a8632aae49e881c04378362e5e78f2b` thêm handoff | Dùng làm baseline UX và test intent. Nghiệm thu production chạy lại qua API, DB, quyền và dữ liệu thật tại gate thích hợp |
| [MASTER #40 · W0](https://github.com/Kenbinhoainam/WebMinhDuc/issues/40#issuecomment-7270210224) | GitHub đọc lại main `0ae3b3e4`, preview `24d8db82`, prototype `994141da`. Receipt Pages `4485f93` là bằng chứng release riêng. Worker ở W0 chờ đối chiếu source SHA và deployment | Thiết kế hệ thống và hợp đồng có thể review song song. Chốt provenance trước khi đóng mapping Flagship hoặc dùng preview làm evidence |

| Lớp phạm vi | Candidate |
|---|---|
| Prototype | React/Vite, M01–M07, D-01–D-09, CMS-P01–P06 và các DEC-PUB cho dữ liệu mô phỏng. SDD/QA giữ dấu vết theo SHA riêng |
| MVP production đề xuất | Sitemap hai cấp 7 nhóm/14 mục con, 5 dịch vụ, việc làm và lọc, tuyển nội bộ, tuyển sinh, tin tức/liên hệ. CMS custom cho nội dung đã duyệt, job/chương trình, media, dịch và sáu nhóm hồ sơ. F01–F06, trạng thái H3, dedupe F03 và Sheets thủ công/hằng ngày theo nhu cầu ghi nhận. Chi tiết module, mapping và inclusion được PO chốt |
| Optional | AI, dịch bằng dịch vụ ngoài, automation nâng cao, báo cáo/dashboard và tích hợp ngoài ngoài baseline. Mỗi mục cần quyết định giá/phạm vi và kiểm tra dữ liệu ra ngoài |
| Future theo tín hiệu | Redis nếu đo được nút thắt truy vấn session/cache hoặc tải đa replica. Meilisearch nếu PostgreSQL đã đo và tối ưu vẫn không đạt mục tiêu latency/chất lượng tìm. Tách dịch vụ chỉ khi trách nhiệm, tải hoặc SLA đòi hỏi |

## Kiến trúc đề xuất

```mermaid
flowchart TD
    PUBLIC["Website công khai"] --> EDGE["Reverse proxy TLS"]
    ADMIN["ADMIN · CMS origin riêng"] --> EDGE
    EDGE --> WEB["Next.js · Public và CMS UI"]
    EDGE --> API["Spring Boot · API v1"]
    WEB --> API
    API --> DB["PostgreSQL · dữ liệu chuẩn"]
    API --> MEDIA["Kho media và tệp riêng"]
    API --> INTEGRATION["Sheets và email theo phạm vi đã duyệt"]
```

Next.js quản lý kết xuất, điều hướng, metadata, accessibility và UX CMS. Spring Boot là modular monolith sở hữu validation, quyền, lifecycle, publish và tích hợp. PostgreSQL là nguồn chuẩn cho hồ sơ, lịch sử, content revision và xuất bản theo locale. Kho media giữ bytes, DB quản lý metadata, quyền và trạng thái. Google Sheets là đích xuất có đối soát. CMS ghi qua cùng backend, dùng các use case theo domain. Mỗi domain sở hữu dữ liệu và các use case của nó.

Hợp đồng HTTP versioned phân namespace `/api/v1/public/**` và `/api/v1/cms/**`. Origin CMS tách từ reverse proxy. Endpoint public đọc phiên bản đã publish và nhận form theo schema server. Session ADMIN phía server và chống CSRF bảo vệ CMS. Mô hình publish tách revision bất biến, review theo locale và con trỏ published. Tích hợp ngoại vi có trạng thái retry/deduplication và xử lý ở sau transaction. Chốt schema chi tiết theo từng work item sau khi PO duyệt phạm vi. Liên kết thiết kế và hợp đồng tại bảng dưới.

## Cổng chuyển giao

| Cổng | Điều kiện có bằng chứng | Trạng thái 30/11 |
|---|---|---|
| Review P-ARCH | Có bộ tài liệu candidate, đối chiếu độc lập, quyết định mở, draft PR và SHA | Sẵn sàng để PO review |
| Production Implementation Gate | PO duyệt architecture/ADR và baseline thương mại đúng revision, xác nhận Dev/QA owner, code base SHA, phạm vi Sprint P1 và quyền bắt đầu. Có dependency/version review, contract slice và tiêu chí nghiệm thu slice | Chờ PO. **01/12/2026** là mục tiêu có điều kiện |
| Trước dữ liệu thật | Phê duyệt policy privacy/retention, tài khoản/MFA, upload scan và đối tác xử lý, nguồn nội dung có quyền, QA audit/restore cho phạm vi liên quan | Chờ quyết định, thiết lập và kiểm thử |
| Release | Preview đúng source/artifact và đối tượng, QA/UAT độc lập, migration/restore/rollback đã diễn tập, phê duyệt phát hành explicit | Chờ triển khai và nghiệm thu |

Các giả định P-ARCH gồm một web app có hai origin và Spring Boot modular monolith, staging tách production, phiên ADMIN phía server, Flyway và lát cắt F01 mở đầu. Tất cả nằm trong [ADR register](ADR-REGISTER.md) và [PO decision batch](PO-DECISIONS.md). Những quyết định thuần nghiệp vụ như graph trạng thái, merge hồ sơ và hành vi xuất theo tab vào backlog theo phạm vi có thể xác nhận.

## Rà soát kiến trúc

ARCH-F đối chiếu nguồn và kiểm chéo 15 tài liệu. Bản bàn giao đã thống nhất đường nhận F03, phạm vi F01 của Sprint P1, điều kiện trả biên nhận F04/F06, và mã nghiệm thu theo từng nguồn. Bước kiểm tra hợp đồng cover các thao tác, tham chiếu, tham số đường dẫn, bảo vệ CMS, sáu form và liên kết nội bộ. Đây là bằng chứng review contract/tài liệu. Test runtime, phê duyệt dữ liệu thật và release evidence được thu ở các cổng tương ứng.

## Mục lục bộ hồ sơ

| Đầu ra | Tài liệu |
|---|---|
| 01–03 | [Kiến trúc tổng thể](PRODUCTION-ARCHITECTURE-CANDIDATE.md) · [ADR register](ADR-REGISTER.md) · [Cấu trúc repository](REPOSITORY-STRUCTURE.md) |
| 04–07 | [Frontend](FRONTEND-ARCHITECTURE.md) · [Spring Boot](SPRING-BOOT-ARCHITECTURE.md) · [ERD](DATABASE-ERD.md) · [OpenAPI](OPENAPI-CONTRACT-CANDIDATE.yaml) |
| 08–11 | [CMS](CMS-ARCHITECTURE.md) · [Security](SECURITY-ARCHITECTURE.md) · [DevOps](DEVOPS-PLAN.md) · [Migration matrix](PROTOTYPE-MIGRATION-MATRIX.md) |
| 12–15 | [Test strategy](TEST-STRATEGY.md) · [Backlog](PRODUCTION-BACKLOG.md) · [Sprint P1 brief](SPRINT-1-PRODUCTION-BRIEF.md) · [PO decisions](PO-DECISIONS.md) |
