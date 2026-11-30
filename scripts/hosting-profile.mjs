// The frozen GitHub Pages snapshot includes its mount path in legacy media manifests
// and route literals. Compile those same inputs for an isolated, root-mounted Site.
const pagesBase = '/WebMinhDuc';
const pagesUrl = 'https://kenbinhoainam.github.io' + pagesBase;
const configured = process.env.MINHDUC_PREVIEW_ORIGIN || process.env.CF_PAGES_URL;
const origin = configured ? new URL(configured) : undefined;
if (origin && (origin.protocol !== 'https:' || origin.href !== origin.origin + '/')) {
  throw new Error('MINHDUC_PREVIEW_ORIGIN must be an HTTPS origin.');
}
const rootMounted = Boolean(origin || process.env.WORKERS_CI === '1' || process.env.CF_PAGES === '1');
export const base = rootMounted ? '' : pagesBase;
export function adaptHostingPaths(source) {
  if (!rootMounted) return source;
  const withOrigin = origin ? source.replaceAll(pagesUrl, origin.origin) : source;
  return withOrigin.replaceAll(pagesBase, '');
}
