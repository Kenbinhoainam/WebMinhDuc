# 15 — DevOps and Deployment Architecture (`S3-PRE-02`)

**Document ID:** `MDV2-S3-PRE-02-15`  
**Role:** A09 (DevOps & Testing) — Worker W5  
**Baseline:** `main@0ae3b3e4c836ffdd06c7ccc87c2d450bcbd164ab` (Research Branch: `docs/s3-pre-02-system-architecture`)  
**Status:** Architecture & Design Blueprint (`RESEARCH, ANALYSIS & SYSTEM DESIGN ONLY`)  
**Key Policy Alignment:** [Preview-First Policy](../../../docs/operations/preview-first-policy.md) (`PO Decision — 29/11/2026`)

---

## 1. Purpose

Tài liệu này định nghĩa kiến trúc DevOps, đóng gói container, hạ tầng triển khai, quan sát hệ thống (*observability*), sao lưu/khôi phục và quy trình phát hành/quay lui (*release/rollback*) cho nền tảng production **MinhDucWeb**. Kiến trúc hướng tới mục tiêu **vận hành tinh gọn trên một VPS duy nhất** kết hợp kênh **Preview trên Cloudflare Pages** phục vụ PO nghiệm thu trước khi phát hành, tuyệt đối không over-engineering (không Kubernetes, không Redis, không Kafka, không cụm HA đa node ở giai đoạn MVP).

---

## 2. Scope

### Trong phạm vi (In-Scope)
- Mô hình **5 môi trường**: `Local`, `CI`, `Preview`, `Staging`, `Production`.
- Sơ đồ triển khai Production trên single VPS (Docker Engine + Docker Compose + Caddy 2.x + Astro Node + CMS static bundle + Spring Boot 4.2.0 + PostgreSQL 18.7 + ClamAV gated + off-host encrypted backup/PITR).
- Đánh giá kỹ thuật **Caddy 2.x vs Nginx** làm reverse proxy & static host.
- Phân tích chuyên sâu sự tương thích và sai khác runtime (*parity analysis*) giữa **Cloudflare Preview (`@astrojs/cloudflare@14.4.10`)** và **VPS Production (`@astrojs/node@11.1.15`)**.
- Thiết kế multi-stage Dockerfiles, health checks nội bộ, structured JSON logs (zero PII), lightweight metrics (Micrometer + Prometheus/VictoriaMetrics), chiến lược Rollback & Flyway Expand/Contract.
- Bảng ước lượng cấu hình VPS (vCPU/RAM/NVMe) và chi phí hàng tháng theo 3 giả định tải (*Baseline SME*, *Recruitment Campaign Spike*, *High-Traffic Multi-Locale*).

### Ngoài phạm vi (Out-of-Scope)
- Không triển khai Kubernetes, Terraform đa vùng, HA active-active, ELK stack hoặc SaaS APM đắt đỏ ở MVP.
- Không thay đổi cấu hình Live GitHub Pages (`prototype@994141da`) hoặc tạo secrets hạ tầng trong phạm vi `S3-PRE-02`.
- Các con số chi phí VPS là ước tính kỹ thuật tham khảo theo giả định tải, không phải báo giá thương mại ràng buộc.

---

## 3. Current State

Qua kiểm tra thực tế trạng thái triển khai và workflows trong repository:

1. **Live Website hiện tại ([deployment-mapping.json](../../../docs/releases/deployment-mapping.json)):**
   - Đang chạy trên `github-pages-legacy` từ nhánh `prototype` (`19ac2b365f2264399fde4312639127b8de80736f` phục vụ build artifact `66b7603`, `noindex`), chỉ gồm static bundle React/Vite, **chưa có** Backend API, PostgreSQL hay CMS runtime thật.
   - Đã có rủi ro source/artifact drift được ghi nhận tại [DEPLOYMENT-AUDIT.md](../../../DEPLOYMENT-AUDIT.md).
2. **Preview & Release Workflows hiện có:**
   - [ci-preview-gate.yml](../../../.github/workflows/ci-preview-gate.yml): Chạy build, test và đóng gói `preview-dist.tar` cùng `artifact_sha256`.
   - [preview-deploy.yml](../../../.github/workflows/preview-deploy.yml): Hỗ trợ `cloudflare-pages`, `vercel`, `github-pages-preview-repo`; hiện ở trạng thái `BLOCKED_PREVIEW_CREDENTIALS` do chưa cấu hình secrets Cloudflare trong GitHub Actions.
   - [release-and-rollback.yml](../../../.github/workflows/release-and-rollback.yml): Cổng phát hành/quay lui thủ công bắt buộc `source_sha`, `expected_artifact_sha256`, `po_approval_url` và protected environment.
   - [hosting-profile.mjs](../../../scripts/hosting-profile.mjs): Hiện phải xử lý chuyển đổi subpath `/WebMinhDuc` (GitHub Pages) sang root `/` (Preview origin).

---

## 4. Proposed Design

### 4.1 Năm môi trường vận hành (5-Environment Topology)

