export interface NiceScaleResult {
    min: number;
    max: number;
    step: number;
    ticks: number[];
}

/**
 * Computes mathematically clean Y-axis ticks starting at 0 using 1-2-5 step sizes.
 * Guarantees 4 to 6 ticks (inclusive) and max >= dataMax.
 */
export function niceTicks(dataMax: number, minTicks = 4, maxTicks = 6): NiceScaleResult {
    const safeMax = Number.isFinite(dataMax) && dataMax > 0 ? dataMax : 4;
    const desiredIntervals = Math.max(3, Math.min(maxTicks - 1, minTicks)); // target 4-5 intervals -> 5-6 ticks

    const roughStep = safeMax / desiredIntervals;
    const magnitude = Math.pow(10, Math.floor(Math.log10(roughStep)));
    const candidates = [1, 2, 5, 10];

    let chosenStep = magnitude;
    for (const mult of candidates) {
        const step = mult * magnitude;
        // Keep integer steps when dataMax >= 4 to avoid fractional lead counts
        const normalizedStep = safeMax >= 4 && step < 1 ? 1 : step;
        const top = Math.ceil(safeMax / normalizedStep) * normalizedStep;
        const tickCount = Math.round(top / normalizedStep) + 1;
        chosenStep = normalizedStep;
        if (tickCount >= minTicks && tickCount <= maxTicks && top >= safeMax) {
            break;
        }
    }

    let niceMax = Math.ceil(safeMax / chosenStep) * chosenStep;
    if (niceMax < safeMax) {
        niceMax += chosenStep;
    }

    // Adjust step up if tickCount exceeded maxTicks
    while (Math.round(niceMax / chosenStep) + 1 > maxTicks) {
        chosenStep *= 2;
        niceMax = Math.ceil(safeMax / chosenStep) * chosenStep;
    }

    const ticks: number[] = [];
    const stepsCount = Math.round(niceMax / chosenStep);
    for (let i = 0; i <= stepsCount; i++) {
        ticks.push(Number((i * chosenStep).toFixed(6)));
    }

    // Guarantee at least 4 ticks starting at 0
    while (ticks.length < minTicks) {
        niceMax = Number((niceMax + chosenStep).toFixed(6));
        ticks.push(niceMax);
    }

    return {
        min: 0,
        max: ticks[ticks.length - 1],
        step: chosenStep,
        ticks,
    };
}
