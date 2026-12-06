import type { MediaAsset } from "@/data/fixture";
import { cmsAsset } from "@/utils/asset";

export const MEDIA_ORIGIN_META: Record<
    MediaAsset["originType"],
    { label: string; badgeColor: "brand" | "warning" | "gray" }
> = {
    COMPANY: { label: "Tài sản thương hiệu", badgeColor: "brand" },
    ILLUSTRATION: { label: "Ảnh minh họa", badgeColor: "warning" },
    AI_CONCEPT: { label: "Ảnh minh họa ý niệm", badgeColor: "gray" },
};

export const MEDIA_ORIGIN_OPTIONS: Array<{ id: MediaAsset["originType"]; label: string }> = [
    { id: "ILLUSTRATION", label: MEDIA_ORIGIN_META.ILLUSTRATION.label },
    { id: "COMPANY", label: MEDIA_ORIGIN_META.COMPANY.label },
    { id: "AI_CONCEPT", label: MEDIA_ORIGIN_META.AI_CONCEPT.label },
];

export function needsLightBrandPlate(asset: Pick<MediaAsset, "filename">): boolean {
    return asset.filename === "minh-duc-logo-lockup.webp";
}

export function isBrandAsset(asset: Pick<MediaAsset, "originType" | "filename">): boolean {
    return needsLightBrandPlate(asset);
}

export const MEDIA_USAGE_META: Record<
    MediaAsset["usageStatus"],
    { label: string; tone: "success" | "warning" }
> = {
    APPROVED: { label: "Đã duyệt", tone: "success" },
    PENDING_RIGHTS: { label: "Chờ xác minh bản quyền", tone: "warning" },
};

export function resolvePrototypeUploadPreview(originType: MediaAsset["originType"]): string {
    if (originType === "COMPANY") return cmsAsset("/media/minh-duc-logo-lockup.webp");
    if (originType === "AI_CONCEPT") return cmsAsset("/media/flagship-atrium-960.webp");
    return cmsAsset("/media/admissions-seminar.webp");
}