| Môi trường | Nền tảng & Adapter | Mục đích | Dữ liệu & Cô lập | Cổng kiểm soát |
|---|---|---|---|---|
| **1. Local** | Máy dev: `pnpm` dev servers + Maven `./mvnw spring-boot:run` + Docker Compose (`postgres:18.7`, `clamav` optional) | Phát triển nhanh, debug SSR & API | Dữ liệu tổng hợp (`DEMO-0001`), WireMock thay Google Sheets | Pre-push local checks |
| **2. CI** | GitHub Actions `ubuntu-24.04` (Node `24.22.3`, Java `21.0.13.1+2`, Testcontainers PG `18.7`) | Xác minh build sạch, test tự động, ArchUnit, E2E smoke, tạo `artifact_sha256` | Không secrets Prod; container tạm bị hủy sau job | Tự động trên mọi PR & integration branch |
| **3. Preview** | **Cloudflare Pages (2 projects tách biệt):** `public-web` (`@astrojs/cloudflare@14.4.10` + `PreviewSeedDataProvider`) và `cms` (static SPA riêng) | Môi trường để PO trực tiếp nghiệm thu UI/UX 5 ngôn ngữ & 4 thiết bị theo `preview-first-policy.md`, phản ánh đúng 2 origin Production | `noindex, nofollow`, dữ liệu DEMO (`PreviewSeedDataProvider`) tách biệt hoàn toàn với DB Production | Tự động sau `ci-preview-gate` (khi đủ credentials) |
| **4. Staging** | **Single VPS Staging** (Docker Compose + Caddy 2.x 2 virtual hosts + `@astrojs/node@11.1.15` + Spring Boot + PG `18.7` + ClamAV gated) | Xác minh **Runtime Parity** giữa Cloudflare Preview và VPS Node + API thật, diễn tập Flyway Expand/Contract & backup restore | Dữ liệu synthetic/anonymized, domain staging tách biệt có Basic Auth / IP allowlist | Bắt buộc PASS trước mọi Release Production |
| **5. Production** | **Single VPS Production** (Docker Engine + Compose + Caddy 2.x 2 virtual hosts + `@astrojs/node@11.1.15` + Spring Boot + PG `18.7` + ClamAV gated + Off-host S3 PITR) | Phục vụ khách hàng doanh nghiệp B2B (`minhducvina.vn`) và nhân sự ADMIN (`cms.minhducvina.vn`) | Dữ liệu thật (PII, CV F04/F06), backup mã hóa ngoài host | Thủ công 100% (`po_approval_url` + exact SHA/digest + protected env) |

### 4.2 Sơ đồ triển khai Production trên Single VPS (Deployment Diagram)

```mermaid
flowchart TB
    USER["Public Visitors (minhducvina.vn)"] -->|HTTPS 443| CF["Cloudflare DNS and Optional CDN Proxy"]
    ADMIN["ADMIN Users (cms.minhducvina.vn)"] -->|HTTPS 443| CF
    CF -->|HTTPS 443 TLS| CADDY

    subgraph VPS["Single Production VPS (Docker Engine and Compose)"]
        CADDY["Caddy 2.x Reverse Proxy (2 Virtual Hosts, Auto ACME TLS, Pass-Through Cache-Control)"]

        subgraph PUB_NET["App Network (mdv_app)"]
            ASTRO["public-web: Astro 7.4.14 (@astrojs/node 11.1.15, SSR + Owned HTML Cache)"]
            CMS_STATIC["cms: Static Dist Volume (React 19 + Vite 8 SPA at / on cms.minhducvina.vn)"]
            API["backend: Spring Boot 4.2.0 + Modulith 2.2.0 (Port 8080 Internal)"]
        end

        subgraph DATA_NET["Internal Data Network (mdv_internal - No Internet Egress)"]
            PG["postgres: PostgreSQL 18.7 (Flyway 13.13, Spring Session JDBC, Outbox)"]
            AV["clamav: clamd + freshclam (ConcurrentDatabaseReload no)"]
            VOL["Shared Storage Mount (noexec,nosuid,nodev): quarantine/ and private-storage/"]
            METRICS["observability: Prometheus or VictoriaMetrics (Internal Only)"]
        end

        CADDY -->|"minhducvina.vn: / and /en, /zh, /ko, /ja"| ASTRO
        CADDY -->|"minhducvina.vn: /api/v1/public/**"| API
        CADDY -->|"cms.minhducvina.vn: / (Static SPA)"| CMS_STATIC
        CADDY -->|"cms.minhducvina.vn: /api/v1/cms/** (Same-Origin Cookie + CSRF)"| API
        CADDY -.->|"Both Hosts: Block /internal/* and /actuator/*"| DENY["HTTP 403 External Deny"]

        API -->|"JDBC + Outbox"| PG
        API -->|"TCP 3310 Stream Scan (When Enabled)"| AV
        API -->|"Atomic Move quarantine/ to private-storage/"| VOL
        API -->|"POST /internal/cache/purge (Loopback HMAC)"| ASTRO
        METRICS -.->|"Scrape /actuator/prometheus (Loopback)"| API
    end

    API -->|"HTTPS Outbox Worker"| SHEETS["Google Sheets Operational Workbook (6 Tabs)"]
    PG -->|"Encrypted Basebackup + WAL (restic / pgBackRest)"| S3["Off-Host Encrypted Object Storage (PITR)"]
```

