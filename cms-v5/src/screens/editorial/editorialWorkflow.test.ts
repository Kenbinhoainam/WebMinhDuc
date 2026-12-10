import { describe, expect, it } from "vitest";
import {
    SYNTHETIC_FIXTURE_ANCHOR,
    SYNTHETIC_FIXTURE_CLOCK,
    createFixedSyntheticClock,
    createRealOperatingClock,
} from "@/data/clock";
import { INITIAL_ARTICLES, INITIAL_MEDIA, type ArticleRecord, type MediaAsset } from "@/data/fixture";
import {
    applyArticleTransition,
    canPublishLocale,
    computeArticleContentFingerprint,
    executeAtomicSaveAndTransition,
    getAllowedArticleTransitions,
    hasLivePublishedSnapshot,
    isApprovalValidForCurrentContent,
    prepareSavedArticleRecord,
    restoreRevisionWithPreRestore,
    validateArticleSaveAndTransition,
    validateArticleTransition,
} from "./editorialWorkflow";

function cloneArticle(id: string): ArticleRecord {
    const found = INITIAL_ARTICLES.find((a) => a.id === id);
    if (!found) throw new Error(`Missing fixture article ${id}`);
    return structuredClone(found);
}

describe("Editorial workflow §7.1–7.4 canonical state machine", () => {
    it("enforces allowed transitions (§7.1 single-ADMIN fast path) and rejects invalid shortcuts", () => {
        const draftArt = cloneArticle("art-04");
        expect(getAllowedArticleTransitions(draftArt)).toEqual(["IN_REVIEW", "APPROVED", "ARCHIVED"]);
        expect(validateArticleTransition(draftArt, "PUBLISHED").ok).toBe(false);
        expect(validateArticleTransition(draftArt, "SCHEDULED").ok).toBe(false);
        expect(validateArticleTransition(draftArt, "APPROVED").ok).toBe(true);

        const schedArt = cloneArticle("art-01");
        expect(getAllowedArticleTransitions(schedArt)).toEqual(["APPROVED", "PUBLISHED", "DRAFT", "ARCHIVED"]);

        const pubArt = cloneArticle("art-03");
        expect(getAllowedArticleTransitions(pubArt)).toEqual(["DRAFT", "ARCHIVED"]);
    });

    it("enforces unified readiness (title, author != admin, image alt, cover/SEO/OG/rights on approve+, schedule > now+60s)", () => {
        const draftArt = cloneArticle("art-04");
        draftArt.title = "  ";
        expect(validateArticleTransition(draftArt, "IN_REVIEW").errors.some((e) => e.includes("tiêu đề"))).toBe(true);

        const adminArt = cloneArticle("art-04");
        adminArt.authorDisplay = "admin";
        expect(validateArticleTransition(adminArt, "IN_REVIEW").ok).toBe(false);

        const noCoverArt = cloneArticle("art-04");
        noCoverArt.coverAssetId = null;
        expect(validateArticleTransition(noCoverArt, "IN_REVIEW").ok).toBe(true);
        expect(validateArticleTransition(noCoverArt, "APPROVED").ok).toBe(false);

        const manualOgMissingAsset = cloneArticle("art-04");
        manualOgMissingAsset.ogMode = "MANUAL";
        manualOgMissingAsset.ogAssetId = null;
        expect(validateArticleTransition(manualOgMissingAsset, "APPROVED").ok).toBe(false);

        const pendingRightsMedia = new Map<string, Pick<MediaAsset, "id" | "filename" | "usageStatus">>(
            INITIAL_MEDIA.map((m) => [
                m.id,
                m.id === "media-01" ? { ...m, usageStatus: "PENDING_RIGHTS" } : m,
            ]),
        );
        expect(
            validateArticleTransition(cloneArticle("art-04"), "APPROVED", { mediaById: pendingRightsMedia }).ok,
        ).toBe(false);

        const missingAltArt = cloneArticle("art-01");
        const imgBlock = missingAltArt.blocks.find((b) => b.type === "image");
        if (imgBlock) imgBlock.alt = "  ";
        expect(validateArticleTransition(missingAltArt, "PUBLISHED").ok).toBe(false);

        const apprArt = cloneArticle("art-02");
        const approved = applyArticleTransition(apprArt, "APPROVED", "Thảo Vy", "04/12/2026 09:00");
        expect(validateArticleTransition(approved, "SCHEDULED", { scheduledAt: "2026-12-04T08:35:30+07:00" }).ok).toBe(false);
    });

    it("transitions IN_REVIEW -> APPROVED -> SCHEDULED -> APPROVED (cancel clears scheduledAt but retains approval)", () => {
        let art = cloneArticle("art-02"); // IN_REVIEW
        art = applyArticleTransition(art, "APPROVED", "Thảo Vy", "04/12/2026 09:00");
        expect(art.status).toBe("APPROVED");
        expect(art.approvedBy).toBe("Thảo Vy");
        expect(art.approvedAt).toBe("04/12/2026 09:00");
        expect(art.approvedContentHash).toBe(computeArticleContentFingerprint(art));
        expect(art.approvedRevisionVersion).toBeGreaterThanOrEqual(2);

        art = applyArticleTransition(art, "SCHEDULED", "Thảo Vy", "04/12/2026 09:05", {
            scheduledAt: "2026-12-06T10:00:00+07:00",
        });
        expect(art.status).toBe("SCHEDULED");
        expect(art.scheduledAt).toBe("2026-12-06T10:00:00+07:00");
        expect(isApprovalValidForCurrentContent(art)).toBe(true);

        // Cancelling schedule returns to APPROVED, NOT DRAFT, and keeps original approval stamp
        art = applyArticleTransition(art, "APPROVED", "Thảo Vy", "04/12/2026 09:10");
        expect(art.status).toBe("APPROVED");
        expect(art.scheduledAt).toBeNull();
        expect(art.approvedBy).toBe("Thảo Vy");
        expect(art.approvedAt).toBe("04/12/2026 09:00");
        expect(isApprovalValidForCurrentContent(art)).toBe(true);
    });

    it("gates non-Vietnamese locale publish until Vietnamese source is SCHEDULED or PUBLISHED", () => {
        const draftArt = cloneArticle("art-04");
        expect(canPublishLocale(draftArt, "vi").ok).toBe(true);
        expect(canPublishLocale(draftArt, "en").ok).toBe(false);

        const schedArt = cloneArticle("art-01");
        expect(canPublishLocale(schedArt, "en").ok).toBe(true);

        const pubArt = cloneArticle("art-03");
        expect(canPublishLocale(pubArt, "ko").ok).toBe(true);
    });

    it("preserves publishedSnapshot when editing a PUBLISHED article to DRAFT and marks PUBLISHED/APPROVED locales STALE on vi republish", () => {
        const art = cloneArticle("art-03"); // PUBLISHED, en=PUBLISHED, ko=APPROVED, ja=DRAFT
        const originalPublishedTitle = art.title;

        // Edit published copy -> moves working copy to DRAFT while keeping live snapshot untouched
        const editedDraft = prepareSavedArticleRecord(
            art,
            { ...art, title: "Tiêu đề mới đang biên tập Q1/2027", coverAssetId: "media-02" },
            "Thảo Vy",
            "04/12/2026 10:00",
            "Chỉnh sửa cập nhật số liệu mới",
        );
        expect(editedDraft.status).toBe("DRAFT");
        expect(editedDraft.approvedBy).toBeNull();
        expect(editedDraft.approvedContentHash).toBeNull();
        expect(editedDraft.hasUnpublishedChanges).toBe(true);
        expect(editedDraft.publishedSnapshot?.title).toBe(originalPublishedTitle);
        expect(editedDraft.publishedSnapshot?.coverAssetId).toBe("media-03");
        expect(editedDraft.title).toBe("Tiêu đề mới đang biên tập Q1/2027");
        expect(editedDraft.locales.en).toBe("PUBLISHED"); // saving draft must NOT mark non-vi STALE
        expect(canPublishLocale(editedDraft, "en").ok).toBe(true);

        // Approve & republish updated Vietnamese copy -> en (PUBLISHED) & ko (APPROVED) flip to STALE
        const approved = applyArticleTransition(editedDraft, "IN_REVIEW", "Thảo Vy", "04/12/2026 10:05");
        const approvedOk = applyArticleTransition(approved, "APPROVED", "Thảo Vy", "04/12/2026 10:06");
        expect(approvedOk.publishedSnapshot?.title).toBe(originalPublishedTitle);
        const republished = applyArticleTransition(approvedOk, "PUBLISHED", "Thảo Vy", "04/12/2026 10:10");

        expect(republished.status).toBe("PUBLISHED");
        expect(republished.hasUnpublishedChanges).toBe(false);
        expect(republished.publishedSnapshot?.title).toBe("Tiêu đề mới đang biên tập Q1/2027");
        expect(republished.publishedSnapshot?.coverAssetId).toBe("media-02");
        expect(republished.locales.vi).toBe("PUBLISHED");
        expect(republished.locales.en).toBe("STALE");
        expect(republished.locales.ko).toBe("STALE");
        expect(republished.locales["zh-Hans"]).toBe("STALE");
        expect(republished.locales.ja).toBe("DRAFT"); // unapproved draft remains DRAFT
    });

    it("creates PRE_RESTORE revision before restoring target version into DRAFT while keeping publishedSnapshot intact", () => {
        const pubArt = cloneArticle("art-03");
        const draftEditing = applyArticleTransition(
            { ...pubArt, title: "Tiêu đề nháp tạm thời trước khôi phục" },
            "DRAFT",
            "Thảo Vy",
            "04/12/2026 11:00",
        );

        const targetRevId = draftEditing.revisions[draftEditing.revisions.length - 1]!.id;
        const restored = restoreRevisionWithPreRestore(draftEditing, targetRevId, "Thảo Vy", "04/12/2026 11:05");

        expect(restored.status).toBe("DRAFT");
        expect(restored.approvedBy).toBeNull();
        expect(restored.approvedContentHash).toBeNull();
        expect(restored.approvedRevisionVersion).toBeNull();
        expect(restored.revisions[0]?.triggerKind).toBe("PRE_RESTORE");
        expect(restored.revisions[0]?.title).toBe("Tiêu đề nháp tạm thời trước khôi phục");
        expect(restored.title).toBe(draftEditing.revisions[draftEditing.revisions.length - 1]!.title);
        expect(restored.publishedSnapshot?.title).toBe(pubArt.title);
        expect(validateArticleTransition(restored, "PUBLISHED").ok).toBe(false);
    });

    it("clears live snapshot when ARCHIVED and prevents resurrection on ARCHIVED -> DRAFT", () => {
        const pubArt = cloneArticle("art-03");
        const archived = applyArticleTransition(pubArt, "ARCHIVED", "Thảo Vy", "04/12/2026 11:30");
        expect(archived.status).toBe("ARCHIVED");
        expect(archived.publishedSnapshot).toBeNull();
        expect(hasLivePublishedSnapshot(archived)).toBe(false);
        expect(canPublishLocale(archived, "en").ok).toBe(false);

        const reopened = applyArticleTransition(archived, "DRAFT", "Thảo Vy", "04/12/2026 11:35");
        expect(reopened.status).toBe("DRAFT");
        expect(reopened.publishedSnapshot).toBeNull();
        expect(hasLivePublishedSnapshot(reopened)).toBe(false);
        expect(canPublishLocale(reopened, "en").ok).toBe(false);
    });
});

