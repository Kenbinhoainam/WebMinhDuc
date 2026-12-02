# 03b — Verified Backend & Data Dependency Matrix (`S3-PRE-03`)

**Status:** `CANDIDATE — PENDING PO APPROVAL` · **Verified:** `2026-12-02` (Asia/Bangkok) · **Review base:** `6c9530082f04c4e85d8c29ca35c1903f2adc8e9d` · **Writer receipt:** [Issue #62 comment 7338589004](https://github.com/Kenbinhoainam/WebMinhDuc/issues/62#issuecomment-7338589004)

Nguồn kiểm tra: Maven Central `maven-metadata.xml` và POM gốc (`spring-boot-dependencies-4.2.0.pom`, `spring-modulith-core-2.2.0.pom`), `docs.spring.io/spring-boot/system-requirements.html`, Adoptium API (`api.adoptium.net/v3`), endoflife.date (`spring-boot`, `postgresql`, `eclipse-temurin`), Docker Hub, GitHub Advisory Database. Thay thế phần backend của [16-dependency-decision-matrix.md](../s3-pre-02/16-dependency-decision-matrix.md) khi được duyệt.

## 1. Phát hiện quan trọng nhất

> [!IMPORTANT]
> **Spring Boot `4.2.0` quản lý Flyway `12.11.0`, không phải `13.13.0`.** S3-PRE-02 pin `flyway-core` + `flyway-database-postgresql` `13.13.0` ở ít nhất 20 vị trí (`00`, `01`, `02`, `03`, `07`, `09`, `14`, `15`, `16`, `19`, `20`, `22`, `23`). Ghi đè major version của dependency do Boot quản lý phá vỡ hợp đồng auto-configuration (`spring-boot-flyway`) và không có trong ma trận test của Boot. **Quyết định: dùng phiên bản do BOM quản lý, không khai báo `<version>` cho Flyway.** (Finding `S3R-DEP-01`, High.)

Các giá trị BOM `spring-boot-dependencies:4.2.0` đã đọc trực tiếp: `flyway 12.11.0`, `hibernate 7.4.15.Final`, `jackson-bom 3.1.8`, `junit-jupiter 6.1.3`, `logback 1.6.6`, `postgresql 42.7.14`, `spring-framework 7.1.0`, `spring-security 7.2.0`, `spring-session 4.2.0`, `testcontainers 2.0.5`, `tomcat 11.0.27`.

## 2. Matrix A — Runtime, build, database

| Component | S3-PRE-02 | Verified `2026-12-02` | Status | Decision | Evidence |
|---|---|---|---|---|---|
| **Java (Temurin)** | `21.0.13.1+2`, "yêu cầu tối thiểu của Boot 4.2" | `21.0.13.1+2-LTS` tồn tại. **Sai tiền đề:** Boot 4.2 "requires at least Java 17 and is compatible with versions up to and including Java 27". Java **25** là LTS mới nhất (`25.0.5.1+2-LTS`, Temurin EOL `2033-09-30`) | 21: `LTS` · 25: `LTS` | **ADOPT Java 25 LTS** (`maven.compiler.release=25`, image `eclipse-temurin:25-jre-alpine`). Java 21 là fallback hợp lệ nếu P0 smoke thất bại (ghi ADR) | Spring Boot system requirements; Adoptium `available_lts_releases=8,11,17,21,25`; ArchUnit hỗ trợ class file Java 25 từ `1.4.1` |
| **Maven** | `3.10.2` | `3.10.2` tồn tại (3.10 line); Maven `4.0.0-rc-7` là `latest` trên Central | 3.10.2: `STABLE` · 4.0: `PREVIEW` | **ADOPT Maven `3.10.2` qua Maven Wrapper `3.3.4`**, REJECT Maven 4 RC | `maven-core` metadata; Boot hỗ trợ Maven `3.6.3+` |
| Build layout | Single Maven module | — | — | **Giữ** (không multi-module) | Modulith enforce biên trong 1 module |
| **PostgreSQL** | `18.7` | `18.7` (`2026-11-09`), EOL `2030-11-14`; `19.0` phát hành `2026-11-16` | 18.7: `STABLE` · 19.0: `PREVIEW` cho mục đích production (x.0) | **ADOPT `postgres:18.7-alpine`** (digest pin) | endoflife.date `postgresql`; Docker Hub tag |
| **PostgreSQL JDBC** | — | BOM `42.7.14` (Central có `42.7.15`) | `STABLE` | Dùng BOM; cho phép override patch `42.7.15` nếu có GHSA | |

## 3. Matrix B — Spring platform

| Component | S3-PRE-02 | Verified | Status | Decision |
|---|---|---|---|---|
| `spring-boot-starter-parent` | `4.2.0` | `4.2.0` (`2026-11-19`), OSS support tới `2027-12-31`; `4.1.3` cùng ngày | `STABLE` (x.0 — 2 tuần tuổi) | **ADOPT 4.2.x**, bootstrap dùng patch mới nhất của 4.2 |
| Spring Framework / Security / Session | (gián tiếp) | `7.1.0` / `7.2.0` / `4.2.0` (BOM) | `STABLE` | BOM managed; 0 advisory cho các bản này |
| `spring-modulith-bom` | `2.2.0` | `2.2.0` (`2026-11-19`); POM core compile với Boot `4.2.0`, ArchUnit `1.5.1`, jMolecules | `STABLE` | **ADOPT** chỉ `spring-modulith-starter-core` + `spring-modulith-starter-test`. **Không** thêm `spring-modulith-starter-jdbc` (Event Publication Registry) ở MVP — xem `S3R-ARC-02` |
| Flyway | `13.13.0` | BOM `12.11.0` | `STABLE` (managed) · 13.13.0 = `INCOMPATIBLE` với BOM | **ADOPT `spring-boot-starter-flyway` + `flyway-database-postgresql` không khai báo version.** Boot 4 tách Flyway thành module riêng: thiếu starter → migration không chạy. P0 AC: Testcontainers `postgres:18.7` chạy migration không cảnh báo "unsupported/newer than tested"; nếu có cảnh báo → ADR override có test |
| Jackson | (ngầm định 2.x trong ví dụ) | `3.1.8` (`tools.jackson.*`) | `STABLE` | Mã ví dụ/convention phải dùng package Jackson 3 |
| JUnit | "JUnit 5" | `junit-jupiter 6.1.3` | `STABLE` | Sửa thuật ngữ thành JUnit Jupiter 6 (BOM managed) |
| `springdoc-openapi-starter-webmvc-ui` | `3.2.1` CONDITIONAL | `3.2.1` (`2026-11-20`) | `STABLE` | **Đổi:** dùng `springdoc-openapi-starter-webmvc-api` `3.2.1` ở **scope `test`** để xuất spec runtime và so với `contracts/openapi/openapi.yaml` bằng `oasdiff`. Không đóng gói UI vào runtime jar (loại rủi ro lộ Swagger ở prod) |

## 4. Matrix C — Libraries

| Library | S3-PRE-02 | Verified | Status | Decision | Wave |
|---|---|---|---|---|---|
| `archunit-junit5` | `1.5.1` | `1.5.1` (= version Modulith dùng) | `STABLE` | ADOPT (test) — chỉ 6 rule (xem [04-refined-blueprint.md](./04-refined-blueprint.md) §4.4) | P0 |
| `testcontainers` | `testcontainers-bom 2.0.5` | `2.0.5` (BOM managed). **Testcontainers 2.x đổi artifact:** `org.testcontainers:testcontainers-postgresql` (artifact cũ `postgresql` dừng ở `1.21.4`) | `STABLE` | ADOPT qua `spring-boot-testcontainers` + `testcontainers-postgresql` + `@ServiceConnection` | P0 |
| `bucket4j_jdk17-core` | `8.23.0` | `8.23.0` (`2026-11-22`) | `STABLE` | ADOPT — **lớp rate limit duy nhất** (Caddy core không có rate limit) | P1 |
| `bcprov-jdk18on` (Argon2) | `1.87` | `1.87` | `STABLE` | **CONDITIONAL**: chỉ khi PO chọn local account và muốn Argon2id. Mặc định P1 dùng `DelegatingPasswordEncoder` `{bcrypt}` cost 12 có sẵn (không thêm 6 MB dependency) | P1 |
| TOTP | không chỉ định thư viện | `dev.samstevens.totp:1.7.1` cập nhật lần cuối `2020-11-05` | `DEPRECATED` (không bảo trì) | **REJECT thư viện cũ**; hiện thực RFC 6238 bằng `javax.crypto.Mac` HmacSHA1 (~60 dòng, có test vector RFC 6238 Appendix B) trong `identity` | P1 (nếu local) |
| `tika-core` | `4.2.0` | `4.2.0` | `STABLE` | DEFER tới P4 (F04/F06 upload) | P4 |
| `google-api-services-sheets` | `v4-rev20261109-2.9.2` | tồn tại | `STABLE` | DEFER tới P4; khi đó đánh giá `google-auth-library` + `RestClient` (ít transitive hơn) | P4 |
| `logstash-logback-encoder` | `9.0` | `9.0` | `STABLE` | **REJECT** — Spring Boot có structured logging sẵn (`logging.structured.format.console=ecs`); PII masking làm bằng `StructuredLoggingJsonMembersCustomizer` | — |
| `jspecify` | `1.0.1` | `1.0.1` (transitive qua Spring 7) | `STABLE` | ADOPT (không khai báo riêng nếu đã transitive) | P0 |
| `mapstruct` | `1.6.3` DEFER | `1.6.3` stable; `1.7.0.Beta2` là latest | `STABLE` | **REJECT ở MVP** (explicit mapper) | — |
| `spotless-maven-plugin` | `3.12.0` | `3.12.0` | `STABLE` | ADOPT (`palantir-java-format`/`google-java-format` chốt ở P0-04) | P0 |
| `spotbugs-maven-plugin` | `4.10.5.0` | `4.10.5.0` | `STABLE` | **DEFER** — nhiễu cao với AI agent; xét lại P5 | P5 |
| WireMock | "3.x compatible Boot 4.2" | `3.13.2` (3.x); `4.0.0-beta.44` là latest; chưa có bằng chứng tương thích Jetty 12.1/Jackson 3 của Boot 4.2 | `UNVERIFIED` | **DEFER tới P4**; P0/P1 không gọi hệ thống ngoài | P4 |
| Resilience4j, Redis, Kafka, Meilisearch, Keycloak | REJECT | — | — | Giữ REJECT | — |

## 5. Starter set chính xác cho P0/P1 (để agent không tự chọn)

```text
runtime : spring-boot-starter-webmvc, spring-boot-starter-validation, spring-boot-starter-security,
          spring-boot-starter-data-jpa, spring-boot-starter-jdbc, spring-boot-starter-flyway,
          flyway-database-postgresql, postgresql, spring-boot-starter-session-jdbc (P1),
          spring-boot-starter-actuator, spring-modulith-starter-core, bucket4j_jdk17-core (P1)
test    : spring-boot-starter-test, spring-boot-starter-webmvc-test, spring-boot-starter-security-test,
          spring-boot-testcontainers, testcontainers-postgresql, testcontainers-junit-jupiter,
          spring-modulith-starter-test, archunit-junit5, springdoc-openapi-starter-webmvc-api
plugins : spring-boot-maven-plugin, spotless-maven-plugin, maven-surefire/failsafe (BOM managed)
```

> [!NOTE]
> Sự tồn tại của mọi artifact trên ở đúng version `4.2.0` / `2.2.0` / `2.0.5` / `3.2.1` đã được xác minh bằng HTTP HEAD tới Maven Central ngày `2026-12-02` (`spring-boot-starter-webmvc`, `-flyway`, `-session-jdbc`, `-webmvc-test`, `-security-test`, `spring-modulith-starter-core/-test`, `testcontainers-postgresql`, `testcontainers-junit-jupiter`, `springdoc-openapi-starter-webmvc-api`). Không dùng `spring.session.store-type` (thuộc tính đã bị loại từ Boot 3). Agent không thêm dependency ngoài danh sách nếu không có ADR/PR cập nhật ma trận.

## 6. Acceptance criteria (kiểm ở P0-04/P0-05/P0-11)

- `./mvnw -B verify` xanh trên JDK 25; `pom.xml` không chứa `<version>` cho dependency có trong Boot BOM (trừ allowlist §4).
- `flyway_schema_history` được tạo trên Testcontainers `postgres:18.7-alpine`; log không có `Unsupported Database`/`newer than tested`.
- `ApplicationModulesTest` (`ApplicationModules.of(Application.class).verify()`) và 6 rule ArchUnit xanh.
- Runtime jar không chứa `springdoc`, `swagger-ui`, `bcprov` (trừ khi CONDITIONAL được kích hoạt bằng ADR).
- OWASP/Dependabot không có advisory `high+` mở.

## 7. References

- [03a-frontend-dependencies.md](./03a-frontend-dependencies.md) · [02-findings.md](./02-findings.md) · [04-refined-blueprint.md](./04-refined-blueprint.md)
- [Spring Boot system requirements](https://docs.spring.io/spring-boot/system-requirements.html) · [spring-boot-dependencies 4.2.0 POM](https://repo1.maven.org/maven2/org/springframework/boot/spring-boot-dependencies/4.2.0/spring-boot-dependencies-4.2.0.pom)