**Nguyên tắc cô lập hai Origin, Mạng nội bộ & Lưu trữ tệp:**
- **Tách biệt hai Virtual Host hoàn toàn (Zero CORS):**
  - `minhducvina.vn` (Public Origin): `/` và các tiền tố ngôn ngữ `/en/*`, `/zh/*` (HTML `lang="zh-Hans"`), `/ko/*`, `/ja/*` trỏ tới `public-web` (Astro Node); `/api/v1/public/**` trỏ tới Spring Boot Backend; mọi truy cập `/internal/*` và `/actuator/*` bị Caddy chặn bằng **HTTP `403`**. Toàn bộ giao diện quản trị CMS được tách hoàn toàn khỏi domain công khai sang `cms.minhducvina.vn`.
  - `cms.minhducvina.vn` (CMS Origin): phục vụ static bundle CMS tại root `/` (`try_files {path} /index.html`); mọi gọi API đi cùng origin `/api/v1/cms/**` tới Spring Boot Backend. Nhờ cùng origin `cms.minhducvina.vn` và không chia sẻ cookie xuống `minhducvina.vn`, cookie phiên `__Host-mdv_admin` (`Secure; HttpOnly; SameSite=Strict/Lax; Path=/`) và header `X-CSRF-TOKEN` hoạt động với **zero CORS** và cô lập hoàn toàn bề mặt quản trị.
- **Không Double-Caching tại Caddy:** Astro Node sở hữu trực tiếp SSR HTML response cache nội bộ (và purge theo sự kiện). Caddy chỉ thực hiện pass-through header `Cache-Control` do upstream trả về, không bật disk/proxy cache HTML thứ hai để tránh sai lệch nội dung vừa publish hoặc vừa purge.
- **Cổng nội bộ & Same-Mount Storage (`quarantine/` & `private-storage/`):**
  - Các cổng `5432` (PostgreSQL), `8080` (Spring Boot), `4321` (Astro Node), `3310` (ClamAV), `9090` (Metrics) chỉ bind vào mạng Docker nội bộ, bị UFW và Caddy chặn từ Internet.
  - Thư mục `quarantine/` và `private-storage/` cho tệp đính kèm F04/F06 bắt buộc nằm trên **cùng một Docker bind/volume mount** gắn cờ bảo mật `noexec,nosuid,nodev` (ngoài webroot). Khi ClamAV quét sạch, Backend thực hiện atomic `Files.move(..., ATOMIC_MOVE)` từ `quarantine/` sang `private-storage/` mà không phát sinh copy xuyên filesystem.

### 4.3 Đánh giá Reverse Proxy: Caddy 2.x vs Nginx

| Tiêu chí | Caddy 2.x (**ADOPT**) | Nginx + Certbot |
|---|---|---|
| **Quản lý chứng chỉ TLS (ACME)** | Tích hợp gốc tự động cấp/gia hạn Let's Encrypt & ZeroSSL cho cả 2 virtual hosts (`minhducvina.vn` và `cms.minhducvina.vn`), OCSP stapling mặc định. | Cần cài thêm `certbot` / `acme.sh`, cấu hình hook reload và theo dõi cron riêng. |
| **Cấu hình Security Headers & Two-Origin Routing** | `Caddyfile` ngắn gọn, dễ đọc cho cả con người và AI agent; ít rủi ro sai sót kế thừa `add_header` như Nginx. | Dễ dính lỗi `add_header` bị ghi đè âm thầm ở `location` con nếu thiếu lặp lại headers. |
| **Phục vụ CMS Static & Pass-through Cache** | Hỗ trợ sẵn `file_server`, `encode zstd gzip`, `try_files {path} /index.html` trên `cms.minhducvina.vn` và pass-through `Cache-Control` từ Astro Node. | Mạnh tương đương nhưng cấu hình dài hơn; `zstd` thường cần module ngoài. |
| **Tính ổn định & Hiệu năng ở quy mô SME** | Đủ tải dư sức cho cả 3 kịch bản tải SME/Spike/Multi-Locale; binary đơn ít bề mặt tấn công. | Thông dụng lâu năm nhưng ưu thế C-level của Nginx chỉ thực sự cần khi phục vụ hàng chục nghìn req/s tĩnh thuần túy. |

**Quyết định:** Chọn **Caddy 2.x** (`ADOPT`) làm reverse proxy & static file server cho cả Staging và Production.

