import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';
import { JSDOM } from 'jsdom';
import {
  HOSTING_PROFILES,
  LOCALE_SHIMS,
  LOCALE_SHIM_SCRIPT_BODY,
  REDIRECT_SCRIPT_BODY,
  build404Html,
  buildLocaleShimHtml,
  resolveHostingProfile,
} from '../scripts/build-cms.mjs';

function runInlineScriptsFromHtml(
  html,
  requestPathAndQueryHash,
  { useCurrentScript = true, mutateScriptAttr = null, overrideLocation = null } = {},
) {
  const dom = new JSDOM(html, { url: overrideLocation ? 'https://example.test/' : `https://example.test${requestPathAndQueryHash}` });
  const doc = dom.window.document;
  const storage = new Map();
  let replacedTo = null;

  const locationProxy = {
    pathname: overrideLocation?.pathname ?? dom.window.location.pathname,
    search: overrideLocation?.search ?? dom.window.location.search,
    hash: overrideLocation?.hash ?? dom.window.location.hash,
    replace(dest) {
      replacedTo = dest;
    },
  };
  const sessionStorageProxy = {
    getItem(k) {
      return storage.has(k) ? storage.get(k) : null;
    },
    setItem(k, v) {
      storage.set(k, String(v));
    },
  };

  const scripts = Array.from(doc.querySelectorAll('script'));
  for (const scriptEl of scripts) {
    if (mutateScriptAttr && (scriptEl.id === 'mdv-spa-redirect' || scriptEl.id === 'mdv-cms-locale-shim')) {
      mutateScriptAttr(scriptEl);
    }
    const docProxy = new Proxy(doc, {
      get(target, prop) {
        if (prop === 'currentScript') {
          return useCurrentScript ? scriptEl : null;
        }
        const val = Reflect.get(target, prop, target);
        return typeof val === 'function' ? val.bind(target) : val;
      },
      set(target, prop, value) {
        return Reflect.set(target, prop, value, target);
      },
    });
    const ctx = vm.createContext({
      document: docProxy,
      window: { location: locationProxy },
      location: locationProxy,
      sessionStorage: sessionStorageProxy,
      URLSearchParams,
      Object,
    });
    vm.runInContext(scriptEl.textContent || '', ctx);
  }

  return {
    dom,
    doc,
    replacedTo,
    cmsRedirect: storage.get('mdv.cms.spa_redirect') ?? null,
    publicRedirect: storage.get('mdv.public.spa_redirect') ?? null,
  };
}

// 1. Strict allowlist enforcement
assert.deepEqual(Object.keys(HOSTING_PROFILES).sort(), ['', '/WebMinhDuc']);
assert.equal(resolveHostingProfile('').cmsBase, '/admin-demo/');
assert.equal(resolveHostingProfile('/WebMinhDuc').cmsBase, '/WebMinhDuc/admin-demo/');
for (const badBase of ['/other', '//evil.com', '</script>', '/WebMinhDuc/', 'https://evil.com']) {
  assert.throws(() => resolveHostingProfile(badBase), /Unsupported hostingBase/);
}
for (const badLoc of ['fr', 'vi', "en');alert(1)//", '../en']) {
  assert.throws(() => buildLocaleShimHtml(badLoc, ''), /Unsupported locale shim/);
}

// 2. Static script purity & zero /WebMinhDuc leaks under Workers ('') profile
for (const body of [REDIRECT_SCRIPT_BODY, LOCALE_SHIM_SCRIPT_BODY]) {
  assert.ok(!body.includes('${'), 'Script body must not contain template interpolation');
  assert.ok(!body.includes('JSON.stringify'), 'Script body must not embed JSON.stringify');
  assert.ok(!body.toLowerCase().includes('</script'), 'Script body must not contain closing script literal');
  assert.ok(!body.includes('WebMinhDuc'), 'Script body must remain hosting-base neutral');
}

const template404Raw = await readFile('public/404.html', 'utf8');
const pages404 = build404Html(template404Raw, '/WebMinhDuc');
const workers404 = build404Html(template404Raw, '');

