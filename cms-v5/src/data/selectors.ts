import { SYNTHETIC_FIXTURE_ANCHOR, SYNTHETIC_FIXTURE_CLOCK } from "./clock";
import {
    CURRENT_30D_BUCKETS,
    CURRENT_90D_RECENT_BUCKETS,
    DAILY_7D_WINDOWS,
    HISTORICAL_90D_EARLIER_BUCKETS,
    LOCALE_ORDER,
    PRIOR_30D_BUCKETS,
    PRIOR_90D_BUCKETS,
    type ArticleRecord,
    type JobRecord,
    type LeadRecord,
    type LocaleCode,
    type PeriodLedgerBucket,
} from "./fixture";
import { FORM_META, FORM_ORDER, getStatusMeta, type FormCode } from "./lifecycles";

export type DashboardPeriod = "7d" | "30d" | "90d";

/**
 * Explicit historical aggregate store separated from live active `LeadRecord[]`
 * collection. Passing `null`/omitting selects pure active-record aggregation
 * (zero reliance on `leads.length` heuristics); passing
 * `SYNTHETIC_HISTORICAL_LEDGER` enables the synthetic pre-2026-11-05 baseline.
 *
 * Aggregation limitations in prototype mode:
 * - Individual `LeadRecord` rows in `INITIAL_LEADS` only span `2026-11-05 .. 2026-12-04`.
 * - Historical buckets (`06/09..04/11`, `PRIOR_30D_BUCKETS`, `PRIOR_90D_BUCKETS`) are
 *   pre-aggregated per-form totals rather than individual mutable records, so lead
 *   erasure updates live windows (`2026-11-05 .. 2026-12-04`) without altering
 *   pre-existing archived ledger sums, and historical earlier buckets are treated as
 *   completed/closed when breaking down `openCount` vs `closedCount`.
 * - Non-form dimensions (assignee, department, status) cannot filter pre-aggregated
 *   historical ledger buckets; callers filtering by arbitrary predicates should pass
 *   `historicalLedger: null` (or omit it) to evaluate active leads only.
 */
export interface HistoricalAnalyticsLedger {
    readonly prior30dBuckets: readonly PeriodLedgerBucket[];
    readonly earlier90dBuckets: readonly PeriodLedgerBucket[];
    readonly prior90dBuckets: readonly PeriodLedgerBucket[];
}

export const SYNTHETIC_HISTORICAL_LEDGER: HistoricalAnalyticsLedger = {
    prior30dBuckets: PRIOR_30D_BUCKETS,
    earlier90dBuckets: HISTORICAL_90D_EARLIER_BUCKETS,
    prior90dBuckets: PRIOR_90D_BUCKETS,
};

function zeroBucket(b: PeriodLedgerBucket): PeriodLedgerBucket {
    return { ...b, f01: 0, f02: 0, f03: 0, f04: 0, f05: 0, f06: 0, count: 0 };
}

export const EMPTY_HISTORICAL_LEDGER: HistoricalAnalyticsLedger = {
    prior30dBuckets: PRIOR_30D_BUCKETS.map(zeroBucket),
    earlier90dBuckets: HISTORICAL_90D_EARLIER_BUCKETS.map(zeroBucket),
    prior90dBuckets: PRIOR_90D_BUCKETS.map(zeroBucket),
};

export interface AnalyticsOptions {
    historicalLedger?: HistoricalAnalyticsLedger | null;
    formFilter?: FormCode | "ALL";
    referenceDateIso?: string;
}

/**
 * Strip Vietnamese diacritics (including đ/Đ) for diacritic-insensitive search.
 */
export function normalizeVietnamese(input: string): string {
    return input
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/đ/g, "d")
        .replace(/Đ/g, "D")
        .toLowerCase()
        .trim();
}

export function getPeriodLabel(period: DashboardPeriod): string {
    if (period === "7d") return "7 ngày";
    if (period === "90d") return "90 ngày";
    return "30 ngày";
}

