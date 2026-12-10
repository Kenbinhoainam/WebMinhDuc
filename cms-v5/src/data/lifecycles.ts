export type FormCode = "F01" | "F02" | "F03" | "F04" | "F05" | "F06";

export type BadgeDotTone = "brand" | "warning" | "gray" | "success" | "error";

export type DepartmentTag =
    | "BUSINESS_DEV"
    | "RECRUITMENT"
    | "HR"
    | "ADMISSIONS"
    | "MARKETING"
    | "OPERATIONS"
    | "UNASSIGNED";

export type ExportHoldState = "NONE" | "DUPLICATE_REVIEW" | "MERGED_SKIP";

export type CloseReason =
    | "COMPLETED"
    | "HIRED"
    | "NOT_SUITABLE"
    | "SPAM"
    | "UNREACHABLE"
    | "CLIENT_CANCELLED"
    | "APPLICANT_DECLINED"
    | "APPLICANT_WITHDRAWN"
    | "INELIGIBLE"
    | "OTHER";

export interface LifecycleStatusMeta {
    code: string;
    label: string;
    category: "INITIAL" | "ACTIVE" | "TERMINAL_SUCCESS" | "TERMINAL_CLOSED" | "SYSTEM_TERMINAL" | "LEGACY";
    badgeTone: BadgeDotTone;
    isOpen: boolean;
    isLegacyOnly?: boolean;
    isTerminal?: boolean;
}

export interface TransitionRule {
    to: string;
    requiresNote?: boolean;
    requiresCloseReason?: boolean;
    allowedCloseReasons?: CloseReason[];
    labelHint?: string;
}

export interface FormMeta {
    code: FormCode;
    shortLabel: string;
    fullLabel: string;
    defaultDepartment: DepartmentTag;
    agingThresholdHours: { greenMax: number; warnMax: number };
}

export const FORM_META: Record<FormCode, FormMeta> = {
    F01: {
        code: "F01",
        shortLabel: "Doanh nghiệp",
        fullLabel: "Nhu cầu nhân lực doanh nghiệp",
        defaultDepartment: "BUSINESS_DEV",
        agingThresholdHours: { greenMax: 4, warnMax: 24 },
    },
    F02: {
        code: "F02",
        shortLabel: "Liên hệ",
        fullLabel: "Liên hệ & hợp tác chung",
        defaultDepartment: "OPERATIONS",
        agingThresholdHours: { greenMax: 24, warnMax: 48 },
    },
    F03: {
        code: "F03",
        shortLabel: "Ứng tuyển",
        fullLabel: "Ứng tuyển việc làm nhà máy",
        defaultDepartment: "RECRUITMENT",
        agingThresholdHours: { greenMax: 4, warnMax: 24 },
    },
    F04: {
        code: "F04",
        shortLabel: "Nội bộ",
        fullLabel: "Tuyển dụng nội bộ",
        defaultDepartment: "HR",
        agingThresholdHours: { greenMax: 24, warnMax: 72 },
    },
    F05: {
        code: "F05",
        shortLabel: "Tư vấn",
        fullLabel: "Tư vấn lộ trình nghề",
        defaultDepartment: "ADMISSIONS",
        agingThresholdHours: { greenMax: 4, warnMax: 24 },
    },
    F06: {
        code: "F06",
        shortLabel: "Tuyển sinh",
        fullLabel: "Hồ sơ tuyển sinh đào tạo nghề",
        defaultDepartment: "ADMISSIONS",
        agingThresholdHours: { greenMax: 24, warnMax: 72 },
    },
};

export const FORM_ORDER: FormCode[] = ["F01", "F02", "F03", "F04", "F05", "F06"];

export const CLOSE_REASON_LABELS: Record<CloseReason, string> = {
    COMPLETED: "Hoàn tất",
    HIRED: "Đã tuyển",
    NOT_SUITABLE: "Chưa phù hợp",
    SPAM: "Tin rác / Không hợp lệ",
    UNREACHABLE: "Không liên lạc được",
    CLIENT_CANCELLED: "Doanh nghiệp tạm hoãn / hủy",
    APPLICANT_DECLINED: "Ứng viên từ chối",
    APPLICANT_WITHDRAWN: "Ứng viên rút hồ sơ",
    INELIGIBLE: "Chưa đủ điều kiện xét tuyển",
    OTHER: "Lý do khác",
};

