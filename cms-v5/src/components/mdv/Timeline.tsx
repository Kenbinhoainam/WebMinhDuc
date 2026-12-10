import { cx } from "@/utils/cx";

export interface TimelineItem {
    id: string;
    time: string;
    actor?: string;
    summary: string;
    tone?: "brand" | "warning" | "error" | "gray";
}

export function Timeline({ items, className }: { items: TimelineItem[]; className?: string }) {
    return (
        <ol className={cx("relative flex flex-col gap-4 pl-5", className)}>
            <span aria-hidden="true" className="absolute top-2 bottom-2 left-[5px] w-px bg-[var(--mdv-border-subtle)]" />
            {items.map((item) => {
                const dotTone =
                    item.tone === "warning"
                        ? "bg-fg-warning-primary"
                        : item.tone === "error"
                          ? "bg-fg-error-primary"
                          : item.tone === "gray"
                            ? "bg-fg-quaternary"
                            : "bg-brand-solid";

                return (
                    <li key={item.id} className="relative flex flex-col gap-0.5">
                        <span
                            aria-hidden="true"
                            className={cx(
                                "absolute top-1.5 -left-5 size-2.5 rounded-full ring-2 ring-[var(--mdv-surface-bg)]",
                                dotTone,
                            )}
                        />
                        <p className="text-[14px] leading-[20px] font-medium text-primary">{item.summary}</p>
                        <p className="tabular text-[12px] leading-[18px] text-tertiary">
                            {item.actor ? `${item.actor} · ` : ""}
                            {item.time}
                        </p>
                    </li>
                );
            })}
        </ol>
    );
}
