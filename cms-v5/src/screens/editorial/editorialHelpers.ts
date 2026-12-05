import { SYNTHETIC_FIXTURE_ANCHOR, SYNTHETIC_FIXTURE_CLOCK } from "@/data/clock";
import type {
    ArticleRecord,
    EditorialBlock,
    LocaleCode,
    TranslationWorkflowStatus,
} from "@/data/fixture";
import type { BadgeDotTone } from "@/data/lifecycles";
import {
    validateArticleTransition,
    type ArticleValidationIssue,
    type MediaRightsLookup,
} from "./editorialWorkflow";

export const EDITORIAL_CATEGORIES: Array<{
    id: ArticleRecord["categoryId"];
    label: string;
}> = [
    { id: "LABOR_NEWS", label: "Thông tin về lao động" },
    { id: "CORPORATE_ACTIVITIES", label: "Hoạt động doanh nghiệp" },
];

export const AUDIENCE_OPTIONS: Array<{
    id: ArticleRecord["audienceScope"];
    label: string;
}> = [
    { id: "BOTH", label: "Cả hai (B2B & B2C)" },
    { id: "B2B", label: "Doanh nghiệp (B2B)" },
    { id: "B2C", label: "Ứng viên & Học viên (B2C)" },
];

export const ARTICLE_STATUS_META: Record<
    ArticleRecord["status"],
    { label: string; tone: BadgeDotTone }
> = {
    DRAFT: { label: "Bản nháp", tone: "gray" },
    IN_REVIEW: { label: "Chờ duyệt", tone: "warning" },
    APPROVED: { label: "Đã duyệt", tone: "brand" },
    SCHEDULED: { label: "Đã lên lịch", tone: "gray" },
    PUBLISHED: { label: "Đã xuất bản", tone: "success" },
    ARCHIVED: { label: "Lưu trữ", tone: "gray" },
};

export const WORKFLOW_STATUS_META: Record<
    TranslationWorkflowStatus,
    { label: string; tone: BadgeDotTone }
> = {
    MISSING: { label: "Chưa dịch", tone: "gray" },
    DRAFT: { label: "Bản nháp", tone: "gray" },
    IN_REVIEW: { label: "Chờ duyệt", tone: "warning" },
    APPROVED: { label: "Đã duyệt", tone: "brand" },
    SCHEDULED: { label: "Đã lên lịch", tone: "gray" },
    PUBLISHED: { label: "Đã xuất bản", tone: "success" },
    STALE: { label: "Cần cập nhật", tone: "warning" },
    ARCHIVED: { label: "Lưu trữ", tone: "gray" },
};

export const OG_TEMPLATE_OPTIONS: Array<{
    id: ArticleRecord["ogTemplateCode"];
    label: string;
}> = [
    { id: "EVENT_HIGHLIGHT", label: "Sự kiện & Diễn đàn (Xanh Minh Đức)" },
    { id: "NEWS_LABOR", label: "Tin tức lao động & Hướng dẫn ứng viên" },
    { id: "NEWS_CORPORATE", label: "Hoạt động doanh nghiệp FDI" },
    { id: "SERVICE_NAVY", label: "Dịch vụ doanh nghiệp (Navy Minh Đức)" },
    { id: "JOB_URGENT", label: "Tuyển dụng gấp (Vùng KCN miền Bắc)" },
    { id: "PAGE_BRAND", label: "Thương hiệu & Hồ sơ năng lực" },
];

export function getCategoryLabel(
    categoryId: ArticleRecord["categoryId"],
): string {
    return categoryId === "LABOR_NEWS"
        ? "Thông tin về lao động"
        : "Hoạt động doanh nghiệp";
}

export function getAudienceLabel(
    scope: ArticleRecord["audienceScope"],
): string {
    if (scope === "B2B") return "B2B";
    if (scope === "B2C") return "B2C";
    return "B2B · B2C";
}

export function slugifyVietnamese(input: string): string {
    return input
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/đ/g, "d")
        .replace(/Đ/g, "d")
        .toLowerCase()
        .replace(/[^a-z0-9\s-]/g, " ")
        .trim()
        .replace(/\s+/g, "-")
        .replace(/-+/g, "-")
        .slice(0, 120);
}

