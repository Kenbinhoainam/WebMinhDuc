/**
 * Resolves static `/media/...` paths against Vite's configured `import.meta.env.BASE_URL`
 * so the isolated CMS sub-build works identically at `/admin-demo/` and `/WebMinhDuc/admin-demo/`.
 * Permits ephemeral `blob:` preview URLs for in-session uploads and rejects unsafe schemes
 * (`javascript:`, `vbscript:`, `data:`, protocol-relative `//`, or arbitrary `http(s):` URLs).
 */
export function cmsAsset(path: string): string {
    const base = (import.meta.env.BASE_URL || "/").replace(/\/+$/, "");
    const fallback = `${base}/media/admissions-seminar.webp`;
    if (!path || typeof path !== "string") return fallback;
    const trimmed = path.trim();
    if (!trimmed) return fallback;
    if (/^blob:/i.test(trimmed)) {
        return trimmed;
    }
    if (/^(?:[a-z][a-z0-9+.-]*:|\/\/)/i.test(trimmed)) {
        return fallback;
    }
    const normalized = trimmed.startsWith("/") ? trimmed : `/${trimmed}`;
    if (!normalized.startsWith("/media/") && !(base && normalized.startsWith(`${base}/media/`))) {
        return fallback;
    }
    if (base && (normalized === base || normalized.startsWith(`${base}/`))) {
        return normalized;
    }
    return `${base}${normalized}`;
}
