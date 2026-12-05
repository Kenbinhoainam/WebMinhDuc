import { useMemo, useState } from "react";
import { AlertTriangle, Copy01, Image03, SearchLg, UploadCloud02 } from "@untitledui/icons";
import { EmptyState } from "@/components/application/empty-state/empty-state";
import { Tabs } from "@/components/application/tabs/tabs";
import { Badge, BadgeWithIcon } from "@/components/base/badges/badges";
import { Button } from "@/components/base/buttons/button";
import { Input } from "@/components/base/input/input";
import { Select } from "@/components/base/select/select";
import { TextArea } from "@/components/base/textarea/textarea";
import {
    Card,
    FileUploadPanel,
    InlineAlert,
    MdvDrawer,
    MdvModal,
    PageStateGate,
    StatusBadge,
    formatBytesVi,
    mdvToast,
    type UploadedFileEntry,
} from "@/components/mdv";
import type { MediaAsset } from "@/data/fixture";
import { normalizeVietnamese } from "@/data/selectors";
import { useCmsStore } from "@/data/store";
import { PageHeader } from "@/shell";
import { cx } from "@/utils/cx";
import {
    MEDIA_ORIGIN_META,
    MEDIA_ORIGIN_OPTIONS,
    MEDIA_USAGE_META,
    isBrandAsset,
    resolvePrototypeUploadPreview,
} from "./mediaHelpers";

type MediaFilterKey = "ALL" | "ILLUSTRATION" | "COMPANY" | "APPROVED";