**Mẫu cấu hình tham chiếu (`infra/caddy/Caddyfile`):**
```caddyfile
minhducvina.vn {
	encode zstd gzip
	@blocked path /internal/* /actuator/*
	respond @blocked 403

	handle /api/v1/public/* {
		reverse_proxy backend:8080 {
			transport http {
				response_header_timeout 30s
			}
		}
	}

	handle {
		reverse_proxy public-web:4321
	}
}

cms.minhducvina.vn {
	encode zstd gzip
	@blocked path /internal/* /actuator/*
	respond @blocked 403

	handle /api/v1/cms/* {
		reverse_proxy backend:8080 {
			transport http {
				response_header_timeout 30s
			}
		}
	}

	handle {
		root * /srv/cms-dist
		try_files {path} /index.html
		file_server
	}
}
```
*(Bổ sung security headers chuẩn HSTS, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `CSP` riêng cho từng virtual host và `request_body { max_size 20MB }` cho đường upload F04/F06).*

### 4.4 Phân tích tương thích & sai khác: Cloudflare Preview (`@astrojs/cloudflare`) vs VPS Production (`@astrojs/node`)

> **CẢNH BÁO KIẾN TRÚC BẮT BUỘC:** Tuyệt đối **không bao giờ giả định** hành vi runtime giữa Cloudflare Preview (`@astrojs/cloudflare@14.4.10` chạy trên `workerd`/V8 isolate) và VPS Production (`@astrojs/node@11.1.15` chạy trên Node.js `24.22.3` LTS) là giống hệt nhau. Mọi tính năng SSR pass trên Cloudflare Preview vẫn bắt buộc phải qua kiểm thử parity trên VPS Staging trước khi phát hành.

| Khía cạnh kỹ thuật | Cloudflare Preview (`@astrojs/cloudflare@14.4.10`) | VPS Production (`@astrojs/node@11.1.15`) | Quy tắc thiết kế bắt buộc để bảo toàn Parity |
|---|---|---|---|
| **1. Runtime APIs & Modules** | Chạy trên `workerd` (Web Standard APIs); chỉ hỗ trợ một tập con Node built-in qua `nodejs_compat`; không có filesystem ghi cục bộ. | Chạy trên Node.js `24.22.3` LTS đầy đủ (`node:fs`, `node:crypto`, `Buffer`, streams). | **Cấm** import trực tiếp `node:fs`, `node:path` hoặc API đặc thù Cloudflare (`caches.default`, `KV`) trong page/component Astro dùng chung. Dùng Web Standard APIs (`fetch`, `URL`, `Headers`, `crypto.subtle`). |
| **2. Biến môi trường & Nguồn dữ liệu** | Runtime secrets/bindings truyền qua `Astro.locals.runtime.env`; sử dụng **`PreviewSeedDataProvider`** (dữ liệu DEMO cô lập) khi chưa nối Staging API. | Đọc qua `process.env` trong tiến trình Node; kết nối **Staging/Prod Spring Boot API** (`/api/v1/public/**`). | Cô lập env qua `src/lib/runtime-env.ts` và dữ liệu qua interface `PublicDataProvider` (`PreviewSeedDataProvider` trên Preview vs `BackendApiDataProvider` trên Staging/Prod). |
| **3. Tách Project CMS trên Preview** | **`apps/cms` deploy thành một Cloudflare Pages project riêng biệt** (`cms-preview...pages.dev`) với mock/sandbox provider, không gộp subpath vào `public-web` Preview. | Phục vụ tách origin tại `cms.minhducvina.vn` trên cùng Caddy VPS. | Giữ nhất quán mô hình 2 origin độc lập từ Preview đến Production; mọi kiểm thử cookie `__Host-mdv_admin` & CSRF thật được kiểm chứng đầy đủ tại VPS Staging. |
| **4. SSR Cache & `/internal/cache/purge`** | Trên `@astrojs/cloudflare`, endpoint `POST /internal/cache/purge` hoạt động ở chế độ **no-op** (trả `200` no-op hoặc tắt cache trên Preview để PO luôn thấy dữ liệu mới). | Astro Node sở hữu SSR HTML cache nội bộ + nhận `POST /internal/cache/purge` có chữ ký HMAC từ Backend khi CMS publish; Caddy chỉ pass-through `Cache-Control`. | Cô lập cơ chế purge sau `CachePurger`; không phụ thuộc Cloudflare Purge API trong code lõi Astro để giữ parity hạ tầng. |
| **5. Giới hạn CPU & Timeout** | Cloudflare Pages Functions có giới hạn CPU-time (tránh xử lý nặng đồng bộ trên SSR worker). | VPS Node cho phép cấu hình timeout linh hoạt ở Caddy (`response_header_timeout 30s`). | Giữ tầng Astro SSR thuần túy render HTML từ API JSON/SeedProvider đã tối ưu; mọi xử lý nặng nằm ở `backend` Spring Boot. |
| **6. Kích thước Payload & Upload** | Request body qua Pages Functions bị giới hạn chặt hơn; Preview cũng không nối trực tiếp DB Production. | Caddy cấu hình `request_body { max_size 20MB }` cho đường `/api/v1/public/*` và `/api/v1/cms/*` để đáp ứng form F04/F06 (`<= 15MB` tổng + multipart overhead). | Form F01–F06 trên Preview dùng `PreviewSeedDataProvider` / sandbox receipt trong bộ nhớ; kiểm thử upload thật + ClamAV chạy trên Staging VPS. |
| **7. Build & Adapter Switching** | Build với `DEPLOY_TARGET=cloudflare` nạp `@astrojs/cloudflare`. | Build với `DEPLOY_TARGET=node` nạp `@astrojs/node` (standalone server mode). | `astro.config.mjs` chỉ đổi duy nhất `adapter` và `imageService` theo `DEPLOY_TARGET`; giữ nguyên toàn bộ routes (`/`, `/en`, `/zh`, `/ko`, `/ja`), middleware và components. |

