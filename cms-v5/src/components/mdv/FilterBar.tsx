import { useState, type ReactNode } from "react";
import { FilterLines, XClose } from "@untitledui/icons";
import { Button } from "@/components/base/buttons/button";
import { cx } from "@/utils/cx";
import { MdvDrawer } from "./MdvDrawer";

export interface ActiveFilterChip {
    key: string;
    label: string;
    onRemove: () => void;
}

export interface FilterBarProps {
    searchSlot: ReactNode;
    filtersSlot: ReactNode;
    activeFilters?: ActiveFilterChip[];
    onClearAll?: () => void;
    mobileFilterCount?: number;
    singleRowXl?: boolean;
    className?: string;
}

export function FilterBar({
    searchSlot,
    filtersSlot,
    activeFilters = [],
    onClearAll,
    mobileFilterCount = 0,
    singleRowXl = false,
    className,
}: FilterBarProps) {
    const [mobileOpen, setMobileOpen] = useState(false);

    return (
        <div className={cx("flex flex-col gap-2.5 border-b border-secondary px-4 py-3 md:px-5", className)}>
            <div className={cx("flex flex-wrap items-center justify-between gap-2.5", singleRowXl && "xl:flex-nowrap")}>
                <div className={cx("min-w-0 flex-1", singleRowXl ? "md:min-w-[200px]" : "md:min-w-[240px] xl:max-w-[320px]")}>
                    {searchSlot}
                </div>

                <div className={cx("hidden flex-wrap items-center gap-2 md:flex", singleRowXl && "xl:flex-nowrap")}>
                    {filtersSlot}
                </div>

                <div className="flex items-center md:hidden">
                    <Button
                        color="secondary"
                        size="sm"
                        iconLeading={FilterLines}
                        onClick={() => setMobileOpen(true)}
                    >
                        {mobileFilterCount > 0 ? `Bộ lọc (${mobileFilterCount})` : "Bộ lọc"}
                    </Button>
                </div>
            </div>

            {activeFilters.length > 0 ? (
                <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[12px] leading-[18px] font-medium text-tertiary">Đang lọc:</span>
                    {activeFilters.map((chip) => (
                        <span
                            key={chip.key}
                            className="inline-flex h-6 items-center gap-1 rounded-md bg-[var(--mdv-surface-subtle)] px-2 text-[12px] leading-[18px] font-medium text-secondary ring-1 ring-primary ring-inset"
                        >
                            <span>{chip.label}</span>
                            <button
                                type="button"
                                aria-label={`Xóa bộ lọc ${chip.label}`}
                                onClick={chip.onRemove}
                                className="inline-flex size-4 cursor-pointer items-center justify-center rounded text-quaternary hover:text-primary focus-visible:outline-2 focus-visible:outline-brand"
                            >
                                <XClose className="size-3" />
                            </button>
                        </span>
                    ))}
                    {onClearAll ? (
                        <Button color="link-color" size="sm" onClick={onClearAll}>
                            Xóa bộ lọc
                        </Button>
                    ) : null}
                </div>
            ) : null}

            <MdvDrawer
                isOpen={mobileOpen}
                onOpenChange={setMobileOpen}
                title="Bộ lọc danh sách"
                width={400}
                footer={
                    <div className="flex items-center justify-between gap-3">
                        {onClearAll ? (
                            <Button
                                color="tertiary"
                                size="sm"
                                onClick={() => {
                                    onClearAll();
                                    setMobileOpen(false);
                                }}
                            >
                                Xóa bộ lọc
                            </Button>
                        ) : (
                            <span />
                        )}
                        <Button color="primary" size="sm" onClick={() => setMobileOpen(false)}>
                            Áp dụng
                        </Button>
                    </div>
                }
            >
                <div className="flex flex-col gap-4">{filtersSlot}</div>
            </MdvDrawer>
        </div>
    );
}
