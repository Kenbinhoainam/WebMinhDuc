# 08 — Software Design Pattern Catalog

**Document ID:** `S3-PRE-02-08` · **Version:** `v1.0.0-DRAFT` · **Date:** `2026-12-02`  
**Role:** `A07 — Software Design Pattern Research` · **Base Baseline:** `main@0ae3b3e4c836ffdd06c7ccc87c2d450bcbd164ab`  
**Status:** `CANDIDATE PRODUCTION ARCHITECTURE BLUEPRINT (RESEARCH, ANALYSIS & SYSTEM DESIGN ONLY)`

---

## 1. Purpose

Tài liệu này xây dựng **danh mục chuẩn hóa 37 Software Design Patterns** cho toàn bộ hệ thống MinhDucWeb (Backend `apps/backend` trên Java 21 / Spring Boot 4.2.0 / Spring Modulith 2.2.0, Public Web `apps/public-web` trên Astro 7.4.14 + React 19 Islands, và CMS `apps/cms` trên React 19 + Vite 8). Mục tiêu gồm:

1. Xác định rõ pattern nào **BẮT BUỘC DÙNG (`MUST USE`)**, **CHỈ DÙNG KHI CÓ NHU CẦU ĐO ĐƯỢC (`USE WHEN NEEDED`)**, và **KHÔNG KHUYẾN NGHỊ (`NOT RECOMMENDED`)** nhằm ngăn chặn cả hai thái cực: code rối rắm thiếu cấu trúc lẫn **overengineering** (thêm lớp trừu tượng rỗng, boilerplate vô ích).
2. Cung cấp **đủ 10 tiêu chí đánh giá** và ví dụ **pseudocode Java 21 / TypeScript thực chiến** cho **toàn bộ 37 pattern**, đặc biệt đi sâu vào 7 bài toán cốt lõi của MinhDucWeb: Form Intake Strategy (`F01`–`F06`), Lead Lifecycle State, Google Sheets & AV Scanner Adapter, Job Filter Specification (`EXISTS` trên `job_option`), Content Publish Domain Event, Transactional Outbox + Idempotent Consumer, và Frontend Component Composition.
3. Tạo bộ chuẩn tham chiếu chung cho kỹ sư và AI coding agent để mọi PR đều nhất quán với [07 — Spring Boot Architecture](./07-spring-boot-architecture.md) và [19 — Coding Conventions](./19-coding-conventions.md).

---

## 2. Scope

### 2.1 Trong phạm vi (In-Scope)

Đánh giá đầy đủ **37 pattern** thuộc 5 nhóm:
- **Creational (4):** Factory Method, Abstract Factory, Builder, Singleton (so sánh tường minh GoF Static Singleton vs Spring IoC Bean Scope).
- **Structural (6):** Adapter, Facade, Decorator, Composite, Proxy, Bridge.
- **Behavioral (7):** Strategy, State, Observer, Chain of Responsibility, Template Method, Command, Specification.
- **Enterprise & Application (12):** Repository, Unit of Work, Dependency Injection, Service Layer, Data Mapper, Domain Event, Transactional Outbox, Idempotent Consumer, Retry, Circuit Breaker, Bulkhead, Anti-Corruption Layer.
- **Frontend (8):** Component Composition, Compound Components, Controlled/Uncontrolled Components, Custom Hooks, Provider Pattern, Adapter Pattern (OpenAPI DTOs), Feature-based Composition, State Machine.

### 2.2 Ngoài phạm vi (Out-of-Scope)

- Các pattern hệ thống phân tán nâng cao ngoài MVP như Saga Orchestration/Choreography đa dịch vụ, CQRS tách Read/Write DB, Event Sourcing, Event Mesh/Kafka, Actor Model (không áp dụng trong Modular Monolith MVP).
- Chi tiết DDL bảng PostgreSQL (`./09-database-architecture-and-erd.md`) và hợp đồng OpenAPI đầy đủ (`./10-api-architecture-and-contracts.md`).

---

## 3. Current State

Khảo sát trực tiếp mã nguồn prototype tại `src/` cho thấy một số pattern frontend thực dụng đã hình thành tự nhiên, trong khi phần backend và tích hợp vẫn ở trạng thái mô phỏng:

| Pattern đã xuất hiện trong `src/` | Tệp kiểm chứng | Đánh giá hiện trạng |
|---|---|---|
| **Observer / External Store** | [cms-demo-store.ts](../../../src/cms-demo-store.ts), [demo-submissions.ts](../../../src/demo-submissions.ts) | Dùng `Set<() => void>` kết hợp snapshot bất biến (`Object.freeze`) cho `useSyncExternalStore`. Hoạt động tốt trong RAM nhưng chưa đồng bộ với server API, optimistic lock hay cache invalidation. |
| **Provider Pattern** | [shared.tsx](../../../src/shared.tsx) (`ContactContext`), [i18n.tsx](../../../src/i18n.tsx) (`LocaleProvider`) | Tách context hợp lý theo miền (ngôn ngữ, modal liên hệ), tránh God Context nhưng chưa có tách biệt server-state (TanStack Query / fetch adapter). |
| **Component Composition** | [shared.tsx](../../../src/shared.tsx) (`Modal`, `PageHero`), [AdminShell.tsx](../../../src/admin-demo/AdminShell.tsx) | Dùng `children`, Portal và focus-trap chuẩn a11y; `AdminShell` dùng bảng map `panels[section]` gọn nhẹ. |
| **Controlled Components** | [AttachmentPicker.tsx](../../../src/AttachmentPicker.tsx), [sharedformvalidation.ts](../../../src/sharedformvalidation.ts) | Kiểm soát chặt `files` metadata qua props `files` + `onChange`, reset `input.value = ''` sau khi chọn. Chưa có state machine cho tiến trình upload/scan thực. |
| **Custom Hooks** | [useHomeCarousel.ts](../../../src/useHomeCarousel.ts) | Đóng gói logic carousel và reduced-motion; các luồng form `F01`–`F06` vẫn còn trộn lẫn một phần trong component trang. |
| **Adapter / Serialization Guard** | [admin-demo-data.ts](../../../src/admin-demo-data.ts) (`toCsv`) | Đã có chống CSV/Excel formula injection nhưng chưa có lớp Adapter chuyển đổi OpenAPI 3.1.1 DTO và Anti-Corruption Layer cho Google Sheets 6 tab. |

---

## 4. Proposed Design

### 4.1 Bảng tổng hợp phân loại 37 Patterns

| # | Nhóm | Pattern | Khuyến nghị | Phạm vi áp dụng chính | Lý do cốt lõi |
|---|---|---|---|---|---|
| 1 | Creational | **Factory Method** | `USE WHEN NEEDED` | `leads`, `content`, `shared` | Khởi tạo biến thể `OutboxEvent` / `ProblemDetail` có ngữ nghĩa rõ ràng; tránh cây kế thừa Creator. |
| 2 | Creational | **Abstract Factory** | `NOT RECOMMENDED` | — | Không có họ đối tượng đa nền tảng cần hoán đổi đồng bộ lúc runtime; Spring Profile + Adapter đủ dùng. |
| 3 | Creational | **Builder** | `USE WHEN NEEDED` | `tests`, `jobs`, `integration` | Tạo test fixtures phức tạp và HTTP client config; cấm đặt `@Builder` lên JPA `@Entity` hoặc record ≤4 trường. |
| 4 | Creational | **Singleton (GoF vs Spring Bean)** | `NOT RECOMMENDED` (GoF Static) / `MUST USE` (Spring Bean) | Toàn `apps/backend` | Cấm static `getInstance()` giữ mutable state; dùng stateless Spring Bean singleton scope do IoC quản lý. |
| 5 | Structural | **Adapter** | `MUST USE` | `integration`, `media`, `apps/cms`, `apps/public-web` | Cách ly Google Sheets API, AV Scanner, Object Storage và OpenAPI DTO khỏi domain/UI. |
| 6 | Structural | **Facade** | `USE WHEN NEEDED` | Public API của `jobs`, `leads`, `content` | Đơn giản hóa giao tiếp liên module qua `@NamedInterface` mà không phình thành God Class. |
| 7 | Structural | **Decorator** | `DEFER / NOT RECOMMENDED AT MVP` | — | Tránh lồng class decorator thủ công (`ObservableSheetsExportDecorator`); dùng `RestClient` timeouts + structured logging tích hợp sẵn ở MVP. |
| 8 | Structural | **Composite** | `USE WHEN NEEDED` | `content` (sections/blocks), navigation 2 cấp | Chỉ dùng cho cây nội dung phân cấp tự nhiên; không ép lên bảng phẳng như `leads`/`jobs`. |
| 9 | Structural | **Proxy** | `USE WHEN NEEDED` | Spring AOP (`@Transactional`, `@PreAuthorize`) | Tận dụng proxy tự động của Spring Framework; không tự viết JDK Dynamic Proxy thủ công. |
| 10 | Structural | **Bridge** | `NOT RECOMMENDED` | — | Không có 2 chiều biến thiên độc lập cần kế thừa song song; Strategy + Adapter gọn hơn. |
| 11 | Behavioral | **Strategy** | `MUST USE` | `leads` (`F01`–`F06`), `localization` | Tách logic validate/bind/route của 6 form `F01`–`F06` khỏi một `if/else` khổng lồ. |
| 12 | Behavioral | **State** | `MUST USE` | `leads` (status lifecycle), `content` (publish lifecycle) | Ràng buộc chuyển trạng thái hợp lệ (enum + transition guard) ngay trong Aggregate Root. |
| 13 | Behavioral | **Observer** | `MUST USE` | `audit`, `content`, `leads`, Frontend stores | `ApplicationEventPublisher` + `@ApplicationModuleListener` tách phản ứng phụ trong monolith; `useSyncExternalStore` ở frontend. |
| 14 | Behavioral | **Chain of Responsibility** | `USE WHEN NEEDED` | Security FilterChain, `media` upload pipeline | Tận dụng `SecurityFilterChain` và pipeline kiểm tra `multipart/form-data` (size → MIME/Tika magic bytes → ClamAV 15s). |
| 15 | Behavioral | **Template Method** | `NOT RECOMMENDED` | — | Kế thừa cứng làm chặt coupling lớp cha/con; ưu tiên composition bằng Strategy, Functional interface hoặc `JdbcClient`. |
| 16 | Behavioral | **Command** | `USE WHEN NEEDED` | `leads`, `content`, `jobs` | Đóng gói tham số use case vào Java `record` (`SubmitLeadCommand`, `PublishContentCommand`); cấm thêm `CommandBus` thừa. |
| 17 | Behavioral | **Specification** | `MUST USE` | `jobs` (`AC-05` multi-filter) | Kết hợp động các cột lọc trên `job_option` bằng 1 SQL `EXISTS` duy nhất an toàn với phân trang. |
| 18 | Enterprise | **Repository** | `MUST USE` | Tất cả 10 module backend | Cô lập truy xuất PostgreSQL qua Spring Data JPA và `JdbcClient` chuyên biệt. |
| 19 | Enterprise | **Unit of Work** | `MUST USE` | Tất cả command services | Quản lý qua `@Transactional` + JPA `EntityManager` Persistence Context; không giữ TX qua HTTP I/O. |
| 20 | Enterprise | **Dependency Injection** | `MUST USE` | Toàn `apps/backend` | Constructor injection thuần túy, hỗ trợ mock unit test không cần Spring context. |
| 21 | Enterprise | **Service Layer** | `MUST USE` | Tất cả 10 module backend | Concrete `@Service` điều phối use case & transaction; cấm cặp `XService` + `XServiceImpl` 1:1. |
| 22 | Enterprise | **Data Mapper** | `USE WHEN NEEDED` | `content`, `leads`, `integration` | Chỉ tách mapper cho aggregate nhiều tầng hoặc xuất Google Sheets; module đơn giản dùng `record` constructor trực tiếp. |
| 23 | Enterprise | **Domain Event** | `MUST USE` | `content`, `leads`, `jobs`, `localization`, `media` | Phát `ContentPublishedEvent`, `LeadSubmittedEvent` để kích hoạt `audit` và outbox sạch sẽ. |
| 24 | Enterprise | **Transactional Outbox** | `MUST USE` | `shared.outbox` + `integration` | Đảm bảo lưu PostgreSQL + ghi `outbox_event` (`idempotency_key`) cùng TX; worker poll `SKIP LOCKED` (`PENDING`→`PROCESSING`→`DONE`/`DEAD_LETTER`). |
| 25 | Enterprise | **Idempotent Consumer** | `MUST USE` | `leads` (`lead_intake_key`), `integration` (Sheets/Webhook) | Kiểm tra `(form_code, key_hash)` + `payload_sha256` (`409` nếu lệch payload, replay nếu khớp); chống ghi lặp Google Sheets. |
| 26 | Enterprise | **Retry** | `USE WHEN NEEDED` | `integration` (Astro purge, Sheets transient 429/5xx) | Exponential backoff ở `OutboxProcessor` cho lỗi tạm thời; **cấm auto-retry** khi `lead_export_run` bị chặn (`MDV2-EXP-002`). |
| 27 | Enterprise | **Circuit Breaker** | `DEFER / NOT RECOMMENDED AT MVP` | — | Tránh thêm Resilience4j CircuitBreaker lúc MVP; dùng `RestClient` timeouts + `OutboxProcessor` exponential backoff. |
| 28 | Enterprise | **Bulkhead** | `USE WHEN NEEDED` | `media` (AV scan), `integration` (Outbox workers) | Tách thread pool/semaphore riêng cho I/O nặng để không nghẽn API public. |
| 29 | Enterprise | **Anti-Corruption Layer** | `MUST USE` | `integration` (Sheets 6-tab, AI/Email), `media` (AV) | Chặn schema/lỗi/đặc thù của bên thứ 3 tràn vào domain model nội bộ. |
| 30 | Frontend | **Component Composition** | `MUST USE` | `apps/public-web`, `apps/cms` | Dùng `children`, slots, Island wrapper giữ Astro SSR nhẹ và CMS tái sử dụng cao. |
| 31 | Frontend | **Compound Components** | `USE WHEN NEEDED` | `apps/cms` (DataTable, FilterBar, Tabs) | Chia sẻ state ngầm định giữa các subcomponent gắn kết chặt mà không prop-drilling. |
| 32 | Frontend | **Controlled / Uncontrolled** | `MUST USE` | `apps/public-web` islands, `apps/cms` editors | Controlled cho F01–F06 & CMS form; Uncontrolled/HTML thuần cho nội dung tĩnh Astro không cần JS. |
| 33 | Frontend | **Custom Hooks** | `MUST USE` | `apps/public-web` islands, `apps/cms` | Tách logic trạng thái (`useLeadForm`, `useUnsavedChangesGuard`, `useHomeCarousel`) khỏi JSX. |
| 34 | Frontend | **Provider Pattern** | `USE WHEN NEEDED` | `LocaleProvider`, `AuthSessionProvider`, `ToastProvider` | Chỉ dùng cho state chia sẻ phạm vi rộng ít thay đổi; tránh God Provider. |
| 35 | Frontend | **Adapter Pattern (OpenAPI)** | `MUST USE` | `apps/cms/src/api`, `apps/public-web/src/api` | Chuyển OpenAPI 3.1.1 DTO thành ViewModel ổn định, chuẩn hóa fallback `vi` và ngày giờ. |
| 36 | Frontend | **Feature-based Composition** | `MUST USE` | `apps/cms/src/features/*` | Gom UI, hook, API adapter theo từng feature (`leads`, `jobs`, `content`, `media`, `localization`). |
| 37 | Frontend | **State Machine** | `USE WHEN NEEDED` | `F04`/`F06` multipart submit, CMS Publish Flow | Dùng discriminated union reducer cho luồng submit `multipart/form-data` & CMS conflict `412`; tránh cho toggle đơn giản. |

### 4.2 Sơ đồ phối hợp các Pattern trọng tâm (Backend & Frontend)

```mermaid
flowchart LR
    UI["Frontend Feature Composition + OpenAPI Adapter"] -->|"HTTPS Request + Idempotency Key"| CTRL["REST Controller + Command Record"]
    CTRL -->|"Dispatch"| STRAT["FormIntakeStrategy (F01..F06)"]
    STRAT -->|"Unit of Work (@Transactional)"| AGG["Domain Aggregate + State Machine"]
    AGG -->|"Persist"| REPO["Repository (JPA / JdbcClient)"]
    AGG -->|"Publish"| EVT["Domain Event (Observer)"]
    EVT -->|"@ApplicationModuleListener"| AUDIT["audit (Append-Only)"]
    STRAT -->|"Same-TX Write via shared.outbox"| OUTBOX["Transactional Outbox (PostgreSQL)"]
    OUTBOX -->|"Bulkhead Poller + SKIP LOCKED"| ACL["Anti-Corruption Layer + Adapter"]
    ACL -->|"RestClient Timeout + Backoff + Idempotent Key"| EXT["Google Sheets / Astro Purge / AV"]
```

---

### 4.3 Creational Patterns

