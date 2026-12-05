import {
    ADMIN_USERS,
    DEMO_ZALO_THREADS,
    INITIAL_ADMISSIONS,
    INITIAL_ARTICLES,
    INITIAL_AUDIT_EVENTS,
    INITIAL_DUPLICATE_GROUPS,
    INITIAL_EXPORT_RUNS,
    INITIAL_JOBS,
    INITIAL_LEADS,
    INITIAL_MEDIA,
    INITIAL_NOTIFICATIONS,
    INITIAL_PUBLIC_PAGES,
    INITIAL_SERVICES,
    INITIAL_TAXONOMIES,
    INITIAL_TRANSLATIONS,
    type AdminUser,
    type AdmissionsProgram,
    type ArticleRecord,
    type AuditEvent,
    type ContentTaxonomy,
    type DuplicateGroup,
    type EditorialBlock,
    type ExportRunRecord,
    type JobRecord,
    type LeadRecord,
    type LocaleCode,
    type MediaAsset,
    type NotificationItem,
    type PublicPageItem,
    type ServicePillar,
    type TranslationItem,
} from "./fixture";
import { FORM_META } from "./lifecycles";
import { SYNTHETIC_FIXTURE_ANCHOR, SYNTHETIC_FIXTURE_CLOCK, type PrototypeClock } from "./clock";
import { cmsAsset } from "@/utils/asset";

export const CMS_DEMO_SCHEMA_VERSION = 1;
export const CMS_STATE_STORAGE_KEY = "mdv.cms.demo.state.v1";
export const DEMO_BRIDGE_STORAGE_KEY = "mdv.demo.bridge.v1";
export const AUTH_SESSION_STORAGE_KEY = "mdv.cms.auth.session.v1";

export interface CorporateProfileState {
    heading: string;
    summary: string;
    brochureFile: string;
    ctaLabel: string;
    updatedAt: string;
}

export interface SeoConfigState {
    ogTitle: string;
    ogDescription: string;
    canonicalUrl: string;
    selectedMediaId: string;
    ogTemplate: string;
    gtmId: string;
    updatedAt: string;
}

export interface SystemSettingsState {
    notifyNewLead: boolean;
    notifyDuplicate: boolean;
    notifyExport: boolean;
    notifyJobExpiry: boolean;
    updatedAt: string;
}

export interface ActiveSessionRow {
    id: string;
    device: string;
    ipMasked: string;
    lastActive: string;
    isCurrent: boolean;
}

export interface ZaloMessageItem {
    from: "user" | "admin";
    text: string;
    time: string;
}

export interface ZaloThreadState {
    id: string;
    senderName: string;
    refCode: string;
    preview: string;
    time: string;
    messages: ZaloMessageItem[];
}

export interface WebhookLogRow {
    id: string;
    at: string;
    event: string;
    target: string;
    status: string;
}

export interface DemoAuthSession {
    authenticated: boolean;
    mfaVerified: boolean;
    adminId: string;
    mode: "DEMO";
    updatedAt: string;
}

export interface BridgeSubmissionRecord {
    id: string;
    referenceCode: string;
    type: "F01" | "F02" | "F03" | "F04" | "F05" | "F06";
    contactName: string;
    phoneMasked: string;
    phoneLast3: string;
    phoneFingerprint: string;
    emailMasked: string | null;
    company: string;
    context: string;
    jobCode?: string;
    programCode?: string;
    sourcePath: string;
    locale: string;
    attachmentMeta: Array<{ name: string; sizeBytes: number; mimeType: string }>;
    detailSummary: string;
    createdAtIso: string;
}

export interface BridgePublishedJob {
    id: string;
    code: string;
    title: string;
    perk: string;
    park: string;
    shift: string;
    category: string;
    positions: number;
    deadline: string;
    status: "ACTIVE";
    internal: boolean;
    summary: string;
    requirements: string[];
}

export interface BridgePublishedArticleTranslation {
    title: string;
    sapo: string;
    body: string;
    seoTitle: string;
    seoDesc: string;
    approved: boolean;
}

export interface BridgePublishedArticle {
    id: string;
    slug: string;
    title: string;
    sapo: string;
    categoryId: "LABOR_NEWS" | "CORPORATE_ACTIVITIES";
    categoryLabel: string;
    tags: string[];
    updatedAt: string;
    publishedAt: string;
    coverMediaPath: string;
    coverAlt: string;
    blocks: Array<{
        id: string;
        type: string;
        level?: 2 | 3;
        ordered?: boolean;
        text?: string;
        items?: string[];
        src?: string;
        alt?: string;
        caption?: string;
        tone?: string;
    }>;
    translations: Partial<Record<Exclude<LocaleCode, "vi">, BridgePublishedArticleTranslation>>;
}

export interface BridgePublishedPageSummary {
    key: string;
    title: string;
    path: string;
    updatedAt: string;
    sections: Array<{
        key: string;
        label: string;
        headline: string;
        body: string;
        ctaLabel: string;
    }>;
}

