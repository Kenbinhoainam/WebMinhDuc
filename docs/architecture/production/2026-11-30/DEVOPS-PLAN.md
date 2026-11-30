# MinhDucWeb — Kế hoạch DevOps production

**Candidate · 30/11/2026 · P-ARCH** — Hồ sơ duyệt PO. Các giá trị hạ tầng và mục tiêu vận hành dưới đây là đề xuất cần xác nhận và đo trước phát hành.

## 1. Căn cứ triển khai và provenance của prototype

| Đối tượng | Bằng chứng đối chiếu ngày 30/11/2026 (UTC+7) |
| --- | --- |
| `main` | Default branch. GitHub compare xác nhận `0ae3b3e4c836ffdd06c7ccc87c2d450bcbd164ab`. [Đối chiếu](https://github.com/Kenbinhoainam/WebMinhDuc/compare/0ae3b3e4c836ffdd06c7ccc87c2d450bcbd164ab...main) |
| `preview` | GitHub compare xác nhận `24d8db82fb2331f7f1639c14121d9e4ce6246340`. Báo cáo Cloudflare Pages ghi lỗi thiếu tệp kiểm kê QA lịch sử khi build ở root. Source `preview` hiện đã xử lý riêng `ENOENT` và bỏ các tệp QA phụ thuộc khi thiếu inventory. Thành công của Cloudflare Pages build cần log triển khai từ nền tảng. [Báo lỗi](https://github.com/Kenbinhoainam/WebMinhDuc/issues/40#issuecomment-7269441030) · [SHA](https://github.com/Kenbinhoainam/WebMinhDuc/compare/24d8db82fb2331f7f1639c14121d9e4ce6246340...preview) |
| `prototype` | GitHub compare xác nhận HEAD `994141da4d153c6a148e93dfde270c5578f7d39e`, một commit hạ tầng Cloudflare trên release SHA `4485f93bf689acf1719c9344c74369d68a0f5efb`. Issue #40 ghi HTTP smoke cho release `4485f93b`, và Actions xác nhận các job build, deploy và report-build-status của run `46328448203` thành công. Cần metadata deployment mới nhất để xác định commit đang được Pages phục vụ. [Diff](https://github.com/Kenbinhoainam/WebMinhDuc/compare/4485f93bf689acf1719c9344c74369d68a0f5efb...994141da4d153c6a148e93dfde270c5578f7d39e) · [Báo cáo release](https://github.com/Kenbinhoainam/WebMinhDuc/issues/40#issuecomment-7265215718) · [Run](https://github.com/Kenbinhoainam/WebMinhDuc/actions/runs/46328448203) |
| Preview Workers | Runtime kiểm tra không phân giải được hostname do PO cung cấp qua kênh riêng. Việc xác minh còn thiếu dashboard hoặc log deployment chứa Worker/version/deployment ID, tỷ lệ traffic, source SHA, checksum/hash gói build và smoke trên URL phiên bản. Quản lý URL và deployment evidence theo quyền xem đã duyệt. [W0 checkpoint](https://github.com/Kenbinhoainam/WebMinhDuc/issues/40#issuecomment-7270210224) |

KT06 chọn VPS/Cloud tự quản lý. Provider, vị trí dữ liệu, trách nhiệm vận hành và tiêu chí nghiệm thu vẫn chờ duyệt. Production cần hostname và resource riêng. Mọi thao tác trên Cloudflare, GitHub Pages hoặc VPS hiện hành thuộc phạm vi có phê duyệt riêng. [Issue #16](https://github.com/Kenbinhoainam/WebMinhDuc/issues/16) · [PR #17](https://github.com/Kenbinhoainam/WebMinhDuc/pull/17) · [Preview-First](https://github.com/Kenbinhoainam/WebMinhDuc/blob/main/docs/operations/preview-first-policy.md)

## 2. Topology đề xuất

```mermaid
flowchart LR
    User["Khách truy cập và CMS ADMIN"] --> Proxy["Caddy / TLS"]
    Proxy --> Web["Next.js public và CMS"]
    Proxy --> API["Spring Boot API"]
    Web --> API
    API --> PG["PostgreSQL riêng tư"]
    API --> Media["Kho media phân quyền"]
```

- Production chạy một Linux VPS dùng Docker Engine + Compose, một Next.js runtime (`apps/web`), một Spring Boot modular monolith (`apps/api`) và PostgreSQL trên volume dữ liệu tách biệt. Hồ sơ vận hành đặt dưới `infra`. Dùng Caddy candidate ở rìa, cho phép HTTPS và đường cấp/chuyển hướng HTTP theo cơ chế ACME được duyệt. Quản trị host qua đường truy cập giới hạn. Chỉ reverse proxy nhận lưu lượng web công khai. Đặt Spring management endpoint, DB và các port container trên mạng nội bộ. Thử renew và phục hồi cấu hình TLS trước khi bàn giao. [Docker Compose production](https://docs.docker.com/compose/how-tos/production/) · [Caddy Automatic HTTPS](https://caddyserver.com/docs/automatic-https)
- Public host phục vụ Next.js và chỉ mở tập API công khai theo contract. Admin host độc lập phục vụ CMS và API cùng origin dưới `/api/v1/cms/**`. Proxy phải giới hạn host/path, làm sạch forwarded headers từ client và chỉ tin upstream đã định danh. Backend tiếp tục áp dụng xác thực, phân quyền và CSRF. Next.js gọi Spring qua mạng nội bộ khi render server. Kiểm thử giới hạn body, timeouts và streaming theo use case. [Caddy reverse_proxy](https://caddyserver.com/docs/caddyfile/directives/reverse_proxy) · [Next.js self-hosting](https://nextjs.org/docs/app/guides/self-hosting)
- PostgreSQL giữ metadata và khóa đối tượng media. Media có vùng public đã phát hành, vùng private và vùng quarantine riêng về quyền truy cập. Đề xuất kho đối tượng có version và IAM theo môi trường, hoặc lưu trữ tách mount với cơ chế snapshot/backup tương đương khi PO chốt phương án. Nếu chỉ có một VPS, nguy cơ lỗi host chung cần được phản ánh trong cam kết khôi phục. Một backup lưu trên cùng máy không đáp ứng sự cố mất host.
- Candidate thử tải ban đầu từ **4 vCPU / 8 GiB RAM** production và **2 vCPU / 4 GiB RAM** staging, dùng SSD. Đây là cấu hình khởi điểm để benchmark. Sizing thực dựa vào số request đồng thời, cache hit, JVM/Node RSS, CPU, upload/mirror bandwidth, dữ liệu DB và WAL, dung lượng media và cửa sổ khôi phục. Xem tải và thời gian khôi phục thực trước khi phê duyệt worker count, dung lượng volume và ngân sách.

| Phương án | Điều kiện chọn và cấu phần chi phí |
| --- | --- |
| VPS do khách hàng cung cấp | Ưu tiên kiểm kê access, quyền quản trị hệ điều hành, dung lượng I/O, khu vực dữ liệu, đường mạng, khả năng cấp staging riêng và hỗ trợ sự cố trước. Tính thêm dung lượng/traffic backup ngoài host, media và công vận hành. |
| Cloud VM tự quản lý | So sánh khi VPS sẵn có thiếu quyền vận hành hoặc các mục tiêu khôi phục. Tính VM, volume, snapshot, backup/media egress, TLS/DNS nếu phát sinh và hỗ trợ. |
| Tách DB sang VM riêng | Xem xét sau khi phép đo/thử lỗi cho thấy giới hạn tài nguyên dùng chung hoặc mục tiêu phục hồi yêu cầu fault domain riêng. Tính thêm VM, mạng riêng, vận hành, backup và kiểm thử resiliency. |

Báo giá dựa trên cấu hình/region thực, thời hạn và chi phí theo tháng. Nền tảng khởi điểm giữ PostgreSQL cho ứng dụng. Redis, Meilisearch và orchestration được xem xét khi số đo chỉ ra giới hạn cụ thể và ADR được duyệt.

## 3. Môi trường và cấu hình

| Môi trường | Mục đích | Dữ liệu và quyền |
| --- | --- | --- |
| Local | Compose cho PostgreSQL và các dependency phát triển, Next.js/Spring Boot chạy qua runtime chuẩn hoặc container. Một hướng dẫn để dựng sạch, migrate, seed và tái lập lỗi. | Dữ liệu tổng hợp, công cụ giả lập mail/export nếu cần. Dùng proxy local cho bài kiểm thử cookie/CSRF cùng origin. |
| CI | Runner tạm thời, PostgreSQL cùng major với mục tiêu production, chạy migration và tests theo commit. | Fixtures tổng hợp, credentials tạm, quyền GitHub đọc tối thiểu cho PR. |
| Staging / Production Preview | VPS riêng theo candidate, cùng mô hình mạng và runtime với production. Một địa chỉ ổn định và snapshot/manifest chỉ sang candidate bất biến. | Database, secrets, media và integrations riêng. Data fixture tổng hợp, `noindex, nofollow`, quyền xem xác thực. Kiểm thử tải có giám sát. |
| Production | Release được duyệt, cấu hình runtime và quyền quản trị riêng. | Chỉ nhận dữ liệu thật sau phê duyệt privacy và vận hành. Dữ liệu, backup key và deploy credentials tách khỏi staging. |

Với staging, PR chưa tin cậy chỉ chạy CI. Job publish sử dụng artifact đã kiểm tra từ nhánh tích hợp hoặc ref được phê duyệt, tách khỏi job chạy untrusted code. Chốt package lockfile, wrapper và base image digest. Image đa tầng, chạy non-root, giảm quyền Linux, tách dữ liệu tĩnh khỏi volume ghi và thêm health/readiness nội bộ. Secrets cấp khi chạy qua mount hoặc secret store phù hợp VPS. Tệp ví dụ chỉ có cấu trúc và placeholder. Pin GitHub Actions của bên thứ ba bằng full commit SHA. [GitHub Actions secure use](https://docs.github.com/en/actions/reference/security/secure-use) · [Docker Compose secrets](https://docs.docker.com/compose/how-tos/use-secrets/)

Ưu tiên cấu hình runtime để promote đúng image digest từ staging sang production. Next.js có thể inline biến `NEXT_PUBLIC_*` lúc build, nên thiết kế URL cùng origin và metadata môi trường ở runtime khi phù hợp. Nếu origin/base path bắt buộc rebuild, đánh dấu artifact mới và chạy lại gate đầy đủ trên artifact đó. [Next.js self-hosting](https://nextjs.org/docs/app/guides/self-hosting)

## 4. CI/CD và Preview-First

| Bước | Tiêu chí trước khi chuyển tiếp |
| --- | --- |
| PR CI | Kiểm tra tài liệu/contract OpenAPI, lint và type-check frontend, unit/integration Spring, migration trên DB sạch và từ schema release trước, kiểm tra secrets/dependencies/image, build và smoke end-to-end. Lưu báo cáo áp vào đúng SHA. |
| Tạo release candidate | Build Next.js/Spring images, xuất SBOM, pin digest. Manifest ghi `source_sha`, `images`, schema/migration version, config revision, CI run, môi trường, thời gian và người chịu trách nhiệm. Ghi checksum của tài liệu triển khai khi cần. |
| Publish staging | Chạy job Flyway một lần trên DB staging, khởi động đúng digest, kiểm tra smoke web/CMS/API, năm locale theo phạm vi, viewport được duyệt, quyền và SEO. Ghi stable URL, URL hoặc snapshot bất biến, deployment revision, kết quả CI/QA và giới hạn. Target staging luôn dùng DB và media staging. |
| PO preview review | Lưu phê duyệt hoặc yêu cầu sửa gắn đúng candidate/SHA/digest/URL. Mỗi thay đổi code, migration hoặc build liên quan làm phát sinh candidate cần review lại. |
| Production release | Người thực thi release khác người duyệt. Đòi hỏi phê duyệt phát hành riêng xác định SHA/digests, scope, schema và thời điểm. Triển khai thủ công, khóa theo môi trường, kiểm tra backup/recovery và deploy manifest. Production reviewer phải được xác minh trên repo/plan trước khi giao quyền. |
| Sau release | Smoke lại và theo dõi traffic/errors, DB state, luồng public/candidate CMS. Record deployment ID, người duyệt, người làm, thời điểm, app/schema version và hướng xử lý nếu có sự cố. |

GitHub Environments là candidate để ràng buộc secrets và reviewer. Mức hỗ trợ required reviewers phụ thuộc visibility và gói GitHub. Nếu gói được chọn thiếu rule, PO có thể duyệt luồng vận hành thủ công có hai người, lưu biên bản gắn SHA/digest và cấp quyền deploy riêng cho người vận hành. Cả hai luồng giữ phê duyệt Preview và Release riêng. [GitHub deployment environments](https://docs.github.com/en/actions/how-tos/deploy/configure-and-manage-deployments/manage-environments)

## 5. Migration, release và rollback

1. **Preflight.** Đối chiếu digest đang chạy với manifest, trạng thái backup/WAL/media và cửa sổ release. Kiểm tra dung lượng DB, migration checksum, khóa phát hành, sức khỏe dịch vụ, schema hiện tại và phiên bản app có thể phục hồi.
2. **Migrate.** Chạy Flyway validate rồi migrate bằng một job có DDL role riêng, dưới khóa deployment theo môi trường. Runtime app dùng DB role giới hạn. Dùng expand–contract cho thay đổi tương thích ngược. Backfill idempotent theo lô, có đối soát, giới hạn khóa và kế hoạch riêng cho migration kéo dài hoặc DDL không transactional. Bổ sung cột/xây index, chuyển dần traffic/logic, xác nhận dữ liệu rồi lên release sau để bỏ cấu trúc cũ. [Flyway validate](https://documentation.red-gate.com/flyway/reference/commands/validate)
3. **Triển khai app.** Khởi động đúng image digest. Kiểm tra readiness qua đường xử lý thật trước khi mở traffic. Smoke read và thao tác thử an toàn, kiểm tra HTTPS, định tuyến host, phân tách quyền, output SEO/locale và ghi nhận logs. Single-host Compose có thể cần cửa sổ gián đoạn khi thay container. PO chốt cửa sổ và tiêu chí nghiệm thu sau thử tải.
4. **Rollback app.** Khi health hoặc smoke critical fail, dừng triển khai, ghi phát hiện và phục hồi cặp digest đã duyệt gần nhất nếu schema còn tương thích. Đối chiếu jobs/leads đã tiếp nhận và xác nhận lỗi đã giảm. Khi schema không tương thích, cô lập luồng ghi, ưu tiên fix-forward hoặc thực hiện phục hồi DB theo runbook đã duyệt. Tránh dùng migration ngược như mặc định. Mọi restore cần kiểm kê giao dịch phát sinh sau recovery point trước khi mở lại lưu lượng.

## 6. Quan sát, backup và phục hồi

- Reverse proxy, Next.js và Spring Boot ghi logs có cấu trúc với request correlation ID, route template, status, latency và release ID. Metrics tối thiểu theo dõi HTTP request/error/latency, uptime probe, JVM, DB pool/locks/storage, disk, backup age/WAL lag, media/queue khi được bật và hạn TLS. Spring Boot Actuator quản lý nội bộ. Liveness kiểm tra tiến trình. Readiness phản ánh phụ thuộc cần thiết, có kiểm tra trên chính port ứng dụng để phát hiện lỗi luồng HTTP. Dashboard/log tập trung chọn theo nhu cầu vận hành. [Spring Boot Actuator](https://docs.spring.io/spring-boot/reference/actuator/endpoints.html)
- Nội dung form, CV, token, cookie, PII và query string không cần thiết được loại trước khi ghi log. Tách operational log và audit nghiệp vụ theo quyền/retention. Cảnh báo tối thiểu gồm downtime, 5xx tăng, DB pool cạn, backup quá ngưỡng RPO và lỗi gia hạn TLS. Đề xuất điểm bắt đầu cho QA staging là cảnh báo 5xx vượt 2% trong 5 phút với lưu lượng đủ mẫu, một lần backup lỗi và disk vượt 80%. Chủ vận hành thử gửi và xác nhận kênh cảnh báo.
- Candidate **RPO ≤ 1 giờ** và **RTO ≤ 4 giờ** cho khôi phục dữ liệu DB + media trên môi trường thay thế. DB dùng encrypted base backups kết hợp WAL archiving/PITR sao ra ngoài fault domain chính, kiểm tra liên tục tuổi bản backup và khoảng thiếu WAL. Logical dump định kỳ hỗ trợ khôi phục logic/đối soát. Media cần versioning hoặc backup có khả năng đạt cùng RPO và manifest DB–media version/checksum. Lưu bản chạy được của cấu hình, registry digest, manifest, quy trình lấy lại key và quyền backup/restore riêng. Thời hạn giữ dữ liệu/backup, xử lý yêu cầu xóa và khu vực đặt backup theo quyết định privacy. [PostgreSQL PITR](https://www.postgresql.org/docs/current/continuous-archiving.html) · [PostgreSQL SQL dump](https://www.postgresql.org/docs/current/backup-dump.html)
- Diễn tập trước go-live và theo lịch được duyệt. Dựng môi trường cô lập, lấy lại key theo quyền, phục hồi DB đến điểm chọn và đúng version media, chạy validate schema, kiểm đếm release/content/leads, đối chiếu sample checksum và smoke nghiệp vụ. Chặn chạy integrations gửi ra ngoài trong restore drill. Thực hiện lại yêu cầu xóa đã ghi nhận sau recovery point nếu phục hồi dữ liệu thật. Biên bản ghi recovery point thực tế, thời gian phục hồi, phạm vi bản ghi mất và người phê duyệt mở lại dịch vụ.

## 7. Quyết định cần đưa vào batch PO

| Quyết định | Đề xuất và thời điểm cần chốt |
| --- | --- |
| `PARCH-PO-07` · Provider, VPS, quyền DNS/network/cấp TLS, staging riêng, media/backup | Đánh giá VPS khách hàng theo mục 2. Chốt người cấp quyền, báo chi phí/sizing dựa trên số đo và provider/region trước khi provision. |
| `PARCH-PO-07` / `PARCH-PO-06` · Chủ vận hành, bảo trì, escalation, SLO/RPO/RTO, retention và privacy | Chỉ định owner và approver, duyệt chi phí vận hành, xác nhận backup/restore drill và trách nhiệm xử lý PII trước khi nhận dữ liệu thật. Xác nhận mục tiêu 1h/4h, vùng dữ liệu, cửa sổ bảo trì và retention bằng quyết định có phiên bản. |
| `PARCH-PO-08` / `PARCH-PO-06` · Repo đích công khai/riêng tư, quyền reviewer, vận hành phát hành và ACL Preview | GitHub lưu bản kế hoạch đã lọc thông tin nhạy cảm. Chi tiết truy cập/dữ liệu thương mại đặt ở nơi riêng tư đã duyệt. Chốt cơ chế người duyệt độc lập, quyền chạy deploy, tên môi trường, release checklist và thu hồi credentials. |
| Prototype W0/W5 | Chủ Preview xác minh deployment provenance và smoke với URL chính xác. W5 ghi nguồn và artifact độc lập với Production Implementation Gate. |