export function getPeriodCoverageSubtitle(
    period: DashboardPeriod,
    hasHistoricalLedger = true,
    referenceDateIso?: string,
): string {
    const offset = computeClockOffsetDays(referenceDateIso);
    if (offset === 0) {
        if (period === "7d") return "28/11 – 04/12 so với 21/11 – 27/11 (7 ngày)";
        if (period === "90d") {
            return hasHistoricalLedger
                ? "06/09 – 04/12 so với 08/06 – 05/09 (90 ngày · gồm dữ liệu lịch sử tổng hợp)"
                : "06/09 – 04/12 so với 08/06 – 05/09 (90 ngày · chỉ tính hồ sơ hiện hành)";
        }
        return hasHistoricalLedger
            ? "05/11 – 04/12 so với 06/10 – 04/11 (30 ngày)"
            : "05/11 – 04/12 so với 06/10 – 04/11 (30 ngày · chỉ tính hồ sơ hiện hành)";
    }
    const endIso = shiftIsoDate(SYNTHETIC_FIXTURE_ANCHOR.isoDate, offset);
    if (period === "7d") {
        const startIso = shiftIsoDate(SYNTHETIC_FIXTURE_ANCHOR.window7dStartIso, offset);
        const pStart = shiftIsoDate(SYNTHETIC_FIXTURE_ANCHOR.window7dPriorStartIso, offset);
        const pEnd = shiftIsoDate(SYNTHETIC_FIXTURE_ANCHOR.window7dPriorEndIso, offset);
        return `${formatShortDm(startIso)} – ${formatShortDm(endIso)} so với ${formatShortDm(pStart)} – ${formatShortDm(pEnd)} (7 ngày · đồng hồ mô phỏng)`;
    }
    if (period === "90d") {
        const startIso = shiftIsoDate(HISTORICAL_90D_EARLIER_BUCKETS[0].startIso, offset);
        return `${formatShortDm(startIso)} – ${formatShortDm(endIso)} (90 ngày · đồng hồ mô phỏng)`;
    }
    const startIso = shiftIsoDate(SYNTHETIC_FIXTURE_ANCHOR.window30dStartIso, offset);
    return `${formatShortDm(startIso)} – ${formatShortDm(endIso)} (30 ngày · đồng hồ mô phỏng)`;
}

function parseIsoUtcMs(isoDate: string): number {
    return Date.parse(`${isoDate.slice(0, 10)}T00:00:00Z`);
}

export function computeClockOffsetDays(referenceDateIso?: string): number {
    if (!referenceDateIso || referenceDateIso === SYNTHETIC_FIXTURE_ANCHOR.isoDate) {
        return 0;
    }
    const refMs = parseIsoUtcMs(referenceDateIso);
    const anchorMs = parseIsoUtcMs(SYNTHETIC_FIXTURE_ANCHOR.isoDate);
    if (!Number.isFinite(refMs) || !Number.isFinite(anchorMs)) return 0;
    return Math.round((refMs - anchorMs) / 86_400_000);
}

