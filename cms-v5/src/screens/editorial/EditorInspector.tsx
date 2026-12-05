import { useState } from "react";
import {
    Globe02,
    Image03,
    Lock01,
    LockUnlocked01,
    Plus,
    RefreshCcw01,
} from "@untitledui/icons";
import { useNavigate } from "react-router";
import { Tabs } from "@/components/application/tabs/tabs";
import { Button } from "@/components/base/buttons/button";
import { ButtonUtility } from "@/components/base/buttons/button-utility";
import { Input } from "@/components/base/input/input";
import { Select } from "@/components/base/select/select";
import { Tag, TagGroup, TagList } from "@/components/base/tags/tags";
import { TextArea } from "@/components/base/textarea/textarea";
import { Toggle } from "@/components/base/toggle/toggle";
import {
    CompareTable,
    InlineAlert,
    MdvModal,
    StatusBadge,
} from "@/components/mdv";
import {
    LOCALE_META,
    LOCALE_ORDER,
    type ArticleRecord,
    type ArticleRevision,
    type MediaAsset,
} from "@/data/fixture";
import { useCmsStore } from "@/data/store";
import { cx } from "@/utils/cx";
import { isBrandAsset } from "../media/mediaHelpers";
import {
    AUDIENCE_OPTIONS,
    EDITORIAL_CATEGORIES,
    OG_TEMPLATE_OPTIONS,
    WORKFLOW_STATUS_META,
    formatScheduledDisplay,
    fromLocalDateTimeInputValue,
    getBlockPreviewText,
    getCategoryLabel,
    slugifyVietnamese,
    toLocalDateTimeInputValue,
} from "./editorialHelpers";
import { isApprovalValidForCurrentContent } from "./editorialWorkflow";

export type InspectorTabKey = "settings" | "seo" | "translations" | "revisions";

export interface EditorInspectorProps {
    article: ArticleRecord;
    activeTab: InspectorTabKey;
    onTabChange: (tab: InspectorTabKey) => void;
    onChange: (updater: (prev: ArticleRecord) => ArticleRecord) => void;
    onOpenCoverPicker: () => void;
    onOpenOgPicker: () => void;
    onRestoreRevision: (revisionId: string) => void;
    mediaById: Map<string, MediaAsset>;
}

