# 02 — Architecture Decisions and Alternatives Evaluation (S3-PRE-02)

**Document ID:** `S3-PRE-02-02` · **Version:** `v1.0.0-DRAFT` · **Date:** `2026-12-02` · **Status:** `PROPOSED_ARCHITECTURE_NOT_APPROVED_FOR_PROD`  
**Owner:** Worker W1 (A01: System Architecture & DDD) · **Base SHA:** `0ae3b3e4c836ffdd06c7ccc87c2d450bcbd164ab`

---

## 1. Purpose

Tài liệu này thực hiện đánh giá định lượng và phản biện có hệ thống **13 phong cách/mẫu kiến trúc phần mềm** đối chiếu với quy mô thực tế, ngân sách hạ tầng, nhu cầu SEO/đa ngôn ngữ, tính nhất quán dữ liệu và khả năng phát triển song song đa tác tử (multi-agent parallelism) của **MinhDucWeb**. Trên cơ sở đó, tài liệu lý giải rõ lựa chọn kiến trúc mục tiêu cho từng phân hệ (`apps/public-web`, `apps/cms`, `apps/backend`, Contract-First API, Monorepo) và xác định **ngưỡng kích hoạt tiến hóa (Evolutionary Scaling Triggers)** trong tương lai.

---

## 2. Scope

- **Kiến trúc tổng thể (Macro Architecture):** So sánh 13 mô hình kiến trúc phần mềm và hạ tầng phổ biến.
- **Lựa chọn từng phân hệ:** Lý giải kỹ thuật cho Astro 7.4.14 Hybrid SSR + React 19 Islands, React 19 + Vite 8.4 CMS SPA, Java 21 + Spring Boot 4.2 + Spring Modulith 2.2 + PostgreSQL 18.7, và OpenAPI 3.1.1 Contract-First.
- **Lộ trình tiến hóa:** Phân biệt rõ **Current State** (Prototype SPA) → **Target MVP Architecture** → **Evolutionary Architecture** → **Future Scaling Strategy** (kèm ngưỡng định lượng cụ thể để không thiết kế thừa ở MVP).

---

## 3. Current State

Như ghi nhận tại [MDV2-ARCH-01](../architecture-status.md) và [package.json](../../../package.json):

- **Ứng dụng hiện tại:** Monolith frontend đơn khối bằng `React 19.2.0` + `Vite 7.2.2` + `react-router-dom 7.9.6`, sử dụng cơ chế prerender tĩnh (`scripts/prerender.mjs`) xuất toàn bộ HTML sang GitHub Pages (`prototype@994141da`).
- **Hạn chế đối với Production:** Toàn bộ `admin-demo` đang đóng gói chung bundle/router với trang công khai, lưu trạng thái trong RAM (`src/cms-demo-store.ts`), không có backend API, không có DB bền vững, không có xác thực phiên máy chủ, và mọi thay đổi nội dung từ CMS đều phải build lại toàn bộ HTML tĩnh nếu tiếp tục dùng SSG thuần.
- **Bối cảnh lịch sử nhánh `P-ARCH` (`PR #48`):** Hướng tiếp cận Next.js đơn khối trước đây đã được quyết định thay thế tại Issue `#62` (`#issuecomment-7335961211`) để tách bạch rõ **Public Web tối ưu Zero-JS/SEO (Astro)**, **CMS SPA chuyên biệt (React + Vite)**, và **Backend nghiệp vụ chuẩn doanh nghiệp (Java 21 + Spring Boot + Spring Modulith + PostgreSQL)**.

---

## 4. Proposed Design

### 4.1 Hồ sơ quy mô thực tế & Tiêu chí đánh giá (Fitness Criteria)

Kiến trúc của MinhDucWeb không được thiết kế cho tải kiểu mạng xã hội toàn cầu, mà cho **nền tảng nhân lực B2B/B2C quy mô SME tại miền Bắc Việt Nam** với các ràng buộc thực tế sau:

