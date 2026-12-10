import { SYNTHETIC_FIXTURE_ANCHOR, SYNTHETIC_FIXTURE_CLOCK } from "@/data/clock";
import {
    computeArticleContentFingerprint,
    hasSubstantiveArticleContentChanged,
} from "@/data/editorialFingerprint";
import type {
    ArticleRecord,
    ArticleRevision,
    EditorialBlock,
    LocaleCode,
    MediaAsset,
    PublishedArticleSnapshot,
    PublishedSnapshotTranslation,
} from "@/data/fixture";

export { computeArticleContentFingerprint, hasSubstantiveArticleContentChanged };

export type ArticleLifecycleStatus = ArticleRecord["status"];

export const NON_VI_LOCALES: Exclude<LocaleCode, "vi">[] = ["en", "zh-Hans", "ko", "ja"];

export const ALLOWED_ARTICLE_TRANSITIONS: Record<ArticleLifecycleStatus, readonly ArticleLifecycleStatus[]> = {
    DRAFT: ["IN_REVIEW", "APPROVED", "ARCHIVED"],
    IN_REVIEW: ["APPROVED", "DRAFT", "ARCHIVED"],
    APPROVED: ["SCHEDULED", "PUBLISHED", "DRAFT", "ARCHIVED"],
    SCHEDULED: ["APPROVED", "PUBLISHED", "DRAFT", "ARCHIVED"],
    PUBLISHED: ["DRAFT", "ARCHIVED"],
    ARCHIVED: ["DRAFT"],
};

/**
 * Simulated fixture reference instant (`2026-12-04T08:35:00+07:00`).
 * Never used as a real background scheduler in this prototype; callers and
 * tests can inject `opts.referenceNowMs` from a `PrototypeClock` (or backend `Clock`).
 */
export const PROTO_REFERENCE_NOW_MS = SYNTHETIC_FIXTURE_ANCHOR.epochMs;

export type MediaRightsLookup = ReadonlyMap<string, Pick<MediaAsset, "id" | "filename" | "usageStatus">>;

export interface ArticleValidationIssue {
    id: string;
    blockId?: string;
    message: string;
}

export interface TransitionValidationResult {
    ok: boolean;
    errors: string[];
    issues: ArticleValidationIssue[];
}

export interface TransitionOptions {
    scheduledAt?: string | null;
    summary?: string;
    referenceNowMs?: number;
    mediaById?: MediaRightsLookup;
}

export type SaveAndTransitionErrorCode =
    | "STALE_APPROVAL_CONTENT_MODIFIED"
    | "INVALID_TRANSITION"
    | "VALIDATION_FAILED";

export type SaveAndTransitionResult =
    | {
          ok: true;
          article: ArticleRecord;
          previousStatus: ArticleLifecycleStatus;
          effectiveFromStatus: ArticleLifecycleStatus;
          approvalDemotedByEdit: boolean;
      }
    | {
          ok: false;
          code: SaveAndTransitionErrorCode;
          error: string;
          issues: ArticleValidationIssue[];
          demotedDraft?: ArticleRecord;
      };

export function hasLivePublishedSnapshot(
    article: Pick<ArticleRecord, "status" | "publishedSnapshot">,
): boolean {
    return Boolean(article.publishedSnapshot) && article.status !== "ARCHIVED";
}

/**
 * Verifies that an active approval stamp exists and matches the canonical
 * content/metadata fingerprint of the current article revision.
 */
export function isApprovalValidForCurrentContent(article: ArticleRecord): boolean {
    if (!article.approvedBy?.trim() || !article.approvedContentHash) {
        return false;
    }
    return article.approvedContentHash === computeArticleContentFingerprint(article);
}

export function cloneBlocks(blocks: EditorialBlock[]): EditorialBlock[] {
    return blocks.map((block) =>
        block.type === "list"
            ? { ...block, items: block.items ? [...block.items] : [] }
            : { ...block },
    );
}