export interface DemoBridgePayload {
    version: 1;
    resetNonce: number;
    submissionSeq?: number;
    clockOffsetDays: number;
    submissions: BridgeSubmissionRecord[];
    publishedJobs: BridgePublishedJob[];
    publishedArticles: BridgePublishedArticle[];
    publishedPages: BridgePublishedPageSummary[];
    corporateProfile: CorporateProfileState | null;
    admissions: AdmissionsProgram[];
}

export type SessionMediaAsset = MediaAsset & { sessionOnly?: boolean };

export interface PersistedCmsDemoState {
    version: typeof CMS_DEMO_SCHEMA_VERSION;
    resetNonce: number;
    clockOffsetDays: number;
    leads: LeadRecord[];
    duplicateGroups: DuplicateGroup[];
    jobs: JobRecord[];
    articles: ArticleRecord[];
    taxonomies: ContentTaxonomy[];
    media: SessionMediaAsset[];
    translations: TranslationItem[];
    notifications: NotificationItem[];
    auditEvents: AuditEvent[];
    exportRuns: ExportRunRecord[];
    publicPages: PublicPageItem[];
    services: ServicePillar[];
    admissions: AdmissionsProgram[];
    admins: AdminUser[];
    corporateProfile: CorporateProfileState;
    seoConfig: SeoConfigState;
    systemSettings: SystemSettingsState;
    sessions: ActiveSessionRow[];
    zaloThreads: ZaloThreadState[];
    webhookLogs: WebhookLogRow[];
    ingestedSubmissionIds: string[];
    bridgePhoneFingerprints: Record<string, string>;
    bridgeSubmissionMap: Record<string, string>;
}

export const DEFAULT_CORPORATE_PROFILE: CorporateProfileState = {
    heading: "Hồ sơ năng lực Minh Đức Vina",
    summary:
        "Cung ứng nhân lực, cho thuê lại lao động và liên kết đào tạo nghề cho nhà máy sản xuất FDI khu vực miền Bắc.",
    brochureFile: "minh-duc-ho-so-nang-luc-2026.pdf",
    ctaLabel: "Xem 5 trụ cột dịch vụ doanh nghiệp",
    updatedAt: "04/12/2026 08:30",
};

export const DEFAULT_SEO_CONFIG: SeoConfigState = {
    ogTitle: "Minh Đức Vina — Đối tác cung ứng & đào tạo nhân lực FDI miền Bắc",
    ogDescription:
        "Giải pháp tuyển dụng, sàng lọc tay nghề tại nguồn và đào tạo hội nhập 5S cho các nhà máy điện tử, cơ khí tại Bắc Ninh, Hải Phòng, Thái Nguyên.",
    canonicalUrl: "https://minhducvina.example/tin-tuc/dau-an-cong-nghiep-2026",
    selectedMediaId: "media-01",
    ogTemplate: "NEWS_CORPORATE",
    gtmId: "GTM-MDVDEMO1",
    updatedAt: "04/12/2026 08:30",
};

export const DEFAULT_SYSTEM_SETTINGS: SystemSettingsState = {
    notifyNewLead: true,
    notifyDuplicate: true,
    notifyExport: true,
    notifyJobExpiry: true,
    updatedAt: "04/12/2026 08:30",
};

export const INITIAL_DEMO_SESSIONS: ActiveSessionRow[] = [
    {
        id: "sess-01",
        device: "Trình duyệt hiện tại · Phiên trình diễn Demo",
        ipMasked: "113.190.•••.40",
        lastActive: "04/12/2026 08:30",
        isCurrent: true,
    },
    {
        id: "sess-02",
        device: "Edge trên Windows · Văn phòng Bắc Ninh (mô phỏng)",
        ipMasked: "113.190.•••.42",
        lastActive: "03/12/2026 17:42",
        isCurrent: false,
    },
];

export const INITIAL_WEBHOOK_LOGS: WebhookLogRow[] = [
    {
        id: "wh-seed-01",
        at: "04/12/2026 08:15",
        event: "lead.status_changed",
        target: "CRM Sandbox Endpoint (Mô phỏng)",
        status: "200 OK (Simulated)",
    },
];

export function defaultAuthSession(): DemoAuthSession {
    return {
        authenticated: true,
        mfaVerified: true,
        adminId: ADMIN_USERS[0]?.id ?? "admin-nam",
        mode: "DEMO",
        updatedAt: SYNTHETIC_FIXTURE_ANCHOR.isoTimestamp,
    };
}

