import { AlertTriangle } from "@untitledui/icons";
import { Badge, BadgeWithDot, BadgeWithIcon } from "@/components/base/badges/badges";
import { FORM_META, type FormCode, getStatusMeta } from "@/data/lifecycles";

export interface StatusBadgeProps {
    formCode?: FormCode;
    status: string;
    labelOverride?: string;
    toneOverride?: "brand" | "warning" | "gray" | "success" | "error";
}

export function StatusBadge({ formCode, status, labelOverride, toneOverride }: StatusBadgeProps) {
    const meta = formCode ? getStatusMeta(formCode, status) : null;
    const tone = toneOverride ?? meta?.badgeTone ?? "gray";
    const label = labelOverride ?? meta?.label ?? status;

    return (
        <BadgeWithDot type="modern" size="sm" color={tone}>
            {label}
        </BadgeWithDot>
    );
}

export function DuplicateHoldBadge() {
    return (
        <BadgeWithIcon type="modern" size="sm" color="warning" iconLeading={AlertTriangle} className="gap-1.5">
            Chờ rà soát trùng
        </BadgeWithIcon>
    );
}

export function RelatedWarningBadge({ count }: { count: number }) {
    return (
        <BadgeWithIcon type="pill-color" size="sm" color="warning" iconLeading={AlertTriangle} className="gap-1.5">
            {count} hồ sơ liên quan
        </BadgeWithIcon>
    );
}

export function FormBadge({ formCode }: { formCode: FormCode }) {
    return (
        <Badge type="pill-color" size="sm" color="gray">
            {FORM_META[formCode].shortLabel}
        </Badge>
    );
}

export type ScopeKind = "REAL" | "DEMO" | "NOT_ACTIVATED" | "DISABLED_FLAG" | "EXCLUDED";

export function ScopeBadge({ kind, label }: { kind: ScopeKind; label?: string }) {
    if (kind === "REAL") {
        return (
            <Badge type="pill-color" size="sm" color="success">
                {label ?? "REAL"}
            </Badge>
        );
    }
    if (kind === "DEMO") {
        return (
            <Badge type="pill-color" size="sm" color="gray">
                {label ?? "Mô phỏng"}
            </Badge>
        );
    }
    if (kind === "DISABLED_FLAG") {
        return (
            <Badge type="pill-color" size="sm" color="warning">
                {label ?? "Tắt (feature flag)"}
            </Badge>
        );
    }
    if (kind === "EXCLUDED") {
        return (
            <Badge type="pill-color" size="sm" color="error">
                {label ?? "Loại trừ"}
            </Badge>
        );
    }
    return (
        <Badge type="pill-color" size="sm" color="gray">
            {label ?? "Chưa kích hoạt"}
        </Badge>
    );
}