export function MediaScreen() {
    const { media, addMediaAsset, updateMediaAsset, deleteMediaAsset } = useCmsStore();

    const [filter, setFilter] = useState<MediaFilterKey>("ALL");
    const [search, setSearch] = useState("");

    // Upload modal state
    const [uploadOpen, setUploadOpen] = useState(false);
    const [uploadFiles, setUploadFiles] = useState<UploadedFileEntry[]>([]);
    const [uploadAlt, setUploadAlt] = useState("");
    const [uploadCaption, setUploadCaption] = useState("");
    const [uploadOrigin, setUploadOrigin] = useState<MediaAsset["originType"]>("ILLUSTRATION");
    const [uploadAltError, setUploadAltError] = useState<string | null>(null);

    // Detail drawer state (400px)
    const [activeAssetId, setActiveAssetId] = useState<string | null>(null);
    const [editAlt, setEditAlt] = useState("");
    const [editCaption, setEditCaption] = useState("");
    const [editOrigin, setEditOrigin] = useState<MediaAsset["originType"]>("ILLUSTRATION");
    const [editUsage, setEditUsage] = useState<MediaAsset["usageStatus"]>("APPROVED");

    const activeAsset = useMemo(
        () => media.find((m) => m.id === activeAssetId) ?? null,
        [media, activeAssetId],
    );

    const openAssetDrawer = (asset: MediaAsset) => {
        setActiveAssetId(asset.id);
        setEditAlt(asset.defaultAlt);
        setEditCaption(asset.defaultCaption);
        setEditOrigin(asset.originType);
        setEditUsage(asset.usageStatus);
    };

    const filteredMedia = useMemo(() => {
        const normQ = normalizeVietnamese(search);
        return media.filter((asset) => {
            if (filter === "ILLUSTRATION" && asset.originType !== "ILLUSTRATION" && asset.originType !== "AI_CONCEPT") {
                return false;
            }
            if (filter === "COMPANY" && asset.originType !== "COMPANY") {
                return false;
            }
            if (filter === "APPROVED" && asset.usageStatus !== "APPROVED") {
                return false;
            }
            if (normQ) {
                const hay = normalizeVietnamese(
                    `${asset.filename} ${asset.defaultAlt} ${asset.defaultCaption} ${asset.usedIn.join(" ")}`,
                );
                if (!hay.includes(normQ)) return false;
            }
            return true;
        });
    }, [media, filter, search]);

    const handleUploadSave = () => {
        const validFiles = uploadFiles.filter((f) => !f.failed);
        if (validFiles.length === 0) {
            mdvToast.error("Vui lòng chọn ít nhất một tệp ảnh hợp lệ (JPG, PNG, WebP ≤ 5 MB)");
            return;
        }
        if (!uploadAlt.trim()) {
            setUploadAltError("Bắt buộc nhập văn bản thay thế (alt) trước khi lưu vào Thư viện.");
            return;
        }

        const fallbackSrc = resolvePrototypeUploadPreview(uploadOrigin);
        for (const file of validFiles) {
            addMediaAsset({
                filename: file.name,
                src: file.previewUrl ?? fallbackSrc,
                width: file.width ?? 1200,
                height: file.height ?? 800,
                sizeBytes: file.sizeBytes,
                originType: uploadOrigin,
                usageStatus: "APPROVED",
                defaultAlt: uploadAlt.trim(),
                defaultCaption: uploadCaption.trim(),
                sessionOnly: Boolean(file.previewUrl),
            });
        }

        mdvToast.success(
            validFiles.length === 1
                ? `Đã tải lên "${validFiles[0].name}"`
                : `Đã tải lên ${validFiles.length} hình ảnh mới`,
        );
        setUploadFiles([]);
        setUploadAlt("");
        setUploadCaption("");
        setUploadAltError(null);
        setUploadOpen(false);
    };

    const handleSaveDrawer = () => {
        if (!activeAsset) return;
        updateMediaAsset(activeAsset.id, {
            defaultAlt: editAlt.trim(),
            defaultCaption: editCaption.trim(),
            originType: editOrigin,
            usageStatus: editUsage,
        });
        mdvToast.success(`Đã cập nhật thông tin "${activeAsset.filename}"`);
        setActiveAssetId(null);
    };

    const handleCopyPath = async (src: string) => {
        try {
            await navigator.clipboard.writeText(src);
        } catch {
            // ignore clipboard permissions in headless mode
        }
        mdvToast.success("Đã sao chép đường dẫn ảnh", src);
    };

    return (
        <div>
            <PageHeader
                title="Thư viện ảnh"
                subtitle="Tài sản thương hiệu, ảnh hoạt động và tư liệu minh họa (tách biệt hoàn toàn tệp CV/ứng tuyển)"
                actions={
                    <Button
                        color="primary"
                        size="md"
                        iconLeading={UploadCloud02}
                        onClick={() => setUploadOpen(true)}
                    >
                        Tải ảnh lên
                    </Button>
                }
            />

            <PageStateGate kind="table">
                <div className="flex flex-col gap-5">
                    <Tabs
                        selectedKey={filter}
                        onSelectionChange={(k) => setFilter(String(k) as MediaFilterKey)}
                        className="gap-5"
                    >
                    {/* Filter & Search Card */}
                    <Card className="p-4 md:px-6 md:py-4">
                        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                            <div className="overflow-x-auto">
                                <Tabs.List type="button-border" size="sm">
                                    <Tabs.Item id="ALL" badge={media.length}>
                                        Tất cả
                                    </Tabs.Item>
                                    <Tabs.Item id="ILLUSTRATION">Ảnh minh họa</Tabs.Item>
                                    <Tabs.Item id="COMPANY">Tài sản thương hiệu</Tabs.Item>
                                    <Tabs.Item id="APPROVED">Đã duyệt</Tabs.Item>
                                </Tabs.List>
                            </div>

                            <div className="w-full lg:max-w-[320px]">
                                <Input
                                    aria-label="Tìm kiếm trong thư viện ảnh"
                                    placeholder="Tìm tên tệp, alt ảnh..."
                                    icon={SearchLg}
                                    size="sm"
                                    value={search}
                                    onChange={setSearch}
                                />
                            </div>
                        </div>
                    </Card>

                    <Tabs.Panel id={filter} className="outline-none">
                    {/* Responsive Grid */}
                    {filteredMedia.length === 0 ? (
                        <Card className="px-6 py-12">
                            <EmptyState size="sm">
                                <EmptyState.Header pattern="grid" patternSize="sm">
                                    <EmptyState.FeaturedIcon icon={Image03} color="gray" theme="light" />
                                </EmptyState.Header>
                                <EmptyState.Content>
                                    <EmptyState.Title>Không có hình ảnh phù hợp</EmptyState.Title>
                                    <EmptyState.Description>
                                        Thử bỏ bộ lọc hiện tại hoặc tải lên hình ảnh mới vào Thư viện.
                                    </EmptyState.Description>
                                </EmptyState.Content>
                                <EmptyState.Footer>
                                    <Button
                                        color="secondary"
                                        size="sm"
                                        onClick={() => {
                                            setFilter("ALL");
                                            setSearch("");
                                        }}
                                    >
                                        Xóa bộ lọc
                                    </Button>
                                    <Button color="primary" size="sm" onClick={() => setUploadOpen(true)}>
                                        Tải ảnh lên
                                    </Button>
                                </EmptyState.Footer>
                            </EmptyState>
                        </Card>
                    ) : (
                        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 md:gap-5 xl:grid-cols-4">
                            {filteredMedia.map((asset) => {
                                const originMeta = MEDIA_ORIGIN_META[asset.originType];
                                const missingAlt = !asset.defaultAlt.trim();
                                const brandAsset = isBrandAsset(asset);
                                return (
                                    <Card key={asset.id} interactive className="overflow-hidden">
                                        <button
                                            type="button"
                                            onClick={() => openAssetDrawer(asset)}
                                            className="flex size-full cursor-pointer flex-col text-left focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand"
                                        >
                                            <div
                                                className={cx(
                                                    "relative aspect-4/3 w-full overflow-hidden",
                                                    brandAsset
                                                        ? "mdv-brand-plate border-b border-secondary"
                                                        : "bg-[var(--mdv-surface-subtle)]",
                                                )}
                                            >
                                                <img
                                                    src={asset.src}
                                                    alt={asset.defaultAlt || asset.filename}
                                                    className={cx(
                                                        "size-full",
                                                        brandAsset ? "mdv-brand-plate object-contain p-4" : "object-cover",
                                                    )}
                                                />
                                            </div>
                                            <div className="flex flex-1 flex-col gap-2.5 p-3.5 md:p-4">
                                                <div className="min-w-0">
                                                    <p
                                                        title={asset.filename}
                                                        className="truncate text-[14px] leading-[20px] font-medium text-primary"
                                                    >
                                                        {asset.filename}
                                                    </p>
                                                    <p className="tabular mt-0.5 text-[12px] leading-[18px] text-tertiary">
                                                        {asset.width}×{asset.height} · {formatBytesVi(asset.sizeBytes)}
                                                    </p>
                                                </div>

                                                <div className="flex flex-wrap items-center gap-1.5">
                                                    <Badge type="pill-color" size="sm" color={originMeta.badgeColor}>
                                                        {originMeta.label}
                                                    </Badge>
                                                    {missingAlt ? (
                                                        <BadgeWithIcon
                                                            type="pill-color"
                                                            size="sm"
                                                            color="error"
                                                            iconLeading={AlertTriangle}
                                                        >
                                                            Thiếu alt
                                                        </BadgeWithIcon>
                                                    ) : null}
                                                </div>

                                                <p className="line-clamp-2 text-[12px] leading-[18px] text-tertiary">
                                                    {asset.defaultAlt || "Chưa có văn bản thay thế mặc định"}
                                                </p>
                                            </div>
                                        </button>
                                    </Card>
                                );
                            })}
                        </div>
                    )}
                    </Tabs.Panel>
                    </Tabs>
                </div>
            </PageStateGate>

            {/* Upload Modal (MdvModal size="md") */}
            <MdvModal
                isOpen={uploadOpen}
                onOpenChange={(open) => {
                    if (!open) {
                        for (const f of uploadFiles) {
                            if (f.previewUrl && typeof URL !== "undefined" && typeof URL.revokeObjectURL === "function") {
                                try {
                                    URL.revokeObjectURL(f.previewUrl);
                                } catch {
                                    // ignore
                                }
                            }
                        }
                        setUploadFiles([]);
                        setUploadAlt("");
                        setUploadCaption("");
                        setUploadAltError(null);
                    }
                    setUploadOpen(open);
                }}
                size="md"
                title="Tải ảnh lên Thư viện"
                subtitle="Chỉ nhận JPG, PNG, WebP (≤ 5 MB). Tệp SVG bị từ chối để đảm bảo an toàn."
                footer={
                    <>
                        <Button
                            color="secondary"
                            size="md"
                            onClick={() => {
                                for (const f of uploadFiles) {
                                    if (f.previewUrl && typeof URL !== "undefined" && typeof URL.revokeObjectURL === "function") {
                                        try {
                                            URL.revokeObjectURL(f.previewUrl);
                                        } catch {
                                            // ignore
                                        }
                                    }
                                }
                                setUploadFiles([]);
                                setUploadAlt("");
                                setUploadCaption("");
                                setUploadAltError(null);
                                setUploadOpen(false);
                            }}
                        >
                            Hủy
                        </Button>
                        <Button color="primary" size="md" onClick={handleUploadSave}>
                            Lưu vào thư viện
                        </Button>
                    </>
                }
            >
                <div className="flex flex-col gap-4" data-mdv-field>
                    <InlineAlert
                        variant="info"
                        title="Xem trước cục bộ an toàn (Không lưu tệp vào bộ nhớ trình duyệt)"
                        description="Ảnh tải lên từ thiết bị hiển thị tức thời qua URL blob trong phiên hiện tại và tự giải phóng khi xóa hoặc tải lại trang."
                    />
                    <FileUploadPanel
                        files={uploadFiles}
                        onFilesAdded={(entries) => setUploadFiles((prev) => [...entries, ...prev])}
                        onRemoveFile={(id) => {
                            const removed = uploadFiles.find((f) => f.id === id);
                            if (removed?.previewUrl) URL.revokeObjectURL(removed.previewUrl);
                            setUploadFiles((prev) => prev.filter((f) => f.id !== id));
                        }}
                    />

                    <Input
                        label="Văn bản thay thế mặc định (Alt text)"
                        placeholder="Ví dụ: Quang cảnh hội thảo kết nối nhân lực Minh Đức Vina"
                        size="sm"
                        isRequired
                        isInvalid={Boolean(uploadAltError)}
                        hint={uploadAltError ?? "Bắt buộc nhập alt text trước khi lưu tài sản ảnh."}
                        value={uploadAlt}
                        onChange={(val) => {
                            setUploadAlt(val);
                            if (val.trim()) setUploadAltError(null);
                        }}
                    />

                    <Input
                        label="Chú thích mặc định (tùy chọn)"
                        placeholder="Chú thích ngắn hiển thị bên dưới ảnh trong bài viết..."
                        size="sm"
                        value={uploadCaption}
                        onChange={setUploadCaption}
                    />

                    <Select
                        label="Phân loại nguồn ảnh"
                        size="sm"
                        selectedKey={uploadOrigin}
                        onSelectionChange={(k) => {
                            if (k === "COMPANY" || k === "ILLUSTRATION" || k === "AI_CONCEPT") {
                                setUploadOrigin(k);
                            }
                        }}
                        items={MEDIA_ORIGIN_OPTIONS}
                    >
                        {(item) => <Select.Item id={item.id}>{item.label}</Select.Item>}
                    </Select>
                </div>
            </MdvModal>

            {/* 400px Detail & Metadata Drawer */}
            <MdvDrawer
                isOpen={activeAsset !== null}
                onOpenChange={(open) => {
                    if (!open) setActiveAssetId(null);
                }}
                width={400}
                title={activeAsset ? activeAsset.filename : "Chi tiết hình ảnh"}
                subtitle={
                    activeAsset
                        ? `${activeAsset.width}×${activeAsset.height} · ${formatBytesVi(activeAsset.sizeBytes)} · Tải lên ${activeAsset.uploadedAt}`
                        : undefined
                }
                footer={
                    <div className="flex items-center justify-between gap-2">
                        {activeAsset ? (
                            <Button
                                color="tertiary-destructive"
                                size="sm"
                                onClick={() => {
                                    const deletedName = activeAsset.filename;
                                    deleteMediaAsset(activeAsset.id);
                                    setActiveAssetId(null);
                                    mdvToast.success(`Đã xóa tư liệu "${deletedName}"`);
                                }}
                            >
                                Xóa tài sản
                            </Button>
                        ) : (
                            <span />
                        )}
                        <div className="flex items-center gap-2">
                            <Button color="secondary" size="sm" onClick={() => setActiveAssetId(null)}>
                                Hủy
                            </Button>
                            <Button color="primary" size="sm" onClick={handleSaveDrawer}>
                                Lưu thông tin
                            </Button>
                        </div>
                    </div>
                }
            >
                {activeAsset ? (
                    <div className="flex flex-col gap-5" data-mdv-field>
                        <div
                            className={cx(
                                "overflow-hidden rounded-xl border border-secondary",
                                isBrandAsset(activeAsset) ? "mdv-brand-plate" : "bg-[var(--mdv-surface-subtle)]",
                            )}
                        >
                            <img
                                src={activeAsset.src}
                                alt={activeAsset.defaultAlt || activeAsset.filename}
                                className={cx(
                                    "aspect-4/3 w-full",
                                    isBrandAsset(activeAsset) ? "mdv-brand-plate object-contain p-4" : "object-cover",
                                )}
                            />
                        </div>

                        {/* Path & Copy button */}
                        <div className="flex items-center justify-between gap-2 rounded-lg bg-[var(--mdv-surface-subtle)] px-3 py-2 ring-1 ring-secondary ring-inset">
                            <span className="truncate font-mono-code text-[12px] text-secondary">
                                {activeAsset.src}
                            </span>
                            <Button
                                color="secondary"
                                size="xs"
                                iconLeading={Copy01}
                                onClick={() => handleCopyPath(activeAsset.src)}
                            >
                                Sao chép
                            </Button>
                        </div>

                        {!editAlt.trim() ? (
                            <InlineAlert
                                variant="warning"
                                title="Thiếu văn bản thay thế (alt)"
                                description="Bài viết sử dụng ảnh này sẽ không thể xuất bản nếu chưa nhập văn bản thay thế."
                            />
                        ) : null}

                        <TextArea
                            label="Văn bản thay thế mặc định (Alt text)"
                            rows={2}
                            size="sm"
                            placeholder="Mô tả nội dung hình ảnh..."
                            value={editAlt}
                            onChange={setEditAlt}
                        />

                        <TextArea
                            label="Chú thích mặc định (Caption)"
                            rows={2}
                            size="sm"
                            placeholder="Chú thích hiển thị dưới hình ảnh..."
                            value={editCaption}
                            onChange={setEditCaption}
                        />

                        <Select
                            label="Phân loại nguồn ảnh"
                            size="sm"
                            selectedKey={editOrigin}
                            onSelectionChange={(k) => {
                                if (k === "COMPANY" || k === "ILLUSTRATION" || k === "AI_CONCEPT") {
                                    setEditOrigin(k);
                                }
                            }}
                            items={MEDIA_ORIGIN_OPTIONS}
                        >
                            {(item) => <Select.Item id={item.id}>{item.label}</Select.Item>}
                        </Select>

                        <Select
                            label="Trạng thái kiểm duyệt"
                            size="sm"
                            selectedKey={editUsage}
                            onSelectionChange={(k) => {
                                if (k === "APPROVED" || k === "PENDING_RIGHTS") {
                                    setEditUsage(k);
                                }
                            }}
                            items={[
                                { id: "APPROVED", label: MEDIA_USAGE_META.APPROVED.label },
                                { id: "PENDING_RIGHTS", label: MEDIA_USAGE_META.PENDING_RIGHTS.label },
                            ]}
                        >
                            {(item) => <Select.Item id={item.id}>{item.label}</Select.Item>}
                        </Select>

                        {/* Used In list */}
                        <div className="flex flex-col gap-2 border-t border-secondary pt-4">
                            <div className="flex items-center justify-between">
                                <span className="text-[13px] font-medium text-secondary">
                                    Đang sử dụng tại
                                </span>
                                <StatusBadge
                                    status={editUsage}
                                    labelOverride={MEDIA_USAGE_META[editUsage].label}
                                    toneOverride={MEDIA_USAGE_META[editUsage].tone}
                                />
                            </div>
                            {activeAsset.usedIn.length > 0 ? (
                                <div className="flex flex-wrap gap-1.5">
                                    {activeAsset.usedIn.map((code) => (
                                        <Badge key={code} type="pill-color" size="sm" color="gray">
                                            <span className="font-mono-code">{code}</span>
                                        </Badge>
                                    ))}
                                </div>
                            ) : (
                                <p className="text-[12px] text-tertiary">Chưa gắn vào bài viết hoặc trang nào.</p>
                            )}
                        </div>
                    </div>
                ) : null}
            </MdvDrawer>
        </div>
    );
}