export function buildPublishedSnapshot(
    article: Pick<
        ArticleRecord,
        | "slug"
        | "title"
        | "sapo"
        | "blocks"
        | "seoTitle"
        | "seoDescription"
        | "coverAssetId"
        | "ogMode"
        | "ogTemplateCode"
        | "ogAssetId"
        | "authorDisplay"
        | "categoryId"
        | "categoryLabel"
        | "tags"
    > & {
        audienceScope?: ArticleRecord["audienceScope"];
        isFeatured?: boolean;
        relatedArticleIds?: string[];
        publishedSnapshot?: PublishedArticleSnapshot | null;
    },
    version: number,
    publishedAt: string,
    opts?: {
        coverAlt?: string;
        approvedTranslations?: Partial<Record<Exclude<LocaleCode, "vi">, PublishedSnapshotTranslation>>;
    },
): PublishedArticleSnapshot {
    const sourceContentHash = computeArticleContentFingerprint({
        slug: article.slug,
        title: article.title,
        sapo: article.sapo,
        categoryId: article.categoryId,
        tags: article.tags,
        audienceScope: article.audienceScope ?? "BOTH",
        isFeatured: article.isFeatured ?? false,
        coverAssetId: article.coverAssetId,
        authorDisplay: article.authorDisplay,
        seoTitle: article.seoTitle,
        seoDescription: article.seoDescription,
        ogMode: article.ogMode,
        ogTemplateCode: article.ogTemplateCode,
        ogAssetId: article.ogAssetId,
        relatedArticleIds: article.relatedArticleIds ?? [],
        blocks: article.blocks,
    });
    return {
        slug: article.slug,
        title: article.title,
        sapo: article.sapo,
        blocks: cloneBlocks(article.blocks),
        seoTitle: article.seoTitle,
        seoDescription: article.seoDescription,
        coverAssetId: article.coverAssetId,
        coverAlt: opts?.coverAlt ?? article.publishedSnapshot?.coverAlt,
        ogMode: article.ogMode,
        ogTemplateCode: article.ogTemplateCode,
        ogAssetId: article.ogAssetId,
        authorDisplay: article.authorDisplay,
        categoryId: article.categoryId,
        categoryLabel: article.categoryLabel,
        tags: [...article.tags],
        isFeatured: article.isFeatured ?? false,
        approvedTranslations: opts?.approvedTranslations ? { ...opts.approvedTranslations } : {},
        version,
        sourceVersion: version,
        sourceContentHash,
        publishedAt,
    };
}

/**
 * Updates immutable approved translations on the live published snapshot ONLY when
 * the working Vietnamese copy is currently PUBLISHED without unpublished draft B edits,
 * and sourceVersion / sourceContentHash match the live published revision A.
 * Never lets Draft B translation edits or approvals mutate Published Revision A's snapshot.
 */
export function syncApprovedTranslationOnSnapshot(
    article: ArticleRecord,
    locale: Exclude<LocaleCode, "vi">,
    entry: {
        status: ArticleRecord["locales"][Exclude<LocaleCode, "vi">];
        title: string;
        summary: string;
        body: string;
        seoTitle: string;
        seoDesc: string;
        updatedAt: string;
        sourceVersion?: number;
        sourceContentHash?: string;
    },
): ArticleRecord {
    const nextLocales = { ...article.locales, [locale]: entry.status };
    const snap = article.publishedSnapshot;
    if (!snap || !hasLivePublishedSnapshot(article)) {
        return { ...article, locales: nextLocales };
    }

    const snapVersion = snap.sourceVersion ?? snap.version;
    const isWorkingCopyPublished = article.status === "PUBLISHED" && !article.hasUnpublishedChanges;
    const versionMismatch = entry.sourceVersion !== undefined && entry.sourceVersion !== snapVersion;
    const hashMismatch =
        Boolean(snap.sourceContentHash && entry.sourceContentHash) &&
        entry.sourceContentHash !== snap.sourceContentHash;
    if (!isWorkingCopyPublished || versionMismatch || hashMismatch) {
        return { ...article, locales: nextLocales };
    }

    const prevMap = { ...(snap.approvedTranslations ?? {}) };
    if ((entry.status === "APPROVED" || entry.status === "PUBLISHED") && entry.title.trim()) {
        prevMap[locale] = {
            title: entry.title,
            sapo: entry.summary,
            body: entry.body,
            seoTitle: entry.seoTitle,
            seoDesc: entry.seoDesc,
            updatedAt: entry.updatedAt,
            sourceVersion: snapVersion,
            ...(snap.sourceContentHash ? { sourceContentHash: snap.sourceContentHash } : {}),
        };
    } else if (entry.status === "STALE" || entry.status === "ARCHIVED" || entry.status === "MISSING") {
        delete prevMap[locale];
    }

    return {
        ...article,
        locales: nextLocales,
        publishedSnapshot: {
            ...snap,
            approvedTranslations: prevMap,
        },
    };
}

