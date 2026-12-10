import { ArrowRight } from "@untitledui/icons";
import { Link } from "react-router";
import { Badge } from "@/components/base/badges/badges";
import { Card, CardBody, CardHeader, DuplicateHoldBadge, FormBadge, StatusBadge } from "@/components/mdv";
import type { WorkQueueItem } from "@/data/selectors";

export interface WorkQueueCardProps {
    items: WorkQueueItem[];
    openCount: number;
}

export function WorkQueueCard({ items, openCount }: WorkQueueCardProps) {
    return (
        <Card className="flex flex-col overflow-hidden">
            <CardHeader
                compact
                title="Hàng đợi cần xử lý"
                subtitle={`Ưu tiên giữ trùng F03, chưa phân công và tồn đọng lâu nhất (${openCount} đang mở)`}
                actions={
                    <Link
                        to="/leads"
                        className="inline-flex items-center gap-1.5 rounded-md text-[13px] leading-[18px] font-semibold text-brand-secondary transition hover:text-brand-secondary_hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand md:text-[14px]"
                    >
                        <span>Mở hộp thư</span>
                        <ArrowRight className="size-4" aria-hidden="true" />
                    </Link>
                }
            />

            {items.length === 0 ? (
                <CardBody>
                    <p className="text-[14px] leading-[20px] text-tertiary">
                        Hiện không có hồ sơ mở trong hàng đợi cần xử lý.
                    </p>
                </CardBody>
            ) : (
                <ul className="divide-y divide-[var(--mdv-border-subtle)]" aria-label="Danh sách hồ sơ ưu tiên xử lý">
                    {items.map((item) => {
                        const { lead } = item;
                        return (
                            <li
                                key={lead.id}
                                className="flex flex-col gap-1.5 px-4 py-1.5 transition duration-100 ease-linear hover:bg-primary_hover sm:flex-row sm:items-center sm:justify-between md:px-5"
                            >
                                <div className="min-w-0 flex-1">
                                    <div className="flex flex-wrap items-center gap-1.5">
                                        <span className="font-mono-code text-[13px] leading-[19px] font-medium whitespace-nowrap text-primary">
                                            {lead.referenceCode}
                                        </span>
                                        <FormBadge formCode={lead.formCode} />
                                        {item.priorityKind === "DUPLICATE" ? <DuplicateHoldBadge /> : null}
                                        <StatusBadge formCode={lead.formCode} status={lead.status} />
                                        {item.priorityKind === "UNASSIGNED" ? (
                                            <Badge type="pill-color" size="sm" color="gray">
                                                Chưa phân công
                                            </Badge>
                                        ) : null}
                                    </div>
                                    <p
                                        className="mt-0.5 truncate text-[13px] leading-[19px] text-tertiary"
                                        title={`${lead.contactName} · ${lead.company}`}
                                    >
                                        <span className="font-medium text-secondary">{lead.contactName}</span>
                                        <span> · {lead.company}</span>
                                    </p>
                                </div>

                                <div className="flex shrink-0 items-center justify-between gap-3 sm:justify-end">
                                    <span className="tabular text-[12px] leading-[18px] whitespace-nowrap text-tertiary">
                                        Chờ {item.waitingLabel}
                                    </span>
                                    <Link
                                        to={item.targetRoute}
                                        className="inline-flex h-8 items-center justify-center rounded-lg bg-[var(--mdv-surface-elevated)] px-3 text-[13px] leading-[18px] font-semibold whitespace-nowrap text-secondary shadow-xs-skeuomorphic ring-1 ring-primary ring-inset transition duration-100 ease-linear hover:bg-primary_hover hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
                                    >
                                        {item.actionLabel}
                                    </Link>
                                </div>
                            </li>
                        );
                    })}
                </ul>
            )}
        </Card>
    );
}
