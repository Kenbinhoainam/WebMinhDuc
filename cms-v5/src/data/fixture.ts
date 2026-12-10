import { SYNTHETIC_FIXTURE_ANCHOR } from "./clock";
import { cmsAsset } from "@/utils/asset";
import { computeArticleContentFingerprint } from "./editorialFingerprint";
import {
    DEPARTMENT_LABELS,
    FORM_META,
    type CloseReason,
    type DepartmentTag,
    type ExportHoldState,
    type FormCode,
    isValidStatusForForm,
} from "./lifecycles";

export type LocaleCode = "vi" | "en" | "zh-Hans" | "ko" | "ja";

export const LOCALE_ORDER: LocaleCode[] = ["vi", "en", "zh-Hans", "ko", "ja"];

export const LOCALE_META: Record<LocaleCode, { code: LocaleCode; short: string; label: string; langAttr: string }> = {
    vi: { code: "vi", short: "VI", label: "Tiếng Việt", langAttr: "vi" },
    en: { code: "en", short: "EN", label: "Tiếng Anh", langAttr: "en" },
    "zh-Hans": { code: "zh-Hans", short: "ZH", label: "Tiếng Trung (Giản thể)", langAttr: "zh-Hans" },
    ko: { code: "ko", short: "KO", label: "Tiếng Hàn", langAttr: "ko" },
    ja: { code: "ja", short: "JA", label: "Tiếng Nhật", langAttr: "ja" },
};

export interface AdminUser {
    id: string;
    name: string;
    initials: string;
    email: string;
    mfaEnabled: boolean;
    lastSignIn: string;
    status: "ACTIVE" | "INVITED";
    emailNotifications: boolean;
}

export const ADMIN_USERS: AdminUser[] = [
    {
        id: "admin-vy",
        name: "Thảo Vy",
        initials: "TV",
        email: "thaovy@minhduc.example",
        mfaEnabled: true,
        lastSignIn: "04/12/2026 08:15",
        status: "ACTIVE",
        emailNotifications: true,
    },
    {
        id: "admin-nam",
        name: "Hoàng Nam",
        initials: "HN",
        email: "hoangnam@minhduc.example",
        mfaEnabled: true,
        lastSignIn: "03/12/2026 17:42",
        status: "ACTIVE",
        emailNotifications: true,
    },
    {
        id: "admin-anh",
        name: "Minh Anh",
        initials: "MA",
        email: "minhanh@minhduc.example",
        mfaEnabled: true,
        lastSignIn: "02/12/2026 15:10",
        status: "ACTIVE",
        emailNotifications: false,
    },
];

export const CURRENT_ADMIN = ADMIN_USERS[0];

export interface LeadAttachment {
    id: string;
    name: string;
    sizeBytes: number;
    mimeType: string;
    scanStatus: "CLEAN";
}

export interface LeadHistoryEntry {
    id: string;
    kind: "CREATED" | "STATUS_CHANGED" | "ASSIGNED" | "NOTE_ADDED" | "DUPLICATE_FLAGGED" | "MERGED" | "ERASED";
    time: string;
    actor: string;
    summary: string;
}

export interface LeadRecord {
    id: string;
    referenceCode: string;
    initials: string;
    formCode: FormCode;
    week: 1 | 2 | 3 | 4;
    contactName: string;
    phoneE164: string;
    email: string | null;
    company: string;
    context: string;
    jobCode?: string;
    programCode?: string;
    status: string;
    closeReason: CloseReason | null;
    assigneeId: string | null;
    departmentTag: DepartmentTag;
    receivedAt: string;
    receivedDisplay: string;
    agingHours: number;
    responseHours: number;
    exportHold: ExportHoldState;
    duplicateGroupId?: string;
    mergedIntoRef?: string;
    relatedLeadRefs: string[];
    isLegacyMigrated?: boolean;
    erasedAt: string | null;
    version: number;
    sourcePath: string;
    note: string;
    attachments: LeadAttachment[];
    history: LeadHistoryEntry[];
}

export interface DuplicateGroup {
    id: string;
    jobCode: string;
    jobTitle: string;
    phoneE164: string;
    leadRefs: string[];
    reviewStatus: "PENDING_REVIEW" | "RESOLVED";
    survivorRef?: string;
    resolution?: "MERGED" | "KEPT_SEPARATE";
}

export type JobStatus = "ACTIVE" | "SCHEDULED" | "EXPIRED" | "DRAFT" | "CLOSED";

export interface JobRecord {
    id: string;
    code: string;
    title: string;
    perk: string;
    park: string;
    shift: string;
    category: string;
    positions: number;
    deadline: string;
    daysUntilExpiry: number;
    status: JobStatus;
    applicants: number;
    summary: string;
    requirements: string[];
    scheduledAt?: string;
}

export type TranslationWorkflowStatus =
    | "MISSING"
    | "DRAFT"
    | "IN_REVIEW"
    | "APPROVED"
    | "SCHEDULED"
    | "PUBLISHED"
    | "STALE"
    | "ARCHIVED";

export type EditorialBlockType = "paragraph" | "heading" | "quote" | "list" | "image" | "divider" | "callout";

export interface EditorialBlock {
    id: string;
    type: EditorialBlockType;
    level?: 2 | 3;
    ordered?: boolean;
    text?: string;
    items?: string[];
    assetId?: string;
    src?: string;
    alt?: string;
    caption?: string;
    displaySize?: "STANDARD" | "WIDE";
    tone?: "INFO" | "NOTE" | "WARNING";
}

export interface ArticleRevision {
    id: string;
    version: number;
    createdAt: string;
    author: string;
    summary: string;
    title: string;
    sapo: string;
    blocks: EditorialBlock[];
    seoTitle?: string;
    seoDescription?: string;
    coverAssetId?: string | null;
    ogMode?: "MANUAL" | "AUTO_TEMPLATE";
    ogTemplateCode?:
        | "NEWS_CORPORATE"
        | "NEWS_LABOR"
        | "EVENT_HIGHLIGHT"
        | "SERVICE_NAVY"
        | "JOB_URGENT"
        | "PAGE_BRAND";
    ogAssetId?: string | null;
    authorDisplay?: string;
    contentHash?: string;
    triggerKind?: "PUBLISH" | "SCHEDULE" | "MANUAL_CHECKPOINT" | "PRE_RESTORE" | "INITIAL";
}

export interface PublishedSnapshotTranslation {
    title: string;
    sapo: string;
    body: string;
    seoTitle: string;
    seoDesc: string;
    updatedAt: string;
    sourceVersion: number;
    sourceContentHash?: string;
}

export interface PublishedArticleSnapshot {
    slug?: string;
    title: string;
    sapo: string;
    blocks: EditorialBlock[];
    seoTitle: string;
    seoDescription: string;
    coverAssetId?: string | null;
    coverAlt?: string;
    ogMode?: "MANUAL" | "AUTO_TEMPLATE";
    ogTemplateCode?:
        | "NEWS_CORPORATE"
        | "NEWS_LABOR"
        | "EVENT_HIGHLIGHT"
        | "SERVICE_NAVY"
        | "JOB_URGENT"
        | "PAGE_BRAND";
    ogAssetId?: string | null;
    authorDisplay?: string;
    categoryId?: "LABOR_NEWS" | "CORPORATE_ACTIVITIES";
    categoryLabel?: string;
    tags?: string[];
    isFeatured?: boolean;
    approvedTranslations?: Partial<Record<Exclude<LocaleCode, "vi">, PublishedSnapshotTranslation>>;
    version: number;
    sourceVersion?: number;
    sourceContentHash?: string;
    publishedAt: string;
}

export interface ArticleRecord {
    id: string;
    slug: string;
    isSlugLocked: boolean;
    title: string;
    sapo: string;
    categoryId: "LABOR_NEWS" | "CORPORATE_ACTIVITIES";
    categoryLabel: string;
    tags: string[];
    audienceScope: "B2B" | "B2C" | "BOTH";
    isFeatured: boolean;
    coverAssetId: string | null;
    authorId: string;
    authorDisplay: string;
    status: "DRAFT" | "IN_REVIEW" | "APPROVED" | "SCHEDULED" | "PUBLISHED" | "ARCHIVED";
    updatedAt: string;
    scheduledAt: string | null;
    approvedBy?: string | null;
    approvedAt?: string | null;
    approvedContentHash?: string | null;
    approvedRevisionVersion?: number | null;
    hasUnpublishedChanges?: boolean;
    publishedSnapshot?: PublishedArticleSnapshot | null;
    seoTitle: string;
    seoDescription: string;
    ogMode: "MANUAL" | "AUTO_TEMPLATE";
    ogTemplateCode:
        | "NEWS_CORPORATE"
        | "NEWS_LABOR"
        | "EVENT_HIGHLIGHT"
        | "SERVICE_NAVY"
        | "JOB_URGENT"
        | "PAGE_BRAND";
    ogAssetId: string | null;
    relatedArticleIds: string[];
    locales: Record<LocaleCode, TranslationWorkflowStatus>;
    blocks: EditorialBlock[];
    revisions: ArticleRevision[];
}

export interface MediaAsset {
    id: string;
    filename: string;
    src: string;
    width: number;
    height: number;
    sizeBytes: number;
    originType: "COMPANY" | "ILLUSTRATION" | "AI_CONCEPT";
    usageStatus: "APPROVED" | "PENDING_RIGHTS";
    defaultAlt: string;
    defaultCaption: string;
    usedIn: string[];
    uploadedAt: string;
}

export interface TranslationItem {
    id: string;
    entityType: "ARTICLE" | "PAGE" | "SERVICE" | "JOB";
    entityCode: string;
    titleVi: string;
    sourceUpdatedAt: string;
    locales: Record<
        Exclude<LocaleCode, "vi">,
        {
            status: TranslationWorkflowStatus;
            title: string;
            summary: string;
            body: string;
            seoTitle: string;
            seoDesc: string;
            updatedAt: string;
            reviewer?: string;
            sourceVersion?: number;
            sourceContentHash?: string;
        }
    >;
}

export interface NotificationItem {
    id: string;
    type: "LEAD_NEW" | "DUPLICATE_PENDING" | "EXPORT_BLOCK" | "JOB_EXPIRY" | "SECURITY_ALERT";
    title: string;
    meta: string;
    timeGroup: "Hôm nay" | "Hôm qua";
    unread: boolean;
    targetRoute: string;
}

export interface AuditEvent {
    id: string;
    at: string;
    actorName: string;
    action: string;
    objectCode: string;
    ipMasked: string;
    detail: string;
}

export interface ExportRunRecord {
    id: string;
    at: string;
    format: "CSV" | "XLSX" | "GOOGLE_SHEETS";
    dataset: string;
    rowCount: number;
    heldCount: number;
    status: "COMPLETED" | "BLOCKED_NOT_ACTIVATED" | "PARTIAL_FAILED";
    actor: string;
}

export interface PublicPageSection {
    key: string;
    label: string;
    headline: string;
    body: string;
    ctaLabel: string;
    mediaId: string | null;
}

export interface PublicPageItem {
    key: string;
    group: string;
    title: string;
    path: string;
    isParent?: boolean;
    parentKey?: string;
    locales: Record<LocaleCode, TranslationWorkflowStatus>;
    sections: PublicPageSection[];
}

export interface ServicePillar {
    id: string;
    code: string;
    slug: string;
    title: string;
    audience: "B2B" | "B2C" | "BOTH";
    summary: string;
    highlights: string[];
    ctaForm: FormCode;
    status: "PUBLISHED" | "DRAFT";
    seoTitle: string;
    seoDesc: string;
    locales: Record<LocaleCode, TranslationWorkflowStatus>;
}

export interface AdmissionsProgram {
    id: string;
    code: string;
    kind: "TRAINING_PROGRAM" | "INTERNAL_OPENING";
    title: string;
    partnerOrUnit: string;
    location: string;
    intakeWindow: string;
    slots: number;
    leadCount: number;
    status: "ACTIVE" | "DRAFT" | "CLOSED";
}

export interface ContentTaxonomy {
    id: string;
    kind: "CATEGORY" | "TAG" | "TOPIC";
    name: string;
    slug: string;
    scope: "B2B" | "B2C" | "BOTH";
    articleCount: number;
    locales: Record<LocaleCode, TranslationWorkflowStatus>;
}

export function maskPhone(phoneE164: string): string {
    const digits = phoneE164.replace(/\D/g, "");
    const tail = digits.slice(-3) || "000";
    return `••• ••• ${tail}`;
}