export function getAllowedArticleTransitions(article: Pick<ArticleRecord, "status">): ArticleLifecycleStatus[] {
    return [...ALLOWED_ARTICLE_TRANSITIONS[article.status]];
}

export function canPublishLocale(
    article: Pick<ArticleRecord, "locales" | "status" | "publishedSnapshot">,
    locale: LocaleCode,
): {
    ok: boolean;
    reason?: string;
} {
    if (locale === "vi") {
        return { ok: true };
    }
    if (article.status === "ARCHIVED") {
        return {
            ok: false,
            reason: "Bài viết đang ở trạng thái Lưu trữ (ARCHIVED). Khôi phục và xuất bản bản tiếng Việt trước.",
        };
    }
    const viPublishedOrScheduled =
        article.locales.vi === "PUBLISHED" ||
        article.locales.vi === "SCHEDULED" ||
        article.status === "PUBLISHED" ||
        article.status === "SCHEDULED" ||
        hasLivePublishedSnapshot(article);

    if (!viPublishedOrScheduled) {
        return {
            ok: false,
            reason: "Bài tiếng Việt gốc cần ở trạng thái Lên lịch hoặc Xuất bản trước khi xuất bản bản dịch.",
        };
    }
    return { ok: true };
}

function collectMediaRightsIssues(
    article: ArticleRecord,
    mediaById: MediaRightsLookup | undefined,
): ArticleValidationIssue[] {
    if (!mediaById) return [];
    const issues: ArticleValidationIssue[] = [];

    if (article.coverAssetId) {
        const cover = mediaById.get(article.coverAssetId);
        if (cover && cover.usageStatus !== "APPROVED") {
            issues.push({
                id: "media-rights-cover",
                message: `Ảnh đại diện (${cover.filename}) chưa được duyệt bản quyền sử dụng (PENDING_RIGHTS).`,
            });
        }
    }

    if (article.ogMode === "MANUAL" && article.ogAssetId) {
        const ogAsset = mediaById.get(article.ogAssetId);
        if (ogAsset && ogAsset.usageStatus !== "APPROVED") {
            issues.push({
                id: "media-rights-og",
                message: `Ảnh Open Graph (${ogAsset.filename}) chưa được duyệt bản quyền sử dụng (PENDING_RIGHTS).`,
            });
        }
    }

    article.blocks
        .filter((b) => b.type === "image" && b.assetId)
        .forEach((blk) => {
            const asset = mediaById.get(blk.assetId!);
            if (asset && asset.usageStatus !== "APPROVED") {
                issues.push({
                    id: `media-rights-blk-${blk.id}`,
                    blockId: blk.id,
                    message: `Hình ảnh "${asset.filename}" trong nội dung chưa được duyệt bản quyền sử dụng.`,
                });
            }
        });

    return issues;
}