assert.ok(!workers404.includes('WebMinhDuc'), 'Workers 404.html must contain zero WebMinhDuc references');
assert.ok(pages404.includes('data-hb="/WebMinhDuc" data-cb="/WebMinhDuc/admin-demo" data-cms-base="/WebMinhDuc/admin-demo/"'));
assert.ok(workers404.includes('data-hb="" data-cb="/admin-demo" data-cms-base="/admin-demo/"'));

for (const [loc] of LOCALE_SHIMS) {
  const workersShim = buildLocaleShimHtml(loc, '');
  const pagesShim = buildLocaleShimHtml(loc, '/WebMinhDuc');
  assert.ok(!workersShim.includes('WebMinhDuc'), `Workers ${loc} shim must not leak WebMinhDuc`);
  assert.ok(pagesShim.includes(`data-cms-base="/WebMinhDuc/admin-demo/" data-locale="${loc}"`));
  assert.ok(workersShim.includes(`data-cms-base="/admin-demo/" data-locale="${loc}"`));
}

// 3. CMS 404 deep-link recovery (Pages & Workers, currentScript + getElementById fallback, self-loop guard)
for (const useCurrentScript of [true, false]) {
  const resPages = runInlineScriptsFromHtml(
    pages404,
    '/WebMinhDuc/admin-demo/leads/lead-99?tab=notes&q=abc#sec',
    { useCurrentScript },
  );
  assert.equal(resPages.cmsRedirect, '/WebMinhDuc/admin-demo/leads/lead-99?tab=notes&q=abc#sec');
  assert.equal(resPages.replacedTo, '/WebMinhDuc/admin-demo/');

  const resWorkers = runInlineScriptsFromHtml(
    workers404,
    '/admin-demo/articles/art-99?mode=edit#h1',
    { useCurrentScript },
  );
  assert.equal(resWorkers.cmsRedirect, '/admin-demo/articles/art-99?mode=edit#h1');
  assert.equal(resWorkers.replacedTo, '/admin-demo/');
}

const cmsLoopPages = runInlineScriptsFromHtml(pages404, '/WebMinhDuc/admin-demo/');
assert.equal(cmsLoopPages.replacedTo, null);
assert.equal(cmsLoopPages.cmsRedirect, null);
const cmsLoopWorkers = runInlineScriptsFromHtml(workers404, '/admin-demo/');
assert.equal(cmsLoopWorkers.replacedTo, null);
assert.equal(cmsLoopWorkers.cmsRedirect, null);

// 4. Public ?demoPreview=1 404 deep-link recovery across Pages & Workers & locales
const publicCases = [
  [pages404, '/WebMinhDuc/en/news/new-cms-post?demoPreview=1&previewDraft=1#top', '/WebMinhDuc/en/news/?demoPreview=1'],
  [pages404, '/WebMinhDuc/news/bai-viet-moi?demoPreview=1#sec', '/WebMinhDuc/news/?demoPreview=1'],
  [workers404, '/ja/jobs/new-job?demoPreview=1#apply', '/ja/jobs/?demoPreview=1'],
  [workers404, '/ko/events/new-event?demoPreview=1', '/ko/events/?demoPreview=1'],
  [workers404, '/zh/education/new-track?demoPreview=1#dang-ky', '/zh/education/?demoPreview=1'],
  [workers404, '/about-us/extra?demoPreview=1#history', '/about-us/?demoPreview=1'],
  [workers404, '/custom-slug?demoPreview=1', '/?demoPreview=1'],
];
for (const [html, reqUrl, expectedDest] of publicCases) {
  const res = runInlineScriptsFromHtml(html, reqUrl);
  assert.equal(res.publicRedirect, reqUrl, `Expected publicRedirect for ${reqUrl}`);
  assert.equal(res.replacedTo, expectedDest, `Expected redirect target for ${reqUrl}`);
}

const publicSelfLoop = runInlineScriptsFromHtml(workers404, '/news/?demoPreview=1');
assert.equal(publicSelfLoop.replacedTo, null);
assert.equal(publicSelfLoop.publicRedirect, null);

