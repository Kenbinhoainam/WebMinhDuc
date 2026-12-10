import { useMemo, useState } from "react";
import { cmsAsset } from "@/utils/asset";
import { Globe02, Monitor01, Phone01, Tablet01 } from "@untitledui/icons";
import { Badge } from "@/components/base/badges/badges";
import { ButtonGroup, ButtonGroupItem } from "@/components/base/button-group/button-group";
import { MdvModal } from "@/components/mdv";
import { LOCALE_META, LOCALE_ORDER, type ArticleRecord, type LocaleCode, type MediaAsset } from "@/data/fixture";
import { useCmsStore } from "@/data/store";
import { cx } from "@/utils/cx";
import { publicPreviewUrl } from "@/utils/publicUrls";
import { ARTICLE_STATUS_META, formatScheduledDisplay } from "./editorialHelpers";
import { hasLivePublishedSnapshot } from "./editorialWorkflow";

export interface PublicPreviewModalProps {
    isOpen: boolean;
    onOpenChange: (open: boolean) => void;
    article: ArticleRecord;
    mediaById: Map<string, MediaAsset>;
}

const PUBLIC_NAV_ITEMS = [
    "Trang chủ",
    "Giới thiệu",
    "Dịch vụ",
    "Việc làm",
    "Đào tạo",
    "Tin tức",
    "Liên hệ",
];

const ARTICLE_ENTITY_CODES: Record<string, string> = {
    "art-01": "ART-2026-01",
    "art-02": "ART-2026-02",
    "art-03": "ART-2026-03",
    "art-04": "ART-2026-04",
};

