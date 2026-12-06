import { useEffect, useMemo, useRef } from "react";
import { cmsAsset } from "@/utils/asset";
import { publicRootUrl, readReturnLocaleFromLocation } from "@/utils/publicUrls";
import { XClose } from "@untitledui/icons";
import { Link, useLocation } from "react-router";
import { Badge } from "@/components/base/badges/badges";
import { Tooltip } from "@/components/base/tooltip/tooltip";
import { getStatusMeta } from "@/data/lifecycles";
import { getEffectiveDaysUntilExpiry } from "@/data/selectors";
import { useCmsStore } from "@/data/store";
import { cx } from "@/utils/cx";
import { isNavItemActive, NAV_GROUPS, type NavItemConfig } from "./nav-config";

export interface AppSidebarProps {
    collapsed: boolean;
    mobileMode?: boolean;
    onNavigate?: () => void;
    onCloseMobile?: () => void;
}

export function AppSidebar({ collapsed, mobileMode = false, onNavigate, onCloseMobile }: AppSidebarProps) {
    const location = useLocation();
    const { notifications, articles, leads, duplicateGroups, jobs, clock } = useCmsStore();
    const activeItemRef = useRef<HTMLAnchorElement | null>(null);
    const todayIso = clock.todayIso();

    const counts = useMemo<Record<NonNullable<NavItemConfig["badgeKind"]>, number>>(() => {
        return {
            unreadNotifications: notifications.filter((n) => n.unread).length,
            pendingArticles: articles.filter(
                (a) => a.status === "IN_REVIEW" || a.status === "APPROVED" || a.status === "SCHEDULED",
            ).length,
            openLeads: leads.filter((l) => !l.erasedAt && getStatusMeta(l.formCode, l.status).isOpen).length,
            pendingDuplicates: duplicateGroups.filter((g) => g.reviewStatus === "PENDING_REVIEW").length,
            expiringJobs: jobs.filter((j) => {
                if (j.status !== "ACTIVE") return false;
                const d = getEffectiveDaysUntilExpiry(j, todayIso);
                return d >= 0 && d <= 7;
            }).length,
        };
    }, [notifications, articles, leads, duplicateGroups, jobs, todayIso]);

    useEffect(() => {
        activeItemRef.current?.scrollIntoView({ block: "nearest" });
    }, [location.pathname]);

    const isRail = collapsed && !mobileMode;

    return (
        <aside
            id={mobileMode ? undefined : "app-sidebar"}
            aria-label="Thanh điều hướng"
            className={cx(
                "flex h-full flex-col bg-[var(--mdv-sidebar-bg)]",
                !mobileMode && "border-r border-secondary",
                mobileMode ? "w-full" : isRail ? "w-[68px]" : "w-[272px]",
            )}
        >
            {/* Brand row — exact 76px height aligning bottom border with AppHeader */}
            <div
                className={cx(
                    "flex h-[76px] shrink-0 items-center border-b border-secondary",
                    isRail ? "justify-center px-2" : "justify-between px-5",
                )}
            >
                <Link
                    to="/dashboard"
                    onClick={onNavigate}
                    className={cx(
                        "flex min-w-0 items-center gap-3 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand",
                        isRail && "justify-center",
                    )}
                >
                    <img
                        src={cmsAsset("/media/minh-duc-mark.png")}
                        alt="Minh Đức Vina"
                        className="size-8 shrink-0 object-contain"
                    />
                    {!isRail ? (
                        <div className="min-w-0">
                            <p className="truncate text-[14px] leading-[20px] font-semibold text-primary">
                                Minh Đức CMS
                            </p>
                            <p className="truncate text-[12px] leading-[18px] text-tertiary">
                                Vận hành nội dung
                            </p>
                        </div>
                    ) : null}
                </Link>

                {mobileMode && onCloseMobile ? (
                    <button
                        type="button"
                        onClick={onCloseMobile}
                        aria-label="Đóng menu"
                        className="flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-lg text-tertiary hover:bg-primary_hover hover:text-secondary focus-visible:outline-2 focus-visible:outline-brand"
                    >
                        <XClose className="size-5" aria-hidden="true" />
                    </button>
                ) : null}
            </div>

            {/* Scrollable navigation region */}
            <nav
                aria-label="Điều hướng chính"
                className={cx(
                    "flex-1 overflow-y-auto pt-3 pb-3 [scrollbar-gutter:stable]",
                    isRail ? "px-3.5" : "px-4",
                )}
            >
                {NAV_GROUPS.map((group, groupIdx) => (
                    <div key={group.id} className={cx(groupIdx > 0 && (isRail ? "mt-2 border-t border-secondary pt-2" : "mt-3"))}>
                        {group.label && !isRail ? (
                            <p className="px-3 pb-1 text-[12px] leading-[18px] font-medium text-quaternary">
                                {group.label}
                            </p>
                        ) : null}

                        <ul className={cx("flex flex-col", isRail ? "items-center gap-0.5" : "gap-0.5")}>
                            {group.items.map((item) => {
                                const active = isNavItemActive(location.pathname, item);
                                const Icon = item.icon;
                                const badgeVal = item.badgeKind ? counts[item.badgeKind] : 0;

                                if (isRail) {
                                    return (
                                        <li key={item.id}>
                                            <Tooltip title={badgeVal > 0 ? `${item.title} (${badgeVal})` : item.title} placement="right" offset={8} delay={300}>
                                                <Link
                                                    ref={active ? activeItemRef : undefined}
                                                    to={item.to}
                                                    aria-label={item.title}
                                                    aria-current={active ? "page" : undefined}
                                                    onClick={onNavigate}
                                                    className={cx(
                                                        "relative flex size-9 items-center justify-center rounded-[6px] text-tertiary transition duration-100 ease-linear hover:bg-primary_hover hover:text-secondary active:bg-[var(--mdv-surface-pressed)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand",
                                                        active && "mdv-nav-active",
                                                    )}
                                                >
                                                    <Icon className="size-5 shrink-0" aria-hidden="true" />
                                                    {badgeVal > 0 ? (
                                                        <span
                                                            aria-hidden="true"
                                                            className="absolute top-1 right-1 size-1.5 rounded-full bg-brand-solid"
                                                        />
                                                    ) : null}
                                                </Link>
                                            </Tooltip>
                                        </li>
                                    );
                                }

                                return (
                                    <li key={item.id}>
                                        <Link
                                            ref={active ? activeItemRef : undefined}
                                            to={item.to}
                                            aria-current={active ? "page" : undefined}
                                            onClick={onNavigate}
                                            className={cx(
                                                "group flex h-8 items-center justify-between gap-2 rounded-[6px] px-3 py-1.5 text-[14px] leading-[20px] font-medium text-secondary transition duration-100 ease-linear hover:bg-primary_hover hover:text-primary active:bg-[var(--mdv-surface-pressed)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand",
                                                active && "mdv-nav-active",
                                            )}
                                        >
                                            <span className="flex min-w-0 items-center gap-3">
                                                <Icon
                                                    className={cx(
                                                        "size-5 shrink-0 text-tertiary transition group-hover:text-secondary",
                                                        active && "text-fg-brand-primary",
                                                    )}
                                                    aria-hidden="true"
                                                />
                                                <span className="truncate">{item.title}</span>
                                            </span>
                                            {badgeVal > 0 ? (
                                                <Badge
                                                    type="pill-color"
                                                    size="sm"
                                                    color={item.badgeKind === "unreadNotifications" ? "brand" : "gray"}
                                                    className="tabular shrink-0"
                                                >
                                                    {badgeVal}
                                                </Badge>
                                            ) : null}
                                        </Link>
                                    </li>
                                );
                            })}
                        </ul>
                    </div>
                ))}
            </nav>

            {/* Fixed sidebar footer notice (no auth shortcut) */}
            {!isRail ? (
                <div className="shrink-0 space-y-1.5 border-t border-secondary p-4">
                    <p className="text-[12px] leading-[18px] text-tertiary">
                        Dữ liệu minh họa · lưu cục bộ trình duyệt (không kết nối máy chủ / không nhập PII thật)
                    </p>
                    <a
                        href={publicRootUrl(readReturnLocaleFromLocation())}
                        className="inline-flex items-center text-[12px] leading-[18px] font-medium text-brand-secondary hover:underline"
                    >
                        ← Về Website công khai
                    </a>
                </div>
            ) : null}
        </aside>
    );
}
