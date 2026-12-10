import { useEffect, useMemo, useState } from "react";
import { ArrowLeft, CheckCircle, Globe02, Lock01, SearchLg, Stars02 } from "@untitledui/icons";
import { useNavigate, useParams, useSearchParams } from "react-router";
import { EmptyState } from "@/components/application/empty-state/empty-state";
import { Table } from "@/components/application/table/table";
import { Tabs } from "@/components/application/tabs/tabs";
import { Badge } from "@/components/base/badges/badges";
import { Button } from "@/components/base/buttons/button";
import { Input } from "@/components/base/input/input";
import { Select } from "@/components/base/select/select";
import { TextArea } from "@/components/base/textarea/textarea";
import {
    Card,
    CardBody,
    CardHeader,
    FilterBar,
    InlineAlert,
    LocaleCoverage,
    PageStateGate,
    RowCardList,
    StatusBadge,
    mdvToast,
    type ActiveFilterChip,
} from "@/components/mdv";
import { LOCALE_META, type LocaleCode, type TranslationItem, type TranslationWorkflowStatus } from "@/data/fixture";
import { normalizeVietnamese } from "@/data/selectors";
import { useCmsStore } from "@/data/store";
import { PageHeader } from "@/shell";
import { cx } from "@/utils/cx";
import { hasLivePublishedSnapshot } from "@/screens/editorial/editorialWorkflow";
import { publicPreviewUrl } from "@/utils/publicUrls";
import {
    ENTITY_TYPE_LABELS,
    TARGET_LOCALES,
    TRANSLATION_STATUS_META,
    buildAi02DraftSuggestion,
    buildArticleFallbackTranslation,
    findMatchedArticleForTranslation,
    resolveVietnameseSource,
    type TargetLocaleCode,
} from "./translationHelpers";

type MatrixFilterKey = "ALL" | "STALE" | "UNAPPROVED";
type EntityFilterKey = "ALL" | TranslationItem["entityType"];

const MATRIX_CELL_PADDING =
    "px-3 first:pl-4 last:pr-4 min-[1400px]:px-3.5 min-[1400px]:first:pl-5 min-[1400px]:last:pr-5";

function toCoverageRecord(
    item: TranslationItem,
    articles: ReturnType<typeof useCmsStore>["articles"],
): Record<LocaleCode, TranslationWorkflowStatus> {
    let viStatus: TranslationWorkflowStatus = "PUBLISHED";
    if (item.entityType === "ARTICLE") {
        const match = findMatchedArticleForTranslation(item, articles);
        if (match) {
            viStatus = match.status;
        }
    }
    return {
        vi: viStatus,
        en: item.locales.en.status,
        "zh-Hans": item.locales["zh-Hans"].status,
        ko: item.locales.ko.status,
        ja: item.locales.ja.status,
    };
}

function isTargetLocale(raw: string | null): raw is TargetLocaleCode {
    return raw === "en" || raw === "zh-Hans" || raw === "ko" || raw === "ja";
}