const FEATURED_LEADS_RAW: Omit<LeadRecord, "departmentTag">[] = [
    {
        id: "lead-01",
        referenceCode: "MDV-F01-7K4M2P",
        initials: "MQ",
        formCode: "F01",
        week: 4,
        contactName: "Nguyễn Văn Minh Quân",
        phoneE164: "+84 900 000 001",
        email: "minhquan.demo@viet-han-precision.example",
        company: "Công ty TNHH Công nghiệp Chính xác & Linh kiện Điện tử Việt Hàn Bắc Ninh",
        context: "KCN Yên Phong · Cung ứng 120 nhân sự lắp ráp ca ngày/đêm",
        status: "NEW",
        closeReason: null,
        assigneeId: null,
        receivedAt: "2026-12-04T06:22:00+07:00",
        receivedDisplay: "04/12 06:22",
        agingHours: 26,
        responseHours: 1.4,
        exportHold: "NONE",
        relatedLeadRefs: ["MDV-F02-4H9K1N"],
        erasedAt: null,
        version: 1,
        sourcePath: "/yeu-cau-nhan-luc",
        note: "Đã nhận yêu cầu cung ứng 120 công nhân lắp ráp ca ngày/đêm tại KCN Yên Phong. Dự kiến khảo sát dây chuyền đợt 1 ngày 12/12.",
        attachments: [],
        history: [
            { id: "h-01-1", kind: "CREATED", time: "04/12/2026 06:22", actor: "Hệ thống", summary: "Tiếp nhận từ biểu mẫu Nhu cầu nhân lực doanh nghiệp" },
        ],
    },
    {
        id: "lead-02",
        referenceCode: "MDV-F03-9X2P1L",
        initials: "PU",
        formCode: "F03",
        week: 4,
        contactName: "Trần Thị Phương Uyên",
        phoneE164: "+84 900 000 002",
        email: "phuonguyen.demo@candidate.example",
        company: "Ứng viên tự do",
        context: "JOB-2026-01 · Lắp ráp linh kiện điện tử — KCN Quế Võ",
        jobCode: "JOB-2026-01",
        status: "CONTACTED",
        closeReason: null,
        assigneeId: "admin-nam",
        receivedAt: "2026-12-04T05:12:00+07:00",
        receivedDisplay: "04/12 05:12",
        agingHours: 3,
        responseHours: 2.1,
        exportHold: "DUPLICATE_REVIEW",
        duplicateGroupId: "dup-group-1",
        relatedLeadRefs: ["MDV-F03-4K1M8B"],
        erasedAt: null,
        version: 2,
        sourcePath: "/jobs/JOB-2026-01",
        note: "Ứng viên nộp lại cùng SĐT cho vị trí JOB-2026-01. Tạm giữ đồng bộ Google Sheets chờ đối chiếu với hồ sơ MDV-F03-4K1M8B.",
        attachments: [],
        history: [
            { id: "h-02-2", kind: "DUPLICATE_FLAGGED", time: "04/12/2026 05:12", actor: "Hệ thống", summary: "Phát hiện trùng phone_e164 + JOB-2026-01 với MDV-F03-4K1M8B; bật giữ xuất" },
            { id: "h-02-1", kind: "CREATED", time: "04/12/2026 05:12", actor: "Hệ thống", summary: "Tiếp nhận hồ sơ ứng tuyển JOB-2026-01" },
        ],
    },
    {
        id: "lead-03",
        referenceCode: "MDV-F03-4K1M8B",
        initials: "PU",
        formCode: "F03",
        week: 4,
        contactName: "Trần Phương Uyên",
        phoneE164: "+84 900 000 002",
        email: null,
        company: "Ứng viên tự do",
        context: "JOB-2026-01 · Lắp ráp linh kiện điện tử — KCN Quế Võ",
        jobCode: "JOB-2026-01",
        status: "INTERVIEW_SCHEDULED",
        closeReason: null,
        assigneeId: "admin-nam",
        receivedAt: "2026-12-02T14:20:00+07:00",
        receivedDisplay: "02/12 14:20",
        agingHours: 42,
        responseHours: 1.8,
        exportHold: "NONE",
        duplicateGroupId: "dup-group-1",
        relatedLeadRefs: ["MDV-F03-9X2P1L"],
        erasedAt: null,
        version: 3,
        sourcePath: "/jobs/JOB-2026-01",
        note: "Hồ sơ nộp đợt đầu, đã xếp lịch phỏng vấn 14:00 ngày 05/12 tại văn phòng Bắc Ninh.",
        attachments: [],
        history: [
            { id: "h-03-2", kind: "STATUS_CHANGED", time: "02/12/2026 16:05", actor: "Hoàng Nam", summary: "Hoàng Nam chuyển sang Hẹn phỏng vấn" },
            { id: "h-03-1", kind: "CREATED", time: "02/12/2026 14:20", actor: "Hệ thống", summary: "Tiếp nhận hồ sơ ứng tuyển JOB-2026-01" },
        ],
    },
    {
        id: "lead-04",
        referenceCode: "MDV-F01-3P8N5C",
        initials: "TT",
        formCode: "F01",
        week: 4,
        contactName: "Nguyễn Thị Hoàng Thanh Trúc",
        phoneE164: "+84 900 000 003",
        email: "thanhtruc.demo@dongduong-auto.example",
        company: "Công ty TNHH Sản xuất Thiết bị Tự động hóa Đông Dương (KCN VSIP Hải Phòng)",
        context: "KCN VSIP Hải Phòng · 65 kỹ thuật viên vận hành SMT & QC/QA",
        status: "NEW",
        closeReason: null,
        assigneeId: null,
        receivedAt: "2026-12-01T10:15:00+07:00",
        receivedDisplay: "01/12 10:15",
        agingHours: 70,
        responseHours: 1.6,
        exportHold: "NONE",
        relatedLeadRefs: [],
        erasedAt: null,
        version: 1,
        sourcePath: "/yeu-cau-nhan-luc",
        note: "Doanh nghiệp đề nghị báo giá phương án tuyển dụng kết hợp đào tạo an toàn 5S tại nguồn.",
        attachments: [],
        history: [
            { id: "h-04-1", kind: "CREATED", time: "01/12/2026 10:15", actor: "Hệ thống", summary: "Tiếp nhận yêu cầu nhân lực doanh nghiệp khu vực Hải Phòng" },
        ],
    },
    {
        id: "lead-05",
        referenceCode: "MDV-F04-5M8T3R",
        initials: "ĐK",
        formCode: "F04",
        week: 4,
        contactName: "Lê Hoàng Đăng Khoa",
        phoneE164: "+84 900 000 004",
        email: "dangkhoa.demo@applicant.example",
        company: "Văn phòng Minh Đức Vina",
        context: "Chuyên viên điều phối hiện trường khu công nghiệp Bắc Ninh",
        status: "SCREENING",
        closeReason: null,
        assigneeId: null,
        receivedAt: "2026-12-02T07:30:00+07:00",
        receivedDisplay: "02/12 07:30",
        agingHours: 49,
        responseHours: 2.8,
        exportHold: "NONE",
        relatedLeadRefs: [],
        erasedAt: null,
        version: 2,
        sourcePath: "/careers",
        note: "Có 3 năm kinh nghiệm quản lý ca sản xuất và giao tiếp song ngữ Hàn – Việt cơ bản.",
        attachments: [
            { id: "att-05-1", name: "cv-demo-le-hoang-dang-khoa.pdf", sizeBytes: 1_240_000, mimeType: "application/pdf", scanStatus: "CLEAN" },
            { id: "att-05-2", name: "chung-chi-an-toan-demo.pdf", sizeBytes: 680_000, mimeType: "application/pdf", scanStatus: "CLEAN" },
        ],
        history: [
            { id: "h-05-2", kind: "STATUS_CHANGED", time: "02/12/2026 09:10", actor: "Thảo Vy", summary: "Thảo Vy chuyển sang Sàng lọc" },
            { id: "h-05-1", kind: "CREATED", time: "02/12/2026 07:30", actor: "Hệ thống", summary: "Tiếp nhận hồ sơ ứng tuyển vị trí nội bộ" },
        ],
    },
    {
        id: "lead-06",
        referenceCode: "MDV-F06-2C6V8W",
        initials: "ĐA",
        formCode: "F06",
        week: 4,
        contactName: "Phạm Minh Đức Anh",
        phoneE164: "+84 900 000 005",
        email: "ducanh.demo@student.example",
        company: "Khối Đào tạo nghề liên kết",
        context: "Cao đẳng thực hành Cơ điện tử & Tự động hóa khóa 2027",
        programCode: "EDU-CD-CDT-2027",
        status: "SUPPLEMENT_REQUIRED",
        closeReason: null,
        assigneeId: "admin-vy",
        receivedAt: "2026-12-02T11:05:00+07:00",
        receivedDisplay: "02/12 11:05",
        agingHours: 45,
        responseHours: 3.0,
        exportHold: "NONE",
        relatedLeadRefs: [],
        erasedAt: null,
        version: 2,
        sourcePath: "/education",
        note: "Đã hướng dẫn bổ sung bản sao học bạ THPT qua Zalo để hoàn thiện hồ sơ xét tuyển.",
        attachments: [
            { id: "att-06-1", name: "phieu-dang-ky-xet-tuyen-demo.pdf", sizeBytes: 910_000, mimeType: "application/pdf", scanStatus: "CLEAN" },
        ],
        history: [
            { id: "h-06-2", kind: "STATUS_CHANGED", time: "02/12/2026 14:20", actor: "Thảo Vy", summary: "Thảo Vy chuyển sang Cần bổ sung" },
            { id: "h-06-1", kind: "CREATED", time: "02/12/2026 11:05", actor: "Hệ thống", summary: "Tiếp nhận đăng ký xét tuyển cao đẳng thực hành" },
        ],
    },
    {
        id: "lead-07",
        referenceCode: "MDV-F03-6L9Q2V",
        initials: "KL",
        formCode: "F03",
        week: 4,
        contactName: "Trần Nguyễn Bảo Ngọc Khánh Linh",
        phoneE164: "+84 900 000 006",
        email: null,
        company: "Ứng viên tự do",
        context: "JOB-2026-02 · Kỹ thuật viên vận hành máy CNC — Thái Nguyên",
        jobCode: "JOB-2026-02",
        status: "NEW",
        closeReason: null,
        assigneeId: "admin-nam",
        receivedAt: "2026-12-03T10:18:00+07:00",
        receivedDisplay: "03/12 10:18",
        agingHours: 22,
        responseHours: 2.3,
        exportHold: "DUPLICATE_REVIEW",
        duplicateGroupId: "dup-group-2",
        relatedLeadRefs: ["MDV-F03-2N7R4C"],
        erasedAt: null,
        version: 1,
        sourcePath: "/jobs/JOB-2026-02",
        note: "Ứng viên nộp bổ sung chứng chỉ tay nghề tiện CNC bậc 3/7. Cần đối chiếu với hồ sơ MDV-F03-2N7R4C.",
        attachments: [],
        history: [
            { id: "h-07-2", kind: "DUPLICATE_FLAGGED", time: "03/12/2026 10:18", actor: "Hệ thống", summary: "Phát hiện trùng phone_e164 + JOB-2026-02 với MDV-F03-2N7R4C; bật giữ xuất" },
            { id: "h-07-1", kind: "CREATED", time: "03/12/2026 10:18", actor: "Hệ thống", summary: "Tiếp nhận hồ sơ ứng tuyển JOB-2026-02" },
        ],
    },
    {
        id: "lead-08",
        referenceCode: "MDV-F03-2N7R4C",
        initials: "KL",
        formCode: "F03",
        week: 4,
        contactName: "Trần Ngọc Khánh Linh",
        phoneE164: "+84 900 000 006",
        email: "khanhlinh.demo@candidate.example",
        company: "Ứng viên tự do",
        context: "JOB-2026-02 · Kỹ thuật viên vận hành máy CNC — Thái Nguyên",
        jobCode: "JOB-2026-02",
        status: "CONTACTED",
        closeReason: null,
        assigneeId: "admin-nam",
        receivedAt: "2026-12-01T16:40:00+07:00",
        receivedDisplay: "01/12 16:40",
        agingHours: 64,
        responseHours: 2.0,
        exportHold: "NONE",
        duplicateGroupId: "dup-group-2",
        relatedLeadRefs: ["MDV-F03-6L9Q2V"],
        erasedAt: null,
        version: 2,
        sourcePath: "/jobs/JOB-2026-02",
        note: "Đã gọi điện trao đổi ca làm việc tại KCN Yên Bình.",
        attachments: [],
        history: [
            { id: "h-08-2", kind: "STATUS_CHANGED", time: "01/12/2026 18:10", actor: "Hoàng Nam", summary: "Hoàng Nam chuyển sang Đã liên hệ" },
            { id: "h-08-1", kind: "CREATED", time: "01/12/2026 16:40", actor: "Hệ thống", summary: "Tiếp nhận hồ sơ ứng tuyển JOB-2026-02" },
        ],
    },
    {
        id: "lead-09",
        referenceCode: "MDV-F01-8R4D1K",
        initials: "KN",
        formCode: "F01",
        week: 4,
        contactName: "Phạm Hoàng Minh Khang Nguyên",
        phoneE164: "+84 900 000 007",
        email: "khangnguyen.demo@minhquang-optics.example",
        company: "Công ty TNHH Linh kiện Quang học Minh Quang Việt Nam",
        context: "KCN Quang Châu · 90 công nhân phòng sạch lắp ráp mô-đun",
        status: "CONTACTED",
        closeReason: null,
        assigneeId: "admin-vy",
        receivedAt: "2026-12-03T09:05:00+07:00",
        receivedDisplay: "03/12 09:05",
        agingHours: 23,
        responseHours: 1.9,
        exportHold: "NONE",
        relatedLeadRefs: [],
        erasedAt: null,
        version: 2,
        sourcePath: "/services/cung-ung-nhan-luc",
        note: "Đã gửi hồ sơ năng lực và lịch hẹn khảo sát nhà máy sáng thứ Sáu.",
        attachments: [],
        history: [
            { id: "h-09-2", kind: "STATUS_CHANGED", time: "03/12/2026 10:30", actor: "Thảo Vy", summary: "Thảo Vy chuyển sang Đã liên hệ" },
            { id: "h-09-1", kind: "CREATED", time: "03/12/2026 09:05", actor: "Hệ thống", summary: "Tiếp nhận nhu cầu nhân lực từ đối tác sản xuất quang học" },
        ],
    },
    {
        id: "lead-10",
        referenceCode: "MDV-F02-4H9K1N",
        initials: "HP",
        formCode: "F02",
        week: 4,
        contactName: "Vũ Thu Hà Phương",
        phoneE164: "+84 900 000 001",
        email: "haphuong.demo@bacviet-safety.example",
        company: "Trung tâm Huấn luyện An toàn Lao động Bắc Việt",
        context: "Hợp tác tổ chức chứng chỉ an toàn nhóm 3 cho công nhân FDI",
        status: "NEW",
        closeReason: null,
        assigneeId: null,
        receivedAt: "2026-12-03T17:02:00+07:00",
        receivedDisplay: "03/12 17:02",
        agingHours: 15,
        responseHours: 2.5,
        exportHold: "NONE",
        relatedLeadRefs: ["MDV-F01-7K4M2P"],
        erasedAt: null,
        version: 1,
        sourcePath: "/contact",
        note: "Đề nghị gửi hồ sơ năng lực và lịch hẹn làm việc tuần tới.",
        attachments: [],
        history: [
            { id: "h-10-1", kind: "CREATED", time: "03/12/2026 17:02", actor: "Hệ thống", summary: "Tiếp nhận yêu cầu liên hệ chung" },
        ],
    },
    {
        id: "lead-11",
        referenceCode: "MDV-F05-8Q3Z7D",
        initials: "BK",
        formCode: "F05",
        week: 4,
        contactName: "Hoàng Gia Bảo Khánh",
        phoneE164: "+84 900 000 009",
        email: null,
        company: "Khối Đào tạo nghề liên kết",
        context: "Tư vấn lộ trình học nghề CNC kết hợp thực tập tại Hải Phòng",
        programCode: "EDU-TC-CNC-2027",
        status: "CONSULTED",
        closeReason: null,
        assigneeId: "admin-nam",
        receivedAt: "2026-12-03T15:30:00+07:00",
        receivedDisplay: "03/12 15:30",
        agingHours: 17,
        responseHours: 2.9,
        exportHold: "NONE",
        relatedLeadRefs: [],
        erasedAt: null,
        version: 2,
        sourcePath: "/consultation",
        note: "Đã tư vấn học phí và cơ hội thực tập có lương tại nhà máy đối tác.",
        attachments: [],
        history: [
            { id: "h-11-2", kind: "STATUS_CHANGED", time: "03/12/2026 16:45", actor: "Hoàng Nam", summary: "Hoàng Nam chuyển sang Đã tư vấn" },
            { id: "h-11-1", kind: "CREATED", time: "03/12/2026 15:30", actor: "Hệ thống", summary: "Tiếp nhận yêu cầu tư vấn tuyển sinh" },
        ],
    },
    {
        id: "lead-12",
        referenceCode: "MDV-F01-1W5T9B",
        initials: "MT",
        formCode: "F01",
        week: 4,
        contactName: "Đặng Quốc Minh Thành",
        phoneE164: "+84 900 000 010",
        email: "minhthanh.demo@thainguyen-mech.example",
        company: "Công ty TNHH Điện tử Cơ khí Chính xác Thái Nguyên",
        context: "KCN Yên Bình · 45 kỹ thuật viên bảo trì khuôn mẫu & ép nhựa",
        status: "IN_PROGRESS",
        closeReason: null,
        assigneeId: "admin-anh",
        receivedAt: "2026-12-01T11:40:00+07:00",
        receivedDisplay: "01/12 11:40",
        agingHours: 68,
        responseHours: 1.7,
        exportHold: "NONE",
        relatedLeadRefs: [],
        isLegacyMigrated: true,
        erasedAt: null,
        version: 1,
        sourcePath: "/yeu-cau-nhan-luc",
        note: "Hồ sơ chuyển tiếp từ P1 — đang tổng hợp danh sách ứng viên bảo trì khuôn ép nhựa công nghiệp.",
        attachments: [],
        history: [
            { id: "h-12-1", kind: "CREATED", time: "01/12/2026 11:40", actor: "Hệ thống", summary: "Tiếp nhận từ biểu mẫu Nhu cầu nhân lực doanh nghiệp (P1 kế thừa)" },
        ],
    },
];

// Remaining 48 deterministic records to keep exact 60 leads (15 F01, 4 F02, 24 F03, 6 F04, 5 F05, 6 F06)
// Featured holds: W4 = 4 F01, 4 F03, 1 F04, 1 F06, 1 F05, 1 F02 (12 leads)
// Remaining W4 needs 7 more: 1 F01, 3 F03, 1 F04, 1 F06, 1 F05 (total W4 = 19)
// W3: 16 (4 F01, 7 F03, 2 F04, 1 F06, 1 F05, 1 F02)
// W2: 14 (3 F01, 6 F03, 1 F04, 2 F06, 1 F05, 1 F02)
// W1: 11 (3 F01, 4 F03, 1 F04, 1 F06, 1 F05, 1 F02)
const REMAINING_SPEC: Array<{ w: 1 | 2 | 3 | 4; form: FormCode; b2bNew?: boolean }> = [
    // Remaining W4 (7)
    { w: 4, form: "F01", b2bNew: true },
    { w: 4, form: "F03" },
    { w: 4, form: "F03" },
    { w: 4, form: "F03" },
    { w: 4, form: "F04" },
    { w: 4, form: "F06" },
    { w: 4, form: "F05" },
    // W3 (16)
    { w: 3, form: "F01", b2bNew: true },
    { w: 3, form: "F01" },
    { w: 3, form: "F01" },
    { w: 3, form: "F01" },
    { w: 3, form: "F03" },
    { w: 3, form: "F03" },
    { w: 3, form: "F03" },
    { w: 3, form: "F03" },
    { w: 3, form: "F03" },
    { w: 3, form: "F03" },
    { w: 3, form: "F03" },
    { w: 3, form: "F04" },
    { w: 3, form: "F04" },
    { w: 3, form: "F06" },
    { w: 3, form: "F05" },
    { w: 3, form: "F02" },
    // W2 (14)
    { w: 2, form: "F01" },
    { w: 2, form: "F01" },
    { w: 2, form: "F01" },
    { w: 2, form: "F03" },
    { w: 2, form: "F03" },
    { w: 2, form: "F03" },
    { w: 2, form: "F03" },
    { w: 2, form: "F03" },
    { w: 2, form: "F03" },
    { w: 2, form: "F04" },
    { w: 2, form: "F06" },
    { w: 2, form: "F06" },
    { w: 2, form: "F05" },
    { w: 2, form: "F02" },
    // W1 (11)
    { w: 1, form: "F01" },
    { w: 1, form: "F01" },
    { w: 1, form: "F01" },
    { w: 1, form: "F03" },
    { w: 1, form: "F03" },
    { w: 1, form: "F03" },
    { w: 1, form: "F03" },
    { w: 1, form: "F04" },
    { w: 1, form: "F06" },
    { w: 1, form: "F05" },
    { w: 1, form: "F02" },
];

const SYNTH_NAMES = [
    "Bùi Thị Ngọc Hân",
    "Đỗ Quang Hải Minh",
    "Ngô Thị Phương Thảo",
    "Dương Văn Khánh Duy",
    "Lý Hoàng Gia Huy",
    "Võ Thị Thanh Nhàn",
    "Phan Đức Trọng Nghĩa",
    "Trịnh Thị Mai Anh",
    "Hồ Minh Nhật Quân",
    "Mai Thị Kim Ngân",
    "Tạ Quang Huy Hoàng",
    "Chu Thị Hải Yến",
    "Lương Văn Tiến Đạt",
    "Đinh Thị Hồng Nhung",
    "Kiều Minh Tuấn Kiệt",
    "Cao Thị Mỹ Duyên",
    "Nguyễn Hải Đăng Khoa",
    "Trần Thị Thu Huyền",
    "Phạm Quốc Bảo Long",
    "Lê Thị Khánh Vân",
    "Vũ Mạnh Cường Thịnh",
    "Hoàng Thị Ánh Tuyết",
    "Đặng Văn Trung Kiên",
    "Bùi Thị Bích Ngọc",
    "Đỗ Hoàng Phúc An",
];