#### 1. Factory Method — `USE WHEN NEEDED`

1. **Vấn đề cần giải quyết:** Khởi tạo đối tượng có nhiều nhánh cấu hình hoặc tiền điều kiện mà không làm phình constructor hay lộ chi tiết khởi tạo ra bên ngoài.
2. **Use case thực tế của MinhDucWeb:** Tạo `OutboxEvent` từ các loại domain payload khác nhau (`SheetsExportPayload`, `AstroPurgePayload`), hoặc tạo `ProblemDetail` chuẩn hóa theo mã lỗi nghiệp vụ (`VERSION_CONFLICT`, `JOB_CLOSED`).
3. **Alternative đơn giản hơn:** Static factory method trực tiếp trên `record` hoặc Entity (`OutboxEvent.pending(...)`, `Lead.createFromIntake(...)`) thay vì tạo cây class `Creator` / `ConcreteCreator` theo sách GoF.
4. **Cách triển khai đề xuất:** Dùng static factory methods trên class/record đích (`of(...)`, `from(...)`, `open(...)`); chỉ tách sang class `*Factory` khi việc tạo đối tượng cần inject thêm dependency (như `Clock` hoặc `IdGenerator`).
5. **Folder / module áp dụng:** `com.minhduc.web.leads.internal.domain`, `com.minhduc.web.integration.internal.domain`, `com.minhduc.web.shared`.
6. **Pseudocode Java / TypeScript:**
```java
public record ProblemFactory() {
    public static ProblemDetail versionConflict(long expected, long actual, URI instance) {
        ProblemDetail pd = ProblemDetail.forStatusAndDetail(
            HttpStatus.PRECONDITION_FAILED,
            "Dữ liệu đã bị cập nhật bởi quản trị viên khác."
        );
        pd.setTitle("Version Conflict");
        pd.setType(URI.create("https://minhduc.example.com/problems/version-conflict"));
        pd.setInstance(instance);
        pd.setProperty("code", "VERSION_CONFLICT");
        pd.setProperty("expectedVersion", expected);
        pd.setProperty("actualVersion", actual);
        return pd;
    }
}
```
7. **Lợi ích:** Tên hàm tự mô tả ngữ nghĩa, bảo đảm bất biến lúc khởi tạo, giảm sai sót truyền sai thứ tự tham số cùng kiểu (`String`, `UUID`).
8. **Trade-offs:** Nếu lạm dụng tạo Factory class riêng cho mọi DTO đơn giản sẽ gây dư thừa file.
9. **Khi nào không nên sử dụng:** Khi đối tượng là Java `record` phẳng có 2–4 trường rõ nghĩa; lúc đó gọi `new FooDto(...)` trực tiếp rõ ràng hơn.
10. **Testability:** Rất cao — static factory thuần túy test trực tiếp bằng JUnit không cần mock; factory có `Clock` dễ stub bằng `Clock.fixed(...)`.

#### 2. Abstract Factory — `NOT RECOMMENDED`

1. **Vấn đề cần giải quyết:** Tạo các họ (family) đối tượng liên quan lẫn nhau (ví dụ một bộ hoàn chỉnh Storage + Scanner + Notifier theo từng vendor) mà không phụ thuộc lớp cụ thể.
2. **Use case thực tế của MinhDucWeb:** Từng có giả định chọn nhà cung cấp hạ tầng (Local Mock vs Production S3/ClamAV/Google Sheets), nhưng các adapter này độc lập nhau, không phải một "họ" gắn kết cứng.
3. **Alternative đơn giản hơn:** Spring IoC `@Profile` / `@ConditionalOnProperty` kết hợp từng Port/Adapter riêng lẻ (`VirusScannerPort`, `ObjectStoragePort`).
4. **Cách triển khai đề xuất:** **Không sử dụng.** Nếu cần hoán đổi implementation theo môi trường (test vs prod), cấu hình trực tiếp bean tương ứng trong `@Configuration`.
5. **Folder / module áp dụng:** Không áp dụng (tránh xuất hiện trong `apps/backend` và `apps/cms`).
6. **Pseudocode Java / TypeScript:**
```java
// KHÔNG KHUYẾN NGHỊ: AbstractInfraFactory -> S3ClamAvFactory / LocalMockFactory
// THAY BẰNG: Spring DI + Conditional Bean trên từng Port độc lập
@Bean
@ConditionalOnProperty(name = "minhduc.media.av.provider", havingValue = "clamav")
VirusScannerPort clamAvScanner(ClamAvClient client) {
    return new ClamAvScannerAdapter(client);
}
```
7. **Lợi ích (của việc loại bỏ):** Giảm hẳn 1 tầng interface factory thừa thãi; Spring IoC đã giải quyết việc lắp ghép phụ thuộc ở mức cao hơn.
8. **Trade-offs:** Nếu sau này cần hoán đổi đồng bộ một nhóm 5 thành phần bắt buộc đi cùng nhau theo tenant (không có trong roadmap MinhDucWeb), sẽ phải bổ sung cấu hình nhóm.
9. **Khi nào không nên sử dụng:** Luôn tránh trong ứng dụng Spring Boot/React trừ khi viết SDK đa nền tảng (Swing/AWT style).
10. **Testability:** Việc bỏ Abstract Factory giúp test từng Port độc lập bằng Mockito / Testcontainers gọn hơn nhiều.

#### 3. Builder — `USE WHEN NEEDED`

1. **Vấn đề cần giải quyết:** Khởi tạo đối tượng bất biến có nhiều tham số tùy chọn (≥ 5 trường hoặc nhiều trường cùng kiểu dễ nhầm thứ tự).
2. **Use case thực tế của MinhDucWeb:** Xây dựng `JobSearchFilter` (`AC-05` với các bộ lọc tùy chọn trên `job_option`), cấu hình `RestClient` cho Google Sheets / Astro Purge, và **Test Data Builders** cho unit/integration tests (`LeadTestBuilder`, `JobTestBuilder`).
3. **Alternative đơn giản hơn:** Constructor chuẩn của Java `record` hoặc static factory method đối với đối tượng ≤ 4 trường.
4. **Cách triển khai đề xuất:** Tự viết compact Builder gọn hoặc dùng chuẩn trong `src/test`; **không** đặt `@Builder` lên JPA `@Entity` (dễ bỏ qua bất biến constructor hoặc thiếu field bắt buộc khi Hibernate cần no-arg constructor).
5. **Folder / module áp dụng:** `src/test/java/.../testdata`, `jobs/internal/application`, `integration/internal/infrastructure`.
6. **Pseudocode Java / TypeScript:**
```java
// Test Data Builder (trong src/test) giúp test đọc rõ ý định và không vỡ khi thêm cột mới
public final class JobTestBuilder {
    private UUID id = UuidGenerator.v7();
    private String jobCode = "MD001";
    private String status = "ACTIVE";
    private Instant expiresAt = Instant.now().plus(30, ChronoUnit.DAYS);

    public static JobTestBuilder aJob() { return new JobTestBuilder(); }
    public JobTestBuilder withCode(String jobCode) { this.jobCode = jobCode; return this; }
    public JobTestBuilder closed() { this.status = "CLOSED"; return this; }
    public JobTestBuilder expired() { this.expiresAt = Instant.now().minusSeconds(60); return this; }
    public JobEntity build() { return JobEntity.createForTest(id, jobCode, status, expiresAt); }
}
```
7. **Lợi ích:** Test cực kỳ dễ đọc, cách ly test khỏi các thay đổi schema không liên quan, tránh constructor 10 tham số.
8. **Trade-offs:** Tốn thêm code boilerplate nếu viết tay cho domain object thường xuyên thay đổi.
9. **Khi nào không nên sử dụng:** Trên DTO `record` nhỏ, trên `@Entity` sản xuất (dễ tạo entity thiếu trường bắt buộc lúc compile-time), hoặc thay thế cho Form State ở frontend.
10. **Testability:** Tăng mạnh chất lượng và tốc độ bảo trì bộ test; giữ fixture đồng nhất và không chứa PII.

#### 4. Singleton — `NOT RECOMMENDED (GoF Static Singleton) / MUST USE (Spring IoC Stateless Bean)`

1. **Vấn đề cần giải quyết:** Chỉ tồn tại một thực thể chia sẻ dùng chung (như service, repository, connection pool, config) trong suốt vòng đời ứng dụng.
2. **Use case thực tế của MinhDucWeb:** Các `@Service`, `@Repository`, `ObjectMapper`, `RestClient`, `PasswordEncoder` trong `apps/backend`; đối lập với các biến `let snapshot` toàn cục trong `src/cms-demo-store.ts` của bản prototype cũ.
3. **Alternative đơn giản hơn:** Spring Bean scope mặc định (`singleton` do ApplicationContext quản lý) với trạng thái **stateless 100%**.
4. **Cách triển khai đề xuất:**
   - **GoF Static Singleton (`private static final INSTANCE`, `getInstance()`):** **CẤM TUYỆT ĐỐI** trong mã nguồn sản xuất vì tạo global mutable state ẩn, không thể inject/mock khi chạy unit test song song, gây race condition dưới Virtual Threads.
   - **Spring Bean Singleton Scope:** **BẮT BUỘC DÙNG** cho mọi `@Service` / `@Component` không lưu trạng thái request trong field (`private final` dependencies only). Dữ liệu phiên lưu ở PostgreSQL (`Spring Session JDBC`), không lưu trong field của bean.
5. **Folder / module áp dụng:** Toàn bộ `apps/backend/src/main/java/com/minhduc/web/**`.
6. **Pseudocode Java / TypeScript:**
```java
// ❌ NOT RECOMMENDED (GoF Static Singleton): gây ẩn dependency & race condition
public final class LegacyLeadCounter {
    private static final LegacyLeadCounter INSTANCE = new LegacyLeadCounter();
    private int count = 0; // Lỗi đồng thời & không test độc lập được
    private LegacyLeadCounter() {}
    public static LegacyLeadCounter getInstance() { return INSTANCE; }
}

// ✅ MUST USE (Spring IoC Stateless Singleton Bean)
@Service
public class LeadIntakeService {
    private final LeadJpaRepository leadRepo;
    private final Map<FormType, FormIntakeStrategy> strategies;

    public LeadIntakeService(LeadJpaRepository leadRepo, List<FormIntakeStrategy> strategyList) {
        this.leadRepo = leadRepo;
        this.strategies = strategyList.stream()
            .collect(Collectors.toUnmodifiableMap(FormIntakeStrategy::supports, Function.identity()));
    }
}
```
7. **Lợi ích:** Spring Singleton Bean không tốn chi phí cấp phát theo request, thread-safe khi stateless, quản lý vòng đời khởi tạo/đóng chuẩn xác.
8. **Trade-offs:** Nếu coder vô tình khai báo field mutable trong Spring Bean (ví dụ `private String currentLocale`), lỗi rò rỉ dữ liệu giữa các user sẽ xảy ra ngay lập tức.
9. **Khi nào không nên sử dụng:** Không bao giờ dùng GoF `getInstance()` trong Spring/React. Nếu cần đối tượng mang trạng thái theo HTTP request hoặc session, lưu trong tham số hàm, `RequestContext`, hoặc `HttpSession` JDBC.
10. **Testability:** GoF Singleton phá hỏng unit test isolation; ngược lại Spring Stateless Bean cho phép `new LeadIntakeService(mockRepo, List.of(...))` test thuần Java trong vài mili-giây.

---

### 4.4 Structural Patterns

#### 5. Adapter — `MUST USE`

1. **Vấn đề cần giải quyết:** Chuyển đổi giao diện của thư viện/hệ thống bên thứ ba không tương thích (hoặc hay thay đổi) sang hợp đồng Port sạch sẽ do domain định nghĩa.
2. **Use case thực tế của MinhDucWeb:**
   - `GoogleSheetsAdapter` chuyển đổi `LeadExportRow` sang 6 tab Google Sheets (`F01`–`F06`) và đọc trạng thái đối soát.
   - `AvScannerAdapter` (ClamAV / HTTP AV Engine) triển khai `VirusScannerPort` cho tệp `F04`/`F06`.
   - `S3ObjectStorageAdapter` triển khai `ObjectStoragePort` cho media public và private quarantine.
   - `AstroPurgeAdapter` gọi webhook xóa cache trang khi xuất bản `content` / `jobs`.
3. **Alternative đơn giản hơn:** Gọi trực tiếp Google SDK / `RestClient` ngay trong Application Service (gây dính chặt SDK ngoài vào nghiệp vụ, không test được nếu thiếu mạng).
4. **Cách triển khai đề xuất:** Domain/Application định nghĩa Port interface (`VirusScannerPort`, `SheetsExportPort`); lớp Adapter nằm ở `internal/infrastructure` hoặc `integration`, dịch dữ liệu hai chiều và ánh xạ ngoại lệ vendor sang domain exception.
5. **Folder / module áp dụng:** `media/internal/infrastructure`, `integration/internal/adapter`, `leads/internal/infrastructure`.
6. **Pseudocode Java / TypeScript (Google Sheets & AV Scanner Adapter):**
```java
// Port định nghĩa tại module media (không phụ thuộc ClamAV hay S3)
public interface VirusScannerPort {
    ScanVerdict scan(InputStream content, String declaredMime, long byteSize);
    enum Verdict { CLEAN, INFECTED, SCAN_UNAVAILABLE }
    record ScanVerdict(Verdict verdict, String signatureOrReason) {}
}

// Adapter tại media/internal/infrastructure/av
@Component
@ConditionalOnProperty(name = "minhduc.media.av.enabled", havingValue = "true")
public class ClamAvScannerAdapter implements VirusScannerPort {
    private final ClamAvTcpClient client;

    public ClamAvScannerAdapter(ClamAvTcpClient client) {
        this.client = client;
    }

    @Override
    public ScanVerdict scan(InputStream content, String declaredMime, long byteSize) {
        try {
            ClamAvResponse res = client.instream(content, Duration.ofSeconds(15));
            return res.isClean()
                ? new ScanVerdict(Verdict.CLEAN, "OK")
                : new ScanVerdict(Verdict.INFECTED, res.virusName());
        } catch (ClamAvTimeoutException | IOException ex) {
            // Không nuốt lỗi thành CLEAN — fail-closed (trả 503 SCANNER_UNAVAILABLE) để xóa tệp tạm trong Quarantine
            return new ScanVerdict(Verdict.SCAN_UNAVAILABLE, ex.getMessage());
        }
    }
}

// Google Sheets 6-tab Adapter tại integration/internal/adapter/sheets
@Component
public class GoogleSheetsExportAdapter implements SheetsExportPort {
    private final SheetsApiClient sheetsClient;
    private final SheetsTabMapper tabMapper; // ACL mapper tách biệt cột 6 tab F01..F06

    public GoogleSheetsExportAdapter(SheetsApiClient sheetsClient, SheetsTabMapper tabMapper) {
        this.sheetsClient = sheetsClient;
        this.tabMapper = tabMapper;
    }

    @Override
    public SheetsAppendResult appendIdempotent(FormType formType, LeadExportPayload payload) {
        String tabName = tabMapper.resolveTab(formType);
        List<Object> rowCells = tabMapper.toSanitizedRowCells(formType, payload); // Chống formula injection (=,+,-,@)
        return sheetsClient.appendIfAbsentByKey(tabName, payload.idempotencyKey(), rowCells);
    }
}
```
7. **Lợi ích:** Dễ dàng thay thế nhà cung cấp (ClamAV ↔ dịch vụ cloud AV, Google Sheets mock ↔ thật) mà không sửa 1 dòng domain logic.
8. **Trade-offs:** Cần duy trì thêm interface Port và lớp chuyển đổi DTO.
9. **Khi nào không nên sử dụng:** Không tạo Adapter bọc quanh thư viện chuẩn ổn định của chính JDK/Spring như `JdbcClient` hoặc `StringUtils`.
10. **Testability:** Tuyệt vời — Unit test dùng fake/stub `VirusScannerPort` trả về `INFECTED`/`SCAN_UNAVAILABLE`; Contract test kiểm chứng Adapter thật bằng WireMock hoặc Testcontainers ClamAV.

#### 6. Facade — `USE WHEN NEEDED`

