export type PiiProvenance = "SYNTHETIC_DEMO" | "REDACTED_SUBMISSION" | "ERASED_RECORD";

export type PiiAvailability = "AVAILABLE_SYNTHETIC" | "MASKED_ONLY" | "ERASED" | "UNAVAILABLE";

export type SimulatedRole = "SUPER_ADMIN" | "MANAGER" | "STAFF" | "VIEWER";

export type PiiPermission =
    | "PII_VIEW"
    | "PII_COPY"
    | "PII_EXPORT"
    | "PII_SYNC"
    | "PII_AUDIT_VIEW"
    | "PII_ERASE";

export type PiiAuditAction =
    | "PII_REVEAL_PHONE"
    | "PII_REVEAL_EMAIL"
    | "PII_COPY"
    | "PII_EXPORT_MASKED"
    | "PII_EXPORT_FULL"
    | "PII_SYNC"
    | "PII_ACCESS_DENIED"
    | "PII_ERASE";

export const MASKED_ONLY_DEMO_MESSAGE = "Dữ liệu gốc không được lưu trong môi trường demo.";

export const SIMULATED_ROLE_ORDER: readonly SimulatedRole[] = ["SUPER_ADMIN", "MANAGER", "STAFF", "VIEWER"];

export const ROLE_LABELS: Record<SimulatedRole, string> = {
    SUPER_ADMIN: "Super Admin (Mô phỏng — Toàn quyền PII)",
    MANAGER: "Manager (Mô phỏng — Xem, sao chép, xuất & kiểm toán)",
    STAFF: "Staff (Mô phỏng — Xem & sao chép PII mẫu)",
    VIEWER: "Viewer (Mô phỏng — Chỉ xem dữ liệu đã che)",
};

export const ROLE_SHORT_LABELS: Record<SimulatedRole, string> = {
    SUPER_ADMIN: "Super Admin",
    MANAGER: "Manager",
    STAFF: "Staff",
    VIEWER: "Viewer",
};

export const ROLE_PERMISSIONS: Record<SimulatedRole, readonly PiiPermission[]> = {
    SUPER_ADMIN: ["PII_VIEW", "PII_COPY", "PII_EXPORT", "PII_SYNC", "PII_AUDIT_VIEW", "PII_ERASE"],
    MANAGER: ["PII_VIEW", "PII_COPY", "PII_EXPORT", "PII_SYNC", "PII_AUDIT_VIEW"],
    STAFF: ["PII_VIEW", "PII_COPY"],
    VIEWER: [],
};

export const PROVENANCE_LABELS: Record<PiiProvenance, string> = {
    SYNTHETIC_DEMO: "Dữ liệu tổng hợp (Demo)",
    REDACTED_SUBMISSION: "Dữ liệu công khai đã che",
    ERASED_RECORD: "Đã ẩn danh hóa",
};

export const AVAILABILITY_LABELS: Record<PiiAvailability, string> = {
    AVAILABLE_SYNTHETIC: "Có bản tổng hợp an toàn",
    MASKED_ONLY: "Chỉ có bản che một phần",
    ERASED: "Đã xóa PII",
    UNAVAILABLE: "Không cung cấp",
};

export function isSimulatedRole(value: unknown): value is SimulatedRole {
    return value === "SUPER_ADMIN" || value === "MANAGER" || value === "STAFF" || value === "VIEWER";
}

export function hasPiiPermission(role: SimulatedRole, permission: PiiPermission): boolean {
    return ROLE_PERMISSIONS[role].includes(permission);
}

const MASKED_PHONE_RE = /^\+84 ••• ••• \d{3}$/;
const MASKED_EMAIL_RE = /^[^@\s]\*\*\*@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/i;
const RAW_PHONE_IN_TEXT_RE = /(?<!\d)(?:\+84|0)(?:[\s.\-()]*\d){8,10}(?!\d)/g;
const RAW_EMAIL_IN_TEXT_RE = /\b[A-Za-z0-9._%+-]{1,64}@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g;

export function maskPhoneForStorage(raw: unknown): string {
    if (typeof raw !== "string") return "+84 ••• ••• 000";
    const trimmed = raw.trim();
    if (trimmed === "ERASED") return "ERASED";
    if (MASKED_PHONE_RE.test(trimmed)) return trimmed;
    const tail3 = trimmed.replace(/\D/g, "").slice(-3) || "000";
    return `+84 ••• ••• ${tail3}`;
}

export function maskEmailForStorage(raw: unknown): string | null {
    if (typeof raw !== "string") return null;
    const trimmed = raw.replace(/[\u0000-\u001F\u007F]/g, " ").trim().slice(0, 120);
    if (!trimmed) return null;
    if (MASKED_EMAIL_RE.test(trimmed)) return trimmed;
    const at = trimmed.indexOf("@");
    if (at <= 0 || at === trimmed.length - 1) return null;
    const domain = trimmed.slice(at + 1).replace(/[^A-Za-z0-9.-]/g, "");
    if (!domain.includes(".")) return null;
    return `${trimmed[0]}***@${domain}`;
}

/**
 * Formats a synthetic phone into local Vietnamese zero-prefixed representation ("0900000013")
 * kept strictly as a string so Excel/CSV never drops leading zeroes.
 */
export function formatPhoneLocalPreserveZero(raw: string): string {
    const digits = raw.replace(/\D/g, "");
    if (!digits) return "";
    if (digits.startsWith("84") && digits.length >= 10) {
        return `0${digits.slice(2)}`;
    }
    if (digits.startsWith("0")) {
        return digits;
    }
    return `0${digits}`;
}

export function redactFreeTextPii(raw: string): string {
    return String(raw || "")
        .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, " ")
        .replace(RAW_PHONE_IN_TEXT_RE, "[PHONE-REDACTED]")
        .replace(RAW_EMAIL_IN_TEXT_RE, (match) => (MASKED_EMAIL_RE.test(match) ? match : "[EMAIL-REDACTED]"))
        .replace(/\b\d{9,12}\b/g, "[ID-REDACTED]");
}

/**
 * Ensures structured PII audit log entries never leak raw phone numbers, email addresses,
 * or 9-12 digit personal IDs.
 */
export function stripPiiFromAuditDetail(raw: string): string {
    return redactFreeTextPii(raw)
        .replace(/\s+/g, " ")
        .trim()
        .slice(0, 220);
}
