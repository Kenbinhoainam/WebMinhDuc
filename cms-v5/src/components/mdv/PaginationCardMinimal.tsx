import { ArrowLeft, ArrowRight } from "@untitledui/icons";
import { Pagination } from "@/components/application/pagination/pagination-base";
import { Button } from "@/components/base/buttons/button";
import { cx } from "@/utils/cx";

export interface PaginationCardMinimalProps {
    page: number;
    pageSize: number;
    totalItems: number;
    onPageChange: (page: number) => void;
    className?: string;
}

export function PaginationCardMinimal({ page, pageSize, totalItems, onPageChange, className }: PaginationCardMinimalProps) {
    const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
    const safePage = Math.min(Math.max(1, page), totalPages);
    const startIdx = totalItems === 0 ? 0 : (safePage - 1) * pageSize + 1;
    const endIdx = Math.min(totalItems, safePage * pageSize);

    return (
        <Pagination.Root
            page={safePage}
            total={totalPages}
            onPageChange={onPageChange}
            className={cx(
                "flex flex-col gap-3 border-t border-secondary px-4 py-3 md:flex-row md:items-center md:justify-between md:px-6",
                className,
            )}
        >
            <p className="tabular text-[13px] leading-[18px] text-tertiary">
                Hiển thị <span className="font-medium text-primary">{startIdx}–{endIdx}</span> trên{" "}
                <span className="font-medium text-primary">{totalItems}</span>
            </p>

            <nav aria-label="Phân trang" className="flex items-center justify-between gap-2 md:justify-end">
                <Pagination.PrevTrigger asChild ariaLabel="Trước">
                    <Button color="secondary" size="sm" iconLeading={ArrowLeft}>
                        Trước
                    </Button>
                </Pagination.PrevTrigger>

                <Pagination.Context>
                    {({ pages, currentPage, total }) => (
                        <>
                            <span className="tabular px-2 text-[13px] font-medium text-secondary md:hidden">
                                Trang {currentPage}/{total}
                            </span>
                            <div role="list" aria-label="Danh sách số trang" className="hidden items-center gap-1 md:flex">
                                {pages.map((p, idx) =>
                                    p.type === "page" ? (
                                        <Pagination.Item
                                            key={p.value}
                                            value={p.value}
                                            isCurrent={p.isCurrent}
                                            aria-label={`Trang ${p.value}`}
                                            className={({ isSelected }) =>
                                                cx(
                                                    "tabular flex h-9 min-w-9 cursor-pointer items-center justify-center rounded-lg px-2 text-[13px] font-medium transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand",
                                                    isSelected
                                                        ? "bg-brand-primary font-semibold text-brand-primary"
                                                        : "text-tertiary hover:bg-primary_hover hover:text-primary",
                                                )
                                            }
                                        >
                                            {p.value}
                                        </Pagination.Item>
                                    ) : (
                                        <Pagination.Ellipsis
                                            key={idx}
                                            className="flex h-9 w-7 items-center justify-center text-quaternary"
                                        >
                                            …
                                        </Pagination.Ellipsis>
                                    ),
                                )}
                            </div>
                        </>
                    )}
                </Pagination.Context>

                <Pagination.NextTrigger asChild ariaLabel="Tiếp">
                    <Button color="secondary" size="sm" iconTrailing={ArrowRight}>
                        Tiếp
                    </Button>
                </Pagination.NextTrigger>
            </nav>
        </Pagination.Root>
    );
}