export function createDefaultPersistedCmsState(resetNonce = 0): PersistedCmsDemoState {
    return {
        version: CMS_DEMO_SCHEMA_VERSION,
        resetNonce,
        clockOffsetDays: 0,
        leads: [...INITIAL_LEADS],
        duplicateGroups: [...INITIAL_DUPLICATE_GROUPS],
        jobs: [...INITIAL_JOBS],
        articles: [...INITIAL_ARTICLES],
        taxonomies: [...INITIAL_TAXONOMIES],
        media: [...INITIAL_MEDIA],
        translations: [...INITIAL_TRANSLATIONS],
        notifications: [...INITIAL_NOTIFICATIONS],
        auditEvents: [...INITIAL_AUDIT_EVENTS],
        exportRuns: [...INITIAL_EXPORT_RUNS],
        publicPages: [...INITIAL_PUBLIC_PAGES],
        services: [...INITIAL_SERVICES],
        admissions: [...INITIAL_ADMISSIONS],
        admins: [...ADMIN_USERS],
        corporateProfile: { ...DEFAULT_CORPORATE_PROFILE },
        seoConfig: { ...DEFAULT_SEO_CONFIG },
        systemSettings: { ...DEFAULT_SYSTEM_SETTINGS },
        sessions: [...INITIAL_DEMO_SESSIONS],
        zaloThreads: DEMO_ZALO_THREADS.map((t) => ({
            ...t,
            messages: t.messages.map((m) => ({
                from: m.from === "admin" ? ("admin" as const) : ("user" as const),
                text: m.text,
                time: m.time,
            })),
        })),
        webhookLogs: [...INITIAL_WEBHOOK_LOGS],
        ingestedSubmissionIds: [],
        bridgePhoneFingerprints: {},
        bridgeSubmissionMap: {},
    };
}

export function computePhoneFingerprint(rawPhone: string): string {
    const digits = String(rawPhone || "").replace(/\D/g, "");
    if (!digits) return "fnv:empty";
    const tail9 = digits.length >= 9 ? digits.slice(-9) : digits;
    const normalized = digits.length >= 9 ? `84${tail9}` : digits;
    let h1 = 0x811c9dc5;
    let h2 = 0x9e3779b9;
    for (let i = 0; i < normalized.length; i += 1) {
        const code = normalized.charCodeAt(i);
        h1 ^= code;
        h1 = Math.imul(h1, 0x01000193);
        h2 ^= code;
        h2 = Math.imul(h2, 0x85ebca6b);
    }
    return `fnv:${(h1 >>> 0).toString(16).padStart(8, "0")}${(h2 >>> 0).toString(16).padStart(8, "0")}`;
}

const FREE_TEXT_PHONE_RE = /(?:\+84|0)(?:[\s.\-]*\d){8,10}\b/g;
const FREE_TEXT_EMAIL_RE = /\b[A-Za-z0-9._%+-]{1,64}@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g;

function sanitizeText(raw: unknown, maxLen = 180): string {
    if (typeof raw !== "string") return "";
    return raw
        .replace(/[\u0000-\u001F\u007F]/g, " ")
        .replace(/\b\d{12}\b/g, "[ID-REDACTED]")
        .replace(FREE_TEXT_PHONE_RE, "[PHONE-REDACTED]")
        .replace(FREE_TEXT_EMAIL_RE, "[EMAIL-REDACTED]")
        .replace(/\s+/g, " ")
        .trim()
        .slice(0, maxLen);
}

function normalizeBridgeMediaPath(src?: string | null): string {
    if (!src || src.startsWith("blob:") || src.startsWith("data:") || /^https?:\/\//i.test(src)) {
        return "/media/admissions-seminar.webp";
    }
    const idx = src.indexOf("/media/");
    return idx >= 0 ? src.slice(idx) : "/media/admissions-seminar.webp";
}

function sanitizeBlockForStorage(block: EditorialBlock): EditorialBlock {
    if (block.type === "image" && block.src && block.src.startsWith("blob:")) {
        return { ...block, src: cmsAsset("/media/admissions-seminar.webp") };
    }
    return block;
}

function resolveBlockAssetOnLoad(block: EditorialBlock): EditorialBlock {
    if (block.type === "image" && block.src) {
        return { ...block, src: cmsAsset(normalizeBridgeMediaPath(block.src)) };
    }
    return block;
}

function resolveCoverId(coverId: string | null, safeMediaIds: Set<string>): string | null {
    if (!coverId) return null;
    return safeMediaIds.has(coverId) ? coverId : safeMediaIds.has("med-hero-01") ? "med-hero-01" : null;
}

function resolveOptionalCoverId(
    coverId: string | null | undefined,
    safeMediaIds: Set<string>,
): string | null | undefined {
    if (coverId === undefined) return undefined;
    return resolveCoverId(coverId, safeMediaIds);
}

