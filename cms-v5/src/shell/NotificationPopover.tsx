import { cloneElement, isValidElement, useState, type ReactElement, type ReactNode } from "react";
import { AlertTriangle, Bell01, Clock, Copy03, Inbox01, Shield01 } from "@untitledui/icons";
import { Dialog, DialogTrigger, Popover } from "react-aria-components";
import { useNavigate } from "react-router";
import { Tabs } from "@/components/application/tabs/tabs";
import { Button } from "@/components/base/buttons/button";
import { FeaturedIcon } from "@/components/foundations/featured-icon/featured-icon";
import { MdvDrawer } from "@/components/mdv";
import type { NotificationItem } from "@/data/fixture";
import { useCmsStore } from "@/data/store";
import { useBreakpoint } from "@/hooks/use-breakpoint";
import { cx } from "@/utils/cx";

function getNotifVisual(type: NotificationItem["type"]) {
    switch (type) {
        case "LEAD_NEW":
            return { icon: Inbox01, color: "brand" as const };
        case "DUPLICATE_PENDING":
            return { icon: Copy03, color: "warning" as const };
        case "EXPORT_BLOCK":
            return { icon: AlertTriangle, color: "error" as const };
        case "JOB_EXPIRY":
            return { icon: Clock, color: "warning" as const };
        default:
            return { icon: Shield01, color: "gray" as const };
    }
}

export function NotificationPopover({ trigger }: { trigger: ReactNode }) {
    const navigate = useNavigate();
    const isDesktop = useBreakpoint("md");
    const { notifications, markNotificationRead, markAllNotificationsRead } = useCmsStore();
    const [tab, setTab] = useState<"all" | "unread">("all");
    const [mobileOpen, setMobileOpen] = useState(false);

    const unreadCount = notifications.filter((n) => n.unread).length;
    const filtered = tab === "unread" ? notifications.filter((n) => n.unread) : notifications;

    const renderBody = (closePopover: () => void, includeHeader = true) => (
        <div className="flex flex-col">
            {includeHeader ? (
                <div className="flex h-14 items-center justify-between px-4">
                    <h2 className="text-[16px] leading-[24px] font-semibold text-primary">Thông báo</h2>
                    <Button color="link-color" size="sm" onClick={markAllNotificationsRead} isDisabled={unreadCount === 0}>
                        Đánh dấu tất cả đã đọc
                    </Button>
                </div>
            ) : null}

            <Tabs selectedKey={tab} onSelectionChange={(k) => setTab(k as "all" | "unread")}>
                <div className="border-b border-secondary px-4">
                    <Tabs.List type="underline" size="sm">
                        <Tabs.Item id="all">Tất cả</Tabs.Item>
                        <Tabs.Item id="unread" badge={unreadCount}>
                            Chưa đọc
                        </Tabs.Item>
                    </Tabs.List>
                </div>

                <Tabs.Panel id={tab} className="outline-none">
                    <div className={cx("divide-y divide-[var(--mdv-border-subtle)] overflow-y-auto", includeHeader && "max-h-[420px]")}>
                        {filtered.length === 0 ? (
                            <div className="flex flex-col items-center gap-2 px-4 py-10 text-center">
                                <FeaturedIcon icon={Bell01} color="gray" theme="light" size="md" />
                                <p className="text-[14px] font-medium text-primary">Không có thông báo chưa đọc</p>
                            </div>
                        ) : (
                            filtered.map((item) => {
                                const vis = getNotifVisual(item.type);
                                return (
                                    <button
                                        key={item.id}
                                        type="button"
                                        onClick={() => {
                                            markNotificationRead(item.id);
                                            closePopover();
                                            navigate(item.targetRoute);
                                        }}
                                        className={cx(
                                            "flex min-h-[72px] w-full cursor-pointer items-start gap-3 px-4 py-3 text-left transition hover:bg-primary_hover focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand",
                                        )}
                                    >
                                        <FeaturedIcon icon={vis.icon} color={vis.color} theme="light" size="sm" className="mt-0.5 shrink-0" />
                                        <div className="min-w-0 flex-1">
                                            <p className="line-clamp-2 text-[14px] leading-[20px] font-medium text-primary">
                                                {item.title}
                                            </p>
                                            <p className="tabular mt-0.5 truncate text-[12px] leading-[18px] text-tertiary">
                                                {item.meta}
                                            </p>
                                        </div>
                                        {item.unread ? (
                                            <span aria-label="Chưa đọc" className="mt-2 size-2 shrink-0 rounded-full bg-brand-solid" />
                                        ) : null}
                                    </button>
                                );
                            })
                        )}
                    </div>
                </Tabs.Panel>
            </Tabs>

            <div className="flex h-12 items-center justify-center border-t border-secondary px-4">
                <Button
                    color="link-color"
                    size="sm"
                    onClick={() => {
                        closePopover();
                        navigate("/notifications");
                    }}
                >
                    Xem tất cả thông báo
                </Button>
            </div>
        </div>
    );

    if (!isDesktop) {
        const mobileTrigger = isValidElement(trigger)
            ? cloneElement(trigger as ReactElement<Record<string, unknown>>, {
                  onPress: () => setMobileOpen(true),
                  onClick: () => setMobileOpen(true),
                  "aria-expanded": mobileOpen,
                  "aria-haspopup": "dialog",
              })
            : (
                  <div
                      onClick={(e) => {
                          const target = (e.target as HTMLElement).closest("button");
                          if (target) setMobileOpen(true);
                      }}
                  >
                      {trigger}
                  </div>
              );

        return (
            <>
                {mobileTrigger}
                <MdvDrawer
                    isOpen={mobileOpen}
                    onOpenChange={setMobileOpen}
                    title="Thông báo"
                    width={400}
                    noBodyPadding
                    headerActions={
                        <Button color="link-color" size="sm" onClick={markAllNotificationsRead} isDisabled={unreadCount === 0}>
                            Đã đọc tất cả
                        </Button>
                    }
                >
                    {renderBody(() => setMobileOpen(false), false)}
                </MdvDrawer>
            </>
        );
    }

    return (
        <DialogTrigger>
            {trigger}
            <Popover
                placement="bottom end"
                offset={8}
                className="z-60 w-[400px] max-w-[calc(100vw-24px)] overflow-hidden rounded-xl bg-[var(--mdv-surface-elevated)] shadow-lg ring-1 ring-secondary outline-hidden"
            >
                <Dialog aria-label="Thông báo" className="max-h-[min(560px,80vh)] outline-hidden">
                    {({ close }) => renderBody(close)}
                </Dialog>
            </Popover>
        </DialogTrigger>
    );
}