const SYNTH_COMPANIES: Record<FormCode, string[]> = {
    F01: [
        "Công ty TNHH Công nghệ Điện tử Bắc Ninh Precision",
        "Công ty TNHH Thiết bị Đóng gói & Cơ khí Hải Phòng",
        "Công ty TNHH Linh kiện Ô tô Vĩnh Phúc Industrial",
        "Công ty TNHH Sản xuất Mô-đun Cảm biến Yên Bình",
    ],
    F02: ["Đối tác doanh nghiệp miền Bắc", "Hiệp hội Khu công nghiệp Bắc Bộ"],
    F03: ["Ứng viên tự do"],
    F04: ["Văn phòng Minh Đức Vina"],
    F05: ["Khối Đào tạo nghề liên kết"],
    F06: ["Khối Đào tạo nghề liên kết"],
};

const SYNTH_CONTEXTS: Record<FormCode, string[]> = {
    F01: [
        "KCN Quế Võ · Cung ứng 80 công nhân kiểm tra linh kiện",
        "KCN Tràng Duệ · 50 nhân sự vận hành dây chuyền tự động",
        "KCN Bá Thiện · 40 kỹ thuật viên lắp ráp cơ khí chính xác",
        "KCN Yên Phong · 100 lao động thời vụ đợt cao điểm Q1",
    ],
    F02: [
        "Đề nghị cung cấp hồ sơ năng lực & bảng quy trình",
        "Trao đổi hợp tác ngày hội việc làm khu công nghiệp",
    ],
    F03: [
        "JOB-2026-04 · Kiểm tra chất lượng QC/QA — VSIP Hải Phòng",
        "JOB-2026-05 · Lắp ráp bo mạch — Tràng Duệ, Hải Phòng",
        "JOB-2026-08 · Kho vận & điều độ vật tư — Yên Phong",
        "JOB-2026-09 · Đóng gói tự động hóa — Điềm Thụy",
    ],
    F04: [
        "Chuyên viên tuyển dụng hiện trường Bắc Ninh",
        "Điều phối nhân sự ca sản xuất Hải Phòng",
        "Chuyên viên đối ngoại doanh nghiệp FDI (Hà Nội)",
    ],
    F05: [
        "Tư vấn lộ trình nghề điện tử công nghiệp có việc làm",
        "Tư vấn chương trình thực tập hưởng lương tại Bắc Ninh",
    ],
    F06: [
        "Cao đẳng thực hành Cơ điện tử khóa 2027",
        "Trung cấp Điện công nghiệp & PLC ứng dụng",
    ],
};

const STATUS_BY_FORM_WEEK: Record<FormCode, Record<1 | 2 | 3 | 4, string[]>> = {
    F01: {
        4: ["CONTACTED", "CLARIFYING"],
        3: ["CONTACTED", "QUOTED", "COMPLETED"],
        2: ["QUOTED", "COMPLETED"],
        1: ["COMPLETED", "CLOSED"],
    },
    F02: {
        4: ["NEW", "IN_PROGRESS"],
        3: ["IN_PROGRESS", "COMPLETED"],
        2: ["COMPLETED"],
        1: ["COMPLETED"],
    },
    F03: {
        4: ["NEW", "CONTACTED", "INTERVIEW_SCHEDULED"],
        3: ["CONTACTED", "INTERVIEW_SCHEDULED", "HIRED"],
        2: ["INTERVIEW_SCHEDULED", "HIRED", "NOT_SUITABLE"],
        1: ["HIRED", "UNREACHABLE"],
    },
    F04: {
        4: ["NEW", "SCREENING"],
        3: ["SCREENING", "INTERVIEW"],
        2: ["HIRED", "INTERVIEW"],
        1: ["HIRED"],
    },
    F05: {
        4: ["CONTACTED", "CONSULTED"],
        3: ["CONSULTED", "COMPLETED"],
        2: ["COMPLETED"],
        1: ["COMPLETED"],
    },
    F06: {
        4: ["NEW", "REVIEWING"],
        3: ["REVIEWING", "SUPPLEMENT_REQUIRED", "TRANSFERRED_TO_PARTNER"],
        2: ["TRANSFERRED_TO_PARTNER", "COMPLETED"],
        1: ["COMPLETED"],
    },
};

const WEEK_DATES: Record<1 | 2 | 3 | 4, Array<{ iso: string; disp: string; aging: number }>> = {
    4: [
        { iso: "2026-12-03", disp: "03/12", aging: 18 },
        { iso: "2026-12-02", disp: "02/12", aging: 44 },
        { iso: "2026-12-01", disp: "01/12", aging: 66 },
    ],
    3: [
        { iso: "2026-11-27", disp: "27/11", aging: 162 },
        { iso: "2026-11-25", disp: "25/11", aging: 210 },
        { iso: "2026-11-24", disp: "24/11", aging: 234 },
    ],
    2: [
        { iso: "2026-11-20", disp: "20/11", aging: 330 },
        { iso: "2026-11-18", disp: "18/11", aging: 378 },
        { iso: "2026-11-16", disp: "16/11", aging: 426 },
    ],
    1: [
        { iso: "2026-11-14", disp: "14/11", aging: 474 },
        { iso: "2026-11-12", disp: "12/11", aging: 522 },
        { iso: "2026-11-10", disp: "10/11", aging: 570 },
    ],
};

function makeInitials(fullName: string): string {
    const parts = fullName.trim().split(/\s+/);
    const a = parts[parts.length - 2] ?? parts[0] ?? "M";
    const b = parts[parts.length - 1] ?? "";
    return ((a[0] ?? "") + (b[0] ?? "")).toUpperCase();
}

const ASSIGNEE_CYCLE = ["admin-vy", "admin-nam", "admin-anh"];

const GENERATED_LEADS: LeadRecord[] = REMAINING_SPEC.map((spec, i) => {
    const num = 13 + i;
    const padded = String(num).padStart(3, "0");
    const name = SYNTH_NAMES[i % SYNTH_NAMES.length];
    const formCode = spec.form;
    const pool = STATUS_BY_FORM_WEEK[formCode][spec.w];
    const status = spec.b2bNew ? "CONTACTED" : pool[i % pool.length];
    const dateEntry = WEEK_DATES[spec.w][i % WEEK_DATES[spec.w].length];
    const hh = String(8 + (i % 9)).padStart(2, "0");
    const mm = String((i * 7) % 60).padStart(2, "0");
    const assigneeId = spec.b2bNew && i === 0 ? null : ASSIGNEE_CYCLE[i % ASSIGNEE_CYCLE.length];
    const contextText = SYNTH_CONTEXTS[formCode][i % SYNTH_CONTEXTS[formCode].length];
    const jobCodeMatch = contextText.match(/JOB-\d{4}-\d{2}/);
    const respBase = formCode === "F01" ? 1.8 : formCode === "F03" ? 2.4 : formCode === "F05" || formCode === "F06" ? 3.0 : 2.7;

    if (!isValidStatusForForm(formCode, status)) {
        throw new Error(`Invalid fixture status ${status} for ${formCode}`);
    }

    const referenceCode = `MDV-${formCode}-${String(1000 + num * 17).slice(-4)}A${(i % 9) + 1}`;
    const closeReason: CloseReason | null =
        status === "COMPLETED"
            ? "COMPLETED"
            : status === "HIRED"
              ? "HIRED"
              : status === "NOT_SUITABLE"
                ? "NOT_SUITABLE"
                : status === "UNREACHABLE"
                  ? "UNREACHABLE"
                  : null;

    return {
        id: `lead-${num}`,
        referenceCode,
        initials: makeInitials(name),
        formCode,
        week: spec.w,
        contactName: name,
        phoneE164: `+84 900 000 ${padded}`,
        email: i % 3 === 0 ? `demo.${num}@partner-demo.example` : null,
        company: SYNTH_COMPANIES[formCode][i % SYNTH_COMPANIES[formCode].length],
        context: contextText,
        jobCode: jobCodeMatch ? jobCodeMatch[0] : undefined,
        status,
        closeReason,
        assigneeId,
        departmentTag: FORM_META[formCode].defaultDepartment,
        receivedAt: `${dateEntry.iso}T${hh}:${mm}:00+07:00`,
        receivedDisplay: `${dateEntry.disp} ${hh}:${mm}`,
        agingHours: dateEntry.aging,
        responseHours: Number((respBase + ((i % 5) - 2) * 0.15).toFixed(1)),
        exportHold: "NONE",
        relatedLeadRefs: [],
        isLegacyMigrated: status === "CLOSED",
        erasedAt: null,
        version: 1,
        sourcePath: formCode === "F01" ? "/yeu-cau-nhan-luc" : formCode === "F03" ? "/jobs" : "/contact",
        note: "Hồ sơ minh họa tổng hợp phục vụ kiểm thử phân trang, bộ lọc và xử lý đa trạng thái trên CMS.",
        attachments:
            formCode === "F04" || formCode === "F06"
                ? [
                      {
                          id: `att-${num}`,
                          name: `ho-so-mau-${num}.pdf`,
                          sizeBytes: 850_000,
                          mimeType: "application/pdf",
                          scanStatus: "CLEAN",
                      },
                  ]
                : [],
        history: [
            {
                id: `h-${num}-1`,
                kind: "CREATED",
                time: `${dateEntry.disp}/2026 ${hh}:${mm}`,
                actor: "Hệ thống",
                summary: `Tiếp nhận từ biểu mẫu ${FORM_META[formCode].fullLabel}`,
            },
        ],
    };
});

export const INITIAL_LEADS: LeadRecord[] = [
    ...FEATURED_LEADS_RAW.map((lead) => ({
        ...lead,
        departmentTag: FORM_META[lead.formCode].defaultDepartment,
    })),
    ...GENERATED_LEADS,
];

export const INITIAL_DUPLICATE_GROUPS: DuplicateGroup[] = [
    {
        id: "dup-group-1",
        jobCode: "JOB-2026-01",
        jobTitle: "Công nhân Lắp ráp Linh kiện Điện tử Phòng sạch",
        phoneE164: "+84 900 000 002",
        leadRefs: ["MDV-F03-4K1M8B", "MDV-F03-9X2P1L"],
        reviewStatus: "PENDING_REVIEW",
    },
    {
        id: "dup-group-2",
        jobCode: "JOB-2026-02",
        jobTitle: "Kỹ thuật viên Vận hành Máy CNC & Gia công Cơ khí Chính xác",
        phoneE164: "+84 900 000 006",
        leadRefs: ["MDV-F03-2N7R4C", "MDV-F03-6L9Q2V"],
        reviewStatus: "PENDING_REVIEW",
    },
];

export interface PeriodLedgerBucket {
    label: string;
    range: string;
    startIso: string;
    endIso: string;
    f01: number;
    f02: number;
    f03: number;
    f04: number;
    f05: number;
    f06: number;
    count: number;
}

export const SYNTHETIC_ANCHOR_DATE = SYNTHETIC_FIXTURE_ANCHOR.isoDate;

// 7d live windows within INITIAL_LEADS (total active in [28/11..04/12] = 19, prior [21/11..27/11] = 16)
export const DAILY_7D_WINDOWS: ReadonlyArray<{
    label: string;
    currentIso: string;
    priorIso: string;
    currentRange: string;
    priorRange: string;
}> = [
    { label: "28/11", currentIso: "2026-11-28", priorIso: "2026-11-21", currentRange: "28/11/2026", priorRange: "21/11/2026" },
    { label: "29/11", currentIso: "2026-11-29", priorIso: "2026-11-22", currentRange: "29/11/2026", priorRange: "22/11/2026" },
    { label: "30/11", currentIso: "2026-11-30", priorIso: "2026-11-23", currentRange: "30/11/2026", priorRange: "23/11/2026" },
    { label: "01/12", currentIso: "2026-12-01", priorIso: "2026-11-24", currentRange: "01/12/2026", priorRange: "24/11/2026" },
    { label: "02/12", currentIso: "2026-12-02", priorIso: "2026-11-25", currentRange: "02/12/2026", priorRange: "25/11/2026" },
    { label: "03/12", currentIso: "2026-12-03", priorIso: "2026-11-26", currentRange: "03/12/2026", priorRange: "26/11/2026" },
    { label: "04/12", currentIso: "2026-12-04", priorIso: "2026-11-27", currentRange: "04/12/2026", priorRange: "27/11/2026" },
];

// 30d window = 5 equal 6-day buckets (05/11..04/12 live = 60 vs 06/10..04/11 prior = 50)
export const CURRENT_30D_BUCKETS: ReadonlyArray<{ label: string; range: string; startIso: string; endIso: string }> = [
    { label: "05–10/11", range: "05/11 – 10/11", startIso: "2026-11-05", endIso: "2026-11-10" },
    { label: "11–16/11", range: "11/11 – 16/11", startIso: "2026-11-11", endIso: "2026-11-16" },
    { label: "17–22/11", range: "17/11 – 22/11", startIso: "2026-11-17", endIso: "2026-11-22" },
    { label: "23–28/11", range: "23/11 – 28/11", startIso: "2026-11-23", endIso: "2026-11-28" },
    { label: "29/11–04/12", range: "29/11 – 04/12", startIso: "2026-11-29", endIso: "2026-12-04" },
];

export const PRIOR_30D_BUCKETS: readonly PeriodLedgerBucket[] = [
    { label: "06–11/10", range: "06/10 – 11/10", startIso: "2026-10-06", endIso: "2026-10-11", f01: 2, f02: 1, f03: 3, f04: 1, f05: 1, f06: 1, count: 9 },
    { label: "12–17/10", range: "12/10 – 17/10", startIso: "2026-10-12", endIso: "2026-10-17", f01: 2, f02: 1, f03: 4, f04: 1, f05: 1, f06: 1, count: 10 },
    { label: "18–23/10", range: "18/10 – 23/10", startIso: "2026-10-18", endIso: "2026-10-23", f01: 2, f02: 0, f03: 4, f04: 1, f05: 1, f06: 1, count: 9 },
    { label: "24–29/10", range: "24/10 – 29/10", startIso: "2026-10-24", endIso: "2026-10-29", f01: 3, f02: 1, f03: 4, f04: 1, f05: 1, f06: 1, count: 11 },
    { label: "30/10–04/11", range: "30/10 – 04/11", startIso: "2026-10-30", endIso: "2026-11-04", f01: 3, f02: 1, f03: 5, f04: 1, f05: 0, f06: 1, count: 11 },
];

// 90d window = 6 equal 15-day buckets (06/09..04/11 historical ledger = 96 + 05/11..04/12 live = 60 -> 156)
// Note: buckets 06/10..04/11 match PRIOR_30D_BUCKETS form totals (f01:12, f02:4, f03:20, f04:5, f05:4, f06:5 = 50)
export const HISTORICAL_90D_EARLIER_BUCKETS: readonly PeriodLedgerBucket[] = [
    { label: "06–20/09", range: "06/09 – 20/09", startIso: "2026-09-06", endIso: "2026-09-20", f01: 6, f02: 2, f03: 8, f04: 2, f05: 2, f06: 2, count: 22 },
    { label: "21/09–05/10", range: "21/09 – 05/10", startIso: "2026-09-21", endIso: "2026-10-05", f01: 6, f02: 2, f03: 9, f04: 2, f05: 2, f06: 3, count: 24 },
    { label: "06–20/10", range: "06/10 – 20/10", startIso: "2026-10-06", endIso: "2026-10-20", f01: 5, f02: 2, f03: 10, f04: 3, f05: 2, f06: 2, count: 24 },
    { label: "21/10–04/11", range: "21/10 – 04/11", startIso: "2026-10-21", endIso: "2026-11-04", f01: 7, f02: 2, f03: 10, f04: 2, f05: 2, f06: 3, count: 26 },
];

export const CURRENT_90D_RECENT_BUCKETS: ReadonlyArray<{ label: string; range: string; startIso: string; endIso: string }> = [
    { label: "05–19/11", range: "05/11 – 19/11", startIso: "2026-11-05", endIso: "2026-11-19" },
    { label: "20/11–04/12", range: "20/11 – 04/12", startIso: "2026-11-20", endIso: "2026-12-04" },
];

