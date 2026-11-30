# ADR Register · MDV2-PARCH v0.1.0-CANDIDATE

Mọi ADR trong bảng chờ PO duyệt phạm vi và SHA. Hướng KT01–KT06 trong ADR-0001 đã được chọn theo [Issue #16](https://github.com/Kenbinhoainam/WebMinhDuc/issues/16). Mã `PARCH-ADR-02` trở đi là đề xuất cho hồ sơ này.

| ID | Hướng đề xuất | Phương án đã cân nhắc và đánh đổi | Tác động và cách kiểm tra | Quyết định |
|---|---|---|---|---|
| ADR-0001 | Giữ KT01–KT06, sử dụng pins tại bảng dưới | Bám quyết định PO và [impact assessment](https://github.com/Kenbinhoainam/WebMinhDuc/blob/cf46bb48fde2ccdb9a98644787f827b8e317e48c/docs/architecture/KT01-KT06-impact-assessment.md). Theo dõi support windows của từng runtime | Build lockfile, quét dependency, Testcontainers PG và kiểm Flyway/JDBC | PARCH-PO-01, 02 |
| PARCH-ADR-02 | Một Spring Boot modular monolith và một Next.js app với origin public/CMS riêng | Hai frontend deployment hoặc microservices sẽ thêm release, đồng bộ và monitoring. Cùng Next artifact làm giảm overhead, đòi hỏi kiểm ranh giới host/cache | Test ArchUnit cho dependency direction, kiểm route isolation qua proxy | PARCH-PO-02, 04 |
| PARCH-ADR-03 | OpenAPI 3.1 làm contract, endpoints public/CMS v1, TypeScript client tạo từ spec | Schema viết rời dễ lệch, runtime generation từ controller lùi contract review. Contract-first cần diff và kiểm generated file drift | Validate OpenAPI, negative/positive payload fixtures, backward-compatibility check | PARCH-PO-02, 05 |
| PARCH-ADR-04 | Flyway SQL, PostgreSQL, typed domain data, per-locale revision và published pointer | Liquibase phù hợp khi có nhu cầu đa DB hoặc tooling đội ngũ đang dùng. PostgreSQL cố định và SQL rõ constraint/lock, cần test upgrade và rollback theo hướng compat | Migration clean DB + fixture schema n-1, concurrent publish, smoke restore | PARCH-PO-02, 03, 06 |
| PARCH-ADR-05 | Server session cho ADMIN, same-origin API, MFA trước tài khoản thật | OIDC quản lý MFA/lifecycle tốt nếu PO có IdP được phép. Tài khoản cục bộ yêu cầu recovery, identity proof, mật khẩu và MFA vận hành. Hợp đồng đăng nhập phiên là candidate | Profile MFA và đường đăng nhập test theo phương án PO chốt, kiểm session rotate/revoke và CSRF | PARCH-PO-04 |
| PARCH-ADR-06 | Lead là nguồn chuẩn trong DB. Job ID ổn định cho F03, ghi dedupe và merge có audit. Export có journal và đối soát | Unique cứng ngay trên hồ sơ sẽ bỏ mất bản ghi cần review. Google Sheets làm nơi ghi chính thiếu transaction và lifecycle | Parallel F03, concurrent merge/export, retries và lỗi external lặp mà kết quả idempotent | PARCH-PO-05, 06 |
| PARCH-ADR-07 | Local/CI/preview-staging/prod tách dữ liệu, Compose VPS, deploy theo image digest | HA/managed DB là lựa chọn khi RTO/capacity yêu cầu. Một VPS có single point of failure, cần off-host backup và restore drill | Release preview với cùng digest, readiness, restore measured, release/rollback có receipt | PARCH-PO-07, 08 |
| PARCH-ADR-08 | Media công khai có quyền, tệp hồ sơ riêng tư. AI theo phê duyệt riêng | Public assets và application attachments khác trust boundary. Cổng phê duyệt AI kiểm dữ liệu, chi phí và quyền publish | Test access, upload quarantine, deletion/audit, xác minh quyền tài nguyên | PARCH-PO-03, 06, 09 |
| PARCH-ADR-09 | Tiếng Việt gốc, 5 locale hiển thị, route/SEO theo bản dịch đã publish | Tự sinh page indexable từ fallback tạo metadata sai. Fallback VI có chỉ dấu rõ, canonical/hreflang được tính theo bản thực | Test contentLocale, metadata, 404/redirect, fallback và keyboard | PARCH-PO-03, 08 |

## Pins đề xuất tại mốc 30/11/2026

| Thành phần | Pin candidate và lý do | Nguồn |
|---|---|---|
| Node | `24.22.3` LTS, cùng major với môi trường prototype. Dùng npm và lockfile, pin npm đi cùng runtime hoặc từ compatibility run | [Node release](https://nodejs.org/en/blog/release/v24.22.3) |
| Next.js | `16.4.6` trên dòng Active LTS, App Router. React/React DOM phải dùng cặp peer hợp lệ được khóa theo lockfile | [Release](https://github.com/vercel/next.js/releases/tag/v16.4.6) · [Support policy](https://nextjs.org/support-policy) |
| TypeScript | `6.0.3` candidate ưu tiên tương thích toolchain lint/build. Kiểm deprecations, typed routes, OpenAPI generator trong CI | [TypeScript release](https://github.com/microsoft/TypeScript/releases/tag/v6.0.3) |
| Java | Eclipse Temurin `21.0.13.1+2` LTS, tương thích Boot, hỗ trợ ít nhất đến 09/2031 theo lịch Temurin | [Temurin support](https://adoptium.net/support/) |
| Spring Boot / Maven | Boot `4.2.0` stable, Maven Wrapper ghim Maven `3.10.2`. BOM Boot quản lý các dependency tương thích. Kiểm Spring Security, Spring Session JDBC, Flyway PostgreSQL driver trên đúng DB version | [Boot requirements](https://docs.spring.io/spring-boot/system-requirements.html) · [Maven release history](https://maven.apache.org/docs/history.html) |
| PostgreSQL | `18.7`, dòng 18 còn support đến 11/2030 và đã có nhiều minor releases. Kiểm image digest, collation, PG minor patch và Java driver trước bootstrap | [PostgreSQL versioning](https://www.postgresql.org/support/versioning/) |

Ngày mở Sprint, xác minh lại stable/security advisories, pin runtime và lockfile, phân công người theo dõi EOL. Nếu đổi pin vì tương thích hoặc CVE, ghi version trước/sau, bằng chứng test và quyết định trong PR. CI ghi exact versions của renderer OpenAPI, lint, test runners, Buildx/Compose và base images tại bootstrap đã được duyệt.