### 4.5 Multi-Stage Dockerfiles & Health Checks

1. **`apps/public-web/Dockerfile`:**
   - Stage 1 (`deps`): `node:24.22.3-alpine` + corepack `pnpm@12.25.1` (`pnpm fetch` tận dụng lockfile cache).
   - Stage 2 (`builder`): `DEPLOY_TARGET=node pnpm --filter public-web build` → sinh `dist/server/entry.mjs` và `dist/client/`.
   - Stage 3 (`runtime`): `node:24.22.3-alpine`, chạy dưới user non-root `node` (`UID 10001`), biến `NODE_ENV=production`, `PORT=4321`, `HOST=0.0.0.0`.
   - Health check: `GET http://127.0.0.1:4321/healthz` trả `200 OK` (chỉ kiểm tra process Astro sẵn sàng).
2. **`apps/cms/Dockerfile` (Build-to-Volume cho Caddy `cms.minhducvina.vn`):**
   - Stage 1 (`builder`): `node:24.22.3-alpine` + `pnpm --filter cms build` sinh static `dist/` (`index.html` + hashed JS/CSS).
   - Triển khai: Copy static `dist/` vào volume `/srv/cms-dist` gắn với Caddy trên virtual host `cms.minhducvina.vn`, kiểm soát chặt `sha256` của bundle khi release.
3. **`apps/backend/Dockerfile`:**
   - Stage 1 (`builder`): Eclipse Temurin JDK `21.0.13.1+2` (tag `eclipse-temurin:21.0.13.1_2-jdk-jammy` hoặc tag tương ứng `21.0.13.1+2` LTS), dùng `./mvnw -B -DskipTests package` + tách Spring Boot layered JAR (`java -Djarmode=tools -jar app.jar extract --layers`).
   - Stage 2 (`runtime`): Eclipse Temurin JRE `21.0.13.1+2` (tag `eclipse-temurin:21.0.13.1_2-jre-jammy`), chạy non-root user `appuser` (`UID 10001`), JVM flags `-XX:+UseContainerSupport -XX:MaxRAMPercentage=65.0`.
   - Health checks:
     - `/actuator/health/liveness` (JVM & app context sống).
     - `/actuator/health/readiness` (kiểm tra kết nối PostgreSQL `18.7` & disk space — **internal-only**, bị Caddy chặn trả `403` đối với mọi request từ Internet).
4. **ClamAV Container (`clamd` + `freshclam`) & Volume Mount:**
   - Cấu hình `clamd.conf` bắt buộc đặt `ConcurrentDatabaseReload no` để `freshclam` không nhân đôi bộ nhớ cơ sở dữ liệu chữ ký trong lúc reload (giữ mức RAM ổn định ~1.2–1.5 GB thay vì spike ~2.4–2.8 GB gây OOM).
   - Mount chung một volume cục bộ với cờ `noexec,nosuid,nodev` chứa cả `quarantine/` và `private-storage/`.

### 4.6 Observability, Logging & Backup/PITR

1. **Structured JSON Logs (Zero PII):**
   - Backend (`Logback` + `logstash-logback-encoder` hoặc JSON layout chuẩn Spring Boot 4.2): xuất `stdout` định dạng JSON gồm `timestamp`, `level`, `logger`, `traceId`, `module`, `eventCode`, `httpMethod`, `httpPath`, `status`, `durationMs`.
   - **Quy tắc Redaction bắt buộc:** Không bao giờ log request body của `F01–F06`, số điện thoại, email, họ tên ứng viên, đường dẫn tệp CV, giá trị cookie `__Host-mdv_admin`, hay `X-CSRF-TOKEN`. Mọi lỗi xác thực chỉ log `userId` (dạng UUID) và mã lỗi.
   - Log rotation ở Docker daemon (`json-file` driver: `max-size: 20m`, `max-file: 5`) để không bao giờ đầy đĩa VPS.
2. **Lightweight Metrics (Không Heavy APM):**
   - Spring Boot Actuator + Micrometer xuất `/actuator/prometheus` (chỉ mở trong internal network `mdv_internal`).
   - Thu thập bằng **VictoriaMetrics single-node** (hoặc Prometheus nhẹ) với retention 30 ngày + **Grafana** dashboard cơ bản (CPU/RAM VPS, JVM heap, HikariCP connections, HTTP 5xx rate, Outbox lag, Sheets export failure count, disk free).
   - Cảnh báo (Alerting): Webhook cảnh báo khi disk > 80%, readiness probe fail, Outbox pending quá ngưỡng, hoặc Google Sheets daily export fail (`AC-14` đồng thời thông báo trong ADMIN UI).