// Equal-duration prior 90d ledger (08/06..05/09 = 134 synthetic archived records)
export const PRIOR_90D_BUCKETS: readonly PeriodLedgerBucket[] = [
    { label: "08–22/06", range: "08/06 – 22/06", startIso: "2026-06-08", endIso: "2026-06-22", f01: 5, f02: 1, f03: 8, f04: 2, f05: 1, f06: 2, count: 19 },
    { label: "23/06–07/07", range: "23/06 – 07/07", startIso: "2026-06-23", endIso: "2026-07-07", f01: 5, f02: 2, f03: 8, f04: 2, f05: 2, f06: 2, count: 21 },
    { label: "08–22/07", range: "08/07 – 22/07", startIso: "2026-07-08", endIso: "2026-07-22", f01: 6, f02: 1, f03: 9, f04: 2, f05: 2, f06: 2, count: 22 },
    { label: "23/07–06/08", range: "23/07 – 06/08", startIso: "2026-07-23", endIso: "2026-08-06", f01: 6, f02: 2, f03: 9, f04: 2, f05: 2, f06: 2, count: 23 },
    { label: "07–21/08", range: "07/08 – 21/08", startIso: "2026-08-07", endIso: "2026-08-21", f01: 6, f02: 2, f03: 10, f04: 2, f05: 2, f06: 2, count: 24 },
    { label: "22/08–05/09", range: "22/08 – 05/09", startIso: "2026-08-22", endIso: "2026-09-05", f01: 6, f02: 2, f03: 10, f04: 3, f05: 2, f06: 2, count: 25 },
];

export const INITIAL_JOBS: JobRecord[] = [
    {
        id: "job-01",
        code: "JOB-2026-01",
        title: "Công nhân Lắp ráp Linh kiện Điện tử Phòng sạch (Ca ngày/đêm)",
        perk: "8,5 – 12 triệu · Xe đưa đón · Phụ cấp phòng sạch",
        park: "Quế Võ, Bắc Ninh",
        shift: "Ca ngày / đêm xoay ca",
        category: "Điện tử phòng sạch",
        positions: 120,
        deadline: "06/12/2026",
        daysUntilExpiry: 2,
        status: "ACTIVE",
        applicants: 42,
        summary: "Tuyển dụng trực tiếp công nhân lắp ráp mô-đun điện tử trong môi trường phòng sạch tại KCN Quế Võ, hỗ trợ đào tạo 5S và xe đưa đón nhiều tuyến.",
        requirements: ["Nam/Nữ 18–38 tuổi, đủ sức khỏe làm việc theo ca", "Chấp nhận xoay ca ngày/đêm theo kế hoạch xưởng", "Không yêu cầu kinh nghiệm, được đào tạo quy trình chuẩn"],
    },
    {
        id: "job-02",
        code: "JOB-2026-02",
        title: "Kỹ thuật viên Vận hành Máy CNC & Gia công Cơ khí Chính xác",
        perk: "11 – 16 triệu · Bao ăn trưa · Thưởng chuyên cần",
        park: "Yên Bình, Thái Nguyên",
        shift: "Xoay ca 2 kíp",
        category: "Cơ khí CNC",
        positions: 35,
        deadline: "07/12/2026",
        daysUntilExpiry: 3,
        status: "ACTIVE",
        applicants: 19,
        summary: "Vận hành trung tâm gia công phay/tiện CNC và đọc bản vẽ dung sai cho nhà máy linh kiện cơ khí tại KCN Yên Bình.",
        requirements: ["Tốt nghiệp Trung cấp/Cao đẳng cơ khí hoặc tay nghề CNC từ 1 năm", "Biết sử dụng thước cặp, panme và kiểm soát thông số dao", "Sẵn sàng nhận việc trong tháng 12/2026"],
    },
    {
        id: "job-03",
        code: "JOB-2026-03",
        title: "Kỹ thuật viên Vận hành Dây chuyền SMT & Kiểm soát Chất lượng",
        perk: "12 – 17 triệu · Ký túc xá · Bảo hiểm đầy đủ",
        park: "Yên Phong, Bắc Ninh",
        shift: "Ca ngày / đêm",
        category: "Điện tử phòng sạch",
        positions: 45,
        deadline: "09/12/2026",
        daysUntilExpiry: 5,
        status: "ACTIVE",
        applicants: 24,
        summary: "Phụ trách gá linh kiện, hiệu chỉnh thông số máy gắn chip SMT và kiểm tra AOI cho đối tác sản xuất bảng mạch.",
        requirements: ["Tốt nghiệp Cao đẳng điện tử/tự động hóa hoặc kinh nghiệm SMT ≥ 1 năm", "Tác phong tỉ mỉ, tuân thủ quy trình ESD"],
    },
    {
        id: "job-04",
        code: "JOB-2026-04",
        title: "Nhân viên Kiểm tra Chất lượng Sản phẩm Quang học (QC/QA)",
        perk: "9,5 – 13,5 triệu · Đào tạo 1 tuần · Ký túc xá",
        park: "VSIP, Hải Phòng",
        shift: "Hành chính / xoay ca",
        category: "Kiểm soát chất lượng",
        positions: 50,
        deadline: "20/12/2026",
        daysUntilExpiry: 16,
        status: "ACTIVE",
        applicants: 27,
        summary: "Kiểm tra ngoại quan ống kính và cảm biến quang học dưới kính hiển vi tiêu chuẩn phòng sạch.",
        requirements: ["Thị lực tốt, cẩn thận", "Được đào tạo bài bản 7 ngày có hưởng lương"],
    },
    {
        id: "job-05",
        code: "JOB-2026-05",
        title: "Công nhân Lắp ráp Bo mạch & Đóng gói Linh kiện Xuất khẩu",
        perk: "8,8 – 12,5 triệu · Không yêu cầu kinh nghiệm",
        park: "Tràng Duệ, Hải Phòng",
        shift: "Ca ngày / đêm",
        category: "Điện tử phòng sạch",
        positions: 80,
        deadline: "22/12/2026",
        daysUntilExpiry: 18,
        status: "ACTIVE",
        applicants: 31,
        summary: "Lắp ráp và đóng gói bán thành phẩm theo dây chuyền xuất khẩu châu Âu tại KCN Tràng Duệ.",
        requirements: ["Độ tuổi 18–40", "Hỗ trợ ký túc xá miễn phí 3 tháng đầu"],
    },
    {
        id: "job-06",
        code: "JOB-2026-06",
        title: "Kỹ thuật viên Bảo trì Khuôn mẫu & Máy ép nhựa Công nghiệp",
        perk: "13 – 18 triệu · Thưởng năng suất hàng tháng",
        park: "Bá Thiện, Vĩnh Phúc",
        shift: "Hành chính",
        category: "Bảo trì kỹ thuật",
        positions: 20,
        deadline: "24/12/2026",
        daysUntilExpiry: 20,
        status: "ACTIVE",
        applicants: 11,
        summary: "Bảo dưỡng định kỳ khuôn ép nhựa chính xác và xử lý sự cố máy ép thủy lực.",
        requirements: ["Kinh nghiệm sửa chữa khuôn ép nhựa từ 2 năm", "Đọc hiểu bản vẽ kỹ thuật"],
    },
    {
        id: "job-07",
        code: "JOB-2026-07",
        title: "Tổ trưởng Ca sản xuất Linh kiện Ô tô (Ưu tiên biết tiếng Hàn)",
        perk: "14 – 20 triệu · Xe đưa đón tuyến Hà Nội – Bắc Ninh",
        park: "Quang Châu, Bắc Giang",
        shift: "Xoay ca 2 kíp",
        category: "Quản lý sản xuất",
        positions: 10,
        deadline: "26/12/2026",
        daysUntilExpiry: 22,
        status: "ACTIVE",
        applicants: 8,
        summary: "Điều phối tổ sản xuất 30 công nhân, theo dõi sản lượng ca và báo cáo chất lượng.",
        requirements: ["Kinh nghiệm quản lý chuyền từ 2 năm", "Giao tiếp tiếng Hàn cơ bản là lợi thế"],
    },
    {
        id: "job-08",
        code: "JOB-2026-08",
        title: "Nhân viên Kho vận & Điều độ Vật tư Nhà máy Điện tử",
        perk: "9 – 12,5 triệu · Làm giờ hành chính / xoay ca",
        park: "Yên Phong, Bắc Ninh",
        shift: "Hành chính",
        category: "Kho vận",
        positions: 25,
        deadline: "28/12/2026",
        daysUntilExpiry: 24,
        status: "ACTIVE",
        applicants: 16,
        summary: "Tiếp nhận linh kiện đầu vào, kiểm kê mã hàng ERP và cấp phát vật tư theo lệnh sản xuất.",
        requirements: ["Biết tin học văn phòng cơ bản", "Ưu tiên có chứng chỉ xe nâng"],
    },
    {
        id: "job-09",
        code: "JOB-2026-09",
        title: "Công nhân Vận hành Dây chuyền Đóng gói Tự động Hóa",
        perk: "8,5 – 11,5 triệu · Hỗ trợ nhà ở gần KCN",
        park: "Điềm Thụy, Thái Nguyên",
        shift: "Ca ngày / đêm",
        category: "Đóng gói",
        positions: 60,
        deadline: "29/12/2026",
        daysUntilExpiry: 25,
        status: "ACTIVE",
        applicants: 22,
        summary: "Giám sát dây chuyền đóng gói tự động và kiểm tra trọng lượng thành phẩm.",
        requirements: ["Sức khỏe tốt, chịu khó", "Nhận hồ sơ phỏng vấn mỗi ngày"],
    },
    {
        id: "job-10",
        code: "JOB-2026-10",
        title: "Kỹ thuật viên Điện công nghiệp & Bảo trì Hệ thống PLC",
        perk: "12,5 – 17,5 triệu · Đào tạo chứng chỉ an toàn",
        park: "Đình Vũ, Hải Phòng",
        shift: "Hành chính",
        category: "Bảo trì kỹ thuật",
        positions: 15,
        deadline: "30/12/2026",
        daysUntilExpiry: 26,
        status: "ACTIVE",
        applicants: 9,
        summary: "Bảo trì tủ điện điều khiển dây chuyền và hệ thống khí nén nhà máy phụ trợ.",
        requirements: ["Trung cấp/Cao đẳng Điện công nghiệp", "Có thẻ an toàn điện"],
    },
    {
        id: "job-11",
        code: "JOB-2026-11",
        title: "Công nhân Kiểm đếm & Phân loại Sản phẩm Công nghiệp nhẹ",
        perk: "8 – 11 triệu · Thưởng gắn bó 6 tháng",
        park: "Phúc Điền, Hải Dương",
        shift: "Hành chính",
        category: "Kiểm soát chất lượng",
        positions: 70,
        deadline: "31/12/2026",
        daysUntilExpiry: 27,
        status: "ACTIVE",
        applicants: 18,
        summary: "Phân loại lô hàng đóng gói và đối chiếu tem truy xuất nguồn gốc.",
        requirements: ["Không yêu cầu kinh nghiệm", "Ưu tiên ứng viên tại Hải Dương"],
    },
    {
        id: "job-12",
        code: "JOB-2026-12",
        title: "Nhân viên An toàn Lao động & Kiểm soát Môi trường (HSE)",
        perk: "13 – 18 triệu · Yêu cầu chứng chỉ HSE nhóm 2",
        park: "VSIP, Bắc Ninh",
        shift: "Hành chính",
        category: "An toàn lao động",
        positions: 6,
        deadline: "02/12/2026",
        daysUntilExpiry: -2,
        status: "EXPIRED",
        applicants: 7,
        summary: "Giám sát tuân thủ an toàn hóa chất, PCCC và đào tạo hội nhập 5S cho công nhân mới.",
        requirements: ["Có chứng chỉ an toàn nhóm 2", "Kinh nghiệm nhà máy FDI từ 1 năm"],
    },
    {
        id: "job-13",
        code: "JOB-2026-13",
        title: "Công nhân Hàn linh kiện & Kiểm tra ngoại quan (Đợt 1/2027)",
        perk: "9 – 13 triệu · Dự kiến mở tuyển tháng 01/2027",
        park: "Quế Võ, Bắc Ninh",
        shift: "Ca ngày / đêm",
        category: "Điện tử phòng sạch",
        positions: 100,
        deadline: "15/01/2027",
        daysUntilExpiry: 42,
        status: "SCHEDULED",
        scheduledAt: "10/12/2026 08:00",
        applicants: 0,
        summary: "Đợt tuyển dự phòng dây chuyền hàn linh kiện chính xác chuẩn bị cho đơn hàng Q1/2027.",
        requirements: ["Sẵn sàng nhận việc sau Tết dương lịch"],
    },
    {
        id: "job-14",
        code: "JOB-2026-14",
        title: "Kỹ thuật viên Lắp đặt Dây chuyền Cơ điện Nhà máy Mới",
        perk: "14 – 19 triệu · Đang chờ đối tác xác nhận chỉ tiêu",
        park: "Yên Bình, Thái Nguyên",
        shift: "Hành chính",
        category: "Bảo trì kỹ thuật",
        positions: 18,
        deadline: "20/01/2027",
        daysUntilExpiry: 47,
        status: "DRAFT",
        applicants: 4,
        summary: "Lắp đặt và nghiệm thu dây chuyền cơ điện cho phân xưởng mới tại KCN Yên Bình.",
        requirements: ["Đọc bản vẽ lắp đặt cơ khí và điện công nghiệp"],
    },
];

export const INITIAL_MEDIA: MediaAsset[] = [
    {
        id: "media-01",
        filename: "admissions-seminar.webp",
        src: cmsAsset("/media/admissions-seminar.webp"),
        width: 960,
        height: 788,
        sizeBytes: 31_740,
        originType: "ILLUSTRATION",
        usageStatus: "APPROVED",
        defaultAlt: "Quang cảnh hội thảo kết nối cung ứng nhân lực kỹ thuật cao năm 2026 (ảnh minh họa)",
        defaultCaption: "Đại diện Minh Đức Vina trao đổi nhu cầu nhân lực quý I/2027 cùng đối tác sản xuất.",
        usedIn: ["ART-2026-01", "PAGE-HOME"],
        uploadedAt: "01/12/2026",
    },
    {
        id: "media-02",
        filename: "business-team.webp",
        src: cmsAsset("/media/business-team.webp"),
        width: 960,
        height: 780,
        sizeBytes: 66_702,
        originType: "ILLUSTRATION",
        usageStatus: "APPROVED",
        defaultAlt: "Đội ngũ điều phối và tư vấn doanh nghiệp Minh Đức Vina (ảnh minh họa)",
        defaultCaption: "Đội ngũ điều phối hiện trường hỗ trợ hội nhập nhân sự mới tại khu công nghiệp.",
        usedIn: ["ART-2026-01", "SVC-01"],
        uploadedAt: "29/11/2026",
    },
    {
        id: "media-03",
        filename: "flagship-atrium-960.webp",
        src: cmsAsset("/media/flagship-atrium-960.webp"),
        width: 960,
        height: 540,
        sizeBytes: 56_438,
        originType: "AI_CONCEPT",
        usageStatus: "APPROVED",
        defaultAlt: "Không gian kiến trúc ý niệm trung tâm điều phối doanh nghiệp (ảnh minh họa ý niệm)",
        defaultCaption: "Không gian ý niệm trung tâm tư vấn và tiếp đón đối tác doanh nghiệp FDI.",
        usedIn: ["PAGE-ABOUT"],
        uploadedAt: "27/11/2026",
    },
    {
        id: "media-04",
        filename: "minh-duc-logo-lockup.webp",
        src: cmsAsset("/media/minh-duc-logo-lockup.webp"),
        width: 288,
        height: 225,
        sizeBytes: 8_616,
        originType: "COMPANY",
        usageStatus: "APPROVED",
        defaultAlt: "Logo chính thức Công ty Minh Đức Vina",
        defaultCaption: "Bộ nhận diện chính thức Minh Đức Vina sử dụng trên tài liệu đối ngoại.",
        usedIn: ["SVC-PROFILE", "OG-TEMPLATE"],
        uploadedAt: "25/11/2026",
    },
    {
        id: "media-05",
        filename: "minh-duc-mark.png",
        src: cmsAsset("/media/minh-duc-mark.png"),
        width: 96,
        height: 96,
        sizeBytes: 9_140,
        originType: "COMPANY",
        usageStatus: "APPROVED",
        defaultAlt: "Biểu tượng thương hiệu Minh Đức Vina",
        defaultCaption: "Biểu tượng vuông dùng cho favicon, ứng dụng và mẫu OG.",
        usedIn: ["OG-TEMPLATE"],
        uploadedAt: "25/11/2026",
    },
];