export function formatScheduledDisplay(isoOrNull: string | null, includeTimezone = true): string {
    if (!isoOrNull) return "Chưa hẹn giờ";
    const match = isoOrNull.match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}:\d{2})/);
    if (!match) return isoOrNull;
    const [, year, month, day, time] = match;
    return includeTimezone ? `${day}/${month}/${year} ${time} (GMT+7)` : `${day}/${month}/${year} ${time}`;
}

export function toLocalDateTimeInputValue(isoOrNull: string | null): string {
    if (!isoOrNull) return SYNTHETIC_FIXTURE_ANCHOR.defaultScheduleLocal;
    const match = isoOrNull.match(/^(\d{4}-\d{2}-\d{2}T\d{2}:\d{2})/);
    return match ? match[1] : SYNTHETIC_FIXTURE_ANCHOR.defaultScheduleLocal;
}

export function fromLocalDateTimeInputValue(localVal: string): string {
    if (!localVal) return SYNTHETIC_FIXTURE_ANCHOR.defaultScheduleIso;
    return `${localVal}:00+07:00`;
}

export function computeWordStats(article: Pick<ArticleRecord, "title" | "sapo" | "blocks">): {
    words: number;
    readMinutes: number;
} {
    const parts: string[] = [article.title, article.sapo];
    for (const blk of article.blocks) {
        if (blk.text) parts.push(blk.text);
        if (blk.items) parts.push(...blk.items);
        if (blk.caption) parts.push(blk.caption);
    }
    const text = parts.join(" ").trim();
    if (!text) return { words: 0, readMinutes: 1 };
    const words = text.split(/\s+/).filter(Boolean).length;
    const readMinutes = Math.max(1, Math.ceil(words / 220));
    return { words, readMinutes };
}

export type ArticlePublishIssue = ArticleValidationIssue;

export function validateArticleForWorkflow(
    article: ArticleRecord,
    targetStatus: "IN_REVIEW" | "APPROVED" | "SCHEDULED" | "PUBLISHED",
    opts?: { scheduledAt?: string | null; referenceNowMs?: number; mediaById?: MediaRightsLookup },
): ArticlePublishIssue[] {
    return validateArticleTransition(article, targetStatus, opts).issues;
}

export function createNewArticleDraft(): ArticleRecord {
    const nowId = `art-${Date.now()}`;
    return {
        id: nowId,
        slug: "bai-viet-moi",
        isSlugLocked: false,
        title: "",
        sapo: "",
        categoryId: "LABOR_NEWS",
        categoryLabel: "Thông tin về lao động",
        tags: ["Nhân lực FDI"],
        audienceScope: "BOTH",
        isFeatured: false,
        coverAssetId: null,
        authorId: "admin-vy",
        authorDisplay: "Ban Biên Tập Minh Đức Vina",
        status: "DRAFT",
        updatedAt: SYNTHETIC_FIXTURE_CLOCK.displayTimestamp(),
        scheduledAt: null,
        approvedBy: null,
        approvedAt: null,
        approvedContentHash: null,
        approvedRevisionVersion: null,
        seoTitle: "",
        seoDescription: "",
        ogMode: "AUTO_TEMPLATE",
        ogTemplateCode: "NEWS_LABOR",
        ogAssetId: null,
        relatedArticleIds: ["art-01", "art-03"],
        locales: {
            vi: "DRAFT",
            en: "MISSING",
            "zh-Hans": "MISSING",
            ko: "MISSING",
            ja: "MISSING",
        },
        blocks: [
            {
                id: `blk-${Date.now()}-1`,
                type: "paragraph",
                text: "",
            },
        ],
        revisions: [],
    };
}

export function getBlockPreviewText(block: EditorialBlock): string {
    if (block.type === "image") {
        return `[Hình ảnh] ${block.caption || block.alt || block.src || "Chưa có mô tả"}`;
    }
    if (block.type === "divider") return "——— Đường kẻ phân cách ———";
    if (block.type === "list") return (block.items ?? []).join(" · ");
    return block.text ?? "";
}

export function createEmptyLocalesMap(): Record<LocaleCode, TranslationWorkflowStatus> {
    return {
        vi: "PUBLISHED",
        en: "DRAFT",
        "zh-Hans": "MISSING",
        ko: "MISSING",
        ja: "MISSING",
    };
}
