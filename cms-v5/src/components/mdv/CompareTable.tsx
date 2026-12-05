import type { ReactNode } from "react";
import { cx } from "@/utils/cx";

export interface CompareRow {
    key: string;
    label: string;
    left: ReactNode;
    right: ReactNode;
    isDifferent?: boolean;
}

export interface CompareTableProps {
    leftHeader: ReactNode;
    rightHeader: ReactNode;
    rows: CompareRow[];
    className?: string;
}

export function CompareTable({ leftHeader, rightHeader, rows, className }: CompareTableProps) {
    return (
        <div className={cx("overflow-hidden rounded-xl bg-[var(--mdv-surface-bg)] shadow-xs ring-1 ring-secondary ring-inset", className)}>
            <div className="hidden md:block">
                <table className="w-full border-collapse text-left">
                    <thead>
                        <tr className="min-h-11 border-b border-secondary bg-[var(--mdv-surface-subtle)]">
                            <th scope="col" className="w-[172px] px-5 py-2.5 text-[12px] leading-[18px] font-medium text-tertiary">
                                Trường dữ liệu
                            </th>
                            <th scope="col" className="px-5 py-2.5 text-[12px] leading-[18px] font-medium text-tertiary">
                                {leftHeader}
                            </th>
                            <th scope="col" className="px-5 py-2.5 text-[12px] leading-[18px] font-medium text-tertiary">
                                {rightHeader}
                            </th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--mdv-border-subtle)]">
                        {rows.map((row) => (
                            <tr key={row.key} className="min-h-[44px]">
                                <th
                                    scope="row"
                                    className="px-5 py-2.5 align-top text-[13px] leading-[20px] font-medium text-secondary"
                                >
                                    <div className="flex items-center gap-2">
                                        {row.isDifferent ? (
                                            <span aria-hidden="true" title="Khác biệt" className="size-1.5 shrink-0 rounded-full bg-fg-warning-primary" />
                                        ) : null}
                                        <span>{row.label}</span>
                                    </div>
                                </th>
                                <td
                                    style={row.isDifferent ? { backgroundColor: "var(--mdv-alert-warning-bg)" } : undefined}
                                    className="px-5 py-2.5 align-top text-[14px] leading-[20px] text-primary"
                                >
                                    {row.left}
                                </td>
                                <td
                                    style={row.isDifferent ? { backgroundColor: "var(--mdv-alert-warning-bg)" } : undefined}
                                    className="px-5 py-2.5 align-top text-[14px] leading-[20px] text-primary"
                                >
                                    {row.right}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            <div className="divide-y divide-[var(--mdv-border-subtle)] md:hidden">
                {rows.map((row) => (
                    <div key={row.key} className="flex flex-col gap-2.5 p-4">
                        <div className="flex items-center gap-2 text-[13px] font-medium text-secondary">
                            {row.isDifferent ? <span aria-hidden="true" className="size-1.5 rounded-full bg-fg-warning-primary" /> : null}
                            <span>{row.label}</span>
                        </div>
                        <div
                            style={row.isDifferent ? { backgroundColor: "var(--mdv-alert-warning-bg)" } : undefined}
                            className="rounded-lg p-3 ring-1 ring-secondary ring-inset"
                        >
                            <p className="text-[12px] font-medium text-tertiary">{leftHeader}</p>
                            <div className="mt-1 text-[14px] text-primary">{row.left}</div>
                        </div>
                        <div
                            style={row.isDifferent ? { backgroundColor: "var(--mdv-alert-warning-bg)" } : undefined}
                            className="rounded-lg p-3 ring-1 ring-secondary ring-inset"
                        >
                            <p className="text-[12px] font-medium text-tertiary">{rightHeader}</p>
                            <div className="mt-1 text-[14px] text-primary">{row.right}</div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
