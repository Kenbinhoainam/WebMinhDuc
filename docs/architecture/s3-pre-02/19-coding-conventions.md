# 19. Quy chuẩn Lập trình & Kiểm soát Tự động (Coding Conventions)

**Document ID:** `MDV2-S3PRE02-19`  
**Role:** A04 — Cross-Cutting Engineering & Coding Standards  
**Status:** Architecture Blueprint (`S3-PRE-02`, RESEARCH, ANALYSIS & SYSTEM DESIGN ONLY)  
**Target Stack:** Java 21 + Spring Boot 4.2.0 + Spring Modulith 2.2.0 | Astro 7.4.14 + React 19.3.1 + Vite 8.4.1 + TypeScript | PostgreSQL 18.7 + Flyway 13.13.0 | pnpm 12.25.1 Monorepo

---

## 1. Purpose

Tài liệu này ban hành bộ **quy chuẩn lập trình bắt buộc và có thể kiểm tra tự động (enforceable)** cho toàn bộ monorepo `MinhDucWeb` (bao gồm Backend Java, Public Web Astro, Custom CMS React/Vite, Design Tokens CSS, OpenAPI và SQL/Flyway).

Mục tiêu:
1. Đảm bảo tính nhất quán giữa mã nguồn do con người viết và mã nguồn do AI hỗ trợ sinh ra (xem [18-ai-native-development-governance.md](./18-ai-native-development-governance.md)).
2. Ngăn chặn các lỗi kiến trúc phổ biến ngay tại compile-time và CI: rò rỉ PII vào log, lạm dụng `*ServiceImpl` vô nghĩa, sai phạm ranh giới `@Transactional`, `NullPointerException`, tràn JS vào `.astro` hoặc rò rỉ import chéo giữa `public-web` và `cms`.

---

## 2. Scope

### Trong phạm vi (In-Scope)
- **Backend Java 21 / Spring Boot 4.2.0 / Spring Modulith 2.2.0:** Đặt tên package/class/DTO, Constructor Injection, `record` vs Lombok, Mapper policy, JSpecify `@NullMarked`, RFC 9457 `ProblemDetail`, Bean Validation, SLF4J PII-free logging, ranh giới `@Transactional`.
- **Frontend TypeScript / Astro 7.4.14 / React 19.3.1 / CSS:** Strict TS, `.astro` vs `*Island.tsx`, Zod/React Hook Form/TanStack Query, ranh giới import monorepo, i18n, CSS Modules/Scoped & `--md-*` tokens.
- **Contracts & Database:** OpenAPI 3.1.1 Contract-First và Flyway 13.13.0 SQL migrations.
- **Công cụ cưỡng chế tự động:** Spotless, Checkstyle, ArchUnit/Modulith verify, ESLint, `tsc`, Stylelint, Spectral.

### Ngoài phạm vi (Out-of-Scope)
- Chi tiết ERD các bảng dữ liệu (xem [09-database-architecture-and-erd.md](./09-database-architecture-and-erd.md)).
- Chi tiết pipeline CI/CD & hạ tầng deploy (xem [15-devops-and-deployment-architecture.md](./15-devops-and-deployment-architecture.md)).

---

## 3. Current State

Kiểm tra thực tế tại nhánh `main` (`0ae3b3e4`):
1. **Frontend hiện hữu (`src/`):** Toàn bộ mã nguồn đang nằm phẳng trong `src/` (`App.tsx`, `JobsPages.tsx`, `admin-demo/*.tsx`, `styles.css`, `admin-demo.css`). Một số tệp cũ ([src/styles.css](../../../src/styles.css), [src/shared.tsx](../../../src/shared.tsx)) có định dạng nén dòng đơn khó review diff; các form công khai dùng `FormData` thủ công và `cms-demo-store.ts` trong bộ nhớ.
2. **Backend (`apps/backend`):** Chưa tồn tại mã nguồn Java trong repository (sẽ khởi tạo mới theo kiến trúc Spring Boot 4.2.0 + Spring Modulith 2.2.0 ở [07-spring-boot-architecture.md](./07-spring-boot-architecture.md)). Việc thiết lập bộ quy chuẩn ngay từ ngày đầu giúp tránh nợ kỹ thuật ngay khi bắt đầu code.

---

## 4. Proposed Design

### 4.1 Phần A — Java 21, Spring Boot 4.2.0 & Spring Modulith 2.2.0

