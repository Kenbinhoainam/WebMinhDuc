# 11 — Security and Privacy Architecture

**Document ID:** `S3-PRE-02-11`  
**Status:** Architecture Blueprint (Pre-Implementation Gate — `NOT APPROVED PRODUCTION BASELINE`)  
**Scope Owner:** A08 (Security & Integration Architecture)  
**Target Stack:** Caddy TLS Proxy · Spring Security + Spring Session JDBC · PostgreSQL `18.7` · ClamAV + Apache Tika · Private File Storage  

---

## 1. Purpose

Tài liệu này thiết lập kiến trúc bảo mật, kiểm soát truy cập, bảo vệ dữ liệu cá nhân (PII) và mô hình đe dọa (Threat Model) cho hệ thống production **MinhDucWeb**.

Khác với prototype hiện tại chỉ chạy trên trình duyệt với dữ liệu mẫu và không có cơ chế xác thực hay lưu trữ tệp thật, hệ thống production phải tiếp nhận thông tin liên hệ doanh nghiệp (`F01`/`F02`), thông tin ứng viên và hồ sơ đính kèm/CV (`F03`–`F06`), đồng thời bảo vệ trang quản trị CMS (`ADMIN`). Do đó, bảo mật được thiết kế theo nguyên tắc **Defense-in-Depth**, **Zero Secrets/PII in Public Repo** (tuân thủ [`privacy-boundaries.md`](../../governance/privacy-boundaries.md)) và **Fail-Closed** trên mọi ranh giới tin cậy.

---

## 2. Scope

### 2.1 Trong phạm vi
- Phân tách ranh giới tin cậy (Trust Boundaries) giữa Public Origin, CMS Origin, Edge Proxy, Backend API và mạng nội bộ.
- So sánh và chốt mô hình xác thực `ADMIN`: Spring Session JDBC + `__Host-mdv_admin` + MFA bắt buộc.
- Phòng thủ CSRF (`X-CSRF-TOKEN` + `Origin`), chính sách CORS, CSP/XSS, chống SQLi và Rate Limiting.
- Phân tích phương án Bot Protection cho 6 form công khai (để PO quyết định).
- Mô hình đe dọa đầy đủ theo **OWASP Top 10** và **STRIDE**.
- Quy trình bảo mật upload tệp (`F04`/`F06` và media biên tập): Quarantine, Magic-byte/Tika, ClamAV synchronous scan, Private Storage.
- Quản lý bí mật (Secret Management), nhật ký kiểm toán không PII (`audit_event`), và chuyển tiếp đầy đủ các hạng mục mở từ **Issue #63 (`PO-R2-01..03`, `PO-MEDIA-01..02`)**.

### 2.2 Ngoài phạm vi
- Đưa dữ liệu khách hàng thật, CV thật hoặc thông tin xác thực thật vào kho lưu trữ công khai `Kenbinhoainam/WebMinhDuc`.
- Phê duyệt thay thế PO cho thời hạn lưu trữ PII cụ thể, lựa chọn nhà cung cấp Bot Protection hoặc bản quyền ảnh (`docs/flagship/`).

---

## 3. Current State

Kiểm tra mã nguồn hiện hành trên nhánh `main` cho thấy:
1. **Không có xác thực & phân quyền thực:** `src/AdminDemo.tsx` và `src/admin-demo/AdminShell.tsx` mở thẳng giao diện quản trị demo không cần mật khẩu, MFA hay phiên máy chủ.
2. **Không có lưu trữ tệp hay quét mã độc:** [`src/AttachmentPicker.tsx`](../../../src/AttachmentPicker.tsx) và [`src/sharedformvalidation.ts`](../../../src/sharedformvalidation.ts) chỉ kiểm tra tên tệp/MIME trình duyệt và kích thước metadata (`<= 3` tệp, `5,000,000` bytes/tệp, `15,000,000` bytes tổng), không đọc byte và không gửi lên server.
3. **Điểm sáng kế thừa:** [`src/admin-demo-data.ts`](../../../src/admin-demo-data.ts) đã có hàm `toCsv` chống CSV Formula Injection (thêm tiền tố `'` cho các ô bắt đầu bằng `=`, `+`, `-`, `@`, `\t`, `\r`, `\n`). Quy tắc khử công thức bảng tính này phải được kế thừa sang backend khi xuất Google Sheets và CSV.
4. **Ràng buộc kho lưu trữ công khai:** Theo [`privacy-boundaries.md`](../../governance/privacy-boundaries.md), mọi dữ liệu kiểm thử trong repo công khai bắt buộc dùng dữ liệu giả định (`example.com`, `0900000000`, `DEMO-0001`).