function sanitizeStateForStorage(state: PersistedCmsDemoState): PersistedCmsDemoState {
    const safeMedia = state.media.filter((item) => !item.sessionOnly && !item.src.startsWith("blob:"));
    const safeMediaIds = new Set(safeMedia.map((m) => m.id));
    const safeArticles = state.articles.map((article) => ({
        ...article,
        coverAssetId: resolveCoverId(article.coverAssetId, safeMediaIds),
        ogAssetId: resolveCoverId(article.ogAssetId, safeMediaIds),
        blocks: article.blocks.map(sanitizeBlockForStorage),
        publishedSnapshot: article.publishedSnapshot
            ? {
                  ...article.publishedSnapshot,
                  coverAssetId: resolveOptionalCoverId(article.publishedSnapshot.coverAssetId, safeMediaIds),
                  ogAssetId: resolveOptionalCoverId(article.publishedSnapshot.ogAssetId, safeMediaIds),
                  blocks: article.publishedSnapshot.blocks.map(sanitizeBlockForStorage),
              }
            : article.publishedSnapshot,
        revisions: article.revisions.map((rev) => ({
            ...rev,
            coverAssetId: resolveOptionalCoverId(rev.coverAssetId, safeMediaIds),
            ogAssetId: resolveOptionalCoverId(rev.ogAssetId, safeMediaIds),
            blocks: rev.blocks.map(sanitizeBlockForStorage),
        })),
    }));
    const fixtureIds = new Set(INITIAL_LEADS.map((l) => l.id));
    const safeLeads = state.leads.map((lead) => {
        if (fixtureIds.has(lead.id) || lead.erasedAt) return lead;
        const tail3 = lead.phoneE164.replace(/\D/g, "").slice(-3) || "000";
        return {
            ...lead,
            contactName: sanitizeText(lead.contactName, 80) || "Khách demo",
            company: sanitizeText(lead.company, 120) || "Khách demo Website",
            context: sanitizeText(lead.context, 160),
            note: sanitizeText(lead.note, 260),
            phoneE164: `+84 ••• ••• ${tail3}`,
            email: lead.email && lead.email.includes("***@") ? lead.email : null,
            attachments: lead.attachments.map((att) => ({
                id: att.id,
                name: sanitizeText(att.name, 64),
                sizeBytes: att.sizeBytes,
                mimeType: att.mimeType,
                scanStatus: att.scanStatus,
            })),
        };
    });

    const safeThreads = state.zaloThreads.map((t) => ({
        ...t,
        messages: t.messages.map((m) => ({
            ...m,
            text: sanitizeText(m.text, 500),
        })),
    }));

    return {
        ...state,
        media: safeMedia,
        articles: safeArticles,
        leads: safeLeads,
        zaloThreads: safeThreads,
    };
}

function resolveAssetsOnLoad(state: PersistedCmsDemoState): PersistedCmsDemoState {
    const resolvedMedia = state.media.map((m) => ({ ...m, src: cmsAsset(normalizeBridgeMediaPath(m.src)) }));
    const mediaIds = new Set(resolvedMedia.map((m) => m.id));
    return {
        ...state,
        media: resolvedMedia,
        articles: state.articles.map((a) => ({
            ...a,
            coverAssetId: resolveCoverId(a.coverAssetId, mediaIds),
            ogAssetId: resolveCoverId(a.ogAssetId, mediaIds),
            blocks: a.blocks.map(resolveBlockAssetOnLoad),
            publishedSnapshot: a.publishedSnapshot
                ? {
                      ...a.publishedSnapshot,
                      coverAssetId: resolveOptionalCoverId(a.publishedSnapshot.coverAssetId, mediaIds),
                      ogAssetId: resolveOptionalCoverId(a.publishedSnapshot.ogAssetId, mediaIds),
                      blocks: a.publishedSnapshot.blocks.map(resolveBlockAssetOnLoad),
                  }
                : a.publishedSnapshot,
            revisions: a.revisions.map((rev) => ({
                ...rev,
                coverAssetId: resolveOptionalCoverId(rev.coverAssetId, mediaIds),
                ogAssetId: resolveOptionalCoverId(rev.ogAssetId, mediaIds),
                blocks: rev.blocks.map(resolveBlockAssetOnLoad),
            })),
        })),
    };
}