1. **Vấn đề cần giải quyết:** Cung cấp một điểm vào đơn giản cho một phân hệ phức tạp hoặc ranh giới giao tiếp liên module.
2. **Use case thực tế của MinhDucWeb:** Điểm vào Public API của một Spring Modulith module (ví dụ `JobsPublicApi`, `MediaRightsApi`) tổng hợp truy vấn từ nhiều bảng nội bộ (`job` + `job_option`) thành 1 DTO gọn cho `leads` hoặc `integration`.
3. **Alternative đơn giản hơn:** Gọi trực tiếp `Service` cụ thể nếu luồng chỉ gồm 1 thao tác đơn giản.
4. **Cách triển khai đề xuất:** Đặt interface Public API ở package gốc của module (`com.minhduc.web.jobs.JobAvailabilityApi`) và implementation ở `internal/application`. Giữ Facade mỏng, chỉ điều phối, không ôm business rule nặng.
5. **Folder / module áp dụng:** Package gốc của `jobs`, `media`, `localization`, `leads`.
6. **Pseudocode Java / TypeScript:**
```java
// com.minhduc.web.jobs.JobAvailabilityApi (Public interface của module jobs)
public interface JobAvailabilityApi {
    Optional<ActiveJobSnapshot> findActiveForIntake(String jobCode, Instant at);
    record ActiveJobSnapshot(UUID jobId, String jobCode, String titleVi, boolean internalOnly) {}
}
```
7. **Lợi ích:** Giữ ranh giới Spring Modulith sạch sẽ, ngăn module khác chọc vào nhiều repository nội bộ.
8. **Trade-offs:** Nếu không kiểm soát, Facade dễ biến thành "God Service" chứa hàng nghìn dòng code.
9. **Khi nào không nên sử dụng:** Không tạo Facade bọc lại 1 Service chỉ có 1–2 hàm cùng trong một module.
10. **Testability:** Module gọi chỉ cần mock 1 interface `JobAvailabilityApi` thay vì setup toàn bộ schema bảng `jobs`.

#### 7. Decorator — `DEFER / NOT RECOMMENDED AT MVP`

1. **Vấn đề cần giải quyết:** Gắn thêm hành vi cắt ngang (metrics, logging, timing) quanh một Adapter mà không sửa code Adapter gốc.
2. **Use case thực tế của MinhDucWeb:** Từng cân nhắc tạo `ObservableSheetsExportDecorator` bọc quanh `GoogleSheetsExportAdapter` để đo timer/metrics, nhưng ở quy mô MVP chỉ có 1 Google Sheets adapter và vài tích hợp gọn nhẹ.
3. **Alternative đơn giản hơn:** Dùng cấu hình `RestClient` timeouts + structured logging chuẩn (hoặc Micrometer `@Observed` nếu cần đo metric cụ thể) ngay trong Adapter hoặc `OutboxProcessor`.
4. **Cách triển khai đề xuất:** **Hoãn / Không dùng ở MVP.** Tránh tạo hàng loạt wrapper class `@Primary` + `@Qualifier` làm tăng độ phức tạp IoC wiring; chỉ xem xét lại nếu sau MVP phát sinh nhiều implementation cần kết hợp động nhiều lớp trang trí.
5. **Folder / module áp dụng:** Không áp dụng ở MVP (tránh xuất hiện trong `integration` / `media`).
6. **Pseudocode Java / TypeScript:**
```java
// ❌ DEFER AT MVP: Không tạo ObservableSheetsExportDecorator(@Primary + @Qualifier) bọc thừa
// ✅ THAY BẰNG: Adapter đơn giản dùng RestClient đã cấu hình timeout & structured logger không PII
@Component
public class GoogleSheetsExportAdapter implements SheetsExportPort {
    private final RestClient sheetsRestClient; // Đã gắn connect/read timeout + observability interceptor chuẩn
    private final SheetsTabMapper tabMapper;

    public GoogleSheetsExportAdapter(RestClient sheetsRestClient, SheetsTabMapper tabMapper) {
        this.sheetsRestClient = sheetsRestClient;
        this.tabMapper = tabMapper;
    }
    // ...
}
```
7. **Lợi ích (của việc hoãn ở MVP):** Giảm số lượng bean proxy/qualifier dễ gây nhầm lẫn khi inject, giữ stack trace phẳng và dễ đọc.
8. **Trade-offs:** Nếu về sau cần gắn nhiều lớp xử lý tùy biến theo từng khách hàng/tenant quanh cùng một Port, sẽ cần bổ sung Decorator lúc đó.
9. **Khi nào không nên sử dụng:** Khi Spring Boot Actuator/Micrometer HTTP client instrumentation và `RestClient` interceptor mặc định đã giải quyết đủ ở MVP.
10. **Testability:** Test trực tiếp `GoogleSheetsExportAdapter` với `MockRestServiceServer` / WireMock mà không lo wiring sai `@Qualifier`.

#### 8. Composite — `USE WHEN NEEDED`

1. **Vấn đề cần giải quyết:** Biểu diễn cấu trúc cây phân cấp (node lá và node nhánh xử lý thống nhất).
2. **Use case thực tế của MinhDucWeb:** Menu điều hướng 2 cấp (`7` nhóm cha → `14` mục con theo `MDV2-NAV-001`) hoặc cấu trúc nội dung bài viết (`sections[]` → `heading` + `paragraphs[]` / `callout` trong `content`).
3. **Alternative đơn giản hơn:** Hai cấu trúc phẳng lồng nhau 1 cấp (`List<Section>` với `List<Paragraph>`) — không cần đệ quy vô hạn nếu nghiệp vụ cố định 2 cấp.
4. **Cách triển khai đề xuất:** Chỉ dùng kiểu union đệ quy (sealed interface trong Java / discriminated union trong TS) cho rich content block nếu `content` mở rộng nested blocks; với menu 2 cấp cố định, giữ 2 record `NavGroup` -> `List<NavItem>`.
5. **Folder / module áp dụng:** `content/internal/domain`, `apps/public-web/src/lib/navigation`.
6. **Pseudocode Java / TypeScript:**
```java
public sealed interface ContentNode permits SectionNode, ParagraphNode, CalloutNode {
    String plainTextSummary();
}
public record SectionNode(String heading, List<ContentNode> children) implements ContentNode {
    public String plainTextSummary() {
        return heading + " " + children.stream().map(ContentNode::plainTextSummary).collect(Collectors.joining(" "));
    }
}
public record ParagraphNode(String text) implements ContentNode {
    public String plainTextSummary() { return text; }
}
public record CalloutNode(String tone, String text) implements ContentNode {
    public String plainTextSummary() { return text; }
}
```
7. **Lợi ích:** Duyệt cây thống nhất cho render HTML, trích xuất SEO meta description hoặc kiểm duyệt nội dung.
8. **Trade-offs:** Phức tạp hơn khi lưu trữ quan hệ SQL nếu cây sâu tùy ý (thường phải serialize JSONB có kiểm soát schema).
9. **Khi nào không nên sử dụng:** Tuyệt đối không dùng cho cấu trúc 2 cấp cố định như `Lead` → `Attachment` hay `NavGroup` → `NavItem`.
10. **Testability:** Dễ unit test hàm đệ quy bằng cây nhỏ 2–3 node.

#### 9. Proxy — `USE WHEN NEEDED`

1. **Vấn đề cần giải quyết:** Kiểm soát truy cập, quản lý transaction hoặc lazy-load thay mặt đối tượng đích.
2. **Use case thực tế của MinhDucWeb:** Spring AOP Proxy bọc `@Transactional`, `@PreAuthorize("hasRole('ADMIN')")`, và Hibernate Proxy cho `@ManyToOne(fetch = FetchType.LAZY)`.
3. **Alternative đơn giản hơn:** Tận dụng cơ chế proxy tích hợp sẵn của Spring Boot thay vì tự viết `InvocationHandler`.
4. **Cách triển khai đề xuất:** Dùng proxy Spring chuẩn, nhưng bắt buộc hiểu **Self-Invocation Pitfall**: gọi `this.innerTransactionalMethod()` từ trong cùng 1 class sẽ bỏ qua Spring Proxy (không mở transaction/security check). Khắc phục bằng cách tách sang bean khác hoặc đặt annotation đúng lớp ngoài.
5. **Folder / module áp dụng:** Toàn bộ `apps/backend` (`application` & `api`).
6. **Pseudocode Java / TypeScript:**
```java
// ❌ PITFALL: self-invocation bỏ qua @Transactional của innerMethod()
// ✅ ĐÚNG: tách ranh giới giao dịch ở bean Application Service được gọi từ Controller
@RestController
class CmsContentController {
    private final ContentPublishService publishService; // Spring CGLIB Proxy

    @PostMapping("/api/v1/cms/content/{id}/publish")
    ResponseEntity<ContentDto> publish(
            @PathVariable UUID id,
            @RequestHeader(value = "If-Match", required = false) String ifMatch) {
        return ResponseEntity.ok(publishService.publishAtomically(id, IfMatchParser.requireAndParse(ifMatch)));
    }
}
```
7. **Lợi ích:** Tách biệt hoàn toàn transaction, bảo mật, cache khỏi logic nghiệp vụ.
8. **Trade-offs:** Gây khó hiểu cho người mới khi gặp lỗi self-invocation hoặc `LazyInitializationException` khi `open-in-view=false`.
9. **Khi nào không nên sử dụng:** Không tự viết manual JDK Dynamic Proxy hoặc CGLIB interceptor trong nghiệp vụ.
10. **Testability:** Kiểm tra `@Transactional` và `@PreAuthorize` qua `@SpringBootTest` / `@WebMvcTest` với Testcontainers, không chỉ test unit thuần trên class gốc.

#### 10. Bridge — `NOT RECOMMENDED`

1. **Vấn đề cần giải quyết:** Tách một abstraction khỏi implementation để cả hai phát triển độc lập theo hai chiều kế thừa.
2. **Use case thực tế của MinhDucWeb:** Không có bài toán nào đòi hỏi ma trận kế thừa 2 chiều độc lập (ví dụ `FormType` × `NotificationChannel`).
3. **Alternative đơn giản hơn:** Composition trực tiếp giữa **Strategy** (`FormIntakeStrategy`) và **Adapter** (`OutboxWriter` / `SheetsExportPort`).
4. **Cách triển khai đề xuất:** **Không sử dụng.** Dùng injection interface Strategy/Adapter qua constructor.
5. **Folder / module áp dụng:** Không áp dụng.
6. **Pseudocode Java / TypeScript:**
```java
// KHÔNG KHUYẾN NGHỊ: abstract class AbstractLeadSubmission { protected ChannelBridge channel; ... }
// THAY BẰNG: Composition qua interface Strategy + Outbox Port
```
7. **Lợi ích (của việc loại bỏ):** Loại bỏ hoàn toàn lớp `RefinedAbstraction` gây rối trong codebase Java 21.
8. **Trade-offs:** Không có nhược điểm thực tế với quy mô dự án này.
9. **Khi nào không nên sử dụng:** Hầu hết ứng dụng nghiệp vụ web hiện đại nơi composition + DI đã thay thế được Bridge.
10. **Testability:** Composition đơn giản dễ mock hơn nhiều so với hệ thống phân cấp Bridge.

---

### 4.5 Behavioral Patterns

#### 11. Strategy — `MUST USE`

1. **Vấn đề cần giải quyết:** Tách biệt các thuật toán/quy tắc xử lý biến thiên theo loại đầu vào mà không viết `switch/if-else` khổng lồ trong một Service.
2. **Use case thực tế của MinhDucWeb:** Tiếp nhận và xác thực 6 biểu mẫu công khai **`F01`–`F06`** với tập trường bắt buộc, liên kết nguồn (`job_code`, `program_slug`, `service_code`), tệp đính kèm (`F04`/`F06`), và cơ chế chống trùng (`F03` HMAC) hoàn toàn khác nhau theo `MDV2-FRM-001`..`007`.
3. **Alternative đơn giản hơn:** Một hàm `submit(FormRequest)` dài 400 dòng đầy nhánh `if (type == F01) ... else if (type == F03) ...` — cực kỳ khó bảo trì và dễ lọt lỗ hổng validate giữa các form.
4. **Cách triển khai đề xuất:** Định nghĩa interface `FormIntakeStrategy` cùng Spring auto-collect `List<FormIntakeStrategy>` vào `Map<FormType, FormIntakeStrategy>`. Mỗi form `F01`..`F06` có một implementation gọn, độc lập, tự đăng ký.
5. **Folder / module áp dụng:** `com.minhduc.web.leads.internal.application`.
6. **Pseudocode Java / TypeScript (Form Strategy `F01..F06`):**
```java
public interface FormIntakeStrategy {
    FormType supports();
    ValidatedIntake validateAndEnrich(RawLeadSubmission raw, Instant now);
}

@Component
public class F03JobApplicationStrategy implements FormIntakeStrategy {
    private final JobAvailabilityApi jobApi;
    private final PhoneNormalizer phoneNormalizer;
    private final DedupHmacHasher hmacHasher;

    public F03JobApplicationStrategy(JobAvailabilityApi jobApi,
                                     PhoneNormalizer phoneNormalizer,
                                     DedupHmacHasher hmacHasher) {
        this.jobApi = jobApi;
        this.phoneNormalizer = phoneNormalizer;
        this.hmacHasher = hmacHasher;
    }

    @Override
    public FormType supports() { return FormType.F03; }

    @Override
    public ValidatedIntake validateAndEnrich(RawLeadSubmission raw, Instant now) {
        if (!raw.attachments().isEmpty()) {
            throw new DomainValidationException("F03_ATTACHMENTS_NOT_ALLOWED");
        }
        String jobCode = requireNonBlank(raw.linkCode(), "jobCode");
        // Chặn tuyệt đối ứng tuyển vào tin đã đóng hoặc hết hạn -> 422 Unprocessable Entity (MDV2-JOB-002 / AC-06)
        var job = jobApi.findActiveForIntake(jobCode, now)
            .orElseThrow(() -> new BusinessConflictException("JOB_CLOSED", HttpStatus.UNPROCESSABLE_ENTITY));
        String normalizedPhone = phoneNormalizer.normalizeVn(raw.phone());
        String dedupHmac = hmacHasher.hmacF03(normalizedPhone, job.jobId());
        return ValidatedIntake.forF03(raw.name().trim(), normalizedPhone, job.jobId(), job.jobCode(), dedupHmac);
    }
}

@Component
public class F04InternalRecruitmentStrategy implements FormIntakeStrategy {
    private final AttachmentCommitApi attachmentApi;
    private final PhoneNormalizer phoneNormalizer;

    public F04InternalRecruitmentStrategy(AttachmentCommitApi attachmentApi, PhoneNormalizer phoneNormalizer) {
        this.attachmentApi = attachmentApi;
        this.phoneNormalizer = phoneNormalizer;
    }

    @Override
    public FormType supports() { return FormType.F04; }

    @Override
    public ValidatedIntake validateAndEnrich(RawLeadSubmission raw, Instant now) {
        String position = requireNonBlank(raw.appliedPosition(), "appliedPosition");
        // Single-request multipart/form-data: kiểm tra ≤3 tệp, ≤5MB/tệp, ≤15MB tổng, Apache Tika magic-bytes & ClamAV 15s (ngoài TX)
        List<QuarantinedAttachment> cleanAttachments = attachmentApi.inspectAndQuarantine(
            raw.multipartFiles(), AttachmentPolicy.F04_CV_POLICY
        );
        return ValidatedIntake.forF04(raw.name().trim(), phoneNormalizer.normalizeVn(raw.phone()),
            position, raw.email(), cleanAttachments);
    }
}
```
7. **Lợi ích:** Tuân thủ Open/Closed Principle; thêm/sửa quy tắc riêng của `F03` không bao giờ làm vỡ `F01` hay `F05`; có test kiểm chứng đủ cả 6 form đăng ký lúc khởi động.
8. **Trade-offs:** Tăng thêm ~6 class nhỏ thay vì 1 class lớn.
9. **Khi nào không nên sử dụng:** Khi chỉ có 2 nhánh đơn giản không có khả năng mở rộng (ví dụ `isInternal ? A : B`).
10. **Testability:** Cực cao — test riêng từng `F01..F06` strategy độc lập bằng JUnit thuần với mock port.

#### 12. State — `MUST USE`

1. **Vấn đề cần giải quyết:** Kiểm soát chặt chẽ các chuyển đổi trạng thái hợp lệ của thực thể có vòng đời phức tạp, ngăn mọi cập nhật nhảy cóc hoặc sai quy trình.
2. **Use case thực tế của MinhDucWeb:**
   - **Vòng đời Lead (`leads`):** `NEW` → `IN_PROGRESS` → `QUALIFIED` / `CLOSED` / `MERGED_DUPLICATE` (bản ghi đã gộp `MERGED_DUPLICATE` bị khóa không cho sửa nội dung hay xuất riêng lẻ).
   - **Vòng đời Xuất bản Nội dung (`content`):** `DRAFT` → `IN_REVIEW` → `PUBLISHED` → `ARCHIVED`.