---

## 4. Proposed Design

### 4.1 Sơ đồ Ranh giới Tin cậy (Trust Boundaries)

```mermaid
flowchart TB
    subgraph Z1["Zone 1 - Untrusted Public & Admin Browsers"]
        PubUser["Public Browser (minhducvina.vn)"]
        AdminUser["Admin Browser (cms.minhducvina.vn)"]
    end

    subgraph Z2["Zone 2 - DMZ Edge Reverse Proxy (Caddy)"]
        Caddy["Caddy Proxy (TLS 1.3, HSTS, Security Headers, Rate Limit)"]
    end

    subgraph Z3["Zone 3 - Application Runtime Network"]
        Astro["Astro 7.4.14 Hybrid SSR + React Islands"]
        CmsStatic["CMS Static Bundle (React 19 + Vite 8)"]
        Spring["Spring Boot 4.2.0 API (Security + Session + Business)"]
    end

    subgraph Z4["Zone 4 - Isolated Internal Data & Security Network"]
        PG["PostgreSQL 18.7 (App DB + SPRING_SESSION + Audit)"]
        Clam["ClamAV Daemon (clamd)"]
        Quarantine["Quarantine Temp Volume"]
        PrivStore["Private File Storage (Non-Webroot)"]
        PubMedia["Public Media Volume (Approved WebP Only)"]
    end

    subgraph Z5["Zone 5 - External Services (Outbound TLS)"]
        Sheets["Google Sheets API (6 Tabs Export)"]
        IdP["Optional External OIDC IdP"]
    end

    PubUser -->|"HTTPS minhducvina.vn"| Caddy
    AdminUser -->|"HTTPS cms.minhducvina.vn"| Caddy
    Caddy -->|"SSR & /api/v1/public/**"| Astro
    Caddy -->|"Static Assets"| CmsStatic
    Caddy -->|"Same-Origin /api/v1/cms/**"| Spring
    Caddy -.->|"403 Blocked /internal/**"| Spring
    Astro -->|"Public Read & /internal/cache/purge"| Spring
    Spring -->|"JDBC TLS / SCRAM-SHA-256"| PG
    Spring -->|"Stream Upload"| Quarantine
    Spring -->|"Sync AV Scan"| Clam
    Quarantine -->|"Promote Clean File"| PrivStore
    Quarantine -->|"Promote Approved Media"| PubMedia
    Spring -->|"OAuth / Service Account"| Sheets
    Spring -.->|"Optional OIDC"| IdP
```

### 4.2 Kiến trúc Xác thực CMS: So sánh & Lựa chọn

| Tiêu chí | Spring Session JDBC (PostgreSQL) — **KHUYẾN NGHỊ** | Stateless JWT (Access + Refresh) | OIDC thuần Browser (PKCE) | External IdP + Session Proxy (BFF) |
|---|---|---|---|---|
| **Thu hồi phiên tức thì (Instant Revocation)** | Tức thì (xóa dòng `SPRING_SESSION`) | Phức tạp (cần blacklist/Redis) | Phụ thuộc refresh token | Tức thì ở BFF |
| **Lưu trữ phía trình duyệt** | Opaque Cookie `__Host-mdv_admin` (`HttpOnly`) | Dễ bị đặt vào `localStorage` (rủi ro XSS) | Token trong browser memory/storage | Opaque Cookie ở BFF |
| **Hạ tầng bổ sung ở MVP** | **Không** (tái sử dụng PostgreSQL 18.7) | Không (hoặc Redis cho revocation) | Cần IdP ngoài | Cần IdP ngoài |
| **Phù hợp quy mô MinhDucWeb (`1` vai trò `ADMIN`)** | Rất cao, đơn giản, kiểm soát MFA & idle timeout chặt | Dư thừa, khó thu hồi | Tốt nếu đã có Google Workspace/Entra | Tốt ở giai đoạn nâng cấp |