1. **Chi phí & Hạ tầng thực dụng (VPS-First TCO):** Chạy gọn trên 1–2 VPS (hoặc 1 VPS Docker Compose + Managed PostgreSQL/Backup) với Caddy reverse proxy; **không** dùng Kubernetes, Kafka, Redis, hay Meilisearch ở giai đoạn MVP khi chưa đo được nghẽn cổ chai.
2. **Tối ưu SEO/LCP & 5 ngôn ngữ cho Public Web:** Người lao động phổ thông truy cập bằng thiết bị Android tầm trung qua mạng 4G tại các KCN; HTML phải được SSR nhanh, gần như 0 KB JS cho trang đọc nội dung, giữ nguyên giao diện chuẩn Live (`prototype@994141da`).
3. **Tính toàn vẹn giao dịch (ACID Consistency):** Xử lý hồ sơ `F01`–`F06`, chặn nộp `F03` vào tin đóng, kiểm tra trùng `(normalizedPhone + jobId)` và Transactional Outbox phải nằm trong cùng transaction PostgreSQL.
4. **Song song hóa Multi-Agent & Bàn giao (`AC-22`, `HD-01`):** Ranh giới module rõ ràng, hợp đồng API OpenAPI 3.1.1 khóa trước, cho phép nhiều agent hoặc kỹ sư phát triển song song Public Web, CMS và từng module Backend mà không xung đột.

### 4.2 Ma trận đánh giá 13 Kiến trúc (13-Architecture Evaluation Matrix)

| # | Kiến trúc / Mẫu tổ chức | Chi phí & Độ phức tạp MVP | Song song Multi-Agent | Nhất quán giao dịch (ACID) | Khả năng kiểm thử & Bảo trì | Phán quyết cho MinhDucWeb |
|---|---|---|---|---|---|---|
| 1 | **Layered (N-Tier truyền thống)** | Rất thấp | Kém (dễ chồng chéo file giữa các tính năng trên cùng tầng Service/DAO) | Cao | Trung bình (dễ biến thành God-Service & DB-centric) | **Không dùng làm cấu trúc chính** (thay bằng Package-by-Feature + Selective Hexagonal) |
| 2 | **Modular Monolith (Spring Modulith)** | Thấp (1 tiến trình JVM, 1 DB, 1 CI build) | **Rất cao** (10 module độc lập, chặn chéo bảng bằng ArchUnit) | **Tuyệt đối (Local ACID + Outbox)** | **Rất cao** (`@ApplicationModuleTest`) | **CHỌN LÀM KIẾN TRÚC LÕI BACKEND** |
| 3 | **Microservices** | **Rất cao** (Service discovery, distributed tracing, mạng, CI/CD phức tạp) | Cao | Kém (cần Saga/2PC, eventual consistency) | Phức tạp (contract + integration network) | **TỪ CHỐI ở MVP** (over-engineering so với tải SME) |
| 4 | **Clean Architecture (Toàn phần)** | Cao (nhiều lớp mapping DTO/UseCase/Entity cứng nhắc cho cả CRUD đơn giản) | Cao | Cao | Cao | **CHỈ ÁP DỤNG TƯ TƯỞNG CỐT LÕI** (quy tắc hướng phụ thuộc vào domain cho Core modules) |
| 5 | **Hexagonal Architecture (Ports & Adapters)** | Trung bình (tốt khi cách ly DB, Google Sheets, Storage, AI) | **Cao** | Cao | **Rất cao** (dễ mock Port khi test) | **CHỌN CÓ CHỌN LỌC (Selective Hexagonal)** tại ranh giới ngoài và Core modules |
| 6 | **Onion Architecture** | Cao nếu áp dụng cứng nhắc toàn bộ | Trung bình–Cao | Cao | Cao | **KHÔNG ÁP DỤNG CỨNG NHẮC** (Selective Hexagonal + DDD đủ gọn hơn) |
| 7 | **Vertical Slice Architecture** | Thấp–Trung bình | Cao | Cao | Cao (nhưng dễ lặp logic bất biến nếu thiếu Domain Model chung) | **ÁP DỤNG MỘT PHẦN** ở `apps/cms` (feature slices) và `api/application` handlers |
| 8 | **Domain-Driven Design (DDD)** | Trung bình–Cao nếu lạm dụng mọi bảng | **Rất cao** (Bounded Context phân ranh giới rõ) | Cao | Cao | **CHỌN PRAGMATIC DDD** (Strategic DDD toàn hệ thống; Tactical DDD cho Core, CRUD cho Catalog) |
| 9 | **Event-Driven Architecture (EDA thuần)** | Cao (broker Kafka/RabbitMQ, idempotency phân tán, debug khó) | Cao | Kém (eventual consistency mặc định) | Khó truy vết E2E | **TỪ CHỐI Broker ngoài**; dùng **In-Process Modulith Events + PostgreSQL Transactional Outbox** |
| 10 | **CQRS (Tách Read/Write Store)** | Cao (đồng bộ 2 schema/engine, độ trễ đồng bộ đọc sau khi ghi) | Trung bình | Phức tạp | Phức tạp | **TỪ CHỐI ở MVP** (dùng SQL query tối ưu + Caddy HTTP cache + Outbox purge) |
| 11 | **Screaming Architecture** | Thấp | **Rất cao** (nhìn cây thư mục thấy ngay `jobs`, `leads`, `education`, `content`) | Không ảnh hưởng trực tiếp | Cao | **CHỌN** kết hợp với Package-by-Feature |
| 12 | **Package by Feature** | Thấp | **Rất cao** (mỗi tính năng tự chứa UI/API/Domain) | Cao | Cao | **CHỌN LÀM QUY ƯỚC THƯ MỤC CHÍNH** cho cả Backend lẫn CMS |
| 13 | **Package by Layer** | Thấp ban đầu, phình to nhanh | **Rất kém** (mọi PR đụng chung thư mục `controllers/`, `services/`, `repositories/`) | Cao | Trung bình | **TỪ CHỐI** ở root module; chỉ dùng `api/application/domain/infrastructure` bên trong từng feature module |

