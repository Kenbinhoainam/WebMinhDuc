/**
 * Resolves static `/media/...` paths against Vite's configured `import.meta.env.BASE_URL`
 * so the isolated CMS sub-build works identically at `/admin-demo/` and `/WebMinhDuc/admin-demo/`,
 * while leaving `blob:`, `data:`, and absolute `http(s):` URLs untouched.
 */
export function cmsAsset(path: string): string {
    if (!path) return path;
    if (/^(?:https?:|blob:|data:)/i.test(path)) {
        return path;
    }
    const base = (import.meta.env.BASE_URL || "/").replace(/\/+$/, "");
    const normalized = path.startsWith("/") ? path : `/${path}`;
    if (base && (normalized === base || normalized.startsWith(`${base}/`))) {
        return normalized;
    }
    return `${base}${normalized}`;
}