export function validateArticleReadiness(
    article: ArticleRecord,
    targetStatus: ArticleLifecycleStatus = "PUBLISHED",
    opts?: { mediaById?: MediaRightsLookup },
): TransitionValidationResult {
    const issues: ArticleValidationIssue[] = [];
    if (!article.title.trim()) {
        issues.push({ id: "missing-title", message: "Vui lòng nhập tiêu đề bài viết." });
    }
    if (!article.sapo.trim()) {
        issues.push({ id: "missing-sapo", message: "Vui lòng nhập đoạn mở đầu (Sapo)." });
    }
    const normalizedAuthor = article.authorDisplay.trim().toLowerCase();
    if (!normalizedAuthor || normalizedAuthor === "admin" || normalizedAuthor === "administrator") {
        issues.push({
            id: "invalid-author",
            message: "Tác giả hiển thị phải là tên biên tập viên hoặc Ban Biên Tập (không dùng 'admin').",
        });
    }
    const hasContent = article.blocks.some((b) => {
        if (b.type === "list") return (b.items ?? []).some((item) => item.trim().length > 0);
        if (b.type === "image") return Boolean(b.src);
        return (b.text ?? "").trim().length > 0;
    });
    if (!hasContent) {
        issues.push({ id: "missing-content", message: "Nội dung bài viết cần có ít nhất một khối có dữ liệu." });
    }

    const actionLabel =
        targetStatus === "IN_REVIEW"
            ? "gửi duyệt"
            : targetStatus === "APPROVED"
              ? "phê duyệt"
              : targetStatus === "SCHEDULED"
                ? "hẹn giờ xuất bản"
                : "xuất bản";

    article.blocks
        .filter((b) => b.type === "image")
        .forEach((blk, idx) => {
            if (!blk.alt || !blk.alt.trim()) {
                issues.push({
                    id: `missing-alt-${blk.id}`,
                    blockId: blk.id,
                    message: `Hình ảnh #${idx + 1} chưa có văn bản thay thế (alt) — bắt buộc trước khi ${actionLabel}.`,
                });
            }
        });

    if (targetStatus === "APPROVED" || targetStatus === "SCHEDULED" || targetStatus === "PUBLISHED") {
        if (!article.coverAssetId) {
            issues.push({ id: "missing-cover", message: "Cần chọn ảnh đại diện (Cover) trước khi duyệt hoặc xuất bản." });
        }
        if (!article.seoTitle.trim()) {
            issues.push({ id: "missing-seo-title", message: "Thiếu tiêu đề SEO trước khi duyệt hoặc xuất bản." });
        }
        if (!article.seoDescription.trim()) {
            issues.push({ id: "missing-seo-desc", message: "Thiếu mô tả Meta SEO trước khi duyệt hoặc xuất bản." });
        }
        if (article.ogMode === "MANUAL" && !article.ogAssetId) {
            issues.push({
                id: "missing-og-asset",
                message: "Cần chọn ảnh Open Graph thủ công (1200×630) hoặc chuyển sang mẫu tự động.",
            });
        }
        issues.push(...collectMediaRightsIssues(article, opts?.mediaById));
    }

    return { ok: issues.length === 0, errors: issues.map((i) => i.message), issues };
}

export function validateArticleTransition(
    article: ArticleRecord,
    target: ArticleLifecycleStatus,
    opts?: Pick<TransitionOptions, "scheduledAt" | "referenceNowMs" | "mediaById">,
): TransitionValidationResult {
    if (!ALLOWED_ARTICLE_TRANSITIONS[article.status].includes(target)) {
        const msg = `Không hỗ trợ chuyển trạng thái từ ${article.status} sang ${target}.`;
        return {
            ok: false,
            errors: [msg],
            issues: [{ id: "invalid-transition", message: msg }],
        };
    }

    const requiresExistingRevisionApproval =
        target === "SCHEDULED" ||
        target === "PUBLISHED" ||
        (article.status === "SCHEDULED" && target === "APPROVED");

    if (requiresExistingRevisionApproval && !isApprovalValidForCurrentContent(article)) {
        const msg =
            "Nội dung đã thay đổi sau lần phê duyệt gần nhất hoặc thiếu dấu phê duyệt khớp phiên bản hiện tại. Cần phê duyệt lại trước khi lên lịch hoặc xuất bản.";
        return {
            ok: false,
            errors: [msg],
            issues: [{ id: "stale-approval", message: msg }],
        };
    }

    if (target === "IN_REVIEW" || target === "APPROVED" || target === "SCHEDULED" || target === "PUBLISHED") {
        const readiness = validateArticleReadiness(article, target, { mediaById: opts?.mediaById });
        if (target === "SCHEDULED") {
            const nextSchedule = (opts?.scheduledAt ?? article.scheduledAt ?? "").trim();
            const parsedMs = nextSchedule ? Date.parse(nextSchedule) : Number.NaN;
            const referenceNowMs = opts?.referenceNowMs ?? SYNTHETIC_FIXTURE_CLOCK.nowMs();
            if (!nextSchedule || !Number.isFinite(parsedMs) || parsedMs <= referenceNowMs + 60_000) {
                const schedIssue: ArticleValidationIssue = {
                    id: "invalid-schedule",
                    message: "Thời điểm lên lịch phải lớn hơn thời điểm tham chiếu ít nhất 1 phút (GMT+7).",
                };
                const allIssues = [...readiness.issues, schedIssue];
                return { ok: false, errors: allIssues.map((i) => i.message), issues: allIssues };
            }
        }
        return readiness;
    }

    return { ok: true, errors: [], issues: [] };
}