const SEED_INITIAL_ARTICLES: ArticleRecord[] = [
    {
        id: "art-01",
        slug: "dau-an-minh-duc-dien-dan-cong-nghiep-2026",
        isSlugLocked: false,
        title: "Dấu ấn kết nối cung ứng nhân lực kỹ thuật cao tại Diễn đàn Công nghiệp Phụ trợ 2026",
        sapo: "Trong hai ngày 26–27/11/2026, Minh Đức Vina đồng hành cùng các nhà máy điện tử và cơ khí chính xác tại Bắc Ninh, Hải Phòng nhằm chuẩn hóa quy trình tiếp nhận, đào tạo và ổn định nguồn nhân lực cho năm kế hoạch 2027.",
        categoryId: "CORPORATE_ACTIVITIES",
        categoryLabel: "Hoạt động doanh nghiệp",
        tags: ["Khu công nghiệp", "Nhân lực FDI", "Đào tạo 5S"],
        audienceScope: "BOTH",
        isFeatured: true,
        coverAssetId: "media-01",
        authorId: "admin-vy",
        authorDisplay: "Ban Biên Tập Minh Đức Vina",
        status: "SCHEDULED",
        updatedAt: "04/12/2026 08:10",
        scheduledAt: "2026-12-04T14:00:00+07:00",
        approvedBy: "Thảo Vy",
        approvedAt: "04/12/2026 08:05",
        hasUnpublishedChanges: false,
        publishedSnapshot: null,
        seoTitle: "Minh Đức Vina tại Diễn đàn Công nghiệp Phụ trợ 2026 | Cung ứng nhân lực FDI",
        seoDescription: "Giải pháp cung ứng, sàng lọc và đào tạo nhân lực kỹ thuật cao cho nhà máy sản xuất linh kiện điện tử tại Bắc Ninh, Hải Phòng.",
        ogMode: "AUTO_TEMPLATE",
        ogTemplateCode: "EVENT_HIGHLIGHT",
        ogAssetId: "media-01",
        relatedArticleIds: ["art-02", "art-03"],
        locales: {
            vi: "SCHEDULED",
            en: "APPROVED",
            "zh-Hans": "IN_REVIEW",
            ko: "DRAFT",
            ja: "MISSING",
        },
        blocks: [
            {
                id: "blk-1",
                type: "heading",
                level: 2,
                text: "1. Chuẩn hóa quy trình tiếp nhận tại nguồn cho nhà máy FDI",
            },
            {
                id: "blk-2",
                type: "paragraph",
                text: "Các doanh nghiệp sản xuất linh kiện quy mô lớn ngày càng đặt tiêu chuẩn cao về tính kỷ luật, khả năng đáp ứng đơn hàng cao điểm và tỷ lệ gắn bó lâu dài. Quy trình sàng lọc tại nguồn kết hợp kiểm tra sức khỏe và tay nghề giúp nhân sự mới hòa nhập nhanh ngay từ tuần đầu tiên.",
            },
            {
                id: "blk-3",
                type: "image",
                assetId: "media-01",
                src: cmsAsset("/media/admissions-seminar.webp"),
                alt: "Quang cảnh hội thảo kết nối cung ứng nhân lực kỹ thuật cao năm 2026 (ảnh minh họa)",
                caption: "Đại diện Minh Đức Vina trao đổi nhu cầu nhân lực quý I/2027 cùng các đối tác sản xuất tại Hà Nội (ảnh minh họa).",
                displaySize: "STANDARD",
            },
            {
                id: "blk-4",
                type: "quote",
                text: "Ổn định nhân sự dây chuyền không bắt đầu từ ngày đầu tiên công nhân vào xưởng, mà từ khâu tư vấn trung thực điều kiện ca làm việc và chuẩn bị tâm thế trước khi nhận việc.",
            },
            {
                id: "blk-5",
                type: "heading",
                level: 2,
                text: "2. Liên kết đào tạo nghề gắn với nhu cầu kỹ thuật thực tế",
            },
            {
                id: "blk-6",
                type: "paragraph",
                text: "Song song với tuyến nhân sự sản xuất trực tiếp, chương trình phối hợp tuyển sinh cao đẳng nghề tại Thái Nguyên và Vĩnh Phúc đang cung ứng ổn định kỹ thuật viên cơ điện tử có chứng chỉ thực hành cho các khu công nghiệp trọng điểm phía Bắc.",
            },
            {
                id: "blk-7",
                type: "list",
                ordered: false,
                items: [
                    "Đánh giá tay nghề đầu vào theo tiêu chuẩn an toàn 5S và ESD của từng xưởng.",
                    "Bố trí điều phối viên hiện trường đồng hành trong 14 ngày hội nhập đầu tiên.",
                    "Đồng bộ lịch phỏng vấn và phản hồi hồ sơ minh bạch theo từng đợt tuyển.",
                ],
            },
            {
                id: "blk-8",
                type: "image",
                assetId: "media-02",
                src: cmsAsset("/media/business-team.webp"),
                alt: "Đội ngũ điều phối viên tư vấn phương án nhân lực tại hiện trường (ảnh minh họa)",
                caption: "Không gian hội nhập đào tạo an toàn lao động và kỹ năng lắp ráp cơ bản trước khi bàn giao về dây chuyền (ảnh minh họa).",
                displaySize: "STANDARD",
            },
        ],
        revisions: [
            {
                id: "rev-01-3",
                version: 3,
                createdAt: "04/12/2026 08:10",
                author: "Thảo Vy",
                summary: "Cập nhật lịch xuất bản 14:00 (GMT+7) và hoàn thiện chú thích ảnh minh họa",
                title: "Dấu ấn kết nối cung ứng nhân lực kỹ thuật cao tại Diễn đàn Công nghiệp Phụ trợ 2026",
                sapo: "Trong hai ngày 26–27/11/2026, Minh Đức Vina đồng hành cùng các nhà máy điện tử và cơ khí chính xác tại Bắc Ninh, Hải Phòng nhằm chuẩn hóa quy trình tiếp nhận, đào tạo và ổn định nguồn nhân lực cho năm kế hoạch 2027.",
                triggerKind: "SCHEDULE",
                blocks: [
                    {
                        id: "rev-01-3-blk-1",
                        type: "heading",
                        level: 2,
                        text: "1. Chuẩn hóa quy trình tiếp nhận tại nguồn cho nhà máy FDI",
                    },
                    {
                        id: "rev-01-3-blk-2",
                        type: "paragraph",
                        text: "Các doanh nghiệp sản xuất linh kiện quy mô lớn ngày càng đặt tiêu chuẩn cao về tính kỷ luật và khả năng đáp ứng đơn hàng cao điểm.",
                    },
                ],
            },
            {
                id: "rev-01-2",
                version: 2,
                createdAt: "03/12/2026 16:40",
                author: "Hoàng Nam",
                summary: "Bổ sung phần liên kết đào tạo nghề tại Thái Nguyên và Vĩnh Phúc",
                title: "Dấu ấn kết nối cung ứng nhân lực kỹ thuật cao tại Diễn đàn Công nghiệp Phụ trợ 2026",
                sapo: "Trong hai ngày 26–27/11/2026, Minh Đức Vina đồng hành cùng các nhà máy điện tử và cơ khí chính xác tại Bắc Ninh, Hải Phòng.",
                triggerKind: "MANUAL_CHECKPOINT",
                blocks: [
                    {
                        id: "rev-01-2-blk-1",
                        type: "paragraph",
                        text: "Chương trình phối hợp tuyển sinh cao đẳng nghề tại Thái Nguyên và Vĩnh Phúc cung ứng kỹ thuật viên cơ điện tử cho khu công nghiệp phía Bắc.",
                    },
                ],
            },
            {
                id: "rev-01-1",
                version: 1,
                createdAt: "02/12/2026 11:00",
                author: "Thảo Vy",
                summary: "Khởi tạo bản nháp từ tóm tắt sự kiện",
                title: "Minh Đức Vina tham dự Diễn đàn Công nghiệp Phụ trợ 2026",
                sapo: "Tổng hợp nội dung trao đổi cùng đối tác nhà máy phía Bắc.",
                triggerKind: "INITIAL",
                blocks: [
                    {
                        id: "rev-01-1-blk-1",
                        type: "paragraph",
                        text: "Tổng hợp trao đổi tại Diễn đàn Công nghiệp Phụ trợ 2026 với các đối tác sản xuất phía Bắc.",
                    },
                ],
            },
        ],
    },
    {
        id: "art-02",
        slug: "chuan-an-toan-5s-va-esd-cho-nhan-su-phong-sach",
        isSlugLocked: false,
        title: "Quy chuẩn hội nhập an toàn 5S và chống tĩnh điện ESD cho nhân sự phòng sạch",
        sapo: "Hướng dẫn chi tiết 4 bước chuẩn bị trước khi nhận việc tại các dây chuyền lắp ráp linh kiện điện tử khu vực Bắc Ninh và Hải Phòng.",
        categoryId: "LABOR_NEWS",
        categoryLabel: "Thông tin về lao động",
        tags: ["Phòng sạch", "An toàn 5S", "Hướng dẫn ứng viên"],
        audienceScope: "B2C",
        isFeatured: false,
        coverAssetId: "media-02",
        authorId: "admin-nam",
        authorDisplay: "Ban Biên Tập Minh Đức Vina",
        status: "IN_REVIEW",
        updatedAt: "03/12/2026 15:20",
        scheduledAt: null,
        seoTitle: "Quy chuẩn hội nhập an toàn 5S & ESD cho nhân sự phòng sạch | Minh Đức Vina",
        seoDescription: "Các lưu ý thiết yếu về trang phục bảo hộ, tác phong phòng sạch và kiểm soát tĩnh điện cho ứng viên nhà máy điện tử.",
        ogMode: "AUTO_TEMPLATE",
        ogTemplateCode: "NEWS_LABOR",
        ogAssetId: "media-02",
        relatedArticleIds: ["art-01", "art-03"],
        locales: {
            vi: "IN_REVIEW",
            en: "DRAFT",
            "zh-Hans": "DRAFT",
            ko: "MISSING",
            ja: "MISSING",
        },
        blocks: [
            {
                id: "blk-2-1",
                type: "heading",
                level: 2,
                text: "Kiểm tra trang phục và vòng chống tĩnh điện trước mỗi ca",
            },
            {
                id: "blk-2-2",
                type: "paragraph",
                text: "Nhân sự mới được hướng dẫn thực hành trực tiếp quy trình mặc đồ phòng sạch, đo điện trở giày/vòng tay ESD và phân vùng lối đi an toàn ngay trong buổi đào tạo hội nhập.",
            },
        ],
        revisions: [
            {
                id: "rev-02-1",
                version: 1,
                createdAt: "03/12/2026 15:20",
                author: "Hoàng Nam",
                summary: "Gửi duyệt biên tập bài hướng dẫn ứng viên phòng sạch",
                title: "Quy chuẩn hội nhập an toàn 5S và chống tĩnh điện ESD cho nhân sự phòng sạch",
                sapo: "Hướng dẫn chi tiết 4 bước chuẩn bị trước khi nhận việc tại các dây chuyền lắp ráp linh kiện điện tử.",
                blocks: [],
            },
        ],
    },
    {
        id: "art-03",
        slug: "ke-hoach-tuyen-dung-quy-1-2027-khu-cong-nghiep-mien-bac",
        isSlugLocked: true,
        title: "Xu hướng nhu cầu nhân lực kỹ thuật tại các khu công nghiệp miền Bắc quý I/2027",
        sapo: "Tổng hợp nhu cầu mở rộng dây chuyền sản xuất điện tử, cơ khí chính xác và kho vận tại Bắc Ninh, Hải Phòng, Thái Nguyên.",
        categoryId: "LABOR_NEWS",
        categoryLabel: "Thông tin về lao động",
        tags: ["Thị trường lao động", "Bắc Ninh", "Hải Phòng"],
        audienceScope: "B2B",
        isFeatured: true,
        coverAssetId: "media-03",
        authorId: "admin-vy",
        authorDisplay: "Ban Biên Tập Minh Đức Vina",
        status: "PUBLISHED",
        updatedAt: "01/12/2026 09:00",
        scheduledAt: null,
        approvedBy: "Thảo Vy",
        approvedAt: "01/12/2026 08:45",
        hasUnpublishedChanges: false,
        publishedSnapshot: {
            slug: "ke-hoach-tuyen-dung-quy-1-2027-khu-cong-nghiep-mien-bac",
            title: "Xu hướng nhu cầu nhân lực kỹ thuật tại các khu công nghiệp miền Bắc quý I/2027",
            sapo: "Tổng hợp nhu cầu mở rộng dây chuyền sản xuất điện tử, cơ khí chính xác và kho vận tại Bắc Ninh, Hải Phòng, Thái Nguyên.",
            seoTitle: "Xu hướng nhân lực kỹ thuật KCN miền Bắc Q1/2027 | Minh Đức Vina",
            seoDescription: "Bức tranh tổng quan nhu cầu tuyển dụng công nhân kỹ thuật, SMT và bảo trì tại các KCN trọng điểm phía Bắc.",
            coverAssetId: "media-03",
            coverAlt: "Không gian hội trường Minh Đức Vina (ảnh minh họa)",
            ogMode: "AUTO_TEMPLATE",
            ogTemplateCode: "NEWS_CORPORATE",
            ogAssetId: "media-03",
            authorDisplay: "Ban Biên Tập Minh Đức Vina",
            categoryId: "LABOR_NEWS",
            categoryLabel: "Thông tin về lao động",
            tags: ["Thị trường lao động", "Bắc Ninh", "Hải Phòng"],
            isFeatured: true,
            version: 1,
            sourceVersion: 1,
            publishedAt: "01/12/2026 09:00",
            approvedTranslations: {
                en: {
                    title: "Q1/2027 Technical Workforce Demand Outlook in Northern Industrial Parks",
                    sapo: "Demand outlook for electronics assembly, precision CNC, and warehouse coordination.",
                    body: "Factories prioritize candidates with automated line readiness and structured onboarding.",
                    seoTitle: "Q1/2027 Northern Vietnam Factory Workforce Outlook",
                    seoDesc: "Recruitment overview for technical operators, SMT, and QC/QA teams in Northern industrial parks.",
                    updatedAt: "01/12/2026 14:00",
                    sourceVersion: 1,
                },
                ko: {
                    title: "2027년 1분기 베트남 북부 산업단지 기술 인력 수요 동향",
                    sapo: "전자 조립, 정밀 가공 및 물류 운영 직군의 채용 수요를 정리했습니다.",
                    body: "생산 현장은 자동화 라인 적응력과 체계적인 안전 교육을 이수한 인력을 선호합니다.",
                    seoTitle: "2027년 1분기 북부 산업단지 인력 동향",
                    seoDesc: "박닌·하이퐁·타이응우옌 공장 기술직 채용 개요.",
                    updatedAt: "02/12/2026 11:20",
                    sourceVersion: 1,
                },
            },
            blocks: [
                {
                    id: "blk-3-1",
                    type: "heading",
                    level: 2,
                    text: "Nhu cầu kỹ thuật viên vận hành và QC/QA tăng ổn định",
                },
                {
                    id: "blk-3-2",
                    type: "paragraph",
                    text: "Các nhà máy ưu tiên nhóm ứng viên có kinh nghiệm thao tác dây chuyền tự động hóa và sẵn sàng đào tạo nâng bậc ngay tại xưởng.",
                },
            ],
        },
        seoTitle: "Xu hướng nhân lực kỹ thuật KCN miền Bắc Q1/2027 | Minh Đức Vina",
        seoDescription: "Bức tranh tổng quan nhu cầu tuyển dụng công nhân kỹ thuật, SMT và bảo trì tại các KCN trọng điểm phía Bắc.",
        ogMode: "AUTO_TEMPLATE",
        ogTemplateCode: "NEWS_CORPORATE",
        ogAssetId: "media-03",
        relatedArticleIds: ["art-01", "art-02"],
        locales: {
            vi: "PUBLISHED",
            en: "PUBLISHED",
            "zh-Hans": "STALE",
            ko: "APPROVED",
            ja: "DRAFT",
        },
        blocks: [
            {
                id: "blk-3-1",
                type: "heading",
                level: 2,
                text: "Nhu cầu kỹ thuật viên vận hành và QC/QA tăng ổn định",
            },
            {
                id: "blk-3-2",
                type: "paragraph",
                text: "Các nhà máy ưu tiên nhóm ứng viên có kinh nghiệm thao tác dây chuyền tự động hóa và sẵn sàng đào tạo nâng bậc ngay tại xưởng.",
            },
        ],
        revisions: [
            {
                id: "rev-03-1",
                version: 1,
                createdAt: "01/12/2026 09:00",
                author: "Thảo Vy",
                summary: "Xuất bản chính thức báo cáo tổng hợp Q1/2027",
                title: "Xu hướng nhu cầu nhân lực kỹ thuật tại các khu công nghiệp miền Bắc quý I/2027",
                sapo: "Tổng hợp nhu cầu mở rộng dây chuyền sản xuất điện tử, cơ khí chính xác và kho vận.",
                triggerKind: "PUBLISH",
                blocks: [
                    {
                        id: "blk-3-1",
                        type: "heading",
                        level: 2,
                        text: "Nhu cầu kỹ thuật viên vận hành và QC/QA tăng ổn định",
                    },
                    {
                        id: "blk-3-2",
                        type: "paragraph",
                        text: "Các nhà máy ưu tiên nhóm ứng viên có kinh nghiệm thao tác dây chuyền tự động hóa và sẵn sàng đào tạo nâng bậc ngay tại xưởng.",
                    },
                ],
            },
        ],
    },
    {
        id: "art-04",
        slug: "ban-nhap-huong-dan-ho-so-tuyen-sinh-2027",
        isSlugLocked: false,
        title: "Lưu ý chuẩn bị hồ sơ xét tuyển chương trình đào tạo nghề liên kết 2027",
        sapo: "Danh mục giấy tờ cần thiết và quy trình tư vấn chọn ngành học gắn kết doanh nghiệp đối tác.",
        categoryId: "CORPORATE_ACTIVITIES",
        categoryLabel: "Hoạt động doanh nghiệp",
        tags: ["Tuyển sinh", "Đào tạo nghề"],
        audienceScope: "B2C",
        isFeatured: false,
        coverAssetId: "media-01",
        authorId: "admin-anh",
        authorDisplay: "Ban Biên Tập Minh Đức Vina",
        status: "DRAFT",
        updatedAt: "03/12/2026 11:30",
        scheduledAt: null,
        seoTitle: "Chuẩn bị hồ sơ xét tuyển đào tạo nghề 2027 | Minh Đức Vina",
        seoDescription: "Danh mục giấy tờ và lịch tiếp nhận hồ sơ tuyển sinh nghề liên kết năm 2027.",
        ogMode: "AUTO_TEMPLATE",
        ogTemplateCode: "NEWS_LABOR",
        ogAssetId: null,
        relatedArticleIds: ["art-01", "art-02"],
        locales: {
            vi: "DRAFT",
            en: "MISSING",
            "zh-Hans": "MISSING",
            ko: "MISSING",
            ja: "MISSING",
        },
        blocks: [
            {
                id: "blk-4-1",
                type: "paragraph",
                text: "Thí sinh chuẩn bị bản sao học bạ, giấy tờ tùy thân hợp lệ và liên hệ bộ phận tư vấn để được hướng dẫn lộ trình thực tập có lương.",
            },
        ],
        revisions: [
            {
                id: "rev-04-1",
                version: 1,
                createdAt: "03/12/2026 11:30",
                author: "Minh Anh",
                summary: "Khởi tạo bản nháp hướng dẫn hồ sơ",
                title: "Lưu ý chuẩn bị hồ sơ xét tuyển chương trình đào tạo nghề liên kết 2027",
                sapo: "Danh mục giấy tờ cần thiết và quy trình tư vấn chọn ngành học.",
                blocks: [],
            },
        ],
    },
];

