import type { FC, ReactNode } from "react";
import { AlertCircle, AlertTriangle, CheckCircle, InfoCircle, XClose } from "@untitledui/icons";
import { FeaturedIcon } from "@/components/foundations/featured-icon/featured-icon";
import { cx } from "@/utils/cx";

export type InlineAlertVariant = "info" | "warning" | "error" | "success" | "demo";

const VARIANT_CONFIG: Record<
    InlineAlertVariant,
    {
        icon: FC<{ className?: string }>;
        iconColor: "brand" | "warning" | "error" | "success" | "gray";
        bgVar: string;
        borderVar: string;
        titleVar: string;
        role: "status" | "alert";
    }
> = {
    info: {
        icon: InfoCircle,
        iconColor: "brand",
        bgVar: "var(--mdv-alert-info-bg)",
        borderVar: "var(--mdv-alert-info-border)",
        titleVar: "var(--mdv-alert-info-text)",
        role: "status",
    },
    warning: {
        icon: AlertTriangle,
        iconColor: "warning",
        bgVar: "var(--mdv-alert-warning-bg)",
        borderVar: "var(--mdv-alert-warning-border)",
        titleVar: "var(--mdv-alert-warning-text)",
        role: "status",
    },
    error: {
        icon: AlertCircle,
        iconColor: "error",
        bgVar: "var(--mdv-alert-error-bg)",
        borderVar: "var(--mdv-alert-error-border)",
        titleVar: "var(--mdv-alert-error-text)",
        role: "alert",
    },
    success: {
        icon: CheckCircle,
        iconColor: "success",
        bgVar: "var(--mdv-alert-success-bg)",
        borderVar: "var(--mdv-alert-success-border)",
        titleVar: "var(--mdv-alert-success-text)",
        role: "status",
    },
    demo: {
        icon: InfoCircle,
        iconColor: "gray",
        bgVar: "var(--mdv-alert-demo-bg)",
        borderVar: "var(--mdv-alert-demo-border)",
        titleVar: "var(--mdv-alert-demo-text)",
        role: "status",
    },
};

export interface InlineAlertProps {
    variant?: InlineAlertVariant;
    title: string;
    description?: ReactNode;
    actions?: ReactNode;
    compact?: boolean;
    onDismiss?: () => void;
    className?: string;
}

export function InlineAlert({
    variant = "info",
    title,
    description,
    actions,
    compact = false,
    onDismiss,
    className,
}: InlineAlertProps) {
    const cfg = VARIANT_CONFIG[variant];

    return (
        <div
            role={cfg.role}
            style={{
                backgroundColor: cfg.bgVar,
                boxShadow: `inset 0 0 0 1px ${cfg.borderVar}`,
            }}
            className={cx(
                "flex gap-3 rounded-xl",
                compact
                    ? "flex-col px-3.5 py-2.5 md:flex-row md:items-center md:justify-between"
                    : "items-start p-4",
                className,
            )}
        >
            <div className={cx("flex min-w-0 flex-1 gap-3", compact ? "items-center" : "items-start")}>
                <FeaturedIcon
                    icon={cfg.icon}
                    color={cfg.iconColor}
                    theme="light"
                    size="sm"
                    className="shrink-0"
                />
                <div className="min-w-0 flex-1">
                    <p
                        style={{ color: cfg.titleVar }}
                        className="text-[13px] leading-[19px] font-semibold md:text-[14px] md:leading-[20px]"
                    >
                        {title}
                    </p>
                    {description ? (
                        <div className="mt-0.5 text-[13px] leading-[19px] text-secondary md:text-[14px] md:leading-[20px]">
                            {description}
                        </div>
                    ) : null}
                    {!compact && actions ? <div className="mt-3 flex flex-wrap items-center gap-2">{actions}</div> : null}
                </div>
            </div>

            {compact && actions ? <div className="flex shrink-0 flex-wrap items-center gap-2 pl-11 md:pl-0">{actions}</div> : null}

            {onDismiss ? (
                <button
                    type="button"
                    aria-label="Đóng thông báo"
                    onClick={onDismiss}
                    className="flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-lg text-tertiary transition hover:bg-primary_hover hover:text-primary focus-visible:outline-2 focus-visible:outline-brand"
                >
                    <XClose className="size-4" />
                </button>
            ) : null}
        </div>
    );
}
