import type { FC, ReactNode } from "react";
import { CloseButton } from "@/components/base/buttons/close-button";
import { Dialog, Modal, ModalOverlay } from "@/components/application/modals/modal";
import { FeaturedIcon } from "@/components/foundations/featured-icon/featured-icon";
import { cx } from "@/utils/cx";

export interface MdvModalProps {
    isOpen: boolean;
    onOpenChange: (open: boolean) => void;
    size?: "sm" | "md" | "lg";
    role?: "dialog" | "alertdialog";
    title: string;
    subtitle?: ReactNode;
    icon?: FC<{ className?: string }>;
    iconColor?: "brand" | "gray" | "error" | "warning" | "success";
    children: ReactNode;
    footer?: ReactNode;
    className?: string;
    bodyClassName?: string;
}

const SIZE_CLASSES: Record<"sm" | "md" | "lg", string> = {
    sm: "max-w-[440px]",
    md: "max-w-[560px]",
    lg: "max-w-[960px] max-md:h-dvh max-md:max-h-dvh max-md:rounded-none",
};

export function MdvModal({
    isOpen,
    onOpenChange,
    size = "md",
    role = "dialog",
    title,
    subtitle,
    icon,
    iconColor = "brand",
    children,
    footer,
    className,
    bodyClassName,
}: MdvModalProps) {
    return (
        <ModalOverlay isOpen={isOpen} onOpenChange={onOpenChange} isDismissable>
            <Modal className={cx(SIZE_CLASSES[size], "overflow-hidden rounded-2xl bg-[var(--mdv-surface-elevated)] shadow-xl ring-1 ring-secondary", className)}>
                <Dialog role={role} aria-label={title} className="flex max-h-[inherit] flex-col">
                    {({ close }) => (
                        <>
                            <div className="relative flex items-start gap-4 border-b border-secondary px-6 py-5">
                                {icon ? <FeaturedIcon icon={icon} color={iconColor} theme="light" size="md" className="shrink-0" /> : null}
                                <div className="min-w-0 flex-1 pr-8">
                                    <h2 className="text-[18px] leading-[26px] font-semibold text-primary">{title}</h2>
                                    {subtitle ? <p className="mt-1 text-[14px] leading-[20px] text-tertiary">{subtitle}</p> : null}
                                </div>
                                <CloseButton
                                    size="sm"
                                    aria-label="Đóng hộp thoại"
                                    className="absolute top-4 right-4"
                                    onClick={() => close()}
                                />
                            </div>
                            <div className={cx("flex-1 overflow-y-auto px-6 py-5", bodyClassName)}>{children}</div>
                            {footer ? (
                                <div className="flex flex-wrap items-center justify-end gap-3 border-t border-secondary bg-[var(--mdv-surface-subtle)] px-6 py-4">
                                    {footer}
                                </div>
                            ) : null}
                        </>
                    )}
                </Dialog>
            </Modal>
        </ModalOverlay>
    );
}
