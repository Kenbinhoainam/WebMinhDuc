import { cx } from "@/utils/cx";

export function SkeletonBlock({ className }: { className?: string }) {
    return <div aria-hidden="true" className={cx("animate-pulse rounded-lg bg-tertiary", className)} />;
}

export function TableSkeleton({ rows = 6 }: { rows?: number }) {
    return (
        <div role="status" aria-busy="true" aria-label="Đang tải dữ liệu" className="rounded-xl bg-[var(--mdv-surface-bg)] p-6 shadow-xs ring-1 ring-secondary ring-inset">
            <div className="mb-4 flex items-center justify-between gap-4">
                <SkeletonBlock className="h-9 w-72" />
                <div className="flex gap-2">
                    <SkeletonBlock className="h-9 w-28" />
                    <SkeletonBlock className="h-9 w-28" />
                </div>
            </div>
            <div className="divide-y divide-[var(--mdv-border-subtle)]">
                {Array.from({ length: rows }, (_, i) => (
                    <div key={i} className="flex h-16 items-center gap-4 py-3">
                        <SkeletonBlock className="h-4 w-32" />
                        <SkeletonBlock className="h-4 flex-1" />
                        <SkeletonBlock className="h-6 w-24 rounded-full" />
                        <SkeletonBlock className="h-4 w-20" />
                    </div>
                ))}
            </div>
        </div>
    );
}

export function DashboardSkeleton() {
    return (
        <div role="status" aria-busy="true" aria-label="Đang tải bảng điều khiển" className="flex flex-col gap-6">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {Array.from({ length: 4 }, (_, i) => (
                    <div key={i} className="rounded-xl bg-[var(--mdv-surface-bg)] p-5 shadow-xs ring-1 ring-secondary">
                        <SkeletonBlock className="h-4 w-24" />
                        <SkeletonBlock className="mt-3 h-9 w-20" />
                        <SkeletonBlock className="mt-3 h-5 w-36" />
                    </div>
                ))}
            </div>
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                <div className="rounded-xl bg-[var(--mdv-surface-bg)] p-6 shadow-xs ring-1 ring-secondary lg:col-span-8">
                    <SkeletonBlock className="h-5 w-52" />
                    <SkeletonBlock className="mt-4 h-[240px] w-full" />
                </div>
                <div className="rounded-xl bg-[var(--mdv-surface-bg)] p-6 shadow-xs ring-1 ring-secondary lg:col-span-4">
                    <SkeletonBlock className="h-5 w-40" />
                    <div className="mt-4 flex flex-col gap-4">
                        {Array.from({ length: 6 }, (_, i) => (
                            <SkeletonBlock key={i} className="h-6 w-full" />
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}