export function loadPersistedCmsState(): {
    state: PersistedCmsDemoState;
    warning: string | null;
    recoveredFromError: boolean;
} {
    if (typeof window === "undefined") {
        return { state: createDefaultPersistedCmsState(), warning: null, recoveredFromError: false };
    }
    try {
        const raw = window.localStorage.getItem(CMS_STATE_STORAGE_KEY);
        if (!raw) {
            return { state: createDefaultPersistedCmsState(), warning: null, recoveredFromError: false };
        }
        const parsed = JSON.parse(raw) as Partial<PersistedCmsDemoState> | null;
        if (
            !parsed ||
            parsed.version !== CMS_DEMO_SCHEMA_VERSION ||
            !Array.isArray(parsed.leads) ||
            !Array.isArray(parsed.jobs) ||
            !Array.isArray(parsed.articles)
        ) {
            try {
                window.localStorage.removeItem(CMS_STATE_STORAGE_KEY);
            } catch {
                // ignore
            }
            return {
                state: createDefaultPersistedCmsState(),
                warning: "Dữ liệu demo cục bộ có phiên bản cũ hoặc không hợp lệ nên đã được khôi phục về mặc định.",
                recoveredFromError: true,
            };
        }

        const fallback = createDefaultPersistedCmsState(parsed.resetNonce ?? 0);
        const hydrated = resolveAssetsOnLoad({
            ...fallback,
            ...parsed,
            version: CMS_DEMO_SCHEMA_VERSION,
            corporateProfile: parsed.corporateProfile
                ? { ...DEFAULT_CORPORATE_PROFILE, ...parsed.corporateProfile }
                : DEFAULT_CORPORATE_PROFILE,
            seoConfig: parsed.seoConfig ? { ...DEFAULT_SEO_CONFIG, ...parsed.seoConfig } : DEFAULT_SEO_CONFIG,
            systemSettings: parsed.systemSettings
                ? { ...DEFAULT_SYSTEM_SETTINGS, ...parsed.systemSettings }
                : DEFAULT_SYSTEM_SETTINGS,
            sessions: Array.isArray(parsed.sessions) ? parsed.sessions : INITIAL_DEMO_SESSIONS,
            zaloThreads: Array.isArray(parsed.zaloThreads) ? parsed.zaloThreads : fallback.zaloThreads,
            webhookLogs: Array.isArray(parsed.webhookLogs) ? parsed.webhookLogs : INITIAL_WEBHOOK_LOGS,
            ingestedSubmissionIds: Array.isArray(parsed.ingestedSubmissionIds) ? parsed.ingestedSubmissionIds : [],
            bridgePhoneFingerprints:
                parsed.bridgePhoneFingerprints && typeof parsed.bridgePhoneFingerprints === "object"
                    ? parsed.bridgePhoneFingerprints
                    : {},
            bridgeSubmissionMap:
                parsed.bridgeSubmissionMap && typeof parsed.bridgeSubmissionMap === "object"
                    ? parsed.bridgeSubmissionMap
                    : {},
        });
        return { state: hydrated, warning: null, recoveredFromError: false };
    } catch {
        try {
            window.localStorage.removeItem(CMS_STATE_STORAGE_KEY);
        } catch {
            // ignore
        }
        return {
            state: createDefaultPersistedCmsState(),
            warning: "Không thể đọc dữ liệu demo đã lưu (JSON lỗi hoặc trình duyệt hạn chế bộ nhớ); đã khởi tạo lại dữ liệu mẫu.",
            recoveredFromError: true,
        };
    }
}

export function persistCmsState(state: PersistedCmsDemoState): { ok: boolean; error?: string } {
    if (typeof window === "undefined") return { ok: true };
    try {
        const sanitized = sanitizeStateForStorage(state);
        window.localStorage.setItem(CMS_STATE_STORAGE_KEY, JSON.stringify(sanitized));
        return { ok: true };
    } catch {
        return {
            ok: false,
            error: "Bộ nhớ trình duyệt không khả dụng hoặc đã đầy; thay đổi vẫn hiển thị trong phiên làm việc hiện tại.",
        };
    }
}

export function loadAuthSession(): DemoAuthSession {
    if (typeof window === "undefined") return defaultAuthSession();
    try {
        const raw = window.localStorage.getItem(AUTH_SESSION_STORAGE_KEY);
        if (!raw) return defaultAuthSession();
        const parsed = JSON.parse(raw) as Partial<DemoAuthSession> | null;
        if (!parsed || typeof parsed.authenticated !== "boolean") {
            return defaultAuthSession();
        }
        return {
            authenticated: parsed.authenticated,
            mfaVerified: Boolean(parsed.mfaVerified),
            adminId: typeof parsed.adminId === "string" ? parsed.adminId : ADMIN_USERS[0]?.id ?? "admin-nam",
            mode: "DEMO",
            updatedAt: typeof parsed.updatedAt === "string" ? parsed.updatedAt : SYNTHETIC_FIXTURE_ANCHOR.isoTimestamp,
        };
    } catch {
        return defaultAuthSession();
    }
}

export function saveAuthSession(session: DemoAuthSession): void {
    if (typeof window === "undefined") return;
    try {
        window.localStorage.setItem(AUTH_SESSION_STORAGE_KEY, JSON.stringify(session));
    } catch {
        // Ignore storage restrictions gracefully
    }
}

export function readBridgePayload(): DemoBridgePayload {
    if (typeof window === "undefined") {
        return {
            version: 1,
            resetNonce: 0,
            clockOffsetDays: 0,
            submissions: [],
            publishedJobs: [],
            publishedArticles: [],
            publishedPages: [],
            corporateProfile: null,
            admissions: [],
        };
    }
    try {
        const raw = window.localStorage.getItem(DEMO_BRIDGE_STORAGE_KEY);
        if (!raw) {
            return {
                version: 1,
                resetNonce: 0,
                clockOffsetDays: 0,
                submissions: [],
                publishedJobs: [],
                publishedArticles: [],
                publishedPages: [],
                corporateProfile: null,
                admissions: [],
            };
        }
        const parsed = JSON.parse(raw) as Partial<DemoBridgePayload> | null;
        if (!parsed || parsed.version !== 1) {
            return {
                version: 1,
                resetNonce: 0,
                clockOffsetDays: 0,
                submissions: [],
                publishedJobs: [],
                publishedArticles: [],
                publishedPages: [],
                corporateProfile: null,
                admissions: [],
            };
        }
        return {
            version: 1,
            resetNonce: typeof parsed.resetNonce === "number" ? parsed.resetNonce : 0,
            submissionSeq: typeof parsed.submissionSeq === "number" ? parsed.submissionSeq : 0,
            clockOffsetDays: typeof parsed.clockOffsetDays === "number" ? parsed.clockOffsetDays : 0,
            submissions: Array.isArray(parsed.submissions) ? parsed.submissions : [],
            publishedJobs: Array.isArray(parsed.publishedJobs) ? parsed.publishedJobs : [],
            publishedArticles: Array.isArray(parsed.publishedArticles) ? parsed.publishedArticles : [],
            publishedPages: Array.isArray(parsed.publishedPages) ? parsed.publishedPages : [],
            corporateProfile: parsed.corporateProfile ?? null,
            admissions: Array.isArray(parsed.admissions) ? parsed.admissions : [],
        };
    } catch {
        return {
            version: 1,
            resetNonce: 0,
            clockOffsetDays: 0,
            submissions: [],
            publishedJobs: [],
            publishedArticles: [],
            publishedPages: [],
            corporateProfile: null,
            admissions: [],
        };
    }
}