export function PublicPreviewModal({
    isOpen,
    onOpenChange,
    article,
    mediaById,
}: PublicPreviewModalProps) {
    const { translations } = useCmsStore();
    const [viewport, setViewport] = useState<"desktop" | "tablet" | "mobile">("desktop");
    const [previewLocale, setPreviewLocale] = useState<LocaleCode>("vi");
    const [viewSource, setViewSource] = useState<"draft" | "published">("draft");
    const hasPublishedSnapshot = hasLivePublishedSnapshot(article);
    const showPublished = hasPublishedSnapshot && viewSource === "published" && article.publishedSnapshot != null;

    const matchedTranslation = useMemo(() => {
        if (previewLocale === "vi") return null;
        const mapped = ARTICLE_ENTITY_CODES[article.id];
        return (
            translations.find(
                (t) =>
                    t.entityType === "ARTICLE" &&
                    ((mapped && t.entityCode === mapped) ||
                        t.entityCode.toLowerCase() === article.id.toLowerCase() ||
                        t.titleVi === article.title),
            ) ?? null
        );
    }, [translations, article.id, article.title, previewLocale]);

    const rawLocaleEntry =
        previewLocale !== "vi" && matchedTranslation ? matchedTranslation.locales[previewLocale] : null;
    const snapshotApprovedLocale =
        showPublished && previewLocale !== "vi"
            ? article.publishedSnapshot?.approvedTranslations?.[previewLocale] ?? null
            : null;
    const isWorkingLocaleApproved = Boolean(
        rawLocaleEntry &&
            (rawLocaleEntry.status === "APPROVED" || rawLocaleEntry.status === "PUBLISHED") &&
            (article.locales[previewLocale] === "APPROVED" || article.locales[previewLocale] === "PUBLISHED"),
    );
    const effectiveLocaleContent =
        previewLocale === "vi"
            ? null
            : showPublished
              ? snapshotApprovedLocale
                  ? { title: snapshotApprovedLocale.title, summary: snapshotApprovedLocale.sapo }
                  : !article.hasUnpublishedChanges && isWorkingLocaleApproved && rawLocaleEntry
                    ? { title: rawLocaleEntry.title, summary: rawLocaleEntry.summary }
                    : null
              : rawLocaleEntry && rawLocaleEntry.title.trim()
                ? { title: rawLocaleEntry.title, summary: rawLocaleEntry.summary }
                : null;
    const isFallbackVi = previewLocale !== "vi" && (!effectiveLocaleContent || !effectiveLocaleContent.title.trim());

    const baseViTitle = showPublished ? article.publishedSnapshot!.title : article.title;
    const baseViSapo = showPublished ? article.publishedSnapshot!.sapo : article.sapo;
    const displayedTitle =
        effectiveLocaleContent && effectiveLocaleContent.title.trim() ? effectiveLocaleContent.title : baseViTitle;
    const displayedSapo =
        effectiveLocaleContent && effectiveLocaleContent.summary.trim() ? effectiveLocaleContent.summary : baseViSapo;
    const displayedBlocks = showPublished ? article.publishedSnapshot!.blocks : article.blocks;
    const displayedCategoryLabel = showPublished
        ? article.publishedSnapshot!.categoryLabel ?? article.categoryLabel
        : article.categoryLabel;
    const displayedAuthor = showPublished
        ? article.publishedSnapshot!.authorDisplay ?? article.authorDisplay
        : article.authorDisplay;
    const displayedTags = showPublished
        ? article.publishedSnapshot!.tags ?? article.tags
        : article.tags;
    const displayedCoverAssetId = showPublished
        ? article.publishedSnapshot!.coverAssetId !== undefined
            ? article.publishedSnapshot!.coverAssetId
            : article.coverAssetId
        : article.coverAssetId;
    const displayedTimestamp = showPublished
        ? article.publishedSnapshot!.publishedAt
        : article.status === "SCHEDULED" && article.scheduledAt
          ? formatScheduledDisplay(article.scheduledAt)
          : article.updatedAt;

    const coverAsset = displayedCoverAssetId ? mediaById.get(displayedCoverAssetId) : undefined;
    const statusLabel = showPublished
        ? `Đang xuất bản v${article.publishedSnapshot!.version}`
        : ARTICLE_STATUS_META[article.status].label;

    return (
        <MdvModal
            isOpen={isOpen}
            onOpenChange={onOpenChange}
            size="lg"
            title="Xem trước hiển thị trên Website công khai"
            subtitle={`Trạng thái: ${statusLabel} · Dữ liệu tạm xem trước (không công bố ra môi trường ngoài)`}
            className="h-[92dvh] max-h-[92dvh] w-[98vw] max-w-[1480px]"
            bodyClassName="flex flex-col bg-[var(--mdv-canvas-bg)] p-0"
        >
            {/* Preview Toolbar (follows CMS theme) */}
            <div className="sticky top-0 z-10 flex flex-wrap items-center justify-between gap-2.5 border-b border-secondary bg-[var(--mdv-surface-bg)] px-4 py-2.5 md:px-6">
                <div className="flex flex-wrap items-center gap-2">
                    <Badge type="pill-color" size="sm" color={showPublished ? "success" : "warning"}>
                        {showPublished ? "Bản đang xuất bản (Live)" : "Bản xem trước hiện tại"}
                    </Badge>
                    <span className="text-[12px] leading-[18px] text-tertiary">
                        Bề mặt công khai luôn ở nền sáng (Inter · {LOCALE_META[previewLocale].label})
                    </span>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                    {hasPublishedSnapshot ? (
                        <a
                            href={publicPreviewUrl(`/news/${article.publishedSnapshot?.slug ?? article.slug}`, {
                                locale: previewLocale === "zh-Hans" ? "zh" : previewLocale,
                            })}
                            className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-[var(--mdv-surface-subtle)] px-3 text-[13px] font-semibold text-brand-secondary ring-1 ring-secondary transition hover:bg-primary_hover"
                        >
                            <Globe02 className="size-3.5" aria-hidden="true" />
                            <span>Mở trên Website mẫu</span>
                        </a>
                    ) : null}
                    {hasPublishedSnapshot ? (
                        <ButtonGroup
                            size="sm"
                            aria-label="Chọn phiên bản xem trước"
                            selectedKeys={new Set([viewSource])}
                            disallowEmptySelection
                            onSelectionChange={(keys) => {
                                const selected = Array.from(keys)[0];
                                if (selected === "draft" || selected === "published") {
                                    setViewSource(selected);
                                }
                            }}
                        >
                            <ButtonGroupItem id="draft">Bản nháp hiện tại</ButtonGroupItem>
                            <ButtonGroupItem id="published">Bản đang xuất bản</ButtonGroupItem>
                        </ButtonGroup>
                    ) : null}

                    <ButtonGroup
                        size="sm"
                        aria-label="Chọn ngôn ngữ xem trước"
                        selectedKeys={new Set([previewLocale])}
                        disallowEmptySelection
                        onSelectionChange={(keys) => {
                            const selected = Array.from(keys)[0] as LocaleCode | undefined;
                            if (selected && LOCALE_ORDER.includes(selected)) {
                                setPreviewLocale(selected);
                            }
                        }}
                    >
                        {LOCALE_ORDER.map((loc) => (
                            <ButtonGroupItem key={loc} id={loc}>
                                {LOCALE_META[loc].short}
                            </ButtonGroupItem>
                        ))}
                    </ButtonGroup>

                    <ButtonGroup
                        size="sm"
                        aria-label="Chọn khung hình xem trước"
                        selectedKeys={new Set([viewport])}
                        disallowEmptySelection
                        onSelectionChange={(keys) => {
                            const selected = Array.from(keys)[0];
                            if (selected === "desktop" || selected === "tablet" || selected === "mobile") {
                                setViewport(selected);
                            }
                        }}
                    >
                        <ButtonGroupItem id="desktop" iconLeading={Monitor01}>
                            Máy tính (1440px)
                        </ButtonGroupItem>
                        <ButtonGroupItem id="tablet" iconLeading={Tablet01}>
                            Máy tính bảng (768px)
                        </ButtonGroupItem>
                        <ButtonGroupItem id="mobile" iconLeading={Phone01}>
                            Điện thoại (390px)
                        </ButtonGroupItem>
                    </ButtonGroup>
                </div>
            </div>

            {/* Simulated Public Website Stage — explicitly isolated in .light-surface and font-sans / Inter */}
            <div
                tabIndex={0}
                role="region"
                aria-label="Khung xem trước trang công khai"
                className="flex-1 overflow-auto p-4 focus-visible:outline-2 focus-visible:outline-brand md:p-6"
            >
                <div
                    data-testid="public-preview-frame"
                    lang={LOCALE_META[previewLocale].langAttr}
                    style={{ fontFamily: "var(--font-body)" }}
                    className={cx(
                        "light-surface font-sans mx-auto overflow-hidden rounded-xl bg-[var(--mdv-surface-bg)] text-primary shadow-sm ring-1 ring-secondary transition-[max-width] duration-200",
                        viewport === "desktop"
                            ? "w-full max-w-[1440px]"
                            : viewport === "tablet"
                              ? "w-[768px] max-w-full"
                              : "w-[390px] max-w-full",
                    )}
                >
                    {/* Simulated Public Minh Đức Navbar */}
                    <header className="flex h-16 items-center justify-between gap-4 border-b border-secondary bg-[var(--mdv-surface-bg)] px-4 md:px-8">
                        <div className="flex items-center gap-3">
                            <img
                                src={cmsAsset("/media/minh-duc-logo-lockup.webp")}
                                alt="Logo Minh Đức Vina"
                                className="h-9 w-auto object-contain"
                            />
                        </div>

                        {viewport === "desktop" ? (
                            <nav aria-label="Điều hướng xem trước công khai" className="hidden items-center gap-5 lg:flex">
                                {PUBLIC_NAV_ITEMS.map((item) => (
                                    <span
                                        key={item}
                                        className={cx(
                                            "text-[13px] font-medium",
                                            item === "Tin tức" ? "text-brand-secondary" : "text-secondary",
                                        )}
                                    >
                                        {item}
                                    </span>
                                ))}
                            </nav>
                        ) : null}

                        <div className="flex items-center gap-2">
                            <span className="inline-flex h-8 items-center rounded-lg bg-brand-solid px-3 text-[12px] font-semibold text-white">
                                Gửi nhu cầu nhân lực
                            </span>
                        </div>
                    </header>

                    {/* Public Article Content Container */}
                    <article
                        data-testid="public-preview-article"
                        style={{ fontFamily: "var(--font-body)" }}
                        className={cx(
                            "font-sans mx-auto",
                            viewport === "desktop"
                                ? "max-w-[780px] px-8 py-10"
                                : viewport === "tablet"
                                  ? "max-w-[680px] px-6 py-8"
                                  : "px-5 py-7",
                        )}
                    >
                        {isFallbackVi ? (
                            <div className="mb-4 rounded-lg border border-[var(--mdv-border-brand-subtle)] bg-[var(--mdv-surface-selected)] px-3.5 py-2.5 text-[12px] leading-[18px] text-brand-secondary">
                                Chưa có bản dịch {LOCALE_META[previewLocale].label} — đang hiển thị nội dung tiếng Việt gốc theo chính sách fallback.
                            </div>
                        ) : null}
                        <div className="mb-4 flex flex-wrap items-center gap-2 text-[13px] text-tertiary">
                            <span>Trang chủ</span>
                            <span>/</span>
                            <span>Tin tức</span>
                            <span>/</span>
                            <span className="font-medium text-brand-secondary">{displayedCategoryLabel}</span>
                        </div>

                        <div className="mb-3 flex flex-wrap items-center gap-2">
                            <Badge type="pill-color" size="sm" color="brand">
                                {displayedCategoryLabel}
                            </Badge>
                            <span className="tabular text-[13px] text-tertiary">
                                {displayedTimestamp}
                            </span>
                            <span className="text-quaternary">·</span>
                            <span className="text-[13px] font-medium text-secondary">{displayedAuthor}</span>
                        </div>

                        <h1
                            data-testid="public-preview-title"
                            style={{ fontFamily: "var(--font-body)" }}
                            className={cx(
                                "font-sans font-semibold tracking-[-0.015em] text-primary",
                                viewport === "desktop" ? "text-[34px] leading-[44px]" : "text-[24px] leading-[32px]",
                            )}
                        >
                            {displayedTitle || "(Chưa nhập tiêu đề bài viết)"}
                        </h1>

                        <p
                            data-testid="public-preview-sapo"
                            style={{ fontFamily: "var(--font-body)" }}
                            className={cx(
                                "font-sans mt-4 text-tertiary",
                                viewport === "desktop" ? "text-[18px] leading-[28px]" : "text-[16px] leading-[25px]",
                            )}
                        >
                            {displayedSapo || "(Chưa nhập đoạn mở đầu Sapo)"}
                        </p>

                        {coverAsset ? (
                            <figure className="mt-6">
                                <img
                                    src={coverAsset.src}
                                    alt={coverAsset.defaultAlt}
                                    className="max-h-[380px] w-full rounded-xl border border-secondary object-cover"
                                />
                                {coverAsset.defaultCaption ? (
                                    <figcaption className="mt-2 text-center text-[13px] leading-[20px] text-tertiary">
                                        {coverAsset.defaultCaption}
                                    </figcaption>
                                ) : null}
                            </figure>
                        ) : null}

                        <div
                            data-testid="public-preview-body"
                            style={{ fontFamily: "var(--font-body)" }}
                            className="font-sans mt-8 flex flex-col gap-5 text-[16px] leading-[27px] text-secondary"
                        >
                            {displayedBlocks.map((block) => {
                                if (block.type === "heading") {
                                    return block.level === 3 ? (
                                        <h3
                                            key={block.id}
                                            style={{ fontFamily: "var(--font-body)" }}
                                            className="font-sans mt-3 text-[19px] leading-[28px] font-semibold text-primary"
                                        >
                                            {block.text}
                                        </h3>
                                    ) : (
                                        <h2
                                            key={block.id}
                                            style={{ fontFamily: "var(--font-body)" }}
                                            className="font-sans mt-4 text-[22px] leading-[30px] font-semibold text-primary"
                                        >
                                            {block.text}
                                        </h2>
                                    );
                                }

                                if (block.type === "quote") {
                                    return (
                                        <blockquote
                                            key={block.id}
                                            className="border-l-2 border-brand bg-[var(--mdv-surface-subtle)] px-5 py-3.5 text-[16px] leading-[26px] italic text-secondary"
                                        >
                                            {block.text}
                                        </blockquote>
                                    );
                                }

                                if (block.type === "list") {
                                    const TagName = block.ordered ? "ol" : "ul";
                                    return (
                                        <TagName
                                            key={block.id}
                                            className={cx(
                                                "flex flex-col gap-2 pl-5 text-secondary",
                                                block.ordered ? "list-decimal" : "list-disc",
                                            )}
                                        >
                                            {(block.items ?? []).map((item, idx) => (
                                                <li key={idx}>{item}</li>
                                            ))}
                                        </TagName>
                                    );
                                }

                                if (block.type === "callout") {
                                    return (
                                        <div
                                            key={block.id}
                                            className="rounded-xl border border-[var(--mdv-border-brand-subtle)] bg-[var(--mdv-surface-selected)] px-5 py-4 text-[15px] leading-[24px] text-secondary"
                                        >
                                            {block.text}
                                        </div>
                                    );
                                }

                                if (block.type === "divider") {
                                    return <hr key={block.id} className="my-2 border-secondary" />;
                                }

                                if (block.type === "image") {
                                    return (
                                        <figure
                                            key={block.id}
                                            className={cx(
                                                "my-2",
                                                block.displaySize === "WIDE" && viewport === "desktop" && "-mx-8",
                                            )}
                                        >
                                            <img
                                                src={cmsAsset(block.src || "/media/admissions-seminar.webp")}
                                                alt={block.alt || "Hình ảnh bài viết"}
                                                className="max-h-[400px] w-full rounded-xl border border-secondary object-cover"
                                            />
                                            {block.caption ? (
                                                <figcaption className="mt-2 text-center text-[13px] leading-[20px] text-tertiary">
                                                    {block.caption}
                                                </figcaption>
                                            ) : null}
                                        </figure>
                                    );
                                }

                                return (
                                    <p key={block.id} style={{ fontFamily: "var(--font-body)" }} className="font-sans">
                                        {block.text}
                                    </p>
                                );
                            })}
                        </div>

                        {displayedTags.length > 0 ? (
                            <div className="mt-8 flex flex-wrap items-center gap-2 border-t border-secondary pt-5">
                                <span className="text-[13px] font-medium text-tertiary">Từ khóa:</span>
                                {displayedTags.map((t) => (
                                    <Badge key={t} type="pill-color" size="sm" color="gray">
                                        {t}
                                    </Badge>
                                ))}
                            </div>
                        ) : null}
                    </article>
                </div>
            </div>
        </MdvModal>
    );
}