export const INITIAL_ARTICLES: ArticleRecord[] = SEED_INITIAL_ARTICLES.map((art) => {
    const isPreApproved = art.status === "APPROVED" || art.status === "SCHEDULED" || art.status === "PUBLISHED";
    const latestVersion = art.revisions[0]?.version ?? 1;
    return {
        ...art,
        approvedContentHash: isPreApproved ? computeArticleContentFingerprint(art) : null,
        approvedRevisionVersion: isPreApproved ? latestVersion : null,
    };
});

export const INITIAL_TAXONOMIES: ContentTaxonomy[] = [
    {
        id: "tax-cat-1",
        kind: "CATEGORY",
        name: "Thông tin về lao động",
        slug: "thong-tin-ve-lao-dong",
        scope: "BOTH",
        articleCount: 2,
        locales: { vi: "PUBLISHED", en: "PUBLISHED", "zh-Hans": "APPROVED", ko: "APPROVED", ja: "DRAFT" },
    },
    {
        id: "tax-cat-2",
        kind: "CATEGORY",
        name: "Hoạt động doanh nghiệp",
        slug: "hoat-dong-doanh-nghiep",
        scope: "BOTH",
        articleCount: 2,
        locales: { vi: "PUBLISHED", en: "PUBLISHED", "zh-Hans": "APPROVED", ko: "APPROVED", ja: "DRAFT" },
    },
    {
        id: "tax-tag-1",
        kind: "TAG",
        name: "Khu công nghiệp",
        slug: "khu-cong-nghiep",
        scope: "B2B",
        articleCount: 2,
        locales: { vi: "PUBLISHED", en: "PUBLISHED", "zh-Hans": "APPROVED", ko: "DRAFT", ja: "MISSING" },
    },
    {
        id: "tax-tag-2",
        kind: "TAG",
        name: "Nhân lực FDI",
        slug: "nhan-luc-fdi",
        scope: "B2B",
        articleCount: 2,
        locales: { vi: "PUBLISHED", en: "APPROVED", "zh-Hans": "DRAFT", ko: "DRAFT", ja: "MISSING" },
    },
    {
        id: "tax-tag-3",
        kind: "TAG",
        name: "An toàn 5S",
        slug: "an-toan-5s",
        scope: "B2C",
        articleCount: 2,
        locales: { vi: "PUBLISHED", en: "APPROVED", "zh-Hans": "DRAFT", ko: "MISSING", ja: "MISSING" },
    },
    {
        id: "tax-topic-1",
        kind: "TOPIC",
        name: "Cung ứng nhân lực sản xuất miền Bắc",
        slug: "cung-ung-nhan-luc-mien-bac",
        scope: "B2B",
        articleCount: 3,
        locales: { vi: "PUBLISHED", en: "PUBLISHED", "zh-Hans": "APPROVED", ko: "APPROVED", ja: "DRAFT" },
    },
];

// Strictly 2 levels: 7 parent groups and 14 child public pages (Agents rule)
export const INITIAL_PUBLIC_PAGES: PublicPageItem[] = [
    {
        key: "home",
        group: "1. Trang chủ",
        title: "Trang chủ",
        path: "/",
        isParent: true,
        locales: { vi: "PUBLISHED", en: "PUBLISHED", "zh-Hans": "APPROVED", ko: "APPROVED", ja: "DRAFT" },
        sections: [
            {
                key: "hero",
                label: "Khối mở đầu & Video giới thiệu",
                headline: "Đối tác cung ứng & đào tạo nhân lực cho nhà máy FDI phía Bắc",
                body: "Video giới thiệu doanh nghiệp 132,13 giây tỷ lệ 16:9 cùng 2 nút điều hướng chính: Gửi nhu cầu nhân lực và Tìm việc làm.",
                ctaLabel: "Gửi nhu cầu nhân lực",
                mediaId: "media-03",
            },
            {
                key: "metrics",
                label: "4 chỉ số nổi bật",
                headline: "Năng lực triển khai (số liệu mẫu cần xác minh trước sản xuất)",
                body: "1200+ nhân sự điều phối · 80+ đối tác khu công nghiệp · 15+ năm kinh nghiệm · 95% duy trì ổn định.",
                ctaLabel: "Xem hồ sơ năng lực",
                mediaId: null,
            },
        ],
    },
    {
        key: "about-overview",
        group: "2. Giới thiệu",
        title: "Tổng quan doanh nghiệp",
        path: "/about-us#overview",
        parentKey: "about",
        locales: { vi: "PUBLISHED", en: "PUBLISHED", "zh-Hans": "APPROVED", ko: "DRAFT", ja: "MISSING" },
        sections: [
            {
                key: "intro",
                label: "Giới thiệu chung",
                headline: "Minh Đức Vina — Đồng hành phát triển nguồn nhân lực công nghiệp",
                body: "Tập trung cung ứng, cho thuê lại lao động và liên kết đào tạo nghề tại Bắc Ninh, Hải Phòng, Thái Nguyên, Vĩnh Phúc.",
                ctaLabel: "Liên hệ hợp tác",
                mediaId: "media-03",
            },
        ],
    },
    {
        key: "about-milestones",
        group: "2. Giới thiệu",
        title: "Quá trình phát triển",
        path: "/about-us#milestones",
        parentKey: "about",
        locales: { vi: "PUBLISHED", en: "APPROVED", "zh-Hans": "DRAFT", ko: "DRAFT", ja: "MISSING" },
        sections: [
            {
                key: "timeline",
                label: "Các mốc phát triển",
                headline: "Hành trình chuẩn hóa dịch vụ nhân lực khu công nghiệp",
                body: "Chuỗi cột mốc phát triển mạng lưới điều phối khu công nghiệp Bắc Bộ và chương trình đào tạo liên kết.",
                ctaLabel: "Xem thêm",
                mediaId: null,
            },
        ],
    },
    {
        key: "about-activities",
        group: "2. Giới thiệu",
        title: "Hoạt động doanh nghiệp",
        path: "/about-us#activities",
        parentKey: "about",
        locales: { vi: "PUBLISHED", en: "APPROVED", "zh-Hans": "DRAFT", ko: "MISSING", ja: "MISSING" },
        sections: [
            {
                key: "gallery",
                label: "Hình ảnh hoạt động",
                headline: "Hoạt động tuyển dụng và đào tạo hội nhập",
                body: "Hiển thị 6 nhóm hình ảnh hoạt động thực tế đã kiểm duyệt cùng phân loại minh họa rõ ràng.",
                ctaLabel: "Xem tin hoạt động",
                mediaId: "media-01",
            },
        ],
    },
    {
        key: "about-profile",
        group: "2. Giới thiệu",
        title: "Hồ sơ năng lực",
        path: "/about-us#profile",
        parentKey: "about",
        locales: { vi: "PUBLISHED", en: "PUBLISHED", "zh-Hans": "APPROVED", ko: "APPROVED", ja: "DRAFT" },
        sections: [
            {
                key: "brochure",
                label: "Trình đọc hồ sơ năng lực",
                headline: "Hồ sơ năng lực Minh Đức Vina",
                body: "Mục hồ sơ tích hợp tại /about-us#profile kèm liên kết xem trực tiếp các nhóm dịch vụ doanh nghiệp.",
                ctaLabel: "Xem dịch vụ liên quan",
                mediaId: "media-04",
            },
        ],
    },
    {
        key: "svc-supply",
        group: "3. Dịch vụ doanh nghiệp",
        title: "Cung ứng nhân lực",
        path: "/services/cung-ung-nhan-luc",
        parentKey: "services",
        locales: { vi: "PUBLISHED", en: "PUBLISHED", "zh-Hans": "APPROVED", ko: "APPROVED", ja: "DRAFT" },
        sections: [
            {
                key: "detail",
                label: "Nội dung trụ cột dịch vụ",
                headline: "Cung ứng nhân lực sản xuất & kỹ thuật",
                body: "Sàng lọc ứng viên tại nguồn, kiểm tra tay nghề cơ bản và bàn giao đúng tiến độ mở chuyền.",
                ctaLabel: "Gửi nhu cầu nhân lực",
                mediaId: "media-02",
            },
        ],
    },
    {
        key: "svc-leasing",
        group: "3. Dịch vụ doanh nghiệp",
        title: "Cho thuê lại lao động",
        path: "/services/cho-thue-lai-lao-dong",
        parentKey: "services",
        locales: { vi: "PUBLISHED", en: "APPROVED", "zh-Hans": "DRAFT", ko: "DRAFT", ja: "MISSING" },
        sections: [
            {
                key: "detail",
                label: "Nội dung trụ cột dịch vụ",
                headline: "Cho thuê lại lao động theo mùa vụ và dự án",
                body: "Giải pháp nhân sự linh hoạt tuân thủ đầy đủ quy định lao động và bảo hiểm.",
                ctaLabel: "Nhận tư vấn phương án",
                mediaId: "media-02",
            },
        ],
    },
    {
        key: "jobs-list",
        group: "4. Việc làm",
        title: "Danh sách việc làm nhà máy",
        path: "/jobs",
        parentKey: "jobs",
        locales: { vi: "PUBLISHED", en: "PUBLISHED", "zh-Hans": "DRAFT", ko: "DRAFT", ja: "MISSING" },
        sections: [
            {
                key: "intro",
                label: "Giới thiệu danh mục việc làm",
                headline: "Cơ hội việc làm khu công nghiệp phía Bắc",
                body: "Lọc theo khu công nghiệp, ca làm việc và nhóm vị trí; đồng bộ trực tiếp từ Tin tuyển dụng CMS.",
                ctaLabel: "Ứng tuyển ngay",
                mediaId: null,
            },
        ],
    },
    {
        key: "jobs-guide",
        group: "4. Việc làm",
        title: "Hướng dẫn ứng viên",
        path: "/job-seekers",
        parentKey: "jobs",
        locales: { vi: "PUBLISHED", en: "APPROVED", "zh-Hans": "MISSING", ko: "MISSING", ja: "MISSING" },
        sections: [
            {
                key: "guide",
                label: "Quy trình ứng tuyển minh bạch",
                headline: "Không thu phí tuyển dụng — Hỗ trợ hội nhập từ ngày đầu",
                body: "Thông tin hồ sơ cần mang theo, lịch phỏng vấn và quyền lợi phúc lợi chuẩn tại nhà máy.",
                ctaLabel: "Tìm việc phù hợp",
                mediaId: null,
            },
        ],
    },
    {
        key: "edu-programs",
        group: "5. Đào tạo & Tuyển sinh",
        title: "Chương trình đào tạo nghề",
        path: "/education",
        parentKey: "education",
        locales: { vi: "PUBLISHED", en: "APPROVED", "zh-Hans": "DRAFT", ko: "MISSING", ja: "MISSING" },
        sections: [
            {
                key: "programs",
                label: "Khối đào tạo liên kết",
                headline: "Đào tạo nghề thực hành gắn kết cơ hội việc làm",
                body: "Kết hợp giảng dạy thực tế và thực tập hưởng lương tại doanh nghiệp sản xuất.",
                ctaLabel: "Đăng ký tư vấn",
                mediaId: "media-01",
            },
        ],
    },
    {
        key: "edu-consult",
        group: "5. Đào tạo & Tuyển sinh",
        title: "Tư vấn & Nộp hồ sơ tuyển sinh",
        path: "/consultation",
        parentKey: "education",
        locales: { vi: "PUBLISHED", en: "DRAFT", "zh-Hans": "MISSING", ko: "MISSING", ja: "MISSING" },
        sections: [
            {
                key: "consult",
                label: "Kênh tư vấn lộ trình",
                headline: "Tư vấn chọn ngành và tiếp nhận hồ sơ trực tuyến",
                body: "Kết nối biểu mẫu F05 (tư vấn) và F06 (nộp hồ sơ kèm tài liệu).",
                ctaLabel: "Gửi yêu cầu tư vấn",
                mediaId: null,
            },
        ],
    },
    {
        key: "news-list",
        group: "6. Tin tức & Sự kiện",
        title: "Tin tức & Hoạt động",
        path: "/news",
        parentKey: "news",
        locales: { vi: "PUBLISHED", en: "PUBLISHED", "zh-Hans": "APPROVED", ko: "APPROVED", ja: "DRAFT" },
        sections: [
            {
                key: "header",
                label: "Đầu trang tin tức",
                headline: "Thông tin lao động & hoạt động Minh Đức Vina",
                body: "Phân nhóm B2B/B2C, bài viết nổi bật và danh sách bài mới cập nhật.",
                ctaLabel: "Đọc bài mới",
                mediaId: "media-01",
            },
        ],
    },
    {
        key: "contact-b2b",
        group: "7. Liên hệ",
        title: "Gửi nhu cầu nhân lực (F01)",
        path: "/yeu-cau-nhan-luc",
        parentKey: "contact",
        locales: { vi: "PUBLISHED", en: "PUBLISHED", "zh-Hans": "APPROVED", ko: "APPROVED", ja: "APPROVED" },
        sections: [
            {
                key: "intake",
                label: "Biểu mẫu doanh nghiệp",
                headline: "Gửi nhu cầu nhân lực cho nhà máy",
                body: "Tiếp nhận thông tin quy mô, ca làm việc, thời gian dự kiến và phản hồi phương án phù hợp.",
                ctaLabel: "Gửi nhu cầu nhân lực",
                mediaId: null,
            },
        ],
    },
    {
        key: "contact-general",
        group: "7. Liên hệ",
        title: "Liên hệ chung (F02)",
        path: "/contact",
        parentKey: "contact",
        locales: { vi: "PUBLISHED", en: "PUBLISHED", "zh-Hans": "APPROVED", ko: "APPROVED", ja: "DRAFT" },
        sections: [
            {
                key: "office",
                label: "Văn phòng & Kênh liên hệ",
                headline: "Thông tin liên hệ Minh Đức Vina",
                body: "Địa chỉ văn phòng điều phối Bắc Ninh, Hải Phòng và biểu mẫu liên hệ hợp tác chung.",
                ctaLabel: "Gửi liên hệ",
                mediaId: null,
            },
        ],
    },
];

