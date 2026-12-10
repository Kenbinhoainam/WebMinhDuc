import type { ReactNode } from "react";
import { cx } from "@/utils/cx";

export interface RowCardItem {
    id: string;
    code?: string;
    title: string;
    subtitle?: string;
    badge?: ReactNode;
    metaLeft?: ReactNode;
    metaRight?: ReactNode;
    onClick?: () => void;
    isSelected?: boolean;
}

export function RowCardList({ items, className }: { items: RowCardItem[]; className?: string }) {
    return (
        <ul className={cx("divide-y divide-[var(--mdv-border-subtle)]", className)}>
            {items.map((item) => (
                <li key={item.id}>
                    <button
                        type="button"
                        onClick={item.onClick}
                        className={cx(
                            "flex w-full cursor-pointer flex-col gap-2 px-4 py-3.5 text-left transition hover:bg-primary_hover focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand",
                            item.isSelected && "bg-[var(--mdv-surface-selected)]",
                        )}
                    >
                        <div className="flex items-center justify-between gap-2">
                            {item.code ? (
                                <span className="font-mono-code text-[13px] leading-[20px] font-medium text-primary">
                                    {item.code}
                                </span>
                            ) : (
                                <span />
                            )}
                            {item.badge}
                        </div>
                        <div>
                            <p className="text-[14px] leading-[20px] font-medium text-primary">{item.title}</p>
                            {item.subtitle ? (
                                <p className="mt-0.5 line-clamp-1 text-[13px] leading-[18px] text-tertiary">
                                    {item.subtitle}
                                </p>
                            ) : null}
                        </div>
                        {(item.metaLeft || item.metaRight) ? (
                            <div className="flex items-center justify-between gap-2 text-[12px] leading-[18px] text-tertiary">
                                <span>{item.metaLeft}</span>
                                <span className="tabular">{item.metaRight}</span>
                            </div>
                        ) : null}
                    </button>
                </li>
            ))}
        </ul>
    );
}