const ARTICLE_CODE_TO_ID: Record<string, string> = {
    "ART-2026-01": "art-01",
    "ART-2026-02": "art-02",
    "ART-2026-03": "art-03",
    "ART-2026-04": "art-04",
};

export function syncBridgePublications(state: PersistedCmsDemoState): boolean {
    if (typeof window === "undefined") return true;
    try {
        const currentBridge = readBridgePayload();
        const mediaById = new Map(state.media.map((m) => [m.id, m]));

        const publishedJobs: BridgePublishedJob[] = state.jobs
            .filter((job) => job.status === "ACTIVE")
            .map((job) => ({
                id: job.id,
                code: job.code,
                title: job.title,
                perk: job.perk,
                park: job.park,
                shift: job.shift,
                category: job.category,
                positions: job.positions,
                deadline: job.deadline,
                status: "ACTIVE" as const,
                internal: job.category.toLowerCase().includes("nội bộ") || job.code.startsWith("MD-INT"),
                summary: job.summary,
                requirements: job.requirements,
            }));

        const publishedArticles: BridgePublishedArticle[] = state.articles
            .filter((article) => article.status === "PUBLISHED")
            .map((article) => {
                const snap = article.publishedSnapshot;
                const coverId = snap?.coverAssetId ?? article.coverAssetId;
                const coverAsset = coverId ? mediaById.get(coverId) : undefined;
                const matchedTranslation = state.translations.find(
                    (t) =>
                        t.entityType === "ARTICLE" &&
                        (ARTICLE_CODE_TO_ID[t.entityCode] === article.id ||
                            t.entityCode.toLowerCase() === article.id.toLowerCase() ||
                            t.titleVi === (snap?.title ?? article.title)),
                );

                const translations: BridgePublishedArticle["translations"] = {};
                if (matchedTranslation) {
                    for (const loc of ["en", "zh-Hans", "ko", "ja"] as const) {
                        const entry = matchedTranslation.locales[loc];
                        const isApproved =
                            entry.status === "APPROVED" ||
                            entry.status === "PUBLISHED" ||
                            article.locales[loc] === "APPROVED" ||
                            article.locales[loc] === "PUBLISHED";
                        if (entry && entry.title.trim()) {
                            translations[loc] = {
                                title: entry.title,
                                sapo: entry.summary,
                                body: entry.body,
                                seoTitle: entry.seoTitle,
                                seoDesc: entry.seoDesc,
                                approved: isApproved,
                            };
                        }
                    }
                }

                return {
                    id: article.id,
                    slug: article.slug,
                    title: snap?.title ?? article.title,
                    sapo: snap?.sapo ?? article.sapo,
                    categoryId: snap?.categoryId ?? article.categoryId,
                    categoryLabel: snap?.categoryLabel ?? article.categoryLabel,
                    tags: snap?.tags ?? article.tags,
                    updatedAt: article.updatedAt,
                    publishedAt: snap?.publishedAt ?? article.updatedAt,
                    coverMediaPath: normalizeBridgeMediaPath(coverAsset?.src),
                    coverAlt: coverAsset?.defaultAlt || snap?.title || article.title,
                    blocks: (snap?.blocks ?? article.blocks).map((b) => ({
                        id: b.id,
                        type: b.type,
                        level: b.level,
                        ordered: b.ordered,
                        text: b.text,
                        items: b.items,
                        src: b.src ? normalizeBridgeMediaPath(b.src) : undefined,
                        alt: b.alt,
                        caption: b.caption,
                        tone: b.tone,
                    })),
                    translations,
                };
            });

        const publishedPages: BridgePublishedPageSummary[] = state.publicPages.map((p) => ({
            key: p.key,
            title: p.title,
            path: p.path,
            updatedAt: state.corporateProfile.updatedAt,
            sections: p.sections.map((s) => ({
                key: s.key,
                label: s.label,
                headline: s.headline,
                body: s.body,
                ctaLabel: s.ctaLabel,
            })),
        }));

        const nextBridge: DemoBridgePayload = {
            version: 1,
            resetNonce: state.resetNonce,
            submissionSeq: currentBridge.submissionSeq ?? 0,
            clockOffsetDays: state.clockOffsetDays,
            submissions: currentBridge.submissions,
            publishedJobs,
            publishedArticles,
            publishedPages,
            corporateProfile: state.corporateProfile,
            admissions: state.admissions.filter((a) => a.status === "ACTIVE"),
        };
        window.localStorage.setItem(DEMO_BRIDGE_STORAGE_KEY, JSON.stringify(nextBridge));
        return true;
    } catch {
        return false;
    }
}