#### A.1 Cấu trúc Package & Quy tắc Spring Modulith
Mọi mã nguồn backend nằm dưới root package **`com.minhduc.web`** với đúng **10 module Spring Modulith** (+ `shared` `@NamedInterface`):
```text
com.minhduc.web
├── MinhDucApplication.java
├── shared/                   # Named Interface cho ProblemDetail, TimeProvider, Pagination, PII Masking
├── identity/                 # Đăng nhập ADMIN, Spring Session JDBC, quản lý tài khoản ADMIN, MFA
├── content/                  # Bài viết, Khối nội dung, Bản dịch 5 ngôn ngữ, Revision
├── services/                 # 5 nhóm dịch vụ & nội dung trang dịch vụ
├── jobs/                     # Việc làm (F03 công nhân / F04 nội bộ)
├── education/                # Chương trình tuyển sinh (F06)
├── leads/                    # Hồ sơ F01–F06, trùng F03, tệp đính kèm, trạng thái xử lý
├── media/                    # Metadata ảnh, kiểm tra định dạng/kích thước, phân loại company/illustration
├── localization/             # Quản lý từ điển/ngữ cảnh locale, chính sách fallback 5 ngôn ngữ
├── integration/              # Transactional Outbox Relay, Astro Node Cache Purge, Google Sheets Export
└── audit/                    # Nhật ký hành động quản trị (audit_event) & truy vết hệ thống
```
- **Quy tắc Modulith:** Không module nào được import trực tiếp `@Entity` hoặc `*Repository` từ bên trong package nội bộ (`internal`) của module khác. Giao tiếp liên module chỉ đi qua **Public API Facade** (package gốc của module hoặc `@NamedInterface`) hoặc **Spring Modulith Domain Events / Transactional Outbox**.

#### A.2 Quy ước Đặt tên Class, DTO & Interface (No Pointless `*ServiceImpl`)
| Thành phần | Quy ước đặt tên | Quy tắc bắt buộc |
|---|---|---|
| **REST Controller** | `*Controller` (vd: `PublicJobController`, `CmsArticleController`) | Thin adapter: chỉ parse input (`@Valid`), gọi Service, trả `ResponseEntity` kèm `ETag`. **Không** chứa logic nghiệp vụ hay `@Transactional` |
| **Application Service** | `*Service`, `*CommandService`, `*QueryService` (vd: `JobCommandService`) | **Cấm tạo cặp `FooService` + `FooServiceImpl`** khi chỉ có 1 implementation duy nhất. Chỉ định nghĩa `interface` khi đó là Port đa cài đặt (vd: `SheetExportPort`, `CachePurgePort`, `VirusScannerPort`) |
| **Domain Entity** | Danh từ domain (vd: `JobPosting`, `ContentRevision`, `LeadSubmission`) | `@Entity` JPA nằm trong `domain` hoặc `internal`; **tuyệt đối không** trả trực tiếp JPA entity ra REST Controller |
| **DTO Request / Response** | Java `record`: `*Request`, `*Response`, `*Summary` | Bất biến (`record`), tách biệt hoàn toàn Input Request và Output Response |
| **Domain Exception** | `*Exception` (vd: `JobClosedException`, `RevisionConflictException`) | Kế thừa `DomainException` (hoặc `RuntimeException`), được map nhất quán sang RFC 9457 `ProblemDetail` |

#### A.3 Dependency Injection, `record` vs Lombok & Mapper Policy
1. **Constructor Injection 100%:** Dùng constructor duy nhất với các field `private final`. **Cấm** `@Autowired` trên field hoặc setter.
2. **Java 21 `record` thay thế Lombok:**
   - Mọi DTO, Value Object, Domain Event và `@ConfigurationProperties` **bắt buộc dùng Java `record`**.
   - **Chính sách Lombok (Zero Lombok Policy):** **Không sử dụng Lombok** (`@Data`, `@Builder`, `@Getter`, `@Setter`, `@AllArgsConstructor`, `@SneakyThrows`) trong dự án. Sử dụng `org.slf4j.LoggerFactory.getLogger(MyClass.class)` chuẩn JDK, Java `record` và getter/domain methods tường minh cho JPA `@Entity`. Lý do: tránh xung đột annotation processor trên Java 21 / Spring Boot 4 / GraalVM hoặc lỗi IDE/AI đọc sai code ẩn.
