import { useId, useRef, useState } from "react";
import { FileIcon as FileTypeIcon } from "@untitledui/file-icons";
import { CheckCircle, Trash01, UploadCloud02, XCircle } from "@untitledui/icons";
import { Button } from "@/components/base/buttons/button";
import { ButtonUtility } from "@/components/base/buttons/button-utility";
import { ProgressBar } from "@/components/base/progress-indicators/progress-indicators";
import { FeaturedIcon } from "@/components/foundations/featured-icon/featured-icon";
import { cx } from "@/utils/cx";

export interface UploadedFileEntry {
    id: string;
    name: string;
    sizeBytes: number;
    progress: number;
    previewUrl?: string;
    width?: number;
    height?: number;
    failed?: boolean;
    errorMessage?: string;
}

const MAX_IMAGE_BYTES = 5_000_000;

const ALLOWED_IMAGE_MIMES = new Set(["image/jpeg", "image/png", "image/webp"]);
const ALLOWED_IMAGE_EXT_RE = /\.(jpe?g|png|webp)$/i;

function isAllowedImageFile(file: File): { ok: boolean; reason?: string } {
    const lowerName = file.name.toLowerCase();
    if (lowerName.endsWith(".svg") || lowerName.endsWith(".svgz") || file.type === "image/svg+xml") {
        return { ok: false, reason: "Không chấp nhận tệp SVG vì lý do bảo mật." };
    }
    if (!ALLOWED_IMAGE_EXT_RE.test(lowerName)) {
        return { ok: false, reason: "Chỉ nhận định dạng JPG, PNG hoặc WebP." };
    }
    if (file.type && !ALLOWED_IMAGE_MIMES.has(file.type.toLowerCase())) {
        return { ok: false, reason: "Kiểu tệp MIME không khớp JPG, PNG hoặc WebP." };
    }
    return { ok: true };
}

function hasValidMagicBytes(bytes: Uint8Array, ext: string, mime: string): boolean {
    if (bytes.length < 12) return false;
    const isJpeg = bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
    const isPng =
        bytes[0] === 0x89 &&
        bytes[1] === 0x50 &&
        bytes[2] === 0x4e &&
        bytes[3] === 0x47 &&
        bytes[4] === 0x0d &&
        bytes[5] === 0x0a &&
        bytes[6] === 0x1a &&
        bytes[7] === 0x0a;
    const isWebp =
        bytes[0] === 0x52 &&
        bytes[1] === 0x49 &&
        bytes[2] === 0x46 &&
        bytes[3] === 0x46 &&
        bytes[8] === 0x57 &&
        bytes[9] === 0x45 &&
        bytes[10] === 0x42 &&
        bytes[11] === 0x50;

    if (ext.endsWith(".jpg") || ext.endsWith(".jpeg") || mime === "image/jpeg") {
        return isJpeg;
    }
    if (ext.endsWith(".png") || mime === "image/png") {
        return isPng;
    }
    if (ext.endsWith(".webp") || mime === "image/webp") {
        return isWebp;
    }
    return false;
}

async function verifyImageSignature(file: File): Promise<{ ok: boolean; reason?: string }> {
    try {
        const header = new Uint8Array(await file.slice(0, 12).arrayBuffer());
        if (!hasValidMagicBytes(header, file.name.toLowerCase(), file.type.toLowerCase())) {
            return {
                ok: false,
                reason: "Chữ ký nhị phân tệp không khớp định dạng ảnh hợp lệ (JPG/PNG/WebP).",
            };
        }
        return { ok: true };
    } catch {
        return { ok: false, reason: "Không thể kiểm tra chữ ký nhị phân tệp ảnh." };
    }
}

async function readLocalImageMeta(
    file: File,
): Promise<{ previewUrl?: string; width?: number; height?: number; loadFailed?: boolean }> {
    if (typeof URL === "undefined" || typeof URL.createObjectURL !== "function") {
        return { loadFailed: false };
    }
    const previewUrl = URL.createObjectURL(file);
    if (typeof Image === "undefined") {
        return { previewUrl, width: 1200, height: 800 };
    }
    return new Promise((resolve) => {
        const img = new Image();
        const timeout = window.setTimeout(() => {
            try {
                URL.revokeObjectURL(previewUrl);
            } catch {
                // ignore
            }
            resolve({ loadFailed: true });
        }, 1200);
        img.onload = () => {
            window.clearTimeout(timeout);
            resolve({
                previewUrl,
                width: img.naturalWidth || 1200,
                height: img.naturalHeight || 800,
            });
        };
        img.onerror = () => {
            window.clearTimeout(timeout);
            try {
                URL.revokeObjectURL(previewUrl);
            } catch {
                // ignore
            }
            resolve({ loadFailed: true });
        };
        img.src = previewUrl;
    });
}

export function formatBytesVi(bytes: number): string {
    if (bytes === 0) return "0 B";
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1_000_000) return `${Math.round(bytes / 1024)} KB`;
    return `${(bytes / 1_000_000).toFixed(2)} MB`;
}

export interface FileUploadPanelProps {
    accept?: string;
    maxBytes?: number;
    hint?: string;
    files: UploadedFileEntry[];
    onFilesAdded: (entries: UploadedFileEntry[]) => void;
    onRemoveFile: (id: string) => void;
    onRetryFile?: (id: string) => void;
}

