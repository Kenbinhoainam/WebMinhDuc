/**
 * URL builders connecting the isolated CMS sub-build (`/admin-demo/` or `/<base>/admin-demo/`)
 * back to the sibling Public Website and controlled `?demoPreview=1` sandbox routes.
 */

export type PublicLocale = "vi" | "en" | "zh" | "ko" | "ja";

const SUPPORTED_LOCALES = new Set<PublicLocale>(["vi", "en", "zh", "ko", "ja"]);

export function normalizePublicLocale(raw?: string | null): PublicLocale {
    const cleaned = (raw || "").trim().toLowerCase().split("-")[0] as PublicLocale;
    return SUPPORTED_LOCALES.has(cleaned) ? cleaned : "vi";
}

/**
 * Returns the public base prefix without trailing slash:
 * - `""` when CMS runs at `/admin-demo/`
 * - `"/WebMinhDuc"` when CMS runs at `/WebMinhDuc/admin-demo/`
 */
export function getPublicBasePrefix(): string {
    const rawBase = (import.meta.env.BASE_URL || "/admin-demo/").replace(/\/+$/, "");
    if (!rawBase || rawBase === "/admin-demo") {
        return "";
    }
    if (rawBase.endsWith("/admin-demo")) {
        return rawBase.slice(0, -"/admin-demo".length);
    }
    return rawBase === "/" ? "" : rawBase;
}

export function buildPublicUrl(
    routePath = "/",
    options?: {
        locale?: string | null;
        demoPreview?: boolean;
        query?: Record<string, string | undefined>;
        hash?: string;
    },
): string {
    const basePrefix = getPublicBasePrefix();
    const locale = normalizePublicLocale(options?.locale);
    const localePrefix = locale === "vi" ? "" : `/${locale}`;
    const [rawPath, embeddedHash] = routePath.split("#");
    const cleanPath = rawPath || "/";
    const normalizedRoute = cleanPath.startsWith("/") ? cleanPath : `/${cleanPath}`;
    const combinedPath =
        normalizedRoute === "/"
            ? `${basePrefix}${localePrefix}/`
            : `${basePrefix}${localePrefix}${normalizedRoute}`;

    const params = new URLSearchParams();
    if (options?.demoPreview) {
        params.set("demoPreview", "1");
    }
    if (options?.query) {
        for (const [key, value] of Object.entries(options.query)) {
            if (value !== undefined && value !== "") {
                params.set(key, value);
            }
        }
    }
    const qs = params.toString();
    const resolvedHash = options?.hash ?? embeddedHash ?? "";
    const cleanHash = resolvedHash ? (resolvedHash.startsWith("#") ? resolvedHash : `#${resolvedHash}`) : "";
    return `${combinedPath}${qs ? `?${qs}` : ""}${cleanHash}`;
}

export function publicRootUrl(locale?: string | null): string {
    return buildPublicUrl("/", { locale });
}

export function publicPreviewUrl(
    routePath = "/",
    options?: {
        locale?: string | null;
        query?: Record<string, string | undefined>;
        hash?: string;
    },
): string {
    return buildPublicUrl(routePath, {
        ...options,
        demoPreview: true,
    });
}

export function readReturnLocaleFromLocation(): PublicLocale {
    if (typeof window === "undefined") return "vi";
    try {
        const params = new URLSearchParams(window.location.search);
        const direct = params.get("returnLocale");
        if (direct) return normalizePublicLocale(direct);
        const stored = window.sessionStorage.getItem("mdv.cms.returnLocale");
        if (stored) return normalizePublicLocale(stored);
    } catch {
        // Ignore storage / search parsing errors
    }
    return "vi";
}