3. **Mapper Policy (Explicit Pure-Java Mappers):**
   - **Khuyến nghị MVP: Pure-Java Mapper** (`final class JobMapper` với static method hoặc package-private component). Không dùng MapStruct ở MVP để tránh ma thuật codegen và đảm bảo mọi phép biến đổi trường đều hiển thị rõ trong PR diff. Chỉ cân nhắc MapStruct ở Phase 2 nếu có DTO **> 25 trường** lặp lại (nhất quán với [16-dependency-decision-matrix.md](./16-dependency-decision-matrix.md)).

#### A.4 Null-Safety với JSpecify (`@NullMarked`)
- Mọi package trong `com.minhduc.web` phải có tệp `package-info.java` gắn **`@org.jspecify.annotations.NullMarked`**.
- Mọi tham số, trường `record` hoặc giá trị trả về có thể `null` **bắt buộc** gắn `@Nullable` (từ `org.jspecify.annotations.Nullable`), tận dụng hỗ trợ native của Spring Framework 7 / Spring Boot 4.2.0.
- Collection trả về không bao giờ được `null` — luôn trả `List.of()` / `Set.of()`.

#### A.5 Xử lý Lỗi Chuẩn RFC 9457 (`ProblemDetail`)
Mọi lỗi HTTP API trả về `Content-Type: application/problem+json` qua `@RestControllerAdvice` (`GlobalExceptionHandler`):
- Trường chuẩn: `type` (URI ổn định, vd: `https://api.minhducvina.example.com/problems/job-closed`), `title`, `status`, `detail` (thông báo an toàn bằng tiếng Việt hoặc mã khóa cho frontend dịch), `instance`.
- Trường mở rộng (`properties`): `errorCode` (vd: `JOB_CLOSED`, `REVISION_CONFLICT`, `VALIDATION_FAILED`), `correlationId`, `timestamp`, và `errors` (mảng `{ field, code, message }` cho `400/422`).
- **Tuyệt đối không** trả stack trace, tên bảng SQL hoặc message ngoại lệ thô ra response production.

#### A.6 Bean Validation, `@Transactional` & Ranh giới I/O
- **Validation 2 lớp:** Jakarta Bean Validation (`@NotBlank`, `@Size`, `@Pattern`, `@Valid`) kiểm tra hình thức tại Controller boundary; Service kiểm tra invariant nghiệp vụ (vd: tin `MD001` phải ở trạng thái `ACTIVE`, `If-Match` phải khớp `version`).
- **`@Transactional` đúng chỗ:**
  - Đặt **duy nhất** ở tầng Application Service (`*CommandService` dùng `@Transactional`; `*QueryService` dùng `@Transactional(readOnly = true)`).
  - **Cấm** đặt `@Transactional` trên Controller hoặc giữ Transaction mở khi gọi HTTP ngoài (Google Sheets API, Caddy Cache Purge, Antivirus/Storage). Mọi tác vụ ngoài DB phải ghi vào bảng **Transactional Outbox** trong cùng transaction rồi xử lý bất đồng bộ (xem [12-integration-and-async-architecture.md](./12-integration-and-async-architecture.md)).

#### A.7 SLF4J PII-Free Logging (Quy tắc Bắt buộc)
- Sử dụng parameterized logging của SLF4J (`log.info("submission.created type={} ref={}", type, code)`), cấm nối chuỗi `+`.
- **DANH SÁCH CẤM LOG (ZERO TOLERANCE):**
  - Số điện thoại (`phone`), địa chỉ email (`email`), họ tên người nộp (`name`), nội dung ghi chú/tin nhắn, tên tệp/nội dung CV.
  - Cookie `__Host-mdv_admin`, `X-CSRF-TOKEN`, mật khẩu, secret key, preview token.
  - Raw HTTP request/response body của endpoint `/api/v1/public/forms/**` hoặc `/api/v1/cms/session/**`.
- Chỉ được phép log mã định danh kỹ thuật (`submissionCode`, `jobCode`, `entityId`, `correlationId`, `actorId`).

---

### 4.2 Phần B — TypeScript, Astro 7.4.14, React 19.3.1 & CSS

