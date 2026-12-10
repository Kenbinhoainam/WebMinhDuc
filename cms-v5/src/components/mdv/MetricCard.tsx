import type { ReactNode } from "react";
import { ArrowDown, ArrowUp } from "@untitledui/icons";
import { Link } from "react-router";
import { BadgeWithIcon } from "@/components/base/badges/badges";
import { cx } from "@/utils/cx";

export interface MetricCardProps {
    label: string;
    value: string | number;
    to: string;
    delta?: {
        value: string;
        direction: "up" | "down";
        tone?: "success" | "warning" | "error" | "gray";
        hideIcon?: boolean;
    };
    contextText?: string;
    actionSlot?: ReactNode;
    className?: string;
}

export function MetricCard({ label, value, to, delta, contextText, actionSlot, className }: MetricCardProps) {
    return (
        <Link
            to={to}
            className={cx(
                "group relative flex min-h-[86px] flex-col justify-between rounded-xl bg-[var(--mdv-surface-bg)] p-3 shadow-xs ring-1 ring-secondary transition duration-100 ease-linear ring-inset hover:bg-primary_hover hover:ring-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand md:min-h-[88px] md:p-3",
                className,
            )}
        >
            <div className="flex items-start justify-between gap-2">
                <span className="text-[13px] leading-[18px] font-medium text-tertiary md:text-[14px] md:leading-[20px]">
                    {label}
                </span>
                {actionSlot ? <span className="shrink-0">{actionSlot}</span> : null}
            </div>

            <div className="tabular mt-1 text-[24px] leading-[28px] font-semibold tracking-[-0.016em] text-primary md:text-[26px] md:leading-[32px] md:tracking-[-0.02em]">
                {value}
            </div>

            <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                {delta ? (
                    delta.hideIcon ? (
                        <span
                            style={{
                                backgroundColor:
                                    delta.tone === "warning"
                                        ? "var(--mdv-pill-warning-bg)"
                                        : delta.tone === "success"
                                          ? "var(--mdv-pill-success-bg)"
                                          : delta.tone === "error"
                                            ? "var(--mdv-pill-error-bg)"
                                            : "var(--mdv-pill-neutral-bg)",
                                color:
                                    delta.tone === "warning"
                                        ? "var(--mdv-pill-warning-text)"
                                        : delta.tone === "success"
                                          ? "var(--mdv-pill-success-text)"
                                          : delta.tone === "error"
                                            ? "var(--mdv-pill-error-text)"
                                            : "var(--mdv-pill-neutral-text)",
                                boxShadow: `inset 0 0 0 1px ${
                                    delta.tone === "warning"
                                        ? "var(--mdv-pill-warning-ring)"
                                        : delta.tone === "success"
                                          ? "var(--mdv-pill-success-ring)"
                                          : delta.tone === "error"
                                            ? "var(--mdv-pill-error-ring)"
                                            : "var(--mdv-pill-neutral-ring)"
                                }`,
                            }}
                            className="inline-flex items-center rounded-full px-2 py-0.5 text-[12px] leading-[16px] font-medium"
                        >
                            {delta.value}
                        </span>
                    ) : (
                        <BadgeWithIcon
                            type="pill-color"
                            size="sm"
                            color={delta.tone ?? (delta.direction === "up" ? "success" : "error")}
                            iconLeading={delta.direction === "up" ? ArrowUp : ArrowDown}
                            className="gap-1"
                        >
                            {delta.value}
                        </BadgeWithIcon>
                    )
                ) : null}
                {contextText ? (
                    <span className="text-[12px] leading-[18px] font-normal text-tertiary md:text-[13px]">{contextText}</span>
                ) : null}
            </div>
        </Link>
    );
}