### 4.3 Lý giải lựa chọn kiến trúc theo từng phân hệ

#### A. `apps/public-web`: Astro 7.4.14 Hybrid SSR + Caddy Micro-Cache + React 19 Islands

- **Vì sao chọn Astro 7.4.14 thay vì Next.js 16 hay giữ React SPA:**
  1. **Zero-JS mặc định cho trang nội dung:** Trang chủ (phần thông tin), Giới thiệu, 5 trang Dịch vụ, Tin tức, Sự kiện, Đối tác, Chính sách chiếm phần lớn bề mặt SEO và được render thuần bằng `.astro` HTML/CSS (`0 KB` client JS hydration).
  2. **Hybrid SSR + Caddy Micro-Cache (`s-maxage=300, stale-while-revalidate=60`):** Khi ADMIN xuất bản bài viết hoặc đóng/mở tin tuyển dụng từ `apps/cms`, hệ thống không cần chạy build lại hàng trăm trang HTML tĩnh (`scripts/prerender.mjs`), mà **Transactional Outbox** bắn yêu cầu purge cache tới Caddy để người dùng nhận nội dung mới gần như tức thời, trong khi lưu lượng đọc bình thường được phục vụ từ cache HTTP tốc độ cao.
  3. **Selective React 19.3.1 Islands (`@astrojs/react 7.1.9`):** Chỉ hydrate JS ở các thành phần tương tác thực sự: `HomeHero` (video player lifecycle), `Header` (search overlay / mobile drawer / saved count), bộ lọc việc làm `JobsFilterIsland`, các biểu mẫu `F01`–`F06`, và dải đối tác/carousel.
  4. **Tính di động môi trường triển khai:** Dùng `@astrojs/node 11.1.15` cho VPS Production và giữ ma trận tương thích `@astrojs/cloudflare 14.4.10` cho Preview (`preview-first-policy.md`) nếu PO chọn Cloudflare cho Preview.