export function TranslationsScreen() {
    const navigate = useNavigate();
    const { type: paramType, id: paramId } = useParams<{ type: string; id: string }>();
    const [searchParams, setSearchParams] = useSearchParams();
    const {
        translations,
        articles,
        services,
        publicPages,
        updateTranslationLocale,
        upsertArticleTranslation,
    } = useCmsStore();

    // Matrix filter state
    const [matrixFilter, setMatrixFilter] = useState<MatrixFilterKey>(() => {
        const raw = searchParams.get("filter");
        return raw === "STALE" || raw === "UNAPPROVED" ? raw : "ALL";
    });
    const [entityFilter, setEntityFilter] = useState<EntityFilterKey>("ALL");
    const [search, setSearch] = useState("");

    // Resolve selected item when /translations/:type/:id is visited
    const resolvedResolution = useMemo(() => {
        if (!paramId) return { item: null, isSyntheticArticle: false, matchedArticle: null };

        const direct = translations.find((t) => t.id === paramId || t.entityCode === paramId);
        if (direct) {
            const matchedArticle = findMatchedArticleForTranslation(direct, articles);
            return { item: direct, isSyntheticArticle: false, matchedArticle };
        }

        if (paramType === "ARTICLE") {
            const art = articles.find((a) => a.id === paramId);
            if (art) {
                const byTitle = translations.find(
                    (t) => t.entityType === "ARTICLE" && t.titleVi === art.title,
                );
                if (byTitle) {
                    return { item: byTitle, isSyntheticArticle: false, matchedArticle: art };
                }
                return {
                    item: buildArticleFallbackTranslation(art),
                    isSyntheticArticle: true,
                    matchedArticle: art,
                };
            }
        }

        return { item: null, isSyntheticArticle: false, matchedArticle: null };
    }, [paramId, paramType, translations, articles]);

    const activeItem = resolvedResolution.item;

    // Target locale switcher
    const queryLocale = searchParams.get("locale");
    const [targetLocale, setTargetLocale] = useState<TargetLocaleCode>(
        isTargetLocale(queryLocale) ? queryLocale : "en",
    );

    useEffect(() => {
        if (isTargetLocale(queryLocale)) {
            setTargetLocale(queryLocale);
        }
    }, [queryLocale]);

    // Local editable fields for right pane
    const [draftFields, setDraftFields] = useState({
        title: "",
        summary: "",
        body: "",
        seoTitle: "",
        seoDesc: "",
    });
    const [isDirty, setIsDirty] = useState(false);

    const activeLocaleEntry = activeItem ? activeItem.locales[targetLocale] : null;
    const syncKey = activeItem ? `${activeItem.id}:${targetLocale}:${activeLocaleEntry?.updatedAt ?? ""}` : "";
    const [lastSyncKey, setLastSyncKey] = useState("");

    if (activeItem && activeLocaleEntry && syncKey !== lastSyncKey) {
        setLastSyncKey(syncKey);
        setDraftFields({
            title: activeLocaleEntry.title,
            summary: activeLocaleEntry.summary,
            body: activeLocaleEntry.body,
            seoTitle: activeLocaleEntry.seoTitle,
            seoDesc: activeLocaleEntry.seoDesc,
        });
        setIsDirty(false);
    }

    const stalePairCount = useMemo(
        () =>
            translations.reduce(
                (sum, item) =>
                    sum + TARGET_LOCALES.filter((loc) => item.locales[loc].status === "STALE").length,
                0,
            ),
        [translations],
    );

    const filteredTranslations = useMemo(() => {
        const normQ = normalizeVietnamese(search);
        return translations.filter((item) => {
            if (entityFilter !== "ALL" && item.entityType !== entityFilter) return false;
            if (matrixFilter === "STALE") {
                const hasStale = TARGET_LOCALES.some((loc) => item.locales[loc].status === "STALE");
                if (!hasStale) return false;
            } else if (matrixFilter === "UNAPPROVED") {
                const hasUnapproved = TARGET_LOCALES.some((loc) => {
                    const st = item.locales[loc].status;
                    return st !== "APPROVED" && st !== "PUBLISHED" && st !== "SCHEDULED";
                });
                if (!hasUnapproved) return false;
            }
            if (normQ) {
                const hay = normalizeVietnamese(`${item.titleVi} ${item.entityCode}`);
                if (!hay.includes(normQ)) return false;
            }
            return true;
        });
    }, [translations, entityFilter, matrixFilter, search]);

    const activeChips: ActiveFilterChip[] = useMemo(() => {
        const chips: ActiveFilterChip[] = [];
        if (search.trim()) {
            chips.push({ key: "q", label: `Từ khóa: "${search.trim()}"`, onRemove: () => setSearch("") });
        }
        if (entityFilter !== "ALL") {
            chips.push({
                key: "type",
                label: `Loại: ${ENTITY_TYPE_LABELS[entityFilter]}`,
                onRemove: () => setEntityFilter("ALL"),
            });
        }
        if (matrixFilter !== "ALL") {
            chips.push({
                key: "matrix",
                label: matrixFilter === "STALE" ? "Cần cập nhật (STALE)" : "Chưa duyệt",
                onRemove: () => setMatrixFilter("ALL"),
            });
        }
        return chips;
    }, [search, entityFilter, matrixFilter]);

    const clearMatrixFilters = () => {
        setSearch("");
        setEntityFilter("ALL");
        setMatrixFilter("ALL");
    };

    const sourceSnapshot = useMemo(
        () => (activeItem ? resolveVietnameseSource(activeItem, articles, services, publicPages) : null),
        [activeItem, articles, services, publicPages],
    );

    const handleAi02Suggest = () => {
        if (!sourceSnapshot) return;
        const suggestion = buildAi02DraftSuggestion(sourceSnapshot, targetLocale);
        setDraftFields(suggestion);
        setIsDirty(true);
        mdvToast.info(
            "Đã điền gợi ý bản dịch mẫu (AI-02)",
            `Ngôn ngữ ${LOCALE_META[targetLocale].label} — vui lòng rà soát trước khi phê duyệt.`,
        );
    };

    const handlePersistLocale = (nextStatus: "DRAFT" | "APPROVED") => {
        if (!activeItem) return;
        if (nextStatus === "APPROVED" && (!draftFields.title.trim() || !draftFields.body.trim())) {
            mdvToast.error(
                "Chưa thể phê duyệt bản dịch",
                "Vui lòng nhập đầy đủ Tiêu đề và Nội dung chính cho ngôn ngữ mục tiêu.",
            );
            return;
        }

        if (resolvedResolution.isSyntheticArticle && resolvedResolution.matchedArticle) {
            const art = resolvedResolution.matchedArticle;
            upsertArticleTranslation(art, targetLocale, {
                ...draftFields,
                status: nextStatus,
            });
        } else {
            updateTranslationLocale(activeItem.id, targetLocale, {
                ...draftFields,
                status: nextStatus,
            });
        }

        setIsDirty(false);
        if (nextStatus === "APPROVED") {
            mdvToast.success(
                `Đã phê duyệt bản dịch ${LOCALE_META[targetLocale].short}`,
                `${activeItem.entityCode} · ${LOCALE_META[targetLocale].label}`,
            );
        } else {
            mdvToast.success(
                `Đã lưu bản nháp ${LOCALE_META[targetLocale].short}`,
                `${activeItem.entityCode}`,
            );
        }
    };

    // Invalid :id guard
    if (paramId && !activeItem) {
        return (
            <div>
                <PageHeader
                    title="Đa ngôn ngữ"
                    breadcrumbs={[{ label: "Đa ngôn ngữ", to: "/translations" }, { label: paramId }]}
                />
                <Card className="px-6 py-12">
                    <EmptyState size="sm">
                        <EmptyState.Header pattern="grid" patternSize="sm">
                            <EmptyState.FeaturedIcon icon={Globe02} color="gray" theme="light" />
                        </EmptyState.Header>
                        <EmptyState.Content>
                            <EmptyState.Title>Không tìm thấy nội dung đa ngôn ngữ</EmptyState.Title>
                            <EmptyState.Description>
                                Bản ghi bạn chọn không có trong danh sách theo dõi dịch thuật hiện tại.
                            </EmptyState.Description>
                        </EmptyState.Content>
                        <EmptyState.Footer>
                            <Button color="primary" size="md" onClick={() => navigate("/translations")}>
                                Quay lại ma trận đa ngôn ngữ
                            </Button>
                        </EmptyState.Footer>
                    </EmptyState>
                </Card>
            </div>
        );
    }

    // Mode 2: Side-by-Side T-COMPARE Workspace
    if (activeItem && activeLocaleEntry && sourceSnapshot) {
        const targetMeta = LOCALE_META[targetLocale];
        const statusMeta = TRANSLATION_STATUS_META[activeLocaleEntry.status];
        const isStale = activeLocaleEntry.status === "STALE";

        return (
            <div>
                <PageHeader
                    breadcrumbs={[
                        { label: "Đa ngôn ngữ", to: "/translations" },
                        { label: activeItem.entityCode },
                    ]}
                    title={activeItem.titleVi}
                    subtitle={`So sánh song ngữ nguồn Tiếng Việt (khóa chỉ đọc) với ${targetMeta.label} (${targetMeta.short})`}
                    actions={
                        <div className="flex flex-wrap items-center gap-2">
                            {resolvedResolution.matchedArticle && hasLivePublishedSnapshot(resolvedResolution.matchedArticle) ? (
                                <a
                                    href={publicPreviewUrl(
                                        `/news/${resolvedResolution.matchedArticle.publishedSnapshot?.slug ?? resolvedResolution.matchedArticle.slug}`,
                                        {
                                            locale: targetLocale === "zh-Hans" ? "zh" : targetLocale,
                                        },
                                    )}
                                    className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-[var(--mdv-surface-bg)] px-3 text-[13px] font-semibold text-brand-secondary ring-1 ring-secondary transition hover:bg-primary_hover"
                                >
                                    <Globe02 className="size-3.5" aria-hidden="true" />
                                    <span>Mở xem trước ({targetMeta.short})</span>
                                </a>
                            ) : null}
                            <Button
                                color="secondary"
                                size="sm"
                                iconLeading={ArrowLeft}
                                onClick={() => navigate("/translations")}
                            >
                                Ma trận đa ngôn ngữ
                            </Button>
                        </div>
                    }
                />

                <div className="flex flex-col gap-6">
                    <Tabs
                        selectedKey={targetLocale}
                        onSelectionChange={(k) => {
                            const nextLoc = String(k);
                            if (isTargetLocale(nextLoc)) {
                                setTargetLocale(nextLoc);
                                const nextParams = new URLSearchParams(searchParams);
                                nextParams.set("locale", nextLoc);
                                setSearchParams(nextParams, { replace: true });
                            }
                        }}
                        className="gap-6"
                    >
                    {/* Comparison Workspace Toolbar */}
                    <Card className="p-4 md:px-5 md:py-4">
                        <div className="flex flex-col gap-3 min-[1400px]:flex-row min-[1400px]:items-center min-[1400px]:justify-between">
                            <div className="flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:items-center md:flex-nowrap">
                                <div className="w-full sm:w-[230px] sm:shrink-0">
                                    <Select
                                        aria-label="Chọn nội dung cần dịch"
                                        size="sm"
                                        selectedKey={activeItem.id}
                                        onSelectionChange={(k) => {
                                            if (k === null) return;
                                            const nextItem = translations.find((t) => t.id === String(k));
                                            if (nextItem) {
                                                navigate(
                                                    `/translations/${nextItem.entityType}/${nextItem.id}?locale=${targetLocale}`,
                                                );
                                            }
                                        }}
                                        items={translations.map((t) => ({
                                            id: t.id,
                                            label: `${t.entityCode} · ${t.titleVi}`,
                                        }))}
                                    >
                                        {(item) => <Select.Item id={item.id}>{item.label}</Select.Item>}
                                    </Select>
                                </div>

                                <div className="shrink-0 overflow-x-auto">
                                    <Tabs.List type="button-border" size="sm">
                                        {TARGET_LOCALES.map((loc) => (
                                            <Tabs.Item key={loc} id={loc}>
                                                {LOCALE_META[loc].short}
                                            </Tabs.Item>
                                        ))}
                                    </Tabs.List>
                                </div>

                                <div className="shrink-0">
                                    <StatusBadge
                                        status={activeLocaleEntry.status}
                                        labelOverride={statusMeta.label}
                                        toneOverride={statusMeta.tone}
                                    />
                                </div>
                            </div>

                            <div className="flex flex-wrap items-center gap-2 min-[1400px]:shrink-0 min-[1400px]:flex-nowrap">
                                <Button
                                    color="secondary"
                                    size="sm"
                                    iconLeading={Stars02}
                                    onClick={handleAi02Suggest}
                                >
                                    Gợi ý bản dịch mẫu (AI-02)
                                </Button>
                                <Button
                                    color="secondary"
                                    size="sm"
                                    onClick={() => handlePersistLocale("DRAFT")}
                                >
                                    Lưu bản nháp
                                </Button>
                                <Button
                                    color="primary"
                                    size="sm"
                                    iconLeading={CheckCircle}
                                    onClick={() => handlePersistLocale("APPROVED")}
                                >
                                    Phê duyệt bản dịch
                                </Button>
                            </div>
                        </div>
                    </Card>

                    <Tabs.Panel id={targetLocale} className="flex flex-col gap-6 outline-none">
                    {/* Draft B vs Published Revision A isolation banner */}
                    {resolvedResolution.matchedArticle?.hasUnpublishedChanges &&
                    hasLivePublishedSnapshot(resolvedResolution.matchedArticle) ? (
                        <InlineAlert
                            variant="info"
                            title="Bản nháp tiếng Việt (B) chưa xuất bản — giữ nguyên bản dịch đã xuất bản (A)"
                            description="Mọi chỉnh sửa hoặc phê duyệt tại đây chỉ gắn với bản nháp B và không ghi đè bản dịch đang hiển thị công khai trên ?demoPreview=1 cho tới khi bản B được xuất bản và rà soát lại."
                        />
                    ) : null}

                    {/* STALE Warning Alert */}
                    {isStale ? (
                        <InlineAlert
                            variant="warning"
                            title="Cảnh báo đồng bộ phiên bản nguồn"
                            description="Bản tiếng Việt gốc đã thay đổi sau lần dịch gần nhất — cần rà soát lại trước khi phê duyệt."
                        />
                    ) : null}

                    {/* T-COMPARE Two Equal Cards */}
                    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                        {/* Left Pane: Read-Only Locked Vietnamese Source */}
                        <Card className="flex flex-col overflow-hidden" lang="vi">
                            <CardHeader
                                title="Nguồn Tiếng Việt (Chỉ đọc)"
                                subtitle={`Cập nhật nguồn: ${activeItem.sourceUpdatedAt}`}
                                badge={
                                    <Badge type="pill-color" size="sm" color="brand">
                                        VI · Nguồn khóa
                                    </Badge>
                                }
                                actions={
                                    <span className="inline-flex items-center gap-1 text-[12px] font-medium text-tertiary">
                                        <Lock01 className="size-3.5" aria-hidden="true" />
                                        Đã khóa đối chiếu
                                    </span>
                                }
                            />
                            <CardBody className="flex flex-1 flex-col gap-5 bg-[var(--mdv-surface-subtle)]">
                                <div>
                                    <p className="text-[12px] font-medium text-tertiary">Tiêu đề gốc (VI)</p>
                                    <div className="mt-1.5 rounded-lg bg-[var(--mdv-surface-bg)] px-3.5 py-2.5 text-[14px] leading-[21px] font-medium text-primary ring-1 ring-secondary ring-inset">
                                        {sourceSnapshot.title}
                                    </div>
                                </div>

                                <div>
                                    <p className="text-[12px] font-medium text-tertiary">Tóm tắt / Sapo (VI)</p>
                                    <div className="mt-1.5 rounded-lg bg-[var(--mdv-surface-bg)] px-3.5 py-2.5 text-[14px] leading-[21px] text-secondary ring-1 ring-secondary ring-inset">
                                        {sourceSnapshot.summary}
                                    </div>
                                </div>

                                <div>
                                    <p className="text-[12px] font-medium text-tertiary">Nội dung chính (VI)</p>
                                    <div className="mt-1.5 min-h-[164px] whitespace-pre-line rounded-lg bg-[var(--mdv-surface-bg)] px-3.5 py-3 text-[14px] leading-[22px] text-secondary ring-1 ring-secondary ring-inset">
                                        {sourceSnapshot.body}
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 gap-4 border-t border-secondary pt-4">
                                    <div>
                                        <p className="text-[12px] font-medium text-tertiary">SEO Title (VI)</p>
                                        <p className="mt-1 rounded-lg bg-[var(--mdv-surface-bg)] px-3 py-2 text-[13px] text-secondary ring-1 ring-secondary ring-inset">
                                            {sourceSnapshot.seoTitle}
                                        </p>
                                    </div>
                                    <div>
                                        <p className="text-[12px] font-medium text-tertiary">SEO Description (VI)</p>
                                        <p className="mt-1 rounded-lg bg-[var(--mdv-surface-bg)] px-3 py-2 text-[13px] text-secondary ring-1 ring-secondary ring-inset">
                                            {sourceSnapshot.seoDesc}
                                        </p>
                                    </div>
                                </div>
                            </CardBody>
                        </Card>

                        {/* Right Pane: Editable Target Locale (applies lang={targetMeta.langAttr} for CJK rules) */}
                        <Card className="flex flex-col overflow-hidden" lang={targetMeta.langAttr}>
                            <CardHeader
                                title={`Bản dịch ${targetMeta.label}`}
                                subtitle={
                                    activeLocaleEntry.reviewer
                                        ? `Người duyệt: ${activeLocaleEntry.reviewer} · ${activeLocaleEntry.updatedAt}`
                                        : `Cập nhật lần cuối: ${activeLocaleEntry.updatedAt}`
                                }
                                badge={
                                    <StatusBadge
                                        status={activeLocaleEntry.status}
                                        labelOverride={statusMeta.label}
                                        toneOverride={statusMeta.tone}
                                    />
                                }
                                actions={
                                    isDirty ? (
                                        <span className="text-[12px] font-medium text-warning-primary">
                                            Chưa lưu thay đổi
                                        </span>
                                    ) : null
                                }
                            />
                            <CardBody
                                className="flex flex-1 flex-col gap-5"
                                data-mdv-field
                                lang={targetMeta.langAttr}
                            >
                                <div lang={targetMeta.langAttr}>
                                    <TextArea
                                        label={`Tiêu đề (${targetMeta.short})`}
                                        placeholder={`Nhập tiêu đề bằng ${targetMeta.label}...`}
                                        rows={2}
                                        size="sm"
                                        value={draftFields.title}
                                        onChange={(val) => {
                                            setDraftFields((prev) => ({ ...prev, title: val }));
                                            setIsDirty(true);
                                        }}
                                    />
                                </div>

                                <div lang={targetMeta.langAttr}>
                                    <TextArea
                                        label={`Tóm tắt / Sapo (${targetMeta.short})`}
                                        placeholder={`Nhập tóm tắt bằng ${targetMeta.label}...`}
                                        rows={3}
                                        size="sm"
                                        value={draftFields.summary}
                                        onChange={(val) => {
                                            setDraftFields((prev) => ({ ...prev, summary: val }));
                                            setIsDirty(true);
                                        }}
                                    />
                                </div>

                                <div lang={targetMeta.langAttr}>
                                    <TextArea
                                        label={`Nội dung chính (${targetMeta.short})`}
                                        placeholder={`Nhập nội dung chính bằng ${targetMeta.label}...`}
                                        rows={6}
                                        size="sm"
                                        value={draftFields.body}
                                        onChange={(val) => {
                                            setDraftFields((prev) => ({ ...prev, body: val }));
                                            setIsDirty(true);
                                        }}
                                    />
                                </div>

                                <div className="grid grid-cols-1 gap-4 border-t border-secondary pt-4">
                                    <div lang={targetMeta.langAttr}>
                                        <div className="mb-1 flex items-center justify-between">
                                            <span className="text-[13px] font-medium text-secondary">
                                                SEO Title ({targetMeta.short})
                                            </span>
                                            <span
                                                className={cx(
                                                    "tabular text-[12px]",
                                                    draftFields.seoTitle.length > 60
                                                        ? "text-warning-primary"
                                                        : "text-tertiary",
                                                )}
                                            >
                                                {draftFields.seoTitle.length}/60
                                            </span>
                                        </div>
                                        <Input
                                            aria-label={`SEO Title (${targetMeta.short})`}
                                            size="sm"
                                            value={draftFields.seoTitle}
                                            onChange={(val) => {
                                                setDraftFields((prev) => ({ ...prev, seoTitle: val }));
                                                setIsDirty(true);
                                            }}
                                        />
                                    </div>

                                    <div lang={targetMeta.langAttr}>
                                        <div className="mb-1 flex items-center justify-between">
                                            <span className="text-[13px] font-medium text-secondary">
                                                SEO Description ({targetMeta.short})
                                            </span>
                                            <span
                                                className={cx(
                                                    "tabular text-[12px]",
                                                    draftFields.seoDesc.length > 160
                                                        ? "text-warning-primary"
                                                        : "text-tertiary",
                                                )}
                                            >
                                                {draftFields.seoDesc.length}/160
                                            </span>
                                        </div>
                                        <TextArea
                                            aria-label={`SEO Description (${targetMeta.short})`}
                                            rows={2}
                                            size="sm"
                                            value={draftFields.seoDesc}
                                            onChange={(val) => {
                                                setDraftFields((prev) => ({ ...prev, seoDesc: val }));
                                                setIsDirty(true);
                                            }}
                                        />
                                    </div>
                                </div>

                                <div className="mt-auto flex flex-wrap items-center justify-end gap-3 border-t border-secondary pt-4">
                                    <Button
                                        color="secondary"
                                        size="md"
                                        onClick={() => handlePersistLocale("DRAFT")}
                                    >
                                        Lưu bản nháp
                                    </Button>
                                    <Button
                                        color="primary"
                                        size="md"
                                        iconLeading={CheckCircle}
                                        onClick={() => handlePersistLocale("APPROVED")}
                                    >
                                        Phê duyệt bản dịch
                                    </Button>
                                </div>
                            </CardBody>
                        </Card>
                    </div>
                    </Tabs.Panel>
                    </Tabs>
                </div>
            </div>
        );
    }

    // Mode 1: Matrix Overview (/translations)
    return (
        <div>
            <PageHeader
                title="Đa ngôn ngữ"
                subtitle="Theo dõi độ phủ 5 ngôn ngữ (Tiếng Việt gốc → EN, ZH-Hans, KO, JA) và phê duyệt bản dịch"
            />

            <PageStateGate kind="table" onRetry={clearMatrixFilters}>
                <div className="flex flex-col gap-5">
                    {stalePairCount > 0 ? (
                        <InlineAlert
                            variant="warning"
                            title={`Có ${stalePairCount} bản dịch ở trạng thái Cần cập nhật (STALE)`}
                            description="Nội dung Tiếng Việt gốc đã thay đổi sau lần dịch gần nhất. Biên tập viên cần rà soát trước khi xuất bản cập nhật."
                            actions={
                                <Button
                                    color="secondary"
                                    size="sm"
                                    onClick={() => setMatrixFilter("STALE")}
                                >
                                    Lọc mục cần cập nhật
                                </Button>
                            }
                        />
                    ) : null}

                    <Card className="overflow-hidden">
                        <Tabs
                            selectedKey={matrixFilter}
                            onSelectionChange={(k) => setMatrixFilter(String(k) as MatrixFilterKey)}
                        >
                        <FilterBar
                            searchSlot={
                                <Input
                                    aria-label="Tìm kiếm nội dung đa ngôn ngữ"
                                    placeholder="Tìm mã nội dung hoặc tiêu đề Tiếng Việt..."
                                    icon={SearchLg}
                                    size="sm"
                                    value={search}
                                    onChange={setSearch}
                                />
                            }
                            filtersSlot={
                                <>
                                    <Tabs.List type="button-border" size="sm">
                                        <Tabs.Item id="ALL">Tất cả</Tabs.Item>
                                        <Tabs.Item id="STALE" badge={stalePairCount || undefined}>
                                            Cần cập nhật (STALE)
                                        </Tabs.Item>
                                        <Tabs.Item id="UNAPPROVED">Chưa duyệt</Tabs.Item>
                                    </Tabs.List>

                                    <div className="w-full md:w-[180px]">
                                        <Select
                                            aria-label="Lọc theo loại nội dung"
                                            size="sm"
                                            selectedKey={entityFilter}
                                            onSelectionChange={(k) => {
                                                if (k !== null) setEntityFilter(String(k) as EntityFilterKey);
                                            }}
                                            items={[
                                                { id: "ALL", label: "Tất cả loại" },
                                                { id: "ARTICLE", label: "Bài viết" },
                                                { id: "SERVICE", label: "Dịch vụ" },
                                                { id: "PAGE", label: "Trang tĩnh" },
                                                { id: "JOB", label: "Tin tuyển dụng" },
                                            ]}
                                        >
                                            {(item) => <Select.Item id={item.id}>{item.label}</Select.Item>}
                                        </Select>
                                    </div>
                                </>
                            }
                            activeFilters={activeChips}
                            onClearAll={clearMatrixFilters}
                            mobileFilterCount={(matrixFilter !== "ALL" ? 1 : 0) + (entityFilter !== "ALL" ? 1 : 0)}
                        />

                        <Tabs.Panel id={matrixFilter} className="outline-none">
                        {filteredTranslations.length === 0 ? (
                            <div className="px-6 py-12">
                                <EmptyState size="sm">
                                    <EmptyState.Header pattern="grid" patternSize="sm">
                                        <EmptyState.FeaturedIcon icon={Globe02} color="gray" theme="light" />
                                    </EmptyState.Header>
                                    <EmptyState.Content>
                                        <EmptyState.Title>Không có mục nào khớp bộ lọc</EmptyState.Title>
                                        <EmptyState.Description>
                                            Thử đổi bộ lọc trạng thái hoặc từ khóa tìm kiếm để xem toàn bộ ma trận 5 ngôn ngữ.
                                        </EmptyState.Description>
                                    </EmptyState.Content>
                                    <EmptyState.Footer>
                                        <Button color="secondary" size="sm" onClick={clearMatrixFilters}>
                                            Xóa bộ lọc
                                        </Button>
                                    </EmptyState.Footer>
                                </EmptyState>
                            </div>
                        ) : (
                            <>
                                <div className="mdv-table-64 hidden overflow-x-auto md:block">
                                    <Table aria-label="Ma trận đa ngôn ngữ 5 thứ tiếng" size="md">
                                        <Table.Header>
                                            <Table.Head
                                                id="source"
                                                label="Nội dung gốc (Tiếng Việt)"
                                                isRowHeader
                                                className={`min-w-[230px] max-w-[320px] min-[1400px]:min-w-[260px] ${MATRIX_CELL_PADDING}`}
                                            />
                                            <Table.Head id="coverage" label="Tổng quan 5 ngôn ngữ" className={MATRIX_CELL_PADDING} />
                                            <Table.Head id="en" label="EN" className={MATRIX_CELL_PADDING} />
                                            <Table.Head id="zh" label="ZH" className={MATRIX_CELL_PADDING} />
                                            <Table.Head id="ko" label="KO" className={MATRIX_CELL_PADDING} />
                                            <Table.Head id="ja" label="JA" className={MATRIX_CELL_PADDING} />
                                            <Table.Head id="action" label="Thao tác" className={MATRIX_CELL_PADDING} />
                                        </Table.Header>
                                        <Table.Body>
                                            {filteredTranslations.map((item) => (
                                                <Table.Row key={item.id} id={item.id}>
                                                    <Table.Cell
                                                        className={`min-w-[230px] max-w-[320px] py-2.5 min-[1400px]:min-w-[260px] ${MATRIX_CELL_PADDING}`}
                                                    >
                                                        <button
                                                            type="button"
                                                            onClick={() => navigate(`/translations/${item.entityType}/${item.id}`)}
                                                            title={item.titleVi}
                                                            className="line-clamp-1 cursor-pointer text-left text-[14px] leading-[20px] font-medium text-primary hover:text-brand-secondary focus-visible:outline-2 focus-visible:outline-brand"
                                                        >
                                                            {item.titleVi}
                                                        </button>
                                                        <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[12px] text-tertiary">
                                                            <span className="font-mono-code font-medium whitespace-nowrap text-secondary">
                                                                {item.entityCode}
                                                            </span>
                                                            <Badge type="pill-color" size="sm" color="gray" className="whitespace-nowrap">
                                                                {ENTITY_TYPE_LABELS[item.entityType]}
                                                            </Badge>
                                                        </div>
                                                    </Table.Cell>
                                                    <Table.Cell className={MATRIX_CELL_PADDING}>
                                                        <LocaleCoverage locales={toCoverageRecord(item, articles)} />
                                                    </Table.Cell>
                                                    {TARGET_LOCALES.map((loc) => {
                                                        const st = item.locales[loc].status;
                                                        const meta = TRANSLATION_STATUS_META[st];
                                                        return (
                                                            <Table.Cell key={loc} className={`whitespace-nowrap ${MATRIX_CELL_PADDING}`}>
                                                                <button
                                                                    type="button"
                                                                    onClick={() =>
                                                                        navigate(
                                                                            `/translations/${item.entityType}/${item.id}?locale=${loc}`,
                                                                        )
                                                                    }
                                                                    aria-label={`Mở bản dịch ${LOCALE_META[loc].short} của ${item.entityCode}`}
                                                                    className="cursor-pointer rounded-md focus-visible:outline-2 focus-visible:outline-brand-500"
                                                                >
                                                                    <StatusBadge
                                                                        status={st}
                                                                        labelOverride={meta.label}
                                                                        toneOverride={meta.tone}
                                                                    />
                                                                </button>
                                                            </Table.Cell>
                                                        );
                                                    })}
                                                    <Table.Cell className={`whitespace-nowrap ${MATRIX_CELL_PADDING}`}>
                                                        <Button
                                                            color="secondary"
                                                            size="xs"
                                                            onClick={() =>
                                                                navigate(`/translations/${item.entityType}/${item.id}`)
                                                            }
                                                        >
                                                            So sánh &amp; dịch
                                                        </Button>
                                                    </Table.Cell>
                                                </Table.Row>
                                            ))}
                                        </Table.Body>
                                    </Table>
                                </div>

                                <div className="md:hidden">
                                    <RowCardList
                                        items={filteredTranslations.map((item) => {
                                            const hasStale = TARGET_LOCALES.some(
                                                (l) => item.locales[l].status === "STALE",
                                            );
                                            return {
                                                id: item.id,
                                                code: item.entityCode,
                                                title: item.titleVi,
                                                subtitle: ENTITY_TYPE_LABELS[item.entityType],
                                                badge: hasStale ? (
                                                    <StatusBadge
                                                        status="STALE"
                                                        labelOverride="Cần cập nhật"
                                                        toneOverride="warning"
                                                    />
                                                ) : (
                                                    <StatusBadge
                                                        status="APPROVED"
                                                        labelOverride="Đang theo dõi"
                                                        toneOverride="brand"
                                                    />
                                                ),
                                                metaLeft: <LocaleCoverage locales={toCoverageRecord(item, articles)} />,
                                                metaRight: item.sourceUpdatedAt,
                                                onClick: () =>
                                                    navigate(`/translations/${item.entityType}/${item.id}`),
                                            };
                                        })}
                                    />
                                </div>
                            </>
                        )}
                        </Tabs.Panel>
                        </Tabs>
                    </Card>
                </div>
            </PageStateGate>
        </div>
    );
}