export function shiftIsoDate(isoDate: string, offsetDays: number): string {
    if (!offsetDays) return isoDate;
    const ms = parseIsoUtcMs(isoDate) + offsetDays * 86_400_000;
    const d = new Date(ms);
    const y = d.getUTCFullYear();
    const m = String(d.getUTCMonth() + 1).padStart(2, "0");
    const day = String(d.getUTCDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
}

function formatShortDm(isoDate: string): string {
    const [, m, d] = isoDate.split("-");
    return `${d}/${m}`;
}

export function getEffectiveDaysUntilExpiry(job: JobRecord, referenceDateIso?: string): number {
    const offset = computeClockOffsetDays(referenceDateIso);
    return job.daysUntilExpiry - offset;
}

export function getActiveLeads(leads: LeadRecord[]): LeadRecord[] {
    return leads.filter((l) => !l.erasedAt);
}

function getLeadIsoDate(lead: LeadRecord): string {
    return lead.receivedAt.slice(0, 10);
}

export function getLeadsInDateRange(leads: LeadRecord[], startIso: string, endIso: string): LeadRecord[] {
    return getActiveLeads(leads).filter((l) => {
        const d = getLeadIsoDate(l);
        return d >= startIso && d <= endIso;
    });
}

export function getLeadsForPeriod(
    leads: LeadRecord[],
    period: DashboardPeriod,
    referenceDateIso?: string,
): LeadRecord[] {
    const offset = computeClockOffsetDays(referenceDateIso);
    const active = getActiveLeads(leads);
    const endIso = shiftIsoDate(SYNTHETIC_FIXTURE_ANCHOR.isoDate, offset);
    if (period === "7d") {
        return getLeadsInDateRange(
            active,
            shiftIsoDate(SYNTHETIC_FIXTURE_ANCHOR.window7dStartIso, offset),
            endIso,
        );
    }
    if (period === "90d") {
        return getLeadsInDateRange(
            active,
            shiftIsoDate(HISTORICAL_90D_EARLIER_BUCKETS[0].startIso, offset),
            endIso,
        );
    }
    return getLeadsInDateRange(
        active,
        shiftIsoDate(SYNTHETIC_FIXTURE_ANCHOR.window30dStartIso, offset),
        endIso,
    );
}

function getBucketFormCount(bucket: PeriodLedgerBucket, formFilter: FormCode | "ALL"): number {
    if (formFilter === "ALL") return bucket.count;
    return bucket[formFilter.toLowerCase() as "f01" | "f02" | "f03" | "f04" | "f05" | "f06"];
}

function countLeadsInWindow(leads: LeadRecord[], startIso: string, endIso: string): number {
    return leads.filter((l) => {
        const d = getLeadIsoDate(l);
        return d >= startIso && d <= endIso;
    }).length;
}

export interface SourceDistributionRow {
    formCode: FormCode;
    label: string;
    shortLabel: string;
    count: number;
    pct: number;
}

/**
 * Computes source distribution sorted descending with largest-remainder percentages
 * guaranteed to sum to 100% when total > 0 (or 0% when total === 0).
 */
export function computeSourceDistributionFromCounts(countsByForm: Record<FormCode, number>): SourceDistributionRow[] {
    const total = FORM_ORDER.reduce((sum, fc) => sum + countsByForm[fc], 0);
    const raw = FORM_ORDER.map((formCode) => {
        const count = countsByForm[formCode];
        const exactPct = total > 0 ? (count / total) * 100 : 0;
        const floorPct = Math.floor(exactPct);
        return {
            formCode,
            label: `${formCode} ${FORM_META[formCode].shortLabel}`,
            shortLabel: FORM_META[formCode].shortLabel,
            count,
            floorPct,
            remainder: exactPct - floorPct,
        };
    });

    if (total > 0) {
        let missing = 100 - raw.reduce((acc, r) => acc + r.floorPct, 0);
        const byRemainder = [...raw].sort((a, b) => b.remainder - a.remainder || b.count - a.count);
        for (let i = 0; i < byRemainder.length && missing > 0; i++) {
            byRemainder[i].floorPct += 1;
            missing -= 1;
        }
    }

    return raw
        .map((r) => ({
            formCode: r.formCode,
            label: r.label,
            shortLabel: r.shortLabel,
            count: r.count,
            pct: r.floorPct,
        }))
        .sort((a, b) => b.count - a.count || a.formCode.localeCompare(b.formCode));
}

export function computeSourceDistribution(leads: LeadRecord[]): SourceDistributionRow[] {
    const active = getActiveLeads(leads);
    const countsByForm: Record<FormCode, number> = { F01: 0, F02: 0, F03: 0, F04: 0, F05: 0, F06: 0 };
    for (const l of active) {
        countsByForm[l.formCode] += 1;
    }
    return computeSourceDistributionFromCounts(countsByForm);
}

export interface WeeklyChartPoint {
    label: string;
    range: string;
    priorRange: string;
    current: number;
    prior: number;
}

/**
 * Coherent, erasure-aware intake series for 7d (7 daily), 30d (5x6d), and 90d (6x15d).
 * Separates live active-record counting from explicit historical ledger availability
 * (`options.historicalLedger`), with zero reliance on `leads.length`.
 */
export function computeWeeklyChartSeries(
    leads: LeadRecord[],
    formFilter: FormCode | "ALL" = "ALL",
    period: DashboardPeriod = "30d",
    options?: Pick<AnalyticsOptions, "historicalLedger" | "referenceDateIso">,
): WeeklyChartPoint[] {
    const active = getActiveLeads(leads);
    const filtered = formFilter === "ALL" ? active : active.filter((l) => l.formCode === formFilter);
    const ledger = options?.historicalLedger ?? null;
    const offset = computeClockOffsetDays(options?.referenceDateIso);

    if (period === "7d") {
        return DAILY_7D_WINDOWS.map((win) => {
            const cIso = shiftIsoDate(win.currentIso, offset);
            const pIso = shiftIsoDate(win.priorIso, offset);
            return {
                label: offset === 0 ? win.label : formatShortDm(cIso),
                range: offset === 0 ? win.currentRange : formatShortDm(cIso),
                priorRange: offset === 0 ? win.priorRange : formatShortDm(pIso),
                current: filtered.filter((l) => getLeadIsoDate(l) === cIso).length,
                prior: filtered.filter((l) => getLeadIsoDate(l) === pIso).length,
            };
        });
    }

    if (period === "30d") {
        return CURRENT_30D_BUCKETS.map((win, idx) => {
            const priorBucket = PRIOR_30D_BUCKETS[idx];
            const ledgerPriorBucket = offset === 0 ? ledger?.prior30dBuckets[idx] : undefined;
            const cStart = shiftIsoDate(win.startIso, offset);
            const cEnd = shiftIsoDate(win.endIso, offset);
            const pStart = shiftIsoDate(priorBucket.startIso, offset);
            const pEnd = shiftIsoDate(priorBucket.endIso, offset);
            return {
                label: win.label,
                range: offset === 0 ? win.range : `${formatShortDm(cStart)}–${formatShortDm(cEnd)}`,
                priorRange: offset === 0 ? priorBucket.range : `${formatShortDm(pStart)}–${formatShortDm(pEnd)}`,
                current: countLeadsInWindow(filtered, cStart, cEnd),
                prior: ledgerPriorBucket
                    ? getBucketFormCount(ledgerPriorBucket, formFilter)
                    : countLeadsInWindow(filtered, pStart, pEnd),
            };
        });
    }

    // 90d: 6 x 15-day buckets (4 earlier + 2 recent) vs 6 x 15-day prior buckets
    return [
        ...HISTORICAL_90D_EARLIER_BUCKETS.map((b, idx) => {
            const priorBucket = PRIOR_90D_BUCKETS[idx];
            const ledgerEarlierBucket = offset === 0 ? ledger?.earlier90dBuckets[idx] : undefined;
            const ledgerPriorBucket = offset === 0 ? ledger?.prior90dBuckets[idx] : undefined;
            const cStart = shiftIsoDate(b.startIso, offset);
            const cEnd = shiftIsoDate(b.endIso, offset);
            const pStart = shiftIsoDate(priorBucket.startIso, offset);
            const pEnd = shiftIsoDate(priorBucket.endIso, offset);
            return {
                label: b.label,
                range: offset === 0 ? b.range : `${formatShortDm(cStart)}–${formatShortDm(cEnd)}`,
                priorRange: offset === 0 ? priorBucket.range : `${formatShortDm(pStart)}–${formatShortDm(pEnd)}`,
                current: ledgerEarlierBucket
                    ? getBucketFormCount(ledgerEarlierBucket, formFilter)
                    : countLeadsInWindow(filtered, cStart, cEnd),
                prior: ledgerPriorBucket
                    ? getBucketFormCount(ledgerPriorBucket, formFilter)
                    : countLeadsInWindow(filtered, pStart, pEnd),
            };
        }),
        ...CURRENT_90D_RECENT_BUCKETS.map((b, idx) => {
            const priorBucket = PRIOR_90D_BUCKETS[4 + idx];
            const ledgerPriorBucket = offset === 0 ? ledger?.prior90dBuckets[4 + idx] : undefined;
            const cStart = shiftIsoDate(b.startIso, offset);
            const cEnd = shiftIsoDate(b.endIso, offset);
            const pStart = shiftIsoDate(priorBucket.startIso, offset);
            const pEnd = shiftIsoDate(priorBucket.endIso, offset);
            return {
                label: b.label,
                range: offset === 0 ? b.range : `${formatShortDm(cStart)}–${formatShortDm(cEnd)}`,
                priorRange: offset === 0 ? priorBucket.range : `${formatShortDm(pStart)}–${formatShortDm(pEnd)}`,
                current: countLeadsInWindow(filtered, cStart, cEnd),
                prior: ledgerPriorBucket
                    ? getBucketFormCount(ledgerPriorBucket, formFilter)
                    : countLeadsInWindow(filtered, pStart, pEnd),
            };
        }),
    ];
}

export interface PeriodTotalsResult {
    currentByForm: Record<FormCode, number>;
    priorByForm: Record<FormCode, number>;
    totalCurrent: number;
    totalPrior: number;
}

export function computePeriodFormTotals(
    leads: LeadRecord[],
    period: DashboardPeriod,
    options?: AnalyticsOptions,
): PeriodTotalsResult {
    const formFilter = options?.formFilter ?? "ALL";
    const activeAll = getActiveLeads(leads);
    const active = formFilter === "ALL" ? activeAll : activeAll.filter((l) => l.formCode === formFilter);
    const ledger = options?.historicalLedger ?? null;
    const formsToAccumulate: readonly FormCode[] = formFilter === "ALL" ? FORM_ORDER : [formFilter];
    const offset = computeClockOffsetDays(options?.referenceDateIso);

    const currentByForm: Record<FormCode, number> = { F01: 0, F02: 0, F03: 0, F04: 0, F05: 0, F06: 0 };
    const priorByForm: Record<FormCode, number> = { F01: 0, F02: 0, F03: 0, F04: 0, F05: 0, F06: 0 };

    if (period === "7d") {
        for (const l of getLeadsInDateRange(
            active,
            shiftIsoDate(SYNTHETIC_FIXTURE_ANCHOR.window7dStartIso, offset),
            shiftIsoDate(SYNTHETIC_FIXTURE_ANCHOR.isoDate, offset),
        )) {
            currentByForm[l.formCode] += 1;
        }
        for (const l of getLeadsInDateRange(
            active,
            shiftIsoDate(SYNTHETIC_FIXTURE_ANCHOR.window7dPriorStartIso, offset),
            shiftIsoDate(SYNTHETIC_FIXTURE_ANCHOR.window7dPriorEndIso, offset),
        )) {
            priorByForm[l.formCode] += 1;
        }
    } else if (period === "30d") {
        for (const l of getLeadsInDateRange(
            active,
            shiftIsoDate(SYNTHETIC_FIXTURE_ANCHOR.window30dStartIso, offset),
            shiftIsoDate(SYNTHETIC_FIXTURE_ANCHOR.isoDate, offset),
        )) {
            currentByForm[l.formCode] += 1;
        }
        if (ledger && offset === 0) {
            for (const b of ledger.prior30dBuckets) {
                for (const fc of formsToAccumulate) {
                    priorByForm[fc] += getBucketFormCount(b, fc);
                }
            }
        } else {
            const startIso = shiftIsoDate(PRIOR_30D_BUCKETS[0].startIso, offset);
            const endIso = shiftIsoDate(PRIOR_30D_BUCKETS[PRIOR_30D_BUCKETS.length - 1].endIso, offset);
            for (const l of getLeadsInDateRange(active, startIso, endIso)) {
                priorByForm[l.formCode] += 1;
            }
        }
    } else {
        // 90d: earlier 4x15d buckets + live recent 30d window vs prior 6x15d window
        if (ledger && offset === 0) {
            for (const b of ledger.earlier90dBuckets) {
                for (const fc of formsToAccumulate) {
                    currentByForm[fc] += getBucketFormCount(b, fc);
                }
            }
        } else {
            const earlierStart = shiftIsoDate(HISTORICAL_90D_EARLIER_BUCKETS[0].startIso, offset);
            const earlierEnd = shiftIsoDate(
                HISTORICAL_90D_EARLIER_BUCKETS[HISTORICAL_90D_EARLIER_BUCKETS.length - 1].endIso,
                offset,
            );
            for (const l of getLeadsInDateRange(active, earlierStart, earlierEnd)) {
                currentByForm[l.formCode] += 1;
            }
        }

        for (const l of getLeadsInDateRange(
            active,
            shiftIsoDate(SYNTHETIC_FIXTURE_ANCHOR.window30dStartIso, offset),
            shiftIsoDate(SYNTHETIC_FIXTURE_ANCHOR.isoDate, offset),
        )) {
            currentByForm[l.formCode] += 1;
        }

        if (ledger && offset === 0) {
            for (const b of ledger.prior90dBuckets) {
                for (const fc of formsToAccumulate) {
                    priorByForm[fc] += getBucketFormCount(b, fc);
                }
            }
        } else {
            const priorStart = shiftIsoDate(PRIOR_90D_BUCKETS[0].startIso, offset);
            const priorEnd = shiftIsoDate(PRIOR_90D_BUCKETS[PRIOR_90D_BUCKETS.length - 1].endIso, offset);
            for (const l of getLeadsInDateRange(active, priorStart, priorEnd)) {
                priorByForm[l.formCode] += 1;
            }
        }
    }

    const totalCurrent = FORM_ORDER.reduce((sum, fc) => sum + currentByForm[fc], 0);
    const totalPrior = FORM_ORDER.reduce((sum, fc) => sum + priorByForm[fc], 0);
    return { currentByForm, priorByForm, totalCurrent, totalPrior };
}

export interface WorkQueueItem {
    lead: LeadRecord;
    priorityKind: "DUPLICATE" | "UNASSIGNED" | "OPEN";
    priorityLabel: string;
    waitingLabel: string;
    actionLabel: string;
    targetRoute: string;
}

export function formatAgingHours(hours: number): string {
    if (hours < 24) return `${hours} giờ`;
    const days = Math.floor(hours / 24);
    const rem = hours % 24;
    return rem > 0 ? `${days} ngày ${rem} giờ` : `${days} ngày`;
}

/**
 * Work queue strictly ordered: DUPLICATE_REVIEW -> unassigned -> oldest open.
 */
export function computeWorkQueue(leads: LeadRecord[], limit = 6): WorkQueueItem[] {
    const openLeads = getActiveLeads(leads).filter((l) => getStatusMeta(l.formCode, l.status).isOpen);
    const dupLeads = openLeads.filter((l) => l.exportHold === "DUPLICATE_REVIEW");
    const unassigned = openLeads
        .filter((l) => l.exportHold !== "DUPLICATE_REVIEW" && l.assigneeId === null)
        .sort((a, b) => b.agingHours - a.agingHours);
    const otherOpen = openLeads
        .filter((l) => l.exportHold !== "DUPLICATE_REVIEW" && l.assigneeId !== null)
        .sort((a, b) => b.agingHours - a.agingHours);

    const combined: WorkQueueItem[] = [
        ...dupLeads.map((lead) => ({
            lead,
            priorityKind: "DUPLICATE" as const,
            priorityLabel: "Chờ rà soát trùng",
            waitingLabel: formatAgingHours(lead.agingHours),
            actionLabel: "Rà soát",
            targetRoute: "/leads/duplicates",
        })),
        ...unassigned.map((lead) => ({
            lead,
            priorityKind: "UNASSIGNED" as const,
            priorityLabel: "Chưa phân công",
            waitingLabel: formatAgingHours(lead.agingHours),
            actionLabel: "Mở",
            targetRoute: `/leads?open=${lead.referenceCode}`,
        })),
        ...otherOpen.map((lead) => ({
            lead,
            priorityKind: "OPEN" as const,
            priorityLabel: getStatusMeta(lead.formCode, lead.status).label,
            waitingLabel: formatAgingHours(lead.agingHours),
            actionLabel: "Mở",
            targetRoute: `/leads?open=${lead.referenceCode}`,
        })),
    ];

    return combined.slice(0, limit);
}

export interface DashboardSummary {
    period: DashboardPeriod;
    totalLeads: number;
    priorTotal: number;
    growthPct: number;
    openCount: number;
    over48hCount: number;
    activeJobsCount: number;
    expiringJobsCount: number;
    pendingPublishCount: number;
    scheduledTodayCount: number;
    duplicateHoldCount: number;
    distribution: SourceDistributionRow[];
}

export function computeDashboardSummary(
    leads: LeadRecord[],
    jobs: JobRecord[],
    articles: ArticleRecord[],
    period: DashboardPeriod = "30d",
    options?: AnalyticsOptions,
): DashboardSummary {
    const activeLeads = getActiveLeads(leads);
    const { currentByForm, totalCurrent, totalPrior } = computePeriodFormTotals(leads, period, options);
    const growthPct = totalPrior > 0 ? Math.round(((totalCurrent - totalPrior) / totalPrior) * 100) : 0;

    // Operational snapshot metrics (current active queue, independent of selected intake window)
    const openLeads = activeLeads.filter((l) => getStatusMeta(l.formCode, l.status).isOpen);
    const over48hCount = openLeads.filter((l) => l.agingHours > 48).length;
    const activeJobs = jobs.filter((j) => j.status === "ACTIVE");
    const expiringJobsCount = activeJobs.filter((j) => {
        const days = getEffectiveDaysUntilExpiry(j, options?.referenceDateIso);
        return days >= 0 && days <= 7;
    }).length;
    const pendingArticles = articles.filter(
        (a) => a.status === "SCHEDULED" || a.status === "IN_REVIEW" || a.status === "APPROVED",
    );
    const referenceDateIso = options?.referenceDateIso ?? SYNTHETIC_FIXTURE_CLOCK.todayIso();
    const scheduledTodayCount = articles.filter(
        (a) => a.status === "SCHEDULED" && a.scheduledAt?.startsWith(referenceDateIso),
    ).length;
    const duplicateHoldCount = activeLeads.filter((l) => l.exportHold === "DUPLICATE_REVIEW").length;

    const distribution = computeSourceDistributionFromCounts(currentByForm);

    return {
        period,
        totalLeads: totalCurrent,
        priorTotal: totalPrior,
        growthPct,
        openCount: openLeads.length,
        over48hCount,
        activeJobsCount: activeJobs.length,
        expiringJobsCount,
        pendingPublishCount: pendingArticles.length,
        scheduledTodayCount,
        duplicateHoldCount,
        distribution,
    };
}

export interface ReportFormBreakdownRow {
    id: FormCode;
    formCode: FormCode;
    fullLabel: string;
    total: number;
    openCount: number;
    closedCount: number;
    over48hCount: number;
    pct: number;
}

/**
 * Shared breakdown for ReportsScreen so Dashboard and Reports period totals agree 100%.
 * Consistent for empty, all-erased, active-only, and synthetic-ledger datasets.
 */
export function computeFormPeriodBreakdown(
    leads: LeadRecord[],
    period: DashboardPeriod,
    options?: AnalyticsOptions,
): {
    total: number;
    priorTotal: number;
    openCount: number;
    closedCount: number;
    over48hCount: number;
    rows: ReportFormBreakdownRow[];
} {
    const formFilter = options?.formFilter ?? "ALL";
    const active = getActiveLeads(leads);
    const windowAll = getLeadsForPeriod(active, period, options?.referenceDateIso);
    const windowLeads = formFilter === "ALL" ? windowAll : windowAll.filter((l) => l.formCode === formFilter);
    const { currentByForm, totalCurrent, totalPrior } = computePeriodFormTotals(leads, period, options);
    const dist = computeSourceDistributionFromCounts(currentByForm);
    const pctByForm = new Map<FormCode, number>(dist.map((d) => [d.formCode, d.pct]));

    const rows: ReportFormBreakdownRow[] = FORM_ORDER.map((formCode) => {
        const total = currentByForm[formCode];
        const activeItems = windowLeads.filter((l) => l.formCode === formCode);
        const openItems = activeItems.filter((l) => getStatusMeta(l.formCode, l.status).isOpen);
        const openCount = Math.min(total, openItems.length);
        const closedCount = Math.max(0, total - openCount);
        const over48hCount = openItems.filter((l) => l.agingHours > 48).length;

        return {
            id: formCode,
            formCode,
            fullLabel: FORM_META[formCode].fullLabel,
            total,
            openCount,
            closedCount,
            over48hCount,
            pct: pctByForm.get(formCode) ?? 0,
        };
    });

    const openCount = rows.reduce((s, r) => s + r.openCount, 0);
    const closedCount = rows.reduce((s, r) => s + r.closedCount, 0);
    const over48hCount = rows.reduce((s, r) => s + r.over48hCount, 0);

    return { total: totalCurrent, priorTotal: totalPrior, openCount, closedCount, over48hCount, rows };
}

export function computeFormTabCounts(leads: LeadRecord[]): Record<"ALL" | FormCode, number> {
    const active = getActiveLeads(leads);
    return {
        ALL: active.length,
        F01: active.filter((l) => l.formCode === "F01").length,
        F02: active.filter((l) => l.formCode === "F02").length,
        F03: active.filter((l) => l.formCode === "F03").length,
        F04: active.filter((l) => l.formCode === "F04").length,
        F05: active.filter((l) => l.formCode === "F05").length,
        F06: active.filter((l) => l.formCode === "F06").length,
    };
}

export function computeAgingBuckets(leads: LeadRecord[]): Array<{ bucket: string; count: number }> {
    const open = getActiveLeads(leads).filter((l) => getStatusMeta(l.formCode, l.status).isOpen);
    return [
        { bucket: "0–24 giờ", count: open.filter((l) => l.agingHours <= 24).length },
        { bucket: "24–48 giờ", count: open.filter((l) => l.agingHours > 24 && l.agingHours <= 48).length },
        { bucket: "> 48 giờ", count: open.filter((l) => l.agingHours > 48).length },
    ];
}

export function computeTranslationCoverage(articles: ArticleRecord[]): Array<{ locale: LocaleCode; approved: number; total: number; pct: number }> {
    const total = articles.length || 1;
    return LOCALE_ORDER.map((locale) => {
        const approved = articles.filter((a) => {
            const st = a.locales[locale];
            return st === "APPROVED" || st === "SCHEDULED" || st === "PUBLISHED";
        }).length;
        return {
            locale,
            approved,
            total: articles.length,
            pct: Math.round((approved / total) * 100),
        };
    });
}

/**
 * Client-side PII detector for AI Studio DLP guard.
 * Blocks Vietnamese phone numbers (+84 / 0xxxxxxxxx), email addresses, and 12-digit CCCD.
 */
export function detectPiiInPrompt(text: string): { hasPii: boolean; reasons: string[] } {
    const reasons: string[] = [];
    if (/(?:\+?84|0)(?:[\s.\-]*\d){8,10}/.test(text)) {
        reasons.push("Phát hiện số điện thoại");
    }
    if (/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i.test(text)) {
        reasons.push("Phát hiện địa chỉ email");
    }
    if (/\b\d{12}\b/.test(text)) {
        reasons.push("Phát hiện chuỗi 12 số giống số CCCD");
    }
    return { hasPii: reasons.length > 0, reasons };
}
