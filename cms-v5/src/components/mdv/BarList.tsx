import { Link } from "react-router";
import { cx } from "@/utils/cx";

export interface BarListItem {
    key: string;
    label: string;
    count: number;
    pct: number;
    to?: string;
}

export function BarList({
    items,
    compact = false,
    className,
}: {
    items: BarListItem[];
    compact?: boolean;
    className?: string;
}) {
    const maxCount = Math.max(1, ...items.map((item) => item.count));

    return (
        <ol className={cx("flex flex-col", compact ? "gap-1" : "gap-3", className)}>
            {items.map((item) => {
                const widthPct = item.count === 0 ? 0 : Math.max(4, Math.round((item.count / maxCount) * 100));
                const inner = (
                    <div className={cx("flex flex-col", compact ? "gap-1" : "gap-1.5")}>
                        <div className="flex items-baseline justify-between gap-3">
                            <span className="truncate text-[13px] leading-[18px] font-normal text-secondary md:text-[14px] md:leading-[20px]">
                                {item.label}
                            </span>
                            <div className="flex shrink-0 items-baseline gap-2">
                                <span className="tabular text-[13px] leading-[18px] font-medium text-primary md:text-[14px] md:leading-[20px]">
                                    {item.count}
                                </span>
                                <span className="tabular w-9 text-right text-[12px] leading-[18px] text-tertiary">
                                    {item.pct}%
                                </span>
                            </div>
                        </div>
                        <div className={cx("w-full overflow-hidden rounded-[4px] bg-tertiary", compact ? "h-1.5" : "h-2")}>
                            <div
                                className="h-full rounded-[4px] bg-brand-solid transition-[width] duration-200"
                                style={{ width: `${widthPct}%` }}
                            />
                        </div>
                    </div>
                );

                return (
                    <li key={item.key} className={compact ? "min-h-[24px]" : "min-h-[36px]"}>
                        {item.to ? (
                            <Link
                                to={item.to}
                                className={cx(
                                    "block rounded-md px-1 transition hover:bg-primary_hover focus-visible:outline-2 focus-visible:outline-brand",
                                    compact ? "py-0" : "py-0.5",
                                )}
                            >
                                {inner}
                            </Link>
                        ) : (
                            inner
                        )}
                    </li>
                );
            })}
        </ol>
    );
}