3. **Alternative đơn giản hơn:** Enum trạng thái kèm bảng `Map<Status, Set<Status>>` + method kiểm chuyển trạng thái ngay trên Aggregate Root, thay vì kéo nguyên thư viện Spring State Machine nặng nề vào CRUD.
4. **Cách triển khai đề xuất:** Kết hợp Enum có ma trận chuyển trạng thái hợp lệ (hoặc `sealed interface` state behavior nếu từng trạng thái có dữ liệu đi kèm) ngay trong Aggregate Root.
5. **Folder / module áp dụng:** `leads/internal/domain`, `content/internal/domain`, `localization/internal/domain`.
6. **Pseudocode Java / TypeScript (Lead Lifecycle State):**
```java
public enum LeadStatus {
    NEW,
    IN_PROGRESS,
    WAITING_CUSTOMER,
    COMPLETED,
    CLOSED,
    MERGED_DUPLICATE;

    private static final Map<LeadStatus, Set<LeadStatus>> ALLOWED_TRANSITIONS = Map.of(
        NEW, Set.of(IN_PROGRESS, CLOSED, MERGED_DUPLICATE),
        IN_PROGRESS, Set.of(WAITING_CUSTOMER, COMPLETED, CLOSED, MERGED_DUPLICATE),
        WAITING_CUSTOMER, Set.of(IN_PROGRESS, COMPLETED, CLOSED),
        COMPLETED, Set.of(CLOSED, IN_PROGRESS),
        CLOSED, Set.of(IN_PROGRESS),
        MERGED_DUPLICATE, Set.of() // Terminal state: bản ghi đã gộp không thể tự chuyển trạng thái
    );

    public boolean canTransitionTo(LeadStatus target) {
        return ALLOWED_TRANSITIONS.getOrDefault(this, Set.of()).contains(target);
    }
}

// Trong Aggregate Root LeadEntity:
public void transitionTo(LeadStatus target, UUID actorAdminId, String note, Instant at) {
    if (this.status == LeadStatus.MERGED_DUPLICATE) {
        throw new BusinessConflictException("LEAD_ALREADY_MERGED_IMMUTABLE");
    }
    if (!this.status.canTransitionTo(target)) {
        throw new BusinessConflictException("INVALID_LEAD_TRANSITION:" + this.status + "->" + target);
    }
    LeadStatus previous = this.status;
    this.status = target;
    this.updatedAt = at;
    this.statusHistory.add(LeadStatusHistory.of(this.id, previous, target, actorAdminId, note, at));
}
```
7. **Lợi ích:** Mọi điểm gọi chuyển trạng thái đều phải đi qua 1 bất biến duy nhất; đảm bảo luôn ghi `lead_status_history` và chặn sửa lead đã merge.
8. **Trade-offs:** Nếu workflow sau này cho phép admin cấu hình trạng thái động từ UI (không nằm trong scope MVP), bảng tĩnh sẽ cần chuyển sang DB rule table.
9. **Khi nào không nên sử dụng:** Không kéo thư viện `spring-statemachine` cho quy trình chỉ có 4–6 trạng thái đơn giản; và không dùng State pattern cho cờ boolean đơn giản (`active/inactive`).
10. **Testability:** Kiểm thử toàn bộ ma trận chuyển đổi hợp lệ/bất hợp lệ bằng `@ParameterizedTest` trong vài mili-giây.

#### 13. Observer — `MUST USE`

1. **Vấn đề cần giải quyết:** Cho phép nhiều module phản ứng độc lập với một sự kiện vừa xảy ra mà không tạo phụ thuộc gọi trực tiếp chéo giữa module phát và module nghe.
2. **Use case thực tế của MinhDucWeb:**
   - **Backend:** Khi `content`, `leads`, `identity`, `jobs` thay đổi trạng thái quan trọng, phát sự kiện qua `ApplicationEventPublisher`; module `audit` lắng nghe bằng `@ApplicationModuleListener` (hoặc đồng bộ cùng TX qua `@EventListener` cho audit bắt buộc) để ghi `audit_event` không chứa PII.
   - **Frontend:** `useSyncExternalStore` theo dõi store chia sẻ nhẹ (như trạng thái auth session hoặc toast notification queue).
3. **Alternative đơn giản hơn:** Gọi trực tiếp `auditService.record(...)` ở mọi nơi (làm tăng coupling cứng giữa các module và khó mở rộng listener mới).
4. **Cách triển khai đề xuất:** Dùng `ApplicationEventPublisher` của Spring kết hợp `@ApplicationModuleListener` (Spring Modulith tự động lưu event publication vào bảng DB và chạy an toàn sau commit) hoặc `@EventListener` cùng TX cho tác vụ bắt buộc phải thành công cùng nghiệp vụ.
5. **Folder / module áp dụng:** Tất cả module phát event + `audit`; frontend stores.
6. **Pseudocode Java / TypeScript:**
```java
// Module audit/internal/application/AuditEventListener.java
@Component
public class AuditEventListener {
    private final AuditJdbcRepository auditRepo;

    public AuditEventListener(AuditJdbcRepository auditRepo) {
        this.auditRepo = auditRepo;
    }

    @EventListener // Chạy trong cùng transaction nghiệp vụ để bảo đảm mọi mutation đều có audit log
    public void onContentPublished(ContentPublishedEvent event) {
        auditRepo.append(AuditEntry.of(
            "CONTENT_PUBLISHED",
            "CONTENT_ITEM",
            event.contentId().toString(),
            event.publishedByAdminId(),
            Map.of("publishedSeq", event.publishedSeq(), "localeCount", event.approvedLocales().size()), // Không PII
            event.publishedAt()
        ));
    }
}
```
7. **Lợi ích:** Giảm coupling giữa các module nghiệp vụ và `audit`; tự động tách biệt theo hướng Modular Monolith.
8. **Trade-offs:** Khó theo dõi luồng chạy bằng "Ctrl+Click" hơn lời gọi hàm trực tiếp; cần lưu ý thứ tự và transaction boundary (`@EventListener` cùng TX vs `@ApplicationModuleListener` tách TX sau commit).
9. **Khi nào không nên sử dụng:** Không dùng Observer/Events cho lời gọi truy vấn đồng bộ cần kết quả trả về ngay (ví dụ `leads` kiểm tra `job` còn mở hay không — phải gọi trực tiếp `JobAvailabilityApi`).
10. **Testability:** Spring Modulith cung cấp `Scenario` API (`scenario.publish(...).andWaitForStateChange(...)`) để test event flow rất chuẩn xác.

#### 14. Chain of Responsibility — `USE WHEN NEEDED`

1. **Vấn đề cần giải quyết:** Cho một yêu cầu đi qua chuỗi các bước kiểm tra/xử lý độc lập, mỗi bước có thể chặn sớm hoặc chuyển tiếp.
2. **Use case thực tế của MinhDucWeb:**
   - **Spring Security `SecurityFilterChain`:** CORS → Rate Limit → Session JDBC → CSRF (`X-CSRF-TOKEN`) → Authorization.
   - **Attachment Ingestion Pipeline (`F04`/`F06` trong một request `multipart/form-data`):** Kiểm tra số lượng (`≤ 3`) → Dung lượng (`≤ 5 MB/tệp`, `≤ 15 MB` tổng, trả `413`) → Extension/MIME & Apache Tika magic-bytes (`%PDF`, JPEG/PNG header, ZIP/OLE2 cho DOCX/DOC, trả `415`/`422`) → Ghi tạm Quarantine UUIDv7 → Quét đồng bộ ClamAV `INSTREAM` (timeout `15s`, trả `422 MALWARE_DETECTED` hoặc `503 SCANNER_UNAVAILABLE`).
3. **Alternative đơn giản hơn:** Chuỗi gọi tuần tự các hàm private trong 1 Service (`validateCount()`, `validateSize()`, `validateMagicBytes()`, `scanAv()`).
4. **Cách triển khai đề xuất:** Dùng `SecurityFilterChain` có sẵn của Spring Security; với upload pipeline dùng `List<AttachmentInspectionStep>` sắp theo `@Order` chạy **trước và ngoài** `@Transactional` DB, kèm `try/finally` xóa sạch tệp tạm Quarantine khi có lỗi.
5. **Folder / module áp dụng:** `identity/internal/config`, `media/internal/application`.
6. **Pseudocode Java / TypeScript:**
```java
public interface AttachmentInspectionStep {
    void inspect(MultipartFileContext ctx); // Size/MagicBytes/ClamAV 15s -> ném exception nếu vi phạm
}

@Service
public class AttachmentInspectionPipeline {
    private final List<AttachmentInspectionStep> steps; // @Order: SizeLimit -> TikaMagicBytes -> ClamAv15s

    public AttachmentInspectionPipeline(List<AttachmentInspectionStep> steps) {
        this.steps = steps;
    }

    public void execute(MultipartFileContext ctx) {
        for (AttachmentInspectionStep step : steps) {
            step.inspect(ctx);
        }
    }
}
```
7. **Lợi ích:** Bảo đảm không bao giờ chạy bước nặng (quét AV) nếu bước nhẹ (dung lượng, magic bytes) đã fail trước.
8. **Trade-offs:** Nếu chuỗi dài và có trạng thái ẩn giữa các bước sẽ khó đọc hơn lời gọi hàm tuần tự.
9. **Khi nào không nên sử dụng:** Không tạo CoR cho validation form đơn giản 2–3 trường.
10. **Testability:** Test từng `AttachmentInspectionStep` độc lập (ví dụ giả mạo file `.exe` đổi đuôi thành `.pdf` để kiểm tra bước MagicBytes).

#### 15. Template Method — `NOT RECOMMENDED`

1. **Vấn đề cần giải quyết:** Định nghĩa bộ khung thuật toán trong lớp cha `abstract class` và để lớp con override vài bước.
2. **Use case thực tế của MinhDucWeb:** Có thể bị cám dỗ tạo `AbstractBaseLeadService` hay `AbstractCrudController`.
3. **Alternative đơn giản hơn:** **Strategy** + **Composition** (`FormIntakeStrategy`, Spring `JdbcClient`, `RestClient`).
4. **Cách triển khai đề xuất:** **Không sử dụng.** Composition linh hoạt hơn kế thừa, không vướng giới hạn đơn kế thừa của Java và không kéo theo dependency của lớp cha vào mọi unit test lớp con.
5. **Folder / module áp dụng:** Không áp dụng.
6. **Pseudocode Java / TypeScript:**
```java
// ❌ NOT RECOMMENDED: abstract class AbstractFormHandler { protected abstract void validate(); ... }
// ✅ THAY BẰNG: LeadIntakeService (1 concrete class) gọi FormIntakeStrategy interface
```
7. **Lợi ích (của việc loại bỏ):** Không có cây kế thừa sâu, dễ đọc toàn bộ luồng tại một chỗ.
8. **Trade-offs:** Có thể lặp lại vài dòng khung nhỏ giữa các adapter độc lập, nhưng chấp nhận được để đổi lấy độ tách bạch (Rule of Three).
9. **Khi nào không nên sử dụng:** Khi Spring đã cung cấp callback (`TransactionTemplate`, `JdbcClient`) hoặc khi Strategy giải quyết sạch hơn.
10. **Testability:** Tránh kế thừa giúp unit test không phải khởi tạo phần lõi của lớp `abstract` cha.

#### 16. Command — `USE WHEN NEEDED`

1. **Vấn đề cần giải quyết:** Đóng gói toàn bộ dữ liệu đầu vào và ngữ cảnh của một hành động nghiệp vụ thành một đối tượng bất biến rõ ràng.
2. **Use case thực tế của MinhDucWeb:** Các Use Case Command `record` ở tầng Application: `SubmitLeadCommand`, `MergeF03LeadsCommand`, `PublishContentCommand`, `ApproveTranslationCommand`.
3. **Alternative đơn giản hơn:** Truyền trực tiếp 2–3 tham số vào hàm Service nếu hành động đơn giản (ví dụ `deleteDraft(UUID id, long expectedVersion)`).
4. **Cách triển khai đề xuất:** Định nghĩa Java `record` có compact constructor kiểm tra bất biến đầu vào cơ bản; truyền thẳng vào Application Service. **Nghiêm cấm** dựng thêm `CommandBus` / `CommandHandler` reflection dispatch (MediatR-style) nếu chỉ để điều phối nội bộ.
5. **Folder / module áp dụng:** `leads/internal/application`, `content/internal/application`, `jobs/internal/application`.
6. **Pseudocode Java / TypeScript:**
```java
public record MergeF03LeadsCommand(
    UUID survivorLeadId,
    List<UUID> duplicateLeadIds,
    UUID actorAdminId,
    String mergeReason,
    long survivorExpectedVersion
) {
    public MergeF03LeadsCommand {
        if (duplicateLeadIds == null || duplicateLeadIds.isEmpty()) {
            throw new IllegalArgumentException("Phải chọn ít nhất 1 hồ sơ trùng để gộp.");
        }
        if (duplicateLeadIds.contains(survivorLeadId)) {
            throw new IllegalArgumentException("Hồ sơ chính không thể nằm trong danh sách bị gộp.");
        }
    }
}
```
7. **Lợi ích:** Tách Request DTO (HTTP) khỏi tham số Application Service; chữ ký hàm không bị phình 7–8 tham số.
8. **Trade-offs:** Thêm một số `record` file cho các use case lớn.
9. **Khi nào không nên sử dụng:** Không tạo Command record cho thao tác chỉ nhận `(UUID id)` hay `(String slug)` và không dựng CommandBus trung gian.
10. **Testability:** Tạo input test gọn gàng, kiểm chứng validation ngay trong compact constructor.

#### 17. Specification — `MUST USE`

1. **Vấn đề cần giải quyết:** Tổ hợp các điều kiện truy vấn động phức tạp từ người dùng mà vẫn giữ được tính an toàn kiểu, chống SQL injection và tối ưu hóa câu lệnh SQL sinh ra.
2. **Use case thực tế của MinhDucWeb:** Tìm kiếm việc làm công khai **`AC-05`** với nhiều bộ lọc kết hợp trên bảng `job_option` (`region_code`, `industrial_zone_code`, `skill_level_code`, `employment_type_code`, `shift_code`, `schedule_code`, `is_active = TRUE`) cùng `category` / từ khóa và loại trừ tin `CLOSED`/`expired`.
3. **Alternative đơn giản hơn:** Query method Spring Data (`findByLocationAndShift...`) — sẽ bùng nổ tổ hợp hàm (`2^6 = 64` phương thức) hoặc nối chuỗi JPQL thủ công dễ lỗi.
4. **Cách triển khai đề xuất:** Sử dụng `org.springframework.data.jpa.domain.Specification<JobEntity>` sinh **một câu lệnh correlated SQL `EXISTS` duy nhất** kiểm tra toàn bộ cột bộ lọc đang kích hoạt trên **cùng một dòng `job_option`** (`is_active = TRUE`), tránh hoàn toàn Cartesian explosion của `LEFT JOIN`.
5. **Folder / module áp dụng:** `com.minhduc.web.jobs.internal.infrastructure`.
6. **Pseudocode Java / TypeScript (Job Filter Specification với 1 `EXISTS` trên `job_option`):**
```java
public final class JobSpecifications {

    private JobSpecifications() {}

    public static Specification<JobEntity> publicSearch(JobSearchFilter filter, Instant now) {
        return Specification
            .where(activePublicAt(now))
            .and(hasCategory(filter.category()))
            .and(matchesActiveOptionCombination(filter))
            .and(keywordMatches(filter.keyword()));
    }

    private static Specification<JobEntity> matchesActiveOptionCombination(JobSearchFilter filter) {
        if (!filter.hasAnyOptionFilter()) return null;
        return (root, query, cb) -> {
            Subquery<Integer> sub = query.subquery(Integer.class);
            Root<JobOptionEntity> jo = sub.from(JobOptionEntity.class);
            List<Predicate> predicates = new ArrayList<>();
            predicates.add(cb.equal(jo.get("jobId"), root.get("id")));
            predicates.add(cb.isTrue(jo.get("active")));

            addInIfPresent(predicates, jo.get("regionCode"), filter.regionCodes());
            addInIfPresent(predicates, jo.get("industrialZoneCode"), filter.industrialZoneCodes());
            addInIfPresent(predicates, jo.get("skillLevelCode"), filter.skillLevelCodes());
            addInIfPresent(predicates, jo.get("employmentTypeCode"), filter.employmentTypeCodes());
            addInIfPresent(predicates, jo.get("shiftCode"), filter.shiftCodes());
            addInIfPresent(predicates, jo.get("scheduleCode"), filter.scheduleCodes());

            sub.select(cb.literal(1)).where(predicates.toArray(Predicate[]::new));
            return cb.exists(sub);
        };
    }
}
```
7. **Lợi ích:** Không nhân dòng kết quả khi `job` có nhiều `job_option`; bảo đảm mọi bộ lọc chọn đồng thời khớp trên đúng cùng một option tuyển dụng; tận dụng partial composite index `idx_job_option_ac05_filter` của PostgreSQL 18.7.
8. **Trade-offs:** Criteria API hơi dài dòng hơn JPQL thuần nhưng được đóng gói gọn trong 1 class `JobSpecifications`.
9. **Khi nào không nên sử dụng:** Với truy vấn tĩnh cố định chỉ có 1–2 điều kiện (ví dụ tìm theo `slug` hoặc `job_code`) — viết method query hoặc `@Query` trực tiếp sẽ dễ đọc hơn.
10. **Testability:** Kiểm thử tổ hợp tất cả bộ lọc trên dữ liệu thật bằng **Testcontainers PostgreSQL 18.7** (so khớp đúng kết quả, thứ tự và đếm số câu SQL không vượt ngưỡng).

---

### 4.6 Enterprise & Application Patterns

#### 18. Repository — `MUST USE`

