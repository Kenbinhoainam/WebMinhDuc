import { describe, expect, it } from "vitest";
import {
    ADMIN_USERS,
    DEMO_AI_SANDBOXES,
    INITIAL_ARTICLES,
    INITIAL_DUPLICATE_GROUPS,
    INITIAL_JOBS,
    INITIAL_LEADS,
    INITIAL_PUBLIC_PAGES,
} from "./fixture";
import { FORM_ORDER, getAllowedTransitions, isValidStatusForForm } from "./lifecycles";
import {
    EMPTY_HISTORICAL_LEDGER,
    SYNTHETIC_HISTORICAL_LEDGER,
    computeDashboardSummary,
    computeFormPeriodBreakdown,
    computeFormTabCounts,
    computeSourceDistribution,
    computeWeeklyChartSeries,
    computeWorkQueue,
    detectPiiInPrompt,
    normalizeVietnamese,
} from "./selectors";

describe("V5.1 unified synthetic fixture, coherent analytics & lifecycle invariants", () => {
    it("maintains exact 60 synthetic leads and exact per-form distribution", () => {
        expect(INITIAL_LEADS).toHaveLength(60);
        const counts = computeFormTabCounts(INITIAL_LEADS);
        expect(counts.ALL).toBe(60);
        expect(counts.F01 + counts.F02 + counts.F03 + counts.F04 + counts.F05 + counts.F06).toBe(60);
        expect(counts.F01).toBe(15);
        expect(counts.F02).toBe(4);
        expect(counts.F03).toBe(24);
        expect(counts.F04).toBe(6);
        expect(counts.F05).toBe(5);
        expect(counts.F06).toBe(6);
    });

    it("ensures every lead uses a valid lifecycle status for its formCode", () => {
        for (const lead of INITIAL_LEADS) {
            expect(isValidStatusForForm(lead.formCode, lead.status)).toBe(true);
            expect(lead.referenceCode).toMatch(/^MDV-F0[1-6]-[A-Z0-9]{6}$/);
            expect(lead.phoneE164).toMatch(/^\+84 900 000 \d{3}$/);
            if (lead.email) {
                expect(lead.email).toMatch(/\.example$/);
            }
        }
    });

    it("enforces F03 duplicate export hold only on newer duplicates and never on non-F03", () => {
        const held = INITIAL_LEADS.filter((l) => l.exportHold === "DUPLICATE_REVIEW");
        expect(held.length).toBe(2);
        for (const l of held) {
            expect(l.formCode).toBe("F03");
        }
        const nonF03Held = INITIAL_LEADS.filter((l) => l.formCode !== "F03" && l.exportHold !== "NONE");
        expect(nonF03Held).toHaveLength(0);
        expect(INITIAL_DUPLICATE_GROUPS).toHaveLength(2);
    });

    it("keeps source distribution count sums equal to KPI total and percentages equal to 100", () => {
        for (const period of ["7d", "30d", "90d"] as const) {
            const summary = computeDashboardSummary(INITIAL_LEADS, INITIAL_JOBS, INITIAL_ARTICLES, period, {
                historicalLedger: SYNTHETIC_HISTORICAL_LEDGER,
            });
            const sumCounts = summary.distribution.reduce((acc, row) => acc + row.count, 0);
            const sumPct = summary.distribution.reduce((acc, row) => acc + row.pct, 0);
            expect(sumCounts).toBe(summary.totalLeads);
            expect(sumPct).toBe(100);
        }
        const dist = computeSourceDistribution(INITIAL_LEADS);
        expect(dist.reduce((acc, r) => acc + r.count, 0)).toBe(60);
        expect(dist.reduce((acc, r) => acc + r.pct, 0)).toBe(100);
    });

    it("keeps Dashboard KPI, chart series sums, and Reports breakdown 100% consistent across 7d/30d/90d", () => {
        const expectedLengths = { "7d": 7, "30d": 5, "90d": 6 } as const;
        for (const period of ["7d", "30d", "90d"] as const) {
            const summary = computeDashboardSummary(INITIAL_LEADS, INITIAL_JOBS, INITIAL_ARTICLES, period, {
                historicalLedger: SYNTHETIC_HISTORICAL_LEDGER,
            });
            const series = computeWeeklyChartSeries(INITIAL_LEADS, "ALL", period, {
                historicalLedger: SYNTHETIC_HISTORICAL_LEDGER,
            });
            const reportBreakdown = computeFormPeriodBreakdown(INITIAL_LEADS, period, {
                historicalLedger: SYNTHETIC_HISTORICAL_LEDGER,
            });

            expect(series).toHaveLength(expectedLengths[period]);
            const chartCurrentSum = series.reduce((s, p) => s + p.current, 0);
            const chartPriorSum = series.reduce((s, p) => s + p.prior, 0);

            expect(chartCurrentSum).toBe(summary.totalLeads);
            expect(chartCurrentSum).toBe(reportBreakdown.total);
            expect(chartPriorSum).toBe(summary.priorTotal);
            expect(chartPriorSum).toBe(reportBreakdown.priorTotal);

            const breakdownRowSum = reportBreakdown.rows.reduce((s, r) => s + r.total, 0);
            expect(breakdownRowSum).toBe(reportBreakdown.total);
            expect(reportBreakdown.openCount + reportBreakdown.closedCount).toBe(reportBreakdown.total);
        }

        // Verify exact form transition matrix invariants
        for (const formCode of FORM_ORDER) {
            const newTransitions = getAllowedTransitions(formCode, "NEW");
            expect(newTransitions.length).toBeGreaterThan(0);
        }
        expect(getAllowedTransitions("F03", "MERGED")).toHaveLength(0);
    });

    it("excludes erased leads across Dashboard, Reports, Charts, and Work Queue and handles empty arrays safely", () => {
        const target = INITIAL_LEADS[0];
        const withOneErased = INITIAL_LEADS.map((l, idx) =>
            idx === 0 ? { ...l, erasedAt: "04/12/2026 09:00" } : l,
        );
        const baseSummary = computeDashboardSummary(INITIAL_LEADS, INITIAL_JOBS, INITIAL_ARTICLES, "30d", {
            historicalLedger: SYNTHETIC_HISTORICAL_LEDGER,
        });
        const afterSummary = computeDashboardSummary(withOneErased, INITIAL_JOBS, INITIAL_ARTICLES, "30d", {
            historicalLedger: SYNTHETIC_HISTORICAL_LEDGER,
        });
        const afterSeries = computeWeeklyChartSeries(withOneErased, "ALL", "30d", {
            historicalLedger: SYNTHETIC_HISTORICAL_LEDGER,
        });
        const afterReport = computeFormPeriodBreakdown(withOneErased, "30d", {
            historicalLedger: SYNTHETIC_HISTORICAL_LEDGER,
        });
        const afterQueue = computeWorkQueue(withOneErased, 60);

        expect(afterSummary.totalLeads).toBe(baseSummary.totalLeads - 1);
        expect(afterSeries.reduce((s, p) => s + p.current, 0)).toBe(afterSummary.totalLeads);
        expect(afterReport.total).toBe(afterSummary.totalLeads);
        expect(afterQueue.some((q) => q.lead.id === target.id)).toBe(false);

        const emptySummary = computeDashboardSummary([], [], [], "90d");
        const emptySeries = computeWeeklyChartSeries([], "ALL", "90d");
        const emptyReport = computeFormPeriodBreakdown([], "90d");
        expect(emptySummary.totalLeads).toBe(0);
        expect(emptySummary.priorTotal).toBe(0);
        expect(emptySeries.every((p) => p.current === 0 && p.prior === 0)).toBe(true);
        expect(emptyReport.total).toBe(0);
    });

    it("separates active-record counting from synthetic historical ledger across empty, all-erased, and filtered datasets (no leads.length coupling)", () => {
        const allErased = INITIAL_LEADS.map((l) => ({ ...l, erasedAt: "04/12/2026 09:30" }));

        // 1. Active-only mode (historicalLedger: null / omitted): empty [] and all-erased [60 erased] behave identically across all periods
        for (const period of ["7d", "30d", "90d"] as const) {
            for (const dataset of [[], allErased]) {
                const summary = computeDashboardSummary(dataset, INITIAL_JOBS, INITIAL_ARTICLES, period, {
                    historicalLedger: null,
                });
                const series = computeWeeklyChartSeries(dataset, "ALL", period, { historicalLedger: null });
                const report = computeFormPeriodBreakdown(dataset, period, { historicalLedger: null });

                expect(summary.totalLeads).toBe(0);
                expect(summary.priorTotal).toBe(0);
                expect(summary.openCount).toBe(0);
                expect(summary.distribution.every((d) => d.count === 0 && d.pct === 0)).toBe(true);
                expect(series.every((p) => p.current === 0 && p.prior === 0)).toBe(true);
                expect(report.total).toBe(0);
                expect(report.priorTotal).toBe(0);
                expect(report.openCount).toBe(0);
                expect(report.closedCount).toBe(0);
            }
        }

        // 2. Explicit SYNTHETIC_HISTORICAL_LEDGER mode: empty [] and all-erased [60 erased] yield identical ledger totals (independent of leads.length!)
        for (const period of ["7d", "30d", "90d"] as const) {
            const emptyWithLedger = computeDashboardSummary([], INITIAL_JOBS, INITIAL_ARTICLES, period, {
                historicalLedger: SYNTHETIC_HISTORICAL_LEDGER,
            });
            const erasedWithLedger = computeDashboardSummary(allErased, INITIAL_JOBS, INITIAL_ARTICLES, period, {
                historicalLedger: SYNTHETIC_HISTORICAL_LEDGER,
            });
            const seriesEmpty = computeWeeklyChartSeries([], "ALL", period, {
                historicalLedger: SYNTHETIC_HISTORICAL_LEDGER,
            });
            const seriesErased = computeWeeklyChartSeries(allErased, "ALL", period, {
                historicalLedger: SYNTHETIC_HISTORICAL_LEDGER,
            });
            const reportEmpty = computeFormPeriodBreakdown([], period, {
                historicalLedger: SYNTHETIC_HISTORICAL_LEDGER,
            });
            const reportErased = computeFormPeriodBreakdown(allErased, period, {
                historicalLedger: SYNTHETIC_HISTORICAL_LEDGER,
            });

            expect(erasedWithLedger).toEqual(emptyWithLedger);
            expect(seriesErased).toEqual(seriesEmpty);
            expect(reportErased).toEqual(reportEmpty);

            expect(seriesErased.reduce((s, p) => s + p.current, 0)).toBe(erasedWithLedger.totalLeads);
            expect(seriesErased.reduce((s, p) => s + p.prior, 0)).toBe(erasedWithLedger.priorTotal);
            expect(reportErased.total).toBe(erasedWithLedger.totalLeads);
            expect(reportErased.priorTotal).toBe(erasedWithLedger.priorTotal);
            expect(reportErased.openCount).toBe(0);
            expect(reportErased.closedCount).toBe(reportErased.total);

            const pctSum = erasedWithLedger.distribution.reduce((s, d) => s + d.pct, 0);
            expect(pctSum).toBe(erasedWithLedger.totalLeads > 0 ? 100 : 0);
        }

        // Verify EMPTY_HISTORICAL_LEDGER matches null ledger behavior on empty/all-erased
        const emptyLedger90 = computeDashboardSummary(allErased, INITIAL_JOBS, INITIAL_ARTICLES, "90d", {
            historicalLedger: EMPTY_HISTORICAL_LEDGER,
        });
        expect(emptyLedger90.totalLeads).toBe(0);
        expect(emptyLedger90.priorTotal).toBe(0);

        // 3. Form-filtered KPI / Chart / Report consistency across 7d/30d/90d
        for (const formFilter of FORM_ORDER) {
            for (const period of ["7d", "30d", "90d"] as const) {
                const summary = computeDashboardSummary(INITIAL_LEADS, INITIAL_JOBS, INITIAL_ARTICLES, period, {
                    historicalLedger: SYNTHETIC_HISTORICAL_LEDGER,
                    formFilter,
                });
                const series = computeWeeklyChartSeries(INITIAL_LEADS, formFilter, period, {
                    historicalLedger: SYNTHETIC_HISTORICAL_LEDGER,
                });
                const report = computeFormPeriodBreakdown(INITIAL_LEADS, period, {
                    historicalLedger: SYNTHETIC_HISTORICAL_LEDGER,
                    formFilter,
                });

                expect(series.reduce((s, p) => s + p.current, 0)).toBe(summary.totalLeads);
                expect(series.reduce((s, p) => s + p.prior, 0)).toBe(summary.priorTotal);
                expect(report.total).toBe(summary.totalLeads);
                expect(report.priorTotal).toBe(summary.priorTotal);
                expect(report.rows.filter((r) => r.formCode !== formFilter).every((r) => r.total === 0)).toBe(true);
            }
        }

        // 4. Pre-filtered active subset without historical ledger never pulls in unrequested historical counts
        const f01Only = INITIAL_LEADS.filter((l) => l.formCode === "F01");
        const activeOnly90 = computeDashboardSummary(f01Only, INITIAL_JOBS, INITIAL_ARTICLES, "90d");
        const seriesActiveOnly90 = computeWeeklyChartSeries(f01Only, "ALL", "90d");
        const reportActiveOnly90 = computeFormPeriodBreakdown(f01Only, "90d");
        expect(activeOnly90.totalLeads).toBe(15);
        expect(seriesActiveOnly90.reduce((s, p) => s + p.current, 0)).toBe(15);
        expect(reportActiveOnly90.total).toBe(15);
    });

    it("orders work queue strictly DUPLICATE_REVIEW -> unassigned -> oldest open", () => {
        const queue = computeWorkQueue(INITIAL_LEADS, 6);
        expect(queue[0]?.priorityKind).toBe("DUPLICATE");
        expect(queue[1]?.priorityKind).toBe("DUPLICATE");
        expect(queue[2]?.priorityKind).toBe("UNASSIGNED");
    });

    it("preserves single ADMIN model, 14 child public pages, excludes AI-05/06, and detects PII", () => {
        expect(ADMIN_USERS.length).toBe(3);
        expect(INITIAL_PUBLIC_PAGES).toHaveLength(14);
        const aiCodes = DEMO_AI_SANDBOXES.map((d) => d.code);
        expect(aiCodes).not.toContain("AI-05");
        expect(aiCodes).not.toContain("AI-06");
        expect(normalizeVietnamese("Minh Đức Vina")).toBe("minh duc vina");
        expect(detectPiiInPrompt("Gọi số 0912345678").hasPii).toBe(true);
        expect(detectPiiInPrompt("Gửi tới test@company.example").hasPii).toBe(true);
        expect(detectPiiInPrompt("Cung ứng 120 công nhân tại KCN Yên Phong").hasPii).toBe(false);
    });
});
