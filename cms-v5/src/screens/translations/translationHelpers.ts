import type {
    ArticleRecord,
    LocaleCode,
    PublicPageItem,
    ServicePillar,
    TranslationItem,
    TranslationWorkflowStatus,
} from "@/data/fixture";
import type { BadgeDotTone } from "@/data/lifecycles";

export type TargetLocaleCode = Exclude<LocaleCode, "vi">;

export const TARGET_LOCALES: TargetLocaleCode[] = ["en", "zh-Hans", "ko", "ja"];

export const ENTITY_TYPE_LABELS: Record<TranslationItem["entityType"], string> = {
    ARTICLE: "Bài viết",
    PAGE: "Trang tĩnh",
    SERVICE: "Dịch vụ",
    JOB: "Tin tuyển dụng",
};

export const TRANSLATION_STATUS_META: Record<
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

export interface VietnameseSourceSnapshot {
    title: string;
    summary: string;
    body: string;
    seoTitle: string;
    seoDesc: string;
}

const ARTICLE_CODE_MAP: Record<string, string> = {
    "ART-2026-01": "art-01",
    "ART-2026-02": "art-02",
    "ART-2026-03": "art-03",
    "ART-2026-04": "art-04",
};

export function findMatchedArticleForTranslation(
    item: Pick<TranslationItem, "id" | "entityType" | "entityCode" | "titleVi">,
    articles: ArticleRecord[],
): ArticleRecord | null {
    if (item.entityType !== "ARTICLE") return null;
    const mappedId = ARTICLE_CODE_MAP[item.entityCode];
    if (mappedId) {
        const byCodeMap = articles.find((a) => a.id === mappedId);
        if (byCodeMap) return byCodeMap;
    }
    return (
        articles.find(
            (a) =>
                a.id.toLowerCase() === item.entityCode.toLowerCase() ||
                a.id === item.id ||
                a.title === item.titleVi ||
                a.publishedSnapshot?.title === item.titleVi,
        ) ?? null
    );
}

export function resolveVietnameseSource(
    item: TranslationItem,
    articles: ArticleRecord[],
    services: ServicePillar[],
    publicPages: PublicPageItem[],
): VietnameseSourceSnapshot {
    if (item.entityType === "ARTICLE") {
        const matchedArticle = findMatchedArticleForTranslation(item, articles);
        if (matchedArticle) {
            const bodyParts = matchedArticle.blocks
                .map((b) => {
                    if (b.type === "list") return (b.items ?? []).map((x) => `• ${x}`).join("\n");
                    if (b.type === "image") return b.caption ? `[Hình ảnh] ${b.caption}` : "";
                    return b.text ?? "";
                })
                .filter(Boolean);
            return {
                title: matchedArticle.title,
                summary: matchedArticle.sapo,
                body: bodyParts.join("\n\n"),
                seoTitle: matchedArticle.seoTitle,
                seoDesc: matchedArticle.seoDescription,
            };
        }
    }

    if (item.entityType === "SERVICE") {
        const matchedService = services.find((s) => s.title === item.titleVi);
        if (matchedService) {
            return {
                title: matchedService.title,
                summary: matchedService.summary,
                body: matchedService.highlights.map((h) => `• ${h}`).join("\n"),
                seoTitle: matchedService.seoTitle,
                seoDesc: matchedService.seoDesc,
            };
        }
    }

    if (item.entityType === "PAGE") {
        const matchedPage = publicPages.find(
            (p) => item.entityCode.includes("F01") && p.key === "contact-b2b",
        );
        if (matchedPage && matchedPage.sections[0]) {
            const sec = matchedPage.sections[0];
            return {
                title: item.titleVi,
                summary: sec.headline,
                body: sec.body,
                seoTitle: `${matchedPage.title} | Minh Đức Vina`,
                seoDesc: sec.body,
            };
        }
    }

    return {
        title: item.titleVi,
        summary: `Tóm tắt nội dung gốc cho ${item.entityCode} (Tiếng Việt).`,
        body: "Nội dung Tiếng Việt gốc làm chuẩn đối chiếu trước khi phê duyệt bản dịch mục tiêu.",
        seoTitle: item.titleVi.slice(0, 60),
        seoDesc: `Thông tin chính thức từ Minh Đức Vina (${item.entityCode}).`,
    };
}

