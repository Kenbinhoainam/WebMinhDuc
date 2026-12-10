import { useId, useMemo } from "react";
import {
    Area,
    AreaChart,
    CartesianGrid,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from "recharts";
import { Select } from "@/components/base/select/select";
import { Card, CardBody, CardHeader, niceTicks } from "@/components/mdv";
import type { LeadRecord } from "@/data/fixture";
import { FORM_META, FORM_ORDER, type FormCode } from "@/data/lifecycles";
import {
    computeWeeklyChartSeries,
    getPeriodCoverageSubtitle,
    getPeriodLabel,
    type DashboardPeriod,
    type HistoricalAnalyticsLedger,
    type WeeklyChartPoint,
} from "@/data/selectors";

interface WeeklyChartTooltipEntry {
    dataKey?: string | number;
    name?: string;
    value?: number;
    payload?: WeeklyChartPoint;
}

interface WeeklyChartTooltipProps {
    active?: boolean;
    payload?: ReadonlyArray<WeeklyChartTooltipEntry>;
}

function WeeklyChartTooltip({ active, payload }: WeeklyChartTooltipProps) {
    if (!active || !payload || payload.length === 0) {
        return null;
    }

    const point = payload[0]?.payload;
    if (!point) {
        return null;
    }

    return (
        <div className="rounded-lg bg-[var(--mdv-surface-elevated)] px-3 py-2.5 shadow-lg ring-1 ring-secondary">
            <p className="text-[12px] leading-[18px] font-semibold text-primary">
                {point.label} <span className="tabular font-normal text-tertiary">({point.range})</span>
            </p>
            <div className="mt-1.5 flex flex-col gap-1">
                <div className="flex items-center justify-between gap-4 text-[12px] leading-[18px]">
                    <span className="inline-flex items-center gap-1.5 text-secondary">
                        <span
                            className="size-2 rounded-full"
                            style={{ backgroundColor: "var(--mdv-chart-series-primary)" }}
                            aria-hidden="true"
                        />
                        Kỳ này
                    </span>
                    <span className="tabular font-semibold text-primary">{point.current} hồ sơ</span>
                </div>
                <div className="flex items-center justify-between gap-4 text-[12px] leading-[18px]">
                    <span className="inline-flex items-center gap-1.5 text-tertiary">
                        <span
                            className="size-2 rounded-full border"
                            style={{
                                borderColor: "var(--mdv-chart-series-prior)",
                                backgroundColor: "var(--mdv-chart-dot-fill)",
                            }}
                            aria-hidden="true"
                        />
                        Kỳ trước ({point.priorRange})
                    </span>
                    <span className="tabular font-medium text-secondary">{point.prior} hồ sơ</span>
                </div>
            </div>
        </div>
    );
}

const FORM_FILTER_OPTIONS: Array<{ id: FormCode | "ALL"; label: string }> = [
    { id: "ALL", label: "Tất cả biểu mẫu" },
    ...FORM_ORDER.map((code) => ({
        id: code,
        label: `${code} · ${FORM_META[code].shortLabel}`,
    })),
];

export interface WeeklyIntakeChartProps {
    leads: LeadRecord[];
    period: DashboardPeriod;
    formFilter: FormCode | "ALL";
    onFormFilterChange: (next: FormCode | "ALL") => void;
    historicalLedger?: HistoricalAnalyticsLedger | null;
    referenceDateIso?: string;
    className?: string;
}

export function WeeklyIntakeChart({
    leads,
    period,
    formFilter,
    onFormFilterChange,
    historicalLedger = null,
    referenceDateIso,
    className,
}: WeeklyIntakeChartProps) {
    const rawId = useId();
    const gradientId = `mdv-intake-fill-${rawId.replace(/[^a-zA-Z0-9_-]/g, "")}`;

    const chartSeries = useMemo(
        () => computeWeeklyChartSeries(leads, formFilter, period, { historicalLedger, referenceDateIso }),
        [leads, formFilter, period, historicalLedger, referenceDateIso],
    );

    const hasAnyData = useMemo(
        () => chartSeries.some((p) => p.current > 0 || p.prior > 0),
        [chartSeries],
    );

    const scale = useMemo(() => {
        const maxVal = Math.max(0, ...chartSeries.flatMap((point) => [point.current, point.prior]));
        return niceTicks(maxVal, 4, 6);
    }, [chartSeries]);

    const periodLabel = getPeriodLabel(period);
    const coverageLabel = getPeriodCoverageSubtitle(period, Boolean(historicalLedger), referenceDateIso);

    return (
        <Card className={className ?? "flex flex-col"}>
            <CardHeader
                compact
                title="Lưu lượng tiếp nhận hồ sơ"
                subtitle={
                    <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-[12px] leading-[18px] text-tertiary">
                        <span className="inline-flex items-center gap-1.5">
                            <span
                                className="inline-block h-0.5 w-3.5 rounded-full"
                                style={{ backgroundColor: "var(--mdv-chart-series-primary)" }}
                                aria-hidden="true"
                            />
                            <span className="font-medium text-secondary">Kỳ này</span>
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                            <span
                                className="inline-block h-0 w-3.5 border-t-[1.5px] border-dashed"
                                style={{ borderColor: "var(--mdv-chart-series-prior)" }}
                                aria-hidden="true"
                            />
                            <span>Kỳ trước</span>
                        </span>
                        <span className="tabular text-quaternary">· {coverageLabel}</span>
                    </div>
                }
                actions={
                    <div className="w-full sm:w-[196px]">
                        <Select
                            aria-label="Lọc biểu đồ theo biểu mẫu"
                            size="sm"
                            selectedKey={formFilter}
                            onSelectionChange={(key) => {
                                if (key !== null) {
                                    onFormFilterChange(String(key) as FormCode | "ALL");
                                }
                            }}
                            items={FORM_FILTER_OPTIONS}
                        >
                            {(item) => <Select.Item id={item.id}>{item.label}</Select.Item>}
                        </Select>
                    </div>
                }
            />

            <CardBody className="flex flex-1 flex-col justify-center py-2">
                {!hasAnyData ? (
                    <div className="flex h-[156px] items-center justify-center rounded-lg border border-dashed border-secondary bg-[var(--mdv-surface-subtle)] px-4 text-center">
                        <p className="text-[13px] leading-[19px] text-tertiary">
                            Chưa ghi nhận hồ sơ tiếp nhận trong khoảng thời gian {periodLabel} cho bộ lọc đang chọn.
                        </p>
                    </div>
                ) : (
                    <div
                        role="img"
                        aria-label={`Biểu đồ lưu lượng hồ sơ theo ${periodLabel}`}
                        className="h-[156px] w-full"
                    >
                        <ResponsiveContainer width="100%" height={156} minWidth={0}>
                            <AreaChart data={chartSeries} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
                                <defs>
                                    <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="0%" stopColor="var(--mdv-chart-series-primary)" stopOpacity={0.14} />
                                        <stop offset="100%" stopColor="var(--mdv-chart-series-primary)" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid stroke="var(--mdv-chart-grid)" strokeDasharray="3 3" vertical={false} />
                                <XAxis
                                    dataKey="label"
                                    tickLine={false}
                                    axisLine={false}
                                    tickMargin={8}
                                    tick={{ fontSize: 12, fill: "var(--mdv-chart-axis)" }}
                                />
                                <YAxis
                                    domain={[scale.min, scale.max]}
                                    ticks={scale.ticks}
                                    tickLine={false}
                                    axisLine={false}
                                    width={40}
                                    tickMargin={8}
                                    tick={{ fontSize: 12, fill: "var(--mdv-chart-axis)" }}
                                    className="tabular"
                                />
                                <Tooltip
                                    content={<WeeklyChartTooltip />}
                                    cursor={{ stroke: "var(--mdv-chart-cursor)", strokeWidth: 1 }}
                                />
                                <Area
                                    type="monotone"
                                    dataKey="prior"
                                    name="Kỳ trước"
                                    stroke="var(--mdv-chart-series-prior)"
                                    strokeWidth={1.5}
                                    strokeDasharray="4 4"
                                    fill="none"
                                    dot={false}
                                    activeDot={{
                                        r: 4,
                                        fill: "var(--mdv-chart-dot-fill)",
                                        stroke: "var(--mdv-chart-series-prior)",
                                        strokeWidth: 1.5,
                                    }}
                                    isAnimationActive={false}
                                />
                                <Area
                                    type="monotone"
                                    dataKey="current"
                                    name="Kỳ này"
                                    stroke="var(--mdv-chart-series-primary)"
                                    strokeWidth={2}
                                    fill={`url(#${gradientId})`}
                                    dot={{ r: 2.5, fill: "var(--mdv-chart-series-primary)", strokeWidth: 0 }}
                                    activeDot={{
                                        r: 4.5,
                                        fill: "var(--mdv-chart-series-primary)",
                                        stroke: "var(--mdv-chart-dot-fill)",
                                        strokeWidth: 2,
                                    }}
                                    isAnimationActive={false}
                                />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                )}

                <div className="sr-only">
                    <table>
                        <caption>Lưu lượng hồ sơ theo {periodLabel}</caption>
                        <thead>
                            <tr>
                                <th scope="col">Mốc</th>
                                <th scope="col">Khoảng ngày kỳ này</th>
                                <th scope="col">Kỳ này</th>
                                <th scope="col">Khoảng ngày kỳ trước</th>
                                <th scope="col">Kỳ trước</th>
                            </tr>
                        </thead>
                        <tbody>
                            {chartSeries.map((point) => (
                                <tr key={point.label}>
                                    <th scope="row">{point.label}</th>
                                    <td>{point.range}</td>
                                    <td>{point.current}</td>
                                    <td>{point.priorRange}</td>
                                    <td>{point.prior}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </CardBody>
        </Card>
    );
}