#### B. `apps/cms`: React 19.3.1 + Vite 8.4.1 Feature-Based SPA trên Origin riêng (`cms.<domain>`)

- **Vì sao tách riêng khỏi Astro Public Web:**
  1. **Bảo mật & Cách ly bề mặt tấn công (`MDV2-SEC-01`):** Tách lên origin riêng (`cms.<domain>`) với reverse proxy cùng nguồn tới `/api/v1/cms/**` (**zero CORS**), cho phép đặt cookie `__Host-mdv_admin` (`HttpOnly`, `Secure`, `SameSite=Lax/Strict`, không `Domain` attribute) và header `X-CSRF-TOKEN` mà không lộ mã admin vào bundle Public Web.
  2. **Trải nghiệm tương tác dày đặc & Giữ nguyên di sản Option A:** CMS quản trị gồm bộ soạn thảo bài viết, chuyển tab không mất nháp (`EditorGuard`), upload/gán media, quản lý bản dịch 5 ngôn ngữ, lọc 6 hàng đợi hồ sơ và dialog xử lý trùng `F03`. React SPA với `Vite 8.4.1` tối ưu cho workflow stateful nội bộ (không cần SEO, `noindex`, cố định tiếng Việt).

#### C. `apps/backend`: Java 21 + Spring Boot 4.2.0 + Spring Modulith 2.2.0 + PostgreSQL 18.7

- **Vì sao chọn Modular Monolith + Package-by-Feature + Selective Hexagonal + Pragmatic DDD:**
  1. **Một bản build Maven duy nhất (`mvnw`):** Đơn giản hóa CI/CD và bàn giao mã nguồn (`AC-22`), không cần quản lý nhiều repo hay Maven multi-module phức tạp ở MVP.
  2. **Kiểm soát ranh giới bằng công cụ tự động:** Spring Modulith 2.2.0 kết hợp ArchUnit xác minh đồ thị phụ thuộc giữa 10 module (`identity`, `content`, `services`, `jobs`, `education`, `leads`, `media`, `localization`, `integration`, `audit`) ngay trong lúc chạy test.
  3. **PostgreSQL 18.7 + Flyway 13.13.0:** Một cơ sở dữ liệu duy nhất đảm nhận cả dữ liệu nghiệp vụ, full-text/trigram search cho việc làm & bài viết, `Spring Session JDBC` cho phiên ADMIN, và bảng `outbox_events` cho đồng bộ bất đồng bộ. **Không** cần thêm Redis hay Meilisearch ở MVP.

#### D. Contract-First API: OpenAPI 3.1.1 (`contracts/openapi/openapi.yaml`)

- **Lý do chọn Contract-First:** Khi `apps/public-web`, `apps/cms` và `apps/backend` phát triển song song (kể cả bởi nhiều AI agent), tệp `contracts/openapi/openapi.yaml` đóng vai trò nguồn sự thật duy nhất (Single Source of Truth). Từ đó sinh tự động TypeScript client vào `packages/api-client` qua `openapi-typescript 7.13.0` + `openapi-fetch 0.17.0` và đối chiếu contract với Spring Boot controllers qua CI check.

### 4.4 Kiến trúc Hiện tại → Mục tiêu → Tiến hóa → Chiến lược mở rộng tương lai