export function FileUploadPanel({
    accept = "image/jpeg,image/png,image/webp",
    maxBytes = MAX_IMAGE_BYTES,
    hint = "Chỉ nhận JPG, PNG, WebP (không hỗ trợ SVG). Tối đa 5.000.000 B (5 MB) mỗi tệp.",
    files,
    onFilesAdded,
    onRemoveFile,
    onRetryFile,
}: FileUploadPanelProps) {
    const inputId = useId();
    const inputRef = useRef<HTMLInputElement>(null);
    const [dragging, setDragging] = useState(false);

    const handleFileList = async (list: FileList | null) => {
        if (!list || list.length === 0) return;
        const selected = Array.from(list);
        if (inputRef.current) inputRef.current.value = "";
        const added: UploadedFileEntry[] = await Promise.all(
            selected.map(async (file, idx) => {
                const tooLarge = file.size > maxBytes;
                const formatCheck = isAllowedImageFile(file);
                const sigCheck =
                    tooLarge || !formatCheck.ok ? { ok: false, reason: formatCheck.reason } : await verifyImageSignature(file);
                const preInvalid = tooLarge || !formatCheck.ok || !sigCheck.ok;
                const meta = preInvalid ? {} : await readLocalImageMeta(file);
                const isInvalid = preInvalid || Boolean(meta.loadFailed);
                return {
                    id: `up-${Date.now()}-${idx}`,
                    name: file.name,
                    sizeBytes: file.size,
                    progress: isInvalid ? 0 : 100,
                    previewUrl: meta.previewUrl,
                    width: meta.width,
                    height: meta.height,
                    failed: isInvalid,
                    errorMessage: !formatCheck.ok
                        ? formatCheck.reason
                        : !sigCheck.ok
                          ? sigCheck.reason
                          : tooLarge
                            ? "Vượt giới hạn 5.000.000 B."
                            : meta.loadFailed
                              ? "Không đọc được dữ liệu ảnh hợp lệ."
                              : undefined,
                };
            }),
        );
        onFilesAdded(added);
    };

    return (
        <div className="flex flex-col gap-4">
            <div
                onDragOver={(e) => {
                    e.preventDefault();
                    setDragging(true);
                }}
                onDragLeave={() => setDragging(false)}
                onDrop={(e) => {
                    e.preventDefault();
                    setDragging(false);
                    handleFileList(e.dataTransfer.files);
                }}
                className={cx(
                    "flex min-h-[126px] flex-col items-center justify-center gap-3 rounded-xl bg-[var(--mdv-surface-subtle)] px-6 py-5 text-center ring-1 ring-primary ring-dashed transition ring-inset",
                    dragging && "ring-2 ring-brand ring-solid",
                )}
            >
                <FeaturedIcon icon={UploadCloud02} color="gray" theme="modern" size="md" />
                <input
                    ref={inputRef}
                    id={inputId}
                    type="file"
                    accept={accept}
                    multiple
                    className="sr-only"
                    onChange={(e) => handleFileList(e.target.files)}
                />
                <div className="flex flex-col items-center gap-1">
                    <div className="flex flex-wrap items-center justify-center gap-1 text-[14px] leading-[20px]">
                        <Button color="link-color" size="sm" onClick={() => inputRef.current?.click()}>
                            Chọn tệp tải lên
                        </Button>
                        <span className="text-tertiary max-md:hidden">hoặc kéo thả vào khung này</span>
                    </div>
                    <p className="text-[12px] leading-[18px] text-tertiary">{hint}</p>
                </div>
            </div>

            {files.length > 0 ? (
                <ul className="flex flex-col gap-3">
                    {files.map((item) => (
                        <li
                            key={item.id}
                            className={cx(
                                "flex items-start gap-3 rounded-xl bg-[var(--mdv-surface-bg)] p-4 ring-1 ring-secondary ring-inset",
                                item.failed && "ring-error",
                            )}
                        >
                            <FileTypeIcon type="image" theme="light" variant="default" className="size-10 shrink-0" />
                            <div className="min-w-0 flex-1">
                                <div className="flex items-start justify-between gap-2">
                                    <div className="min-w-0">
                                        <p className="truncate text-[14px] leading-[20px] font-medium text-primary">
                                            {item.name}
                                        </p>
                                        <div className="mt-0.5 flex flex-wrap items-center gap-2 text-[12px] leading-[18px] text-tertiary">
                                            <span className="tabular">{formatBytesVi(item.sizeBytes)}</span>
                                            <span>·</span>
                                            {item.failed ? (
                                                <span className="inline-flex items-center gap-1 font-medium text-error-primary">
                                                    <XCircle className="size-3.5" />
                                                    {item.errorMessage ?? "Tải lên thất bại"}
                                                </span>
                                            ) : item.progress === 100 ? (
                                                <span className="inline-flex items-center gap-1 font-medium text-success-primary">
                                                    <CheckCircle className="size-3.5" />
                                                    Hoàn tất
                                                </span>
                                            ) : (
                                                <span>Đang tải {item.progress}%</span>
                                            )}
                                        </div>
                                    </div>
                                    <ButtonUtility
                                        icon={Trash01}
                                        size="xs"
                                        color="tertiary"
                                        tooltip="Xóa tệp"
                                        aria-label={`Xóa ${item.name}`}
                                        onClick={() => onRemoveFile(item.id)}
                                    />
                                </div>
                                {!item.failed ? (
                                    <div className="mt-2">
                                        <ProgressBar labelPosition="right" min={0} max={100} value={item.progress} />
                                    </div>
                                ) : onRetryFile ? (
                                    <Button color="link-color" size="sm" className="mt-1.5" onClick={() => onRetryFile(item.id)}>
                                        Thử lại
                                    </Button>
                                ) : null}
                            </div>
                        </li>
                    ))}
                </ul>
            ) : null}
        </div>
    );
}
