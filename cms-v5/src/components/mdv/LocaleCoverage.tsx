import { LOCALE_META, LOCALE_ORDER, type LocaleCode, type TranslationWorkflowStatus } from "@/data/fixture";
import { cx } from "@/utils/cx";

const STATUS_LABELS_VI: Record<TranslationWorkflowStatus, string> = {
    MISSING: "Chưa dịch",
    DRAFT: "Bản nháp",
    IN_REVIEW: "Chờ duyệt",
    APPROVED: "Đã duyệt",
    SCHEDULED: "Đã lên lịch",
    PUBLISHED: "Đã xuất bản",
    STALE: "Cần cập nhật",
    ARCHIVED: "Lưu trữ",
};

export function getTranslationStatusLabel(status: TranslationWorkflowStatus): string {
    return STATUS_LABELS_VI[status] ?? status;
}

export function LocaleCoverage({
    locales,
    className,
}: {
    locales: Record<LocaleCode, TranslationWorkflowStatus>;
    className?: string;
}) {
    return (
        <ul className={cx("inline-flex flex-nowrap items-center gap-1 whitespace-nowrap", className)} aria-label="Độ phủ đa ngôn ngữ">
            {LOCALE_ORDER.map((loc) => {
                const st = locales[loc];
                const meta = LOCALE_META[loc];
                const label = `${meta.short}: ${getTranslationStatusLabel(st)}`;
                const isFilledBrand = st === "PUBLISHED" || st === "APPROVED" || st === "SCHEDULED";
                const isWarning = st === "STALE" || st === "IN_REVIEW";
                const isDraft = st === "DRAFT";

                return (
                    <li key={loc}>
                        <span
                            title={label}
                            aria-label={label}
                            style={
                                isFilledBrand
                                    ? {
                                          backgroundColor: "var(--mdv-pill-brand-bg)",
                                          color: "var(--mdv-pill-brand-text)",
                                          boxShadow: "inset 0 0 0 1px var(--mdv-pill-brand-ring)",
                                      }
                                    : isWarning
                                      ? {
                                            backgroundColor: "var(--mdv-pill-warning-bg)",
                                            color: "var(--mdv-pill-warning-text)",
                                            boxShadow: "inset 0 0 0 1px var(--mdv-pill-warning-ring)",
                                        }
                                      : undefined
                            }
                            className={cx(
                                "inline-flex h-5 items-center rounded px-1.5 text-[11px] leading-[16px] font-medium",
                                isDraft && "bg-[var(--mdv-surface-bg)] text-secondary ring-1 ring-primary ring-inset",
                                !isFilledBrand && !isWarning && !isDraft && "border border-dashed border-primary text-tertiary",
                            )}
                        >
                            {meta.short}
                        </span>
                    </li>
                );
            })}
        </ul>
    );
}