function getNextRevisionVersion(revisions: ArticleRevision[]): number {
    return revisions.reduce((max, rev) => Math.max(max, rev.version), 0) + 1;
}

function buildRevisionSnapshot(
    article: ArticleRecord,
    version: number,
    createdAt: string,
    author: string,
    summary: string,
    triggerKind: NonNullable<ArticleRevision["triggerKind"]>,
    suffix: string,
): ArticleRevision {
    return {
        id: `rev-v${version}-${Date.now()}-${suffix}`,
        version,
        createdAt,
        author,
        summary,
        title: article.title,
        sapo: article.sapo,
        blocks: cloneBlocks(article.blocks),
        seoTitle: article.seoTitle,
        seoDescription: article.seoDescription,
        coverAssetId: article.coverAssetId,
        ogMode: article.ogMode,
        ogTemplateCode: article.ogTemplateCode,
        ogAssetId: article.ogAssetId,
        authorDisplay: article.authorDisplay,
        contentHash: computeArticleContentFingerprint(article),
        triggerKind,
    };
}

export function applyArticleTransition(
    article: ArticleRecord,
    target: ArticleLifecycleStatus,
    actor: string,
    nowDisplay: string,
    opts?: TransitionOptions,
): ArticleRecord {
    const check = validateArticleTransition(article, target, opts);
    if (!check.ok) {
        throw new Error(check.errors.join(" "));
    }

    const nextVer = getNextRevisionVersion(article.revisions);

    if (target === "IN_REVIEW") {
        return {
            ...article,
            status: "IN_REVIEW",
            updatedAt: nowDisplay,
            locales: { ...article.locales, vi: "IN_REVIEW" },
        };
    }

    if (target === "APPROVED") {
        const fromScheduled = article.status === "SCHEDULED";
        const contentHash = computeArticleContentFingerprint(article);
        const revision = buildRevisionSnapshot(
            article,
            nextVer,
            nowDisplay,
            actor,
            opts?.summary ??
                (fromScheduled ? "Hủy lịch xuất bản, trả về Đã duyệt (APPROVED)" : "Phê duyệt nội dung biên tập"),
            "MANUAL_CHECKPOINT",
            "approve",
        );
        return {
            ...article,
            status: "APPROVED",
            scheduledAt: null,
            approvedBy: fromScheduled ? (article.approvedBy ?? actor) : actor,
            approvedAt: fromScheduled ? (article.approvedAt ?? nowDisplay) : nowDisplay,
            approvedContentHash: fromScheduled ? (article.approvedContentHash ?? contentHash) : contentHash,
            approvedRevisionVersion: fromScheduled ? (article.approvedRevisionVersion ?? nextVer) : nextVer,
            updatedAt: nowDisplay,
            locales: { ...article.locales, vi: "APPROVED" },
            revisions: [revision, ...article.revisions],
        };
    }

    if (target === "SCHEDULED") {
        const scheduledAt = (
            opts?.scheduledAt ??
            article.scheduledAt ??
            SYNTHETIC_FIXTURE_CLOCK.defaultScheduleIso()
        ).trim();
        const revision = buildRevisionSnapshot(
            article,
            nextVer,
            nowDisplay,
            actor,
            opts?.summary ?? `Lên lịch xuất bản lúc ${scheduledAt}`,
            "SCHEDULE",
            "sched",
        );
        return {
            ...article,
            status: "SCHEDULED",
            scheduledAt,
            updatedAt: nowDisplay,
            locales: { ...article.locales, vi: "SCHEDULED" },
            revisions: [revision, ...article.revisions],
        };
    }

    if (target === "PUBLISHED") {
        const isRepublish = Boolean(article.publishedSnapshot);
        const nextLocales = { ...article.locales, vi: "PUBLISHED" as const };
        if (isRepublish) {
            for (const loc of NON_VI_LOCALES) {
                if (nextLocales[loc] === "PUBLISHED" || nextLocales[loc] === "APPROVED") {
                    nextLocales[loc] = "STALE";
                }
            }
        }
        // On republish, clear snapshot approvedTranslations because existing translations become STALE until re-approved.
        const snapshot = buildPublishedSnapshot(article, nextVer, nowDisplay, {
            coverAlt: article.publishedSnapshot?.coverAlt,
            approvedTranslations: isRepublish ? {} : article.publishedSnapshot?.approvedTranslations,
        });
        const revision = buildRevisionSnapshot(
            article,
            nextVer,
            nowDisplay,
            actor,
            opts?.summary ??
                (isRepublish
                    ? "Xuất bản lại phiên bản tiếng Việt (cảnh báo STALE bản dịch)"
                    : "Xuất bản bài viết công khai"),
            "PUBLISH",
            "pub",
        );
        return {
            ...article,
            status: "PUBLISHED",
            isSlugLocked: true,
            scheduledAt: null,
            hasUnpublishedChanges: false,
            publishedSnapshot: snapshot,
            updatedAt: nowDisplay,
            locales: nextLocales,
            revisions: [revision, ...article.revisions],
        };
    }

    if (target === "DRAFT") {
        // Preserve publishedSnapshot only when article is live (not ARCHIVED).
        const snapshot =
            article.status === "ARCHIVED"
                ? null
                : article.publishedSnapshot ??
                  (article.status === "PUBLISHED"
                      ? buildPublishedSnapshot(
                            article,
                            Math.max(1, article.revisions[0]?.version ?? 1),
                            article.updatedAt,
                        )
                      : null);

        return {
            ...article,
            status: "DRAFT",
            scheduledAt: null,
            approvedBy: null,
            approvedAt: null,
            approvedContentHash: null,
            approvedRevisionVersion: null,
            hasUnpublishedChanges: Boolean(snapshot),
            publishedSnapshot: snapshot,
            updatedAt: nowDisplay,
            locales: { ...article.locales, vi: "DRAFT" },
        };
    }

    // ARCHIVED: unlists public visibility and clears active approval/schedule/snapshot.
    return {
        ...article,
        status: "ARCHIVED",
        scheduledAt: null,
        approvedBy: null,
        approvedAt: null,
        approvedContentHash: null,
        approvedRevisionVersion: null,
        hasUnpublishedChanges: false,
        publishedSnapshot: null,
        updatedAt: nowDisplay,
        locales: { ...article.locales, vi: "ARCHIVED" },
    };
}