1. **Vấn đề cần giải quyết:** Cung cấp giao diện trừu tượng hóa việc lưu trữ và truy hồi Aggregate Root giống như một collection trong bộ nhớ.
2. **Use case thực tế của MinhDucWeb:** `LeadRepository`, `ContentItemRepository`, `JobRepository`, `OutboxJdbcRepository`.
3. **Alternative đơn giản hơn:** Viết JDBC thuần thủ công cho cả CRUD đơn giản (tốn nhiều code lặp không cần thiết).
4. **Cách triển khai đề xuất:** Dùng `JpaRepository` (+ `JpaSpecificationExecutor`) cho thao tác ghi/aggregate, và bổ sung `JdbcClient` repository chuyên biệt cho truy vấn đọc tổng hợp, keyset export và `SKIP LOCKED`. Đặt trong `internal/infrastructure`, tuyệt đối không expose ra ngoài module.
5. **Folder / module áp dụng:** `<module>/internal/infrastructure` của cả 10 module.
6. **Pseudocode Java / TypeScript:**
```java
// Package-private hoặc internal trong module jobs
public interface JobRepository extends JpaRepository<JobEntity, UUID>,
                                       JpaSpecificationExecutor<JobEntity> {
    @Query("""
        SELECT new com.minhduc.web.jobs.JobAvailabilityApi$ActiveJobSnapshot(
            j.id, j.jobCode, j.titleVi, j.internal)
        FROM JobEntity j
        WHERE j.jobCode = :jobCode AND j.status = 'ACTIVE'
          AND (j.expiresAt IS NULL OR j.expiresAt > :now)
        """)
    Optional<JobAvailabilityApi.ActiveJobSnapshot> findActiveSnapshot(String jobCode, Instant now);
}
```
7. **Lợi ích:** Giảm 80% mã SQL CRUD lặp lại, tận dụng DTO projection, tách bạch rõ quyền sở hữu bảng theo module.
8. **Trade-offs:** Dễ nảy sinh N+1 nếu lạm dụng lazy relation trên entity trả về thay vì projection.
9. **Khi nào không nên sử dụng:** Không tạo Repository riêng cho bảng con phụ thuộc hoàn toàn vào Aggregate Root (ví dụ `ContentRevisionEntity` hoặc `LeadStatusHistoryEntity` nên đi qua `ContentItem` / `Lead`).
10. **Testability:** Test bằng `@DataJpaTest` kết hợp Testcontainers PostgreSQL 18.7 (không dùng H2 in-memory để tránh sai khác SQL dialect/JSONB/locking).

#### 19. Unit of Work — `MUST USE`

1. **Vấn đề cần giải quyết:** Gom nhiều thay đổi dữ liệu trong một nghiệp vụ thành một đơn vị nguyên tử (cùng commit hoặc cùng rollback), theo dõi thay đổi hiệu quả.
2. **Use case thực tế của MinhDucWeb:** Xuất bản nội dung (`content_item` + `content_revision` + `publication_event` + `outbox_event`), hoặc tiếp nhận `F03` (`lead_intake_key` + `lead_f03_duplicate_group` + `lead` + `lead_private_data` + `outbox_event`).
3. **Alternative đơn giản hơn:** Tự quản lý `Connection.setAutoCommit(false)` thủ công (dễ rò rỉ connection và lỗi rollback).
4. **Cách triển khai đề xuất:** Dùng `@Transactional` của Spring kết hợp Persistence Context JPA (bắt buộc `spring.jpa.open-in-view=false`), cô lập transaction chỉ bao gồm thao tác PostgreSQL (không chứa HTTP I/O).
5. **Folder / module áp dụng:** Tầng `internal/application` của tất cả module.
6. **Pseudocode Java / TypeScript:**
```java
@Service
public class ContentPublishService {
    @Transactional // Unit of Work bao trọn 4 bảng trong 1 ACID commit
    public PublishedVersionDto publishAtomically(UUID contentId, long expectedVersion, UUID adminId) {
        ContentItemEntity item = contentRepo.findByIdForUpdate(contentId).orElseThrow();
        item.assertVersion(expectedVersion); // Ném OptimisticLockException -> HTTP 412
        long nextSeq = sequenceRepo.nextPublishedSeq();
        ContentRevisionEntity rev = item.publish(nextSeq, adminId, clock.instant());
        contentRepo.save(item);
        outboxWriter.enqueue("ASTRO_CACHE_PURGE", rev.purgePayload());
        eventPublisher.publishEvent(new ContentPublishedEvent(item.getId(), nextSeq, adminId, clock.instant()));
        return ContentMapper.toPublishedDto(rev);
    }
}
```
7. **Lợi ích:** Bảo đảm toàn vẹn ACID giữa state nghiệp vụ, lịch sử phiên bản và bảng outbox.
8. **Trade-offs:** Nếu giữ `@Transactional` quá dài (chứa network call), sẽ giữ lock dòng và connection pool lâu.
9. **Khi nào không nên sử dụng:** Không đặt `@Transactional` trên Controller hoặc trên phương thức chỉ xử lý thuần túy trong RAM không đụng DB.
10. **Testability:** Test rollback tự động và kiểm chứng atomicity khi giả lập lỗi ở bước ghi Outbox.

#### 20. Dependency Injection — `MUST USE`

1. **Vấn đề cần giải quyết:** Loại bỏ việc class tự khởi tạo (`new`) các phụ thuộc hạ tầng/dịch vụ, cho phép lắp ghép linh hoạt và test cô lập.
2. **Use case thực tế của MinhDucWeb:** Tiêm Repository, Port, `Clock`, `ApplicationEventPublisher`, Strategy list vào các Application Service và Controller.
3. **Alternative đơn giản hơn:** Không có alternative tốt hơn trong hệ sinh thái Spring; Service Locator là anti-pattern.
4. **Cách triển khai đề xuất:** **100% Constructor Injection** với `private final` fields (Spring tự động nhận diện constructor duy nhất, không cần gắn `@Autowired`).
5. **Folder / module áp dụng:** Toàn bộ `apps/backend`.
6. **Pseudocode Java / TypeScript:**
```java
@Service
public class LeadMergeService {
    private final LeadJpaRepository leadRepo;
    private final OutboxWriter outboxWriter;
    private final Clock clock;

    public LeadMergeService(LeadJpaRepository leadRepo, OutboxWriter outboxWriter, Clock clock) {
        this.leadRepo = leadRepo;
        this.outboxWriter = outboxWriter;
        this.clock = clock;
    }
}
```
7. **Lợi ích:** Bất biến phụ thuộc sau khởi tạo, phát hiện circular dependency ngay lúc khởi động, không cần Spring container để chạy unit test.
8. **Trade-offs:** Constructor có nhiều hơn 6–7 tham số là dấu hiệu Service đang ôm quá nhiều trách nhiệm (cần tách nhỏ).
9. **Khi nào không nên sử dụng:** Không dùng DI cho Value Objects, Entities hoặc DTO `record`s; cấm Field Injection (`@Autowired` trên field).
10. **Testability:** Dễ dàng truyền Mockito mock hoặc fake in-memory qua constructor.

#### 21. Service Layer — `MUST USE`

1. **Vấn đề cần giải quyết:** Xác định ranh giới ứng dụng chứa use case, điều phối transaction, kiểm tra phân quyền và phối hợp domain logic.
2. **Use case thực tế của MinhDucWeb:** `LeadIntakeService`, `JobSearchService`, `ContentPublishService`, `ServiceCatalogService`.
3. **Alternative đơn giản hơn:** Viết logic trực tiếp trong REST Controller (trộn lẫn HTTP serialization với transaction DB và rất khó tái sử dụng cho scheduler/CLI).
4. **Cách triển khai đề xuất:** Dùng concrete `@Service` class đặt trong `internal/application`. **Cấm tuyệt đối** tạo cặp interface `FooService` + `FooServiceImpl` khi chỉ có 1 bản cài đặt.
5. **Folder / module áp dụng:** `<module>/internal/application` của cả 10 module.
6. **Pseudocode Java / TypeScript:**
```java
// ĐÚNG: Concrete Application Service — không có ServiceImpl thừa
@Service
public class ServiceCatalogService {
    private final ServiceLineRepository repo;

    public ServiceCatalogService(ServiceLineRepository repo) { this.repo = repo; }

    @Transactional(readOnly = true)
    public List<ServiceLineDto> listActive(LocaleCode locale) {
        return repo.findAllActiveOrdered().stream()
            .map(row -> ServiceLineDto.from(row, locale))
            .toList();
    }
}
```
7. **Lợi ích:** Ranh giới `@Transactional` rõ ràng, hỗ trợ tái sử dụng use case giữa Controller và Scheduler/Outbox.
8. **Trade-offs:** Nếu viết quá mập ở module phức tạp (`leads`, `content`), dễ rơi vào Anemic Domain Model; phải đẩy invariant vào Entity/Domain Service.
9. **Khi nào không nên sử dụng:** Không tạo Service Layer truyền tay rỗng (pass-through `service.findById(id)` chỉ gọi đúng `repo.findById(id)` cho module đọc nội bộ cùng package) nếu không có bảo mật/cache/tx bổ sung.
10. **Testability:** Unit test trực tiếp use case bằng mock port/repo; integration test bằng Testcontainers.

#### 22. Data Mapper — `USE WHEN NEEDED`

1. **Vấn đề cần giải quyết:** Tách logic chuyển đổi cấu trúc dữ liệu phức tạp giữa Entity DB, Domain Model, HTTP DTO và schema bên ngoài (Google Sheets).
2. **Use case thực tế của MinhDucWeb:** Ánh xạ `ContentItem` + 5 `ContentLocale` + fallback `vi` sang `PublicContentDto` (`content`), hoặc chuyển đổi `Lead` + `LeadPrivateData` (đã giải mã có kiểm soát) sang 6 cấu trúc cột khác nhau của Google Sheets (`integration`).
3. **Alternative đơn giản hơn:** Static factory method `Dto.from(entity)` hoặc `new ServiceDto(...)` cho các bảng phẳng ít trường (`services`, `education`, `audit`).
4. **Cách triển khai đề xuất:** Dùng hàm static package-private thuần Java trong `internal/api` hoặc `internal/adapter`; chỉ cân nhắc MapStruct nếu có đối tượng > 15 trường lồng nhau nhiều cấp.
5. **Folder / module áp dụng:** `content/internal/api`, `leads/internal/api`, `integration/internal/adapter/sheets`.
6. **Pseudocode Java / TypeScript:**
```java
final class ContentPublicMapper {
    private ContentPublicMapper() {}

    static PublicArticleDto toPublicDto(ContentRevisionEntity rev, LocaleCode requested) {
        LocaleResolution resolved = rev.resolveLocaleWithViFallback(requested);
        return new PublicArticleDto(
            rev.getSlug(),
            resolved.title(),
            resolved.excerpt(),
            resolved.sections(),
            resolved.effectiveLocale().code(),
            resolved.isFallbackFromVi() // Minh bạch trạng thái fallback theo MDV2-LNG-002
        );
    }
}
```
7. **Lợi ích:** Ngăn rò rỉ dữ liệu nội bộ/PII ra API response; tập trung logic fallback ngôn ngữ tại một điểm.
8. **Trade-offs:** Thêm một bước chuyển đổi trung gian cần giữ đồng bộ khi đổi schema.
9. **Khi nào không nên sử dụng:** Không tạo class `*Mapper` riêng cho DTO chỉ có 3–5 trường ánh xạ 1:1.
10. **Testability:** Hàm static thuần túy không I/O, test các trường hợp thiếu bản dịch / fallback `vi` cực nhanh.

#### 23. Domain Event — `MUST USE`

1. **Vấn đề cần giải quyết:** Ghi nhận một sự kiện nghiệp vụ đã hoàn tất trong domain để các thành phần quan tâm khác xử lý tiếp theo cách lỏng lẻo.
2. **Use case thực tế của MinhDucWeb:** `ContentPublishedEvent`, `LeadSubmittedEvent`, `LeadMergedEvent`, `TranslationApprovedEvent`, `MediaQuarantinedEvent`.
3. **Alternative đơn giản hơn:** Không có khi muốn tách module theo Spring Modulith mà vẫn giữ DAG không chu trình.
4. **Cách triển khai đề xuất:** Định nghĩa bằng immutable Java `record` ở package gốc của module phát (`com.minhduc.web.content.ContentPublishedEvent`), không chứa entity hay dữ liệu nhạy cảm/PII (chỉ chứa ID, loại sự kiện, thời điểm, actor ID).
5. **Folder / module áp dụng:** Package gốc của `content`, `leads`, `jobs`, `localization`, `media`, `identity`.
6. **Pseudocode Java / TypeScript (Content Publish Domain Event):**
```java
// com.minhduc.web.content.ContentPublishedEvent (Public API của module content)
public record ContentPublishedEvent(
    UUID contentId,
    ContentKind kind,
    String slug,
    long publishedSeq,
    UUID publishedByAdminId,
    Set<LocaleCode> approvedLocales,
    Instant publishedAt
) {}

// Phát trong ContentPublishService sau khi Aggregate hoàn tất chuyển trạng thái
eventPublisher.publishEvent(new ContentPublishedEvent(
    item.getId(), item.getKind(), item.getSlug(), nextSeq, adminId, approvedLocales, now
));
```
7. **Lợi ích:** Tách biệt module phát sự kiện khỏi `audit` và các phản ứng phụ; tài liệu hóa rõ hợp đồng liên module.
8. **Trade-offs:** Phải thiết kế payload sự kiện cẩn thận (phiên bản hóa ổn định, zero PII).
9. **Khi nào không nên sử dụng:** Không phát Domain Event cho thao tác đọc (`GET`) hoặc lỗi validation đầu vào.
10. **Testability:** Kiểm tra bằng `AssertablePublishedEvents` / Spring Modulith `ApplicationEvents` trong integration test.

#### 24. Transactional Outbox — `MUST USE`

1. **Vấn đề cần giải quyết:** Giải quyết bài toán Dual-Write: vừa cập nhật PostgreSQL vừa thông báo ra hệ thống ngoài (Astro cache purge webhook, đồng bộ Google Sheets, email gated) mà không bị mất tin hoặc lệch trạng thái khi hệ thống crash giữa chừng.
2. **Use case thực tế của MinhDucWeb:**
   - Khi xuất bản `content` hoặc `jobs`: ghi `outbox_event` (`ASTRO_CACHE_PURGE`) trong cùng transaction.
   - Khi nhận `F01`–`F06` hoặc merge `F03`: ghi `outbox_event` (`ADMIN_ALERT_TRIGGERED` / đồng bộ) trong cùng transaction qua `shared.outbox.OutboxWriter` SPI (không tạo chu trình phụ thuộc ngược sang `integration`).
3. **Alternative đơn giản hơn:** Không dùng Kafka/Debezium CDC ở MVP vì phức tạp hạ tầng; dùng bảng `outbox_event` ngay trong PostgreSQL 18.7 (`status IN ('PENDING', 'PROCESSING', 'DONE', 'DEAD_LETTER')`, `lease_owner`, `locked_until`) kết hợp `SELECT ... FOR UPDATE SKIP LOCKED`.
4. **Cách triển khai đề xuất:** Ghi `outbox_event` (`idempotency_key` duy nhất) trong **cùng transaction (`REQUIRED`)** với nghiệp vụ qua `com.minhduc.web.shared.outbox.OutboxWriter`. Worker tại `integration` chạy định kỳ claim batch bằng `FOR UPDATE SKIP LOCKED` (`PENDING → PROCESSING`), giải phóng TX DB trước khi gọi HTTP ra ngoài, sau đó cập nhật `DONE`, lùi lịch `PENDING` (`next_attempt_at` + `attempt_count`), hoặc chuyển `DEAD_LETTER`.
5. **Folder / module áp dụng:** `shared.outbox` (`OutboxWriter` SPI), `integration` (`OutboxProcessor` + dispatcher), `leads`/`content`/`jobs` (enqueue).
6. **Pseudocode Java / TypeScript (Transactional Outbox + Idempotent Consumer):**
```java
// 1. SPI tại com.minhduc.web.shared.outbox.OutboxWriter (tránh cycle leads <-> integration)
@Service
public class OutboxJdbcWriter implements OutboxWriter {
    private final JdbcClient jdbc;

    public OutboxJdbcWriter(JdbcClient jdbc) { this.jdbc = jdbc; }

    @Override
    @Transactional(propagation = Propagation.MANDATORY) // Bắt buộc đang có TX từ nghiệp vụ gọi vào
    public void enqueue(String aggregateType, UUID aggregateId, String eventType,
                        String idempotencyKey, String jsonPayload) {
        jdbc.sql("""
            INSERT INTO outbox_event (id, aggregate_type, aggregate_id, event_type, idempotency_key, payload, status, next_attempt_at)
            VALUES (:id, :aggType, :aggId, :type, :idemKey, CAST(:payload AS jsonb), 'PENDING', NOW())
            ON CONFLICT (idempotency_key) DO NOTHING
            """)
            .param("id", UuidGenerator.v7())
            .param("aggType", aggregateType)
            .param("aggId", aggregateId)
            .param("type", eventType)
            .param("idemKey", idempotencyKey)
            .param("payload", jsonPayload)
            .update();
    }
}

// 2. Worker xử lý Outbox KHÔNG GIỮ DB TRANSACTION khi gọi HTTP ngoài (dùng SKIP LOCKED + lease_owner/locked_until trên chính outbox_event)
@Component
public class OutboxProcessor {
    private final OutboxClaimRepository claimRepo;
    private final OutboxDispatcher dispatcher;

    @Scheduled(fixedDelayString = "${minhduc.outbox.poll-ms:1000}")
    public void processPendingBatch() {
        List<OutboxRecord> batch = claimRepo.claimNextBatch(20, instanceId, Duration.ofSeconds(60));
        for (OutboxRecord record : batch) {
            try {
                // Chạy HTTP ngoài KHÔNG nằm trong @Transactional
                dispatcher.dispatchIdempotently(record);
                claimRepo.markDone(record.id()); // status = 'DONE'
            } catch (NonRetryableIntegrationException ex) {
                claimRepo.markDeadLetter(record.id(), ex.safeCode()); // status = 'DEAD_LETTER' + báo ADMIN
            } catch (TransientIntegrationException ex) {
                claimRepo.reschedulePendingWithBackoff(record.id(), record.attemptCount() + 1, ex.safeCode());
            }
        }
    }
}
```
7. **Lợi ích:** Đạt tính nhất quán cuối cùng (eventual consistency) đáng tin cậy 100% chỉ với PostgreSQL và 1 bảng `outbox_event` duy nhất (không cần Kafka/RabbitMQ hay bảng lease thừa).
8. **Trade-offs:** Độ trễ xử lý bất đồng bộ theo chu kỳ poll (1–3 giây); cần định kỳ dọn dẹp/archive các dòng `DONE` cũ.
9. **Khi nào không nên sử dụng:** Không dùng cho phản ứng nội bộ cùng DB như ghi `audit_event` (chạy thẳng `@EventListener` cùng transaction nhanh và gọn hơn).
10. **Testability:** Test đồng bộ rollback bằng Testcontainers; test dispatcher với WireMock giả lập lỗi `429`/`503` và kiểm tra chuyển trạng thái `PENDING → PROCESSING → DONE` hoặc `DEAD_LETTER`.