**Quyết định kiến trúc (`S3-PRE-02`):**
1. **Cơ chế phiên:** Sử dụng **Spring Session JDBC (PostgreSQL 18.7)** với opaque session cookie **`__Host-mdv_admin`**:
   - Thuộc tính bắt buộc: `HttpOnly; Secure; SameSite=Lax; Path=/` (tiền tố `__Host-` cấm thuộc tính `Domain`, ép buộc HTTPS và khóa đúng host `cms.minhducvina.vn`).
   - **Cấm tuyệt đối** lưu bất kỳ session token, JWT hay CSRF secret nào vào `localStorage` hoặc `sessionStorage`.
   - Thời gian phiên đề xuất: Idle timeout `30 phút`, Absolute timeout `8 giờ` (có thể điều chỉnh qua cấu hình PO).
2. **MFA bắt buộc (`ADMIN`):**
   - Ưu tiên kết nối External OIDC IdP (nếu PO phê duyệt IdP doanh nghiệp có sẵn MFA).
   - Mặc định tự chủ tại MVP: Xác thực 2 bước cục bộ bằng mật khẩu băm **Argon2id** (hoặc BCrypt cost ≥ 12) + **TOTP RFC 6238** (6 chữ số, chống brute-force + mã khôi phục dùng một lần lưu dạng hash).
   - Thực hiện **Session Fixation Protection**: Xoay vòng cả `Session ID` và `X-CSRF-TOKEN` ngay sau khi đăng nhập bước 1 thành công và một lần nữa ngay sau khi xác minh MFA thành công.

### 4.3 Phòng thủ CSRF, Origin & CORS

- **Chiến lược CSRF 2 giai đoạn (Pre-login Stateless → Post-login Session-Bound):**
  - **Trước đăng nhập (`GET /api/v1/cms/session`, `POST /api/v1/cms/session`):** Sử dụng kiểm tra **stateless** qua `CookieCsrfTokenRepository` (double-submit cookie `__Host-mdv_csrf`) kết hợp xác minh bắt buộc `Origin = https://cms.minhducvina.vn`, `Sec-Fetch-Site: same-origin` và rate limit `5 req/phút/IP`. Cách này đảm bảo khách vãng lai hoặc bot quét trang đăng nhập **không bao giờ tạo bản ghi `SPRING_SESSION` rác** trong PostgreSQL.
  - **Sau bước xác thực đầu tiên và sau MFA:** Chuyển sang **Synchronizer Token (`HttpSessionCsrfTokenRepository`)** gắn trực tiếp vào phiên `SPRING_SESSION`, đồng thời xoay vòng (rotate) cả `Session ID` và `X-CSRF-TOKEN`. Mọi request ghi trên `/api/v1/cms/**` (`POST`, `PUT`, `PATCH`, `DELETE`, kể cả `multipart/form-data`) bắt buộc kèm header `X-CSRF-TOKEN` và vượt qua kiểm tra `Origin`.
- **Xác minh `Origin` / `Referer` / `Sec-Fetch-Site`:** Spring Security filter kiểm tra `Origin` (fallback `Referer`) phải khớp chính xác `https://cms.minhducvina.vn` đối với mọi request ghi CMS; từ chối ngay với `403 Forbidden` nếu sai hoặc vắng mặt.
- **CORS Policy:** **Tắt hoàn toàn CORS (`allowedOrigins = []`)** trên CMS origin (`cms.minhducvina.vn`) vì CMS SPA và `/api/v1/cms/**` phục vụ cùng origin qua Caddy. Trên Public origin (`minhducvina.vn`), chỉ cho phép same-origin mặc định.

### 4.4 Mô hình Đe dọa (OWASP Top 10 & STRIDE)

