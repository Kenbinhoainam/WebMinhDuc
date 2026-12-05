import type { ArticleRecord, EditorialBlock } from "./fixture";

/**
 * Canonical payload of all publishable Vietnamese editorial content and
 * metadata bound to an explicit ADMIN approval (`approvedContentHash`).
 *
 * Intentionally excludes lifecycle/scheduling/non-VI fields (`status`,
 * `scheduledAt`, `updatedAt`, `approvedBy`, `approvedAt`, `approvedContentHash`,
 * `approvedRevisionVersion`, `hasUnpublishedChanges`, `publishedSnapshot`,
 * `locales`, `revisions`, `isSlugLocked`) so setting a schedule on an
 * already-approved revision or editing a non-VI translation never invalidates
 * the Vietnamese approval fingerprint.
 */
export interface EditorialContentPayload {
    slug: string;
    title: string;
    sapo: string;
    categoryId: ArticleRecord["categoryId"];
    tags: string[];
    audienceScope: ArticleRecord["audienceScope"];
    isFeatured: boolean;
    coverAssetId: string | null;
    authorDisplay: string;
    seoTitle: string;
    seoDescription: string;
    ogMode: ArticleRecord["ogMode"];
    ogTemplateCode: ArticleRecord["ogTemplateCode"];
    ogAssetId: string | null;
    relatedArticleIds: string[];
    blocks: Array<{
        id: string;
        type: EditorialBlock["type"];
        level: number | null;
        ordered: boolean | null;
        text: string | null;
        items: string[] | null;
        assetId: string | null;
        src: string | null;
        alt: string | null;
        caption: string | null;
        displaySize: EditorialBlock["displaySize"] | null;
        tone: EditorialBlock["tone"] | null;
    }>;
}

function canonicalizeBlock(block: EditorialBlock): EditorialContentPayload["blocks"][number] {
    return {
        id: block.id,
        type: block.type,
        level: block.level ?? null,
        ordered: block.ordered ?? null,
        text: block.text ?? null,
        items: block.items ? [...block.items] : null,
        assetId: block.assetId ?? null,
        src: block.src ?? null,
        alt: block.alt ?? null,
        caption: block.caption ?? null,
        displaySize: block.displaySize ?? null,
        tone: block.tone ?? null,
    };
}

export function extractEditorialContentPayload(
    article: Pick<
        ArticleRecord,
        | "slug"
        | "title"
        | "sapo"
        | "categoryId"
        | "tags"
        | "audienceScope"
        | "isFeatured"
        | "coverAssetId"
        | "authorDisplay"
        | "seoTitle"
        | "seoDescription"
        | "ogMode"
        | "ogTemplateCode"
        | "ogAssetId"
        | "relatedArticleIds"
        | "blocks"
    >,
): EditorialContentPayload {
    return {
        slug: article.slug,
        title: article.title,
        sapo: article.sapo,
        categoryId: article.categoryId,
        tags: [...article.tags],
        audienceScope: article.audienceScope,
        isFeatured: article.isFeatured,
        coverAssetId: article.coverAssetId,
        authorDisplay: article.authorDisplay,
        seoTitle: article.seoTitle,
        seoDescription: article.seoDescription,
        ogMode: article.ogMode,
        ogTemplateCode: article.ogTemplateCode,
        ogAssetId: article.ogAssetId,
        relatedArticleIds: [...article.relatedArticleIds],
        blocks: article.blocks.map(canonicalizeBlock),
    };
}

export function serializeArticleContentPayload(
    article: Parameters<typeof extractEditorialContentPayload>[0],
): string {
    return JSON.stringify(extractEditorialContentPayload(article));
}

function fnv1a32(input: string, seed: number): string {
    let hash = seed >>> 0;
    for (let i = 0; i < input.length; i++) {
        hash ^= input.charCodeAt(i);
        hash = Math.imul(hash, 0x01000193) >>> 0;
    }
    return hash.toString(16).padStart(8, "0");
}

/**
 * Deterministic 64-bit dual FNV-1a + byte-length fingerprint used synchronously
 * in both Vitest and browser store operations without requiring async WebCrypto.
 */
export function computeArticleContentFingerprint(
    article: Parameters<typeof extractEditorialContentPayload>[0],
): string {
    const serialized = serializeArticleContentPayload(article);
    const h1 = fnv1a32(serialized, 0x811c9dc5);
    const h2 = fnv1a32(`\u0000${serialized}`, 0x01000193);
    return `revfp-${h1}${h2}-${serialized.length}`;
}

export function hasSubstantiveArticleContentChanged(
    previous: Parameters<typeof extractEditorialContentPayload>[0],
    next: Parameters<typeof extractEditorialContentPayload>[0],
): boolean {
    return serializeArticleContentPayload(previous) !== serializeArticleContentPayload(next);
}
