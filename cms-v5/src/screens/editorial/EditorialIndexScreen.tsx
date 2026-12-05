import { useMemo, useState } from "react";
import { Edit04, Folder, Plus, SearchLg } from "@untitledui/icons";
import { useNavigate, useSearchParams } from "react-router";
import { EmptyState } from "@/components/application/empty-state/empty-state";
import { Table } from "@/components/application/table/table";
import { Tabs } from "@/components/application/tabs/tabs";
import { Badge } from "@/components/base/badges/badges";
import { Button } from "@/components/base/buttons/button";
import { Input } from "@/components/base/input/input";
import { Select } from "@/components/base/select/select";
import {
    Card,
    FilterBar,
    LocaleCoverage,
    MdvModal,
    PageStateGate,
    RowCardList,
    StatusBadge,
    mdvToast,
    type ActiveFilterChip,
} from "@/components/mdv";
import type { ArticleRecord, ContentTaxonomy } from "@/data/fixture";
import { normalizeVietnamese } from "@/data/selectors";
import { useCmsStore } from "@/data/store";
import { PageHeader } from "@/shell";
import {
    ARTICLE_STATUS_META,
    EDITORIAL_CATEGORIES,
    createEmptyLocalesMap,
    formatScheduledDisplay,
    getAudienceLabel,
    slugifyVietnamese,
} from "./editorialHelpers";
import { hasLivePublishedSnapshot } from "./editorialWorkflow";

type IndexTab = "articles" | "hub";
type CategoryFilter = "ALL" | ArticleRecord["categoryId"];
type StatusFilter = "ALL" | "DRAFT" | "IN_REVIEW" | "APPROVED" | "SCHEDULED" | "PUBLISHED" | "ARCHIVED";

const ARTICLE_CELL_PADDING =
    "px-2 first:pl-3.5 last:pr-3.5 min-[1400px]:px-3.5 min-[1400px]:first:pl-5 min-[1400px]:last:pr-5";
const ARTICLE_TITLE_COL_WIDTH =
    "w-[220px] max-w-[220px] min-[1400px]:w-[320px] min-[1400px]:max-w-[320px]";

const STATUS_FILTER_OPTIONS: Array<{ id: StatusFilter; label: string }> = [
    { id: "ALL", label: "Tất cả trạng thái" },
    { id: "DRAFT", label: "Bản nháp" },
    { id: "IN_REVIEW", label: "Chờ duyệt" },
    { id: "APPROVED", label: "Đã duyệt" },
    { id: "SCHEDULED", label: "Đã lên lịch" },
    { id: "PUBLISHED", label: "Đã xuất bản" },
    { id: "ARCHIVED", label: "Lưu trữ" },
];

const TAXONOMY_KIND_LABEL: Record<ContentTaxonomy["kind"], string> = {
    CATEGORY: "Chuyên mục chính",
    TAG: "Thẻ bài viết",
    TOPIC: "Chủ đề nội dung",
};

