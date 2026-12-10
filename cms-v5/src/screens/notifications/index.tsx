import { useMemo, useState } from "react";
import { AlertTriangle, Bell01, CheckDone01, Clock, Copy03, Inbox01, Shield01 } from "@untitledui/icons";
import { useNavigate } from "react-router";
import { EmptyState } from "@/components/application/empty-state/empty-state";
import { Tabs } from "@/components/application/tabs/tabs";
import { Badge } from "@/components/base/badges/badges";
import { Button } from "@/components/base/buttons/button";
import { FeaturedIcon } from "@/components/foundations/featured-icon/featured-icon";
import { Card, CardBody, PageStateGate, mdvToast } from "@/components/mdv";
import type { NotificationItem } from "@/data/fixture";
import { useCmsStore } from "@/data/store";
import { PageHeader } from "@/shell";

type NotifTab = "all" | "unread";

function getNotifVisual(type: NotificationItem["type"]) {
    switch (type) {
        case "LEAD_NEW":
            return { icon: Inbox01, color: "brand" as const, tag: "Hồ sơ mới" };
        case "DUPLICATE_PENDING":
            return { icon: Copy03, color: "warning" as const, tag: "Cảnh báo trùng" };
        case "EXPORT_BLOCK":
            return { icon: AlertTriangle, color: "error" as const, tag: "Giữ xuất" };
        case "JOB_EXPIRY":
            return { icon: Clock, color: "warning" as const, tag: "Sắp hết hạn" };
        default:
            return { icon: Shield01, color: "gray" as const, tag: "Bảo mật" };
    }
}

export function NotificationsScreen() {
    const navigate = useNavigate();
    const { notifications, markNotificationRead, markAllNotificationsRead } = useCmsStore();
    const [tab, setTab] = useState<NotifTab>("all");

    const unreadCount = useMemo(() => notifications.filter((n) => n.unread).length, [notifications]);
    const filtered = useMemo(
        () => (tab === "unread" ? notifications.filter((n) => n.unread) : notifications),
        [notifications, tab],
    );

    const groups = useMemo(() => {
        const order: Array<NotificationItem["timeGroup"]> = ["Hôm nay", "Hôm qua"];
        return order
            .map((day) => ({
                day,
                items: filtered.filter((item) => item.timeGroup === day),
            }))
            .filter((group) => group.items.length > 0);
    }, [filtered]);

    const handleMarkAll = () => {
        markAllNotificationsRead();
        mdvToast.success("Đã đánh dấu tất cả thông báo là đã đọc");
    };

    return (
        <div>
            <Tabs selectedKey={tab} onSelectionChange={(k) => setTab(String(k) as NotifTab)}>
                <PageHeader
                    title="Thông báo"
                    subtitle="Trung tâm cảnh báo hồ sơ và vận hành nội dung (chỉ hiển thị mã tham chiếu, không chứa PII)"
                    actions={
                        <Button
                            color="secondary"
                            size="md"
                            iconLeading={CheckDone01}
                            isDisabled={unreadCount === 0}
                            onClick={handleMarkAll}
                        >
                            Đánh dấu tất cả đã đọc
                        </Button>
                    }
                    tabs={
                        <Tabs.List type="underline" size="sm">
                            <Tabs.Item id="all" badge={notifications.length}>
                                Tất cả
                            </Tabs.Item>
                            <Tabs.Item id="unread" badge={unreadCount > 0 ? unreadCount : undefined}>
                                Chưa đọc
                            </Tabs.Item>
                        </Tabs.List>
                    }
                />

                <Tabs.Panel id={tab} className="outline-none">
                    <PageStateGate kind="table">
                {groups.length === 0 ? (
                    <Card>
                        <CardBody className="py-12">
                            <EmptyState size="md">
                                <EmptyState.Header pattern="grid" patternSize="md">
                                    <EmptyState.FeaturedIcon icon={Bell01} color="gray" theme="light" />
                                </EmptyState.Header>
                                <EmptyState.Content>
                                    <EmptyState.Title>Không có thông báo chưa đọc</EmptyState.Title>
                                    <EmptyState.Description>
                                        Tất cả cảnh báo hồ sơ trùng lặp, tin sắp hết hạn và bảo mật đã được xem qua.
                                    </EmptyState.Description>
                                </EmptyState.Content>
                                <EmptyState.Footer>
                                    <Button color="secondary" size="md" onClick={() => setTab("all")}>
                                        Xem tất cả thông báo
                                    </Button>
                                </EmptyState.Footer>
                            </EmptyState>
                        </CardBody>
                    </Card>
                ) : (
                    <div className="flex flex-col gap-6">
                        {groups.map((group) => (
                            <section key={group.day} aria-label={group.day} className="flex flex-col gap-2">
                                <h2 className="px-1 text-[12px] leading-[18px] font-medium text-tertiary">
                                    {group.day}
                                </h2>
                                <Card className="overflow-hidden">
                                    <ul className="divide-y divide-secondary">
                                        {group.items.map((item) => {
                                            const vis = getNotifVisual(item.type);
                                            return (
                                                <li key={item.id}>
                                                    <button
                                                        type="button"
                                                        onClick={() => {
                                                            markNotificationRead(item.id);
                                                            navigate(item.targetRoute);
                                                        }}
                                                        className="flex min-h-[72px] w-full cursor-pointer items-start gap-4 px-4 py-4 text-left transition duration-100 ease-linear hover:bg-primary_hover focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand md:px-6"
                                                    >
                                                        <FeaturedIcon
                                                            icon={vis.icon}
                                                            color={vis.color}
                                                            theme="light"
                                                            size="md"
                                                            className="mt-0.5 shrink-0"
                                                        />
                                                        <div className="min-w-0 flex-1">
                                                            <div className="flex flex-wrap items-center gap-2">
                                                                <p className="text-[14px] leading-[20px] font-medium text-primary">
                                                                    {item.title}
                                                                </p>
                                                                <Badge type="pill-color" size="sm" color="gray">
                                                                    {vis.tag}
                                                                </Badge>
                                                            </div>
                                                            <p className="tabular mt-1 text-[13px] leading-[18px] text-tertiary">
                                                                {item.meta}
                                                            </p>
                                                        </div>
                                                        <div className="flex shrink-0 items-center gap-3 self-center">
                                                            <span className="hidden text-[13px] leading-[18px] font-medium text-brand-secondary sm:inline">
                                                                Mở chi tiết
                                                            </span>
                                                            {item.unread ? (
                                                                <span
                                                                    aria-label="Chưa đọc"
                                                                    className="size-2 shrink-0 rounded-full bg-brand-solid"
                                                                />
                                                            ) : null}
                                                        </div>
                                                    </button>
                                                </li>
                                            );
                                        })}
                                    </ul>
                                </Card>
                            </section>
                        ))}
                    </div>
                )}
            </PageStateGate>
                </Tabs.Panel>
            </Tabs>
        </div>
    );
}
