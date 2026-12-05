import { useMemo, useState } from "react";
import { AlertTriangle, CheckCircle, SearchLg } from "@untitledui/icons";
import { Tabs } from "@/components/application/tabs/tabs";
import { Badge, BadgeWithIcon } from "@/components/base/badges/badges";
import { Button } from "@/components/base/buttons/button";
import { Input } from "@/components/base/input/input";
import { Select } from "@/components/base/select/select";
import {
    FileUploadPanel,
    MdvModal,
    formatBytesVi,
    mdvToast,
    type UploadedFileEntry,
} from "@/components/mdv";
import type { MediaAsset } from "@/data/fixture";
import { normalizeVietnamese } from "@/data/selectors";
import { useCmsStore } from "@/data/store";
import { cx } from "@/utils/cx";
import {
    MEDIA_ORIGIN_META,
    MEDIA_ORIGIN_OPTIONS,
    isBrandAsset,
    resolvePrototypeUploadPreview,
} from "../media/mediaHelpers";

export interface MediaPickerModalProps {
    isOpen: boolean;
    onOpenChange: (open: boolean) => void;
    onSelect: (asset: MediaAsset) => void;
    title?: string;
    confirmLabel?: string;
    initialAssetId?: string | null;
}

export function MediaPickerModal({
    isOpen,
    onOpenChange,
    onSelect,
    title = "Chọn hình ảnh từ Thư viện",
    confirmLabel = "Chèn ảnh",
    initialAssetId = null,
}: MediaPickerModalProps) {
    const { media, addMediaAsset } = useCmsStore();

    const [activeTab, setActiveTab] = useState<"library" | "upload">("library");
    const [search, setSearch] = useState("");
    const [originFilter, setOriginFilter] = useState<"ALL" | MediaAsset["originType"]>("ALL");
    const [selectedId, setSelectedId] = useState<string | null>(initialAssetId);

    // Upload state
    const [uploadedFiles, setUploadedFiles] = useState<UploadedFileEntry[]>([]);
    const [uploadAlt, setUploadAlt] = useState("");
    const [uploadCaption, setUploadCaption] = useState("");
    const [uploadOrigin, setUploadOrigin] = useState<MediaAsset["originType"]>("ILLUSTRATION");
    const [altError, setAltError] = useState<string | null>(null);

    const filteredMedia = useMemo(() => {
        const normQ = normalizeVietnamese(search);
        return media.filter((asset) => {
            if (originFilter !== "ALL" && asset.originType !== originFilter) return false;
            if (normQ) {
                const hay = normalizeVietnamese(`${asset.filename} ${asset.defaultAlt} ${asset.defaultCaption}`);
                if (!hay.includes(normQ)) return false;
            }
            return true;
        });
    }, [media, search, originFilter]);

    const selectedAsset = useMemo(
        () => media.find((m) => m.id === selectedId) ?? null,
        [media, selectedId],
    );

    const handleConfirmSelection = () => {
        if (!selectedAsset) {
            mdvToast.error("Vui lòng chọn một hình ảnh");
            return;
        }
        onSelect(selectedAsset);
        onOpenChange(false);
    };

    const handleSaveUpload = () => {
        const validFile = uploadedFiles.find((f) => !f.failed);
        if (!validFile) {
            mdvToast.error("Vui lòng chọn ít nhất một tệp ảnh JPG, PNG hoặc WebP hợp lệ (≤ 5 MB)");
            return;
        }
        if (!uploadAlt.trim()) {
            setAltError("Bắt buộc nhập văn bản thay thế (alt) trước khi lưu vào thư viện.");
            return;
        }
        const fallbackSrc = resolvePrototypeUploadPreview(uploadOrigin);

        const created = addMediaAsset({
            filename: validFile.name,
            src: validFile.previewUrl ?? fallbackSrc,
            width: validFile.width ?? 1200,
            height: validFile.height ?? 800,
            sizeBytes: validFile.sizeBytes,
            originType: uploadOrigin,
            usageStatus: "APPROVED",
            defaultAlt: uploadAlt.trim(),
            defaultCaption: uploadCaption.trim(),
            sessionOnly: Boolean(validFile.previewUrl),
        });
        setSelectedId(created.id);
        setUploadedFiles([]);
        setUploadAlt("");
        setUploadCaption("");
        setAltError(null);
        setActiveTab("library");
        mdvToast.success(`Đã thêm "${created.filename}" vào Thư viện ảnh`);
    };

    const revokeAndClearPendingUploads = () => {
        for (const f of uploadedFiles) {
            if (f.previewUrl && typeof URL !== "undefined" && typeof URL.revokeObjectURL === "function") {
                try {
                    URL.revokeObjectURL(f.previewUrl);
                } catch {
                    // ignore
                }
            }
        }
        setUploadedFiles([]);
        setUploadAlt("");
        setUploadCaption("");
        setAltError(null);
    };

    const handleModalOpenChange = (open: boolean) => {
        if (!open) revokeAndClearPendingUploads();
        onOpenChange(open);
    };

    return (
        <MdvModal
            isOpen={isOpen}
            onOpenChange={handleModalOpenChange}
            size="lg"
            title={title}
            subtitle="Chọn tư liệu ảnh đã kiểm duyệt hoặc tải ảnh mới (tối đa 5 MB; không hỗ trợ SVG)."
            footer={
                activeTab === "library" ? (
                    <>
                        <Button color="secondary" size="md" onClick={() => handleModalOpenChange(false)}>
                            Hủy
                        </Button>
                        <Button
                            color="primary"
                            size="md"
                            isDisabled={!selectedAsset}
                            onClick={handleConfirmSelection}
                        >
                            {confirmLabel}
                        </Button>
                    </>
                ) : (
                    <>
                        <Button color="secondary" size="md" onClick={() => setActiveTab("library")}>
                            Quay lại thư viện
                        </Button>
                        <Button color="primary" size="md" onClick={handleSaveUpload}>
                            Lưu &amp; chọn ảnh
                        </Button>
                    </>
                )
            }
        >
            <div className="flex flex-col gap-5">
                <Tabs
                    selectedKey={activeTab}
                    onSelectionChange={(k) => setActiveTab(k === "upload" ? "upload" : "library")}
                    className="gap-5"
                >
                    <Tabs.List type="underline" size="sm">
                        <Tabs.Item id="library" badge={media.length}>
                            Chọn từ thư viện
                        </Tabs.Item>
                        <Tabs.Item id="upload">Tải ảnh mới</Tabs.Item>
                    </Tabs.List>

                <Tabs.Panel id={activeTab} className="outline-none">
                {activeTab === "library" ? (
                    <>
                        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                            <div className="w-full sm:max-w-[300px]">
                                <Input
                                    aria-label="Tìm kiếm ảnh trong thư viện"
                                    placeholder="Tìm tên tệp hoặc mô tả alt..."
                                    icon={SearchLg}
                                    size="sm"
                                    value={search}
                                    onChange={setSearch}
                                />
                            </div>
                            <div className="w-full sm:w-[210px]">
                                <Select
                                    aria-label="Lọc theo phân loại nguồn ảnh"
                                    size="sm"
                                    selectedKey={originFilter}
                                    onSelectionChange={(k) => {
                                        if (k !== null) setOriginFilter(String(k) as "ALL" | MediaAsset["originType"]);
                                    }}
                                    items={[
                                        { id: "ALL", label: "Tất cả nguồn ảnh" },
                                        ...MEDIA_ORIGIN_OPTIONS,
                                    ]}
                                >
                                    {(item) => <Select.Item id={item.id}>{item.label}</Select.Item>}
                                </Select>
                            </div>
                        </div>

                        {filteredMedia.length === 0 ? (
                            <div className="rounded-xl border border-dashed border-primary px-6 py-10 text-center text-[14px] text-tertiary">
                                Không có hình ảnh nào khớp với bộ lọc hiện tại.
                            </div>
                        ) : (
                            <div
                                role="listbox"
                                aria-label="Danh sách hình ảnh trong thư viện"
                                className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3"
                            >
                                {filteredMedia.map((asset) => {
                                    const isSelected = asset.id === selectedId;
                                    const origin = MEDIA_ORIGIN_META[asset.originType];
                                    const hasAlt = Boolean(asset.defaultAlt.trim());
                                    const brandAsset = isBrandAsset(asset);
                                    return (
                                        <button
                                            key={asset.id}
                                            type="button"
                                            role="option"
                                            aria-selected={isSelected}
                                            onClick={() => setSelectedId(asset.id)}
                                            className={cx(
                                                "group flex cursor-pointer flex-col overflow-hidden rounded-xl bg-[var(--mdv-surface-bg)] text-left ring-1 transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand",
                                                isSelected
                                                    ? "ring-2 ring-brand-600 shadow-sm"
                                                    : "ring-secondary hover:ring-primary",
                                            )}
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
                                                        brandAsset ? "object-contain p-4" : "object-cover",
                                                    )}
                                                />
                                                {isSelected ? (
                                                    <span className="absolute top-2 right-2 inline-flex items-center gap-1 rounded-full bg-brand-solid px-2 py-0.5 text-[11px] font-medium text-white shadow-xs">
                                                        <CheckCircle className="size-3" aria-hidden="true" />
                                                        Đã chọn
                                                    </span>
                                                ) : null}
                                            </div>
                                            <div className="flex flex-1 flex-col gap-2 p-3">
                                                <div className="min-w-0">
                                                    <p className="truncate text-[13px] leading-[18px] font-medium text-primary">
                                                        {asset.filename}
                                                    </p>
                                                    <p className="tabular mt-0.5 text-[12px] leading-[18px] text-tertiary">
                                                        {asset.width}×{asset.height} · {formatBytesVi(asset.sizeBytes)}
                                                    </p>
                                                </div>
                                                <div className="flex flex-wrap items-center gap-1.5">
                                                    <Badge type="pill-color" size="sm" color={origin.badgeColor}>
                                                        {origin.label}
                                                    </Badge>
                                                    {!hasAlt ? (
                                                        <BadgeWithIcon type="pill-color" size="sm" color="error" iconLeading={AlertTriangle}>
                                                            Thiếu alt
                                                        </BadgeWithIcon>
                                                    ) : null}
                                                </div>
                                            </div>
                                        </button>
                                    );
                                })}
                            </div>
                        )}
                    </>
                ) : (
                    <div className="flex flex-col gap-4" data-mdv-field>
                        <FileUploadPanel
                            files={uploadedFiles}
                            onFilesAdded={(entries) => setUploadedFiles((prev) => [...entries, ...prev])}
                            onRemoveFile={(id) => setUploadedFiles((prev) => prev.filter((f) => f.id !== id))}
                        />

                        <Input
                            label="Văn bản thay thế mặc định (Alt text)"
                            placeholder="Mô tả nội dung bức ảnh để hỗ trợ trình đọc màn hình..."
                            size="sm"
                            isRequired
                            isInvalid={Boolean(altError)}
                            hint={altError ?? "Bắt buộc nhập alt text trước khi lưu ảnh vào thư viện."}
                            value={uploadAlt}
                            onChange={(val) => {
                                setUploadAlt(val);
                                if (val.trim()) setAltError(null);
                            }}
                        />

                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                            <Input
                                label="Chú thích mặc định (tùy chọn)"
                                placeholder="Chú thích hiển thị dưới ảnh..."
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
                    </div>
                )}
                </Tabs.Panel>
                </Tabs>
            </div>
        </MdvModal>
    );
}