// 5. Open-redirect, out-of-base, control-char, and tampered data-* rejection
for (const [html, badUrl, overrideLoc] of [
  [pages404, '//evil.com/news/?demoPreview=1', null],
  [workers404, '//evil.com/news/?demoPreview=1', null],
  [workers404, '/\\evil.com/news/?demoPreview=1', { pathname: '/\\evil.com/news/', search: '?demoPreview=1', hash: '' }],
  [pages404, '/WebMinhDucEvil/news/x?demoPreview=1', null],
  [pages404, '/other/news/x?demoPreview=1', null],
  [workers404, '/news/bad\u0007path?demoPreview=1', { pathname: '/news/bad\u0007path', search: '?demoPreview=1', hash: '' }],
]) {
  const res = runInlineScriptsFromHtml(html, badUrl, { overrideLocation: overrideLoc });
  assert.equal(res.replacedTo, null, `Must reject crafted URL ${JSON.stringify(badUrl)}`);
  assert.equal(res.cmsRedirect, null);
  assert.equal(res.publicRedirect, null);
}

const tamperedAttr = runInlineScriptsFromHtml(
  workers404,
  '/admin-demo/leads/x',
  {
    mutateScriptAttr(el) {
      el.setAttribute('data-cms-base', '//evil.com/admin-demo/');
    },
  },
);
assert.equal(tamperedAttr.replacedTo, null);
assert.equal(tamperedAttr.cmsRedirect, null);

// 6. Genuine 404 + bottom localization script non-interference
const locPagesEn = runInlineScriptsFromHtml(pages404, '/WebMinhDuc/en/missing-page');
assert.equal(locPagesEn.replacedTo, null);
assert.equal(locPagesEn.doc.documentElement.lang, 'en');
assert.equal(locPagesEn.doc.getElementById('err-heading')?.textContent, 'Page not found');
assert.equal(locPagesEn.doc.getElementById('err-btn-home')?.getAttribute('href'), '/WebMinhDuc/en/');

const locWorkersJa = runInlineScriptsFromHtml(workers404, '/ja/missing-page');
assert.equal(locWorkersJa.replacedTo, null);
assert.equal(locWorkersJa.doc.documentElement.lang, 'ja');
assert.equal(locWorkersJa.doc.getElementById('err-heading')?.textContent, 'ページが見つかりません');
assert.equal(locWorkersJa.doc.getElementById('err-btn-home')?.getAttribute('href'), '/ja/');

const locWorkersVi = runInlineScriptsFromHtml(workers404, '/khong-ton-tai');
assert.equal(locWorkersVi.replacedTo, null);
assert.equal(locWorkersVi.doc.documentElement.lang, 'vi');
assert.equal(locWorkersVi.doc.getElementById('err-btn-home')?.getAttribute('href'), '/');

// 7. Locale shims (Pages & Workers, preserving query + hash + fallback getElementById)
const shimPagesEn = runInlineScriptsFromHtml(buildLocaleShimHtml('en', '/WebMinhDuc'), '/WebMinhDuc/en/admin-demo/');
assert.equal(shimPagesEn.replacedTo, '/WebMinhDuc/admin-demo/?returnLocale=en');

const shimPagesJa = runInlineScriptsFromHtml(
  buildLocaleShimHtml('ja', '/WebMinhDuc'),
  '/WebMinhDuc/ja/admin-demo/?type=F01&id=DEMO-1#x',
  { useCurrentScript: false },
);
assert.equal(shimPagesJa.replacedTo, '/WebMinhDuc/admin-demo/?type=F01&id=DEMO-1&returnLocale=ja#x');

const shimWorkersKo = runInlineScriptsFromHtml(
  buildLocaleShimHtml('ko', ''),
  '/ko/admin-demo/?returnLocale=zh&section=leads#top',
);
assert.equal(shimWorkersKo.replacedTo, '/admin-demo/?returnLocale=zh&section=leads#top');

console.log('PASS build-cms-redirects: allowlist, static script purity, Pages/Workers 404 SPA recovery, open-redirect blocks, 404 localization & locale shims verified');