export const DEPARTMENT_LABELS: Record<DepartmentTag, string> = {
    BUSINESS_DEV: "Kinh doanh",
    RECRUITMENT: "Tuyển dụng",
    HR: "Nhân sự",
    ADMISSIONS: "Tuyển sinh",
    MARKETING: "Marketing",
    OPERATIONS: "Vận hành",
    UNASSIGNED: "Chưa phân nhóm",
};

export const LIFECYCLE_STATUSES: Record<FormCode, Record<string, LifecycleStatusMeta>> = {
    F01: {
        NEW: { code: "NEW", label: "Mới", category: "INITIAL", badgeTone: "brand", isOpen: true },
        IN_PROGRESS: { code: "IN_PROGRESS", label: "Đang xử lý (P1 kế thừa)", category: "LEGACY", badgeTone: "warning", isOpen: true, isLegacyOnly: true },
        CONTACTED: { code: "CONTACTED", label: "Đã liên hệ", category: "ACTIVE", badgeTone: "warning", isOpen: true },
        CLARIFYING: { code: "CLARIFYING", label: "Đang làm rõ nhu cầu", category: "ACTIVE", badgeTone: "warning", isOpen: true },
        QUOTED: { code: "QUOTED", label: "Đã gửi phương án / báo giá", category: "ACTIVE", badgeTone: "gray", isOpen: true },
        COMPLETED: { code: "COMPLETED", label: "Hoàn tất", category: "TERMINAL_SUCCESS", badgeTone: "success", isOpen: false, isTerminal: true },
        CANCELLED: { code: "CANCELLED", label: "Không tiếp tục", category: "TERMINAL_CLOSED", badgeTone: "error", isOpen: false, isTerminal: true },
        CLOSED: { code: "CLOSED", label: "Đã đóng (P1 kế thừa)", category: "LEGACY", badgeTone: "gray", isOpen: false, isLegacyOnly: true, isTerminal: true },
    },
    F02: {
        NEW: { code: "NEW", label: "Mới", category: "INITIAL", badgeTone: "brand", isOpen: true },
        IN_PROGRESS: { code: "IN_PROGRESS", label: "Đang xử lý", category: "ACTIVE", badgeTone: "warning", isOpen: true },
        COMPLETED: { code: "COMPLETED", label: "Đã hoàn tất", category: "TERMINAL_SUCCESS", badgeTone: "success", isOpen: false, isTerminal: true },
        CANCELLED: { code: "CANCELLED", label: "Không tiếp tục", category: "TERMINAL_CLOSED", badgeTone: "error", isOpen: false, isTerminal: true },
    },
    F03: {
        NEW: { code: "NEW", label: "Mới", category: "INITIAL", badgeTone: "brand", isOpen: true },
        CONTACTED: { code: "CONTACTED", label: "Đã liên hệ", category: "ACTIVE", badgeTone: "warning", isOpen: true },
        INTERVIEW_SCHEDULED: { code: "INTERVIEW_SCHEDULED", label: "Hẹn phỏng vấn", category: "ACTIVE", badgeTone: "gray", isOpen: true },
        HIRED: { code: "HIRED", label: "Đã đi làm", category: "TERMINAL_SUCCESS", badgeTone: "success", isOpen: false, isTerminal: true },
        NOT_SUITABLE: { code: "NOT_SUITABLE", label: "Không phù hợp", category: "TERMINAL_CLOSED", badgeTone: "error", isOpen: false, isTerminal: true },
        UNREACHABLE: { code: "UNREACHABLE", label: "Không liên lạc được", category: "TERMINAL_CLOSED", badgeTone: "error", isOpen: false, isTerminal: true },
        WITHDRAWN: { code: "WITHDRAWN", label: "Ứng viên rút", category: "TERMINAL_CLOSED", badgeTone: "gray", isOpen: false, isTerminal: true },
        MERGED: { code: "MERGED", label: "Đã gộp", category: "SYSTEM_TERMINAL", badgeTone: "gray", isOpen: false, isTerminal: true },
    },
    F04: {
        NEW: { code: "NEW", label: "Mới", category: "INITIAL", badgeTone: "brand", isOpen: true },
        SCREENING: { code: "SCREENING", label: "Sàng lọc", category: "ACTIVE", badgeTone: "warning", isOpen: true },
        INTERVIEW: { code: "INTERVIEW", label: "Phỏng vấn", category: "ACTIVE", badgeTone: "gray", isOpen: true },
        HIRED: { code: "HIRED", label: "Đã nhận việc", category: "TERMINAL_SUCCESS", badgeTone: "success", isOpen: false, isTerminal: true },
        REJECTED: { code: "REJECTED", label: "Không đạt", category: "TERMINAL_CLOSED", badgeTone: "error", isOpen: false, isTerminal: true },
        WITHDRAWN: { code: "WITHDRAWN", label: "Ứng viên rút", category: "TERMINAL_CLOSED", badgeTone: "gray", isOpen: false, isTerminal: true },
    },
    F05: {
        NEW: { code: "NEW", label: "Mới", category: "INITIAL", badgeTone: "brand", isOpen: true },
        CONTACTED: { code: "CONTACTED", label: "Đã liên hệ", category: "ACTIVE", badgeTone: "warning", isOpen: true },
        CONSULTED: { code: "CONSULTED", label: "Đã tư vấn", category: "ACTIVE", badgeTone: "gray", isOpen: true },
        COMPLETED: { code: "COMPLETED", label: "Hoàn tất", category: "TERMINAL_SUCCESS", badgeTone: "success", isOpen: false, isTerminal: true },
        CANCELLED: { code: "CANCELLED", label: "Không tiếp tục", category: "TERMINAL_CLOSED", badgeTone: "error", isOpen: false, isTerminal: true },
    },
    F06: {
        NEW: { code: "NEW", label: "Mới", category: "INITIAL", badgeTone: "brand", isOpen: true },
        REVIEWING: { code: "REVIEWING", label: "Đang kiểm tra", category: "ACTIVE", badgeTone: "warning", isOpen: true },
        SUPPLEMENT_REQUIRED: { code: "SUPPLEMENT_REQUIRED", label: "Cần bổ sung", category: "ACTIVE", badgeTone: "warning", isOpen: true },
        TRANSFERRED_TO_PARTNER: { code: "TRANSFERRED_TO_PARTNER", label: "Đã chuyển đơn vị liên kết", category: "ACTIVE", badgeTone: "gray", isOpen: true },
        COMPLETED: { code: "COMPLETED", label: "Hoàn tất", category: "TERMINAL_SUCCESS", badgeTone: "success", isOpen: false, isTerminal: true },
        CANCELLED: { code: "CANCELLED", label: "Không tiếp tục", category: "TERMINAL_CLOSED", badgeTone: "error", isOpen: false, isTerminal: true },
    },
};

