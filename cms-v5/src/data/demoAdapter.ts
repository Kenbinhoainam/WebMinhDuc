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
import {
    isSimulatedRole,
    maskEmailForStorage,
    maskPhoneForStorage,
    stripPiiFromAuditDetail,
    type SimulatedRole,
} from "./piiPolicy";
import {
    createDefaultStructuredContentState,
    sanitizeStructuredContentState,
    toBridgeStructuredContentPayload,
    type BridgeStructuredContentPayload,
    type StructuredContentState,
} from "./structuredContent";
import { hasLivePublishedSnapshot } from "@/screens/editorial/editorialWorkflow";
import { cmsAsset } from "@/utils/asset";

export const CMS_DEMO_SCHEMA_VERSION = 2;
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
    isFeatured?: boolean;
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
    structuredContent?: BridgeStructuredContentPayload | null;
}

export type SessionMediaAsset = MediaAsset & { sessionOnly?: boolean };

export interface PersistedCmsDemoState {
    version: typeof CMS_DEMO_SCHEMA_VERSION;
    resetEpoch: number;
    stateRevision: number;
    resetNonce: number;
    clockOffsetDays: number;
    simulatedRole: SimulatedRole;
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
    structuredContent: StructuredContentState;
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
    erasedSubmissionIds: string[];
    erasedReferenceCodes: string[];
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

export function createDefaultPersistedCmsState(
    resetNonce = 0,
    resetEpoch = resetNonce,
): PersistedCmsDemoState {
    return {
        version: CMS_DEMO_SCHEMA_VERSION,
        resetEpoch,
        stateRevision: 0,
        resetNonce,
        clockOffsetDays: 0,
        simulatedRole: "SUPER_ADMIN",
        leads: INITIAL_LEADS.map((l) => {
            const cloned = structuredClone(l);
            return {
                ...cloned,
                phoneE164: maskPhoneForStorage(cloned.phoneE164),
                email: maskEmailForStorage(cloned.email),
            };
        }),
        duplicateGroups: INITIAL_DUPLICATE_GROUPS.map((g) => ({
            ...g,
            phoneE164: maskPhoneForStorage(g.phoneE164),
            leadRefs: [...g.leadRefs],
        })),
        jobs: INITIAL_JOBS.map((j) => structuredClone(j)),
        articles: INITIAL_ARTICLES.map((a) => structuredClone(a)),
        taxonomies: INITIAL_TAXONOMIES.map((t) => structuredClone(t)),
        media: INITIAL_MEDIA.map((m) => structuredClone(m)),
        translations: INITIAL_TRANSLATIONS.map((t) => structuredClone(t)),
        notifications: INITIAL_NOTIFICATIONS.map((n) => ({ ...n })),
        auditEvents: INITIAL_AUDIT_EVENTS.map((a) => ({ ...a })),
        exportRuns: INITIAL_EXPORT_RUNS.map((e) => ({ ...e })),
        publicPages: INITIAL_PUBLIC_PAGES.map((p) => structuredClone(p)),
        structuredContent: createDefaultStructuredContentState(DEFAULT_CORPORATE_PROFILE),
        services: INITIAL_SERVICES.map((s) => structuredClone(s)),
        admissions: INITIAL_ADMISSIONS.map((a) => ({ ...a })),
        admins: ADMIN_USERS.map((a) => ({ ...a })),
        corporateProfile: { ...DEFAULT_CORPORATE_PROFILE },
        seoConfig: { ...DEFAULT_SEO_CONFIG },
        systemSettings: { ...DEFAULT_SYSTEM_SETTINGS },
        sessions: INITIAL_DEMO_SESSIONS.map((s) => ({ ...s })),
        zaloThreads: DEMO_ZALO_THREADS.map((t) => ({
            ...t,
            messages: t.messages.map((m) => ({
                from: m.from === "admin" ? ("admin" as const) : ("user" as const),
                text: m.text,
                time: m.time,
            })),
        })),
        webhookLogs: INITIAL_WEBHOOK_LOGS.map((w) => ({ ...w })),
        ingestedSubmissionIds: [],
        erasedSubmissionIds: [],
        erasedReferenceCodes: [],
        bridgePhoneFingerprints: Object.fromEntries(
            INITIAL_LEADS.map((lead) => [lead.id, computePhoneFingerprint(lead.phoneE164)]),
        ),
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

const FREE_TEXT_PHONE_RE = /(?<!\d)(?:\+84|0)(?:[\s.\-()]*\d){8,10}(?!\d)/g;
const FREE_TEXT_EMAIL_RE = /\b[A-Za-z0-9._%+-]{1,64}@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g;
const ADMIN_DEMO_EMAIL_RE = /^[A-Za-z0-9._%+-]{1,64}@minhduc\.example$/i;
const MASKED_EMAIL_RE = /^[^@\s]\*\*\*@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/i;

function sanitizeText(raw: unknown, maxLen = 180): string {
    if (typeof raw !== "string") return "";
    return raw
        .replace(/[\u0000-\u001F\u007F]/g, " ")
        .replace(FREE_TEXT_PHONE_RE, "[PHONE-REDACTED]")
        .replace(FREE_TEXT_EMAIL_RE, (match) => (MASKED_EMAIL_RE.test(match) ? match : "[EMAIL-REDACTED]"))
        .replace(/\b\d{9,12}\b/g, "[ID-REDACTED]")
        .replace(/\s+/g, " ")
        .trim()
        .slice(0, maxLen);
}

function sanitizeMultilineText(raw: unknown, maxLen = 2000): string {
    if (typeof raw !== "string") return "";
    return raw
        .split(/\r?\n/)
        .map((line) => sanitizeText(line, maxLen))
        .filter((line, idx, arr) => line.length > 0 || (idx > 0 && idx < arr.length - 1))
        .join("\n")
        .slice(0, maxLen);
}

function sanitizeLeadPhone(raw: unknown): string {
    return maskPhoneForStorage(raw);
}

function sanitizeLeadEmail(raw: unknown): string | null {
    return maskEmailForStorage(raw);
}

function sanitizeAdminEmail(raw: unknown): string {
    if (typeof raw !== "string") return "admin@minhduc.example";
    const trimmed = raw.replace(/[\u0000-\u001F\u007F]/g, " ").trim().slice(0, 120);
    if (ADMIN_DEMO_EMAIL_RE.test(trimmed)) return trimmed.toLowerCase();
    return maskEmailForStorage(trimmed) ?? "admin@minhduc.example";
}

function sanitizeSafeRouteOrUrl(raw: unknown, fallback: string): string {
    if (typeof raw !== "string") return fallback;
    const trimmed = raw.replace(/[\u0000-\u001F\u007F]/g, "").trim();
    if (!trimmed) return fallback;
    if (/^\/(?![/\\])/.test(trimmed)) {
        return trimmed.slice(0, 200);
    }
    if (/^https:\/\/(?:minhducvina\.example|kenbinhoainam\.github\.io\/WebMinhDuc)(?:\/|$)/i.test(trimmed)) {
        return trimmed.slice(0, 240);
    }
    return fallback;
}

function normalizeBridgeMediaPath(src?: string | null): string {
    if (!src || src.startsWith("blob:") || src.startsWith("data:") || /^https?:\/\//i.test(src) || src.startsWith("//")) {
        return "/media/admissions-seminar.webp";
    }
    const idx = src.indexOf("/media/");
    return idx >= 0 ? src.slice(idx) : "/media/admissions-seminar.webp";
}

function sanitizeBlock(block: EditorialBlock, stripBlob: boolean): EditorialBlock {
    const cleanSrc =
        block.type === "image" && block.src
            ? stripBlob && block.src.startsWith("blob:")
                ? cmsAsset("/media/admissions-seminar.webp")
                : cmsAsset(normalizeBridgeMediaPath(block.src))
            : block.src;
    return {
        ...block,
        ...(block.text !== undefined ? { text: sanitizeText(block.text, 2000) } : {}),
        ...(block.items !== undefined ? { items: block.items.map((item) => sanitizeText(item, 400)) } : {}),
        ...(block.alt !== undefined ? { alt: sanitizeText(block.alt, 200) } : {}),
        ...(block.caption !== undefined ? { caption: sanitizeText(block.caption, 240) } : {}),
        ...(cleanSrc !== undefined ? { src: cleanSrc } : {}),
    };
}

function resolveBlockAssetOnLoad(block: EditorialBlock): EditorialBlock {
    return sanitizeBlock(block, true);
}

function resolveCoverId(coverId: string | null, safeMediaIds: Set<string>): string | null {
    if (!coverId) return null;
    return safeMediaIds.has(coverId) ? coverId : safeMediaIds.has("media-01") ? "media-01" : null;
}

function resolveOptionalCoverId(
    coverId: string | null | undefined,
    safeMediaIds: Set<string>,
): string | null | undefined {
    if (coverId === undefined) return undefined;
    return resolveCoverId(coverId, safeMediaIds);
}

function sanitizeArticleRecord(article: ArticleRecord, safeMediaIds: Set<string>): ArticleRecord {
    const sanitizeApprovedMap = (
        map: NonNullable<ArticleRecord["publishedSnapshot"]>["approvedTranslations"],
    ) => {
        if (!map) return map;
        const out: NonNullable<ArticleRecord["publishedSnapshot"]>["approvedTranslations"] = {};
        for (const loc of ["en", "zh-Hans", "ko", "ja"] as const) {
            const entry = map[loc];
            if (!entry) continue;
            out[loc] = {
                ...entry,
                title: sanitizeText(entry.title, 220),
                sapo: sanitizeText(entry.sapo, 400),
                body: sanitizeMultilineText(entry.body, 4000),
                seoTitle: sanitizeText(entry.seoTitle, 160),
                seoDesc: sanitizeText(entry.seoDesc, 260),
            };
        }
        return out;
    };

    return {
        ...article,
        slug: sanitizeText(article.slug, 140),
        title: sanitizeText(article.title, 220),
        sapo: sanitizeText(article.sapo, 500),
        authorDisplay: sanitizeText(article.authorDisplay, 80) || "Ban Biên Tập Minh Đức Vina",
        seoTitle: sanitizeText(article.seoTitle, 160),
        seoDescription: sanitizeText(article.seoDescription, 280),
        tags: article.tags.map((t) => sanitizeText(t, 48)).filter(Boolean),
        coverAssetId: resolveCoverId(article.coverAssetId, safeMediaIds),
        ogAssetId: resolveCoverId(article.ogAssetId, safeMediaIds),
        blocks: article.blocks.map((b) => sanitizeBlock(b, true)),
        publishedSnapshot: article.publishedSnapshot
            ? {
                  ...article.publishedSnapshot,
                  slug: article.publishedSnapshot.slug
                      ? sanitizeText(article.publishedSnapshot.slug, 140)
                      : article.slug,
                  title: sanitizeText(article.publishedSnapshot.title, 220),
                  sapo: sanitizeText(article.publishedSnapshot.sapo, 500),
                  seoTitle: sanitizeText(article.publishedSnapshot.seoTitle, 160),
                  seoDescription: sanitizeText(article.publishedSnapshot.seoDescription, 280),
                  coverAssetId: resolveOptionalCoverId(article.publishedSnapshot.coverAssetId, safeMediaIds),
                  coverAlt: article.publishedSnapshot.coverAlt
                      ? sanitizeText(article.publishedSnapshot.coverAlt, 200)
                      : undefined,
                  ogAssetId: resolveOptionalCoverId(article.publishedSnapshot.ogAssetId, safeMediaIds),
                  authorDisplay: article.publishedSnapshot.authorDisplay
                      ? sanitizeText(article.publishedSnapshot.authorDisplay, 80)
                      : undefined,
                  tags: article.publishedSnapshot.tags?.map((t) => sanitizeText(t, 48)).filter(Boolean),
                  isFeatured:
                      typeof article.publishedSnapshot.isFeatured === "boolean"
                          ? article.publishedSnapshot.isFeatured
                          : !article.hasUnpublishedChanges && article.status === "PUBLISHED"
                            ? Boolean(article.isFeatured)
                            : (INITIAL_ARTICLES.find((seed) => seed.id === article.id)?.publishedSnapshot
                                  ?.isFeatured ?? false),
                  approvedTranslations: sanitizeApprovedMap(article.publishedSnapshot.approvedTranslations),
                  blocks: article.publishedSnapshot.blocks.map((b) => sanitizeBlock(b, true)),
              }
            : article.publishedSnapshot,
        revisions: article.revisions.map((rev) => ({
            ...rev,
            author: sanitizeText(rev.author, 80),
            summary: sanitizeText(rev.summary, 240),
            title: sanitizeText(rev.title, 220),
            sapo: sanitizeText(rev.sapo, 500),
            seoTitle: rev.seoTitle ? sanitizeText(rev.seoTitle, 160) : rev.seoTitle,
            seoDescription: rev.seoDescription ? sanitizeText(rev.seoDescription, 280) : rev.seoDescription,
            authorDisplay: rev.authorDisplay ? sanitizeText(rev.authorDisplay, 80) : rev.authorDisplay,
            coverAssetId: resolveOptionalCoverId(rev.coverAssetId, safeMediaIds),
            ogAssetId: resolveOptionalCoverId(rev.ogAssetId, safeMediaIds),
            blocks: rev.blocks.map((b) => sanitizeBlock(b, true)),
        })),
    };
}

function sanitizeStateForStorage(state: PersistedCmsDemoState): PersistedCmsDemoState {
    const safeMedia = state.media
        .filter((item) => !item.sessionOnly && !item.src.startsWith("blob:"))
        .map((item) => ({
            ...item,
            filename: sanitizeText(item.filename, 120),
            src: normalizeBridgeMediaPath(item.src),
            defaultAlt: sanitizeText(item.defaultAlt, 200),
            defaultCaption: sanitizeText(item.defaultCaption, 240),
        }));
    const safeMediaIds = new Set(safeMedia.map((m) => m.id));
    const safeArticles = state.articles.map((article) => sanitizeArticleRecord(article, safeMediaIds));

    // FINAL-02: Uniform sanitization for ALL leads (no fixtureIds bypass!)
    // Preserve F03 duplicate detection fingerprints before masking raw phones for storage
    // Scrub erased lead IDs so no fingerprint residue survives erasure.
    const erasedLeadIds = new Set(state.leads.filter((l) => Boolean(l.erasedAt)).map((l) => l.id));
    const nextBridgeFingerprints: Record<string, string> = { ...(state.bridgePhoneFingerprints || {}) };
    for (const erasedId of erasedLeadIds) {
        delete nextBridgeFingerprints[erasedId];
    }
    for (const fx of INITIAL_LEADS) {
        if (!erasedLeadIds.has(fx.id) && !nextBridgeFingerprints[fx.id]) {
            nextBridgeFingerprints[fx.id] = computePhoneFingerprint(fx.phoneE164);
        }
    }
    for (const lead of state.leads) {
        if (
            !lead.erasedAt &&
            lead.phoneE164 &&
            lead.phoneE164 !== "ERASED" &&
            !lead.phoneE164.includes("•••") &&
            !nextBridgeFingerprints[lead.id]
        ) {
            nextBridgeFingerprints[lead.id] = computePhoneFingerprint(lead.phoneE164);
        }
    }

    const safeLeads = state.leads.map((lead) => {
        if (lead.erasedAt) {
            return {
                ...lead,
                contactName: "[ĐÃ XÓA]",
                company: "[ĐÃ XÓA]",
                context: sanitizeText(lead.context, 160),
                initials: "XX",
                phoneE164: "ERASED",
                email: null,
                note: "",
                attachments: [],
                sourcePath: sanitizeSafeRouteOrUrl(lead.sourcePath, "/"),
                history: lead.history.map((h) => ({
                    ...h,
                    actor: sanitizeText(h.actor, 80),
                    summary: sanitizeText(h.summary, 240),
                })),
            };
        }
        return {
            ...lead,
            contactName: sanitizeText(lead.contactName, 80) || "Khách demo",
            company: sanitizeText(lead.company, 120) || "Khách demo Website",
            context: sanitizeText(lead.context, 160),
            note: sanitizeMultilineText(lead.note, 400),
            phoneE164: sanitizeLeadPhone(lead.phoneE164),
            email: sanitizeLeadEmail(lead.email),
            sourcePath: sanitizeSafeRouteOrUrl(lead.sourcePath, "/"),
            attachments: lead.attachments.map((att) => ({
                id: sanitizeText(att.id, 48),
                name: sanitizeText(att.name, 64),
                sizeBytes: Number.isFinite(att.sizeBytes) ? Math.max(0, att.sizeBytes) : 0,
                mimeType: sanitizeText(att.mimeType, 64) || "application/octet-stream",
                scanStatus: att.scanStatus,
            })),
            history: lead.history.map((h) => ({
                ...h,
                actor: sanitizeText(h.actor, 80),
                summary: sanitizeText(h.summary, 240),
            })),
        };
    });

    const safeJobs = state.jobs.map((job) => ({
        ...job,
        title: sanitizeText(job.title, 160),
        perk: sanitizeText(job.perk, 120),
        park: sanitizeText(job.park, 120),
        shift: sanitizeText(job.shift, 80),
        category: sanitizeText(job.category, 80),
        summary: sanitizeMultilineText(job.summary, 600),
        requirements: job.requirements.map((r) => sanitizeText(r, 200)).filter(Boolean),
    }));

    const safeAdmissions = state.admissions.map((adm) => ({
        ...adm,
        title: sanitizeText(adm.title, 160),
        partnerOrUnit: sanitizeText(adm.partnerOrUnit, 140),
        location: sanitizeText(adm.location, 120),
        intakeWindow: sanitizeText(adm.intakeWindow, 100),
    }));

    const safeServices = state.services.map((svc) => ({
        ...svc,
        title: sanitizeText(svc.title, 140),
        summary: sanitizeMultilineText(svc.summary, 600),
        highlights: svc.highlights.map((h) => sanitizeText(h, 220)).filter(Boolean),
        seoTitle: sanitizeText(svc.seoTitle, 160),
        seoDesc: sanitizeText(svc.seoDesc, 280),
    }));

    const safePublicPages = state.publicPages.map((p) => ({
        ...p,
        title: sanitizeText(p.title, 120),
        path: sanitizeSafeRouteOrUrl(p.path, "/"),
        sections: p.sections.map((s) => ({
            ...s,
            label: sanitizeText(s.label, 120),
            headline: sanitizeText(s.headline, 240),
            body: sanitizeMultilineText(s.body, 800),
            ctaLabel: sanitizeText(s.ctaLabel, 80),
        })),
    }));

    const safeTranslations = state.translations.map((tr) => ({
        ...tr,
        titleVi: sanitizeText(tr.titleVi, 220),
        locales: {
            en: {
                ...tr.locales.en,
                title: sanitizeText(tr.locales.en.title, 220),
                summary: sanitizeText(tr.locales.en.summary, 400),
                body: sanitizeMultilineText(tr.locales.en.body, 4000),
                seoTitle: sanitizeText(tr.locales.en.seoTitle, 160),
                seoDesc: sanitizeText(tr.locales.en.seoDesc, 260),
            },
            "zh-Hans": {
                ...tr.locales["zh-Hans"],
                title: sanitizeText(tr.locales["zh-Hans"].title, 220),
                summary: sanitizeText(tr.locales["zh-Hans"].summary, 400),
                body: sanitizeMultilineText(tr.locales["zh-Hans"].body, 4000),
                seoTitle: sanitizeText(tr.locales["zh-Hans"].seoTitle, 160),
                seoDesc: sanitizeText(tr.locales["zh-Hans"].seoDesc, 260),
            },
            ko: {
                ...tr.locales.ko,
                title: sanitizeText(tr.locales.ko.title, 220),
                summary: sanitizeText(tr.locales.ko.summary, 400),
                body: sanitizeMultilineText(tr.locales.ko.body, 4000),
                seoTitle: sanitizeText(tr.locales.ko.seoTitle, 160),
                seoDesc: sanitizeText(tr.locales.ko.seoDesc, 260),
            },
            ja: {
                ...tr.locales.ja,
                title: sanitizeText(tr.locales.ja.title, 220),
                summary: sanitizeText(tr.locales.ja.summary, 400),
                body: sanitizeMultilineText(tr.locales.ja.body, 4000),
                seoTitle: sanitizeText(tr.locales.ja.seoTitle, 160),
                seoDesc: sanitizeText(tr.locales.ja.seoDesc, 260),
            },
        },
    }));

    const safeThreads = state.zaloThreads.map((t) => ({
        ...t,
        senderName: sanitizeText(t.senderName, 80),
        preview: sanitizeText(t.preview, 200),
        messages: t.messages.map((m) => ({
            ...m,
            text: sanitizeText(m.text, 500),
        })),
    }));

    return {
        ...state,
        simulatedRole: isSimulatedRole(state.simulatedRole) ? state.simulatedRole : "SUPER_ADMIN",
        duplicateGroups: state.duplicateGroups.map((g) => ({
            ...g,
            jobTitle: sanitizeText(g.jobTitle, 160),
            phoneE164: sanitizeLeadPhone(g.phoneE164),
        })),
        media: safeMedia,
        articles: safeArticles,
        leads: safeLeads,
        jobs: safeJobs,
        admissions: safeAdmissions,
        services: safeServices,
        publicPages: safePublicPages,
        structuredContent: sanitizeStructuredContentState(state.structuredContent, state.corporateProfile),
        translations: safeTranslations,
        admins: state.admins.map((a) => ({
            ...a,
            name: sanitizeText(a.name, 80),
            email: sanitizeAdminEmail(a.email),
        })),
        corporateProfile: {
            ...state.corporateProfile,
            heading: sanitizeText(state.corporateProfile.heading, 160),
            summary: sanitizeText(state.corporateProfile.summary, 500),
            brochureFile: sanitizeText(state.corporateProfile.brochureFile, 120),
            ctaLabel: sanitizeText(state.corporateProfile.ctaLabel, 100),
        },
        seoConfig: {
            ...state.seoConfig,
            ogTitle: sanitizeText(state.seoConfig.ogTitle, 160),
            ogDescription: sanitizeText(state.seoConfig.ogDescription, 320),
            canonicalUrl: sanitizeSafeRouteOrUrl(state.seoConfig.canonicalUrl, DEFAULT_SEO_CONFIG.canonicalUrl),
            gtmId: sanitizeText(state.seoConfig.gtmId, 32),
        },
        notifications: state.notifications.map((n) => ({
            ...n,
            title: sanitizeText(n.title, 160),
            meta: sanitizeText(n.meta, 120),
            targetRoute: sanitizeSafeRouteOrUrl(n.targetRoute, "/leads"),
        })),
        auditEvents: state.auditEvents.map((e) => ({
            ...e,
            actorName: sanitizeText(e.actorName, 80),
            action: sanitizeText(e.action, 64),
            objectCode: sanitizeText(e.objectCode, 80),
            detail: stripPiiFromAuditDetail(sanitizeText(e.detail, 240)),
        })),
        exportRuns: state.exportRuns.map((run) => ({
            ...run,
            dataset: sanitizeText(run.dataset, 160),
            actor: sanitizeText(run.actor, 80),
        })),
        bridgePhoneFingerprints: nextBridgeFingerprints,
        zaloThreads: safeThreads,
        webhookLogs: state.webhookLogs.map((w) => ({
            ...w,
            event: sanitizeText(w.event, 80),
            target: sanitizeText(w.target, 120),
            status: sanitizeText(w.status, 64),
        })),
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

export interface PersistedMetaInfo {
    version: number;
    resetEpoch: number;
    stateRevision: number;
    resetNonce: number;
}

type LegacyCompatiblePersistedState = Partial<Omit<PersistedCmsDemoState, "version">> & {
    version?: number;
};

export function readStoredStateMeta(): PersistedMetaInfo | null {
    if (typeof window === "undefined") return null;
    try {
        const raw = window.localStorage.getItem(CMS_STATE_STORAGE_KEY);
        if (!raw) return null;
        const parsed = JSON.parse(raw) as LegacyCompatiblePersistedState | null;
        if (!parsed || (parsed.version !== 1 && parsed.version !== CMS_DEMO_SCHEMA_VERSION)) return null;
        return {
            version: CMS_DEMO_SCHEMA_VERSION,
            resetEpoch:
                typeof parsed.resetEpoch === "number" && Number.isFinite(parsed.resetEpoch)
                    ? Math.max(0, Math.floor(parsed.resetEpoch))
                    : 0,
            stateRevision:
                typeof parsed.stateRevision === "number" && Number.isFinite(parsed.stateRevision)
                    ? Math.max(0, Math.floor(parsed.stateRevision))
                    : 0,
            resetNonce:
                typeof parsed.resetNonce === "number" && Number.isFinite(parsed.resetNonce)
                    ? Math.max(0, Math.floor(parsed.resetNonce))
                    : 0,
        };
    } catch {
        return null;
    }
}

export function parsePersistedCmsState(raw: string): {
    state: PersistedCmsDemoState;
    warning: string | null;
    recoveredFromError: boolean;
} {
    const parsed = JSON.parse(raw) as LegacyCompatiblePersistedState | null;
    if (
        !parsed ||
        (parsed.version !== 1 && parsed.version !== CMS_DEMO_SCHEMA_VERSION) ||
        !Array.isArray(parsed.leads) ||
        !Array.isArray(parsed.jobs) ||
        !Array.isArray(parsed.articles)
    ) {
        return {
            state: createDefaultPersistedCmsState(),
            warning: "Dữ liệu demo cục bộ có phiên bản cũ hoặc không hợp lệ nên đã được khôi phục về mặc định.",
            recoveredFromError: true,
        };
    }

    const safeNonce =
        typeof parsed.resetNonce === "number" && Number.isFinite(parsed.resetNonce)
            ? Math.max(0, Math.floor(parsed.resetNonce))
            : 0;
    const safeEpoch =
        typeof parsed.resetEpoch === "number" && Number.isFinite(parsed.resetEpoch)
            ? Math.max(0, Math.floor(parsed.resetEpoch))
            : safeNonce;
    const safeRev =
        typeof parsed.stateRevision === "number" && Number.isFinite(parsed.stateRevision)
            ? Math.max(0, Math.floor(parsed.stateRevision))
            : 0;
    const safeOffset =
        typeof parsed.clockOffsetDays === "number" && Number.isFinite(parsed.clockOffsetDays)
            ? Math.max(-365, Math.min(365, Math.trunc(parsed.clockOffsetDays)))
            : 0;

    const migratedProfile = parsed.corporateProfile
        ? { ...DEFAULT_CORPORATE_PROFILE, ...parsed.corporateProfile }
        : DEFAULT_CORPORATE_PROFILE;
    const fallback = createDefaultPersistedCmsState(safeNonce, safeEpoch);
    const hydrated = resolveAssetsOnLoad(
        sanitizeStateForStorage({
            ...fallback,
            ...parsed,
            version: CMS_DEMO_SCHEMA_VERSION,
            resetEpoch: safeEpoch,
            stateRevision: safeRev,
            resetNonce: safeNonce,
            clockOffsetDays: safeOffset,
            simulatedRole: isSimulatedRole(parsed.simulatedRole) ? parsed.simulatedRole : "SUPER_ADMIN",
            duplicateGroups: Array.isArray(parsed.duplicateGroups) ? parsed.duplicateGroups : fallback.duplicateGroups,
            taxonomies: Array.isArray(parsed.taxonomies) ? parsed.taxonomies : fallback.taxonomies,
            media: Array.isArray(parsed.media) ? parsed.media : fallback.media,
            translations: Array.isArray(parsed.translations) ? parsed.translations : fallback.translations,
            notifications: Array.isArray(parsed.notifications) ? parsed.notifications : fallback.notifications,
            auditEvents: Array.isArray(parsed.auditEvents) ? parsed.auditEvents : fallback.auditEvents,
            exportRuns: Array.isArray(parsed.exportRuns) ? parsed.exportRuns : fallback.exportRuns,
            publicPages: Array.isArray(parsed.publicPages) ? parsed.publicPages : fallback.publicPages,
            structuredContent:
                parsed.version === 1 || !parsed.structuredContent
                    ? createDefaultStructuredContentState(migratedProfile)
                    : parsed.structuredContent,
            services: Array.isArray(parsed.services) ? parsed.services : fallback.services,
            admissions: Array.isArray(parsed.admissions) ? parsed.admissions : fallback.admissions,
            admins: Array.isArray(parsed.admins) ? parsed.admins : fallback.admins,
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
            ingestedSubmissionIds: Array.isArray(parsed.ingestedSubmissionIds)
                ? parsed.ingestedSubmissionIds.filter((x): x is string => typeof x === "string")
                : [],
            erasedSubmissionIds: Array.isArray(parsed.erasedSubmissionIds)
                ? parsed.erasedSubmissionIds.filter((x): x is string => typeof x === "string")
                : [],
            erasedReferenceCodes: Array.isArray(parsed.erasedReferenceCodes)
                ? parsed.erasedReferenceCodes.filter((x): x is string => typeof x === "string")
                : [],
            bridgePhoneFingerprints:
                parsed.bridgePhoneFingerprints && typeof parsed.bridgePhoneFingerprints === "object"
                    ? parsed.bridgePhoneFingerprints
                    : {},
            bridgeSubmissionMap:
                parsed.bridgeSubmissionMap && typeof parsed.bridgeSubmissionMap === "object"
                    ? parsed.bridgeSubmissionMap
                    : {},
        }),
    );
    return { state: hydrated, warning: null, recoveredFromError: false };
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
            const bridge = readBridgePayload();
            const epoch = Math.max(0, bridge.resetNonce || 0);
            return { state: createDefaultPersistedCmsState(epoch, epoch), warning: null, recoveredFromError: false };
        }
        const result = parsePersistedCmsState(raw);
        if (result.recoveredFromError) {
            try {
                window.localStorage.removeItem(CMS_STATE_STORAGE_KEY);
            } catch {
                // ignore
            }
        }
        return result;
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

export function persistCmsState(
    state: PersistedCmsDemoState,
    opts?: { expectedResetEpoch?: number; expectedRevision?: number; force?: boolean },
): {
    ok: boolean;
    error?: string;
    staleWriteBlocked?: boolean;
    stateRevision?: number;
    resetEpoch?: number;
} {
    if (typeof window === "undefined") {
        return { ok: true, stateRevision: state.stateRevision, resetEpoch: state.resetEpoch };
    }
    try {
        const storedMeta = readStoredStateMeta();
        const baseEpoch = opts?.expectedResetEpoch ?? state.resetEpoch ?? 0;
        const baseRev = opts?.expectedRevision ?? state.stateRevision ?? 0;

        if (!opts?.force && storedMeta) {
            if (
                storedMeta.resetEpoch > baseEpoch ||
                (storedMeta.resetEpoch === baseEpoch && storedMeta.stateRevision > baseRev)
            ) {
                return {
                    ok: false,
                    staleWriteBlocked: true,
                    error: "Phát hiện thay đổi mới hơn hoặc thao tác Đặt lại dữ liệu từ tab khác; đã đồng bộ để không ghi đè dữ liệu mới.",
                };
            }
        }

        const bridgeMeta = readBridgePayload();
        if (!opts?.force && bridgeMeta.resetNonce > baseEpoch) {
            return {
                ok: false,
                staleWriteBlocked: true,
                error: "Phát hiện lệnh Đặt lại dữ liệu mẫu từ tab khác; bỏ qua bản ghi cũ.",
            };
        }

        const nextRevision = opts?.force ? state.stateRevision : Math.max(state.stateRevision, baseRev);
        const sanitized = sanitizeStateForStorage({
            ...state,
            stateRevision: nextRevision,
        });
        window.localStorage.setItem(CMS_STATE_STORAGE_KEY, JSON.stringify(sanitized));
        return { ok: true, stateRevision: nextRevision, resetEpoch: sanitized.resetEpoch };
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
            structuredContent:
                parsed.structuredContent && typeof parsed.structuredContent === "object"
                    ? parsed.structuredContent
                    : null,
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
        if (currentBridge.resetNonce > state.resetNonce) {
            // Never let a stale tab overwrite a newer reset nonce in the bridge.
            return false;
        }
        const mediaById = new Map(state.media.map((m) => [m.id, m]));
        const erasedSubSet = new Set(state.erasedSubmissionIds);
        const erasedRefSet = new Set(state.erasedReferenceCodes);

        const publishedJobs: BridgePublishedJob[] = state.jobs
            .filter((job) => job.status === "ACTIVE")
            .map((job) => ({
                id: job.id,
                code: sanitizeText(job.code, 48),
                title: sanitizeText(job.title, 160),
                perk: sanitizeText(job.perk, 120),
                park: sanitizeText(job.park, 120),
                shift: sanitizeText(job.shift, 80),
                category: sanitizeText(job.category, 80),
                positions: job.positions,
                deadline: job.deadline,
                status: "ACTIVE" as const,
                internal: job.category.toLowerCase().includes("nội bộ") || job.code.startsWith("MD-INT"),
                summary: sanitizeMultilineText(job.summary, 600),
                requirements: job.requirements.map((r) => sanitizeText(r, 200)).filter(Boolean),
            }));

        const publishedArticles: BridgePublishedArticle[] = state.articles
            .filter((article) => hasLivePublishedSnapshot(article))
            .map((article) => {
                const snap = article.publishedSnapshot!;
                const coverId = snap.coverAssetId !== undefined ? snap.coverAssetId : article.coverAssetId;
                const coverAsset = coverId ? mediaById.get(coverId) : undefined;
                const matchedTranslation = state.translations.find(
                    (t) =>
                        t.entityType === "ARTICLE" &&
                        (ARTICLE_CODE_TO_ID[t.entityCode] === article.id ||
                            t.entityCode.toLowerCase() === article.id.toLowerCase() ||
                            t.titleVi === snap.title ||
                            t.titleVi === article.title),
                );

                // FINAL-01: Strictly include ONLY approved/published translations matching the published snapshot version & hash.
                const translations: BridgePublishedArticle["translations"] = {};
                const snapVersion = snap.sourceVersion ?? snap.version;
                const snapHash = snap.sourceContentHash;
                for (const loc of ["en", "zh-Hans", "ko", "ja"] as const) {
                    const snapLoc = snap.approvedTranslations?.[loc];
                    const snapLocHashMatches =
                        !snapHash || !snapLoc?.sourceContentHash || snapLoc.sourceContentHash === snapHash;
                    if (snapLoc && snapLoc.title.trim() && snapLoc.sourceVersion === snapVersion && snapLocHashMatches) {
                        translations[loc] = {
                            title: sanitizeText(snapLoc.title, 220),
                            sapo: sanitizeText(snapLoc.sapo, 400),
                            body: sanitizeMultilineText(snapLoc.body, 4000),
                            seoTitle: sanitizeText(snapLoc.seoTitle, 160),
                            seoDesc: sanitizeText(snapLoc.seoDesc, 260),
                            approved: true,
                        };
                        continue;
                    }
                    if (!article.hasUnpublishedChanges && article.status === "PUBLISHED" && matchedTranslation) {
                        const entry = matchedTranslation.locales[loc];
                        const artLocStatus = article.locales[loc];
                        const isEntryApproved = entry?.status === "APPROVED" || entry?.status === "PUBLISHED";
                        const isArtLocApproved = artLocStatus === "APPROVED" || artLocStatus === "PUBLISHED";
                        const entryVerMatches =
                            entry?.sourceVersion === undefined || entry.sourceVersion === snapVersion;
                        const entryHashMatches =
                            !snapHash || !entry?.sourceContentHash || entry.sourceContentHash === snapHash;
                        if (entry && entry.title.trim() && isEntryApproved && isArtLocApproved && entryVerMatches && entryHashMatches) {
                            translations[loc] = {
                                title: sanitizeText(entry.title, 220),
                                sapo: sanitizeText(entry.summary, 400),
                                body: sanitizeMultilineText(entry.body, 4000),
                                seoTitle: sanitizeText(entry.seoTitle, 160),
                                seoDesc: sanitizeText(entry.seoDesc, 260),
                                approved: true,
                            };
                        }
                    }
                }

                return {
                    id: article.id,
                    slug: sanitizeText(snap.slug ?? article.slug, 140),
                    title: sanitizeText(snap.title, 220),
                    sapo: sanitizeText(snap.sapo, 500),
                    categoryId: snap.categoryId ?? article.categoryId,
                    categoryLabel: sanitizeText(snap.categoryLabel ?? article.categoryLabel, 80),
                    isFeatured: Boolean(snap.isFeatured),
                    tags: (snap.tags ?? article.tags).map((t) => sanitizeText(t, 48)).filter(Boolean),
                    updatedAt: snap.publishedAt,
                    publishedAt: snap.publishedAt,
                    coverMediaPath: normalizeBridgeMediaPath(coverAsset?.src),
                    coverAlt: sanitizeText(snap.coverAlt || coverAsset?.defaultAlt || snap.title, 200),
                    blocks: snap.blocks.map((b) => ({
                        id: b.id,
                        type: b.type,
                        level: b.level,
                        ordered: b.ordered,
                        text: b.text ? sanitizeText(b.text, 2000) : b.text,
                        items: b.items ? b.items.map((item) => sanitizeText(item, 400)) : b.items,
                        src: b.src ? normalizeBridgeMediaPath(b.src) : undefined,
                        alt: b.alt ? sanitizeText(b.alt, 200) : b.alt,
                        caption: b.caption ? sanitizeText(b.caption, 240) : b.caption,
                        tone: b.tone,
                    })),
                    translations,
                };
            });

        const publishedPages: BridgePublishedPageSummary[] = state.publicPages.map((p) => ({
            key: p.key,
            title: sanitizeText(p.title, 120),
            path: sanitizeSafeRouteOrUrl(p.path, "/"),
            updatedAt: state.corporateProfile.updatedAt,
            sections: p.sections.map((s) => ({
                key: s.key,
                label: sanitizeText(s.label, 120),
                headline: sanitizeText(s.headline, 240),
                body: sanitizeMultilineText(s.body, 800),
                ctaLabel: sanitizeText(s.ctaLabel, 80),
            })),
        }));

        const cleanSubmissions = currentBridge.submissions.filter(
            (sub) => !erasedSubSet.has(sub.id) && !erasedRefSet.has(sub.referenceCode),
        );

        const nextBridge: DemoBridgePayload = {
            version: 1,
            resetNonce: state.resetNonce,
            submissionSeq: currentBridge.submissionSeq ?? 0,
            clockOffsetDays: state.clockOffsetDays,
            submissions: cleanSubmissions,
            publishedJobs,
            publishedArticles,
            publishedPages,
            corporateProfile: {
                ...state.corporateProfile,
                heading: sanitizeText(state.corporateProfile.heading, 160),
                summary: sanitizeText(state.corporateProfile.summary, 500),
                brochureFile: sanitizeText(state.corporateProfile.brochureFile, 120),
                ctaLabel: sanitizeText(state.corporateProfile.ctaLabel, 100),
            },
            admissions: state.admissions
                .filter((a) => a.status === "ACTIVE")
                .map((a) => ({
                    ...a,
                    title: sanitizeText(a.title, 160),
                    partnerOrUnit: sanitizeText(a.partnerOrUnit, 140),
                    location: sanitizeText(a.location, 120),
                    intakeWindow: sanitizeText(a.intakeWindow, 100),
                })),
            structuredContent: toBridgeStructuredContentPayload(
                sanitizeStructuredContentState(state.structuredContent, state.corporateProfile),
            ),
        };
        window.localStorage.setItem(DEMO_BRIDGE_STORAGE_KEY, JSON.stringify(nextBridge));
        return true;
    } catch {
        return false;
    }
}

export function scrubBridgeSubmission(targets: { submissionId?: string; referenceCode?: string }): string[] {
    if (typeof window === "undefined") return [];
    try {
        const currentBridge = readBridgePayload();
        const removedIds: string[] = [];
        const filtered = currentBridge.submissions.filter((sub) => {
            const matchId = Boolean(targets.submissionId && sub.id === targets.submissionId);
            const matchRef = Boolean(targets.referenceCode && sub.referenceCode === targets.referenceCode);
            if (matchId || matchRef) {
                removedIds.push(sub.id);
                return false;
            }
            return true;
        });
        if (filtered.length === currentBridge.submissions.length) return [];
        window.localStorage.setItem(
            DEMO_BRIDGE_STORAGE_KEY,
            JSON.stringify({
                ...currentBridge,
                submissions: filtered,
            } satisfies DemoBridgePayload),
        );
        return removedIds;
    } catch {
        return [];
    }
}

export function resetAllDemoStorage(): PersistedCmsDemoState {
    const prevBridge = readBridgePayload();
    const prevMeta = readStoredStateMeta();
    const nextResetNonce = Math.max(prevBridge.resetNonce || 0, prevMeta?.resetEpoch || 0, prevMeta?.resetNonce || 0) + 1;
    const fresh = createDefaultPersistedCmsState(nextResetNonce, nextResetNonce);
    if (typeof window !== "undefined") {
        try {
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
            persistCmsState(fresh, { force: true });
            syncBridgePublications(fresh);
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
    const erasedSubSet = new Set(state.erasedSubmissionIds);
    const erasedRefSet = new Set(state.erasedReferenceCodes);
    const erasedLeadRefSet = new Set(state.leads.filter((l) => Boolean(l.erasedAt)).map((l) => l.referenceCode));

    const pending = bridge.submissions.filter(
        (sub) =>
            !ingestedSet.has(sub.id) &&
            !erasedSubSet.has(sub.id) &&
            !erasedRefSet.has(sub.referenceCode) &&
            !erasedLeadRefSet.has(sub.referenceCode),
    );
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

        const safeName = sanitizeText(sub.contactName, 80) || "Khách demo";
        const safeCompany = sanitizeText(sub.company, 120) || "Khách demo Website";
        const safeContext = sanitizeText(sub.context, 160);
        const safeSourcePath = sanitizeSafeRouteOrUrl(sub.sourcePath, "/");
        const safeDetail = sanitizeMultilineText(sub.detailSummary, 260);
        const safePhone = sanitizeLeadPhone(sub.phoneMasked);
        const safeEmail = sanitizeLeadEmail(sub.emailMasked);
        const safeLocale = sanitizeText(sub.locale, 12) || "vi";

        const initials =
            safeName
                .split(/\s+/)
                .filter(Boolean)
                .slice(-2)
                .map((w) => w[0]?.toUpperCase() ?? "")
                .join("") || "KD";

        const receivedIso = `${clock.todayIso()}T${clock.timeHm()}:00+07:00`;
        const receivedDisplay = `${clock.todayDisplay().slice(0, 5)} ${clock.timeHm()}`;
        const leadId = `lead-demo-${sub.id.toLowerCase().replace(/[^a-z0-9]/g, "")}`;

        // Duplicate check strictly for active non-erased, non-merged F03 records matching (jobCode + phoneFingerprint)
        let matchingDupLeads: LeadRecord[] = [];
        if (sub.type === "F03" && sub.jobCode) {
            matchingDupLeads = nextLeads.filter((l) => {
                if (l.erasedAt || l.status === "MERGED" || l.formCode !== "F03" || l.jobCode !== sub.jobCode) {
                    return false;
                }
                const fp = nextFingerprints[l.id] ?? computePhoneFingerprint(l.phoneE164);
                return fp === sub.phoneFingerprint;
            });
        }
        const primaryDupLead = matchingDupLeads[0];

        let dupGroupId: string | undefined;
        let siblingRefs: string[] = [];
        if (primaryDupLead && sub.jobCode) {
            const existingGroup = nextGroups.find(
                (g) =>
                    g.jobCode === sub.jobCode &&
                    (matchingDupLeads.some((m) => g.leadRefs.includes(m.referenceCode)) ||
                        computePhoneFingerprint(g.phoneE164) === sub.phoneFingerprint),
            );
            const activeDupRefs = matchingDupLeads.map((m) => m.referenceCode);
            if (existingGroup) {
                dupGroupId = existingGroup.id;
                const combinedRefs = [...new Set([...existingGroup.leadRefs.filter((r) => !erasedRefSet.has(r) && !erasedLeadRefSet.has(r)), ...activeDupRefs, sub.referenceCode])];
                siblingRefs = combinedRefs.filter((r) => r !== sub.referenceCode);
                nextGroups = nextGroups.map((g) =>
                    g.id === existingGroup.id
                        ? {
                              ...g,
                              reviewStatus: "PENDING_REVIEW",
                              resolution: undefined,
                              survivorRef: undefined,
                              leadRefs: combinedRefs,
                          }
                        : g,
                );
            } else {
                dupGroupId = `dup-demo-${nextGroups.length + 1}`;
                const matchedJob = nextJobs.find((j) => j.code === sub.jobCode || j.id === sub.jobCode);
                const combinedRefs = [...new Set([...activeDupRefs, sub.referenceCode])];
                siblingRefs = activeDupRefs;
                nextGroups = [
                    {
                        id: dupGroupId,
                        jobCode: sub.jobCode,
                        jobTitle: matchedJob?.title ?? safeContext,
                        phoneE164: safePhone,
                        leadRefs: combinedRefs,
                        reviewStatus: "PENDING_REVIEW",
                    },
                    ...nextGroups,
                ];
            }

            const matchingIds = new Set(matchingDupLeads.map((m) => m.id));
            nextLeads = nextLeads.map((l) =>
                matchingIds.has(l.id)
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
            contactName: safeName,
            phoneE164: safePhone,
            email: safeEmail,
            company: safeCompany,
            context: safeContext,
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
            exportHold: primaryDupLead ? "DUPLICATE_REVIEW" : "NONE",
            duplicateGroupId: dupGroupId,
            relatedLeadRefs: siblingRefs,
            erasedAt: null,
            version: 1,
            sourcePath: safeSourcePath,
            note: safeDetail || `Tiếp nhận tự động từ Website mẫu (${sub.type} · ${safeLocale.toUpperCase()}).`,
            attachments: [],
            history: [
                ...(primaryDupLead
                    ? [
                          {
                              id: `h-${leadId}-dup`,
                              kind: "DUPLICATE_FLAGGED" as const,
                              time: clock.displayTimestamp(),
                              actor: "Hệ thống",
                              summary: `Phát hiện trùng vị trí ${sub.jobCode} & SĐT với ${primaryDupLead.referenceCode}; bật giữ xuất`,
                          },
                      ]
                    : []),
                {
                    id: `h-${leadId}-create`,
                    kind: "CREATED" as const,
                    time: clock.displayTimestamp(),
                    actor: "Cổng Website mẫu",
                    summary: `Tiếp nhận biểu mẫu ${sub.type} (${sub.referenceCode}) từ trang ${safeSourcePath}`,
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
                type: primaryDupLead ? "DUPLICATE_PENDING" : "LEAD_NEW",
                title: primaryDupLead ? "Phát hiện hồ sơ ứng tuyển trùng lặp" : `Hồ sơ ${sub.type} mới từ Website mẫu`,
                meta: `${sub.referenceCode} · ${sub.type}`,
                timeGroup: "Hôm nay",
                unread: true,
                targetRoute: primaryDupLead ? "/leads/duplicates" : `/leads/${leadId}`,
            },
            ...nextNotifications,
        ];

        nextAudit = [
            {
                id: `aud-demo-${sub.id}`,
                at: clock.displayTimestamp(),
                actorName: "Cầu nối Demo",
                action: primaryDupLead ? "DUPLICATE_FLAGGED" : "LEAD_RECEIVED_DEMO",
                objectCode: sub.referenceCode,
                ipMasked: "127.0.0.1 (Demo)",
                detail: `Tiếp nhận bản ghi giả lập ${sub.type} từ ${safeSourcePath} (không lưu PII thô)`,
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
