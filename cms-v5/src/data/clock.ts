export type ClockMode = "SYNTHETIC_FIXTURE" | "REAL_OPERATING";

/**
 * Deterministic synthetic anchor used across prototype fixtures (`INITIAL_LEADS`,
 * `INITIAL_JOBS`, `INITIAL_ARTICLES`, and `DAILY_7D_WINDOWS` / `PRIOR_*_BUCKETS`).
 *
 * Production contract (`apps/backend`, Wave P2+):
 * - NEVER rely on hardcoded anchor dates or browser `new Date()` for business time.
 * - Production Spring Boot services MUST derive operational timestamps, schedule
 *   validation (`scheduled_publish_at > now() + 60s` in `Asia/Ho_Chi_Minh`), and
 *   reporting windows from a backend-controlled, injectable `java.time.Clock` bean
 *   (and `Clock.fixed(...)` in deterministic automated tests).
 * - This prototype intentionally contains NO background publishing scheduler.
 */
export const SYNTHETIC_FIXTURE_ANCHOR = {
    isoDate: "2026-12-04",
    displayDate: "04/12/2026",
    isoTimestamp: "2026-12-04T08:35:00+07:00",
    epochMs: Date.parse("2026-12-04T08:35:00+07:00"),
    defaultScheduleLocal: "2026-12-05T09:00",
    defaultScheduleIso: "2026-12-05T09:00:00+07:00",
    window7dStartIso: "2026-11-28",
    window7dPriorStartIso: "2026-11-21",
    window7dPriorEndIso: "2026-11-27",
    window30dStartIso: "2026-11-05",
} as const;

export interface PrototypeClock {
    readonly mode: ClockMode;
    readonly timezone: "Asia/Ho_Chi_Minh";
    nowMs: () => number;
    todayIso: () => string;
    todayDisplay: () => string;
    timeHm: () => string;
    displayTimestamp: () => string;
    defaultScheduleInputLocal: () => string;
    defaultScheduleIso: () => string;
}

const GMT7_OFFSET_MS = 7 * 3_600_000;

function pad2(n: number): string {
    return String(n).padStart(2, "0");
}

function getGmt7Parts(epochMs: number): {
    year: number;
    month: string;
    day: string;
    hours: string;
    minutes: string;
} {
    const shifted = new Date(epochMs + GMT7_OFFSET_MS);
    return {
        year: shifted.getUTCFullYear(),
        month: pad2(shifted.getUTCMonth() + 1),
        day: pad2(shifted.getUTCDate()),
        hours: pad2(shifted.getUTCHours()),
        minutes: pad2(shifted.getUTCMinutes()),
    };
}

function buildClock(mode: ClockMode, nowProvider: () => number): PrototypeClock {
    const computeDefaultSchedule = () => {
        if (mode === "SYNTHETIC_FIXTURE" && nowProvider() === SYNTHETIC_FIXTURE_ANCHOR.epochMs) {
            return {
                local: SYNTHETIC_FIXTURE_ANCHOR.defaultScheduleLocal,
                iso: SYNTHETIC_FIXTURE_ANCHOR.defaultScheduleIso,
            };
        }
        const nextDayParts = getGmt7Parts(nowProvider() + 86_400_000);
        const local = `${nextDayParts.year}-${nextDayParts.month}-${nextDayParts.day}T09:00`;
        return { local, iso: `${local}:00+07:00` };
    };

    return {
        mode,
        timezone: "Asia/Ho_Chi_Minh",
        nowMs: nowProvider,
        todayIso: () => {
            const p = getGmt7Parts(nowProvider());
            return `${p.year}-${p.month}-${p.day}`;
        },
        todayDisplay: () => {
            const p = getGmt7Parts(nowProvider());
            return `${p.day}/${p.month}/${p.year}`;
        },
        timeHm: () => {
            const p = getGmt7Parts(nowProvider());
            return `${p.hours}:${p.minutes}`;
        },
        displayTimestamp: () => {
            const p = getGmt7Parts(nowProvider());
            return `${p.day}/${p.month}/${p.year} ${p.hours}:${p.minutes}`;
        },
        defaultScheduleInputLocal: () => computeDefaultSchedule().local,
        defaultScheduleIso: () => computeDefaultSchedule().iso,
    };
}

/**
 * Deterministic simulated fixture clock anchored to `2026-12-04T08:35:00+07:00`
 * (or custom fixed ISO timestamp for isolated tests).
 */
export function createFixedSyntheticClock(
    isoTimestamp: string = SYNTHETIC_FIXTURE_ANCHOR.isoTimestamp,
): PrototypeClock {
    const fixedMs = Date.parse(isoTimestamp);
    if (!Number.isFinite(fixedMs)) {
        throw new Error(`Invalid synthetic clock ISO timestamp: ${isoTimestamp}`);
    }
    return buildClock("SYNTHETIC_FIXTURE", () => fixedMs);
}

/**
 * Deterministic offset synthetic clock for explicit customer-demo time-shift scenarios
 * (still strictly anchor-based, never runs a hidden background scheduler).
 */
export function createOffsetSyntheticClock(offsetDays = 0): PrototypeClock {
    const normalized = Number.isFinite(offsetDays) ? Math.trunc(offsetDays) : 0;
    if (normalized === 0) return SYNTHETIC_FIXTURE_CLOCK;
    const shiftedMs = SYNTHETIC_FIXTURE_ANCHOR.epochMs + normalized * 86_400_000;
    return buildClock("SYNTHETIC_FIXTURE", () => shiftedMs);
}

/**
 * Real operating clock adapter (browser wall-clock by default, or injectable
 * `nowProvider` mirroring backend/test `Clock` injection).
 */
export function createRealOperatingClock(
    nowProvider: () => number = () => Date.now(),
): PrototypeClock {
    return buildClock("REAL_OPERATING", nowProvider);
}

export const SYNTHETIC_FIXTURE_CLOCK: PrototypeClock = createFixedSyntheticClock();
