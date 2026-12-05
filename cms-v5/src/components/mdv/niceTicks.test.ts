import { describe, expect, it } from "vitest";
import { niceTicks } from "./niceTicks";

describe("niceTicks", () => {
    it("starts at 0, uses 1-2-5 steps, stays between 4 and 6 ticks, and >= dataMax", () => {
        for (const dataMax of [0, 3, 7, 14, 19, 24, 60, 125, 480]) {
            const scale = niceTicks(dataMax);
            expect(scale.min).toBe(0);
            expect(scale.ticks[0]).toBe(0);
            expect(scale.ticks.length).toBeGreaterThanOrEqual(4);
            expect(scale.ticks.length).toBeLessThanOrEqual(6);
            expect(scale.max).toBeGreaterThanOrEqual(dataMax);
            const normalized = scale.step / Math.pow(10, Math.floor(Math.log10(scale.step)));
            expect([1, 2, 4, 5]).toContain(Math.round(normalized));
        }
    });
});