export const INITIAL_SERVICES: ServicePillar[] = [
    {
        id: "svc-01",
        code: "STAFFING_SUPPLY",
        slug: "cung-ung-nhan-luc",
        title: "Cung ứng nhân lực sản xuất & kỹ thuật",
        audience: "B2B",
        summary: "Tuyển dụng và bàn giao nhân sự sản xuất, kỹ thuật viên vận hành cho các nhà máy FDI tại khu công nghiệp phía Bắc.",
        highlights: ["Sàng lọc tay nghề và sức khỏe tại nguồn", "Hỗ trợ hội nhập an toàn 5S trước khi vào chuyền", "Điều phối viên hiện trường đồng hành theo ca"],
        ctaForm: "F01",
        status: "PUBLISHED",
        seoTitle: "Cung ứng nhân lực nhà máy FDI miền Bắc | Minh Đức Vina",
        seoDesc: "Dịch vụ cung ứng công nhân sản xuất và kỹ thuật viên có sàng lọc tại nguồn cho KCN Bắc Ninh, Hải Phòng, Thái Nguyên.",
        locales: { vi: "PUBLISHED", en: "PUBLISHED", "zh-Hans": "APPROVED", ko: "APPROVED", ja: "DRAFT" },
    },
    {
        id: "svc-02",
        code: "LABOR_LEASING",
        slug: "cho-thue-lai-lao-dong",
        title: "Cho thuê lại lao động theo đợt cao điểm",
        audience: "B2B",
        summary: "Đáp ứng linh hoạt biến động đơn hàng theo mùa vụ với đầy đủ hợp đồng, chấm công và chế độ bảo hiểm theo quy định.",
        highlights: ["Đảm bảo tuân thủ pháp luật lao động", "Quản lý ca kíp và phúc lợi minh bạch", "Điều chỉnh quy mô nhân sự nhanh theo kế hoạch sản xuất"],
        ctaForm: "F01",
        status: "PUBLISHED",
        seoTitle: "Cho thuê lại lao động công nghiệp | Minh Đức Vina",
        seoDesc: "Giải pháp cho thuê lại lao động hợp pháp, linh hoạt cho doanh nghiệp sản xuất khu công nghiệp.",
        locales: { vi: "PUBLISHED", en: "APPROVED", "zh-Hans": "DRAFT", ko: "DRAFT", ja: "MISSING" },
    },
    {
        id: "svc-03",
        code: "HEADHUNT_SKILLED",
        slug: "tuyen-dung-nhan-su-ky-thuat",
        title: "Tuyển dụng kỹ sư & quản lý chuyền sản xuất",
        audience: "B2B",
        summary: "Tìm kiếm kỹ thuật viên PLC/CNC, tổ trưởng ca, chuyên viên QC/QA và nhân sự song ngữ Việt – Hàn/Trung/Nhật.",
        highlights: ["Đánh giá hồ sơ chuyên môn và kinh nghiệm thực tế", "Phỏng vấn sơ bộ theo tiêu chuẩn nhà máy", "Theo dõi giai đoạn thử việc cùng bộ phận nhân sự"],
        ctaForm: "F01",
        status: "PUBLISHED",
        seoTitle: "Tuyển dụng kỹ thuật viên & tổ trưởng sản xuất | Minh Đức Vina",
        seoDesc: "Kết nối kỹ sư, kỹ thuật viên CNC/SMT và quản lý ca sản xuất cho doanh nghiệp FDI.",
        locales: { vi: "PUBLISHED", en: "APPROVED", "zh-Hans": "DRAFT", ko: "MISSING", ja: "MISSING" },
    },
    {
        id: "svc-04",
        code: "ENROLLMENT",
        slug: "lien-ket-dao-tao-tuyen-sinh",
        title: "Liên kết đào tạo nghề & tuyển sinh thực hành",
        audience: "B2C",
        summary: "Phối hợp các trường cao đẳng, trung cấp nghề đào tạo học viên ngành điện công nghiệp, cơ điện tử gắn với cơ hội thực tập.",
        highlights: ["Lộ trình học thực hành kết hợp trải nghiệm xưởng", "Tư vấn hồ sơ xét tuyển minh bạch", "Kết nối việc làm sau tốt nghiệp theo nhu cầu đối tác"],
        ctaForm: "F05",
        status: "PUBLISHED",
        seoTitle: "Liên kết đào tạo nghề & tuyển sinh thực hành | Minh Đức Vina",
        seoDesc: "Chương trình tư vấn và xét tuyển đào tạo nghề gắn kết cơ hội việc làm nhà máy.",
        locales: { vi: "PUBLISHED", en: "DRAFT", "zh-Hans": "MISSING", ko: "MISSING", ja: "MISSING" },
    },
    {
        id: "svc-05",
        code: "ORG_SETUP_SOFTWARE",
        slug: "ho-tro-van-hanh-nhan-su-kcn",
        title: "Tư vấn tổ chức quy trình tiếp nhận & ổn định nhân sự",
        audience: "B2B",
        summary: "Hỗ trợ doanh nghiệp mới đầu tư thiết lập quy trình hội nhập công nhân, lịch xe đưa đón và điều phối lưu trú khu công nghiệp.",
        highlights: ["Thiết lập lịch hội nhập 5S & nội quy xưởng", "Phối hợp tổ chức tuyến xe và nhà ở gần KCN", "Báo cáo tổng hợp tình hình tiếp nhận định kỳ"],
        ctaForm: "F01",
        status: "DRAFT",
        seoTitle: "Tư vấn quy trình tiếp nhận nhân sự nhà máy mới | Minh Đức Vina",
        seoDesc: "Đồng hành cùng nhà máy mới chuẩn hóa quy trình tiếp nhận, đào tạo hội nhập và điều phối phúc lợi công nhân.",
        locales: { vi: "DRAFT", en: "MISSING", "zh-Hans": "MISSING", ko: "MISSING", ja: "MISSING" },
    },
];

export const INITIAL_ADMISSIONS: AdmissionsProgram[] = [
    {
        id: "adm-01",
        code: "EDU-CD-CDT-2027",
        kind: "TRAINING_PROGRAM",
        title: "Cao đẳng thực hành Cơ điện tử & Tự động hóa (Khóa 2027)",
        partnerOrUnit: "Trường Cao đẳng Công nghiệp Liên kết Bắc Bộ",
        location: "Thái Nguyên · Bắc Ninh",
        intakeWindow: "01/12/2026 – 30/03/2027",
        slots: 120,
        leadCount: 6,
        status: "ACTIVE",
    },
    {
        id: "adm-02",
        code: "EDU-TC-CNC-2027",
        kind: "TRAINING_PROGRAM",
        title: "Trung cấp Gia công CNC & Điện công nghiệp PLC",
        partnerOrUnit: "Trung tâm Đào tạo Nghề Thực hành Hải Phòng",
        location: "Hải Phòng",
        intakeWindow: "01/12/2026 – 15/04/2027",
        slots: 80,
        leadCount: 5,
        status: "ACTIVE",
    },
    {
        id: "adm-03",
        code: "INT-MDV-01",
        kind: "INTERNAL_OPENING",
        title: "Chuyên viên Điều phối Hiện trường Khu công nghiệp",
        partnerOrUnit: "Văn phòng Minh Đức Vina Bắc Ninh",
        location: "KCN Quế Võ, Bắc Ninh",
        intakeWindow: "Đang tuyển liên tục",
        slots: 3,
        leadCount: 4,
        status: "ACTIVE",
    },
    {
        id: "adm-04",
        code: "INT-MDV-02",
        kind: "INTERNAL_OPENING",
        title: "Chuyên viên Đối ngoại Doanh nghiệp FDI (Tiếng Hàn / Trung)",
        partnerOrUnit: "Văn phòng Điều hành Hà Nội",
        location: "Hà Nội · Hải Phòng",
        intakeWindow: "Đang tuyển Q1/2027",
        slots: 2,
        leadCount: 2,
        status: "ACTIVE",
    },
];

export const INITIAL_TRANSLATIONS: TranslationItem[] = [
    {
        id: "tr-01",
        entityType: "ARTICLE",
        entityCode: "ART-2026-01",
        titleVi: "Dấu ấn kết nối cung ứng nhân lực kỹ thuật cao tại Diễn đàn Công nghiệp Phụ trợ 2026",
        sourceUpdatedAt: "04/12/2026 08:10",
        locales: {
            en: {
                status: "APPROVED",
                title: "Highlights of Technical Workforce Supply Collaboration at the 2026 Supporting Industry Forum",
                summary: "Over November 26–27, 2026, Minh Duc Vina partnered with electronics and precision manufacturing plants in Bac Ninh and Hai Phong.",
                body: "Large-scale component manufacturers increasingly emphasize workplace discipline, peak-order readiness, and long-term retention.",
                seoTitle: "Minh Duc Vina at 2026 Supporting Industry Forum",
                seoDesc: "Workforce supply, screening, and 5S onboarding solutions for FDI factories in Northern Vietnam.",
                updatedAt: "04/12/2026 08:25",
                reviewer: "Thảo Vy",
            },
            "zh-Hans": {
                status: "IN_REVIEW",
                title: "2026年配套产业论坛：明德Vina高技能人才供应合作成果",
                summary: "2026年11月26日至27日，明德Vina携手北宁与海防电子及精密机械制造企业。",
                body: "大型零部件制造企业日益重视产线纪律、旺季订单交付能力以及员工长期留任率。",
                seoTitle: "明德Vina出席2026年配套产业论坛",
                seoDesc: "面向越南北部工业园区外资制造企业的人才供应与5S入职培训方案。",
                updatedAt: "03/12/2026 19:15",
            },
            ko: {
                status: "DRAFT",
                title: "2026 부대산업 포럼에서 민득비나(Minh Duc Vina)의 기술 인력 공급 협력 성과",
                summary: "2026년 11월 26~27일 양일간 민득비나는 박닌 및 하이퐁 전자·정밀기계 공장과 협력 논의를 진행했습니다.",
                body: "대규모 부품 제조 기업들은 현장 규율과 성수기 물량 대응력, 장기 근속률을 핵심 기준으로 삼고 있습니다.",
                seoTitle: "2026 부대산업 포럼 민득비나 인력 솔루션",
                seoDesc: "베트남 북부 산업단지 FDI 공장을 위한 인력 공급 및 5S 입직 교육 지원.",
                updatedAt: "03/12/2026 17:40",
            },
            ja: {
                status: "MISSING",
                title: "",
                summary: "",
                body: "",
                seoTitle: "",
                seoDesc: "",
                updatedAt: "—",
            },
        },
    },
    {
        id: "tr-02",
        entityType: "ARTICLE",
        entityCode: "ART-2026-03",
        titleVi: "Xu hướng nhu cầu nhân lực kỹ thuật tại các khu công nghiệp miền Bắc quý I/2027",
        sourceUpdatedAt: "03/12/2026 10:00",
        locales: {
            en: {
                status: "PUBLISHED",
                title: "Q1/2027 Technical Workforce Demand Outlook in Northern Industrial Parks",
                summary: "Demand outlook for electronics assembly, precision CNC, and warehouse coordination.",
                body: "Factories prioritize candidates with automated line readiness and structured onboarding.",
                seoTitle: "Q1/2027 Northern Vietnam Factory Workforce Outlook",
                seoDesc: "Recruitment overview for technical operators, SMT, and QC/QA teams in Northern industrial parks.",
                updatedAt: "01/12/2026 14:00",
                reviewer: "Thảo Vy",
            },
            "zh-Hans": {
                status: "STALE",
                title: "2027年第一季度越南北部工业园技术用工需求趋势",
                summary: "汇集电子装配、精密机械及仓储调度岗位需求（原文已更新，待校对）。",
                body: "制造企业优先录用具备自动化产线适应能力并愿意参加入职技能提升培训的候选人。",
                seoTitle: "2027年Q1越南北部工业园用工趋势",
                seoDesc: "北宁、海防与太原工业园区技术岗位招聘需求概览。",
                updatedAt: "29/11/2026 16:00",
            },
            ko: {
                status: "APPROVED",
                title: "2027년 1분기 베트남 북부 산업단지 기술 인력 수요 동향",
                summary: "전자 조립, 정밀 가공 및 물류 운영 직군의 채용 수요를 정리했습니다.",
                body: "생산 현장은 자동화 라인 적응력과 체계적인 안전 교육을 이수한 인력을 선호합니다.",
                seoTitle: "2027년 1분기 북부 산업단지 인력 동향",
                seoDesc: "박닌·하이퐁·타이응우옌 공장 기술직 채용 개요.",
                updatedAt: "02/12/2026 11:20",
                reviewer: "Hoàng Nam",
            },
            ja: {
                status: "DRAFT",
                title: "2027年第1四半期 ベトナム北部工業団地における技術人材需要の動向",
                summary: "電子組立・精密加工・物流管理分野における採用見通し。",
                body: "製造現場では自動化ラインへの適応力と安全衛生5Sの基礎を備えた人材が重視されています。",
                seoTitle: "2027年Q1 ベトナム北部工場の人材需要",
                seoDesc: "バクニン・ハイフォン・タイグエン地域の技術系採用動向。",
                updatedAt: "02/12/2026 15:10",
            },
        },
    },
    {
        id: "tr-03",
        entityType: "SERVICE",
        entityCode: "SVC-STAFFING",
        titleVi: "Cung ứng nhân lực sản xuất & kỹ thuật",
        sourceUpdatedAt: "28/11/2026 09:00",
        locales: {
            en: {
                status: "PUBLISHED",
                title: "Manufacturing & Technical Workforce Supply",
                summary: "End-to-end screening, onboarding, and shift coordination for FDI plants.",
                body: "Pre-screened operators and technical staff delivered on schedule across Northern industrial parks.",
                seoTitle: "Manufacturing Workforce Supply | Minh Duc Vina",
                seoDesc: "Reliable factory staffing and technical workforce onboarding in Northern Vietnam.",
                updatedAt: "29/11/2026 10:30",
                reviewer: "Thảo Vy",
            },
            "zh-Hans": {
                status: "APPROVED",
                title: "制造与技术人才供应服务",
                summary: "为外资制造工厂提供源头筛选、入职安全培训及班次协调支持。",
                body: "根据产线爬坡进度按期交付生产操作员与技术维护人员。",
                seoTitle: "制造与技术人才供应 | 明德Vina",
                seoDesc: "面向越南北部工业园区的外资制造企业人才供应方案。",
                updatedAt: "30/11/2026 09:45",
                reviewer: "Thảo Vy",
            },
            ko: {
                status: "APPROVED",
                title: "생산 및 기술 인력 공급 서비스",
                summary: "FDI 공장을 위한 원천 선발, 안전 교육 및 교대 근무 지원.",
                body: "생산 라인 증설 일정에 맞추어 검증된 생산직 및 기술 인력을 적시에 공급합니다.",
                seoTitle: "생산·기술 인력 공급 | 민득비나",
                seoDesc: "베트남 북부 산업단지 FDI 공장을 위한 맞춤형 인력 공급 서비스.",
                updatedAt: "30/11/2026 11:00",
                reviewer: "Hoàng Nam",
            },
            ja: {
                status: "DRAFT",
                title: "製造・技術人材供給サービス",
                summary: "外資系工場向けの事前選考、安全教育および現場フォロー支援。",
                body: "生産ラインの立ち上げ計画に合わせて製造・技術スタッフを安定供給します。",
                seoTitle: "製造・技術人材供給 | Minh Duc Vina",
                seoDesc: "ベトナム北部工業団地向けの人材供給・定着支援サービス。",
                updatedAt: "01/12/2026 10:15",
            },
        },
    },
    {
        id: "tr-04",
        entityType: "PAGE",
        entityCode: "PAGE-CONTACT-F01",
        titleVi: "Trang Gửi nhu cầu nhân lực doanh nghiệp (F01)",
        sourceUpdatedAt: "25/11/2026 14:00",
        locales: {
            en: {
                status: "PUBLISHED",
                title: "Submit Corporate Workforce Request",
                summary: "Share factory location, headcount, shift schedule, and start timeline.",
                body: "Our B2B coordination team reviews your submission and prepares a staffing plan.",
                seoTitle: "Submit Workforce Request | Minh Duc Vina",
                seoDesc: "Send corporate staffing requirements for factories in Northern Vietnam.",
                updatedAt: "26/11/2026 09:00",
                reviewer: "Thảo Vy",
            },
            "zh-Hans": {
                status: "APPROVED",
                title: "提交企业用工需求",
                summary: "填写工厂所在工业区、人数需求、班制及预计到岗时间。",
                body: "商务协调团队将在评估后为您对接合适的招聘与培训方案。",
                seoTitle: "提交企业用工需求 | 明德Vina",
                seoDesc: "向明德Vina发送越南北部工业园工厂用工需求表。",
                updatedAt: "26/11/2026 11:00",
                reviewer: "Thảo Vy",
            },
            ko: {
                status: "APPROVED",
                title: "기업 인력 요청 접수",
                summary: "공장 위치, 필요 인원, 교대 근무 형태 및 투입 일정을 입력해 주세요.",
                body: "기업 전담 매니저가 검토 후 맞춤형 충원 일정을 안내해 드립니다.",
                seoTitle: "기업 인력 요청 | 민득비나",
                seoDesc: "베트남 북부 공장 인력 수요 접수 페이지.",
                updatedAt: "26/11/2026 14:20",
                reviewer: "Hoàng Nam",
            },
            ja: {
                status: "APPROVED",
                title: "企業向け人材ニーズのお問い合わせ",
                summary: "工場所在地、必要人数、シフト形態および希望時期をご入力ください。",
                body: "法人担当チームが内容を確認し、採用・配置プランをご案内いたします。",
                seoTitle: "企業向け人材ニーズ受付 | Minh Duc Vina",
                seoDesc: "ベトナム北部工業団地向け人材要望フォーム。",
                updatedAt: "26/11/2026 16:00",
                reviewer: "Thảo Vy",
            },
        },
    },
];

