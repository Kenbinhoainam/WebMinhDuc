import type { ReactNode } from "react";
import { Dialog as AriaDialog, Modal as AriaModal, ModalOverlay as AriaModalOverlay } from "react-aria-components";
import { CloseButton } from "@/components/base/buttons/close-button";
import { cx } from "@/utils/cx";

export interface MdvDrawerProps {
    isOpen: boolean;
    onOpenChange: (open: boolean) => void;
    title: string;
    subtitle?: ReactNode;
    headerLeading?: ReactNode;
    headerActions?: ReactNode;
    width?: 360 | 400 | 560;
    side?: "right" | "left";
    hideHeader?: boolean;
    noBodyPadding?: boolean;
    children: ReactNode;
    footer?: ReactNode;
    className?: string;
}

const WIDTH_MAP: Record<360 | 400 | 560, string> = {
    360: "md:max-w-[360px]",
    400: "md:max-w-[400px]",
    560: "md:max-w-[560px]",
};

export function MdvDrawer({
    isOpen,
    onOpenChange,
    title,
    subtitle,
    headerLeading,
    headerActions,
    width = 560,
    side = "right",
    hideHeader = false,
    noBodyPadding = false,
    children,
    footer,
    className,
}: MdvDrawerProps) {
    return (
        <AriaModalOverlay
            isOpen={isOpen}
            onOpenChange={onOpenChange}
            isDismissable
            className="fixed inset-0 z-50 flex min-h-dvh w-full items-stretch bg-[var(--mdv-overlay-bg)] backdrop-blur-[2px] outline-hidden"
            style={{ justifyContent: side === "left" ? "flex-start" : "flex-end" }}
        >
            <AriaModal
                className={cx(
                    "h-dvh w-full bg-[var(--mdv-surface-elevated)] shadow-xl outline-hidden",
                    side === "left"
                        ? "max-w-[min(300px,85vw)] border-r border-secondary"
                        : cx(WIDTH_MAP[width], "border-l border-secondary"),
                    className,
                )}
            >
                <AriaDialog aria-label={title} className="flex size-full flex-col gap-0 overflow-hidden bg-[var(--mdv-surface-elevated)] outline-hidden">
                    {({ close }) => (
                        <>
                            {!hideHeader ? (
                                <header className="flex min-h-[64px] shrink-0 items-start justify-between gap-3 border-b border-secondary px-5 py-4">
                                    <div className="min-w-0 flex-1">
                                        <div className="flex flex-wrap items-center gap-2">
                                            {headerLeading}
                                            <h2 className="truncate text-[16px] leading-[24px] font-semibold text-primary">
                                                {title}
                                            </h2>
                                        </div>
                                        {subtitle ? (
                                            <p className="mt-0.5 text-[13px] leading-[18px] text-tertiary">{subtitle}</p>
                                        ) : null}
                                    </div>
                                    <div className="flex shrink-0 items-center gap-1">
                                        {headerActions}
                                        <CloseButton size="sm" aria-label="Đóng ngăn chi tiết" onClick={() => close()} />
                                    </div>
                                </header>
                            ) : null}

                            <div className={cx("flex-1 overflow-y-auto", !noBodyPadding && "px-5 py-5")}>{children}</div>

                            {footer ? (
                                <footer className="shrink-0 border-t border-secondary bg-[var(--mdv-surface-subtle)] px-5 py-3.5">
                                    {footer}
                                </footer>
                            ) : null}
                        </>
                    )}
                </AriaDialog>
            </AriaModal>
        </AriaModalOverlay>
    );
}
