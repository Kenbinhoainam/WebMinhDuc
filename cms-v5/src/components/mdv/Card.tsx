import type { HTMLAttributes, ReactNode } from "react";
import { cx } from "@/utils/cx";

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
    interactive?: boolean;
}

export function Card({ interactive = false, className, children, ...props }: CardProps) {
    return (
        <div
            {...props}
            className={cx(
                "rounded-xl bg-[var(--mdv-surface-bg)] shadow-xs ring-1 ring-secondary ring-inset",
                interactive && "transition duration-100 ease-linear hover:ring-primary",
                className,
            )}
        >
            {children}
        </div>
    );
}

export interface CardHeaderProps {
    title: ReactNode;
    subtitle?: ReactNode;
    badge?: ReactNode;
    actions?: ReactNode;
    noDivider?: boolean;
    compact?: boolean;
    stackActions?: boolean;
    className?: string;
}

export function CardHeader({
    title,
    subtitle,
    badge,
    actions,
    noDivider = false,
    compact = false,
    stackActions = false,
    className,
}: CardHeaderProps) {
    return (
        <div
            className={cx(
                stackActions
                    ? "flex flex-col gap-3"
                    : "flex flex-col gap-2.5 md:flex-row md:flex-wrap md:items-center md:justify-between",
                compact ? "px-4 py-3 md:px-5 md:py-3.5" : "px-4 py-3.5 md:px-6 md:py-4.5",
                !noDivider && "border-b border-secondary",
                className,
            )}
        >
            <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-[16px] leading-[24px] font-semibold tracking-[-0.006em] text-primary">
                        {title}
                    </h2>
                    {badge}
                </div>
                {subtitle ? <p className="mt-0.5 text-[13px] leading-[19px] font-normal text-tertiary md:text-[14px] md:leading-[20px]">{subtitle}</p> : null}
            </div>
            {actions ? <div className="flex min-w-0 max-w-full flex-wrap items-center gap-2">{actions}</div> : null}
        </div>
    );
}

export function CardBody({ className, children, ...props }: HTMLAttributes<HTMLDivElement>) {
    return (
        <div {...props} className={cx("p-4 md:p-5", className)}>
            {children}
        </div>
    );
}