#### 25. Idempotent Consumer — `MUST USE`

1. **Vấn đề cần giải quyết:** Bảo đảm một thông điệp/request bị gửi lặp lại do lỗi mạng, người dùng nhấn đúp nút Gửi, hoặc Outbox at-least-once delivery không tạo ra bản ghi trùng hoặc ghi đè sai dữ liệu.
2. **Use case thực tế của MinhDucWeb:**
   - **Intake `F01`–`F06`:** Client gửi `Idempotency-Key` (hash lưu tại `lead_intake_key(form_code, key_hash)` cùng **`payload_sha256`** và `response_snapshot`). Nếu retry cùng `Idempotency-Key` và cùng `payload_sha256` → trả lại đúng biên nhận cũ (`201`/`response_status`); nếu cùng key nhưng khác `payload_sha256` → trả **`409 Conflict`**!
   - **Google Sheets Export (`integration`):** Lưu ánh xạ (`lead_export_item`, `reference_code`) để export lại không nhân đôi dòng trên Google Sheet.
   - **Astro Cache Purge Webhook:** Gửi kèm `X-Idempotency-Key` (`outbox_event.idempotency_key`) để webhook receiver bỏ qua các lần giao trùng.
3. **Alternative đơn giản hơn:** Chỉ dựa vào client disable nút Submit (không bảo vệ được retry mạng, double-tab hay outbox retry).
4. **Cách triển khai đề xuất:** Bảng khóa duy nhất (`UNIQUE` / `PRIMARY KEY`) trong PostgreSQL (`lead_intake_key(form_code, key_hash)`, `outbox_event.idempotency_key`), kiểm tra nguyên tử bằng `INSERT ... ON CONFLICT DO NOTHING` và đối chiếu `payload_sha256`.
5. **Folder / module áp dụng:** `leads`, `integration`.
6. **Pseudocode Java / TypeScript:**
```java
// Trong LeadIntakeService (@Transactional)
Optional<LeadIntakeKeyRow> existing = intakeKeyRepo.findForUpdate(cmd.formCode(), keyHash);
if (existing.isPresent()) {
    if (!MessageDigest.isEqual(
            existing.get().payloadSha256().getBytes(StandardCharsets.UTF_8),
            cmd.payloadSha256().getBytes(StandardCharsets.UTF_8))) {
        throw new IdempotencyConflictException("IDEMPOTENCY_PAYLOAD_MISMATCH"); // -> HTTP 409 Conflict
    }
    return existing.get().toCachedReceipt(); // Replay an toàn biên nhận cũ
}
// Tạo lead + lead_private_data rồi ghi lead_intake_key(form_code, key_hash, payload_sha256, lead_id, response_snapshot)
```
7. **Lợi ích:** Triệt tiêu lỗi tạo trùng do mạng chập chờn, đồng thời ngăn chặn lạm dụng/sai sót gửi lại `Idempotency-Key` với dữ liệu khác.
8. **Trade-offs:** Cần lưu khóa idempotency và có chính sách TTL hard-delete dọn `lead_intake_key` sau 24–72h (khác với logic phát hiện trùng nghiệp vụ `F03` dựa trên `(job_id, phone_hmac)` lưu dài hạn).
9. **Khi nào không nên sử dụng:** Với các endpoint `GET`, `HEAD`, `OPTIONS` vốn đã idempotent theo bản chất HTTP.
10. **Testability:** Test bằng Testcontainers: (a) cùng `Idempotency-Key` + cùng payload trả về cùng `reference_code` và chỉ có 1 row `lead`; (b) cùng `Idempotency-Key` + khác payload trả về `409 Conflict`.

#### 26. Retry — `USE WHEN NEEDED`

1. **Vấn đề cần giải quyết:** Tự động thử lại trước các lỗi mạng tạm thời (`SocketTimeoutException`, HTTP `429`/`503`).
2. **Use case thực tế của MinhDucWeb:** Gọi Astro Cache Purge webhook hoặc gọi Google Sheets API khi gặp rate limit `429` ngắn hạn.
3. **Alternative đơn giản hơn:** Fail ngay lập tức và dựa vào chu kỳ tiếp theo của `OutboxProcessor` (`status = 'PENDING'`, tăng `next_attempt_at`).
4. **Cách triển khai đề xuất:** Dùng exponential backoff + jitter với số lần giới hạn (`maxAttempts = 5` ở mức `outbox_event` worker trước khi chuyển `DEAD_LETTER`). **Quy tắc nghiệp vụ bắt buộc (`MDV2-EXP-002`):** Nếu lịch xuất Google Sheets (`lead_export_run`) bị chặn do sai quyền, mất tab, hoặc xung đột dữ liệu chưa gộp (`F03`), **KHÔNG tự động retry ngầm** — phải chuyển trạng thái báo lỗi rõ cho `ADMIN` để can thiệp và retry thủ công.
5. **Folder / module áp dụng:** `integration/internal/application`, `integration/internal/adapter`.
6. **Pseudocode Java / TypeScript:**
```java
public Duration nextBackoff(int attemptCount) {
    long baseSeconds = Math.min(600L, (long) Math.pow(2, attemptCount) * 5L);
    long jitter = ThreadLocalRandom.current().nextLong(0, 5);
    return Duration.ofSeconds(baseSeconds + jitter);
}
```
7. **Lợi ích:** Tăng tỷ lệ thành công khi hạ tầng mạng chập chờn ngắn hạn.
8. **Trade-offs:** Retry mù quáng vào hệ thống đang quá tải hoặc vào lỗi `400`/`403` sẽ làm tăng nghẽn (retry storm).
9. **Khi nào không nên sử dụng:** Tuyệt đối không retry lỗi `4xx` nghiệp vụ/phân quyền (`400`, `401`, `403`, `409`, `412`, `422`), không retry trên API đồng bộ đang chờ user quá lâu, và không tự retry export Sheets bị `ADMIN` block.
10. **Testability:** Dùng WireMock trả về `503` lần 1–2 rồi `200` lần 3; xác nhận `403` chuyển thẳng `DEAD_LETTER` ngay sau lần thử 1.

#### 27. Circuit Breaker — `DEFER / NOT RECOMMENDED AT MVP`

1. **Vấn đề cần giải quyết:** Ngắt mạch sớm khi một dịch vụ bên ngoài bị sập kéo dài, tránh dồn request chờ timeout gây cạn luồng ứng dụng.
2. **Use case thực tế của MinhDucWeb:** Google Sheets chạy qua `OutboxProcessor` / `lead_export_run` bất đồng bộ (không block user request), còn các tính năng Email / AI bị tắt sau feature flag ở MVP; do đó chưa cần thêm thư viện state-machine Circuit Breaker (`Resilience4j`) ở giai đoạn MVP.
3. **Alternative đơn giản hơn:** Đặt `connectTimeout` (`2s`) + `readTimeout` (`5s`) chặt trên Spring `RestClient` kết hợp `OutboxProcessor` exponential backoff và giới hạn `maxAttempts = 5` → `DEAD_LETTER`.
4. **Cách triển khai đề xuất:** **Hoãn ở MVP (`DEFER`).** Chỉ tích hợp Resilience4j Circuit Breaker ở pha sau nếu bật tính năng AI đồng bộ có lưu lượng lớn mà user UI đang chờ trực tiếp.
5. **Folder / module áp dụng:** Không áp dụng ở MVP (dùng `RestClient` config tại `integration/internal/config`).
6. **Pseudocode Java / TypeScript:**
```java
// ❌ DEFER AT MVP: Không cài Resilience4j CircuitBreaker cho Google Sheets / Outbox
// ✅ THAY BẰNG: RestClient timeout chặt + OutboxProcessor exponential backoff
@Bean
RestClient sheetsRestClient(RestClient.Builder builder) {
    JdkClientHttpRequestFactory requestFactory = new JdkClientHttpRequestFactory();
    requestFactory.setReadTimeout(Duration.ofSeconds(5));
    return builder
        .requestFactory(requestFactory)
        .baseUrl("https://sheets.googleapis.com")
        .build();
}
```
7. **Lợi ích (của việc hoãn ở MVP):** Loại bỏ dependency Resilience4j và cấu hình ngưỡng phức tạp (`slidingWindow`, `halfOpenCalls`) không cần thiết cho tác vụ Outbox nền.
8. **Trade-offs:** Nếu về sau mở API AI đồng bộ có nhiều `ADMIN` dùng song song khi nhà cung cấp AI chậm kéo dài, sẽ cần bổ sung Circuit Breaker ở pha mở rộng.
9. **Khi nào không nên sử dụng:** Không dùng Circuit Breaker cho PostgreSQL nội bộ và không dùng cho batch worker bất đồng bộ đã có Outbox backoff + `DEAD_LETTER`.
10. **Testability:** Test timeout của `RestClient` bằng WireMock `fixedDelay(6000)` để xác nhận fail-fast đúng 5s và Outbox ghi nhận `attempt_count`.

#### 28. Bulkhead — `USE WHEN NEEDED`

1. **Vấn đề cần giải quyết:** Cô lập tài nguyên (thread pool / semaphore) cho tác vụ nặng I/O để lỗi chậm của tác vụ đó không làm sập toàn bộ web server.
2. **Use case thực tế của MinhDucWeb:** Tách pool thực thi cho quét virus file `F04`/`F06` (`media`) và worker xử lý `outbox_event` / xuất Google Sheets (`integration`) tách khỏi luồng phục vụ các trang public việc làm, dịch vụ, nội dung.
3. **Alternative đơn giản hơn:** Giới hạn số worker đồng thời trong cấu hình Spring `@Scheduled` và giới hạn kết nối `RestClient` / HTTP pool.
4. **Cách triển khai đề xuất:** Dùng `Semaphore` hoặc `ExecutorService` giới hạn số lượng đồng thời (ví dụ tối đa 4 luồng quét AV song song, tối đa 2 worker outbox) đặt tại Adapter/Processor.
5. **Folder / module áp dụng:** `media/internal/infrastructure/av`, `integration/internal/application`.
6. **Pseudocode Java / TypeScript:**
```java
@Component
public class BoundedAvScanExecutor {
    private final Semaphore concurrencyLimit = new Semaphore(4); // Tối đa 4 lượt quét AV song song
    private final VirusScannerPort scanner;

    public ScanVerdict scanBounded(InputStream data, String mime, long size) {
        try {
            if (!concurrencyLimit.tryAcquire(2, TimeUnit.SECONDS)) {
                return new ScanVerdict(Verdict.SCAN_UNAVAILABLE, "AV_BULKHEAD_SATURATED");
            }
            return scanner.scan(data, mime, size);
        } catch (InterruptedException ex) {
            Thread.currentThread().interrupt();
            return new ScanVerdict(Verdict.SCAN_UNAVAILABLE, "INTERRUPTED");
        } finally {
            concurrencyLimit.release();
        }
    }
}
```
7. **Lợi ích:** Dù có đợt upload CV/hồ sơ đột biến hay AV scanner chậm, API public đọc việc làm và gửi form `F01`–`F03` vẫn hoạt động bình thường.
8. **Trade-offs:** Có thể từ chối tạm thời (`503` có retry-after) khi vượt ngưỡng đồng thời của nhóm upload.
9. **Khi nào không nên sử dụng:** Không dựng bulkhead cho mọi endpoint CRUD thông thường; HikariCP `maximum-pool-size=20` đã đóng vai trò kiểm soát tài nguyên DB.
10. **Testability:** Test với 8 luồng gọi đồng thời vào `BoundedAvScanExecutor` có mock scanner trễ 3 giây để xác nhận 4 luồng sau fail-fast sau 2 giây.

#### 29. Anti-Corruption Layer (ACL) — `MUST USE`

1. **Vấn đề cần giải quyết:** Ngăn chặn mô hình dữ liệu, tên cột lộn xộn, quy tắc định dạng hoặc lỗi của hệ thống bên ngoài làm ô nhiễm Domain Model sạch bên trong.
2. **Use case thực tế của MinhDucWeb:**
   - **Google Sheets 6-tab (`integration`):** Schema cột tiếng Việt của các tab `F01`..`F06`, cách thoát ký tự công thức (`=`, `+`, `-`, `@`), múi giờ `Asia/Bangkok` hiển thị cho vận hành — tách biệt hoàn toàn với `LeadEntity` lưu UTC và dữ liệu chuẩn hóa.
   - **Optional AI Provider (`integration`):** Schema JSON prompt/response của LLM bên ngoài được dịch qua ACL trước khi vào `SocialDraft` / gợi ý dịch thuật.
3. **Alternative đơn giản hơn:** Không có — nếu để cấu trúc bảng tính Google Sheets hay payload AI đi thẳng vào module `leads`/`content`, mỗi lần đổi cột Sheet sẽ phải sửa tận Domain Entity.
4. **Cách triển khai đề xuất:** Tạo bộ Translator/Mapper chuyên biệt nằm gọn trong `integration/internal/adapter/*`, chỉ nhận DTO công khai (`LeadExportRow`) từ module nghiệp vụ.
5. **Folder / module áp dụng:** `integration/internal/adapter/sheets`, `integration/internal/adapter/ai`, `media/internal/infrastructure/av`.
6. **Pseudocode Java / TypeScript:**
```java
@Component
public class SheetsTabMapper {
    private static final ZoneId VN_ZONE = ZoneId.of("Asia/Ho_Chi_Minh");

    public List<Object> toSanitizedRowCells(FormType type, LeadExportRow row) {
        String formattedTime = DateTimeFormatter.ofPattern("dd/MM/yyyy HH:mm")
            .withZone(VN_ZONE).format(row.submittedAt());
        return switch (type) {
            case F03 -> List.of(
                safeCell(row.referenceCode()), safeCell(row.fullName()), safeCell(row.phone()),
                safeCell(row.jobCode()), safeCell(row.duplicateGroupCode()), safeCell(row.statusLabelVi()),
                formattedTime
            );
            case F01 -> List.of(
                safeCell(row.referenceCode()), safeCell(row.contactPerson()), safeCell(row.phone()),
                safeCell(row.companyName()), safeCell(row.location()), safeCell(row.statusLabelVi()),
                formattedTime
            );
            default -> mapRemainingTabs(type, row, formattedTime);
        };
    }

    private String safeCell(String raw) {
        if (raw == null) return "";
        // Chống CSV/Sheets Formula Injection tương đồng với src/admin-demo-data.ts
        return raw.matches("^[\\t\\r\\n]*\\s*[=+@\\-].*") ? "'" + raw : raw;
    }
}
```
7. **Lợi ích:** Bảo vệ tính trong sáng của Domain Model, đồng nhất hóa phòng chống formula injection tại một chỗ duy nhất.
8. **Trade-offs:** Tốn thêm công viết tầng dịch cho từng tích hợp ngoài.
9. **Khi nào không nên sử dụng:** Không cần ACL giữa các module nội bộ cùng thuộc `apps/backend` (chỉ cần DTO record public ở `@NamedInterface`).
10. **Testability:** Unit test thuần túy `SheetsTabMapper` với các chuỗi độc hại (`=cmd|...`, `+SUM(...)`, dữ liệu null, ranh giới múi giờ nửa đêm UTC/ICT).