#### B.1 TypeScript Strictness
Cấu hình chung trong `tsconfig.base.json`:
- `"strict": true`, `"noUncheckedIndexedAccess": true`, `"noImplicitOverride": true`, `"verbatimModuleSyntax": true`, `"isolatedModules": true`.
- **Cấm `any`**, cấm `@ts-ignore` (nếu bất khả kháng phải dùng `@ts-expect-error` kèm lý do và issue link). Dữ liệu ngoài biên (URL query, API chưa typed, `localStorage`) đọc dạng `unknown` và parse bằng **Zod `4.6.7`**.

#### B.2 Ranh giới Import trong Monorepo (`pnpm` workspaces)
Monorepo chỉ duy trì **3 package dùng chung**: `packages/design-tokens`, `packages/form-validation`, và `packages/api-client` (từ điển i18n public nằm nội bộ trong `apps/public-web/src/i18n/`).
```mermaid
flowchart TB
    Pub["apps/public-web (Astro)"] --> ApiPkg["packages/api-client"]
    Pub --> TokPkg["packages/design-tokens"]
    Pub --> ValPkg["packages/form-validation"]
    Cms["apps/cms (React/Vite)"] --> ApiPkg
    Cms --> TokPkg
    Cms --> ValPkg
    Pub -.->|"CẤM IMPORT CHÉO"| Cms
```
- `apps/public-web` và `apps/cms` **cấm tuyệt đối** import mã của nhau.
- Trong `apps/cms/src/features/*`: feature này không được import file nội bộ của feature khác (`features/leads` không import `features/content/components/...`).
- Cưỡng chế tự động qua `eslint-plugin-boundaries` / `no-restricted-imports`.

#### B.3 Quy ước Astro (`.astro`) vs React Islands (`*Island.tsx`)
| Quy tắc | `.astro` Components (+ Vanilla `<script>` < 2 KB) | React Islands (`*Island.tsx`) |
|---|---|---|
| **Đặt tên file** | `PascalCase.astro` (`SiteHeader.astro`, `JobCard.astro`) | `PascalCaseIsland.tsx` (`JobsFilterIsland.tsx`, `JobApplyIsland.tsx`) |
| **Mục đích** | Toàn bộ cấu trúc HTML tĩnh/SSR, menu/drawer, search trigger, scroll-to-top, hero video, metrics | **Chỉ** widget lọc việc làm (`/jobs`, `/careers`), `/saved-jobs` và biểu mẫu F01–F06 |
| **Props Boundary** | Nhận typed DTO trực tiếp từ server | Props truyền từ `.astro` vào Island phải là **JSON serializable 100%** (cấm truyền function, `Date`, `Map`, `Set`) |
| **Hydration Directive** | Không có | Bắt buộc chọn rõ `client:load` hoặc `client:visible`; cấm `<ClientRouter />` và cấm `client:only` |

#### B.4 React CMS, State, Form & Storage Rules
- **API calls:** Mọi lời gọi server trong `apps/cms` đi qua typed hooks của **TanStack Query `5.108.4`** sử dụng chung `apiClient` (gửi `credentials: 'include'`, `X-CSRF-TOKEN`, `If-Match`); **cấm** gọi `fetch()` trực tiếp trong component UI.
- **Forms:** Mọi form dùng **React Hook Form `7.92.0`** + **Zod `4.6.7`** resolver; luôn gắn `aria-invalid`, `aria-describedby` và chuyển focus vào trường lỗi đầu tiên khi submit thất bại.
- **Browser Storage:** Cấm lưu auth token, session, hay PII trong `localStorage`/`sessionStorage`. Ngoại lệ duy nhất đã duyệt trên Public Web là `minhduc.saved-jobs.v1` trong `localStorage` chỉ lưu mảng mã công việc công khai (vd: `["MD001", "MD003"]`).

#### B.5 Đa ngôn ngữ (i18n) & HTML `lang`
- Chuẩn hóa mã locale URL `Locale = 'vi' | 'en' | 'zh' | 'ko' | 'ja'` và thẻ ngôn ngữ BCP-47 `Bcp47Locale = 'vi' | 'en' | 'zh-Hans' | 'ko' | 'ja'`.
- Khi hiển thị nội dung fallback từ CMS (`fallback === true`), không bao giờ chạy hàm `translate()` đè lần hai lên chuỗi đã lấy từ API; luôn đặt thuộc tính `lang={contentLocale}` trên thẻ bao nội dung.