```mermaid
flowchart LR
    S0["Giai đoạn 0: Current Prototype (React 19 SPA + Prerender + In-Memory Store)"]
    S1["Giai đoạn 1: Target MVP (Astro 7.4 Hybrid SSR + React CMS SPA + Spring Modulith + PostgreSQL 18.7 + Caddy Cache)"]
    S2["Giai đoạn 2: Evolutionary Modular (Gated AI Module + Email SMTP + S3 Object Storage + Read Optimization)"]
    S3["Giai đoạn 3: Future Scaling (External Cache / Search / Async Worker khi vượt ngưỡng đo đạc)"]

    S0 -->|"Wave 0-5 Strangler Migration"| S1
    S1 -->|"PO Approval (MDV2-AI-001 / Commercial CR)"| S2
    S2 -->|"Chỉ kích hoạt khi chạm ngưỡng Telemetry"| S3
```

#### Bảng ngưỡng định lượng kích hoạt mở rộng (Quantitative Scaling Triggers)

| Thành phần nâng cấp tiềm năng | Trạng thái MVP | Ngưỡng kích hoạt định lượng (Measured Trigger) | Hành động tiến hóa (Không đập đi xây lại) |
|---|---|---|---|
| **Redis (Session & Distributed Cache)** | **KHÔNG DÙNG** (`Spring Session JDBC` + Caddy micro-cache) | Cần scale ngang `>= 2` instance `apps/backend` hoặc truy vấn session JDBC chiếm `> 20%` thời gian DB CPU ở p95. | Bật `spring-session-data-redis` qua cấu hình Spring Boot; giữ nguyên interface controller/security. |
| **Dedicated Search Engine (Meilisearch/Typesense)** | **KHÔNG DÙNG** (PostgreSQL `GIN`/`pg_trgm` + B-tree indexes) | Tổng số tin tuyển dụng & bài viết hoạt động vượt `> 50.000` bản ghi hoặc truy vấn tìm kiếm kết hợp p95 `> 150 ms` sau khi đã tối ưu index PostgreSQL. | Triển khai `SearchIndexPort` adapter mới trong `jobs`/`content` đồng bộ từ PostgreSQL Outbox. |
| **External Message Broker (RabbitMQ / Kafka)** | **KHÔNG DÙNG** (PostgreSQL Transactional Outbox + Spring Scheduler) | Tần suất sự kiện Outbox vượt `> 500 events/giây` bền vững hoặc cần nhiều consumer độc lập ngoài hệ thống MinhDucWeb. | Thay `OutboxDispatcher` infrastructure adapter mà không sửa `@ApplicationModuleListener` ở domain. |
| **Tách Microservice (ví dụ `integration` / `ai`)** | **KHÔNG DÙNG** (Spring Modulith Modular Monolith) | Một module (ví dụ AI processing hoặc Sheets batch nặng) gây tranh chấp CPU/Memory ảnh hưởng API công khai (`p95 > 500 ms`) dù đã tách thread pool. | Vì module đã giao tiếp qua `@NamedInterface` & Events, đóng gói module đó thành service riêng qua HTTP/Outbox adapter. |
| **S3-Compatible Object Storage + CDN** | **Local Encrypted Volume hoặc S3 Private Bucket tùy VPS** | Dung lượng tệp đính kèm `F04`/`F06` vượt `> 50 GB` hoặc triển khai nhiều hơn 1 node backend (không dùng chung local disk). | Chuyển cấu hình `FileStoragePort` từ `LocalDiskStorageAdapter` sang `S3StorageAdapter` (MinIO/R2/S3). |
| **Read Replica / CQRS Projection** | **KHÔNG DÙNG** | Tỉ lệ Read/Write vượt `50:1` và IOPS đọc báo cáo CMS làm chậm transaction ghi `leads` (`p95 > 300 ms`). | Thêm `@Transactional(readOnly = true)` routing tới PostgreSQL Read Replica. |

---

## 5. Alternatives

