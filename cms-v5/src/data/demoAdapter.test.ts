import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { createOffsetSyntheticClock } from "./clock";
import {
    CMS_DEMO_SCHEMA_VERSION,
    CMS_STATE_STORAGE_KEY,
    DEMO_BRIDGE_STORAGE_KEY,
    computePhoneFingerprint,
    createDefaultPersistedCmsState,
    ingestBridgeSubmissions,
    loadPersistedCmsState,
    parsePersistedCmsState,
    persistCmsState,
    readBridgePayload,
    resetAllDemoStorage,
    scrubBridgeSubmission,
    syncBridgePublications,
} from "./demoAdapter";
import {
    applyArticleTransition,
    executeAtomicSaveAndTransition,
    hasLivePublishedSnapshot,
    prepareSavedArticleRecord,
    syncApprovedTranslationOnSnapshot,
} from "@/screens/editorial/editorialWorkflow";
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

        const baselineV1 = { ...createDefaultPersistedCmsState(), version: 1 };
        const migrated = parsePersistedCmsState(JSON.stringify(baselineV1));
        expect(migrated.recoveredFromError).toBe(false);
        expect(migrated.state.version).toBe(CMS_DEMO_SCHEMA_VERSION);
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

    it("syncs only ACTIVE jobs and live published snapshots to the bridge and resets cleanly", () => {
        const state = createDefaultPersistedCmsState();
        const ok = syncBridgePublications(state);
        expect(ok).toBe(true);

        const bridge = readBridgePayload();
        expect(bridge.publishedJobs.length).toBe(state.jobs.filter((j) => j.status === "ACTIVE").length);
        expect(bridge.publishedArticles.length).toBe(
            state.articles.filter((a) => hasLivePublishedSnapshot(a)).length,
        );

        const reset = resetAllDemoStorage();
        expect(reset.resetNonce).toBeGreaterThan(0);
        expect(readBridgePayload().submissions).toEqual([]);
    });

    it("FINAL-01: keeps published snapshot A live when edited to draft B and bridges only approved non-stale translations", () => {
        const state = createDefaultPersistedCmsState();
        const art03 = state.articles.find((a) => a.id === "art-03")!;
        const originalPublishedTitle = art03.publishedSnapshot!.title;

        // Initial sync: art-03 has en=PUBLISHED, ko=APPROVED, zh-Hans=STALE, ja=DRAFT
        syncBridgePublications(state);
        let bridgedArt = readBridgePayload().publishedArticles.find((a) => a.id === "art-03")!;
        expect(bridgedArt).toBeTruthy();
        expect(bridgedArt.title).toBe(originalPublishedTitle);
        expect(bridgedArt.translations.en?.approved).toBe(true);
        expect(bridgedArt.translations.ko?.approved).toBe(true);
        expect(bridgedArt.translations["zh-Hans"]).toBeUndefined();
        expect(bridgedArt.translations.ja).toBeUndefined();

        // Save working draft B while live snapshot A must remain unchanged on the Public bridge
        const draftEdit = executeAtomicSaveAndTransition(
            art03,
            { ...art03, title: "Bản nháp B chưa duyệt", sapo: "Nội dung nháp B chưa công bố" },
            "DRAFT",
            "Thảo Vy",
            "05/12/2026 09:00",
        );
        expect(draftEdit.ok).toBe(true);
        if (!draftEdit.ok) return;

        // Even saving or approving a Draft B EN/zh-Hans translation MUST NOT overwrite Published Revision A's live snapshot
        const draftBWithEnApproval = syncApprovedTranslationOnSnapshot(draftEdit.article, "en", {
            status: "APPROVED",
            title: "UNAPPROVED EN DRAFT",
            summary: "Draft B EN summary",
            body: "Draft B EN body",
            seoTitle: "Draft B EN SEO",
            seoDesc: "Draft B EN Desc",
            updatedAt: "05/12/2026 09:05",
        });
        expect(draftBWithEnApproval.publishedSnapshot?.approvedTranslations?.en?.title).toBe(
            art03.publishedSnapshot!.approvedTranslations!.en!.title,
        );
        expect(draftBWithEnApproval.publishedSnapshot?.approvedTranslations?.en?.sourceVersion).toBe(1);

        // Marking Draft B EN as STALE or MISSING must also preserve Revision A's live snapshot EN
        const draftBWithStale = syncApprovedTranslationOnSnapshot(draftBWithEnApproval, "en", {
            status: "STALE",
            title: "UNAPPROVED EN DRAFT",
            summary: "",
            body: "",
            seoTitle: "",
            seoDesc: "",
            updatedAt: "05/12/2026 09:06",
        });
        expect(draftBWithStale.publishedSnapshot?.approvedTranslations?.en?.title).toBe(
            art03.publishedSnapshot!.approvedTranslations!.en!.title,
        );

        // Mismatched sourceVersion/sourceContentHash is ignored even against PUBLISHED state
        const mismatchedVersionSync = syncApprovedTranslationOnSnapshot(art03, "en", {
            status: "APPROVED",
            title: "Wrong Source Version EN",
            summary: "Wrong",
            body: "Wrong",
            seoTitle: "",
            seoDesc: "",
            updatedAt: "05/12/2026 09:07",
            sourceVersion: 99,
        });
        expect(mismatchedVersionSync.publishedSnapshot?.approvedTranslations?.en?.title).toBe(
            art03.publishedSnapshot!.approvedTranslations!.en!.title,
        );

        const stateWithDraftB = {
            ...state,
            articles: state.articles.map((a) => (a.id === "art-03" ? draftBWithEnApproval : a)),
            translations: state.translations.map((t) =>
                t.entityCode === "ART-2026-03"
                    ? {
                          ...t,
                          locales: {
                              ...t.locales,
                              en: { ...t.locales.en, status: "APPROVED" as const, title: "UNAPPROVED EN DRAFT" },
                          },
                      }
                    : t,
            ),
        };

        syncBridgePublications(stateWithDraftB);
        bridgedArt = readBridgePayload().publishedArticles.find((a) => a.id === "art-03")!;
        expect(bridgedArt.title).toBe(originalPublishedTitle);
        expect(bridgedArt.sapo).not.toContain("nháp B");
        expect(bridgedArt.translations.en?.title).toBe(art03.publishedSnapshot!.approvedTranslations!.en!.title);
        expect(bridgedArt.translations.en?.title).not.toBe("UNAPPROVED EN DRAFT");

        // Approve & republish B -> VI updates to B and EN becomes STALE until re-approved
        const reapproved = applyArticleTransition(draftEdit.article, "APPROVED", "Thảo Vy", "05/12/2026 09:10");
        const republished = applyArticleTransition(reapproved, "PUBLISHED", "Thảo Vy", "05/12/2026 09:15");
        const stateAfterRepublish = {
            ...state,
            articles: state.articles.map((a) => (a.id === "art-03" ? republished : a)),
        };
        syncBridgePublications(stateAfterRepublish);
        bridgedArt = readBridgePayload().publishedArticles.find((a) => a.id === "art-03")!;
        expect(bridgedArt.title).toBe("Bản nháp B chưa duyệt");
        expect(bridgedArt.translations.en).toBeUndefined();

        // Re-approve EN for new snapshot B -> EN appears again bound to B's sourceVersion & sourceContentHash
        const withApprovedEnB = syncApprovedTranslationOnSnapshot(republished, "en", {
            status: "APPROVED",
            title: "Approved EN for B",
            summary: "Approved summary for B",
            body: "Approved body for B",
            seoTitle: "SEO B",
            seoDesc: "Desc B",
            updatedAt: "05/12/2026 09:20",
            sourceVersion: republished.publishedSnapshot!.sourceVersion,
            sourceContentHash: republished.publishedSnapshot!.sourceContentHash,
        });
        syncBridgePublications({
            ...stateAfterRepublish,
            articles: stateAfterRepublish.articles.map((a) => (a.id === "art-03" ? withApprovedEnB : a)),
        });
        bridgedArt = readBridgePayload().publishedArticles.find((a) => a.id === "art-03")!;
        expect(bridgedArt.translations.en?.title).toBe("Approved EN for B");
        expect(bridgedArt.translations.en?.approved).toBe(true);
    });

    it("FINAL-02: sanitizes edits to existing fixture leads and all free-text fields without bypass", () => {
        const state = createDefaultPersistedCmsState();
        // Edit existing fixture lead (INITIAL_LEADS[0]) with raw PII
        state.leads[0] = {
            ...state.leads[0],
            phoneE164: "+84 912 345 678",
            email: "real.ceo@enterprise.vn",
            note: "Gọi trực tiếp 0988777666 hoặc real.person@gmail.com CCCD 001098765432",
        };
        state.jobs[0] = {
            ...state.jobs[0],
            summary: "Liên hệ 0911222333 để nhận việc",
        };
        state.corporateProfile = {
            ...state.corporateProfile,
            summary: "Email secret@example.invalid hoặc 0909888777",
        };

        persistCmsState(state);
        const raw = globalThis.window.localStorage.getItem(CMS_STATE_STORAGE_KEY)!;
        expect(raw).not.toContain("912 345 678");
        expect(raw).not.toContain("real.ceo@enterprise.vn");
        expect(raw).not.toContain("0988777666");
        expect(raw).not.toContain("real.person@gmail.com");
        expect(raw).not.toContain("001098765432");
        expect(raw).not.toContain("0911222333");
        expect(raw).not.toContain("secret@example.invalid");
        expect(raw).not.toContain("0909888777");

        const reloaded = loadPersistedCmsState().state;
        expect(reloaded.leads[0].phoneE164).toBe("+84 ••• ••• 678");
        expect(reloaded.leads[0].email).toBe("r***@enterprise.vn");
    });

    it("FINAL-03 & FINAL-05: handles 3+ duplicate ingest/erasure without resurrection and blocks stale multi-tab overwrites", () => {
        const fp = computePhoneFingerprint("0903 111 222");
        const mkSub = (n: number) => ({
            id: `DEMO-300${n}`,
            referenceCode: `MDV-F03-D300${n}`,
            type: "F03" as const,
            contactName: `Ứng viên Nhóm Ba #${n}`,
            phoneMasked: "+84 ••• ••• 222",
            phoneLast3: "222",
            phoneFingerprint: fp,
            emailMasked: null,
            company: "Khách demo",
            context: "JOB-2026-01",
            jobCode: "JOB-2026-01",
            sourcePath: "/jobs/cong-nhan-lap-rap-bac-ninh",
            locale: "vi",
            attachmentMeta: [],
            detailSummary: "",
            createdAtIso: `2026-12-04T09:0${n}:00+07:00`,
        });

        globalThis.window.localStorage.setItem(
            DEMO_BRIDGE_STORAGE_KEY,
            JSON.stringify({
                version: 1,
                resetNonce: 0,
                clockOffsetDays: 0,
                submissions: [mkSub(1), mkSub(2), mkSub(3)],
                publishedJobs: [],
                publishedArticles: [],
                publishedPages: [],
                corporateProfile: null,
                admissions: [],
            }),
        );

        const initial = createDefaultPersistedCmsState();
        const ingested = ingestBridgeSubmissions(initial);
        expect(ingested.addedLeadIds).toHaveLength(3);
        const grp = ingested.state.duplicateGroups.find((g) => g.leadRefs.includes("MDV-F03-D3003"))!;
        expect(grp.leadRefs).toEqual(["MDV-F03-D3001", "MDV-F03-D3002", "MDV-F03-D3003"]);
        for (const ref of grp.leadRefs) {
            expect(ingested.state.leads.find((l) => l.referenceCode === ref)?.exportHold).toBe("DUPLICATE_REVIEW");
        }

        // Scrubbing #1 from bridge + adding tombstone prevents reload resurrection
        const removed = scrubBridgeSubmission({ referenceCode: "MDV-F03-D3001" });
        expect(removed).toEqual(["DEMO-3001"]);
        const stateAfterTombstone = {
            ...ingested.state,
            erasedSubmissionIds: ["DEMO-3001"],
            erasedReferenceCodes: ["MDV-F03-D3001"],
        };
        // Even if DEMO-3001 somehow stays in bridge, re-ingest ignores tombstoned submission/ref
        globalThis.window.localStorage.setItem(
            DEMO_BRIDGE_STORAGE_KEY,
            JSON.stringify({ ...readBridgePayload(), submissions: [mkSub(1), mkSub(2), mkSub(3)] }),
        );
        const reingested = ingestBridgeSubmissions({
            ...stateAfterTombstone,
            ingestedSubmissionIds: stateAfterTombstone.ingestedSubmissionIds.filter((id) => id !== "DEMO-3001"),
            leads: stateAfterTombstone.leads.filter((l) => l.referenceCode !== "MDV-F03-D3001"),
        });
        expect(reingested.addedLeadIds).toHaveLength(0);

        // Multi-tab OCC: Tab A commits revision 1 -> stale Tab B at revision 0 is blocked
        const tabA = persistCmsState({ ...initial, stateRevision: 1 }, { expectedResetEpoch: 0, expectedRevision: 0 });
        expect(tabA.ok).toBe(true);
        const staleTabB = persistCmsState(
            { ...initial, stateRevision: 1 },
            { expectedResetEpoch: 0, expectedRevision: 0 },
        );
        expect(staleTabB.ok).toBe(false);
        expect(staleTabB.staleWriteBlocked).toBe(true);

        // Reset bumps resetEpoch -> old tab with resetEpoch 0 is blocked from resurrecting data
        const afterReset = resetAllDemoStorage();
        expect(afterReset.resetEpoch).toBeGreaterThan(0);
        const preResetTabWrite = persistCmsState(
            { ...initial, stateRevision: 2 },
            { expectedResetEpoch: 0, expectedRevision: 1 },
        );
        expect(preResetTabWrite.ok).toBe(false);
        expect(preResetTabWrite.staleWriteBlocked).toBe(true);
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

    it("CMS-PII-V2: never persists unmasked synthetic phones/emails in localStorage while preserving F03 duplicate matching and cleaning erased fingerprints", () => {
        const state = createDefaultPersistedCmsState();
        // Even default created state holds masked PII + pre-seeded fingerprints
        expect(state.leads.some((l) => l.phoneE164.includes("900 000"))).toBe(false);
        expect(state.leads.some((l) => l.phoneE164.startsWith("+84 ••• •••"))).toBe(true);

        // Add synthetic lead into audit text to verify audit scrubbing on persist
        state.auditEvents.unshift({
            id: "aud-leak-attempt",
            at: "08/12/2026 10:00",
            actorName: "Thảo Vy",
            action: "PII_REVEAL_PHONE",
            objectCode: state.leads[0].referenceCode,
            ipMasked: "113.190.•••.40",
            detail: "Viewed +84 900 000 001 and lan.nguyen@partner-demo.example",
        });

        persistCmsState(state);
        const rawStored = window.localStorage.getItem(CMS_STATE_STORAGE_KEY) || "";
        expect(rawStored).not.toContain("900 000");
        expect(rawStored).not.toContain("0900000001");
        expect(rawStored).not.toContain("lan.nguyen@partner-demo.example");
        expect(rawStored).toContain("[PHONE-REDACTED]");
        expect(rawStored).toContain("[EMAIL-REDACTED]");

        // Erasing an INITIAL_LEADS item scrubs its bridgePhoneFingerprint on persist
        const firstLeadId = state.leads[0].id;
        expect(state.bridgePhoneFingerprints[firstLeadId]).toBeTruthy();
        const afterErase = {
            ...state,
            leads: state.leads.map((l) =>
                l.id === firstLeadId ? { ...l, erasedAt: "08/12/2026 10:05" } : l,
            ),
        };
        persistCmsState(afterErase);
        const reloadedErased = loadPersistedCmsState().state;
        expect(reloadedErased.bridgePhoneFingerprints[firstLeadId]).toBeUndefined();
    });

    it("MDS-REC-01 WP-R4: keeps live publishedSnapshot.isFeatured isolated from unpublished draft edits until republished", () => {
        const state = createDefaultPersistedCmsState();
        syncBridgePublications(state);
        const pubBefore = readBridgePayload().publishedArticles.find((a) => a.id === "art-03");
        expect(pubBefore?.isFeatured).toBe(true);

        const art03 = state.articles.find((a) => a.id === "art-03")!;
        const demotedDraft = prepareSavedArticleRecord(
            art03,
            { ...art03, isFeatured: false },
            "Thảo Vy",
            "04/12/2026 09:30",
        );
        expect(demotedDraft.status).toBe("DRAFT");
        expect(demotedDraft.hasUnpublishedChanges).toBe(true);
        expect(demotedDraft.isFeatured).toBe(false);

        const nextState = {
            ...state,
            articles: state.articles.map((a) => (a.id === "art-03" ? demotedDraft : a)),
        };
        syncBridgePublications(nextState);

        const pubWhileEditingDraft = readBridgePayload().publishedArticles.find((a) => a.id === "art-03");
        expect(pubWhileEditingDraft?.isFeatured).toBe(true);

        // Republishing updates the live publishedSnapshot.isFeatured cleanly
        const approved = executeAtomicSaveAndTransition(
            demotedDraft,
            demotedDraft,
            "APPROVED",
            "Thảo Vy",
            "04/12/2026 09:35",
        );
        expect(approved.ok).toBe(true);
        if (!approved.ok) return;
        const republished = executeAtomicSaveAndTransition(
            approved.article,
            approved.article,
            "PUBLISHED",
            "Thảo Vy",
            "04/12/2026 09:40",
        );
        expect(republished.ok).toBe(true);
        if (!republished.ok) return;
        expect(republished.article.publishedSnapshot?.isFeatured).toBe(false);
        syncBridgePublications({
            ...nextState,
            articles: nextState.articles.map((a) => (a.id === "art-03" ? republished.article : a)),
        });
        expect(readBridgePayload().publishedArticles.find((a) => a.id === "art-03")?.isFeatured).toBe(false);

        // Legacy persisted snapshot without boolean isFeatured backfills deterministically
        // without leaking mid-draft mutations
        const legacyState = createDefaultPersistedCmsState();
        legacyState.articles = legacyState.articles.map((a) => {
            if (a.id !== "art-03" || !a.publishedSnapshot) return a;
            const { isFeatured: _omit, ...legacySnapshot } = a.publishedSnapshot;
            return {
                ...a,
                status: "DRAFT" as const,
                hasUnpublishedChanges: true,
                isFeatured: false,
                publishedSnapshot: legacySnapshot as typeof a.publishedSnapshot,
            };
        });
        const migrated = parsePersistedCmsState(JSON.stringify(legacyState)).state;
        const migratedArt03 = migrated.articles.find((a) => a.id === "art-03");
        expect(migratedArt03?.publishedSnapshot?.isFeatured).toBe(true);
    });
});