3. **Off-Host Encrypted Backup & PITR (`AC-21`):**
   - PostgreSQL `18.7` bật `archive_mode = on` đẩy WAL segments mã hóa về **S3-compatible Object Storage ngoài VPS** (sử dụng `pgBackRest` hoặc `WAL-G` + `restic` cho thư mục tệp đính kèm F04/F06 đã mã hóa).
   - Lịch: Basebackup tự động hằng ngày lúc 02:00 ICT (`Asia/Ho_Chi_Minh`) + WAL archiving liên tục cho phép Point-in-Time Recovery (PITR).
   - Chìa khóa mã hóa backup (`RESTIC_PASSWORD` / `PGBACKREST_CIPHER_PASS`) lưu ở password manager của PO/Ops, **tuyệt đối không lưu trên cùng VPS**.

### 4.7 Chiến lược Rollback & Flyway Expand/Contract

1. **Application Rollback (Immutable Artifacts):**
   - Mọi bản phát hành Production gắn với immutable Git `source_sha`, tarball/bundle `artifact_sha256` và Docker image digest (`image@sha256:...`).
   - Khi có sự cố sau release, thực hiện rollback qua workflow thủ công (tương tự [release-and-rollback.yml](../../../.github/workflows/release-and-rollback.yml)): triển khai lại **đúng Docker image digest và CMS bundle checksum đã chạy ổn định trước đó** — không bao giờ rebuild từ source cũ vì có thể lệch transitive dependencies.
2. **Database Migration Strategy — Flyway `13.13.0` Expand/Contract:**
   - Vì Flyway không tự rollback an toàn các thay đổi phá hủy dữ liệu (`DROP`), mọi migration Production phải tuân thủ mẫu **Expand → Migrate/Backfill → Contract** qua hai chu kỳ phát hành tách biệt:
     - **Release N (Expand):** Chỉ thực hiện thay đổi cộng thêm (*additive*): thêm bảng mới, thêm cột `NULL` hoặc có `DEFAULT`, tạo index `CONCURRENTLY`. Phiên bản app N-1 vẫn chạy bình thường nếu cần rollback app ngay lập tức!
     - **Release N+1 (Contract):** Sau khi Release N đã ổn định qua cửa sổ quan sát, mới xóa cột/bảng cũ không còn sử dụng.
   - Trước khi chạy container `backend` mới với Flyway auto-migrate (hoặc job migrate riêng trước khi switch traffic), luôn tự động chụp pre-migration snapshot/dump nhanh lên off-host storage.

### 4.8 Dự toán cấu hình VPS & Chi phí hàng tháng (3 Giả định tải)

> **Lưu ý minh bạch:** Các mức dưới đây là **ước tính kỹ thuật tham khảo** dựa trên workload thực tế của stack (JVM Spring Boot `~512–1024MB`, PostgreSQL `18.7` `~512–1024MB`, Astro Node `~256–512MB`, Caddy phục vụ cả `minhducvina.vn` & `cms.minhducvina.vn` `~100MB`, ClamAV `clamd + freshclam` với `ConcurrentDatabaseReload no` `~1.2–1.5GB` khi bật quét virus tại chỗ — tránh spike ~2.6GB khi `freshclam` reload song song) theo 3 giả định lưu lượng, **không phải** báo giá thương mại cố định hay cam kết SLA từ PO.

| Thành phần / Thông số | Giả định 1: Baseline SME (MVP Go-Live) | Giả định 2: Recruitment Campaign Spike (Chiến dịch KCN) | Giả định 3: High-Traffic Multi-Locale (Mở rộng FDI 5 ngôn ngữ) |
|---|---|---|---|
| **Giả định lưu lượng** | 5.000–15.000 lượt xem/tháng; < 50 req/phút peak; 10–30 form/ngày; ít upload F04/F06 đồng thời | 50.000–150.000 lượt xem/tháng; burst 300–800 req/phút khi chạy ads tuyển dụng; 200–500 form/ngày | > 300.000 lượt xem/tháng; burst > 1.500 req/phút; nhiều chiến dịch đa ngôn ngữ & upload đồng thời |
| **Cấu hình VPS đề xuất** | **4 vCPU / 8 GB RAM / 80–100 GB NVMe** *(Tối thiểu 8 GB RAM để `clamd` + `freshclam` + JVM + PG không bị OOM; nếu tắt ClamAV on-host khi chưa bật upload thật có thể hạ tạm 2 vCPU / 4 GB RAM)* | **4–8 vCPU / 16 GB RAM / 160 GB NVMe** | **8 vCPU / 16–32 GB RAM / 240+ GB NVMe** + bật Cloudflare CDN caching HTML/static phía trước |
| **Chiến lược Cache & DB** | Astro Node sở hữu SSR HTML cache + `POST /internal/cache/purge` (Caddy pass-through `Cache-Control`), PG `shared_buffers=2GB` | Astro Node SSR cache + Cloudflare cache static assets, PG `shared_buffers=4GB`, HikariCP `maxPoolSize=20` | Cloudflare CDN edge cache cho trang tĩnh/tin tuyển dụng + purge; cân nhắc tách Managed PG khi IOPS bão hòa |
| **Backup & Hạ tầng phụ** | S3-compatible ~100 GB (PITR + `private-storage/`) + Cloudflare Free Plan | S3-compatible ~200 GB + Cloudflare Free/Pro Plan | S3-compatible ~500 GB + Cloudflare Pro (WAF/Cache rules) |
| **Ước tính chi phí tham khảo / tháng** | **~$22 – $42 / tháng** (VPS ~$20–$35 + S3 ~$2–$5 + Cloudflare $0) | **~$48 – $90 / tháng** (VPS ~$45–$80 + S3 ~$3–$10 + Cloudflare $0–$20) | **~$100 – $190 / tháng** (VPS ~$80–$150 + S3 ~$10–$20 + Cloudflare Pro $20) |

