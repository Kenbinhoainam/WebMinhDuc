import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { createOffsetSyntheticClock } from "./clock";
import {
    CMS_STATE_STORAGE_KEY,
    DEMO_BRIDGE_STORAGE_KEY,
    computePhoneFingerprint,
    createDefaultPersistedCmsState,
    ingestBridgeSubmissions,
    loadPersistedCmsState,
    persistCmsState,
    readBridgePayload,
    resetAllDemoStorage,
    syncBridgePublications,
} from "./demoAdapter";
import { computeDashboardSummary, computePeriodFormTotals } from "./selectors";

function installMemoryStorage(throwOnSet = false): Map<string, string> {
    const store = new Map<string, string>();
    const storageMock: Storage = {
        get length() {
            return store.size;
        },
        clear() {
            store.clear();
        },
        getItem(key) {
            return store.has(key) ? store.get(key)! : null;
        },
        key(index) {
            return [...store.keys()][index] ?? null;
        },
        removeItem(key) {
            store.delete(key);
        },
        setItem(key, value) {
            if (throwOnSet) throw new Error("QuotaExceededError");
            store.set(key, String(value));
        },
    };
    Object.defineProperty(globalThis, "window", {
        value: { localStorage: storageMock },
        configurable: true,
        writable: true,
    });
    return store;
}