describe("Editorial approval integrity regressions (V5.1 conformance patch)", () => {
    it("REPRO/FIX: blocks APPROVED -> edit approved content -> immediate PUBLISHED or SCHEDULED", () => {
        // 1. Canonical DRAFT -> APPROVED single-ADMIN fast path
        const draft = cloneArticle("art-04");
        const fastApproved = executeAtomicSaveAndTransition(
            draft,
            draft,
            "APPROVED",
            "Thảo Vy",
            "04/12/2026 08:40",
        );
        expect(fastApproved.ok).toBe(true);
        if (!fastApproved.ok) return;

        const approved = fastApproved.article;
        expect(approved.status).toBe("APPROVED");
        expect(approved.approvedBy).toBe("Thảo Vy");
        expect(isApprovalValidForCurrentContent(approved)).toBe(true);

        // 2. Edit approved content while client draft still holds stale status: "APPROVED"
        const dirtyApproved: ArticleRecord = {
            ...approved,
            title: "Nội dung đã bị sửa sau khi duyệt",
        };
        expect(isApprovalValidForCurrentContent(dirtyApproved)).toBe(false);

        // Precheck + atomic save-and-transition MUST reject immediate PUBLISHED
        expect(validateArticleSaveAndTransition(approved, dirtyApproved, "PUBLISHED").ok).toBe(false);
        const pubAttempt = executeAtomicSaveAndTransition(
            approved,
            dirtyApproved,
            "PUBLISHED",
            "Thảo Vy",
            "04/12/2026 08:45",
        );
        expect(pubAttempt.ok).toBe(false);
        if (!pubAttempt.ok) {
            expect(pubAttempt.code).toBe("STALE_APPROVAL_CONTENT_MODIFIED");
            expect(pubAttempt.demotedDraft?.status).toBe("DRAFT");
            expect(pubAttempt.demotedDraft?.approvedBy).toBeNull();
            expect(pubAttempt.demotedDraft?.approvedContentHash).toBeNull();
            expect(pubAttempt.demotedDraft?.publishedSnapshot).toBeNull();
        }

        // Precheck + atomic save-and-transition MUST also reject immediate SCHEDULED
        expect(
            validateArticleSaveAndTransition(approved, dirtyApproved, "SCHEDULED", {
                scheduledAt: "2026-12-05T09:00:00+07:00",
            }).ok,
        ).toBe(false);
        const schedAttempt = executeAtomicSaveAndTransition(
            approved,
            dirtyApproved,
            "SCHEDULED",
            "Thảo Vy",
            "04/12/2026 08:45",
            { scheduledAt: "2026-12-05T09:00:00+07:00" },
        );
        expect(schedAttempt.ok).toBe(false);
        if (!schedAttempt.ok) {
            expect(schedAttempt.code).toBe("STALE_APPROVAL_CONTENT_MODIFIED");
            expect(schedAttempt.demotedDraft?.status).toBe("DRAFT");
        }

        // Direct validation bypass on mutated APPROVED object MUST also fail
        expect(validateArticleTransition(dirtyApproved, "PUBLISHED").ok).toBe(false);
        expect(() => applyArticleTransition(dirtyApproved, "PUBLISHED", "Thảo Vy", "04/12/2026 08:45")).toThrow();
    });

    it("invalidates approval on edits to ANY publishable field (title, sapo, blocks, SEO, media, slug, taxonomy, audience)", () => {
        const draft = cloneArticle("art-04");
        const approved = applyArticleTransition(draft, "APPROVED", "Thảo Vy", "04/12/2026 08:40");

        const mutations: Array<{ label: string; apply: (a: ArticleRecord) => ArticleRecord }> = [
            { label: "title", apply: (a) => ({ ...a, title: `${a.title} (v2)` }) },
            { label: "sapo", apply: (a) => ({ ...a, sapo: `${a.sapo} (v2)` }) },
            {
                label: "blocks.text",
                apply: (a) => ({
                    ...a,
                    blocks: a.blocks.map((b, idx) => (idx === 0 ? { ...b, text: "Nội dung đã đổi" } : b)),
                }),
            },
            { label: "seoTitle", apply: (a) => ({ ...a, seoTitle: "SEO Title mới 2027" }) },
            { label: "seoDescription", apply: (a) => ({ ...a, seoDescription: "Meta description mới 2027" }) },
            { label: "coverAssetId", apply: (a) => ({ ...a, coverAssetId: "media-02" }) },
            { label: "ogMode", apply: (a) => ({ ...a, ogMode: "MANUAL", ogAssetId: "media-02" }) },
            { label: "ogTemplateCode", apply: (a) => ({ ...a, ogTemplateCode: "PAGE_BRAND" }) },
            { label: "ogAssetId", apply: (a) => ({ ...a, ogAssetId: "media-02" }) },
            { label: "slug", apply: (a) => ({ ...a, slug: "duong-dan-moi-2027" }) },
            { label: "authorDisplay", apply: (a) => ({ ...a, authorDisplay: "Phóng viên Minh Đức Vina" }) },
            { label: "categoryId", apply: (a) => ({ ...a, categoryId: "LABOR_NEWS" }) },
            { label: "tags", apply: (a) => ({ ...a, tags: [...a.tags, "Thẻ mới"] }) },
            { label: "audienceScope", apply: (a) => ({ ...a, audienceScope: "B2B" }) },
            { label: "isFeatured", apply: (a) => ({ ...a, isFeatured: !a.isFeatured }) },
            { label: "relatedArticleIds", apply: (a) => ({ ...a, relatedArticleIds: ["art-03"] }) },
        ];

        for (const m of mutations) {
            const mutated = m.apply(structuredClone(approved));
            const prepared = prepareSavedArticleRecord(approved, mutated, "Thảo Vy", "04/12/2026 08:45");
            expect(prepared.status, `Expected edit to '${m.label}' to demote APPROVED -> DRAFT`).toBe("DRAFT");
            expect(prepared.approvedBy, `Expected edit to '${m.label}' to clear approvedBy`).toBeNull();
            expect(prepared.approvedContentHash, `Expected edit to '${m.label}' to clear approvedContentHash`).toBeNull();

            const pubBlocked = executeAtomicSaveAndTransition(approved, mutated, "PUBLISHED", "Thảo Vy", "04/12/2026 08:45");
            expect(pubBlocked.ok, `Expected edit to '${m.label}' to block immediate PUBLISHED`).toBe(false);
        }
    });

    it("distinguishes explicit approval from publishing previously approved content & allows re-approval after edit", () => {
        const draft = cloneArticle("art-04");
        // Fast path: DRAFT -> APPROVED stamps approval without publishing
        const approvedRes = executeAtomicSaveAndTransition(draft, draft, "APPROVED", "Thảo Vy", "04/12/2026 08:40");
        expect(approvedRes.ok).toBe(true);
        if (!approvedRes.ok) return;
        const firstHash = approvedRes.article.approvedContentHash;
        const firstVer = approvedRes.article.approvedRevisionVersion;
        expect(approvedRes.article.status).toBe("APPROVED");
        expect(approvedRes.article.publishedSnapshot).toBeFalsy();

        // Unmodified APPROVED -> SCHEDULED succeeds (only scheduledAt changed, NOT content)
        const schedRes = executeAtomicSaveAndTransition(
            approvedRes.article,
            { ...approvedRes.article, scheduledAt: "2026-12-06T09:00:00+07:00" },
            "SCHEDULED",
            "Thảo Vy",
            "04/12/2026 08:42",
            { scheduledAt: "2026-12-06T09:00:00+07:00" },
        );
        expect(schedRes.ok).toBe(true);
        if (!schedRes.ok) return;
        expect(schedRes.article.approvedContentHash).toBe(firstHash);

        // Cancel schedule back to APPROVED -> unmodified APPROVED -> PUBLISHED succeeds
        const cancelRes = executeAtomicSaveAndTransition(
            schedRes.article,
            schedRes.article,
            "APPROVED",
            "Thảo Vy",
            "04/12/2026 08:44",
        );
        expect(cancelRes.ok).toBe(true);
        if (!cancelRes.ok) return;

        // Edit approved content -> explicitly re-approve -> new hash & revision version -> publish succeeds
        const edited = { ...cancelRes.article, title: "Bản đã sửa và được phê duyệt lại" };
        const reapproved = executeAtomicSaveAndTransition(
            cancelRes.article,
            edited,
            "APPROVED",
            "Hoàng Nam",
            "04/12/2026 08:50",
        );
        expect(reapproved.ok).toBe(true);
        if (!reapproved.ok) return;
        expect(reapproved.approvalDemotedByEdit).toBe(true);
        expect(reapproved.article.status).toBe("APPROVED");
        expect(reapproved.article.approvedBy).toBe("Hoàng Nam");
        expect(reapproved.article.approvedAt).toBe("04/12/2026 08:50");
        expect(reapproved.article.approvedContentHash).not.toBe(firstHash);
        expect(reapproved.article.approvedRevisionVersion).toBeGreaterThan(firstVer!);

        const published = executeAtomicSaveAndTransition(
            reapproved.article,
            reapproved.article,
            "PUBLISHED",
            "Hoàng Nam",
            "04/12/2026 08:55",
        );
        expect(published.ok).toBe(true);
        if (!published.ok) return;
        expect(published.article.status).toBe("PUBLISHED");
        expect(published.article.publishedSnapshot?.title).toBe("Bản đã sửa và được phê duyệt lại");
    });

    it("demotes edited SCHEDULED articles to DRAFT, clears schedule/approval, and preserves non-VI locale edits cleanly", () => {
        const scheduled = cloneArticle("art-01"); // SCHEDULED
        expect(isApprovalValidForCurrentContent(scheduled)).toBe(true);

        // Editing non-VI locale metadata only does NOT demote VI SCHEDULED/APPROVED/PUBLISHED
        const nonViOnly = { ...scheduled, locales: { ...scheduled.locales, ja: "DRAFT" as const } };
        const keptScheduled = prepareSavedArticleRecord(scheduled, nonViOnly, "Thảo Vy", "04/12/2026 09:00");
        expect(keptScheduled.status).toBe("SCHEDULED");
        expect(keptScheduled.approvedBy).toBe("Thảo Vy");
        expect(keptScheduled.scheduledAt).toBe("2026-12-04T14:00:00+07:00");

        // Editing an image alt or title on SCHEDULED demotes to DRAFT and clears schedule & approval
        const editedSched = structuredClone(scheduled);
        const imgBlk = editedSched.blocks.find((b) => b.type === "image");
        if (imgBlk) imgBlk.alt = "Mô tả ảnh cập nhật mới";

        const blockedPub = executeAtomicSaveAndTransition(scheduled, editedSched, "PUBLISHED", "Thảo Vy", "04/12/2026 09:05");
        expect(blockedPub.ok).toBe(false);
        if (!blockedPub.ok) {
            expect(blockedPub.code).toBe("STALE_APPROVAL_CONTENT_MODIFIED");
            expect(blockedPub.demotedDraft?.status).toBe("DRAFT");
            expect(blockedPub.demotedDraft?.scheduledAt).toBeNull();
            expect(blockedPub.demotedDraft?.approvedBy).toBeNull();
            expect(blockedPub.demotedDraft?.approvedContentHash).toBeNull();
        }

        // Explicit re-approval succeeds with fresh hash and clears old schedule
        const reapproved = executeAtomicSaveAndTransition(scheduled, editedSched, "APPROVED", "Thảo Vy", "04/12/2026 09:10");
        expect(reapproved.ok).toBe(true);
        if (!reapproved.ok) return;
        expect(reapproved.article.status).toBe("APPROVED");
        expect(reapproved.article.scheduledAt).toBeNull();
        expect(isApprovalValidForCurrentContent(reapproved.article)).toBe(true);
    });

    it("explicitly separates simulated fixture clock from injectable real operating clocks", () => {
        expect(SYNTHETIC_FIXTURE_CLOCK.mode).toBe("SYNTHETIC_FIXTURE");
        expect(SYNTHETIC_FIXTURE_CLOCK.todayIso()).toBe(SYNTHETIC_FIXTURE_ANCHOR.isoDate);
        expect(SYNTHETIC_FIXTURE_CLOCK.displayTimestamp()).toBe("04/12/2026 08:35");

        const fixedLater = createFixedSyntheticClock("2026-12-05T10:00:00+07:00");
        expect(fixedLater.mode).toBe("SYNTHETIC_FIXTURE");
        expect(fixedLater.displayTimestamp()).toBe("05/12/2026 10:00");

        const realClock = createRealOperatingClock(() => Date.parse("2026-12-05T10:00:00+07:00"));
        expect(realClock.mode).toBe("REAL_OPERATING");
        expect(realClock.todayIso()).toBe("2026-12-05");
        expect(realClock.displayTimestamp()).toBe("05/12/2026 10:00");

        const approved = applyArticleTransition(cloneArticle("art-02"), "APPROVED", "Thảo Vy", "04/12/2026 08:40");
        // 2026-12-05T09:00+07 is future under SYNTHETIC_FIXTURE_CLOCK (2026-12-04 08:35), past under realClock (2026-12-05 10:00)
        expect(
            validateArticleTransition(approved, "SCHEDULED", {
                scheduledAt: "2026-12-05T09:00:00+07:00",
                referenceNowMs: SYNTHETIC_FIXTURE_CLOCK.nowMs(),
            }).ok,
        ).toBe(true);
        expect(
            validateArticleTransition(approved, "SCHEDULED", {
                scheduledAt: "2026-12-05T09:00:00+07:00",
                referenceNowMs: realClock.nowMs(),
            }).ok,
        ).toBe(false);
    });

    it("MDS-REC-01 WP-R4: records isFeatured on publishedSnapshot on atomic publish and keeps it isolated from subsequent drafts", () => {
        const base = cloneArticle("art-02"); // IN_REVIEW, isFeatured: false
        const flippedDraft = prepareSavedArticleRecord(
            base,
            { ...base, isFeatured: true },
            "Thảo Vy",
            "04/12/2026 09:00",
        );
        const approved = executeAtomicSaveAndTransition(flippedDraft, flippedDraft, "APPROVED", "Thảo Vy", "04/12/2026 09:05");
        expect(approved.ok).toBe(true);
        if (!approved.ok) return;
        const published = executeAtomicSaveAndTransition(approved.article, approved.article, "PUBLISHED", "Thảo Vy", "04/12/2026 09:10");
        expect(published.ok).toBe(true);
        if (!published.ok) return;
        expect(published.article.publishedSnapshot?.isFeatured).toBe(true);

        const editedDraft = prepareSavedArticleRecord(
            published.article,
            { ...published.article, isFeatured: false },
            "Thảo Vy",
            "04/12/2026 09:15",
        );
        expect(editedDraft.hasUnpublishedChanges).toBe(true);
        expect(editedDraft.isFeatured).toBe(false);
        expect(editedDraft.publishedSnapshot?.isFeatured).toBe(true);
    });
});