---

## 5. Alternatives

| Lựa chọn | Kiến trúc chọn | Phương án thay thế | Lý do loại bỏ ở MVP |
|---|---|---|---|
| **Điều phối Container** | Single VPS + Docker Compose | Kubernetes (`k3s` / `EKS`) | Chi phí vận hành, YAML boilerplate và tài nguyên control plane quá lớn so với team nhỏ và quy mô lưu lượng SME. |
| **Preview Platform** | Cloudflare Pages (`@astrojs/cloudflare`) | Vercel hoặc Self-hosted Preview VPS thứ 2 | Cloudflare Free tier không giới hạn băng thông, hỗ trợ tổ chức thương mại và phù hợp khuyến nghị #1 tại [preview-first-policy.md](../../../docs/operations/preview-first-policy.md). |
| **Quét mã độc tệp F04/F06** | ClamAV Container (gated profile trên VPS) | Cloud AV API (VirusTotal / ClamAV SaaS) | Gửi CV thật của ứng viên lên API bên thứ 3 tạo thêm rủi ro chuyển dữ liệu PII ra ngoài và phát sinh phí theo lượt quét. |
| **Observability** | Micrometer + VictoriaMetrics/Prometheus + JSON stdout | ELK Stack / Datadog APM | ELK tiêu tốn tối thiểu 4–6 GB RAM riêng; SaaS APM tăng chi phí định kỳ không cần thiết ở giai đoạn đầu. |

---

## 6. Trade-offs

1. **Single VPS (Không HA đa node) vs Chi phí & Độ đơn giản:** Chấp nhận rủi ro phần cứng đơn điểm (*SPOF*) của 1 VPS để giữ chi phí ~$22–$42/tháng và vận hành đơn giản; giảm thiểu bằng off-host PITR backup + IaC Compose để dựng lại VPS mới nhanh chóng khi gặp sự cố phần cứng.
2. **ClamAV On-Host tiêu tốn ~1.2–1.5 GB RAM cố định:** Đánh đổi RAM trên VPS để giữ dữ liệu CV không rời khỏi vùng kiểm soát và không tốn phí API bên thứ 3; nếu giai đoạn đầu chưa mở upload F04/F06, giữ ClamAV ở Docker Compose `profile: ["security-av"]` để bật/tắt linh hoạt.
3. **Preview Cloudflare vs Staging/Prod Node:** Tận dụng băng thông miễn phí và URL tức thì theo commit của Cloudflare Pages cho PO review, chấp nhận phải thêm bước **Staging VPS Parity Smoke** để triệt tiêu sai khác adapter.

---

## 7. Risks

| ID | Rủi ro | Mức độ | Biện pháp giảm thiểu |
|---|---|---|---|
| `OPS-R01` | **OOM Kill trên VPS** khi `freshclam` reload virus DB trùng lúc JVM & PostgreSQL tăng tải | Cao | Đặt `ConcurrentDatabaseReload no` trong `clamd.conf`, giới hạn `mem_limit` và `cpus` trong `docker-compose.yml` (`clamav: 1800m`, `backend: 1536m`, `postgres: 2048m`, `public-web: 512m`) + cấu hình swap an toàn (`2GB`). |
| `OPS-R02` | **Adapter Drift (`@astrojs/cloudflare` vs `@astrojs/node`)** gây lỗi 500 ở Production dù Preview xanh | Cao | Áp dụng abstraction `runtime-env.ts` / `PublicDataProvider` / `CachePurger` (no-op `/internal/cache/purge` trên Cloudflare) và cổng Staging Parity bắt buộc trước Release. |
| `OPS-R03` | **Lộ `/actuator`, `/internal/*`, DB port hoặc tệp CV qua Caddy** | Nghiêm trọng | Default-deny `403` trên cả 2 virtual hosts Caddy cho `/actuator/*`, `/internal/*`; firewall UFW chỉ mở `22` (SSH key/VPN), `80`, `443`; giữ `quarantine/` và `private-storage/` trên cùng mount `noexec,nosuid,nodev` ngoài webroot. |
| `OPS-R04` | **Mất khả năng rollback khi Flyway chạy migration phá hủy dữ liệu** | Cao | Cấm tuyệt đối `DROP`/`TRUNCATE` cùng release với code change; bắt buộc Expand/Contract + pre-migration snapshot. |
| `OPS-R05` | **Kẹt quy trình Preview hiện tại (`BLOCKED_PREVIEW_CREDENTIALS`)** | Trung bình | Khai báo minh bạch blocker theo `preview-first-policy.md` đến khi PO nạp `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID` và `CLOUDFLARE_PAGES_PROJECT`. |