export function EditorialIndexScreen() {
    const navigate = useNavigate();
    const [searchParams, setSearchParams] = useSearchParams();
    const { articles, taxonomies, media, addTaxonomy } = useCmsStore();

    const activeTab: IndexTab = searchParams.get("tab") === "hub" ? "hub" : "articles";
    const [query, setQuery] = useState(searchParams.get("q") ?? "");
    const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>(() => {
        const raw = searchParams.get("cat");
        return raw === "LABOR_NEWS" || raw === "CORPORATE_ACTIVITIES" ? raw : "ALL";
    });
    const [statusFilter, setStatusFilter] = useState<StatusFilter>(() => {
        const raw = searchParams.get("status");
        if (
            raw === "DRAFT" ||
            raw === "IN_REVIEW" ||
            raw === "APPROVED" ||
            raw === "SCHEDULED" ||
            raw === "PUBLISHED" ||
            raw === "ARCHIVED"
        ) {
            return raw;
        }
        return "ALL";
    });

    // Content Hub modal state
    const [hubModalOpen, setHubModalOpen] = useState(false);
    const [newTaxKind, setNewTaxKind] = useState<"TAG" | "TOPIC">("TAG");
    const [newTaxName, setNewTaxName] = useState("");
    const [newTaxSlug, setNewTaxSlug] = useState("");
    const [newTaxScope, setNewTaxScope] = useState<ContentTaxonomy["scope"]>("BOTH");
    const [hubKindFilter, setHubKindFilter] = useState<"ALL" | ContentTaxonomy["kind"]>("ALL");

    const mediaById = useMemo(() => new Map(media.map((m) => [m.id, m])), [media]);

    const setTab = (next: IndexTab) => {
        const nextParams = new URLSearchParams(searchParams);
        if (next === "articles") {
            nextParams.delete("tab");
        } else {
            nextParams.set("tab", next);
        }
        setSearchParams(nextParams, { replace: true });
    };

    const filteredArticles = useMemo(() => {
        const normQ = normalizeVietnamese(query);
        return articles.filter((art) => {
            if (categoryFilter !== "ALL" && art.categoryId !== categoryFilter) return false;
            if (statusFilter !== "ALL" && art.status !== statusFilter) return false;
            if (normQ) {
                const haystack = normalizeVietnamese(
                    `${art.title} ${art.sapo} ${art.slug} ${art.authorDisplay} ${art.tags.join(" ")}`,
                );
                if (!haystack.includes(normQ)) return false;
            }
            return true;
        });
    }, [articles, categoryFilter, statusFilter, query]);

    const filteredTaxonomies = useMemo(() => {
        if (hubKindFilter === "ALL") return taxonomies;
        return taxonomies.filter((t) => t.kind === hubKindFilter);
    }, [taxonomies, hubKindFilter]);

    const activeFilterChips: ActiveFilterChip[] = useMemo(() => {
        const chips: ActiveFilterChip[] = [];
        if (query.trim()) {
            chips.push({
                key: "q",
                label: `Từ khóa: "${query.trim()}"`,
                onRemove: () => setQuery(""),
            });
        }
        if (categoryFilter !== "ALL") {
            const cat = EDITORIAL_CATEGORIES.find((c) => c.id === categoryFilter);
            chips.push({
                key: "cat",
                label: `Chuyên mục: ${cat?.label ?? categoryFilter}`,
                onRemove: () => setCategoryFilter("ALL"),
            });
        }
        if (statusFilter !== "ALL") {
            chips.push({
                key: "status",
                label: `Trạng thái: ${ARTICLE_STATUS_META[statusFilter].label}`,
                onRemove: () => setStatusFilter("ALL"),
            });
        }
        return chips;
    }, [query, categoryFilter, statusFilter]);

    const clearFilters = () => {
        setQuery("");
        setCategoryFilter("ALL");
        setStatusFilter("ALL");
    };

    const mobileFilterCount = (categoryFilter !== "ALL" ? 1 : 0) + (statusFilter !== "ALL" ? 1 : 0);

    const handleCreateTaxonomy = () => {
        const trimmedName = newTaxName.trim();
        if (!trimmedName) {
            mdvToast.error("Vui lòng nhập tên thẻ hoặc chủ đề");
            return;
        }
        const computedSlug = slugifyVietnamese(newTaxSlug.trim() || trimmedName) || `muc-${Date.now()}`;
        addTaxonomy({
            kind: newTaxKind,
            name: trimmedName,
            slug: computedSlug,
            scope: newTaxScope,
            articleCount: 0,
            locales: createEmptyLocalesMap(),
        });
        mdvToast.success(`Đã thêm ${newTaxKind === "TAG" ? "thẻ" : "chủ đề"} "${trimmedName}"`);
        setNewTaxName("");
        setNewTaxSlug("");
        setNewTaxScope("BOTH");
        setHubModalOpen(false);
    };

    return (
        <div>
            <Tabs
                selectedKey={activeTab}
                onSelectionChange={(k) => setTab(k === "hub" ? "hub" : "articles")}
            >
            <PageHeader
                title="Bài viết & Tin tức"
                subtitle="Quản lý bài viết dài, hai chuyên mục chuẩn hóa và phân loại Content Hub"
                actions={
                    <Button
                        color="primary"
                        size="md"
                        iconLeading={Plus}
                        onClick={() => navigate("/articles/new")}
                    >
                        Viết bài mới
                    </Button>
                }
                tabs={
                    <Tabs.List type="underline" size="sm">
                        <Tabs.Item id="articles" badge={articles.length}>
                            Bài viết
                        </Tabs.Item>
                        <Tabs.Item id="hub" badge={taxonomies.length}>
                            Chủ đề &amp; Thẻ (Content Hub)
                        </Tabs.Item>
                    </Tabs.List>
                }
            />

            <Tabs.Panel id={activeTab} className="outline-none">
            {activeTab === "articles" ? (
                <PageStateGate kind="table" onRetry={clearFilters}>
                    <Card className="overflow-hidden">
                        <FilterBar
                            searchSlot={
                                <Input
                                    aria-label="Tìm kiếm bài viết"
                                    placeholder="Tìm tiêu đề, đường dẫn, thẻ, tác giả..."
                                    icon={SearchLg}
                                    size="sm"
                                    value={query}
                                    onChange={setQuery}
                                />
                            }
                            filtersSlot={
                                <>
                                    <div className="w-full md:w-[220px]">
                                        <Select
                                            aria-label="Lọc theo chuyên mục"
                                            size="sm"
                                            selectedKey={categoryFilter}
                                            onSelectionChange={(k) => {
                                                if (k !== null) setCategoryFilter(String(k) as CategoryFilter);
                                            }}
                                            items={[
                                                { id: "ALL", label: "Tất cả chuyên mục" },
                                                ...EDITORIAL_CATEGORIES.map((c) => ({ id: c.id, label: c.label })),
                                            ]}
                                        >
                                            {(item) => <Select.Item id={item.id}>{item.label}</Select.Item>}
                                        </Select>
                                    </div>
                                    <div className="w-full md:w-[190px]">
                                        <Select
                                            aria-label="Lọc theo trạng thái bài viết"
                                            size="sm"
                                            selectedKey={statusFilter}
                                            onSelectionChange={(k) => {
                                                if (k !== null) setStatusFilter(String(k) as StatusFilter);
                                            }}
                                            items={STATUS_FILTER_OPTIONS}
                                        >
                                            {(item) => <Select.Item id={item.id}>{item.label}</Select.Item>}
                                        </Select>
                                    </div>
                                </>
                            }
                            activeFilters={activeFilterChips}
                            onClearAll={clearFilters}
                            mobileFilterCount={mobileFilterCount}
                        />

                        {filteredArticles.length === 0 ? (
                            <div className="px-6 py-12">
                                <EmptyState size="sm">
                                    <EmptyState.Header pattern="grid" patternSize="sm">
                                        <EmptyState.FeaturedIcon icon={Edit04} color="gray" theme="light" />
                                    </EmptyState.Header>
                                    <EmptyState.Content>
                                        <EmptyState.Title>Không có bài viết phù hợp bộ lọc</EmptyState.Title>
                                        <EmptyState.Description>
                                            Thử thay đổi từ khóa tìm kiếm, chuyên mục hoặc trạng thái bài viết.
                                        </EmptyState.Description>
                                    </EmptyState.Content>
                                    <EmptyState.Footer>
                                        <Button color="secondary" size="sm" onClick={clearFilters}>
                                            Xóa bộ lọc
                                        </Button>
                                        <Button color="primary" size="sm" iconLeading={Plus} onClick={() => navigate("/articles/new")}>
                                            Viết bài mới
                                        </Button>
                                    </EmptyState.Footer>
                                </EmptyState>
                            </div>
                        ) : (
                            <>
                                <div className="mdv-table-64 hidden overflow-x-auto md:block">
                                    <Table aria-label="Danh sách bài viết và tin tức" size="sm">
                                        <Table.Header>
                                            <Table.Head
                                                id="title"
                                                label="Bài viết"
                                                isRowHeader
                                                className={`${ARTICLE_TITLE_COL_WIDTH} ${ARTICLE_CELL_PADDING}`}
                                            />
                                            <Table.Head id="category" label="Chuyên mục" className={ARTICLE_CELL_PADDING} />
                                            <Table.Head id="locales" label="Đa ngôn ngữ" className={ARTICLE_CELL_PADDING} />
                                            <Table.Head id="status" label="Trạng thái" className={ARTICLE_CELL_PADDING} />
                                            <Table.Head id="updatedAt" label="Cập nhật" className={ARTICLE_CELL_PADDING} />
                                            <Table.Head id="action" label="Thao tác" className={ARTICLE_CELL_PADDING} />
                                        </Table.Header>
                                        <Table.Body>
                                            {filteredArticles.map((article) => {
                                                const stMeta = ARTICLE_STATUS_META[article.status];
                                                const cover = article.coverAssetId ? mediaById.get(article.coverAssetId) : undefined;
                                                const compactTimestamp =
                                                    article.status === "SCHEDULED" && article.scheduledAt
                                                        ? formatScheduledDisplay(article.scheduledAt, false)
                                                        : article.updatedAt.replace(/\s*\(GMT\+7\)$/, "");
                                                return (
                                                    <Table.Row key={article.id} id={article.id}>
                                                        <Table.Cell className={`${ARTICLE_TITLE_COL_WIDTH} ${ARTICLE_CELL_PADDING}`}>
                                                            <div className="flex items-center gap-2.5 min-[1400px]:gap-3">
                                                                {cover ? (
                                                                    <img
                                                                        src={cover.src}
                                                                        alt={cover.defaultAlt}
                                                                        className="h-10 w-12 shrink-0 rounded-md border border-secondary object-cover min-[1400px]:w-14"
                                                                    />
                                                                ) : (
                                                                    <div className="flex h-10 w-12 shrink-0 items-center justify-center rounded-md border border-secondary bg-[var(--mdv-surface-subtle)] text-[11px] font-medium text-tertiary min-[1400px]:w-14">
                                                                        Không ảnh
                                                                    </div>
                                                                )}
                                                                <div className="min-w-0 flex-1">
                                                                    <button
                                                                        type="button"
                                                                        onClick={() => navigate(`/articles/${article.id}`)}
                                                                        title={article.title}
                                                                        className="line-clamp-1 cursor-pointer text-left text-[14px] leading-[20px] font-medium text-primary hover:text-brand-secondary focus-visible:outline-2 focus-visible:outline-brand"
                                                                    >
                                                                        {article.title}
                                                                    </button>
                                                                    <div className="mt-0.5 flex items-center gap-1.5 text-[12px] leading-[18px] text-tertiary">
                                                                        <span className="truncate font-mono-code">/{article.slug}</span>
                                                                        <span className="shrink-0 text-quaternary" aria-hidden="true">·</span>
                                                                        <span className="shrink-0">{getAudienceLabel(article.audienceScope)}</span>
                                                                        <span className="hidden shrink-0 text-quaternary min-[1400px]:inline" aria-hidden="true">·</span>
                                                                        <span className="hidden truncate min-[1400px]:inline">{article.authorDisplay}</span>
                                                                    </div>
                                                                </div>
                                                            </div>
                                                        </Table.Cell>
                                                        <Table.Cell className={`whitespace-nowrap ${ARTICLE_CELL_PADDING}`}>
                                                            <Badge
                                                                type="pill-color"
                                                                size="sm"
                                                                color={article.categoryId === "LABOR_NEWS" ? "brand" : "gray"}
                                                            >
                                                                {article.categoryLabel}
                                                            </Badge>
                                                        </Table.Cell>
                                                        <Table.Cell className={`whitespace-nowrap ${ARTICLE_CELL_PADDING}`}>
                                                            <LocaleCoverage locales={article.locales} />
                                                        </Table.Cell>
                                                        <Table.Cell className={`whitespace-nowrap ${ARTICLE_CELL_PADDING}`}>
                                                            <div className="flex flex-col items-start gap-1">
                                                                <StatusBadge
                                                                    status={article.status}
                                                                    labelOverride={stMeta.label}
                                                                    toneOverride={stMeta.tone}
                                                                />
                                                                {article.hasUnpublishedChanges && hasLivePublishedSnapshot(article) && article.publishedSnapshot ? (
                                                                    <span className="text-[11px] font-medium text-brand-secondary">
                                                                        Bản xuất bản v{article.publishedSnapshot.version} vẫn live
                                                                    </span>
                                                                ) : null}
                                                            </div>
                                                        </Table.Cell>
                                                        <Table.Cell className={`tabular whitespace-nowrap text-[13px] text-tertiary ${ARTICLE_CELL_PADDING}`}>
                                                            {compactTimestamp}
                                                        </Table.Cell>
                                                        <Table.Cell className={`whitespace-nowrap ${ARTICLE_CELL_PADDING}`}>
                                                            <Button
                                                                color="secondary"
                                                                size="xs"
                                                                onClick={() => navigate(`/articles/${article.id}`)}
                                                            >
                                                                Biên tập
                                                            </Button>
                                                        </Table.Cell>
                                                    </Table.Row>
                                                );
                                            })}
                                        </Table.Body>
                                    </Table>
                                </div>

                                <div className="md:hidden">
                                    <RowCardList
                                        items={filteredArticles.map((article) => {
                                            const stMeta = ARTICLE_STATUS_META[article.status];
                                            return {
                                                id: article.id,
                                                code: `/${article.slug}`,
                                                title: article.title,
                                                subtitle: `${article.categoryLabel} · ${article.authorDisplay}`,
                                                badge: (
                                                    <StatusBadge
                                                        status={article.status}
                                                        labelOverride={stMeta.label}
                                                        toneOverride={stMeta.tone}
                                                    />
                                                ),
                                                metaLeft: <LocaleCoverage locales={article.locales} />,
                                                metaRight:
                                                    article.status === "SCHEDULED" && article.scheduledAt
                                                        ? formatScheduledDisplay(article.scheduledAt, false)
                                                        : article.updatedAt.replace(/\s*\(GMT\+7\)$/, ""),
                                                onClick: () => navigate(`/articles/${article.id}`),
                                            };
                                        })}
                                    />
                                </div>
                            </>
                        )}

                        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-secondary px-4 py-3 text-[13px] text-tertiary md:px-6">
                            <span className="tabular">
                                Hiển thị <span className="font-medium text-primary">{filteredArticles.length}</span> /{" "}
                                {articles.length} bài viết
                            </span>
                            <span>Chuyên mục khóa: Thông tin về lao động · Hoạt động doanh nghiệp</span>
                        </div>
                    </Card>
                </PageStateGate>
            ) : (
                <Card className="overflow-hidden">
                    <Tabs
                        selectedKey={hubKindFilter}
                        onSelectionChange={(k) => setHubKindFilter(String(k) as "ALL" | ContentTaxonomy["kind"])}
                    >
                    <div className="flex flex-col gap-3 border-b border-secondary px-4 py-4 md:flex-row md:items-center md:justify-between md:px-6">
                        <div className="flex flex-wrap items-center gap-3">
                            <div className="flex items-center gap-2">
                                <Folder className="size-4 text-tertiary" aria-hidden="true" />
                                <h2 className="text-[16px] leading-[24px] font-semibold text-primary">
                                    Kho chủ đề &amp; Thẻ (Content Hub)
                                </h2>
                            </div>
                            <Tabs.List type="button-border" size="sm">
                                <Tabs.Item id="ALL">Tất cả</Tabs.Item>
                                <Tabs.Item id="CATEGORY">Chuyên mục (2)</Tabs.Item>
                                <Tabs.Item id="TAG">Thẻ</Tabs.Item>
                                <Tabs.Item id="TOPIC">Chủ đề</Tabs.Item>
                            </Tabs.List>
                        </div>

                        <Button
                            color="primary"
                            size="sm"
                            iconLeading={Plus}
                            onClick={() => setHubModalOpen(true)}
                        >
                            Thêm thẻ / chủ đề
                        </Button>
                    </div>

                    <Tabs.Panel id={hubKindFilter} className="outline-none">
                    <div className="mdv-table-64 hidden md:block">
                        <Table aria-label="Danh sách chuyên mục, thẻ và chủ đề" size="md">
                            <Table.Header>
                                <Table.Head id="name" label="Tên phân loại" isRowHeader />
                                <Table.Head id="kind" label="Nhóm phân loại" />
                                <Table.Head id="scope" label="Đối tượng" />
                                <Table.Head id="count" label="Số bài viết" />
                                <Table.Head id="locales" label="Độ phủ 5 ngôn ngữ" />
                            </Table.Header>
                            <Table.Body>
                                {filteredTaxonomies.map((tax) => (
                                    <Table.Row key={tax.id} id={tax.id}>
                                        <Table.Cell>
                                            <p className="text-[14px] leading-[20px] font-medium text-primary">
                                                {tax.name}
                                            </p>
                                            <p className="font-mono-code text-[12px] leading-[18px] text-tertiary">/{tax.slug}</p>
                                        </Table.Cell>
                                        <Table.Cell className="whitespace-nowrap">
                                            <Badge
                                                type="pill-color"
                                                size="sm"
                                                color={tax.kind === "CATEGORY" ? "brand" : "gray"}
                                            >
                                                {TAXONOMY_KIND_LABEL[tax.kind]}
                                            </Badge>
                                        </Table.Cell>
                                        <Table.Cell className="whitespace-nowrap text-[13px] text-secondary">
                                            {getAudienceLabel(tax.scope)}
                                        </Table.Cell>
                                        <Table.Cell className="tabular whitespace-nowrap text-[14px] font-medium text-primary">
                                            {tax.articleCount}
                                        </Table.Cell>
                                        <Table.Cell>
                                            <LocaleCoverage locales={tax.locales} />
                                        </Table.Cell>
                                    </Table.Row>
                                ))}
                            </Table.Body>
                        </Table>
                    </div>

                    <div className="md:hidden">
                        <RowCardList
                            items={filteredTaxonomies.map((tax) => ({
                                id: tax.id,
                                code: `/${tax.slug}`,
                                title: tax.name,
                                subtitle: `${TAXONOMY_KIND_LABEL[tax.kind]} · ${getAudienceLabel(tax.scope)}`,
                                badge: (
                                    <Badge type="pill-color" size="sm" color={tax.kind === "CATEGORY" ? "brand" : "gray"}>
                                        {tax.articleCount} bài
                                    </Badge>
                                ),
                                metaLeft: <LocaleCoverage locales={tax.locales} />,
                            }))}
                        />
                    </div>
                    </Tabs.Panel>
                    </Tabs>
                </Card>
            )}
            </Tabs.Panel>
            </Tabs>

            <MdvModal
                isOpen={hubModalOpen}
                onOpenChange={setHubModalOpen}
                size="sm"
                title="Thêm thẻ / chủ đề mới"
                subtitle="Hai chuyên mục chính được khóa theo cấu trúc website; chỉ tạo thêm Thẻ hoặc Chủ đề."
                footer={
                    <>
                        <Button color="secondary" size="md" onClick={() => setHubModalOpen(false)}>
                            Hủy
                        </Button>
                        <Button color="primary" size="md" onClick={handleCreateTaxonomy}>
                            Lưu phân loại
                        </Button>
                    </>
                }
            >
                <div className="flex flex-col gap-4" data-mdv-field>
                    <Select
                        label="Loại phân loại"
                        size="sm"
                        selectedKey={newTaxKind}
                        onSelectionChange={(k) => {
                            if (k === "TAG" || k === "TOPIC") setNewTaxKind(k);
                        }}
                        items={[
                            { id: "TAG", label: "Thẻ bài viết (Tag)" },
                            { id: "TOPIC", label: "Chủ đề nội dung (Topic)" },
                        ]}
                    >
                        {(item) => <Select.Item id={item.id}>{item.label}</Select.Item>}
                    </Select>

                    <Input
                        label="Tên thẻ / chủ đề"
                        placeholder="Ví dụ: An toàn phòng sạch ESD"
                        size="sm"
                        isRequired
                        value={newTaxName}
                        onChange={(val) => {
                            setNewTaxName(val);
                            setNewTaxSlug(slugifyVietnamese(val));
                        }}
                    />

                    <Input
                        label="Đường dẫn tĩnh (Slug)"
                        placeholder="an-toan-phong-sach-esd"
                        size="sm"
                        inputClassName="font-mono-code"
                        value={newTaxSlug}
                        onChange={setNewTaxSlug}
                    />

                    <Select
                        label="Phạm vi đối tượng"
                        size="sm"
                        selectedKey={newTaxScope}
                        onSelectionChange={(k) => {
                            if (k === "B2B" || k === "B2C" || k === "BOTH") setNewTaxScope(k);
                        }}
                        items={[
                            { id: "BOTH", label: "Cả hai (B2B & B2C)" },
                            { id: "B2B", label: "Doanh nghiệp (B2B)" },
                            { id: "B2C", label: "Ứng viên & Học viên (B2C)" },
                        ]}
                    >
                        {(item) => <Select.Item id={item.id}>{item.label}</Select.Item>}
                    </Select>
                </div>
            </MdvModal>
        </div>
    );
}
