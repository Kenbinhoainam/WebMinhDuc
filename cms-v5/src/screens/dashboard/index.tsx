import { useMemo, useState } from "react";
import { ArrowRight, Briefcase01, Clock, Download01, File06, Inbox01 } from "@untitledui/icons";
import { Link, useNavigate } from "react-router";
import { ButtonGroup, ButtonGroupItem } from "@/components/base/button-group/button-group";
import { Button } from "@/components/base/buttons/button";
import {
    BarList,
    Card,
    CardBody,
    CardHeader,
    MetricCard,
    PageStateGate,
} from "@/components/mdv";
import type { FormCode } from "@/data/lifecycles";
import {
    computeDashboardSummary,
    computeWorkQueue,
    getPeriodLabel,
    type DashboardPeriod,
} from "@/data/selectors";
import { useCmsStore } from "@/data/store";
import { PageHeader } from "@/shell";
import { OperationsStack } from "./OperationsStack";
import { WeeklyIntakeChart } from "./WeeklyIntakeChart";
import { WorkQueueCard } from "./WorkQueueCard";

export function DashboardScreen() {
    const navigate = useNavigate();
    const { leads, jobs, articles, clock, clockOffsetDays, historicalLedger } = useCmsStore();

    const [period, setPeriod] = useState<DashboardPeriod>("30d");
    const [formFilter, setFormFilter] = useState<FormCode | "ALL">("ALL");

    const summary = useMemo(
        () =>
            computeDashboardSummary(leads, jobs, articles, period, {
                historicalLedger,
                referenceDateIso: clock.todayIso(),
            }),
        [leads, jobs, articles, period, historicalLedger, clock],
    );

    const workQueue = useMemo(() => computeWorkQueue(leads, 6), [leads]);

    const distributionItems = useMemo(
        () =>
            summary.distribution.map((row) => ({
                key: row.formCode,
                label: row.label,
                count: row.count,
                pct: row.pct,
                to: `/leads?form=${row.formCode}`,
            })),
        [summary.distribution],
    );

    const totalDistributionCount = useMemo(
        () => summary.distribution.reduce((sum, row) => sum + row.count, 0),
        [summary.distribution],
    );

    const totalDistributionPct = useMemo(
        () => summary.distribution.reduce((sum, row) => sum + row.pct, 0),
        [summary.distribution],
    );

    const growthValue = `${summary.growthPct > 0 ? "+" : ""}${summary.growthPct}%`;
    const periodLabel = getPeriodLabel(period);

    return (
        <div>
            <PageHeader
                title="Bảng điều khiển"
                subtitle={
                    clockOffsetDays === 0
                        ? "Tổng quan vận hành nhân lực, hồ sơ ứng tuyển và xuất bản nội dung (bản mẫu tổng hợp)"
                        : `Tổng quan vận hành — Đồng hồ mô phỏng ${clock.todayDisplay()} (+${clockOffsetDays} ngày)`
                }
                className="mb-2.5 md:mb-3"
                actions={
                    <>
                        <ButtonGroup
                            size="sm"
                            aria-label="Chọn khoảng thời gian thống kê"
                            selectedKeys={new Set([period])}
                            disallowEmptySelection
                            onSelectionChange={(keys) => {
                                const selected = Array.from(keys)[0];
                                if (selected === "7d" || selected === "30d" || selected === "90d") {
                                    setPeriod(selected);
                                }
                            }}
                        >
                            <ButtonGroupItem id="7d">7 ngày</ButtonGroupItem>
                            <ButtonGroupItem id="30d">30 ngày</ButtonGroupItem>
                            <ButtonGroupItem id="90d">90 ngày</ButtonGroupItem>
                        </ButtonGroup>

                        <Button
                            color="primary"
                            size="sm"
                            iconLeading={Download01}
                            onClick={() => navigate("/exports")}
                        >
                            Xuất báo cáo
                        </Button>
                    </>
                }
            />

            <PageStateGate kind="dashboard">
                <div className="flex flex-col gap-3">
                    {/* Row 1: KPI Strip (2x2 on mobile for compact access to Work Queue, 4x1 on lg+) */}
                    <section
                        aria-label="Chỉ số vận hành chính"
                        className="order-1 grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4"
                    >
                        <MetricCard
                            label={`Hồ sơ (${periodLabel})`}
                            value={summary.totalLeads}
                            to="/leads"
                            actionSlot={<Inbox01 className="size-4 text-quaternary" aria-hidden="true" />}
                            delta={{
                                value: growthValue,
                                direction: summary.growthPct >= 0 ? "up" : "down",
                            }}
                            contextText="so với kỳ trước"
                        />

                        <MetricCard
                            label="Đang mở · Hiện tại"
                            value={summary.openCount}
                            to="/leads?status=open"
                            actionSlot={<Clock className="size-4 text-quaternary" aria-hidden="true" />}
                            delta={{
                                value: `${summary.duplicateHoldCount} giữ trùng`,
                                direction: "up",
                                tone: summary.duplicateHoldCount > 0 ? "warning" : "gray",
                                hideIcon: true,
                            }}
                            contextText={`${summary.over48hCount} quá 48 giờ`}
                        />

                        <MetricCard
                            label="Tin tuyển dụng · Hiện tại"
                            value={summary.activeJobsCount}
                            to="/jobs"
                            actionSlot={<Briefcase01 className="size-4 text-quaternary" aria-hidden="true" />}
                            delta={{
                                value: `${summary.expiringJobsCount} sắp hết hạn`,
                                direction: "up",
                                tone: summary.expiringJobsCount > 0 ? "warning" : "gray",
                                hideIcon: true,
                            }}
                            contextText="hạn ≤ 7 ngày"
                        />

                        <MetricCard
                            label="Chờ xuất bản · Hiện tại"
                            value={summary.pendingPublishCount}
                            to="/articles"
                            actionSlot={<File06 className="size-4 text-quaternary" aria-hidden="true" />}
                            delta={{
                                value: `${summary.scheduledTodayCount} hôm nay`,
                                direction: "up",
                                tone: summary.scheduledTodayCount > 0 ? "success" : "gray",
                                hideIcon: true,
                            }}
                            contextText="theo lịch GMT+7"
                        />
                    </section>

                    {/* Row 2 on >=1024px: Equal-height Analytics Pair (8 / 4); on <1024px placed after Work Queue */}
                    <div className="contents lg:order-2 lg:grid lg:grid-cols-12 lg:items-stretch lg:gap-5">
                        <section aria-label="Biểu đồ lưu lượng hồ sơ theo tuần" className="order-3 flex flex-col lg:order-none lg:col-span-8">
                            <WeeklyIntakeChart
                                leads={leads}
                                period={period}
                                formFilter={formFilter}
                                onFormFilterChange={setFormFilter}
                                historicalLedger={historicalLedger}
                                referenceDateIso={clock.todayIso()}
                                className="flex h-full flex-col"
                            />
                        </section>

                        <section aria-label="Nguồn hồ sơ theo biểu mẫu" className="order-4 flex flex-col lg:order-none lg:col-span-4">
                            <Card className="flex h-full flex-col overflow-hidden">
                                <CardHeader
                                    compact
                                    title="Nguồn hồ sơ theo biểu mẫu"
                                    subtitle={`Phân bổ ${periodLabel} · ${totalDistributionCount} hồ sơ`}
                                />
                                <CardBody className="flex-1 py-2 md:px-5 md:py-2.5">
                                    <BarList compact items={distributionItems} />
                                </CardBody>
                                <div className="flex items-center justify-between gap-3 border-t border-secondary px-4 py-2 md:px-5">
                                    <span className="text-[12px] leading-[18px] text-tertiary">
                                        Tổng:{" "}
                                        <span className="tabular font-medium text-primary">
                                            {totalDistributionCount} ({totalDistributionPct}%)
                                        </span>
                                    </span>
                                    <Link
                                        to="/reports"
                                        className="inline-flex items-center gap-1.5 rounded-md text-[13px] leading-[18px] font-semibold text-brand-secondary transition hover:text-brand-secondary_hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
                                    >
                                        <span>Xem báo cáo</span>
                                        <ArrowRight className="size-3.5" aria-hidden="true" />
                                    </Link>
                                </div>
                            </Card>
                        </section>
                    </div>

                    {/* Row 3 on >=1024px: Work Queue + Operations Stack (8 / 4); on <1024px Work Queue comes right after KPIs */}
                    <div className="contents lg:order-3 lg:grid lg:grid-cols-12 lg:items-start lg:gap-5">
                        <section aria-label="Hàng đợi cần xử lý" className="order-2 lg:order-none lg:col-span-8">
                            <WorkQueueCard items={workQueue} openCount={summary.openCount} />
                        </section>

                        <section aria-label="Tác vụ vận hành và kết nối" className="order-5 lg:order-none lg:col-span-4">
                            <OperationsStack jobs={jobs} articles={articles} />
                        </section>
                    </div>
                </div>
            </PageStateGate>
        </div>
    );
}