| Lựa chọn bị thay thế | Đánh giá so sánh với lựa chọn chính thức |
|---|---|
| **Next.js 16 (Unified SSR + CMS App)** | Đã xem xét trong `P-ARCH` (`PR #48`). Nhược điểm: buộc tải React runtime cho cả các trang tĩnh SEO vốn không cần JS, trộn lẫn bề mặt công khai và admin nếu dùng chung app (hoặc tốn 2 server Next.js nặng RAM hơn trên VPS), và khó áp dụng chính sách Zero-JS mặc định như Astro Islands. Đã bị thay thế bởi quyết định PO trên Issue `#62`. |
| **Headless CMS có sẵn (Strapi / Payload / Directus)** | Giảm thời gian dựng CRUD ban đầu nhưng xung đột với nhu cầu tùy biến `custom-written CMS` (`MDV2-CMS-001`, `MDV2-DEC-002`), khó kiểm soát sát mô hình `F03` dedupe, trạng thái mở/đóng `F06` vs `F05`, và xuất 6 tab Google Sheets với preflight lỗi thủ công. |
| **Node.js / NestJS Backend thay cho Spring Boot** | NestJS chia sẻ ngôn ngữ TypeScript với frontend nhưng thiếu hệ sinh thái kiểm soát biên module tĩnh mạnh như Spring Modulith + ArchUnit, `Spring Session JDBC`, và độ ổn định dài hạn của Java 21 LTS cho bài toán enterprise backend (`AC-22`). |
| **Static Site Generation (SSG thuần) + Webhook Rebuild** | Giống `scripts/prerender.mjs` hiện tại: mỗi lần ADMIN sửa 1 dòng tin tuyển dụng hoặc đóng `MD001` phải build lại cả 5 ngôn ngữ × hàng chục route, tạo độ trễ xuất bản lớn và khó hiển thị trạng thái đóng tin tức thì khi user truy cập. |

---

## 6. Trade-offs

1. **Đa ngôn ngữ kỹ thuật (TypeScript + Java 21) vs Đồng nhất JS toàn stack:** Đội ngũ cần nắm cả TypeScript (Astro/React) và Java 21 (Spring Boot). Bù lại, **OpenAPI 3.1.1 Contract-First** chuẩn hóa ranh giới giữa 2 phía, mỗi mảng tận dụng đúng thế mạnh công nghệ tốt nhất cho bài toán của mình.
2. **Hai ứng dụng Frontend (`apps/public-web` & `apps/cms`) vs Một ứng dụng duy nhất:** Tốn công thiết lập 2 pipeline build (`astro build` và `vite build`) và chia sẻ token CSS (`packages/design-tokens`) + validation (`packages/form-validation`). Đổi lại, Public Web đạt bundle JS tối thiểu tuyệt đối và CMS có ranh giới bảo mật origin riêng (`__Host-mdv_admin`, zero CORS).
3. **Selective Hexagonal thay vì Pure Clean Architecture:** Không tạo interface/mapper thừa cho các danh mục đơn giản (`services`, `education`, `audit`), giúp giảm ~30–40% boilerplate code mà vẫn bảo vệ chặt các nghiệp vụ phức tạp (`leads`, `jobs`, `content`, `media`, `integration`).

---

## 7. Risks

| Rủi ro | Tác động | Biện pháp kiểm soát |
|---|---|---|
| **Sai khác runtime giữa Preview (`@astrojs/cloudflare`) và VPS (`@astrojs/node`)** | Lỗi SSR API cụ thể của Node (`node:fs`, `process.env`) khi deploy Preview hoặc ngược lại. | Không dùng Node-only APIs trong `.astro` runtime; mọi gọi API đi qua `fetch` chuẩn Web (`packages/api-client`), và chạy E2E smoke test trên cả 2 adapter profile. |
| **Xung đột hợp đồng OpenAPI khi nhiều agent làm song song** | Frontend mock sai kiểu dữ liệu của Backend hoặc lỗi build `packages/api-client`. | Khóa `contracts/openapi/openapi.yaml` là artifact đi trước (Contract-First Gate); mọi PR thay đổi API phải tái tạo `packages/api-client` và pass CI check không drift. |
| **Lệch phiên bản toolchain mới (Spring Boot 4.2 / Astro 7.4 / Vite 8.4)** | Plugin hoặc thư viện phụ chưa tương thích chéo trên một số hệ điều hành. | Pin exact version qua `pnpm-lock.yaml`, `.mvn/wrapper/maven-wrapper.properties`, và Docker base image cố định (Temurin `21.0.13.1+2`). |
| **Quá tải Caddy cache purge hoặc stale SSR HTML** | Tin tuyển dụng vừa đóng nhưng trang cache vẫn hiện nút Ứng tuyển trong tối đa 300s. | Kết hợp **2 lớp phòng vệ**: (1) Outbox purge cache ngay khi `JobStatusChangedEvent` phát ra; (2) Backend `F03` luôn kiểm tra trạng thái `ACTIVE` trong DB ngay lúc submit (và Island có thể kiểm trạng thái tức thời nếu cần). |