export function prepareSavedArticleRecord(
    current: ArticleRecord | undefined,
    draft: ArticleRecord,
    actor: string,
    nowDisplay: string,
    revisionSummary?: string,
): ArticleRecord {
    const baseSnapshot =
        current?.status === "ARCHIVED"
            ? null
            : current?.publishedSnapshot ??
              (current?.status === "PUBLISHED"
                  ? buildPublishedSnapshot(
                        current,
                        Math.max(1, current.revisions[0]?.version ?? 1),
                        current.updatedAt,
                    )
                  : draft.publishedSnapshot ?? null);

    const contentChanged = current ? hasSubstantiveArticleContentChanged(current, draft) : true;
    const demoteOnEdit = Boolean(
        current &&
            contentChanged &&
            (current.status === "PUBLISHED" ||
                current.status === "APPROVED" ||
                current.status === "SCHEDULED"),
    );

    const nextStatus: ArticleLifecycleStatus = !current
        ? "DRAFT"
        : demoteOnEdit
          ? "DRAFT"
          : current.status;
    const nextViLocale = nextStatus;

    let revisions = draft.revisions;
    if (revisionSummary) {
        const nextVer = getNextRevisionVersion(draft.revisions);
        const checkpoint = buildRevisionSnapshot(
            draft,
            nextVer,
            nowDisplay,
            actor,
            revisionSummary,
            "MANUAL_CHECKPOINT",
            "ckpt",
        );
        revisions = [checkpoint, ...draft.revisions];
    }

    const retainApproval =
        current != null &&
        !demoteOnEdit &&
        (nextStatus === "APPROVED" || nextStatus === "SCHEDULED" || nextStatus === "PUBLISHED");

    return {
        ...draft,
        status: nextStatus,
        approvedBy: retainApproval ? (current.approvedBy ?? null) : null,
        approvedAt: retainApproval ? (current.approvedAt ?? null) : null,
        approvedContentHash: retainApproval ? (current.approvedContentHash ?? null) : null,
        approvedRevisionVersion: retainApproval ? (current.approvedRevisionVersion ?? null) : null,
        scheduledAt: !demoteOnEdit && nextStatus === "SCHEDULED" ? (current?.scheduledAt ?? draft.scheduledAt) : null,
        hasUnpublishedChanges: Boolean(baseSnapshot && nextStatus !== "PUBLISHED"),
        publishedSnapshot: baseSnapshot,
        updatedAt: nowDisplay,
        locales: { ...draft.locales, vi: nextViLocale },
        revisions,
    };
}

