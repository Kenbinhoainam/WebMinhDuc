import type { ReactNode } from "react";
import { ChevronRight } from "@untitledui/icons";
import { Link } from "react-router";
import { cx } from "@/utils/cx";

export interface BreadcrumbItem {
    label: string;
    to?: string;
}

export interface PageHeaderProps {
    title: string;
    subtitle?: ReactNode;
    breadcrumbs?: BreadcrumbItem[];
    actions?: ReactNode;
    tabs?: ReactNode;
    className?: string;
}

export function PageHeader({ title, subtitle, breadcrumbs, actions, tabs, className }: PageHeaderProps) {
    return (
        <div className={cx("mb-4 flex flex-col gap-3.5 md:mb-5", className)}>
            <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
                <div className="min-w-0 flex-1">
                    {breadcrumbs && breadcrumbs.length > 0 ? (
                        <nav aria-label="Đường dẫn" className="mb-1.5 flex flex-wrap items-center gap-1.5 text-[14px] leading-[20px] text-tertiary">
                            {breadcrumbs.map((crumb, idx) => (
                                <span key={`${crumb.label}-${idx}`} className="inline-flex items-center gap-1.5">
                                    {idx > 0 ? <ChevronRight className="size-4 text-quaternary" aria-hidden="true" /> : null}
                                    {crumb.to ? (
                                        <Link
                                            to={crumb.to}
                                            className="rounded hover:text-primary focus-visible:outline-2 focus-visible:outline-brand"
                                        >
                                            {crumb.label}
                                        </Link>
                                    ) : (
                                        <span className="font-medium text-primary">{crumb.label}</span>
                                    )}
                                </span>
                            ))}
                        </nav>
                    ) : null}

                    <h1 className="text-[20px] leading-[30px] font-semibold tracking-[-0.008em] text-primary md:text-[24px] md:leading-[32px] md:tracking-[-0.012em]">
                        {title}
                    </h1>
                    {subtitle ? (
                        <p className="mt-1 text-[14px] leading-[20px] font-normal text-tertiary md:text-[15px] md:leading-[22px]">
                            {subtitle}
                        </p>
                    ) : null}
                </div>

                {actions ? (
                    <div className="flex shrink-0 flex-wrap items-center gap-2.5">{actions}</div>
                ) : null}
            </div>

            {tabs ? <div className="w-full overflow-x-auto">{tabs}</div> : null}
        </div>
    );
}