---

## 8. Implementation Guidance

1. **Thiết lập Architectural Fitness Functions trong CI:**
   - **Backend:** JUnit test chạy `ApplicationModules.of(MinhDucApplication.class).verify()` + ArchUnit rule kiểm tra cấu trúc `api/application/domain/infrastructure` và cấm dependency vòng.
   - **API Contract:** Script kiểm tra `openapi-typescript` không tạo diff chưa commit; kiểm tra OpenAPI lint (Spectral/Redocly).
   - **Public Web JS Budget:** Script kiểm tra kích thước JS tải trên trang tĩnh (ví dụ `/about-us`, `/services`, `/privacy-policy`) giữ mức `0 KB` component JS (ngoài shell header/footer nếu được đảo nhẹ).
2. **Đóng gói chuẩn hóa để tái dựng (`AC-22`):** Toàn bộ `apps/public-web`, `apps/cms`, `apps/backend` phải chạy được bằng 1 lệnh `docker compose up` cho môi trường tích hợp và tài liệu hóa biến môi trường trong `.env.example` (không chứa secret thật).
3. **Bảo vệ quyết định mở rộng:** Mọi đề xuất thêm Redis, Kafka, Meilisearch hoặc chuyển đổi CMS sang Strapi/Payload phải mở ADR mới kèm số liệu đo telemetry thực tế chứng minh đã chạm ngưỡng trong mục 4.4 và được PO phê duyệt (`MDV2-DEC-002`, `MDV2-DEC-010`).

---

## 9. Acceptance Criteria

- [ ] **AC-A01:** Bảng đối chiếu 13 kiến trúc và lý giải 4 phân hệ (`public-web`, `cms`, `backend`, `contracts`) nhất quán 100% giữa tất cả các tài liệu trong `docs/architecture/s3-pre-02/`.
- [ ] **AC-A02:** Không xuất hiện thành phần bị cấm ở MVP (Redis, Meilisearch, Kafka, RabbitMQ, NATS, CQRS, Event Sourcing, Microservices, K8s) trong kiến trúc triển khai MVP; các thành phần này chỉ nằm trong mục ngưỡng tiến hóa tương lai.
- [ ] **AC-A03:** Ranh giới `apps/public-web` (Astro Hybrid SSR + React Islands) và `apps/cms` (React Vite SPA trên `cms.<domain>`) cùng `apps/backend` (Spring Modulith) được xác nhận bằng sơ đồ và fitness functions khả thi.

---

## 10. References

- [Current vs Proposed Architecture (MDV2-ARCH-01)](../architecture-status.md)
- [Technical Specification (MDV2-TECH-01)](../../specifications/technical/MDV2-TECH-01.md)
- [Master Requirements Specification (MDV2-REQ-01)](../../requirements/master-requirements.md)
- [Decision and Change Register (MDV2-DEC-01)](../../decisions/decision-log.md)
- [Mandatory Preview-First Development Policy](../../operations/preview-first-policy.md)
- [Current Package Manifest](../../../package.json)