// Approved notification types only; zero PII beyond masked code/form
export const INITIAL_NOTIFICATIONS: NotificationItem[] = [
    {
        id: "notif-01",
        type: "DUPLICATE_PENDING",
        title: "Phát hiện cặp hồ sơ ứng tuyển có dấu hiệu trùng lặp cần đối chiếu",
        meta: "MDV-F03-9X2P1L · JOB-2026-01 · 12 phút trước",
        timeGroup: "Hôm nay",
        unread: true,
        targetRoute: "/leads/duplicates",
    },
    {
        id: "notif-02",
        type: "LEAD_NEW",
        title: "Hồ sơ doanh nghiệp mới chưa phân công phụ trách",
        meta: "MDV-F01-7K4M2P · KCN Yên Phong · 26 giờ trước",
        timeGroup: "Hôm nay",
        unread: true,
        targetRoute: "/leads?form=F01&open=MDV-F01-7K4M2P",
    },
    {
        id: "notif-03",
        type: "JOB_EXPIRY",
        title: "2 tin tuyển dụng sắp hết hạn trong vòng 3 ngày tới",
        meta: "JOB-2026-01, JOB-2026-02 · 2 giờ trước",
        timeGroup: "Hôm nay",
        unread: true,
        targetRoute: "/jobs",
    },
    {
        id: "notif-04",
        type: "EXPORT_BLOCK",
        title: "2 hồ sơ F03 đang được giữ lại khỏi lượt xuất Google Sheets",
        meta: "Kiểm tra tiền xuất · Đang bật giữ trùng · 4 giờ trước",
        timeGroup: "Hôm qua",
        unread: true,
        targetRoute: "/exports",
    },
    {
        id: "notif-05",
        type: "SECURITY_ALERT",
        title: "Phiên đăng nhập quản trị được xác thực thành công qua MFA",
        meta: "Tài khoản Thảo Vy · IP •••.•••.12.40 · Hôm qua",
        timeGroup: "Hôm qua",
        unread: false,
        targetRoute: "/settings/security",
    },
];

export const INITIAL_AUDIT_EVENTS: AuditEvent[] = [
    {
        id: "aud-01",
        at: "04/12/2026 08:15",
        actorName: "Thảo Vy",
        action: "ADMIN_LOGIN_MFA",
        objectCode: "SESSION-8421",
        ipMasked: "113.190.•••.40",
        detail: "Đăng nhập xác thực 2 lớp TOTP thành công",
    },
    {
        id: "aud-02",
        at: "04/12/2026 05:12",
        actorName: "Hệ thống",
        action: "DUPLICATE_HOLD_SET",
        objectCode: "MDV-F03-9X2P1L",
        ipMasked: "10.0.•••.12",
        detail: "Khớp phone_e164 + JOB-2026-01; gán export_hold = DUPLICATE_REVIEW",
    },
    {
        id: "aud-03",
        at: "03/12/2026 18:00",
        actorName: "Hệ thống",
        action: "EXPORT_CSV_SIMULATED",
        objectCode: "EXP-20261203",
        ipMasked: "10.0.•••.12",
        detail: "Xuất thủ công CSV 58 hồ sơ hợp lệ (bỏ qua 2 hồ sơ đang giữ trùng)",
    },
    {
        id: "aud-04",
        at: "02/12/2026 16:05",
        actorName: "Hoàng Nam",
        action: "LEAD_UPDATED",
        objectCode: "MDV-F03-4K1M8B",
        ipMasked: "113.190.•••.42",
        detail: "Chuyển trạng thái CONTACTED -> INTERVIEW_SCHEDULED",
    },
    {
        id: "aud-05",
        at: "01/12/2026 14:18",
        actorName: "Thảo Vy",
        action: "CONTENT_PUBLISHED",
        objectCode: "ART-2026-03",
        ipMasked: "113.190.•••.40",
        detail: "Xuất bản bài viết phiên bản vi và en lên danh mục công khai",
    },
];

export const INITIAL_EXPORT_RUNS: ExportRunRecord[] = [
    {
        id: "EXP-20261203",
        at: "03/12/2026 18:00",
        format: "CSV",
        dataset: "Tất cả biểu mẫu (F01–F06)",
        rowCount: 58,
        heldCount: 2,
        status: "COMPLETED",
        actor: "Thảo Vy",
    },
    {
        id: "EXP-20261201",
        at: "01/12/2026 18:00",
        format: "XLSX",
        dataset: "Doanh nghiệp (F01) & Ứng tuyển (F03)",
        rowCount: 36,
        heldCount: 1,
        status: "COMPLETED",
        actor: "Hoàng Nam",
    },
    {
        id: "EXP-20261130",
        at: "30/11/2026 11:20",
        format: "GOOGLE_SHEETS",
        dataset: "Đồng bộ 6 tab (F01–F06)",
        rowCount: 0,
        heldCount: 1,
        status: "BLOCKED_NOT_ACTIVATED",
        actor: "Thảo Vy",
    },
];

export const ZBS_TEMPLATES = [
    {
        id: "ZBS-T1-RECEIPT",
        name: "Xác nhận tiếp nhận hồ sơ (Tag 1 — Giao dịch)",
        tag: "Tag 1 · Giao dịch",
        variables: "{reference_code}, {form_label}, {received_date}",
        consentRule: "Bắt buộc checkbox zalo_notify_consent = true & số di động +84",
        status: "Chưa kích hoạt (chờ cấu hình kênh)",
    },
    {
        id: "ZBS-T2-INTERVIEW",
        name: "Nhắc lịch phỏng vấn / tư vấn (Tag 2 — Chăm sóc KH)",
        tag: "Tag 2 · CSKH",
        variables: "{reference_code}, {position_or_program_title}, {interview_time}, {hotline}",
        consentRule: "Chỉ gửi cho F03/F04/F05 khi trạng thái Hẹn phỏng vấn & không opt-out",
        status: "Chưa kích hoạt (chờ cấu hình kênh)",
    },
    {
        id: "ZBS-T1-ADMIN",
        name: "Cảnh báo vận hành khẩn cho quản trị viên",
        tag: "Tag 1 · Nội bộ",
        variables: "{alert_type}, {count}, {timestamp}",
        consentRule: "Tài khoản ADMIN đăng ký nhận thông báo dự phòng",
        status: "Chưa kích hoạt (chờ cấu hình kênh)",
    },
];

export const DEMO_ZALO_THREADS = [
    {
        id: "zalo-th-01",
        senderName: "Ứng viên DEMO 01",
        refCode: "MDV-F03-9X2P1L",
        preview: "Em muốn hỏi lịch phỏng vấn chiều mai tại Bắc Ninh cần mang giấy tờ gì ạ?",
        time: "09:14",
        messages: [
            { from: "user", text: "Em chào anh/chị, em vừa nộp hồ sơ JOB-2026-01 mã MDV-F03-9X2P1L.", time: "09:12" },
            { from: "admin", text: "Chào bạn, bộ phận tuyển dụng đã ghi nhận lịch phỏng vấn lúc 14:00 tại văn phòng Quế Võ.", time: "09:13" },
            { from: "user", text: "Em muốn hỏi lịch phỏng vấn chiều mai tại Bắc Ninh cần mang giấy tờ gì ạ?", time: "09:14" },
        ],
    },
    {
        id: "zalo-th-02",
        senderName: "Doanh nghiệp DEMO 02",
        refCode: "MDV-F01-7K4M2P",
        preview: "Bên mình cần bổ sung thêm 20 nhân sự ca đêm vào tuần sau.",
        time: "Hôm qua",
        messages: [
            { from: "user", text: "Chào Minh Đức Vina, công ty DEMO-0001 muốn trao đổi lịch khảo sát KCN Yên Phong.", time: "Hôm qua 15:20" },
            { from: "admin", text: "Dạ cảm ơn anh/chị, điều phối viên đang tổng hợp phương án gửi qua email.", time: "Hôm qua 15:35" },
            { from: "user", text: "Bên mình cần bổ sung thêm 20 nhân sự ca đêm vào tuần sau.", time: "Hôm qua 16:05" },
        ],
    },
];

export const DEMO_INTEGRATIONS_CATALOG = [
    { id: "int-meta", name: "Meta Pixel", category: "Đo lường quảng cáo", status: "Mô phỏng", iconKey: "meta" },
    { id: "int-tiktok", name: "TikTok Pixel", category: "Đo lường quảng cáo", status: "Mô phỏng", iconKey: "tiktok" },
    { id: "int-ab", name: "A/B Testing Engine", category: "Thử nghiệm nội dung", status: "Mô phỏng", iconKey: "ab" },
    { id: "int-crm", name: "CRM / ATS / ERP Connector", category: "Đồng bộ nghiệp vụ", status: "Mô phỏng", iconKey: "crm" },
    { id: "int-webhook", name: "Outbound Webhook", category: "Sự kiện hệ thống", status: "Mô phỏng", iconKey: "webhook" },
    { id: "int-social", name: "Đăng bài tự động (AI-10)", category: "Phân phối mạng xã hội", status: "Mô phỏng", iconKey: "social" },
];

export interface AiChannelPreset {
    id: "seo" | "facebook" | "zalo" | "tiktok";
    title: string;
    subtitle: string;
    badge: string;
    draftTitle: string;
    draftLead: string;
    sec1H: string;
    sec1P: string;
    sec2H: string;
    sec2P: string;
    wordCount: number;
    readMinutes: number;
}

export const AI_CHANNEL_PRESETS: Record<AiChannelPreset["id"], AiChannelPreset> = {
    seo: {
        id: "seo",
        title: "Bài SEO",
        subtitle: "Chuẩn cấu trúc tìm kiếm",
        badge: "AI-01 · Bài SEO",
        draftTitle: "Minh Đức Vina khởi động đợt cung ứng 120 nhân sự lắp ráp điện tử tại KCN Yên Phong",
        draftLead: "Đáp ứng kế hoạch mở rộng dây chuyền quý I/2027, Minh Đức Vina triển khai chương trình tuyển dụng và đào tạo đầu vào cho 120 kỹ thuật viên lắp ráp linh kiện tại Bắc Ninh với đầy đủ phúc lợi xe đưa đón.",
        sec1H: "1. Tiêu chuẩn sàng lọc và hội nhập hiện trường",
        sec1P: "Toàn bộ ứng viên được kiểm tra tay nghề, hướng dẫn quy trình an toàn 5S và bàn giao đúng tiến độ ca ngày/đêm theo tiêu chuẩn đối tác sản xuất FDI tại khu vực miền Bắc.",
        sec2H: "2. Quyền lợi và lộ trình gắn bó ổn định",
        sec2P: "Hỗ trợ ký túc xá gần khu công nghiệp, thưởng chuyên cần hàng tháng và đào tạo nâng bậc cho nhân sự có thâm niên từ 6 tháng trở lên.",
        wordCount: 168,
        readMinutes: 2,
    },
    facebook: {
        id: "facebook",
        title: "Facebook",
        subtitle: "Bài đăng tuyển dụng",
        badge: "AI-01 · Facebook Fanpage",
        draftTitle: "Cơ hội việc làm lắp ráp linh kiện điện tử tại KCN Yên Phong — Đào tạo từ đầu, có xe đưa đón",
        draftLead: "Đợt tiếp nhận 120 vị trí cho quý I/2027 cùng Minh Đức Vina. Quy trình phỏng vấn minh bạch, không thu phí tuyển dụng, hỗ trợ xếp lịch nhận việc ngay trong tuần.",
        sec1H: "Thông tin vị trí & phúc lợi tham khảo",
        sec1P: "• Làm việc trong môi trường phòng sạch tại KCN Yên Phong, Bắc Ninh.\n• Có tuyến xe đưa đón khu vực lân cận, hỗ trợ ký túc xá và đào tạo an toàn 5S trước khi vào chuyền.",
        sec2H: "Hướng dẫn đăng ký",
        sec2P: "Ứng viên điền trực tiếp biểu mẫu tuyển dụng chính thức của Minh Đức Vina để điều phối viên liên hệ xác nhận lịch phỏng vấn.",
        wordCount: 118,
        readMinutes: 1,
    },
    zalo: {
        id: "zalo",
        title: "Zalo",
        subtitle: "Tin ngắn gửi đối tác",
        badge: "AI-01 · Zalo OA",
        draftTitle: "Thông báo lịch tiếp nhận đợt 1 — 120 vị trí lắp ráp KCN Yên Phong",
        draftLead: "Minh Đức Vina kính gửi thông tin đợt tuyển dụng trọng điểm tháng 12/2026 dành cho ứng viên khu vực Bắc Ninh và các tỉnh lân cận.",
        sec1H: "Thời gian & địa điểm tiếp nhận",
        sec1P: "Từ 08:30 đến 16:00 (thứ Hai – thứ Bảy) tại văn phòng điều phối Minh Đức Vina Bắc Ninh.",
        sec2H: "Hồ sơ cần chuẩn bị",
        sec2P: "Mang theo CCCD bản gốc để đối chiếu. Đội ngũ điều phối hỗ trợ hoàn thiện hồ sơ miễn phí tại quầy.",
        wordCount: 96,
        readMinutes: 1,
    },
    tiktok: {
        id: "tiktok",
        title: "Kịch bản TikTok",
        subtitle: "Video tuyển dụng 45s",
        badge: "AI-01 · Kịch bản TikTok",
        draftTitle: 'Mở đầu 0–5s: "Một buổi sáng nhận việc tại khu công nghiệp Yên Phong diễn ra như thế nào?"',
        draftLead: "Cảnh quay sáng sủa xe đưa đón nhân sự tới khu công nghiệp, kết hợp lời dẫn chân thực từ điều phối viên Minh Đức Vina.",
        sec1H: "Phân cảnh 6–30s (Quy trình đào tạo & môi trường)",
        sec1P: "Quay nhanh lớp hướng dẫn an toàn 5S, khu ăn trưa sạch sẽ và 1 câu chia sẻ thực tế của nhân sự mới hòa nhập trong tuần đầu tiên.",
        sec2H: "Phân cảnh 31–45s (Kêu gọi hành động)",
        sec2P: "Hiển thị thông tin đợt tuyển 120 vị trí không thu phí và hướng dẫn bấm đường dẫn đăng ký chính thức trên trang của Minh Đức Vina.",
        wordCount: 112,
        readMinutes: 1,
    },
};

// Strictly ONLY DEMO AI modules (AI-03, AI-04, AI-07, AI-08, AI-09, AI-10). AI-05 & AI-06 EXCLUDED!
export const DEMO_AI_SANDBOXES = [
    {
        code: "AI-03",
        title: "Trợ lý tư vấn 24/7 (Chatbot)",
        desc: "Mô phỏng hội thoại giải đáp câu hỏi thường gặp về tuyển dụng và đào tạo; không đọc CV thật.",
        samplePrompt: "Ứng viên hỏi về tuyến xe đưa đón KCN Quế Võ và điều kiện ký túc xá.",
        sampleOutput: "KCN Quế Võ có 4 tuyến xe đưa đón từ Bắc Giang, Hải Dương và nội tỉnh Bắc Ninh. Đăng ký ký túc xá tại quầy hội nhập ngày nhận việc.",
    },
    {
        code: "AI-04",
        title: "Trợ lý soạn mô tả công việc (JD)",
        desc: "Mô phỏng gợi ý cấu trúc tin tuyển dụng từ danh sách mẫu đã chuẩn hóa.",
        samplePrompt: "Soạn bản nháp JD Kỹ thuật viên kiểm tra chất lượng QC/QA phòng sạch.",
        sampleOutput: "Đã tạo khung 3 phần: Tóm tắt công việc, Yêu cầu ca làm việc, Phúc lợi chuẩn. Biên tập viên rà soát lại mức lương trước khi lưu.",
    },
    {
        code: "AI-07",
        title: "Diễn giải chỉ số vận hành",
        desc: "Mô phỏng tóm tắt xu hướng hồ sơ theo tuần từ số liệu tổng hợp (không thay thế báo cáo SQL).",
        samplePrompt: "Tóm tắt biến động hồ sơ F01 và F03 trong 4 tuần gần nhất.",
        sampleOutput: "Tổng hồ sơ tăng từ 11 lên 19/tuần; nhóm F03 chiếm tỷ trọng lớn nhất và có 2 cặp trùng lặp đang chờ rà soát thủ công.",
    },
    {
        code: "AI-08",
        title: "Xưởng kịch bản ảnh & video",
        desc: "Mô phỏng gợi ý bố cục hình ảnh truyền thông và tỷ lệ khung hình chuẩn không gọi API tạo ảnh.",
        samplePrompt: "Đề xuất storyboard video 30s giới thiệu khóa đào tạo Cơ điện tử 2027.",
        sampleOutput: "3 khung hình 16:9: (1) Xưởng thực hành PLC, (2) Giảng viên hướng dẫn 1:1, (3) Bảng thông tin xét tuyển minh bạch.",
    },
    {
        code: "AI-09",
        title: "Gợi ý chiến dịch & chủ đề",
        desc: "Mô phỏng danh sách chủ đề nội dung theo mùa tuyển dụng cho B2B và B2C.",
        samplePrompt: "Đề xuất 4 chủ đề bài viết thu hút doanh nghiệp FDI quý I/2027.",
        sampleOutput: "1. Quy trình chuẩn bị nhân lực mở chuyền sau Tết · 2. Đào tạo 5S trước bàn giao · 3. Giải pháp lao động thời vụ · 4. Hồ sơ năng lực khu vực Hải Phòng.",
    },
    {
        code: "AI-10",
        title: "Điều phối đăng tự động có kiểm soát",
        desc: "Mô phỏng danh sách kênh cho phép, lịch đăng dự kiến và công tắc tạm dừng khẩn cấp.",
        samplePrompt: "Kiểm tra hàng đợi phân phối mẫu sang Fanpage & Zalo OA.",
        sampleOutput: "Chế độ an toàn đang BẬT: mọi bài viết vẫn yêu cầu biên tập viên xác nhận thủ công và không phát sinh cuộc gọi API mạng xã hội.",
    },
];

export { DEPARTMENT_LABELS };