/**
 * Validates an atomic save + transition against the stored baseline record so UI
 * validation matches `executeAtomicSaveAndTransition` 1:1.
 */
export function validateArticleSaveAndTransition(
    current: ArticleRecord | undefined,
    draft: ArticleRecord,
    targetStatus: ArticleLifecycleStatus,
    opts?: Pick<TransitionOptions, "scheduledAt" | "referenceNowMs" | "mediaById">,
): TransitionValidationResult {
    const prepared = prepareSavedArticleRecord(current, draft, "validator", draft.updatedAt);
    const demotedFromProtected = Boolean(
        current &&
            (current.status === "APPROVED" ||
                current.status === "SCHEDULED" ||
                current.status === "PUBLISHED") &&
            prepared.status === "DRAFT",
    );

    if (demotedFromProtected && (targetStatus === "PUBLISHED" || targetStatus === "SCHEDULED")) {
        const msg =
            "Nội dung đã thay đổi sau lần phê duyệt gần nhất. Cần phê duyệt lại phiên bản hiện tại trước khi lên lịch hoặc xuất bản.";
        return {
            ok: false,
            errors: [msg],
            issues: [{ id: "stale-approval", message: msg }],
        };
    }

    if (demotedFromProtected && targetStatus === "DRAFT") {
        return { ok: true, errors: [], issues: [] };
    }

    return validateArticleTransition(prepared, targetStatus, opts);
}

/**
 * Atomically reconciles unsaved edits with the live stored baseline before
 * validating and executing a lifecycle transition. Modified `APPROVED`,
 * `SCHEDULED`, or `PUBLISHED` articles are unconditionally demoted to `DRAFT`
 * with their prior approval cleared, blocking immediate `PUBLISHED` /
 * `SCHEDULED` unless explicitly re-approved.
 */
