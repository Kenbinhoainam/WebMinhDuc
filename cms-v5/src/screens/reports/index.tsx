import { useMemo, useState } from "react";
import { Download01 } from "@untitledui/icons";
import { useNavigate } from "react-router";
import {
    Bar,
    BarChart,
    CartesianGrid,
    ResponsiveContainer,
    Tooltip as RechartsTooltip,
    XAxis,
    YAxis,
} from "recharts";
import { Table } from "@/components/application/table/table";
import { ButtonGroup, ButtonGroupItem } from "@/components/base/button-group/button-group";
import { Button } from "@/components/base/buttons/button";
import {
    Card,
    CardBody,
    CardHeader,
    FormBadge,
    MetricCard,
    PageStateGate,
    RowCardList,
    ScopeBadge,
    niceTicks,
} from "@/components/mdv";
import { LOCALE_META } from "@/data/fixture";
import {
    computeAgingBuckets,
    computeFormPeriodBreakdown,
    computeTranslationCoverage,
    getLeadsForPeriod,
    getPeriodCoverageSubtitle,
    getPeriodLabel,
    type DashboardPeriod,
} from "@/data/selectors";
import { useCmsStore } from "@/data/store";
import { PageHeader } from "@/shell";

interface TooltipPayloadEntry {
    name?: string;
    value?: number | string;
    color?: string;
}

interface CustomBarTooltipProps {
    active?: boolean;
    label?: string;
    payload?: TooltipPayloadEntry[];
}

function ReportsBarTooltip({ active, label, payload }: CustomBarTooltipProps) {
    if (!active || !payload || payload.length === 0) return null;

    return (
        <div className="rounded-lg bg-[var(--mdv-surface-elevated)] px-3 py-2.5 text-primary shadow-lg ring-1 ring-secondary">
            <p className="text-[12px] leading-[18px] font-semibold text-primary">{label}</p>
            <div className="mt-1 flex flex-col gap-0.5">
                {payload.map((entry, idx) => (
                    <p key={idx} className="tabular text-[12px] leading-[18px] text-secondary">
                        {entry.name}: {entry.value} hồ sơ
                    </p>
                ))}
            </div>
        </div>
    );
}