---

## 8. Implementation Guidance

1. **Cấu trúc thư mục `infra/` đề xuất trong monorepo:**
   - `infra/compose/docker-compose.base.yml`
   - `infra/compose/docker-compose.staging.yml`
   - `infra/compose/docker-compose.prod.yml`
   - `infra/caddy/Caddyfile` (cấu hình 2 virtual hosts tách biệt: `minhducvina.vn` và `cms.minhducvina.vn`, zero CORS, pass-through `Cache-Control`, security headers `HSTS`, `X-Content-Type-Options`, `Referrer-Policy`, `CSP`, chặn `/actuator/*` & `/internal/*` với HTTP `403`).
   - `infra/clamav/clamd.conf` (bắt buộc `ConcurrentDatabaseReload no`) và volume mount chung `noexec,nosuid,nodev` cho `quarantine/` & `private-storage/`.
   - `infra/docker/public-web.Dockerfile`, `infra/docker/backend.Dockerfile`, `infra/docker/cms-builder.Dockerfile`
   - `infra/backup/pgbackrest.conf.example` & `infra/backup/restore-drill.sh`
2. **Bảo mật VPS cơ bản (Hardening Checklist):**
   - UFW: `deny incoming`, `allow 80/tcp`, `allow 443/tcp`, `allow 22/tcp` (tắt password SSH, chỉ cho phép SSH key hoặc Tailscale/WireGuard VPN).
   - Secrets: Quản lý qua file `.env.prod` quyền `0600` thuộc root/deploy user trên VPS (tuyệt đối không commit vào Git) hoặc SOPS/age mã hóa.
3. **Kích hoạt Preview-First với hai Cloudflare Pages projects:**
   - Cập nhật `.github/workflows/ci-preview-gate.yml` và `preview-deploy.yml` cho monorepo `pnpm`: build `apps/public-web` với `DEPLOY_TARGET=cloudflare` (`PreviewSeedDataProvider` + no-op `/internal/cache/purge`) lên Cloudflare Pages project `public-web`, và build `apps/cms` sang static output deploy lên Cloudflare Pages project riêng biệt cho `cms`, trong khi Staging/Production VPS build image Docker với `DEPLOY_TARGET=node`.

---

## 9. Acceptance Criteria

1. Có sơ đồ kiến trúc triển khai rõ ràng đủ 5 môi trường và topology Docker Compose trên single VPS không dùng K8s/Redis/Kafka.
2. Phân tích đầy đủ tối thiểu 6 điểm khác biệt kỹ thuật giữa `@astrojs/cloudflare` và `@astrojs/node` kèm giải pháp cô lập adapter và cổng Staging parity.
3. Định nghĩa rõ cơ chế health check nội bộ, logging JSON không PII, metrics nhẹ, rollback bằng immutable digest và Flyway Expand/Contract.
4. Có bảng sizing VPS & ước tính chi phí minh bạch theo 3 giả định tải.

---

## 10. References

- [Preview-First Policy](../../../docs/operations/preview-first-policy.md)
- [Pages Migration Plan](../../../docs/operations/pages-migration-plan.md)
- [CI Preview Gate Workflow](../../../.github/workflows/ci-preview-gate.yml)
- [Preview Deploy Workflow](../../../.github/workflows/preview-deploy.yml)
- [Live Release & Rollback Workflow](../../../.github/workflows/release-and-rollback.yml)
- [Deployment Mapping](../../../docs/releases/deployment-mapping.json)
- [Candidate History](../../../docs/releases/candidate-history.json)
- [DEPLOYMENT-AUDIT.md](../../../DEPLOYMENT-AUDIT.md)
- [Hosting Profile Script](../../../scripts/hosting-profile.mjs)
- [04 — Astro Public Architecture](./04-astro-public-architecture.md)
- [09 — Database Architecture and ERD](./09-database-architecture-and-erd.md)
- [11 — Security and Privacy Architecture](./11-security-and-privacy-architecture.md)
- [14 — Testing Architecture](./14-testing-architecture.md)
- [16 — Dependency Decision Matrix](./16-dependency-decision-matrix.md)