---

### 4.7 Frontend Patterns (Astro 7.4 Islands & React 19 + Vite 8 CMS)

#### 30. Component Composition — `MUST USE`

1. **Vấn đề cần giải quyết:** Tái sử dụng vỏ giao diện (layout, modal, card, section wrapper) mà không sinh ra hàng chục props cấu hình cứng (`showHeader`, `hasFooterIcon`, `extraButtonVariant`) và giảm JS bundle tải xuống trình duyệt trên Astro Islands.
2. **Use case thực tế của MinhDucWeb:**
   - **Astro Public (`apps/public-web`):** Trang `.astro` render toàn bộ phần HTML tĩnh (Masthead, mô tả dịch vụ, CTA tĩnh) bằng zero-JS, chỉ nhúng React Island tương tác ở đúng khe cần thiết (bộ lọc việc làm, form `F01`–`F06`), truyền nội dung tĩnh vào qua `children` / named slots.
   - **CMS (`apps/cms`):** `AdminShell`, `Modal`, `EditorGuard`, `PanelLayout` bao bọc nội dung từng màn hình qua `children` và `headerActions` slot.
3. **Alternative đơn giản hơn:** Truyền hàng loạt props cấu hình (`renderProps` / boolean flags) vào một component khổng lồ — dễ gãy và kéo cả cây tĩnh vào client JS bundle của React Island.
4. **Cách triển khai đề xuất:** Tận dụng `children: ReactNode` và props slot (`actions?: ReactNode`, `sidebar?: ReactNode`) trong React; tận dụng Astro `<slot />` ở biên SSR/Island.
5. **Folder / module áp dụng:** `apps/public-web/src/components/**`, `apps/cms/src/shared/ui/**`, `apps/cms/src/features/**`.
6. **Pseudocode Java / TypeScript (Frontend Component Composition):**
```tsx
// apps/cms/src/shared/ui/WorkspaceSection.tsx
import type { ReactNode } from 'react';

type WorkspaceSectionProps = {
  title: string;
  subtitle?: string;
  toolbar?: ReactNode;   // Slot cho nút tạo mới / xuất Sheets
  banner?: ReactNode;    // Slot cho cảnh báo conflict 412 hoặc trạng thái fallback VI
  children: ReactNode;   // Nội dung chính được compose từ feature
};

export function WorkspaceSection({ title, subtitle, toolbar, banner, children }: WorkspaceSectionProps) {
  return (
    <section className="cms-workspace" aria-labelledby="workspace-heading">
      <header className="cms-workspace__head">
        <div>
          <h1 id="workspace-heading">{title}</h1>
          {subtitle && <p className="cms-workspace__sub">{subtitle}</p>}
        </div>
        {toolbar && <div className="cms-workspace__actions">{toolbar}</div>}
      </header>
      {banner}
      <div className="cms-workspace__body">{children}</div>
    </section>
  );
}
```
7. **Lợi ích:** Giữ Astro Islands cực nhẹ (HTML tĩnh không cần hydrate), loại bỏ prop drilling, tăng tính tái sử dụng layout.
8. **Trade-offs:** Cần quy ước đặt tên slot rõ ràng để không tạo giao diện thiếu nhất quán giữa các feature.
9. **Khi nào không nên sử dụng:** Không lạm dụng chia nhỏ 1 thẻ `<button>` đơn giản thành 4 wrapper component lồng nhau.
10. **Testability:** Dễ render test trong Vitest + Testing Library bằng cách truyền nội dung giả lập vào `children` và `toolbar`.

#### 31. Compound Components — `USE WHEN NEEDED`

1. **Vấn đề cần giải quyết:** Xây dựng bộ thành phần UI nhiều phần phối hợp chặt chẽ (Table, Tabs, FilterGroup, Accordion) cho phép người dùng sắp xếp cấu trúc linh hoạt mà không truyền props lặp đi lặp lại.
2. **Use case thực tế của MinhDucWeb:** Bộ lọc việc làm đa tiêu chí (`JobFilter.Root`, `JobFilter.Dimension`, `JobFilter.Chips`), bảng quản trị `LeadsTable` hoặc thanh Tab chuyển đổi 5 ngôn ngữ (`LocaleTabs.List`, `LocaleTabs.Tab`, `LocaleTabs.Panel`) trong CMS.
3. **Alternative đơn giản hơn:** Component đơn truyền mảng `tabs={[{ id, label, content }]}` khi giao diện mọi tab giống hệt nhau.
4. **Cách triển khai đề xuất:** Tạo Context nội bộ trong component cha (`Root`), gắn các subcomponent làm thuộc tính (`LocaleTabs.Tab`, `LocaleTabs.Panel`), ném lỗi rõ ràng nếu dùng subcomponent ngoài `Root`.
5. **Folder / module áp dụng:** `apps/cms/src/shared/ui/*`, `apps/public-web/src/islands/jobs/*`.
6. **Pseudocode Java / TypeScript:**
```tsx
const LocaleTabsCtx = createContext<{ active: CmsLocale; onSelect: (l: CmsLocale) => void } | null>(null);

function LocaleTabsRoot({ active, onSelect, children }: {
  active: CmsLocale; onSelect: (l: CmsLocale) => void; children: ReactNode;
}) {
  return <LocaleTabsCtx.Provider value={{ active, onSelect }}>{children}</LocaleTabsCtx.Provider>;
}

function LocaleTab({ locale, status, children }: {
  locale: CmsLocale; status: TranslationStatus; children: ReactNode;
}) {
  const ctx = useContext(LocaleTabsCtx);
  if (!ctx) throw new Error('LocaleTabs.Tab must be rendered inside LocaleTabs.Root');
  return (
    <button type="button" role="tab" aria-selected={ctx.active === locale}
      data-status={status} onClick={() => ctx.onSelect(locale)}>
      {children}
    </button>
  );
}

export const LocaleTabs = { Root: LocaleTabsRoot, Tab: LocaleTab };
```
7. **Lợi ích:** API JSX tự nhiên, đảm bảo thuộc tính ARIA (`role="tab"`, `aria-selected`) thống nhất tại một nơi.
8. **Trade-offs:** Kém trực quan hơn một chút với static tree-shaking và đòi hỏi Context nội bộ.
9. **Khi nào không nên sử dụng:** Khi component chỉ có 1–2 phần cố định (như `DemoNote`, `Badge`) — component phẳng với 2 props gọn hơn nhiều.
10. **Testability:** Kiểm thử hành vi tương tác bàn phím/ARIA của cả cụm component như một đơn vị thống nhất.

#### 32. Controlled / Uncontrolled Components — `MUST USE`

1. **Vấn đề cần giải quyết:** Quản lý nguồn chân lý (source of truth) của giá trị input biểu mẫu: React state kiểm soát từng nhịp gõ hay DOM tự giữ giá trị.
2. **Use case thực tế của MinhDucWeb:**
   - **Controlled:** Toàn bộ form `F01`–`F06` (cần validate SĐT VN thời gian thực, đính kèm `AttachmentPicker`, vô hiệu hóa nút trùng, khóa job code `F03`) và form soạn thảo CMS (cần phát hiện `isDirty` để bật `EditorGuard` cảnh báo rời trang).
   - **Uncontrolled:** Form tìm kiếm từ khóa đơn giản trên trang tĩnh Astro (submit `GET /jobs?q=...` thuần HTML không cần hydrate React) hoặc `<input type="file">` luôn phải là uncontrolled trong React (chỉ đọc `files` rồi reset `value = ''` như đã làm tốt tại `src/AttachmentPicker.tsx`).
3. **Alternative đơn giản hơn:** Ép mọi form đều controlled (tốn JS trên trang tĩnh Astro) hoặc ép uncontrolled bằng `FormData` cho form CMS cần cảnh báo dirty state phức tạp (rất khó đồng bộ preview).
4. **Cách triển khai đề xuất:** Quy định rõ ranh giới: HTML/Astro static form → Uncontrolled native `GET`; React interactive forms (`F01`–`F06`, CMS editors) → Controlled (trừ native `<input type="file">` giữ uncontrolled kết hợp danh sách `File[]` chọn sẵn để gửi qua một request `multipart/form-data`).
5. **Folder / module áp dụng:** `apps/public-web/src/islands/forms`, `apps/cms/src/features/*`.
6. **Pseudocode Java / TypeScript:**
```tsx
// Controlled form state + Uncontrolled file input reset (kế thừa chuẩn từ src/AttachmentPicker.tsx)
const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
function handleFilePick(e: React.ChangeEvent<HTMLInputElement>) {
  const incoming = Array.from(e.currentTarget.files ?? []);
  e.currentTarget.value = ''; // Giữ input file uncontrolled sạch để chọn lại cùng file không bị trình duyệt bỏ qua
  if (incoming.length > 0 && validateClientFiles(incoming).ok) setSelectedFiles(incoming);
}
```
7. **Lợi ích:** Validate chính xác, giữ được `EditorGuard` chống mất dữ liệu CMS, đồng thời không lãng phí JS cho form tìm kiếm tĩnh.
8. **Trade-offs:** Controlled input trên form rất dài cần tránh re-render toàn cây nếu không tách component hợp lý.
9. **Khi nào không nên sử dụng:** Không bao giờ truyền `value` vào `<input type="file">`; không chuyển input qua lại giữa `undefined` (uncontrolled) và `string` (controlled) trong vòng đời component.
10. **Testability:** Controlled component rất dễ test bằng `userEvent.type` và kiểm tra thông báo lỗi `aria-describedby`.

#### 33. Custom Hooks — `MUST USE`

1. **Vấn đề cần giải quyết:** Tách logic stateful (fetch, debounce, dirty guard, carousel timer, form submission) ra khỏi phần trình bày JSX để tái sử dụng và test độc lập.
2. **Use case thực tế của MinhDucWeb:** `useHomeCarousel` (đã có ở `src/useHomeCarousel.ts`), `useUnsavedChangesGuard` (chống mất dữ liệu CMS thay cho `EditorGuard` thủ công), `useLeadSubmit` (gửi form + sinh/giữ `Idempotency-Key` theo phiên), `useJobFilters` (đồng bộ URL searchParams với bộ lọc `AC-05`).
3. **Alternative đơn giản hơn:** Để toàn bộ `useEffect` và `useState` trực tiếp trong component UI (biến file `.tsx` thành 500 dòng khó đọc).
4. **Cách triển khai đề xuất:** Mỗi hook có một trách nhiệm rõ ràng (`use*`), trả về tuple hoặc object nhỏ ổn định, xử lý cleanup (`AbortController`, `removeEventListener`, `clearTimeout`) đầy đủ.
5. **Folder / module áp dụng:** `apps/public-web/src/hooks`, `apps/cms/src/shared/hooks`, `apps/cms/src/features/*/hooks`.
6. **Pseudocode Java / TypeScript:**
```ts
export function useLeadSubmission(formType: FormType) {
  const idempotencyKeyRef = useRef<string>(crypto.randomUUID());
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  async function submit(payload: LeadRequestVm) {
    setStatus('submitting');
    setErrorMsg(null);
    try {
      const receipt = await leadApiAdapter.submit(formType, payload, idempotencyKeyRef.current);
      // Chỉ xoay vòng Idempotency-Key sau khi server xác nhận thành công hoàn toàn
      idempotencyKeyRef.current = crypto.randomUUID();
      setStatus('success');
      return receipt;
    } catch (err) {
      // Giữ nguyên idempotencyKeyRef để người dùng bấm "Thử lại" không tạo lead trùng
      setStatus('error');
      setErrorMsg(toSafeVietnameseError(err));
      return null;
    }
  }
  return { status, errorMsg, submit };
}
```
7. **Lợi ích:** Ngăn lỗi double-submit kinh điển bằng cách giữ nguyên `idempotencyKey` khi retry lỗi mạng; JSX trở nên gọn gàng dễ đọc.
8. **Trade-offs:** Tách quá nhiều micro-hook chỉ bọc 1 dòng `useState` sẽ gây nhảy file mệt mỏi.
9. **Khi nào không nên sử dụng:** Không biến hàm tính toán thuần túy không dùng hook React (như `validatePhone`, `formatSalary`) thành `useValidatePhone` — hãy để nó là pure function `.ts`.
10. **Testability:** Test trực tiếp bằng `renderHook` trong Vitest mà không cần dựng toàn bộ DOM của trang.

#### 34. Provider Pattern — `USE WHEN NEEDED`

1. **Vấn đề cần giải quyết:** Chia sẻ dữ liệu xuyên suốt nhiều tầng component (phiên đăng nhập `ADMIN`, ngôn ngữ hiện tại, hệ thống thông báo toast) mà không truyền props qua 5–6 cấp trung gian.
2. **Use case thực tế của MinhDucWeb:** `AuthSessionProvider` (chứa thông tin `ADMIN` + CSRF token trong CMS), `LocaleProvider` (5 ngôn ngữ trong Astro islands / CMS), `ToastProvider`.
3. **Alternative đơn giản hơn:** Component Composition (`children`) cho dữ liệu chỉ truyền qua 1–2 tầng, hoặc props trực tiếp cho widget nhỏ trong Astro Island.
4. **Cách triển khai đề xuất:** Chia nhỏ Provider theo miền thay đổi chậm; tách `StateContext` và `ActionsContext` (hoặc memoize `value` bằng `useMemo`) để tránh component chỉ gọi action bị re-render thừa.
5. **Folder / module áp dụng:** `apps/cms/src/app/providers`, `apps/public-web/src/islands/shared`.
6. **Pseudocode Java / TypeScript:**
```tsx
const AuthContext = createContext<AuthSession | null>(null);

export function AuthSessionProvider({ children }: { children: ReactNode }) {
  const { data: session, isLoading, refresh } = useAdminSessionQuery();
  const value = useMemo(() => ({ session, isLoading, refresh }), [session, isLoading, refresh]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
```
7. **Lợi ích:** Giữ chữ ký component trung gian sạch sẽ, chuẩn hóa truy cập ngữ cảnh phiên và locale.
8. **Trade-offs:** Tạo phụ thuộc ngầm; lạm dụng 1 God Provider chứa mọi state ứng dụng sẽ gây giật lag toàn cây khi 1 trường nhỏ thay đổi.
9. **Khi nào không nên sử dụng:** Không dùng React Context để thay thế server-cache (fetch data danh sách `jobs`, `leads`) và không bọc Context cho Astro Island vốn chỉ có 1 form độc lập.
10. **Testability:** Tạo helper `renderWithProviders(ui, { session, locale })` trong bộ test frontend.

#### 35. Adapter Pattern (for OpenAPI DTOs) — `MUST USE`

1. **Vấn đề cần giải quyết:** Tách biệt cấu trúc JSON/DTO sinh tự động từ OpenAPI 3.1.1 (có thể mang snake_case/nullable/enum backend hoặc thiếu bản dịch) khỏi ViewModel ổn định mà UI component sử dụng.
2. **Use case thực tế của MinhDucWeb:** Chuyển đổi response từ `GET /api/v1/public/jobs`, `GET /api/v1/cms/leads`, `GET /api/v1/cms/content/{id}` thành ViewModel TypeScript an toàn (kèm `etag` version, cờ `isFallbackVi`, chuẩn hóa ngày tháng `Asia/Ho_Chi_Minh`, mặc định mảng rỗng thay vì `undefined`).
3. **Alternative đơn giản hơn:** Cho phép component `.tsx` truy cập thẳng raw DTO từ `fetch` (khiến mỗi thay đổi nhỏ ở API làm vỡ hàng chục file UI).
4. **Cách triển khai đề xuất:** Sinh type thô từ OpenAPI (`openapi-typescript` trong package contract chung `@minhduc/api-client`); viết hàm pure mapper `adaptJobDetailDto(dto): JobViewModel` tại lớp `api/` của từng feature.
5. **Folder / module áp dụng:** `apps/cms/src/features/*/api`, `apps/public-web/src/lib/api`.
6. **Pseudocode Java / TypeScript:**
```ts
// DTO sinh từ OpenAPI 3.1.1 (wire format)
import type { components } from '@minhduc/api-client';
type ApiJobDetail = components['schemas']['JobDetailResponse'];

// ViewModel ổn định cho UI
export type JobDetailVm = {
  code: string;
  title: string;
  isApplyAllowed: boolean;
  isFallbackVi: boolean;
  tags: readonly string[];
};

export function adaptJobDetail(dto: ApiJobDetail): JobDetailVm {
  return {
    code: dto.jobCode,
    title: dto.resolvedTitle,
    isApplyAllowed: dto.status === 'ACTIVE' && !dto.isExpired,
    isFallbackVi: dto.localeFallback === 'VI_FALLBACK',
    tags: dto.tags ?? [],
  };
}
```
7. **Lợi ích:** Cô lập 100% UI khỏi thay đổi tên trường API; đảm bảo xử lý `null`/`undefined` và `VI_FALLBACK` nhất quán trên cả 5 ngôn ngữ.
8. **Trade-offs:** Cần viết thêm 1 hàm chuyển đổi cho mỗi endpoint chính.
9. **Khi nào không nên sử dụng:** Với payload phản hồi chỉ có `{ ok: true }` hoặc ping healthcheck không có UI.
10. **Testability:** Pure TypeScript function — test cực nhanh với fixture JSON tổng hợp (kiểm tra đủ case thiếu bản dịch, tin hết hạn, mảng rỗng).