describe("demoAdapter", () => {
    const originalWindow = globalThis.window;

    beforeEach(() => {
        installMemoryStorage(false);
    });

    afterEach(() => {
        if (originalWindow === undefined) {
            Reflect.deleteProperty(globalThis, "window");
        } else {
            Object.defineProperty(globalThis, "window", {
                value: originalWindow,
                configurable: true,
                writable: true,
            });
        }
    });

    it("recovers gracefully from corrupt JSON and incompatible schema versions", () => {
        globalThis.window.localStorage.setItem(CMS_STATE_STORAGE_KEY, "{broken-json");
        const corrupt = loadPersistedCmsState();
        expect(corrupt.recoveredFromError).toBe(true);
        expect(corrupt.warning).toBeTruthy();
        expect(corrupt.state.leads.length).toBeGreaterThan(0);

        globalThis.window.localStorage.setItem(
            CMS_STATE_STORAGE_KEY,
            JSON.stringify({ version: 999, leads: [] }),
        );
        const outdated = loadPersistedCmsState();
        expect(outdated.recoveredFromError).toBe(true);
        expect(globalThis.window.localStorage.getItem(CMS_STATE_STORAGE_KEY)).toBeNull();
    });

    it("reports storage errors cleanly and never persists sessionOnly blob media", () => {
        const baseline = createDefaultPersistedCmsState();
        const withBlob = {
            ...baseline,
            media: [
                {
                    id: "media-blob-test",
                    filename: "confidential-cv-scan.png",
                    src: "blob:https://demo.invalid/1234",
                    width: 600,
                    height: 400,
                    sizeBytes: 1024,
                    originType: "ILLUSTRATION" as const,
                    usageStatus: "APPROVED" as const,
                    defaultAlt: "Tạm thời",
                    defaultCaption: "",
                    usedIn: [],
                    uploadedAt: "04/12/2026",
                    sessionOnly: true,
                },
                ...baseline.media,
            ],
        };
        const saved = persistCmsState(withBlob);
        expect(saved.ok).toBe(true);

        const raw = globalThis.window.localStorage.getItem(CMS_STATE_STORAGE_KEY)!;
        expect(raw).not.toContain("blob:");
        expect(raw).not.toContain("media-blob-test");

        installMemoryStorage(true);
        const failed = persistCmsState(baseline);
        expect(failed.ok).toBe(false);
        expect(failed.error).toBeTruthy();
    });

    it("ingests Public bridge submissions idempotently and flags F03 duplicates without storing raw PII", () => {
        const fp = computePhoneFingerprint("0901 234 567");
        expect(fp).toBe(computePhoneFingerprint("+84 901-234-567"));

        globalThis.window.localStorage.setItem(
            DEMO_BRIDGE_STORAGE_KEY,
            JSON.stringify({
                version: 1,
                resetNonce: 0,
                clockOffsetDays: 0,
                submissions: [
                    {
                        id: "DEMO-1001",
                        referenceCode: "MDV-F03-D1001",
                        type: "F03",
                        contactName: "Ứng viên Demo Một",
                        phoneMasked: "+84 ••• ••• 567",
                        phoneLast3: "567",
                        phoneFingerprint: fp,
                        emailMasked: null,
                        company: "Khách demo",
                        context: "JOB-2026-01",
                        jobCode: "JOB-2026-01",
                        sourcePath: "/jobs/cong-nhan-lap-rap-bac-ninh",
                        locale: "vi",
                        attachmentMeta: [],
                        detailSummary: "",
                        createdAtIso: "2026-12-04T08:35:00+07:00",
                    },
                    {
                        id: "DEMO-1002",
                        referenceCode: "MDV-F03-D1002",
                        type: "F03",
                        contactName: "Ứng viên Demo Hai",
                        phoneMasked: "+84 ••• ••• 567",
                        phoneLast3: "567",
                        phoneFingerprint: fp,
                        emailMasked: null,
                        company: "Khách demo",
                        context: "JOB-2026-01",
                        jobCode: "JOB-2026-01",
                        sourcePath: "/jobs/cong-nhan-lap-rap-bac-ninh",
                        locale: "vi",
                        attachmentMeta: [],
                        detailSummary: "",
                        createdAtIso: "2026-12-04T08:36:00+07:00",
                    },
                ],
                publishedJobs: [],
                publishedArticles: [],
                publishedPages: [],
                corporateProfile: null,
                admissions: [],
            }),
        );

        const initial = createDefaultPersistedCmsState();
        const firstPass = ingestBridgeSubmissions(initial);
        expect(firstPass.addedLeadIds.length).toBe(2);

        const secondLead = firstPass.state.leads.find((l) => l.referenceCode === "MDV-F03-D1002");
        expect(secondLead?.exportHold).toBe("DUPLICATE_REVIEW");
        expect(firstPass.state.duplicateGroups.some((g) => g.leadRefs.includes("MDV-F03-D1002"))).toBe(true);

        // Idempotent second pass does not create duplicates
        const secondPass = ingestBridgeSubmissions(firstPass.state);
        expect(secondPass.addedLeadIds.length).toBe(0);
        expect(secondPass.state.leads.length).toBe(firstPass.state.leads.length);
    });

    it("syncs only ACTIVE jobs and PUBLISHED articles to the bridge and resets cleanly", () => {
        const state = createDefaultPersistedCmsState();
        const ok = syncBridgePublications(state);
        expect(ok).toBe(true);

        const bridge = readBridgePayload();
        expect(bridge.publishedJobs.length).toBe(state.jobs.filter((j) => j.status === "ACTIVE").length);
        expect(bridge.publishedArticles.length).toBe(state.articles.filter((a) => a.status === "PUBLISHED").length);

        const reset = resetAllDemoStorage();
        expect(reset.resetNonce).toBeGreaterThan(0);
        expect(readBridgePayload().submissions).toEqual([]);
    });

    it("evaluates shifted synthetic clock analytics across windows and job expiries", () => {
        const state = createDefaultPersistedCmsState();
        const baseTotals = computePeriodFormTotals(state.leads, "7d", {
            referenceDateIso: createOffsetSyntheticClock(0).todayIso(),
        });
        const shiftedClock = createOffsetSyntheticClock(7);
        const shiftedSummary = computeDashboardSummary(state.leads, state.jobs, state.articles, "7d", {
            referenceDateIso: shiftedClock.todayIso(),
        });
        expect(baseTotals.totalCurrent).toBeGreaterThan(0);
        expect(shiftedSummary.totalLeads).toBe(0);
        expect(shiftedSummary.priorTotal).toBe(baseTotals.totalCurrent);
    });

    it("scrubs blob: URLs from publishedSnapshot/revisions and redacts free-text PII on persist", () => {
        const state = createDefaultPersistedCmsState();
        const sessionMediaId = "med-session-tmp";
        state.media = [
            {
                id: sessionMediaId,
                filename: "local.png",
                src: "blob:http://localhost/abc",
                width: 100,
                height: 100,
                sizeBytes: 1200,
                originType: "COMPANY",
                usageStatus: "APPROVED",
                defaultAlt: "Alt",
                defaultCaption: "",
                uploadedAt: "04/12/2026",
                usedIn: [],
                sessionOnly: true,
            },
            ...state.media,
        ];
        state.articles[0] = {
            ...state.articles[0],
            coverAssetId: sessionMediaId,
            blocks: [{ id: "b-tmp", type: "image", src: "blob:http://localhost/abc", alt: "Tmp" }],
            publishedSnapshot: {
                ...(state.articles[0].publishedSnapshot ?? {
                    title: state.articles[0].title,
                    sapo: state.articles[0].sapo,
                    seoTitle: state.articles[0].seoTitle,
                    seoDescription: state.articles[0].seoDescription,
                    categoryId: state.articles[0].categoryId,
                    categoryLabel: state.articles[0].categoryLabel,
                    tags: state.articles[0].tags,
                    blocks: [],
                    version: 1,
                    publishedAt: state.articles[0].updatedAt,
                }),
                coverAssetId: sessionMediaId,
                blocks: [{ id: "b-snap", type: "image", src: "blob:http://localhost/abc", alt: "Tmp" }],
            },
            revisions: [
                {
                    id: "rev-tmp",
                    version: 1,
                    createdAt: "04/12 09:00",
                    author: "Test",
                    summary: "Snap",
                    title: state.articles[0].title,
                    sapo: state.articles[0].sapo,
                    coverAssetId: sessionMediaId,
                    blocks: [{ id: "b-rev", type: "image", src: "blob:http://localhost/abc", alt: "Tmp" }],
                },
            ],
        };
        state.leads.unshift({
            ...state.leads[0],
            id: "lead-demo-free-text",
            referenceCode: "MDV-F01-DFREE",
            note: "Call 0987 654 321 or email hr.secret@realcompany.com and CCCD 001099012345",
        });

        persistCmsState(state);
        const raw = window.localStorage.getItem(CMS_STATE_STORAGE_KEY) || "";
        expect(raw).not.toContain("blob:");
        expect(raw).not.toContain("0987 654 321");
        expect(raw).not.toContain("hr.secret@realcompany.com");
        expect(raw).not.toContain("001099012345");
    });
});