#### A. Ánh xạ OWASP Top 10 (2021)
| Mã OWASP | Nguy cơ tại MinhDucWeb | Biện pháp kiểm soát bắt buộc |
|---|---|---|
| **A01 Broken Access Control** | Truy cập trái phép `/api/v1/cms/**`, đọc trộm CV qua IDOR (`/leads/{id}/attachments/{attId}`), gọi lén `/internal/cache/purge` | Session `__Host-mdv_admin` + MFA gate cho mọi `/cms/**`; dùng `UUIDv7` không đoán được + kiểm tra role `ADMIN` + ghi `audit_event` khi tải tệp; chặn `/internal/**` ngay tại Caddy edge + kiểm HMAC nội bộ. |
| **A02 Cryptographic Failures** | Lộ SĐT/CV trong DB backup, lộ cookie qua HTTP, bẻ khóa mật khẩu/HMAC | TLS 1.3 + HSTS preload; mật khẩu Argon2id; `phone_hmac` dùng HMAC-SHA256 + secret pepper quản lý ngoài repo; mã hóa volume/backup Off-host. |
| **A03 Injection** | SQL Injection qua filter `AC-05`, XSS qua nội dung CMS/lead, CSV/Formula injection khi xuất Sheets | Parameterized queries (**Spring Data JPA + JdbcClient**); chuẩn hóa và escape HTML/Markdown an toàn tại Astro & React; áp dụng tiền tố `'` chống formula injection (`^[=+\-@\t\r\n]`) cho mọi ô text trước khi ghi Google Sheets/CSV. |
| **A04 Insecure Design** | Spam nộp `F03` vào tin đã đóng, gửi trùng nhiều lần, xuất Google Sheets khi chưa kiểm trùng | `SELECT ... FOR UPDATE` trên bảng `job` + server `NOW()`; `Idempotency-Key`; Preflight chặn/cảnh báo `lead_f03_duplicate_group` trước khi xuất Sheets. |
| **A05 Security Misconfiguration** | Lộ stack trace, thiếu security headers, `noindex` bị rò rỉ ra Google cho preview | Chuẩn RFC 9457 ẩn chi tiết kỹ thuật nội bộ (chỉ lộ `traceId`); Caddy ép CSP, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`; Preview gắn `X-Robots-Tag: noindex, nofollow`. |
| **A06 Vulnerable Components** | Thư viện npm/Maven có lỗ hổng | Renovate/Dependabot + `pnpm audit` + OWASP Dependency-Check / Trivy image scan trong CI. |
| **A07 Identification & Auth Failures** | Brute-force mật khẩu/TOTP, session hijacking | Rate limit nghiêm ngặt trên `/cms/session` & `/cms/session/mfa`, khóa tạm tài khoản sau N lần sai TOTP, MFA bắt buộc, xoay vòng session ID + CSRF. |
| **A08 Software & Data Integrity Failures** | Sửa đổi payload lúc retry idempotency, upload file giả mạo định dạng | Kiểm tra `payload_sha256` với `Idempotency-Key` (`409` nếu lệch); kiểm tra magic-byte bằng Apache Tika + ClamAV trước khi commit DB. |
| **A09 Security Logging & Monitoring Failures** | Ghi lộ SĐT/email/CV vào log ứng dụng hoặc không truy vết được hành động ADMIN | Nhật ký chuẩn JSON không PII; bảng `audit_event` append-only (`REVOKE UPDATE, DELETE`) ghi nhận mọi hành vi đọc file nhạy cảm, đổi trạng thái, duyệt bản dịch, xuất Sheets. |
| **A10 SSRF** | Tải ảnh biên tập hoặc webhook trỏ về mạng nội bộ (`169.254.169.254`, `localhost`) | Không cho phép ADMIN nhập URL tự do để backend tự fetch ở MVP; chỉ nhận upload multipart trực tiếp và đối chiếu allowlist egress tới `sheets.googleapis.com`. |

#### B. Phân tích STRIDE
| Mối đe dọa | Kịch bản tấn công | Giảm thiểu |
|---|---|---|
| **Spoofing** | Giả mạo ADMIN hoặc giả mạo webhook `/internal/cache/purge` | MFA TOTP/OIDC + `__Host-mdv_admin` cookie; `/internal/**` chặn ngoài Caddy + ký HMAC-SHA256 kèm timestamp `<= 60s`. |
| **Tampering** | Hai ADMIN ghi đè nội dung của nhau; sửa đổi tệp đã tải lên | `ETag` + `If-Match` (`lock_version`); kiểm tra `sha256_hex` của tệp trên Private Storage; append-only `audit_event`. |
| **Repudiation** | ADMIN phủ nhận đã xóa/gộp hồ sơ hoặc xuất bản bài viết sai | `audit_event` (BIGINT sequence, không PII, ghi `actor_id`, `trace_id`, `metadata_non_pii`) + `publication_event` + `lead_status_history`. |
| **Information Disclosure** | Lộ CV ứng viên `F04`/`F06`, lộ bản nháp CMS, lộ thông tin cá nhân qua URL/analytics | Private Storage nằm ngoài webroot; stream file qua API có `Cache-Control: private, no-store`; tách `lead_private_data`; analytics (`AC-18`) cấm gửi tên/SĐT/email/query PII. |
| **Denial of Service** | Flood form `F01`–`F06`, upload nhiều file 5MB làm đầy RAM/ClamAV | Rate limit ở Caddy + Bucket4j; giới hạn body `16MB` tại proxy & Spring; stream multipart ra đĩa tạm; timeout rõ ràng cho ClamAV (`503`). |
| **Elevation of Privilege** | Bypass bước MFA khi mới đăng nhập bước 1; dùng API public để gọi tác vụ CMS | Spring Security phân tách filter chain: trạng thái `PRE_AUTH_MFA` chỉ được phép gọi `/cms/session/mfa` và `DELETE /cms/session`, bị từ chối `403` ở mọi endpoint `/cms/**` khác. |

### 4.5 Bảo vệ Ứng dụng Web: CSP, XSS, SQLi, Rate Limiting & Bot Protection

1. **Content Security Policy (CSP):**
   - **Public Astro Cached SSR Routes (`minhducvina.vn`):** Trên các route HTML được cache (`s-maxage`), **không dùng** per-request nonce (tránh kẹt nonce cũ trong HTML cache); dùng `default-src 'self'; script-src 'self' 'sha256-<astroInlineBuildHashes>'; style-src 'self' 'unsafe-inline' (hoặc hash); img-src 'self' data:; media-src 'self'; object-src 'none'; base-uri 'self'; frame-ancestors 'none'; form-action 'self';` (chỉ mở thêm domain Turnstile nếu PO chọn Turnstile). Chỉ áp dụng per-request `'nonce-{...}'` cho các route `Cache-Control: private, no-store` không cache (ví dụ trang preview nội bộ).
   - **CMS Vite (`cms.minhducvina.vn`):** `default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' blob: data:; object-src 'none'; frame-ancestors 'none'; connect-src 'self';` (không cần inline script vì SPA đóng gói tĩnh).
2. **Chống XSS & SQLi:** Không dùng `dangerouslySetInnerHTML` / Astro `set:html` cho chuỗi tự do chưa qua allowlist sanitizer; mọi câu lệnh SQL đi qua bind parameter của **Spring Data JPA + JdbcClient**.
3. **Rate Limiting (Caddy + Spring Bucket4j):**
   - `POST /api/v1/cms/session` & `/mfa`: `5 requests / phút / IP` + khóa tài khoản tạm thời theo `username`.
   - `POST /api/v1/public/forms/**`: `10 requests / 10 phút / IP` (burst `3`).
   - `GET /api/v1/public/**`: `120 requests / phút / IP`.
4. **Bot Protection cho 6 form công khai (Lựa chọn trình PO quyết định — `PO-R2-03`):**
   - *Phương án A — Cloudflare Turnstile:* UX mượt (thường không hiện thử thách), miễn phí ở mức cơ bản, nhưng phụ thuộc dịch vụ Cloudflare và cần ghi nhận trong chính sách quyền riêng tư (gửi IP/telemetry tới bên thứ ba).
   - *Phương án B — Self-hosted Altcha (Proof-of-Work / HMAC challenge):* Không gửi dữ liệu người dùng ra bên thứ ba, tự vận hành trên Spring Boot, phù hợp yêu cầu bảo mật nội địa, nhưng tăng nhẹ CPU client trên thiết bị cấu hình thấp.
   - *Phương án C — Multi-layer Rate Limit + Honeypot + Timing Check (không captcha):* Tối thiểu ma sát cho công nhân phổ thông (`F03`), nhưng khả năng chống bot có chủ đích thấp hơn A/B.
   - *Khuyến nghị kiến trúc:* Thiết kế interface `BotVerificationPort` ở Spring Boot để có thể bật Phương án A hoặc B ngay khi PO chốt `PO-R2-03` mà không sửa logic nghiệp vụ form.

### 4.6 Bảo mật Upload Tệp (`F04` / `F06` & Media Biên tập)

```mermaid
flowchart LR
    Upload["Multipart Stream (F04/F06)"] --> Size["1. Check <= 3 files, <= 5MB/file, <= 15MB total (413)"]
    Size --> Tika["2. Ext Allowlist + Apache Tika Magic-Byte Check (415/422)"]
    Tika --> Quar["3. Write to Quarantine with UUIDv7 Name"]
    Quar --> AV["4. Sync ClamAV Scan (clamd)"]
    AV -->|"Infected"| Reject["Purge Quarantine -> 422 MALWARE_DETECTED"]
    AV -->|"Timeout / Down"| Retry["Purge Quarantine -> 503 Retryable"]
    AV -->|"Clean"| Commit["5. ATOMIC_MOVE to private-storage/ (Same Mount) + DB Commit"]
```

- **Quy tắc định dạng (`AC-15`):** Chỉ chấp nhận `.jpg`, `.jpeg`, `.png`, `.pdf`, `.doc`, `.docx`. Kiểm tra đồng thời phần mở rộng, `Content-Type` và chữ ký nhị phân (magic bytes) qua **Apache Tika** (chặn file thực thi đổi đuôi `.pdf`, chặn file `.docx` chứa macro lạ nếu cấu hình).
- **Quét virus đồng bộ (Synchronous AV Scan):** Chạy `clamd` trước khi cam kết giao dịch DB và trả `201`. Nếu phát hiện mã độc → xóa ngay tệp tạm và trả `422`. Nếu `clamd` quá tải/tạm ngưng → xóa tệp tạm và trả `503` (client dùng lại `Idempotency-Key` để gửi lại an toàn).
- **Cô lập lưu trữ trên cùng một POSIX Mount (`ATOMIC_MOVE` an toàn):** `quarantine/` và `private-storage/` (cùng `spring.servlet.multipart.location`) bắt buộc là các thư mục con nằm trên **cùng một POSIX bind/volume mount** (`/var/lib/mdv/`, gắn cờ `noexec,nosuid,nodev` ngoài webroot) để thao tác `Files.move(..., ATOMIC_MOVE)` từ `quarantine/` sang `private-storage/` diễn ra nguyên tử ở cấp filesystem và không bao giờ gặp lỗi `EXDEV` (cross-device link). Tên tệp trên đĩa là `UUIDv7` (cấm dùng tên gốc người dùng), quyền file `0640`. Khi ADMIN tải xuống: xác thực session + ghi `audit_event`, trả header `Content-Disposition: attachment; filename="safe-sanitized-name.ext"`, `X-Content-Type-Options: nosniff`, `Cache-Control: private, no-store`.

### 4.7 Quản lý Bí mật (Secret Management) & Nhật ký Kiểm toán không PII

- **Secret Management:** Toàn bộ mật khẩu DB, `phone_hmac` pepper, khóa HMAC nội bộ (`/internal/cache/purge`), TOTP encryption key, và Google Sheets Service Account JSON được nạp từ trình quản lý bí mật môi trường runtime (Docker Secrets / host encrypted env / KMS), **tuyệt đối không** commit vào Git, không in ra log khởi động, và áp dụng cơ chế xoay khóa theo version (`key_id`).
- **Append-Only `audit_event` (Zero PII):**
  - Mọi log ứng dụng dùng Logback JSON filter che/loại bỏ (`mask`) các trường `phone`, `email`, `contactName`, `password`, `Cookie`, `X-CSRF-TOKEN`.
  - Bảng `audit_event` trong PostgreSQL bị thu hồi quyền `UPDATE` và `DELETE` đối với user kết nối của ứng dụng; chỉ lưu `actor_id`, `action`, `resource_type`, `resource_id`, `outcome`, `trace_id`, và `metadata_non_pii`.

### 4.8 Chuyển tiếp Các Quyết định Mở từ Issue #63 (`PO-R2-01..03`, `PO-MEDIA-01..02`)

Các hạng mục sau đây từ **Issue #63** và [`privacy-boundaries.md`](../../governance/privacy-boundaries.md) được **giữ nguyên trạng thái chờ PO phê duyệt**, không tự ý giả định đã đóng:

| Mã theo dõi | Nội dung cần PO quyết định trước Production | Tác động kiến trúc đã dự phòng |
|---|---|---|
| **`PO-R2-01`** | Thời hạn lưu trữ (`retention_until`) và quy trình xóa PII cho 6 form `F01`–`F06` & tệp đính kèm `F04`/`F06`. | Bảng `lead_private_data` đã có cột `retention_until` và bảng `lead_erasure_tombstone` sẵn sàng chạy job xóa tự động/thủ công theo số ngày PO chốt. |
| **`PO-R2-02`** | Ranh giới lưu trữ riêng tư, mã hóa bản sao lưu, và kho GitHub private (nếu cần lưu tài liệu gốc/QA nhạy cảm theo `BLOCKED_PRIVACY`). | Tách biệt `Private File Storage` ngoài webroot + off-host encrypted backup; repo công khai giữ 100% dữ liệu tổng hợp. |
| **`PO-R2-03`** | Lựa chọn giải pháp Bot Protection (Turnstile vs Altcha vs Rate-limit thuần) và nội dung thông báo quyền riêng tư trên form. | Đóng gói sau `BotVerificationPort` trên Spring Boot và slot UI trên Public Islands. |
| **`PO-MEDIA-01`** | Xác minh nguồn gốc và quyền sử dụng thương mại cho ảnh/logo đối tác/hồ sơ năng lực (`docs/flagship/`) trước khi xuất bản thật. | Bảng `media_asset` có trạng thái `usage_status` (`PENDING_RIGHTS`, `APPROVED`, `REVOKED`) chặn xuất bản ảnh chưa duyệt quyền. |
| **`PO-MEDIA-02`** | Quy tắc gắn nhãn ảnh ý niệm AI (`origin_type = 'illustration'`) và chính sách chuyển đổi/cắt watermark/derivative. | Duy trì `origin_type` bắt buộc trên `media_asset` để Public Web luôn hiển thị chú thích minh bạch tương tự `AI_ILLUSTRATION_NOTICE` trong [`MediaPanel.tsx`](../../../src/admin-demo/MediaPanel.tsx). |

---

## 5. Alternatives

1. **Dùng JWT lưu trong `localStorage` để xác thực CMS:**
   - *Bác bỏ:* Dễ bị đánh cắp hoàn toàn nếu xuất hiện bất kỳ lỗ hổng XSS nào ở dependency frontend, và không hỗ trợ thu hồi phiên ngay lập tức khi khóa tài khoản `ADMIN` mà không dựng thêm Redis blacklist.
2. **Quét virus bất đồng bộ (Async AV Scan sau khi trả `201`):**
   - *Bác bỏ:* Tạo trạng thái mập mờ cho người dùng (báo nộp thành công rồi mới phát hiện mã độc và xóa ngầm) và tăng rủi ro lưu trữ/xử lý tệp nhiễm độc nếu ADMIN mở hồ sơ trước khi worker quét xong. Quét đồng bộ `clamd` (tốn vài chục đến vài trăm ms cho file `<= 5MB`) trước khi trả `201` là phương án an toàn và rõ ràng nhất.
3. **Cho phép CORS mở rộng để Public Origin gọi thẳng API CMS:**
   - *Bác bỏ:* Phá vỡ nguyên tắc tách bề mặt tấn công; giữ `cms.minhducvina.vn` hoàn toàn cô lập và tắt CORS giảm thiểu tối đa rủi ro CSRF/cross-origin leak.

---

## 6. Trade-offs

- **Quét ClamAV đồng bộ trên `F04`/`F06`:** Làm tăng độ trễ p95 của endpoint nộp `F04`/`F06` và đòi hỏi cấu hình memory đủ cho `clamd` (~1–1.5 GB RAM cho database chữ ký), nhưng loại bỏ hoàn toàn nguy cơ tệp nhiễm độc đi vào hệ thống và cho phản hồi chính xác ngay lúc nộp.
- **Tách domain `cms.minhducvina.vn` và tắt CORS:** Đòi hỏi cấu hình thêm một virtual host/TLS cert trên Caddy và quy trình đăng nhập riêng cho ADMIN, nhưng tăng mạnh bảo mật cookie `__Host-mdv_admin` và CSP riêng biệt so với trang public.

---

## 7. Risks

| Rủi ro | Mức độ | Biện pháp giảm thiểu |
|---|---|---|
| **ClamAV daemon (`clamd`) hết bộ nhớ hoặc treo gây lỗi `503` hàng loạt cho `F04`/`F06`** | Cao | Giới hạn container memory + restart policy cho `clamd`; giám sát healthcheck; `F01`/`F02`/`F03`/`F05` không phụ thuộc `clamd`; `F04`/`F06` không có tệp bỏ qua bước `clamd`; trả `503` cho phép retry cùng `Idempotency-Key`. |
| **Lộ bí mật hoặc PII qua stack trace / log lỗi khi triển khai mới** | Cao | Kích hoạt Spring Boot error sanitizer, cấm `server.error.include-stacktrace=always`, áp dụng Logback PII masking filter và kiểm thử tự động trong CI. |
| **Người dùng public gặp phiền toái nếu Bot Protection quá gắt** | Trung bình | Cho phép PO chọn giữa Altcha/Turnstile qua `PO-R2-03`; ưu tiên cơ chế ẩn ít ma sát cho công nhân nộp `F03` trên di động. |

---

## 8. Implementation Guidance

1. **Caddy Edge Config:** Bật TLS 1.3, HSTS, chặn path `/internal/**` (`respond /internal/* 403`), gắn security headers mặc định, áp dụng rate limit sơ cấp trước khi chuyển tiếp vào Spring Boot.
2. **Spring Security Dual Filter Chain:**
   - Chain 1 (`/api/v1/cms/**`): `SessionCreationPolicy.IF_REQUIRED`, pre-login dùng stateless `CookieCsrfTokenRepository` + `Origin` + `Sec-Fetch-Site: same-origin` (không tạo `SPRING_SESSION` cho request ẩn danh), sau khi đăng nhập chuyển sang `HttpSessionCsrfTokenRepository` + Spring Session JDBC (`__Host-mdv_admin`), yêu cầu `ROLE_ADMIN_MFA_VERIFIED` cho mọi route trừ `/cms/session/**`.
   - Chain 2 (`/api/v1/public/**`): Stateless (không tạo HTTP Session, không gắn cookie cho người dùng public!), áp dụng rate limit + `BotVerificationPort` cho `POST /forms/**`.
3. **Apache Tika + ClamAV Integration:** Sử dụng `Tika().detect(inputStream)` đọc magic bytes trước khi lưu Quarantine, sau đó gọi `clamd` qua `INSTREAM` TCP/Unix socket trên mạng Docker nội bộ với timeout cấu hình (ví dụ `5s`).
4. **Kiểm tra bảo mật định kỳ:** Thiết lập OWASP ZAP / Spring Security test suite cho các ca `401`, `403` (thiếu CSRF / sai Origin / chưa qua MFA), IDOR, Path Traversal, EICAR test file cho ClamAV, và CSV formula injection.

---

## 9. Acceptance Criteria

| Mã nghiệm thu | Tiêu chí kiểm chứng Bảo mật & Quyền riêng tư |
|---|---|
| `AC-15` | Gửi tệp sai magic-byte (ví dụ `.exe` đổi tên `.pdf`) bị từ chối `415`/`422`; gửi tệp chứa chuỗi thử nghiệm EICAR bị ClamAV chặn `422` và không lưu vào Private Storage hay DB; vượt quá 3 tệp / `5,000,000` bytes / `15,000,000` bytes tổng bị chặn `413`. |
| `AC-16` | Truy cập `/api/v1/cms/**` khi chưa MFA trả `401`/`403`; thiếu `X-CSRF-TOKEN` hoặc sai `Origin` trả `403`; cookie mang đầy đủ `__Host-mdv_admin; HttpOnly; Secure; SameSite=Lax; Path=/`; tải tệp private trả `Cache-Control: private, no-store` và ghi `audit_event`. |
| `AC-18` | Analytics và `audit_event` không ghi nhận SĐT, email, tên thật, hay payload cá nhân; kiểm tra log mẫu không có PII. |
| `HD-03`, `MDV2-SEC-01` | Zero secrets/PII trong repo Git; các quyết định mở `PO-R2-01..03`, `PO-MEDIA-01..02` (Issue #63) có checklist bàn giao riêng chờ PO ký duyệt. |

---

## 10. References

1. [Public/Private Boundaries](../../governance/privacy-boundaries.md)
2. [Master Requirements (`MDV2-REQ-01`)](../../requirements/master-requirements.md)
3. [Requirements Register (`MDV2-REQ-REG`)](../../requirements/requirements-register.md)
4. [Acceptance Baseline (`MDV2-AC-01`)](../../acceptance/acceptance-baseline.md)
5. [Decision and Change Register (`MDV2-DEC-01`)](../../decisions/decision-log.md)
6. Prototype source references: [`src/sharedformvalidation.ts`](../../../src/sharedformvalidation.ts), [`src/AttachmentPicker.tsx`](../../../src/AttachmentPicker.tsx), [`src/admin-demo-data.ts`](../../../src/admin-demo-data.ts), [`src/admin-demo/MediaPanel.tsx`](../../../src/admin-demo/MediaPanel.tsx)
7. Tài liệu liên kết trong bộ `S3-PRE-02`: [09 — Database Architecture and ERD](./09-database-architecture-and-erd.md), [10 — API Architecture and Contracts](./10-api-architecture-and-contracts.md), [12 — Integration and Async Architecture](./12-integration-and-async-architecture.md), [13 — End-to-End System Flows](./13-end-to-end-system-flows.md)