#### B.6 Quy chuẩn CSS & Accessibility
- **Tokens Only:** Mọi màu sắc, bo góc, bóng đổ, thời gian chuyển động (`--motion-t1..t4`) phải tham chiếu `--md-*` từ `packages/design-tokens`. **Cấm** mã hex hardcode và **cấm** biến `--flagship-*` (Flagship R4).
- **Scoping:** `apps/public-web` dùng `<style>` scoped trong `.astro`; `apps/cms` dùng `*.module.css`.
- **A11y tối thiểu:** Control tương tác >= `44×44px`; luôn dùng semantic `<button type="button">` cho hành động và `<a href>` cho điều hướng; giữ `:focus-visible` rõ nét; tôn trọng `prefers-reduced-motion: reduce`.

---

### 4.3 Phần C — SQL/Flyway & OpenAPI 3.1.1

- **Flyway (`apps/backend/src/main/resources/db/migration/`):** Đặt tên `V{YYYYMMDDHHmm}__{snake_case_description}.sql` (hoặc `V001__init_schema.sql`). **Không bao giờ sửa** tệp migration đã merge/deploy. Bảng và cột dùng `snake_case`, mọi cột thời gian dùng `TIMESTAMPTZ` (UTC), mọi khóa ngoại có index tường minh.
- **OpenAPI 3.1.1 (`contracts/openapi/v1/*.yaml`):** Contract-First. Tên trường JSON dùng `camelCase`, enum dùng `UPPER_SNAKE_CASE` (`ACTIVE`, `CLOSED`, `DRAFT`, `REVIEW`, `PUBLISHED`), thời gian chuẩn ISO-8601 UTC (`2026-12-02T06:00:00Z`), mọi endpoint sửa đổi tài nguyên khai báo header `If-Match` và response `412` (`ProblemDetail`).

---

### 4.4 Pipeline Cưỡng chế Tự động (CI Quality Gates)

```mermaid
flowchart LR
    Code["Source Commit / PR"] --> JavaGate["Backend CI:\nSpotless + Checkstyle + JSpecify/NullAway + ArchUnit/Modulith"]
    Code --> TsGate["Frontend CI:\ntsc --noEmit + ESLint Boundaries + Stylelint (--md-* only)"]
    Code --> ApiGate["Contract CI:\nSpectral OpenAPI Lint + Codegen Drift Check"]
    JavaGate --> Pass["Mergeable Gate"]
    TsGate --> Pass
    ApiGate --> Pass
```

---

## 5. Alternatives

| Quy chuẩn | Quyết định chọn | Phương án khác | Lý do |
|---|---|---|---|
| **Java DTO & Boilerplate** | **Java 21 `record` + Zero Lombok** | Lombok `@Data/@Builder` | Loại bỏ rủi ro annotation processor, code đọc minh bạch, tận dụng tối đa Java 21 |
| **Object Mapping** | **Explicit Pure-Java Mappers** | MapStruct / ModelMapper | Không tạo code ẩn lúc compile, dễ kiểm soát nullability `@NullMarked` và refactoring |
| **Service Interface** | **Concrete `*Service` (Interface chỉ cho Port)** | `*Service` + `*ServiceImpl` mọi nơi | Giảm 50% số file rác; đúng tinh thần Clean Architecture thực dụng |
| **TypeScript Linting** | **ESLint Flat Config + `tsc` + Stylelint** | Prettier + `tsc` đơn thuần | ESLint + Stylelint khóa được ranh giới monorepo và token CSS tự động |

---

## 6. Trade-offs

1. **Tự viết Pure-Java Mappers & Entity getters:** Tốn thêm vài dòng code tay khi tạo Entity mới, nhưng giúp code review rõ ràng 100%, không cần cấu hình APT phức tạp cho Lombok/MapStruct.
2. **Package-level `@NullMarked` + `noUncheckedIndexedAccess`:** Đòi hỏi xử lý tường minh giá trị có thể `null` hoặc `undefined` khi truy cập mảng/map; đổi lại triệt tiêu phần lớn lỗi `NullPointerException` và `TypeError: Cannot read properties of undefined` trên production.
3. **Cấm import chéo giữa `features/*`:** Đôi khi cần thêm bước trích xuất component dùng chung ra `shared/`, nhưng giữ cấu trúc CMS sạch sẽ lâu dài.

---

## 7. Risks

