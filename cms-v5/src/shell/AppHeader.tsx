import { useMemo, type RefObject } from "react";
import { cmsAsset } from "@/utils/asset";
import { Bell01, ChevronDown, Menu02, Moon01, SearchLg, Sun } from "@untitledui/icons";
import { Button as AriaButton } from "react-aria-components";
import { Link } from "react-router";
import { Avatar } from "@/components/base/avatar/avatar";
import { Tooltip } from "@/components/base/tooltip/tooltip";
import { useCmsStore } from "@/data/store";
import { useBreakpoint } from "@/hooks/use-breakpoint";
import { cx } from "@/utils/cx";
import { AccountMenu } from "./AccountMenu";
import { NotificationPopover } from "./NotificationPopover";

export interface AppHeaderProps {
    sidebarExpanded: boolean;
    onToggleSidebar: () => void;
    onOpenCommandMenu: () => void;
    searchTriggerRef: RefObject<HTMLButtonElement | null>;
}

function getShortcutChipLabel(): string {
    if (typeof navigator !== "undefined" && /Mac|iPhone|iPad/i.test(navigator.platform || navigator.userAgent)) {
        return "⌘K";
    }
    return "Ctrl K";
}

export function AppHeader({ sidebarExpanded, onToggleSidebar, onOpenCommandMenu, searchTriggerRef }: AppHeaderProps) {
    const isDesktopLg = useBreakpoint("lg");
    const { currentAdmin, notifications, darkMode, toggleDarkMode } = useCmsStore();
    const unreadCount = notifications.filter((n) => n.unread).length;
    const shortcutLabel = useMemo(() => getShortcutChipLabel(), []);
    const toggleAriaLabel = !isDesktopLg
        ? sidebarExpanded
            ? "Đóng menu"
            : "Mở menu"
        : sidebarExpanded
          ? "Thu gọn thanh điều hướng"
          : "Mở rộng thanh điều hướng";

    const themeLabel = darkMode
        ? "Chuyển sang giao diện sáng (bản mẫu)"
        : "Chuyển sang giao diện tối (bản mẫu)";

    return (
        <header className="sticky top-0 z-30 flex h-[64px] w-full shrink-0 items-center border-b border-secondary bg-[var(--mdv-header-bg)] px-4 lg:h-[76px] lg:px-6">
            {/* Left cluster: Sidebar toggle + Desktop search trigger (or Mobile/Tablet mark) */}
            <div className="flex items-center gap-3 lg:gap-4">
                <button
                    type="button"
                    aria-expanded={sidebarExpanded}
                    aria-controls="app-sidebar"
                    aria-label={toggleAriaLabel}
                    onClick={onToggleSidebar}
                    className="flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-lg bg-[var(--mdv-header-control-bg)] text-tertiary ring-1 ring-secondary transition duration-100 ease-linear ring-inset hover:bg-primary_hover hover:text-secondary active:bg-[var(--mdv-surface-pressed)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand lg:size-11"
                >
                    <Menu02 className="size-5" aria-hidden="true" />
                </button>

                {/* Tablet & mobile compact brand */}
                <Link
                    to="/dashboard"
                    className="flex items-center gap-2 rounded-lg focus-visible:outline-2 focus-visible:outline-brand lg:hidden"
                >
                    <img src={cmsAsset("/media/minh-duc-mark.png")} alt="Minh Đức CMS" className="size-7 shrink-0 object-contain" />
                    <span className="hidden text-[14px] leading-[20px] font-semibold text-primary md:inline">
                        Minh Đức CMS
                    </span>
                </Link>

                {/* Desktop TailAdmin-inspired wide search trigger */}
                <button
                    ref={searchTriggerRef}
                    type="button"
                    aria-haspopup="dialog"
                    aria-label={`Tìm kiếm hoặc nhập lệnh (${shortcutLabel})`}
                    onClick={onOpenCommandMenu}
                    className="hidden h-11 cursor-pointer items-center rounded-lg bg-[var(--mdv-header-control-bg)] pr-2 pl-[14px] shadow-xs ring-1 ring-secondary transition duration-100 ease-linear ring-inset hover:ring-primary active:bg-[var(--mdv-surface-pressed)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand lg:flex lg:w-[320px] xl:w-[400px] 2xl:w-[440px]"
                >
                    <SearchLg className="size-5 shrink-0 text-tertiary" aria-hidden="true" />
                    <span className="ml-3 flex-1 truncate text-left text-[14px] leading-[20px] font-normal text-placeholder">
                        Tìm kiếm hoặc nhập lệnh…
                    </span>
                    <kbd className="inline-flex h-6 shrink-0 items-center rounded-[6px] bg-secondary px-2 font-sans text-[12px] leading-[16px] font-medium text-tertiary ring-1 ring-secondary ring-inset">
                        {shortcutLabel}
                    </kbd>
                </button>
            </div>

            {/* Intentionally empty center */}
            <div className="flex-1" />

            {/* Right cluster: Mobile search, Theme toggle, Notifications bell, Account menu */}
            <div className="flex items-center gap-2 lg:gap-3">
                {/* Mobile/Tablet search icon button */}
                <button
                    type="button"
                    aria-haspopup="dialog"
                    aria-label="Tìm kiếm hoặc nhập lệnh"
                    onClick={onOpenCommandMenu}
                    className="flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-full bg-[var(--mdv-header-control-bg)] text-tertiary ring-1 ring-secondary transition duration-100 ease-linear ring-inset hover:bg-primary_hover hover:text-secondary active:bg-[var(--mdv-surface-pressed)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand lg:hidden"
                >
                    <SearchLg className="size-[18px]" aria-hidden="true" />
                </button>

                {/* Theme button (prototype-only, moves into AccountMenu on <1024px) */}
                <div className="hidden lg:block">
                    <Tooltip title={themeLabel} placement="bottom" offset={8}>
                        <AriaButton
                            data-testid="header-theme-toggle"
                            aria-label={themeLabel}
                            aria-pressed={darkMode}
                            onPress={toggleDarkMode}
                            className="flex size-10 cursor-pointer items-center justify-center rounded-full bg-[var(--mdv-header-control-bg)] text-tertiary ring-1 ring-secondary transition duration-100 ease-linear ring-inset hover:bg-primary_hover hover:text-secondary pressed:bg-[var(--mdv-surface-pressed)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand lg:size-11"
                        >
                            {darkMode ? <Sun className="size-5" aria-hidden="true" /> : <Moon01 className="size-5" aria-hidden="true" />}
                        </AriaButton>
                    </Tooltip>
                </div>

                {/* Notifications button (circular with 8px red dot on top-right edge, NO ping) */}
                <NotificationPopover
                    trigger={
                        <AriaButton
                            aria-label={unreadCount > 0 ? `Thông báo, ${unreadCount} chưa đọc` : "Thông báo"}
                            className="relative flex size-10 cursor-pointer items-center justify-center rounded-full bg-[var(--mdv-header-control-bg)] text-tertiary ring-1 ring-secondary transition duration-100 ease-linear ring-inset hover:bg-primary_hover hover:text-secondary pressed:bg-[var(--mdv-surface-pressed)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand lg:size-11"
                        >
                            <Bell01 className="size-5" aria-hidden="true" />
                            {unreadCount > 0 ? (
                                <span
                                    aria-hidden="true"
                                    className="absolute top-[1px] right-[1px] size-2 rounded-full bg-accent-500 ring-2 ring-[var(--mdv-header-control-bg)] lg:top-[2px] lg:right-[2px]"
                                />
                            ) : null}
                        </AriaButton>
                    }
                />

                {/* Account dropdown trigger */}
                <div className="lg:ml-1">
                    <AccountMenu
                        trigger={
                            <AriaButton
                                aria-label="Tài khoản Thảo Vy"
                                className="flex cursor-pointer items-center rounded-full p-[2px] transition duration-100 ease-linear hover:bg-primary_hover pressed:bg-[var(--mdv-surface-pressed)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand lg:pr-1.5"
                            >
                                <Avatar
                                    size="md"
                                    initials={currentAdmin.initials}
                                    alt={currentAdmin.name}
                                    contentClassName="bg-brand-primary outline-utility-brand-200"
                                    className="size-8 md:size-9 lg:size-10 [&_span]:text-[13px] [&_span]:text-brand-secondary lg:[&_span]:text-[14px]"
                                />
                                <span className={cx("ml-3 hidden text-[14px] leading-[20px] font-medium text-secondary min-[1101px]:inline")}>
                                    {currentAdmin.name}
                                </span>
                                <ChevronDown className="ml-1 hidden size-4 text-tertiary lg:block" aria-hidden="true" />
                            </AriaButton>
                        }
                    />
                </div>
            </div>
        </header>
    );
}