export function EditorInspector({
    article,
    activeTab,
    onTabChange,
    onChange,
    onOpenCoverPicker,
    onOpenOgPicker,
    onRestoreRevision,
    mediaById,
}: EditorInspectorProps) {
    const navigate = useNavigate();
    const { taxonomies } = useCmsStore();

    const [customTagInput, setCustomTagInput] = useState("");
    const [selectedRevision, setSelectedRevision] = useState<ArticleRevision | null>(null);

    const coverAsset = article.coverAssetId ? mediaById.get(article.coverAssetId) : undefined;
    const availableTagNames = taxonomies
        .filter((t) => t.kind === "TAG" || t.kind === "TOPIC")
        .map((t) => t.name)
        .filter((name) => !article.tags.includes(name));
    const isApprovalStale =
        (article.status === "APPROVED" || article.status === "SCHEDULED") &&
        !isApprovalValidForCurrentContent(article);

    const handleAddTag = (rawTag: string) => {
        const clean = rawTag.trim();
        if (!clean || article.tags.includes(clean)) return;
        onChange((prev) => ({
            ...prev,
            tags: [...prev.tags, clean],
        }));
    };

    const seoTitleLength = article.seoTitle.length;
    const seoDescLength = article.seoDescription.length;
    const effectiveSeoTitle = article.seoTitle.trim() || article.title || "Tiêu đề bài viết Minh Đức Vina";
    const effectiveSeoDesc =
        article.seoDescription.trim() ||
        article.sapo ||
        "Cung ứng nhân lực và đào tạo nghề khu công nghiệp phía Bắc — Minh Đức Vina.";

    return (
        <div className="flex h-full flex-col bg-[var(--mdv-surface-bg)]">
            <Tabs
                selectedKey={activeTab}
                onSelectionChange={(k) => onTabChange(String(k) as InspectorTabKey)}
                className="flex min-h-0 flex-1 flex-col"
            >
            <div className="border-b border-secondary px-4 pt-3">
                <Tabs.List type="underline" size="sm" fullWidth>
                    <Tabs.Item id="settings">Thiết lập</Tabs.Item>
                    <Tabs.Item id="seo">SEO</Tabs.Item>
                    <Tabs.Item id="translations">Bản dịch</Tabs.Item>
                    <Tabs.Item id="revisions" badge={article.revisions.length || undefined}>
                        Phiên bản
                    </Tabs.Item>
                </Tabs.List>
            </div>

            <Tabs.Panel id={activeTab} className="flex min-h-0 flex-1 flex-col outline-none">
            <div className="flex-1 overflow-y-auto px-4 py-5" data-mdv-field>
                {activeTab === "settings" ? (
                    <div className="flex flex-col gap-5">
                        {/* Workflow approval & snapshot info */}
                        {(article.approvedBy || article.hasUnpublishedChanges || article.publishedSnapshot) ? (
                            <div className="flex flex-col gap-1.5 rounded-xl bg-[var(--mdv-surface-subtle)] p-3 text-[12px] ring-1 ring-secondary ring-inset">
                                {article.approvedBy ? (
                                    <p className="text-secondary">
                                        Phê duyệt: <span className="font-medium text-primary">{article.approvedBy}</span>
                                        {article.approvedAt ? ` (${article.approvedAt})` : ""}
                                    </p>
                                ) : null}
                                {isApprovalStale ? (
                                    <p className="font-medium text-warning-primary">
                                        Nội dung đã chỉnh sửa sau phê duyệt — cần duyệt lại trước khi xuất bản.
                                    </p>
                                ) : null}
                                {article.publishedSnapshot ? (
                                    <p className="text-tertiary">
                                        Bản đang xuất bản: <span className="font-medium text-primary">v{article.publishedSnapshot.version}</span> ({article.publishedSnapshot.publishedAt})
                                    </p>
                                ) : null}
                                {article.hasUnpublishedChanges ? (
                                    <p className="font-medium text-brand-secondary">
                                        Đang soạn bản nháp mới chưa xuất bản lại.
                                    </p>
                                ) : null}
                            </div>
                        ) : null}

                        {/* Slug + lock */}
                        <div>
                            <div className="mb-1.5 flex items-center justify-between gap-2">
                                <label
                                    htmlFor="inspector-slug-input"
                                    className="text-[13px] leading-[18px] font-medium text-secondary"
                                >
                                    Đường dẫn tĩnh (Slug)
                                </label>
                                <ButtonUtility
                                    size="xs"
                                    color="tertiary"
                                    icon={article.isSlugLocked ? Lock01 : LockUnlocked01}
                                    tooltip={article.isSlugLocked ? "Mở khóa đường dẫn" : "Khóa đường dẫn"}
                                    aria-pressed={article.isSlugLocked}
                                    onClick={() =>
                                        onChange((prev) => ({
                                            ...prev,
                                            isSlugLocked: !prev.isSlugLocked,
                                        }))
                                    }
                                />
                            </div>
                            <Input
                                id="inspector-slug-input"
                                aria-label="Đường dẫn tĩnh bài viết"
                                size="sm"
                                isDisabled={article.isSlugLocked}
                                inputClassName="font-mono-code text-[12px]"
                                value={article.slug}
                                onChange={(val) =>
                                    onChange((prev) => ({
                                        ...prev,
                                        slug: slugifyVietnamese(val),
                                    }))
                                }
                                hint={
                                    article.isSlugLocked
                                        ? "Đường dẫn đang khóa để giữ ổn định liên kết công khai."
                                        : "Tự động tạo từ tiêu đề khi còn là bản nháp."
                                }
                            />
                            <p className="font-mono-code break-all text-[11px] leading-[16px] text-tertiary">
                                URL: minhducvina.vn/tin-tuc/{article.slug || "bai-viet-moi"}
                            </p>
                        </div>

                        {/* Category (strictly 2 approved categories) */}
                        <Select
                            label="Chuyên mục"
                            size="sm"
                            selectedKey={article.categoryId}
                            onSelectionChange={(k) => {
                                if (k === "LABOR_NEWS" || k === "CORPORATE_ACTIVITIES") {
                                    onChange((prev) => ({
                                        ...prev,
                                        categoryId: k,
                                        categoryLabel: getCategoryLabel(k),
                                    }));
                                }
                            }}
                            items={EDITORIAL_CATEGORIES}
                        >
                            {(item) => <Select.Item id={item.id}>{item.label}</Select.Item>}
                        </Select>

                        {/* Audience scope */}
                        <Select
                            label="Đối tượng độc giả"
                            size="sm"
                            selectedKey={article.audienceScope}
                            onSelectionChange={(k) => {
                                if (k === "B2B" || k === "B2C" || k === "BOTH") {
                                    onChange((prev) => ({ ...prev, audienceScope: k }));
                                }
                            }}
                            items={AUDIENCE_OPTIONS}
                        >
                            {(item) => <Select.Item id={item.id}>{item.label}</Select.Item>}
                        </Select>

                        {/* Featured toggle */}
                        <div className="rounded-xl bg-[var(--mdv-surface-subtle)] p-3 ring-1 ring-secondary ring-inset">
                            <Toggle
                                size="sm"
                                label="Đánh dấu bài viết nổi bật"
                                hint="Ưu tiên hiển thị ở đầu trang Tin tức."
                                isSelected={article.isFeatured}
                                onChange={(checked) =>
                                    onChange((prev) => ({ ...prev, isFeatured: checked }))
                                }
                            />
                        </div>

                        {/* Tags */}
                        <div className="flex flex-col gap-2">
                            <span className="text-[13px] leading-[18px] font-medium text-secondary">
                                Thẻ chủ đề
                            </span>
                            {article.tags.length > 0 ? (
                                <TagGroup label="Thẻ đang gắn" size="sm">
                                    <TagList className="flex flex-wrap gap-1.5">
                                        {article.tags.map((tag) => (
                                            <Tag
                                                key={tag}
                                                id={tag}
                                                onClose={(id) =>
                                                    onChange((prev) => ({
                                                        ...prev,
                                                        tags: prev.tags.filter((t) => t !== id),
                                                    }))
                                                }
                                            >
                                                {tag}
                                            </Tag>
                                        ))}
                                    </TagList>
                                </TagGroup>
                            ) : (
                                <p className="text-[12px] text-tertiary">Chưa gắn thẻ chủ đề.</p>
                            )}

                            <div className="flex items-center gap-2">
                                <div className="min-w-0 flex-1">
                                    <Input
                                        aria-label="Thêm thẻ mới"
                                        placeholder="Nhập tên thẻ..."
                                        size="sm"
                                        value={customTagInput}
                                        onChange={setCustomTagInput}
                                        onKeyDown={(e) => {
                                            if (e.key === "Enter") {
                                                e.preventDefault();
                                                handleAddTag(customTagInput);
                                                setCustomTagInput("");
                                            }
                                        }}
                                    />
                                </div>
                                <Button
                                    color="secondary"
                                    size="sm"
                                    iconLeading={Plus}
                                    aria-label="Thêm thẻ"
                                    onClick={() => {
                                        handleAddTag(customTagInput);
                                        setCustomTagInput("");
                                    }}
                                />
                            </div>

                            {availableTagNames.length > 0 ? (
                                <div className="flex flex-wrap gap-1.5 pt-1">
                                    {availableTagNames.slice(0, 4).map((name) => (
                                        <button
                                            key={name}
                                            type="button"
                                            onClick={() => handleAddTag(name)}
                                            className="cursor-pointer rounded-md border border-dashed border-primary px-2 py-0.5 text-[12px] text-tertiary hover:border-brand hover:text-brand-secondary"
                                        >
                                            + {name}
                                        </button>
                                    ))}
                                </div>
                            ) : null}
                        </div>

                        {/* Cover asset */}
                        <div className="flex flex-col gap-2">
                            <span className="text-[13px] leading-[18px] font-medium text-secondary">
                                Ảnh đại diện bài viết (Cover)
                            </span>
                            {coverAsset ? (
                                <div className="overflow-hidden rounded-xl border border-secondary bg-[var(--mdv-surface-subtle)]">
                                    <img
                                        src={coverAsset.src}
                                        alt={coverAsset.defaultAlt}
                                        className={cx(
                                            "aspect-16/10 w-full",
                                            isBrandAsset(coverAsset) ? "mdv-brand-plate object-contain p-4" : "object-cover",
                                        )}
                                    />
                                    <div className="flex items-center justify-between gap-2 px-3 py-2">
                                        <span className="truncate text-[12px] text-tertiary">{coverAsset.filename}</span>
                                        <div className="flex items-center gap-1.5">
                                            <Button color="secondary" size="xs" onClick={onOpenCoverPicker}>
                                                Đổi ảnh
                                            </Button>
                                            <Button
                                                color="tertiary"
                                                size="xs"
                                                onClick={() => onChange((prev) => ({ ...prev, coverAssetId: null }))}
                                            >
                                                Xóa
                                            </Button>
                                        </div>
                                    </div>
                                </div>
                            ) : (
                                <Button
                                    color="secondary"
                                    size="sm"
                                    iconLeading={Image03}
                                    onClick={onOpenCoverPicker}
                                >
                                    Chọn ảnh bìa từ thư viện
                                </Button>
                            )}
                        </div>

                        {/* Author display */}
                        <Input
                            label="Tác giả hiển thị"
                            size="sm"
                            value={article.authorDisplay}
                            onChange={(val) => onChange((prev) => ({ ...prev, authorDisplay: val }))}
                            hint="Không sử dụng nhãn mặc định 'admin' trên bài viết công khai."
                        />

                        {/* Scheduled GMT+7 */}
                        <div className="flex flex-col gap-1.5">
                            <div className="flex items-center justify-between gap-2">
                                <label
                                    htmlFor="inspector-schedule-datetime"
                                    className="text-[13px] leading-[18px] font-medium text-secondary"
                                >
                                    Lịch xuất bản (GMT+7)
                                </label>
                                {article.scheduledAt ? (
                                    <button
                                        type="button"
                                        onClick={() => onChange((prev) => ({ ...prev, scheduledAt: null }))}
                                        className="cursor-pointer text-[12px] font-medium text-tertiary hover:text-primary"
                                    >
                                        Xóa lịch
                                    </button>
                                ) : null}
                            </div>
                            <input
                                id="inspector-schedule-datetime"
                                type="datetime-local"
                                value={article.scheduledAt ? toLocalDateTimeInputValue(article.scheduledAt) : ""}
                                onChange={(e) => {
                                    const raw = e.target.value;
                                    onChange((prev) => ({
                                        ...prev,
                                        scheduledAt: raw ? fromLocalDateTimeInputValue(raw) : null,
                                    }));
                                }}
                                className="tabular h-9 w-full rounded-lg bg-[var(--mdv-input-bg)] px-3 text-[13px] text-primary shadow-xs ring-1 ring-primary ring-inset focus:ring-2 focus:ring-brand focus:outline-hidden"
                            />
                            <p className="text-[12px] leading-[18px] text-tertiary">
                                {article.scheduledAt
                                    ? `Dự kiến: ${formatScheduledDisplay(article.scheduledAt)}`
                                    : "Múi giờ chuẩn Asia/Ho_Chi_Minh (GMT+7)."}
                            </p>
                        </div>
                    </div>
                ) : null}

                {activeTab === "seo" ? (
                    <div className="flex flex-col gap-5">
                        <div>
                            <div className="mb-1 flex items-center justify-between gap-2">
                                <label
                                    htmlFor="seo-title-input"
                                    className="text-[13px] leading-[18px] font-medium text-secondary"
                                >
                                    Tiêu đề SEO
                                </label>
                                <span
                                    className={cx(
                                        "tabular text-[12px] font-medium",
                                        seoTitleLength > 60 ? "text-warning-primary" : "text-tertiary",
                                    )}
                                >
                                    {seoTitleLength}/60
                                </span>
                            </div>
                            <Input
                                id="seo-title-input"
                                aria-label="Tiêu đề SEO"
                                size="sm"
                                placeholder="Tối đa 60 ký tự khuyến nghị..."
                                value={article.seoTitle}
                                onChange={(val) => onChange((prev) => ({ ...prev, seoTitle: val }))}
                            />
                        </div>

                        <div>
                            <div className="mb-1 flex items-center justify-between gap-2">
                                <label
                                    htmlFor="seo-desc-input"
                                    className="text-[13px] leading-[18px] font-medium text-secondary"
                                >
                                    Mô tả Meta (Description)
                                </label>
                                <span
                                    className={cx(
                                        "tabular text-[12px] font-medium",
                                        seoDescLength > 160 ? "text-warning-primary" : "text-tertiary",
                                    )}
                                >
                                    {seoDescLength}/160
                                </span>
                            </div>
                            <TextArea
                                id="seo-desc-input"
                                aria-label="Mô tả Meta SEO"
                                size="sm"
                                rows={3}
                                placeholder="Tối đa 160 ký tự tóm tắt nội dung..."
                                value={article.seoDescription}
                                onChange={(val) => onChange((prev) => ({ ...prev, seoDescription: val }))}
                            />
                        </div>

                        {/* Live SERP snippet preview */}
                        <div className="flex flex-col gap-1.5 rounded-xl bg-[var(--mdv-surface-subtle)] p-4 ring-1 ring-secondary ring-inset">
                            <span className="text-[12px] font-medium text-tertiary">
                                Xem trước đoạn hiển thị tìm kiếm (SERP)
                            </span>
                            <p className="truncate text-[12px] text-tertiary">
                                minhducvina.vn › tin-tuc › {article.slug || "bai-viet-moi"}
                            </p>
                            <p className="line-clamp-2 text-[15px] leading-[21px] font-medium text-brand-secondary">
                                {effectiveSeoTitle}
                            </p>
                            <p className="line-clamp-2 text-[13px] leading-[19px] text-tertiary">
                                {effectiveSeoDesc}
                            </p>
                        </div>

                        {/* OG Strategy (AUTO_TEMPLATE vs MANUAL 1200x630) */}
                        <div className="flex flex-col gap-3 rounded-xl bg-[var(--mdv-surface-subtle)] p-3.5 ring-1 ring-secondary ring-inset">
                            <Select
                                label="Chế độ ảnh chia sẻ (Open Graph 1200×630)"
                                size="sm"
                                selectedKey={article.ogMode}
                                onSelectionChange={(k) => {
                                    if (k === "AUTO_TEMPLATE" || k === "MANUAL") {
                                        onChange((prev) => ({ ...prev, ogMode: k }));
                                    }
                                }}
                                items={[
                                    { id: "AUTO_TEMPLATE", label: "Mẫu thương hiệu tự động (Auto)" },
                                    { id: "MANUAL", label: "Ảnh chia sẻ tải/chọn thủ công (1200×630)" },
                                ]}
                            >
                                {(item) => <Select.Item id={item.id}>{item.label}</Select.Item>}
                            </Select>

                            {article.ogMode === "AUTO_TEMPLATE" ? (
                                <Select
                                    label="Mẫu khung hình Open Graph"
                                    size="sm"
                                    selectedKey={article.ogTemplateCode}
                                    onSelectionChange={(k) => {
                                        if (
                                            k === "EVENT_HIGHLIGHT" ||
                                            k === "NEWS_LABOR" ||
                                            k === "NEWS_CORPORATE" ||
                                            k === "SERVICE_NAVY" ||
                                            k === "JOB_URGENT" ||
                                            k === "PAGE_BRAND"
                                        ) {
                                            onChange((prev) => ({ ...prev, ogTemplateCode: k }));
                                        }
                                    }}
                                    items={OG_TEMPLATE_OPTIONS}
                                >
                                    {(item) => <Select.Item id={item.id}>{item.label}</Select.Item>}
                                </Select>
                            ) : (
                                <div className="flex flex-col gap-2">
                                    {article.ogAssetId && mediaById.get(article.ogAssetId) ? (
                                        <div className="overflow-hidden rounded-lg border border-secondary bg-[var(--mdv-surface-bg)]">
                                            <img
                                                src={mediaById.get(article.ogAssetId)!.src}
                                                alt={mediaById.get(article.ogAssetId)!.defaultAlt}
                                                className="aspect-video w-full object-cover"
                                            />
                                        </div>
                                    ) : null}
                                    <Button color="secondary" size="xs" onClick={onOpenOgPicker}>
                                        {article.ogAssetId ? "Đổi ảnh OG tùy chỉnh (1200×630)" : "Chọn ảnh OG tùy chỉnh"}
                                    </Button>
                                </div>
                            )}
                        </div>

                        <InlineAlert
                            variant="info"
                            title="Lưu ý minh bạch SEO"
                            description="Chỉ hỗ trợ chuẩn hóa thẻ meta và Open Graph; không cam kết thứ hạng tìm kiếm."
                        />
                    </div>
                ) : null}

                {activeTab === "translations" ? (
                    <div className="flex flex-col gap-4">
                        <p className="text-[13px] leading-[19px] text-tertiary">
                            Trạng thái quy trình dịch thuật trên 5 ngôn ngữ của website Minh Đức Vina.
                        </p>

                        <ul className="divide-y divide-secondary rounded-xl bg-[var(--mdv-surface-bg)] ring-1 ring-secondary ring-inset">
                            {LOCALE_ORDER.map((loc) => {
                                const meta = LOCALE_META[loc];
                                const status = article.locales[loc];
                                const stMeta = WORKFLOW_STATUS_META[status];
                                return (
                                    <li key={loc} className="flex items-center justify-between gap-3 px-3.5 py-3">
                                        <div className="min-w-0">
                                            <p className="text-[13px] font-medium text-primary">
                                                {meta.label}
                                            </p>
                                            <p className="font-mono-code text-[11px] text-tertiary">{meta.short}</p>
                                        </div>
                                        <StatusBadge
                                            status={status}
                                            labelOverride={stMeta.label}
                                            toneOverride={stMeta.tone}
                                        />
                                    </li>
                                );
                            })}
                        </ul>

                        <Button
                            color="primary"
                            size="sm"
                            iconLeading={Globe02}
                            onClick={() => navigate(`/translations/ARTICLE/${article.id}`)}
                        >
                            Mở trong Đa ngôn ngữ
                        </Button>
                    </div>
                ) : null}

                {activeTab === "revisions" ? (
                    <div className="flex flex-col gap-4">
                        <p className="text-[13px] leading-[19px] text-tertiary">
                            Lịch sử các bản lưu gần đây. Khôi phục sẽ tạo bản sao lưu <span className="font-mono-code">PRE_RESTORE</span> và đưa nội dung về bản nháp.
                        </p>

                        {article.revisions.length === 0 ? (
                            <div className="rounded-xl border border-dashed border-primary px-4 py-8 text-center text-[13px] text-tertiary">
                                Chưa có phiên bản lưu trữ nào. Nhấn Lưu nháp (Ctrl+S) để tạo mốc đầu tiên.
                            </div>
                        ) : (
                            <ol className="relative flex flex-col gap-5 pl-5">
                                <span
                                    aria-hidden="true"
                                    className="absolute top-2 bottom-2 left-[5px] w-px bg-[var(--mdv-border-subtle)]"
                                />
                                {article.revisions.map((rev, idx) => (
                                    <li key={rev.id} className="relative flex flex-col gap-1">
                                        <span
                                            aria-hidden="true"
                                            className={cx(
                                                "absolute top-1.5 -left-5 size-2.5 rounded-full ring-2 ring-[var(--mdv-surface-bg)]",
                                                idx === 0 ? "bg-brand-solid" : "bg-quaternary",
                                            )}
                                        />
                                        <div className="flex flex-wrap items-center gap-1.5">
                                            <p className="text-[14px] leading-[20px] font-medium text-primary">
                                                Phiên bản #{rev.version}: {rev.summary}
                                            </p>
                                            {rev.triggerKind ? (
                                                <span className="font-mono-code rounded bg-[var(--mdv-surface-subtle)] px-1.5 py-0.5 text-[11px] font-medium text-secondary ring-1 ring-secondary ring-inset">
                                                    {rev.triggerKind}
                                                </span>
                                            ) : null}
                                        </div>
                                        <p className="tabular text-[12px] leading-[18px] text-tertiary">
                                            {rev.author} · {rev.createdAt}
                                        </p>
                                        <div className="mt-1">
                                            <Button
                                                color="secondary"
                                                size="xs"
                                                iconLeading={RefreshCcw01}
                                                onClick={() => setSelectedRevision(rev)}
                                                aria-label={`Xem & khôi phục Phiên bản #${rev.version}`}
                                            >
                                                Xem &amp; khôi phục
                                            </Button>
                                        </div>
                                    </li>
                                ))}
                            </ol>
                        )}
                    </div>
                ) : null}
            </div>
            </Tabs.Panel>
            </Tabs>

            {/* Revision Diff & Restore Modal */}
            <MdvModal
                isOpen={selectedRevision !== null}
                onOpenChange={(open) => {
                    if (!open) setSelectedRevision(null);
                }}
                size="md"
                title={selectedRevision ? `So sánh & khôi phục Phiên bản #${selectedRevision.version}` : "So sánh phiên bản"}
                subtitle={
                    selectedRevision
                        ? `Lưu lúc ${selectedRevision.createdAt} bởi ${selectedRevision.author} — ${selectedRevision.summary}`
                        : undefined
                }
                footer={
                    <>
                        <Button color="secondary" size="md" onClick={() => setSelectedRevision(null)}>
                            Đóng
                        </Button>
                        {selectedRevision ? (
                            <Button
                                color="primary"
                                size="md"
                                onClick={() => {
                                    onRestoreRevision(selectedRevision.id);
                                    setSelectedRevision(null);
                                }}
                            >
                                Khôi phục phiên bản #{selectedRevision.version}
                            </Button>
                        ) : null}
                    </>
                }
            >
                {selectedRevision ? (
                    <div className="flex flex-col gap-4">
                        <InlineAlert
                            variant="info"
                            title="Khôi phục an toàn về Bản nháp"
                            description="Nội dung khôi phục chỉ cập nhật bản nháp biên tập; trạng thái bài viết chuyển về Bản nháp để bạn kiểm tra trước khi xuất bản lại."
                        />
                        <CompareTable
                            leftHeader={`Phiên bản #${selectedRevision.version}`}
                            rightHeader="Bản đang soạn hiện tại"
                            rows={[
                                {
                                    key: "title",
                                    label: "Tiêu đề",
                                    left: selectedRevision.title,
                                    right: article.title,
                                    isDifferent: selectedRevision.title !== article.title,
                                },
                                {
                                    key: "sapo",
                                    label: "Đoạn mở đầu (Sapo)",
                                    left: selectedRevision.sapo,
                                    right: article.sapo,
                                    isDifferent: selectedRevision.sapo !== article.sapo,
                                },
                                {
                                    key: "blocks",
                                    label: "Khối nội dung",
                                    left:
                                        selectedRevision.blocks.length > 0
                                            ? selectedRevision.blocks.map(getBlockPreviewText).join(" / ")
                                            : `${article.blocks.length} khối (kế thừa khung gốc)`,
                                    right: `${article.blocks.length} khối (${article.blocks.map(getBlockPreviewText).slice(0, 2).join(" / ")})`,
                                    isDifferent:
                                        selectedRevision.blocks.length > 0 &&
                                        JSON.stringify(selectedRevision.blocks) !== JSON.stringify(article.blocks),
                                },
                                ...(selectedRevision.seoTitle !== undefined || selectedRevision.seoDescription !== undefined
                                    ? [
                                          {
                                              key: "seo",
                                              label: "SEO Title / Meta",
                                              left: `${selectedRevision.seoTitle ?? "—"} · ${selectedRevision.seoDescription ?? "—"}`,
                                              right: `${article.seoTitle || "—"} · ${article.seoDescription || "—"}`,
                                              isDifferent:
                                                  (selectedRevision.seoTitle ?? "") !== article.seoTitle ||
                                                  (selectedRevision.seoDescription ?? "") !== article.seoDescription,
                                          },
                                      ]
                                    : []),
                            ]}
                        />
                    </div>
                ) : null}
            </MdvModal>
        </div>
    );
}