| Rủi ro | Mức độ | Biện pháp giảm thiểu |
|---|---|---|
| **Code do AI sinh ra vi phạm convention** (dùng `any`, tạo `*ServiceImpl`, log SĐT) | Cao | Cài đặt CI chặn merge bằng Checkstyle/ArchUnit/ESLint/Semgrep custom rules và đưa checklist vào [18-ai-native-development-governance.md](./18-ai-native-development-governance.md) |
| **Lệch kiểu dữ liệu giữa OpenAPI YAML và TS/Java** | Trung bình | Sinh client TypeScript (`packages/api-client`) và kiểm tra drift trong CI (`git diff --exit-code` sau `openapi-generate`) |
| **Rò rỉ PII do `toString()` của Record/Entity bị ghi vào log** | Cao | Override `toString()` an toàn (ẩn PII) hoặc chỉ log từng trường ID/code tường minh thay vì log cả object DTO |

---

## 8. Implementation Guidance

1. **Backend Checkstyle & ArchUnit:**
   - Thêm bài test `ArchitectureTest.java` chạy trong `mvn test` / `./gradlew test` kiểm tra:
     - `ApplicationModules.of(MinhDucApplication.class).verify()` (Spring Modulith).
     - Không class nào kết thúc bằng `ServiceImpl` trừ khi implement Port interface.
     - Không class `@RestController` nào phụ thuộc trực tiếp `@Repository`.
     - Mọi package trong `com.minhduc.web` đều có `package-info.java` chứa `@NullMarked`.
2. **Frontend ESLint & Stylelint:**
   - Kích hoạt `@typescript-eslint/no-explicit-any: error`, `no-restricted-imports` chặn `apps/public-web` ↔ `apps/cms` và chặn `localStorage` trong `apps/cms`.
   - Cấu hình Stylelint chặn `--flagship-` và `color-no-hex` ngoài `packages/design-tokens/src/01-primitives.css`.
3. **Pre-commit / PR Review Checklist:**
   - Xác nhận 0% PII trong câu lệnh `log.*` mới.
   - Xác nhận không có HTTP call bên trong `@Transactional`.
   - Xác nhận mọi Island Astro mới có tên kết thúc bằng `Island.tsx` và props serializable.

---

## 9. Acceptance Criteria

- [ ] **AC-CONV-01 (Java Architecture Gate):** `ApplicationModules.verify()` và `ArchUnit` test pass 100%; 0 cặp `*ServiceImpl` thừa; 0 `@Autowired` field injection; 100% package có `@NullMarked`.
- [ ] **AC-CONV-02 (Error & Transaction Hygiene):** 100% REST exception trả chuẩn RFC 9457 `ProblemDetail`; 0 external I/O bên trong `@Transactional`.
- [ ] **AC-CONV-03 (PII-Free Logging):** Static rule & test log assertions xác minh 0 số điện thoại, email, tên cá nhân hoặc token xuất hiện trong log backend/frontend.
- [ ] **AC-CONV-04 (Frontend Strictness & Boundaries):** `tsc --noEmit` (strict + `noUncheckedIndexedAccess`), ESLint boundary rules và Stylelint token rules đạt `0 errors`.
- [ ] **AC-CONV-05 (Contract Sync):** OpenAPI 3.1.1 lint (`Spectral`) đạt 0 errors và `packages/api-client` khớp 100% với `contracts/openapi/v1/*.yaml`.

---

## 10. References

- [03-repository-and-source-organization.md](./03-repository-and-source-organization.md)
- [04-astro-public-architecture.md](./04-astro-public-architecture.md)
- [05-react-vite-cms-architecture.md](./05-react-vite-cms-architecture.md)
- [06-design-system-and-ui-ux-architecture.md](./06-design-system-and-ui-ux-architecture.md)
- [07-spring-boot-architecture.md](./07-spring-boot-architecture.md)
- [09-database-architecture-and-erd.md](./09-database-architecture-and-erd.md)
- [10-api-architecture-and-contracts.md](./10-api-architecture-and-contracts.md)
- [11-security-and-privacy-architecture.md](./11-security-and-privacy-architecture.md)
- [14-testing-architecture.md](./14-testing-architecture.md)
- [18-ai-native-development-governance.md](./18-ai-native-development-governance.md)
- [Technical Specification (MDV2-TECH-01)](../../specifications/technical/MDV2-TECH-01.md)
- Source hiện tại: [package.json](../../../package.json), [src/brand-colors.css](../../../src/brand-colors.css), [src/shared.tsx](../../../src/shared.tsx), [src/i18n-runtime/paths.ts](../../../src/i18n-runtime/paths.ts)