const F01_CLOSE: CloseReason[] = ["NOT_SUITABLE", "SPAM", "UNREACHABLE", "CLIENT_CANCELLED"];
const F02_CLOSE: CloseReason[] = ["SPAM", "UNREACHABLE", "OTHER"];
const F05_CLOSE: CloseReason[] = ["NOT_SUITABLE", "UNREACHABLE", "SPAM", "APPLICANT_DECLINED"];
const F06_CLOSE: CloseReason[] = ["INELIGIBLE", "UNREACHABLE", "SPAM", "APPLICANT_WITHDRAWN"];

export const ALLOWED_TRANSITIONS: Record<FormCode, Record<string, TransitionRule[]>> = {
    F01: {
        NEW: [
            { to: "CONTACTED" },
            { to: "CANCELLED", requiresCloseReason: true, allowedCloseReasons: F01_CLOSE },
        ],
        IN_PROGRESS: [
            { to: "CONTACTED" },
            { to: "CLARIFYING" },
            { to: "QUOTED" },
            { to: "COMPLETED", requiresNote: true },
            { to: "CANCELLED", requiresCloseReason: true, allowedCloseReasons: F01_CLOSE },
        ],
        CONTACTED: [
            { to: "CLARIFYING" },
            { to: "QUOTED" },
            { to: "COMPLETED", requiresNote: true },
            { to: "CANCELLED", requiresCloseReason: true, allowedCloseReasons: F01_CLOSE },
        ],
        CLARIFYING: [
            { to: "QUOTED" },
            { to: "COMPLETED", requiresNote: true },
            { to: "CANCELLED", requiresCloseReason: true, allowedCloseReasons: F01_CLOSE },
        ],
        QUOTED: [
            { to: "COMPLETED", requiresNote: true },
            { to: "CANCELLED", requiresCloseReason: true, allowedCloseReasons: F01_CLOSE },
        ],
        COMPLETED: [{ to: "CLARIFYING", requiresNote: true, labelHint: "Mở lại hồ sơ (bắt buộc ghi chú)" }],
        CANCELLED: [{ to: "CONTACTED", requiresNote: true, labelHint: "Mở lại hồ sơ (bắt buộc ghi chú)" }],
        CLOSED: [
            { to: "COMPLETED", requiresNote: true, labelHint: "Phân loại lại P1 (bắt buộc ghi chú)" },
            { to: "CANCELLED", requiresCloseReason: true, allowedCloseReasons: F01_CLOSE, labelHint: "Phân loại lại P1 (bắt buộc lý do)" },
            { to: "CONTACTED", requiresNote: true, labelHint: "Mở lại hồ sơ P1 (bắt buộc ghi chú)" },
        ],
    },
    F02: {
        NEW: [
            { to: "IN_PROGRESS" },
            { to: "COMPLETED", requiresNote: true },
            { to: "CANCELLED", requiresCloseReason: true, allowedCloseReasons: F02_CLOSE },
        ],
        IN_PROGRESS: [
            { to: "COMPLETED", requiresNote: true },
            { to: "CANCELLED", requiresCloseReason: true, allowedCloseReasons: F02_CLOSE },
        ],
        COMPLETED: [{ to: "IN_PROGRESS", requiresNote: true, labelHint: "Mở lại hồ sơ" }],
        CANCELLED: [{ to: "IN_PROGRESS", requiresNote: true, labelHint: "Mở lại hồ sơ" }],
    },
    F03: {
        NEW: [
            { to: "CONTACTED" },
            { to: "INTERVIEW_SCHEDULED" },
            { to: "HIRED", requiresNote: true },
            { to: "NOT_SUITABLE" },
            { to: "UNREACHABLE" },
            { to: "WITHDRAWN" },
        ],
        CONTACTED: [
            { to: "INTERVIEW_SCHEDULED" },
            { to: "HIRED", requiresNote: true },
            { to: "NOT_SUITABLE" },
            { to: "UNREACHABLE" },
            { to: "WITHDRAWN" },
        ],
        INTERVIEW_SCHEDULED: [
            { to: "HIRED", requiresNote: true },
            { to: "NOT_SUITABLE" },
            { to: "UNREACHABLE" },
            { to: "WITHDRAWN" },
        ],
        HIRED: [{ to: "CONTACTED", requiresNote: true, labelHint: "Mở lại hồ sơ" }],
        NOT_SUITABLE: [{ to: "CONTACTED", requiresNote: true, labelHint: "Mở lại hồ sơ" }],
        UNREACHABLE: [{ to: "CONTACTED", requiresNote: true, labelHint: "Mở lại hồ sơ" }],
        WITHDRAWN: [{ to: "CONTACTED", requiresNote: true, labelHint: "Mở lại hồ sơ" }],
        MERGED: [],
    },
    F04: {
        NEW: [
            { to: "SCREENING" },
            { to: "INTERVIEW" },
            { to: "REJECTED", requiresNote: true },
            { to: "WITHDRAWN" },
        ],
        SCREENING: [
            { to: "INTERVIEW" },
            { to: "HIRED", requiresNote: true },
            { to: "REJECTED", requiresNote: true },
            { to: "WITHDRAWN" },
        ],
        INTERVIEW: [
            { to: "HIRED", requiresNote: true },
            { to: "REJECTED", requiresNote: true },
            { to: "WITHDRAWN" },
        ],
        HIRED: [{ to: "SCREENING", requiresNote: true, labelHint: "Mở lại hồ sơ" }],
        REJECTED: [{ to: "SCREENING", requiresNote: true, labelHint: "Mở lại hồ sơ" }],
        WITHDRAWN: [{ to: "SCREENING", requiresNote: true, labelHint: "Mở lại hồ sơ" }],
    },
    F05: {
        NEW: [
            { to: "CONTACTED" },
            { to: "CANCELLED", requiresCloseReason: true, allowedCloseReasons: F05_CLOSE },
        ],
        CONTACTED: [
            { to: "CONSULTED" },
            { to: "COMPLETED", requiresNote: true },
            { to: "CANCELLED", requiresCloseReason: true, allowedCloseReasons: F05_CLOSE },
        ],
        CONSULTED: [
            { to: "COMPLETED", requiresNote: true },
            { to: "CANCELLED", requiresCloseReason: true, allowedCloseReasons: F05_CLOSE },
        ],
        COMPLETED: [{ to: "CONTACTED", requiresNote: true, labelHint: "Mở lại hồ sơ" }],
        CANCELLED: [{ to: "CONTACTED", requiresNote: true, labelHint: "Mở lại hồ sơ" }],
    },
    F06: {
        NEW: [
            { to: "REVIEWING" },
            { to: "CANCELLED", requiresCloseReason: true, allowedCloseReasons: F06_CLOSE },
        ],
        REVIEWING: [
            { to: "SUPPLEMENT_REQUIRED", requiresNote: true },
            { to: "TRANSFERRED_TO_PARTNER", requiresNote: true },
            { to: "COMPLETED", requiresNote: true },
            { to: "CANCELLED", requiresCloseReason: true, allowedCloseReasons: F06_CLOSE },
        ],
        SUPPLEMENT_REQUIRED: [
            { to: "REVIEWING" },
            { to: "TRANSFERRED_TO_PARTNER", requiresNote: true },
            { to: "COMPLETED", requiresNote: true },
            { to: "CANCELLED", requiresCloseReason: true, allowedCloseReasons: F06_CLOSE },
        ],
        TRANSFERRED_TO_PARTNER: [
            { to: "COMPLETED", requiresNote: true },
            { to: "CANCELLED", requiresCloseReason: true, allowedCloseReasons: F06_CLOSE },
        ],
        COMPLETED: [{ to: "REVIEWING", requiresNote: true, labelHint: "Mở lại hồ sơ" }],
        CANCELLED: [{ to: "REVIEWING", requiresNote: true, labelHint: "Mở lại hồ sơ" }],
    },
};

export function isValidStatusForForm(formCode: FormCode, status: string): boolean {
    return Boolean(LIFECYCLE_STATUSES[formCode]?.[status]);
}

export function getStatusMeta(formCode: FormCode, status: string): LifecycleStatusMeta {
    return (
        LIFECYCLE_STATUSES[formCode]?.[status] ?? {
            code: status,
            label: status,
            category: "ACTIVE",
            badgeTone: "gray",
            isOpen: true,
        }
    );
}

export function getAllowedTransitions(formCode: FormCode, currentStatus: string): TransitionRule[] {
    return ALLOWED_TRANSITIONS[formCode]?.[currentStatus] ?? [];
}

export function getFilterableStatuses(formCode: FormCode): LifecycleStatusMeta[] {
    return Object.values(LIFECYCLE_STATUSES[formCode]);
}