export function executeAtomicSaveAndTransition(
    current: ArticleRecord | undefined,
    draft: ArticleRecord,
    targetStatus: ArticleLifecycleStatus,
    actor: string,
    nowDisplay: string,
    opts?: TransitionOptions,
): SaveAndTransitionResult {
    const previousStatus: ArticleLifecycleStatus = current?.status ?? draft.status;
    const prepared = prepareSavedArticleRecord(current, draft, actor, nowDisplay);
    const demotedFromApprovedOrScheduled = Boolean(
        current &&
            (current.status === "APPROVED" || current.status === "SCHEDULED") &&
            prepared.status === "DRAFT",
    );
    const demotedFromPublished = Boolean(
        current && current.status === "PUBLISHED" && prepared.status === "DRAFT",
    );
    const demotedByEdit = demotedFromApprovedOrScheduled || demotedFromPublished;

    if (demotedByEdit && (targetStatus === "PUBLISHED" || targetStatus === "SCHEDULED")) {
        const msg =
            "Nội dung đã thay đổi sau lần phê duyệt gần nhất. Bản sửa đã chuyển về Bản nháp và cần được phê duyệt lại trước khi lên lịch hoặc xuất bản.";
        return {
            ok: false,
            code: "STALE_APPROVAL_CONTENT_MODIFIED",
            error: msg,
            issues: [{ id: "stale-approval", message: msg }],
            demotedDraft: prepared,
        };
    }

    if (demotedByEdit && targetStatus === "DRAFT") {
        const finalDraft = opts?.summary
            ? prepareSavedArticleRecord(current, draft, actor, nowDisplay, opts.summary)
            : prepared;
        return {
            ok: true,
            article: finalDraft,
            previousStatus,
            effectiveFromStatus: previousStatus,
            approvalDemotedByEdit: demotedFromApprovedOrScheduled,
        };
    }

    const check = validateArticleTransition(prepared, targetStatus, opts);
    if (!check.ok) {
        const code: SaveAndTransitionErrorCode = check.issues.some((i) => i.id === "stale-approval")
            ? "STALE_APPROVAL_CONTENT_MODIFIED"
            : check.issues.some((i) => i.id === "invalid-transition")
              ? "INVALID_TRANSITION"
              : "VALIDATION_FAILED";
        return {
            ok: false,
            code,
            error: check.errors.join(" "),
            issues: check.issues,
            demotedDraft: demotedByEdit ? prepared : undefined,
        };
    }

    const summary =
        opts?.summary ??
        (demotedFromApprovedOrScheduled && targetStatus === "APPROVED"
            ? "Phê duyệt lại nội dung sau chỉnh sửa"
            : undefined);

    const nextArticle = applyArticleTransition(prepared, targetStatus, actor, nowDisplay, {
        ...opts,
        summary,
    });

    return {
        ok: true,
        article: nextArticle,
        previousStatus,
        effectiveFromStatus: prepared.status,
        approvalDemotedByEdit: demotedFromApprovedOrScheduled,
    };
}

export function restoreRevisionWithPreRestore(
    article: ArticleRecord,
    revisionId: string,
    actor: string,
    nowDisplay: string,
): ArticleRecord {
    const targetRev = article.revisions.find((r) => r.id === revisionId);
    if (!targetRev) return article;

    const nextVer = getNextRevisionVersion(article.revisions);
    const preservedSnapshot =
        article.status === "ARCHIVED"
            ? null
            : article.publishedSnapshot ??
              (article.status === "PUBLISHED"
                  ? buildPublishedSnapshot(
                        article,
                        Math.max(1, article.revisions[0]?.version ?? 1),
                        article.updatedAt,
                    )
                  : null);

    const preRestoreRevision = buildRevisionSnapshot(
        article,
        nextVer,
        nowDisplay,
        actor,
        `Sao lưu trước khi khôi phục v${targetRev.version} (PRE_RESTORE)`,
        "PRE_RESTORE",
        "prerestore",
    );

    const restoredBlocks =
        targetRev.blocks.length > 0 ? cloneBlocks(targetRev.blocks) : cloneBlocks(article.blocks);

    return {
        ...article,
        title: targetRev.title,
        sapo: targetRev.sapo,
        blocks: restoredBlocks,
        seoTitle: targetRev.seoTitle ?? article.seoTitle,
        seoDescription: targetRev.seoDescription ?? article.seoDescription,
        coverAssetId: targetRev.coverAssetId !== undefined ? targetRev.coverAssetId : article.coverAssetId,
        ogMode: targetRev.ogMode ?? article.ogMode,
        ogTemplateCode: targetRev.ogTemplateCode ?? article.ogTemplateCode,
        ogAssetId: targetRev.ogAssetId !== undefined ? targetRev.ogAssetId : article.ogAssetId,
        authorDisplay: targetRev.authorDisplay ?? article.authorDisplay,
        status: "DRAFT",
        scheduledAt: null,
        approvedBy: null,
        approvedAt: null,
        approvedContentHash: null,
        approvedRevisionVersion: null,
        hasUnpublishedChanges: Boolean(preservedSnapshot),
        publishedSnapshot: preservedSnapshot,
        updatedAt: nowDisplay,
        locales: { ...article.locales, vi: "DRAFT" },
        revisions: [preRestoreRevision, ...article.revisions],
    };
}