export function buildAi02DraftSuggestion(
    source: VietnameseSourceSnapshot,
    locale: TargetLocaleCode,
): {
    title: string;
    summary: string;
    body: string;
    seoTitle: string;
    seoDesc: string;
} {
    if (locale === "en") {
        return {
            title: `[Draft EN] ${source.title}`,
            summary: `Minh Duc Vina workforce & training update: ${source.summary}`,
            body: `Prepared for Northern Vietnam FDI manufacturing partners and applicants.\n\n${source.body}`,
            seoTitle: `${source.seoTitle.slice(0, 44)} | Minh Duc Vina`,
            seoDesc: `English summary for ${source.seoDesc.slice(0, 115)}`,
        };
    }
    if (locale === "zh-Hans") {
        return {
            title: `[草稿 ZH] 明德Vina：${source.title}`,
            summary: `面向越南北部工业园区制造企业的最新人力资源与培训动态：${source.summary}`,
            body: `明德Vina持续协助外资工厂落实产线用工筛选、5S安全入职培训与长期留任管理。\n\n${source.body}`,
            seoTitle: `明德Vina | ${source.seoTitle.slice(0, 40)}`,
            seoDesc: `越南北部工业园人力资源解决方案 — ${source.seoDesc.slice(0, 90)}`,
        };
    }
    if (locale === "ko") {
        return {
            title: `[초안 KO] 민득비나: ${source.title}`,
            summary: `베트남 북부 산업단지 FDI 기업을 위한 기술 인력 공급 및 5S 안전 교육 안내: ${source.summary}`,
            body: `민득비나는 제조 현장의 생산 일정과 안전 규정에 맞추어 검증된 생산·기술 인력을 신속하게 연계합니다.\n\n${source.body}`,
            seoTitle: `민득비나 | ${source.seoTitle.slice(0, 40)}`,
            seoDesc: `베트남 북부 산업단지 맞춤형 인력 공급 및 교육 지원 안내`,
        };
    }
    return {
        title: `[下書き JA] Minh Duc Vina：${source.title}`,
        summary: `ベトナム北部工業団地の製造企業様向け人材供給・安全教育のご案内：${source.summary}`,
        body: `Minh Duc Vinaは事前面談・5S安全導入教育を通じて、工場ラインの安定稼働を支援いたします。\n\n${source.body}`,
        seoTitle: `Minh Duc Vina | ${source.seoTitle.slice(0, 40)}`,
        seoDesc: `ベトナム北部工業団地向け製造・技術人材供給ソリューション`,
    };
}

export function buildArticleFallbackTranslation(article: ArticleRecord): TranslationItem {
    return {
        id: article.id,
        entityType: "ARTICLE",
        entityCode: article.id.toUpperCase(),
        titleVi: article.title,
        sourceUpdatedAt: article.updatedAt,
        locales: {
            en: {
                status: article.locales.en,
                title: "",
                summary: "",
                body: "",
                seoTitle: "",
                seoDesc: "",
                updatedAt: "—",
            },
            "zh-Hans": {
                status: article.locales["zh-Hans"],
                title: "",
                summary: "",
                body: "",
                seoTitle: "",
                seoDesc: "",
                updatedAt: "—",
            },
            ko: {
                status: article.locales.ko,
                title: "",
                summary: "",
                body: "",
                seoTitle: "",
                seoDesc: "",
                updatedAt: "—",
            },
            ja: {
                status: article.locales.ja,
                title: "",
                summary: "",
                body: "",
                seoTitle: "",
                seoDesc: "",
                updatedAt: "—",
            },
        },
    };
}