export function resetAllDemoStorage(): PersistedCmsDemoState {
    const prevBridge = readBridgePayload();
    const nextResetNonce = (prevBridge.resetNonce || 0) + 1;
    const fresh = createDefaultPersistedCmsState(nextResetNonce);
    if (typeof window !== "undefined") {
        try {
            window.localStorage.removeItem(CMS_STATE_STORAGE_KEY);
            window.localStorage.setItem(
                DEMO_BRIDGE_STORAGE_KEY,
                JSON.stringify({
                    version: 1,
                    resetNonce: nextResetNonce,
                    submissionSeq: 0,
                    clockOffsetDays: 0,
                    submissions: [],
                    publishedJobs: [],
                    publishedArticles: [],
                    publishedPages: [],
                    corporateProfile: null,
                    admissions: [],
                } satisfies DemoBridgePayload),
            );
        } catch {
            // ignore storage errors
        }
        saveAuthSession(defaultAuthSession());
    }
    return fresh;
}

export function ingestBridgeSubmissions(
    state: PersistedCmsDemoState,
    clock: PrototypeClock = SYNTHETIC_FIXTURE_CLOCK,
): { state: PersistedCmsDemoState; addedLeadIds: string[] } {
    if (typeof window === "undefined") {
        return { state, addedLeadIds: [] };
    }
    const bridge = readBridgePayload();
    if (!bridge.submissions.length) {
        return { state, addedLeadIds: [] };
    }
    const ingestedSet = new Set(state.ingestedSubmissionIds);
    const pending = bridge.submissions.filter((sub) => !ingestedSet.has(sub.id));
    if (pending.length === 0) {
        return { state, addedLeadIds: [] };
    }

    let nextLeads = [...state.leads];
    let nextGroups = [...state.duplicateGroups];
    let nextNotifications = [...state.notifications];
    let nextAudit = [...state.auditEvents];
    let nextJobs = [...state.jobs];
    let nextAdmissions = [...state.admissions];
    const nextFingerprints = { ...state.bridgePhoneFingerprints };
    const nextSubMap = { ...state.bridgeSubmissionMap };
    const addedLeadIds: string[] = [];

    for (const sub of pending) {
        ingestedSet.add(sub.id);
        const existingWithRef = nextLeads.find((l) => l.referenceCode === sub.referenceCode);
        if (existingWithRef) {
            nextSubMap[sub.id] = existingWithRef.id;
            continue;
        }

        const initials =
            sub.contactName
                .split(/\s+/)
                .filter(Boolean)
                .slice(-2)
                .map((w) => w[0]?.toUpperCase() ?? "")
                .join("") || "KD";

        const receivedIso = `${clock.todayIso()}T${clock.timeHm()}:00+07:00`;
        const receivedDisplay = `${clock.todayDisplay().slice(0, 5)} ${clock.timeHm()}`;
        const leadId = `lead-demo-${sub.id.toLowerCase().replace(/[^a-z0-9]/g, "")}`;

        // Duplicate check strictly for F03 matching (jobCode + phoneFingerprint)
        let matchingDupLead: LeadRecord | undefined;
        if (sub.type === "F03" && sub.jobCode) {
            matchingDupLead = nextLeads.find((l) => {
                if (l.erasedAt || l.formCode !== "F03" || l.jobCode !== sub.jobCode) return false;
                const fp = nextFingerprints[l.id] ?? computePhoneFingerprint(l.phoneE164);
                return fp === sub.phoneFingerprint;
            });
        }

        let dupGroupId: string | undefined;
        if (matchingDupLead && sub.jobCode) {
            const existingGroup = nextGroups.find(
                (g) =>
                    g.jobCode === sub.jobCode &&
                    (g.leadRefs.includes(matchingDupLead!.referenceCode) ||
                        computePhoneFingerprint(g.phoneE164) === sub.phoneFingerprint),
            );
            if (existingGroup) {
                dupGroupId = existingGroup.id;
                nextGroups = nextGroups.map((g) =>
                    g.id === existingGroup.id
                        ? {
                              ...g,
                              reviewStatus: "PENDING_REVIEW",
                              leadRefs: [...new Set([...g.leadRefs, sub.referenceCode])],
                          }
                        : g,
                );
            } else {
                dupGroupId = `dup-demo-${nextGroups.length + 1}`;
                const matchedJob = nextJobs.find((j) => j.code === sub.jobCode || j.id === sub.jobCode);
                nextGroups = [
                    {
                        id: dupGroupId,
                        jobCode: sub.jobCode,
                        jobTitle: matchedJob?.title ?? sub.context,
                        phoneE164: sub.phoneMasked,
                        leadRefs: [matchingDupLead.referenceCode, sub.referenceCode],
                        reviewStatus: "PENDING_REVIEW",
                    },
                    ...nextGroups,
                ];
            }

            nextLeads = nextLeads.map((l) =>
                l.id === matchingDupLead!.id
                    ? {
                          ...l,
                          duplicateGroupId: dupGroupId,
                          exportHold: l.exportHold === "NONE" ? "DUPLICATE_REVIEW" : l.exportHold,
                          relatedLeadRefs: [...new Set([...l.relatedLeadRefs, sub.referenceCode])],
                      }
                    : l,
            );
        }

        const newLead: LeadRecord = {
            id: leadId,
            referenceCode: sub.referenceCode,
            initials,
            formCode: sub.type,
            week: 4,
            contactName: sub.contactName,
            phoneE164: sub.phoneMasked,
            email: sub.emailMasked,
            company: sub.company,
            context: sub.context,
            jobCode: sub.jobCode,
            programCode: sub.programCode,
            status: "NEW",
            closeReason: null,
            assigneeId: null,
            departmentTag: FORM_META[sub.type].defaultDepartment,
            receivedAt: receivedIso,
            receivedDisplay,
            agingHours: 0,
            responseHours: 0,
            exportHold: matchingDupLead ? "DUPLICATE_REVIEW" : "NONE",
            duplicateGroupId: dupGroupId,
            relatedLeadRefs: matchingDupLead ? [matchingDupLead.referenceCode] : [],
            erasedAt: null,
            version: 1,
            sourcePath: sub.sourcePath,
            note: sub.detailSummary || `Tiếp nhận tự động từ Website mẫu (${sub.type} · ${sub.locale.toUpperCase()}).`,
            attachments: [],
            history: [
                ...(matchingDupLead
                    ? [
                          {
                              id: `h-${leadId}-dup`,
                              kind: "DUPLICATE_FLAGGED" as const,
                              time: clock.displayTimestamp(),
                              actor: "Hệ thống",
                              summary: `Phát hiện trùng vị trí ${sub.jobCode} & SĐT với ${matchingDupLead.referenceCode}; bật giữ xuất`,
                          },
                      ]
                    : []),
                {
                    id: `h-${leadId}-create`,
                    kind: "CREATED" as const,
                    time: clock.displayTimestamp(),
                    actor: "Cổng Website mẫu",
                    summary: `Tiếp nhận biểu mẫu ${sub.type} (${sub.referenceCode}) từ trang ${sub.sourcePath}`,
                },
            ],
        };

        nextFingerprints[leadId] = sub.phoneFingerprint;
        nextSubMap[sub.id] = leadId;
        nextLeads = [newLead, ...nextLeads];
        addedLeadIds.push(leadId);

        if (sub.jobCode) {
            nextJobs = nextJobs.map((j) =>
                j.code === sub.jobCode || j.id === sub.jobCode ? { ...j, applicants: j.applicants + 1 } : j,
            );
        }
        if (sub.programCode) {
            nextAdmissions = nextAdmissions.map((a) =>
                a.code === sub.programCode || a.id === sub.programCode
                    ? { ...a, leadCount: a.leadCount + 1 }
                    : a,
            );
        }

        nextNotifications = [
            {
                id: `notif-demo-${sub.id}`,
                type: matchingDupLead ? "DUPLICATE_PENDING" : "LEAD_NEW",
                title: matchingDupLead ? "Phát hiện hồ sơ ứng tuyển trùng lặp" : `Hồ sơ ${sub.type} mới từ Website mẫu`,
                meta: `${sub.referenceCode} · ${sub.type}`,
                timeGroup: "Hôm nay",
                unread: true,
                targetRoute: matchingDupLead ? "/leads/duplicates" : `/leads/${leadId}`,
            },
            ...nextNotifications,
        ];

        nextAudit = [
            {
                id: `aud-demo-${sub.id}`,
                at: clock.displayTimestamp(),
                actorName: "Cầu nối Demo",
                action: matchingDupLead ? "DUPLICATE_FLAGGED" : "LEAD_RECEIVED_DEMO",
                objectCode: sub.referenceCode,
                ipMasked: "127.0.0.1 (Demo)",
                detail: `Tiếp nhận bản ghi giả lập ${sub.type} từ ${sub.sourcePath} (không lưu PII thô)`,
            },
            ...nextAudit,
        ];
    }

    return {
        state: {
            ...state,
            leads: nextLeads,
            duplicateGroups: nextGroups,
            notifications: nextNotifications,
            auditEvents: nextAudit,
            jobs: nextJobs,
            admissions: nextAdmissions,
            ingestedSubmissionIds: [...ingestedSet],
            bridgePhoneFingerprints: nextFingerprints,
            bridgeSubmissionMap: nextSubMap,
        },
        addedLeadIds,
    };
}