#### 36. Feature-based Composition — `MUST USE`

1. **Vấn đề cần giải quyết:** Tổ chức mã nguồn frontend theo miền nghiệp vụ (`leads`, `jobs`, `content`, `media`, `localization`) thay vì phân chia ngang `components/`, `hooks/`, `services/` khổng lồ dễ rối chéo khi quy mô tăng.
2. **Use case thực tế của MinhDucWeb:** Cấu trúc `apps/cms` tương ứng trực tiếp với các phân hệ quản trị (`features/leads`, `features/content`, `features/jobs`, `features/media`, `features/localization`, `features/auth`) và các Island độc lập trong `apps/public/src/islands/*`.
3. **Alternative đơn giản hơn:** Đặt mọi file phẳng trong `src/` như bản prototype hiện tại (`src/AdminDemo.tsx`, `src/JobsPages.tsx`, ...) — chỉ phù hợp prototype < 50 file, sẽ nhanh chóng mất kiểm soát ở production.
4. **Cách triển khai đề xuất:** Mỗi thư mục `features/<name>/` chứa `api/`, `components/`, `hooks/`, `types.ts`, và `index.ts` public API; cấm import chéo vào nội bộ của feature khác (kiểm soát bằng ESLint `no-restricted-imports`).
5. **Folder / module áp dụng:** `apps/cms/src/features/**`, `apps/public-web/src/islands/**`.
6. **Pseudocode Java / TypeScript:**
```text
apps/cms/src/
├── app/                     # Router, Shell, Providers
├── shared/                  # UI primitives (Modal, WorkspaceSection), HTTP client, formatters
└── features/
    ├── leads/
    │   ├── api/leadsApi.ts          # OpenAPI client + DTO Adapter
    │   ├── components/              # LeadsQueueTable, LeadDetailDrawer, F03MergeDialog
    │   ├── hooks/useLeadQueue.ts
    │   └── index.ts                 # Chỉ export LeadsWorkspacePage
    ├── content/
    ├── jobs/
    ├── media/
    └── localization/
```
7. **Lợi ích:** Tương ứng 1:1 với 10 module backend và các nhóm yêu cầu, giúp developer/AI định vị và sửa đổi phạm vi hẹp rất nhanh.
8. **Trade-offs:** Cần quy tắc rõ để không đẩy mọi component vào `shared/` một cách vội vàng (chỉ đưa lên `shared/` khi ≥ 2 features thực sự dùng chung).
9. **Khi nào không nên sử dụng:** Không áp dụng chia tầng sâu vô nghĩa cho một landing widget tĩnh 1 file duy nhất trong Astro.
10. **Testability:** Bộ test component & hook đi kèm ngay trong từng feature, chạy chọn lọc cực nhanh.

#### 37. State Machine — `USE WHEN NEEDED`

1. **Vấn đề cần giải quyết:** Loại bỏ tình trạng "impossible states" (ví dụ vừa `isLoading = true`, vừa `isSuccess = true`, vừa `error = '...'` cùng lúc) trong các luồng tương tác nhiều bước phức tạp.
2. **Use case thực tế của MinhDucWeb:**
   - **Luồng đính kèm & gửi `F04`/`F06` một request `multipart/form-data`:** Chọn & validate client (`≤ 3` tệp, `5 MB/tệp`, `15 MB` tổng) → Bấm Gửi (`submitting_multipart`: backend kiểm tra Tika magic bytes + quét ClamAV đồng bộ `15s` + commit DB trong cùng pipeline) → `submitted` (trả `referenceCode`) hoặc `submit_failed` (giữ nguyên `idempotencyKey` khi `503 SCANNER_UNAVAILABLE` để retry an toàn, hoặc báo lỗi cụ thể khi `413`/`415`/`422 MALWARE_DETECTED`).
   - **Luồng biên tập & xuất bản CMS (`content`):** `clean_loaded(etag)` → `dirty_editing` → `saving_draft` / `conflict_412(serverVersion)` → `ready_to_publish` → `publishing`.
3. **Alternative đơn giản hơn:** Các biến `boolean` rời rạc (`loading`, `error`, `done`) cho các widget 2 trạng thái đơn giản (mở/đóng modal, ẩn/hiện password).
4. **Cách triển khai đề xuất:** Dùng TypeScript **Discriminated Union + `useReducer`** (nhẹ, zero dependency). Không cần cài thư viện XState trừ khi có workflow lồng nhiều máy trạng thái song song phức tạp.
5. **Folder / module áp dụng:** `apps/public-web/src/islands/forms/useDossierSubmitMachine.ts`, `apps/cms/src/features/content/hooks/usePublishEditorMachine.ts`.
6. **Pseudocode Java / TypeScript (Single-Request Multipart Upload & Submit State Machine):**
```ts
export type DossierState =
  | { phase: 'editing'; files: File[]; clientError?: string }
  | { phase: 'submitting_multipart'; files: File[]; idempotencyKey: string }
  | { phase: 'submitted'; referenceCode: string; submittedAt: string }
  | { phase: 'submit_failed'; files: File[]; idempotencyKey: string; retryable: boolean; message: string };

export type DossierEvent =
  | { type: 'FILES_UPDATED'; files: File[]; clientError?: string }
  | { type: 'SUBMIT_STARTED'; idempotencyKey: string }
  | { type: 'SUBMIT_SUCCEEDED'; referenceCode: string; submittedAt: string }
  | { type: 'SUBMIT_FAILED'; retryable: boolean; message: string };

export function dossierReducer(state: DossierState, event: DossierEvent): DossierState {
  switch (event.type) {
    case 'FILES_UPDATED':
      if (state.phase !== 'editing' && state.phase !== 'submit_failed') return state;
      return { phase: 'editing', files: event.files, clientError: event.clientError };
    case 'SUBMIT_STARTED':
      if (state.phase !== 'editing' && state.phase !== 'submit_failed') return state;
      return { phase: 'submitting_multipart', files: state.files, idempotencyKey: event.idempotencyKey };
    case 'SUBMIT_SUCCEEDED':
      if (state.phase !== 'submitting_multipart') return state;
      return { phase: 'submitted', referenceCode: event.referenceCode, submittedAt: event.submittedAt };
    case 'SUBMIT_FAILED':
      if (state.phase !== 'submitting_multipart') return state;
      return {
        phase: 'submit_failed',
        files: state.files,
        idempotencyKey: state.idempotencyKey, // Bảo toàn key để retry an toàn khi 503 SCANNER_UNAVAILABLE
        retryable: event.retryable,
        message: event.message,
      };
    default:
      return state;
  }
}
```
7. **Lợi ích:** Trình biên dịch TypeScript ép xử lý đủ mọi nhánh trạng thái (exhaustiveness check); không thể bấm Submit khi file còn đang upload/scan hoặc đã submit xong.
8. **Trade-offs:** Nhiều code hơn 2 biến `useState` nếu áp dụng cho UI quá đơn giản (overkill).
9. **Khi nào không nên sử dụng:** Tuyệt đối **không dùng** cho toggle đóng/mở menu, accordion, checkbox, hoặc form `F02` đơn giản chỉ có 2 trường không tệp đính kèm.
10. **Testability:** Hàm `dossierReducer(state, event)` là pure function 100%, test toàn bộ chuyển trạng thái và edge cases (double submit, upload fail giữa chừng) chỉ với Vitest thuần.

---

## 5. Alternatives

1. **Áp dụng đầy đủ toàn bộ 23 GoF + hàng loạt Enterprise/CQRS patterns ngay từ MVP:** Bị bác bỏ vì làm tăng 2–3 lần số lượng file, tạo lớp vỏ rỗng (`ServiceImpl`, `AbstractFactory`, `CommandBus`, `TemplateMethod`), giảm tốc độ đọc hiểu của con người và AI coding agent.
2. **Không chuẩn hóa danh mục pattern (code tự phát kiểu CRUD phẳng):** Bị bác bỏ vì dễ dẫn tới hàm xử lý 6 form dài hàng trăm dòng, lỗi double-submit mất tiền/dữ liệu ứng viên, lỗi N+1/Cartesian trên `job_option`, và rò rỉ schema Google Sheets/OpenAPI vào tận UI & Domain.
3. **Danh mục tuyển chọn có kỷ luật (`MUST USE` / `USE WHEN NEEDED` / `NOT RECOMMENDED`) [CHỌN]:** Cân bằng tối ưu giữa an toàn kiến trúc ở các điểm nóng thực sự (`F01`–`F06`, `AC-05`, `Outbox`, `State`, `ACL`) và sự gọn nhẹ ở các module danh mục đơn giản (`services`, `education`, `audit`).

---

## 6. Trade-offs

- **Đòi hỏi kỷ luật đánh giá trước khi chọn pattern:** Developer phải phân biệt đúng lúc nào dùng `USE WHEN NEEDED` (ví dụ `Data Mapper`, `State Machine`, `Builder`) và lúc nào giữ đơn giản bằng `record`/pure function.
- **Tăng nhẹ số file ở tầng chiến lược (`FormIntakeStrategy`, `OutboxProcessor`, `OpenAPI Adapters`):** Đổi lại, khả năng test cô lập từng quy tắc nghiệp vụ và độ an toàn khi thay đổi từng form `F01`–`F06` tăng vượt trội.
- **Không dùng thư viện nặng (không XState, không MediatR/Axon, không MapStruct mặc định ở module nhỏ):** Giảm chi phí học tập và nâng cấp dependency, nhưng đòi hỏi team nắm vững Java 21 `record`/`sealed interface` và TypeScript discriminated union.

---

## 7. Risks

| Mã rủi ro | Mô tả rủi ro | Biện pháp kiểm soát |
|---|---|---|
| `RSK-PAT-01` | "Pattern Fever" — AI hoặc developer tự ý thêm `AbstractFactory`, `TemplateMethod`, `ServiceImpl` hoặc `XState` cho luồng đơn giản. | Khóa bằng ArchUnit rule (cấm `*ServiceImpl`), ESLint rule, và checklist PR dựa trên cột `NOT RECOMMENDED` của tài liệu này. |
| `RSK-PAT-02` | `FormIntakeStrategy` bị rẽ nhánh chéo ngầm hoặc bỏ sót 1 trong 6 form `F01`–`F06` lúc khởi động. | Integration test kiểm tra `Set.copyOf(strategies.keySet()).equals(EnumSet.allOf(FormType.class))` ngay khi boot context. |
| `RSK-PAT-03` | `Outbox` hoặc `Retry` tạo vòng lặp vô hạn khi lỗi quyền/dữ liệu Google Sheets (`MDV2-EXP-002`). | Phân loại rõ `TransientIntegrationException` vs `NonRetryableIntegrationException`; chuyển `outbox_event` sang `DEAD_LETTER` / `lead_export_run` sang `FAILED` và thông báo `ADMIN` thay vì retry tự động. |
| `RSK-PAT-04` | Trạng thái UI và backend lệch nhau khi lỗi `412 Precondition Failed` trong CMS editor. | Kết hợp `State Machine` CMS editor với `OpenAPI Adapter` ánh xạ rõ `conflict_412(serverVersion)` để hiện dialog đối chiếu/tải lại. |

---

## 8. Implementation Guidance

1. **Checklist bắt buộc trong Code Review & AI Prompting:**
   - Mọi tính năng mới thuộc `leads`, `content`, `jobs`, `integration`, `media` phải đối chiếu bảng phân loại 37 patterns tại Mục 4.1 trước khi sinh mã.
   - Tuyệt đối không dùng các pattern `NOT RECOMMENDED` / `DEFER AT MVP` (`Abstract Factory`, `GoF Static Singleton`, `Bridge`, `Template Method`, và không thêm `Decorator` wrapper tay hoặc `Circuit Breaker` Resilience4j khi chưa đo lường nhu cầu sau MVP).
2. **Kiểm soát tự động trong CI:**
   - **Backend (`apps/backend`):** `ArchUnit 1.5.1` chặn `@Autowired` field injection, chặn `*ServiceImpl`, chặn Controller trả `@Entity`, và Spring Modulith `ApplicationModules.verify()` xác nhận ranh giới Facade/Domain Event (không chu trình `leads <-> integration`).
   - **Frontend (`apps/cms` & `apps/public-web`):** ESLint `eslint-plugin-boundaries` / `no-restricted-imports` chặn import sâu vào nội bộ `features/<other>/components/*`, bắt buộc đi qua `index.ts` (Feature-based Composition) và `api/*` (OpenAPI DTO Adapter).
3. **Liên kết triển khai:** Xem cấu hình Spring Boot cụ thể tại [07 — Spring Boot Architecture](./07-spring-boot-architecture.md) và quy ước đặt tên/formatting chi tiết tại [19 — Coding Conventions](./19-coding-conventions.md).

---

## 9. Acceptance Criteria

| ID Gate | Tiêu chí nghiệm thu | Cách kiểm chứng |
|---|---|---|
| `AC-PAT-01` | Toàn bộ **37/37** pattern (4 Creational, 6 Structural, 7 Behavioral, 12 Enterprise, 8 Frontend) được phân loại rõ ràng, kèm đủ 10 tiêu chí và pseudocode. | Kiểm tra cấu trúc tài liệu và review chéo bởi Reviewer A12/A13. |
| `AC-PAT-02` | Các bài toán trọng tâm (`F01..F06` Strategy, Lead State, Google Sheets & AV Adapter, `AC-05` `EXISTS` Specification, Content Publish Domain Event, Outbox + Idempotent Consumer, Frontend Composition) có thiết kế khớp 100% với module backend và frontend. | Đối chiếu chéo với [07](./07-spring-boot-architecture.md), [04](./04-astro-public-architecture.md), [05](./05-react-vite-cms-architecture.md), [09](./09-database-architecture-and-erd.md), [12](./12-integration-and-async-architecture.md). |
| `AC-PAT-03` | Khi triển khai code, 100% các class Service dùng concrete `@Service` + Constructor DI; không xuất hiện GoF static mutable Singleton, Abstract Factory, Template Method hay Bridge. | Kết quả test ArchUnit `1.5.1` và audit PR. |
| `AC-PAT-04` | Bộ 6 `FormIntakeStrategy` bao phủ đầy đủ `EnumSet.allOf(FormType.class)` và `DossierState` / `LeadStatus` vượt qua kiểm thử chuyển trạng thái hợp lệ/bất hợp lệ. | JUnit 5 parameterized tests & Vitest reducer unit tests pass 100%. |

---

## 10. References

### Tài liệu kiến trúc S3-PRE-02 liên quan
- [04 — Astro Public Architecture](./04-astro-public-architecture.md)
- [05 — React + Vite CMS Architecture](./05-react-vite-cms-architecture.md)
- [07 — Spring Boot Architecture](./07-spring-boot-architecture.md)
- [09 — Database Architecture and ERD](./09-database-architecture-and-erd.md)
- [10 — API Architecture and Contracts](./10-api-architecture-and-contracts.md)
- [11 — Security and Privacy Architecture](./11-security-and-privacy-architecture.md)
- [12 — Integration and Async Architecture](./12-integration-and-async-architecture.md)
- [14 — Testing Architecture](./14-testing-architecture.md)
- [19 — Coding Conventions](./19-coding-conventions.md)
- [20 — ADR Register](./20-adr-register.md)

### Tài liệu yêu cầu & mã nguồn hiện hữu
- [MDV2-REQ-01 — Master Requirements Specification](../../../docs/requirements/master-requirements.md)
- [MDV2-FUNC-01 — Functional Specification](../../../docs/specifications/functional/MDV2-FUNC-01.md)
- [Prototype Shared UI & Context (`src/shared.tsx`)](../../../src/shared.tsx)
- [Prototype CMS Store (`src/cms-demo-store.ts`)](../../../src/cms-demo-store.ts)
- [Prototype Demo Submissions (`src/demo-submissions.ts`)](../../../src/demo-submissions.ts)
- [Prototype Attachment Picker (`src/AttachmentPicker.tsx`)](../../../src/AttachmentPicker.tsx)
- [Prototype Carousel Hook (`src/useHomeCarousel.ts`)](../../../src/useHomeCarousel.ts)
- [Prototype Admin Shell (`src/admin-demo/AdminShell.tsx`)](../../../src/admin-demo/AdminShell.tsx)
- [Prototype CSV Guard (`src/admin-demo-data.ts`)](../../../src/admin-demo-data.ts)