export function ReportsScreen() {
    const navigate = useNavigate();
    const { leads, duplicateGroups, articles, exportRuns, historicalLedger, clock } = useCmsStore();
    const [period, setPeriod] = useState<DashboardPeriod>("30d");
    const referenceDateIso = clock.todayIso();

    const activeLeads = useMemo(() => leads.filter((l) => !l.erasedAt), [leads]);
    const periodLeads = useMemo(
        () => getLeadsForPeriod(activeLeads, period, referenceDateIso),
        [activeLeads, period, referenceDateIso],
    );
    const periodBreakdown = useMemo(
        () => computeFormPeriodBreakdown(leads, period, { historicalLedger, referenceDateIso }),
        [leads, period, historicalLedger, referenceDateIso],
    );
    const formBreakdown = periodBreakdown.rows;

    const summary = useMemo(() => {
        const pendingDupCount = duplicateGroups.filter((g) => g.reviewStatus === "PENDING_REVIEW").length;
        const heldF03Count = activeLeads.filter((l) => l.exportHold === "DUPLICATE_REVIEW").length;

        return {
            total: periodBreakdown.total,
            priorTotal: periodBreakdown.priorTotal,
            openCount: periodBreakdown.openCount,
            closedCount: periodBreakdown.closedCount,
            over48hCount: periodBreakdown.over48hCount,
            pendingDupCount,
            heldF03Count,
        };
    }, [periodBreakdown, activeLeads, duplicateGroups]);

    const agingBuckets = useMemo(() => computeAgingBuckets(periodLeads), [periodLeads]);
    const translationCoverage = useMemo(() => computeTranslationCoverage(articles), [articles]);

    const formScale = useMemo(() => {
        const maxVal = Math.max(1, ...formBreakdown.map((r) => r.total));
        return niceTicks(maxVal);
    }, [formBreakdown]);

    const agingScale = useMemo(() => {
        const maxVal = Math.max(1, ...agingBuckets.map((b) => b.count));
        return niceTicks(maxVal);
    }, [agingBuckets]);

    const latestExport = exportRuns[0] ?? null;
    const periodLabel = getPeriodLabel(period);
    const periodCoverage = getPeriodCoverageSubtitle(period, Boolean(historicalLedger), clock.todayIso());
    const totalPct = formBreakdown.reduce((sum, r) => sum + r.pct, 0);

    return (
        <div className="flex flex-col gap-5">
            <PageHeader
                title="Báo cáo"
                subtitle={`Tổng hợp vận hành theo F01–F06 (${periodCoverage}) · dữ liệu minh họa`}
                actions={
                    <>
                        <ButtonGroup
                            size="sm"
                            aria-label="Khoảng thời gian báo cáo"
                            disallowEmptySelection
                            selectedKeys={new Set([period])}
                            onSelectionChange={(keys) => {
                                const first = Array.from(keys)[0];
                                if (first) setPeriod(String(first) as DashboardPeriod);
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
                            Xuất dữ liệu
                        </Button>
                    </>
                }
            />

            <PageStateGate
                kind="dashboard"
                emptyTitle="Chưa có dữ liệu báo cáo"
                emptyDescription="Khôi phục dữ liệu mẫu để tính toán tổng hợp theo biểu mẫu và tồn đọng."
            >
                <div className="flex flex-col gap-5">
                    {/* Summary KPI strip */}
                    <div className="grid grid-cols-2 gap-3.5 lg:grid-cols-4">
                        <MetricCard
                            label={`Tổng hồ sơ (${periodLabel})`}
                            value={summary.total}
                            to="/leads"
                            contextText={`Kỳ trước: ${summary.priorTotal} hồ sơ · 6 luồng`}
                        />
                        <MetricCard
                            label="Hồ sơ đang mở"
                            value={summary.openCount}
                            to="/leads?status=open"
                            contextText={`${summary.closedCount} đã hoàn tất / đóng`}
                        />
                        <MetricCard
                            label="Tồn đọng > 48 giờ"
                            value={summary.over48hCount}
                            to="/leads?status=open"
                            contextText="Hồ sơ mở chờ xử lý trong kỳ"
                        />
                        <MetricCard
                            label="Nhóm trùng F03 chờ rà soát"
                            value={summary.pendingDupCount}
                            to="/leads/duplicates"
                            contextText={`${summary.heldF03Count} hồ sơ đang giữ xuất`}
                        />
                    </div>

                    {/* Two Recharts BarCharts */}
                    <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
                        <Card>
                            <CardHeader
                                compact
                                title="Hồ sơ theo biểu mẫu (F01–F06)"
                                subtitle={`Phân tầng Đang mở và Đã đóng (${periodCoverage})`}
                                actions={
                                    <div className="flex items-center gap-3 text-[12px] font-medium text-secondary">
                                        <span className="inline-flex items-center gap-1.5">
                                            <span
                                                className="size-2.5 rounded-full bg-[var(--mdv-chart-bar-open)]"
                                                aria-hidden="true"
                                            />
                                            Đang mở
                                        </span>
                                        <span className="inline-flex items-center gap-1.5">
                                            <span
                                                className="h-2.5 w-3.5 rounded-[2px] border border-[var(--mdv-chart-axis)] bg-[var(--mdv-chart-bar-closed)]"
                                                aria-hidden="true"
                                            />
                                            Đã đóng
                                        </span>
                                    </div>
                                }
                            />
                            <CardBody>
                                <div
                                    role="img"
                                    aria-label={`Biểu đồ cột xếp chồng số lượng hồ sơ F01 đến F06 trong ${periodLabel}, tổng ${summary.total} hồ sơ`}
                                    className="h-[248px] w-full"
                                >
                                    <ResponsiveContainer width="100%" height="100%">
                                        <BarChart
                                            data={formBreakdown}
                                            margin={{ top: 8, right: 8, left: -16, bottom: 0 }}
                                        >
                                            <CartesianGrid
                                                strokeDasharray="3 3"
                                                vertical={false}
                                                stroke="var(--mdv-chart-grid)"
                                            />
                                            <XAxis
                                                dataKey="formCode"
                                                tickLine={false}
                                                axisLine={{ stroke: "var(--mdv-chart-grid)" }}
                                                tick={{ fill: "var(--mdv-chart-axis)", fontSize: 12 }}
                                            />
                                            <YAxis
                                                domain={[0, formScale.max]}
                                                ticks={formScale.ticks}
                                                tickLine={false}
                                                axisLine={false}
                                                tick={{ fill: "var(--mdv-chart-axis)", fontSize: 12 }}
                                            />
                                            <RechartsTooltip
                                                cursor={{ fill: "var(--mdv-chart-cursor)" }}
                                                content={<ReportsBarTooltip />}
                                            />
                                            <Bar
                                                dataKey="openCount"
                                                name="Đang mở"
                                                stackId="leads"
                                                fill="var(--mdv-chart-bar-open)"
                                                isAnimationActive={false}
                                                maxBarSize={42}
                                            />
                                            <Bar
                                                dataKey="closedCount"
                                                name="Đã đóng / Hoàn tất"
                                                stackId="leads"
                                                fill="var(--mdv-chart-bar-closed)"
                                                isAnimationActive={false}
                                                maxBarSize={42}
                                                radius={[4, 4, 0, 0]}
                                            />
                                        </BarChart>
                                    </ResponsiveContainer>
                                </div>

                                <div className="sr-only">
                                    <table>
                                        <caption>Số liệu chi tiết hồ sơ theo biểu mẫu F01–F06</caption>
                                        <thead>
                                            <tr>
                                                <th>Biểu mẫu</th>
                                                <th>Đang mở</th>
                                                <th>Đã đóng</th>
                                                <th>Tổng</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {formBreakdown.map((row) => (
                                                <tr key={row.formCode}>
                                                    <td>{row.formCode}</td>
                                                    <td>{row.openCount}</td>
                                                    <td>{row.closedCount}</td>
                                                    <td>{row.total}</td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </CardBody>
                        </Card>

                        <Card>
                            <CardHeader
                                compact
                                title="Thời gian tồn đọng hồ sơ đang mở"
                                subtitle="Phân nhóm thời gian chờ xử lý: 0–24 giờ, 24–48 giờ và > 48 giờ"
                            />
                            <CardBody>
                                <div
                                    role="img"
                                    aria-label={`Biểu đồ cột thời gian tồn đọng hồ sơ đang mở trong ${periodLabel}`}
                                    className="h-[248px] w-full"
                                >
                                    <ResponsiveContainer width="100%" height="100%">
                                        <BarChart
                                            data={agingBuckets}
                                            margin={{ top: 8, right: 8, left: -16, bottom: 0 }}
                                        >
                                            <CartesianGrid
                                                strokeDasharray="3 3"
                                                vertical={false}
                                                stroke="var(--mdv-chart-grid)"
                                            />
                                            <XAxis
                                                dataKey="bucket"
                                                tickLine={false}
                                                axisLine={{ stroke: "var(--mdv-chart-grid)" }}
                                                tick={{ fill: "var(--mdv-chart-axis)", fontSize: 12 }}
                                            />
                                            <YAxis
                                                domain={[0, agingScale.max]}
                                                ticks={agingScale.ticks}
                                                tickLine={false}
                                                axisLine={false}
                                                tick={{ fill: "var(--mdv-chart-axis)", fontSize: 12 }}
                                            />
                                            <RechartsTooltip
                                                cursor={{ fill: "var(--mdv-chart-cursor)" }}
                                                content={<ReportsBarTooltip />}
                                            />
                                            <Bar
                                                dataKey="count"
                                                name="Hồ sơ đang mở"
                                                fill="var(--mdv-chart-bar-open)"
                                                isAnimationActive={false}
                                                maxBarSize={56}
                                                radius={[4, 4, 0, 0]}
                                            />
                                        </BarChart>
                                    </ResponsiveContainer>
                                </div>

                                <div className="sr-only">
                                    <table>
                                        <caption>Phân tầng thời gian tồn đọng hồ sơ đang mở</caption>
                                        <thead>
                                            <tr>
                                                <th>Mốc thời gian</th>
                                                <th>Số hồ sơ</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {agingBuckets.map((b) => (
                                                <tr key={b.bucket}>
                                                    <td>{b.bucket}</td>
                                                    <td>{b.count}</td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </CardBody>
                        </Card>
                    </div>

                    {/* Detailed breakdown table by form F01-F06 */}
                    <Card className="overflow-hidden">
                        <CardHeader
                            compact
                            title="Bảng chi tiết theo từng biểu mẫu F01–F06"
                            subtitle={`Tổng hợp ${summary.total} hồ sơ trong kỳ ${periodLabel} · tổng tỷ trọng ${totalPct}%`}
                        />

                        <div className="mdv-table-64 hidden md:block">
                            <Table aria-label="Báo cáo chi tiết theo biểu mẫu F01–F06" size="md" selectionMode="none">
                                <Table.Header>
                                    <Table.Head id="form" label="Biểu mẫu" isRowHeader />
                                    <Table.Head id="name" label="Luồng tiếp nhận" />
                                    <Table.Head id="total" label="Tổng hồ sơ" />
                                    <Table.Head id="open" label="Đang mở" />
                                    <Table.Head id="closed" label="Đã hoàn tất / đóng" />
                                    <Table.Head id="over48h" label="Tồn > 48 giờ" />
                                    <Table.Head id="pct" label="Tỷ trọng" />
                                </Table.Header>
                                <Table.Body items={formBreakdown}>
                                    {(row) => (
                                        <Table.Row id={row.formCode}>
                                            <Table.Cell className="whitespace-nowrap">
                                                <div className="flex items-center gap-2">
                                                    <span className="font-mono-code text-[13px] font-medium text-primary">
                                                        {row.formCode}
                                                    </span>
                                                    <FormBadge formCode={row.formCode} />
                                                </div>
                                            </Table.Cell>
                                            <Table.Cell className="text-[14px] font-medium text-primary">
                                                {row.fullLabel}
                                            </Table.Cell>
                                            <Table.Cell className="tabular font-medium text-primary">
                                                {row.total}
                                            </Table.Cell>
                                            <Table.Cell className="tabular text-secondary">
                                                {row.openCount}
                                            </Table.Cell>
                                            <Table.Cell className="tabular text-secondary">
                                                {row.closedCount}
                                            </Table.Cell>
                                            <Table.Cell className="tabular text-secondary">
                                                {row.over48hCount}
                                            </Table.Cell>
                                            <Table.Cell className="tabular font-medium text-primary">
                                                {row.pct}%
                                            </Table.Cell>
                                        </Table.Row>
                                    )}
                                </Table.Body>
                            </Table>
                        </div>

                        <div className="md:hidden">
                            <RowCardList
                                items={formBreakdown.map((row) => ({
                                    id: row.formCode,
                                    code: row.formCode,
                                    title: row.fullLabel,
                                    subtitle: `Đang mở: ${row.openCount} · Đã đóng: ${row.closedCount}`,
                                    badge: <FormBadge formCode={row.formCode} />,
                                    metaLeft: `Tồn > 48h: ${row.over48hCount}`,
                                    metaRight: `${row.total} (${row.pct}%)`,
                                    onClick: () => navigate(`/leads?form=${row.formCode}`),
                                }))}
                            />
                        </div>
                    </Card>

                    {/* Translation coverage & Export/Sync summary */}
                    <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
                        <Card>
                            <CardHeader
                                compact
                                title="Độ phủ bản dịch nội dung (5 ngôn ngữ)"
                                subtitle={`Tính trên ${articles.length} bài viết biên tập (trạng thái Đã duyệt / Lên lịch / Xuất bản)`}
                            />
                            <CardBody>
                                <ol className="flex flex-col gap-3">
                                    {translationCoverage.map((row) => (
                                        <li key={row.locale} className="flex flex-col gap-1.5">
                                            <div className="flex items-baseline justify-between gap-2 text-[13px]">
                                                <span className="font-medium text-secondary">
                                                    {LOCALE_META[row.locale].short} · {LOCALE_META[row.locale].label}
                                                </span>
                                                <span className="tabular text-tertiary">
                                                    {row.approved}/{row.total} ({row.pct}%)
                                                </span>
                                            </div>
                                            <div className="h-2 w-full overflow-hidden rounded-[4px] bg-tertiary">
                                                <div
                                                    className="h-full rounded-[4px] bg-brand-solid"
                                                    style={{ width: `${row.pct}%` }}
                                                />
                                            </div>
                                        </li>
                                    ))}
                                </ol>
                            </CardBody>
                        </Card>

                        <Card>
                            <CardHeader
                                compact
                                title="Tình trạng đồng bộ & xuất dữ liệu"
                                subtitle="Theo dõi tính sẵn sàng của kênh xuất thủ công và Google Sheets"
                            />
                            <CardBody className="flex flex-col gap-3.5">
                                <div className="flex items-center justify-between gap-3 rounded-lg bg-[var(--mdv-surface-subtle)] px-4 py-3 ring-1 ring-secondary ring-inset">
                                    <div>
                                        <p className="text-[14px] font-medium text-primary">
                                            Google Sheets (Đồng bộ 1 chiều)
                                        </p>
                                        <p className="text-[12px] text-tertiary">
                                            Đồng bộ Google Sheets ở chế độ mô phỏng trình diễn
                                        </p>
                                    </div>
                                    <ScopeBadge kind="NOT_ACTIVATED" />
                                </div>

                                <div className="flex items-center justify-between gap-3 rounded-lg bg-[var(--mdv-surface-subtle)] px-4 py-3 ring-1 ring-secondary ring-inset">
                                    <div>
                                        <p className="text-[14px] font-medium text-primary">
                                            Lượt xuất gần nhất
                                        </p>
                                        <p className="tabular text-[12px] text-tertiary">
                                            {latestExport
                                                ? `${latestExport.id} · ${latestExport.format} · ${latestExport.rowCount} dòng (${latestExport.at})`
                                                : "Chưa có lượt xuất nào"}
                                        </p>
                                    </div>
                                    <Button color="secondary" size="sm" onClick={() => navigate("/exports")}>
                                        Mở Xuất dữ liệu
                                    </Button>
                                </div>
                            </CardBody>
                        </Card>
                    </div>
                </div>
            </PageStateGate>
        </div>
    );
}
