import {build} from 'esbuild';
import {mkdtemp, readFile, rm} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
import {JSDOM} from 'jsdom';
import postcss from 'postcss';

// DOM/CSS and React hydration/interaction contract checks for PUB-WP-06 (Common Contact F02 panel).
const css = await readFile('src/contact-home.css', 'utf8');
assert.doesNotMatch(css, /url\([^)]*minhduc-pub/i, 'CSS must not reference minhduc-pub/ in url(...)');
assert.doesNotMatch(css, /\.site-header/, 'contact-home.css must remain isolated from .site-header');

const root = postcss.parse(css);
function declarationsAt(selector, width) {
  const values = {};
  const visit = nodes => {
    for (const node of nodes) {
      if (node.type === 'atrule' && node.name === 'media') {
        const params = node.params.trim();
        if (params.includes('prefers-reduced-motion') || params.includes('hover:')) continue;
        const matches = [...params.matchAll(/\((min|max)-width:\s*(\d+)px\)/g)];
        assert.ok(matches.length, `Unrecognised media condition: ${params}`);
        if (matches.every(([, bound, px]) => bound === 'min' ? width >= Number(px) : width <= Number(px))) {
          visit(node.nodes);
        }
      } else if (node.type === 'rule' && node.selectors.map(s => s.trim()).includes(selector)) {
        for (const decl of node.nodes) {
          if (decl.type === 'decl') values[decl.prop] = decl.value;
        }
      }
    }
  };
  visit(root.nodes);
  return values;
}

const gridAt = width => declarationsAt('.pub-contact-panel', width)['grid-template-columns'].replaceAll(/\b0px\b/g, '0').replaceAll(/\s+/g, '');
assert.equal(gridAt(1440), 'minmax(0,1fr)minmax(0,560px)', '1440px panel uses 1fr + 560px form card');
assert.equal(gridAt(1024), 'minmax(0,1fr)minmax(0,480px)', '1024px panel uses 1fr + 480px form card');
assert.equal(gridAt(1023), 'minmax(0,1fr)', 'tablet stacks panel below 1024px');
assert.equal(gridAt(390), 'minmax(0,1fr)', 'mobile stacks panel');
assert.equal(gridAt(320), 'minmax(0,1fr)', 'narrow mobile stacks panel');
assert.equal(declarationsAt('.pub-contact-backdrop', 1440)['object-fit'], 'cover');
assert.equal(declarationsAt('.pub-contact form.contact-form .form-grid :is(input, select, textarea)', 1440)['min-height'], '48px');
assert.equal(declarationsAt('.pub-contact form.contact-form .form-grid :is(input, select, textarea)', 1440)['font-size'], '16px');
assert.equal(declarationsAt('.pub-contact .form-mode button', 1440)['min-height'], '44px');
assert.equal(declarationsAt('.pub-contact .pub-contact-privacy', 1440)['min-height'], '44px');
assert.match(css, /@media\s*\(\s*prefers-reduced-motion:\s*reduce\s*\)/, 'reduced-motion override present');

const temp = await mkdtemp('.home-business-intro-test-');
try {
  await build({
    stdin: {
      contents: "export {default as Home} from './src/Home'; export {default as App} from './src/App'; export {LocaleProvider} from './src/i18n'; export {loadLocale} from './src/i18n-runtime/catalog'; export {getDemoSubmissions, resetDemoSubmissions} from './src/demo-submissions';",
      resolveDir: process.cwd(),
      sourcefile: 'home-business-intro-entry.tsx',
    },
    bundle: true,
    platform: 'node',
    format: 'esm',
    outfile: `${temp}/bundle.mjs`,
    packages: 'external',
    loader: {'.css': 'empty'},
    logLevel: 'silent',
  });
  const mod = await import(pathToFileURL(`${process.cwd()}/${temp}/bundle.mjs`).href);
  const React = await import('react');
  const {act, createElement: h} = React;
  const {renderToString} = await import('react-dom/server');
  const {MemoryRouter} = await import('react-router-dom');

  // 1. SSR verification across all 5 locales: default mode = F02, generalFirst ModeSelector, zero nested reveals.
  for (const locale of ['vi', 'en', 'zh', 'ko', 'ja']) {
    await mod.loadLocale(locale);
    for (const initialPath of ['/', '/#business-contact']) {
      const html = renderToString(
        h(mod.LocaleProvider, {value: locale}, h(MemoryRouter, {initialEntries: [initialPath]}, h(mod.Home))),
      );
      const doc = new JSDOM(html).window.document;
      const section = doc.querySelector('#business-contact');
      assert.ok(section, `${locale} ${initialPath}: #business-contact present`);
      assert.equal(section.classList[0], 'home-b2b-contact');
      assert.ok(section.classList.contains('pub-contact') && section.classList.contains('pub-type'));
      assert.equal(section.getAttribute('tabindex'), '-1');
      assert.equal(section.getAttribute('aria-labelledby'), 'business-heading');
      assert.equal(section.querySelector('#business-heading')?.tagName, 'H2');

      const picture = section.querySelector('picture.pub-contact-media');
      assert.equal(picture?.getAttribute('aria-hidden'), 'true');
      const img = picture?.querySelector('img.pub-contact-backdrop');
      assert.equal(img?.getAttribute('alt'), '');
      assert.match(img?.getAttribute('src') ?? '', /^\/WebMinhDuc\/assets\/minhduc-pub\/industrial-campus-/);
      for (const source of picture?.querySelectorAll('source') ?? []) {
        for (const candidate of (source.getAttribute('srcset') || '').split(',')) {
          assert.match(candidate.trim().split(/\s+/)[0], /^\/WebMinhDuc\/assets\/minhduc-pub\/industrial-campus-/);
        }
      }

      const telLink = section.querySelector('a[href="tel:+84364562868"]');
      assert.ok(telLink, `${locale}: hotline link present`);
      assert.equal(telLink.textContent.replace(/\s/g, '').includes('0364562868'), true);
      assert.ok(section.querySelector('a[href="mailto:vieclamminhduc2.vpv@gmail.com"]'), `${locale}: email link present`);
      const expectedOffice = {
        vi: 'Khu dân cư dịch vụ TDP Phúc Long, Phường Nếnh, TP Bắc Ninh',
        en: 'Phúc Long Residential & Service Area, Nếnh Ward, Bắc Ninh City',
        zh: '北宁市宁坊福隆居民服务区',
        ko: '박닌시 넨동 푹롱 주거·서비스 구역',
        ja: 'バクニン市ネン区フックロン居住・サービス区域',
      }[locale];
      assert.ok(section.querySelector('.pub-contact-list')?.textContent.includes(expectedOffice), `${locale}: localized office address present`);
      assert.equal(section.querySelectorAll('[data-reveal] [data-reveal]').length, 0, 'no nested reveals');
      assert.ok(section.querySelector('[data-reveal]'), 'section participates in reveal');

      const modeButtons = [...section.querySelectorAll('.form-mode button')];
      assert.deepEqual(modeButtons.map(b => b.dataset.contactMode), ['F02', 'F01'], 'ModeSelector is generalFirst');
      assert.equal(modeButtons[0].getAttribute('aria-pressed'), 'true', 'SSR defaults to F02 even on /#business-contact for hydration safety');
      assert.equal(modeButtons[1].getAttribute('aria-pressed'), 'false');

      const fields = [...section.querySelectorAll('.contact-form [name]')].map(el => el.getAttribute('name'));
      assert.deepEqual(fields, ['name', 'phone', 'email', 'message'], `${locale}: default F02 fields`);
      assert.deepEqual([...section.querySelectorAll('.contact-form [required]')].map(el => el.getAttribute('name')), ['name', 'phone']);
      assert.ok(section.querySelector('a.pub-contact-privacy[href="/privacy-policy"]'));
    }
  }

  // 2. Hydration + interactive toggle (F02 <-> F01), validation, submission, and /#business-contact hash focus.
  const dom = new JSDOM('<div id="root"></div>', {url: 'https://example.test/', pretendToBeVisual: true});
  for (const key of ['window', 'document', 'navigator', 'HTMLElement', 'Element', 'Node', 'Event', 'KeyboardEvent', 'CustomEvent', 'MutationObserver', 'FormData', 'localStorage', 'requestAnimationFrame', 'cancelAnimationFrame']) {
    Object.defineProperty(globalThis, key, {value: dom.window[key], configurable: true, writable: true});
  }
  window.matchMedia = () => ({matches: true, addEventListener() {}, removeEventListener() {}});
  window.scrollTo = () => {};
  window.HTMLElement.prototype.scrollIntoView = () => {};
  window.HTMLMediaElement.prototype.play = () => Promise.resolve();
  window.HTMLMediaElement.prototype.pause = () => {};
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;

  const {createRoot, hydrateRoot} = await import('react-dom/client');
  const settle = () => act(() => new Promise(resolve => setTimeout(resolve, 40)));
  const get = (selector, scope = document) => {
    const node = scope.querySelector(selector);
    assert.ok(node, selector);
    return node;
  };
  const write = (selector, value, scope = document) => act(() => {
    const el = get(selector, scope);
    const proto = el.tagName === 'TEXTAREA'
      ? window.HTMLTextAreaElement.prototype
      : el.tagName === 'SELECT'
        ? window.HTMLSelectElement.prototype
        : window.HTMLInputElement.prototype;
    Object.getOwnPropertyDescriptor(proto, 'value').set.call(el, value);
    el.dispatchEvent(new Event('input', {bubbles: true}));
    el.dispatchEvent(new Event('change', {bubbles: true}));
  });
  const submit = (scope = document) => act(() => {
    get('.contact-form', scope).dispatchEvent(new Event('submit', {bubbles: true, cancelable: true}));
  });

  // 2a. Hydrate SSR Home without mismatch.
  await mod.loadLocale('vi');
  const ssrHtml = renderToString(h(mod.LocaleProvider, {value: 'vi'}, h(MemoryRouter, {initialEntries: ['/']}, h(mod.Home))));
  const rootEl = document.getElementById('root');
  rootEl.innerHTML = ssrHtml;
  // JSDOM does not mirror the muted HTML attribute onto HTMLMediaElement.muted automatically.
  rootEl.querySelectorAll('video[muted]').forEach(video => { video.muted = true; });
  const hydrationErrors = [];
  const originalError = console.error;
  console.error = (...args) => { hydrationErrors.push(args.map(String).join(' ')); originalError(...args); };
  let hydratedRoot;
  try {
    await act(async () => {
      hydratedRoot = hydrateRoot(
        rootEl,
        h(mod.LocaleProvider, {value: 'vi'}, h(MemoryRouter, {initialEntries: ['/']}, h(mod.Home))),
        {onRecoverableError: err => hydrationErrors.push(String(err))},
      );
    });
    await settle();
  } finally {
    console.error = originalError;
  }
  assert.deepEqual(hydrationErrors, [], 'zero hydration errors on default F02 Home');
  assert.equal(get('#business-contact [data-contact-mode="F02"]').getAttribute('aria-pressed'), 'true');

  // 2b. Interactive F02 <-> F01 toggle, draft preservation, validation, and submissions.
  mod.resetDemoSubmissions();
  await write('#business-contact [name="message"]', 'Ứng viên hỏi thông tin tuyển dụng');
  await act(() => get('#business-contact [data-contact-mode="F01"]').click());
  await settle();
  assert.equal(get('#business-contact [data-contact-mode="F01"]').getAttribute('aria-pressed'), 'true');
  assert.deepEqual(
    [...document.querySelectorAll('#business-contact .contact-form [name]')].map(el => el.getAttribute('name')),
    ['name', 'phone', 'email', 'company', 'location', 'jobrole', 'quantity', 'shift', 'needdate', 'service', 'notes'],
  );
  await write('#business-contact [name="location"]', 'Bắc Ninh');
  await act(() => get('#business-contact [data-contact-mode="F02"]').click());
  await settle();
  assert.equal(get('#business-contact [name="message"]').value, 'Ứng viên hỏi thông tin tuyển dụng', 'F02 draft preserved');

  await submit(get('#business-contact'));
  await settle();
  assert.equal(mod.getDemoSubmissions().length, 0, 'invalid F02 blocks submission');
  assert.equal(get('#business-contact [name="name"]').getAttribute('aria-invalid'), 'true');
  assert.equal(get('#business-contact [name="phone"]').getAttribute('aria-invalid'), 'true');
  assert.equal(document.activeElement, get('#business-contact [name="name"]'));

  await write('#business-contact [name="name"]', 'Nguyễn Văn Mẫu');
  await write('#business-contact [name="phone"]', '0912345678');
  await submit(get('#business-contact'));
  await settle();
  assert.equal(mod.getDemoSubmissions().length, 1);
  assert.equal(mod.getDemoSubmissions()[0].type, 'F02');
  assert.equal(mod.getDemoSubmissions()[0].source, 'home-business');
  assert.match(get('#business-contact .form-success').textContent, /DEMO-/);

  // Switch to F01 and verify F01 draft restored and submits cleanly.
  await act(() => get('#business-contact [data-contact-mode="F01"]').click());
  await settle();
  assert.equal(get('#business-contact [name="location"]').value, 'Bắc Ninh', 'F01 draft preserved');
  await write('#business-contact [name="name"]', 'Công ty Mẫu');
  await write('#business-contact [name="phone"]', '0912345678');
  await write('#business-contact [name="notes"]', 'Cần 30 công nhân lắp ráp');
  await submit(get('#business-contact'));
  await settle();
  assert.equal(mod.getDemoSubmissions().length, 2);
  assert.equal(mod.getDemoSubmissions()[1].type, 'F01');
  assert.equal(mod.getDemoSubmissions()[1].source, 'home-business');

  await act(() => hydratedRoot.unmount());

  // 3. /#business-contact deep link & Hero CTA navigation switch to F01 and focus [name="name"].
  const clientRoot = createRoot(rootEl);
  await act(() => clientRoot.render(
    h(mod.LocaleProvider, {value: 'vi'}, h(MemoryRouter, {initialEntries: ['/#business-contact']}, h(mod.Home))),
  ));
  await settle();
  assert.equal(get('#business-contact [data-contact-mode="F01"]').getAttribute('aria-pressed'), 'true', 'initial /#business-contact switches to F01 post-hydration');
  assert.equal(document.activeElement, get('#business-contact [name="name"]'), 'initial /#business-contact focuses [name="name"]');

  await act(() => clientRoot.render(
    h(mod.LocaleProvider, {value: 'vi'}, h(MemoryRouter, {key: 'app-flow', initialEntries: ['/']}, h(mod.App))),
  ));
  await settle();
  assert.equal(get('#business-contact [data-contact-mode="F02"]').getAttribute('aria-pressed'), 'true', 'App starts Home at F02');
  await act(() => get('.hero-actions a[href="/#business-contact"]').click());
  await settle();
  assert.equal(get('#business-contact [data-contact-mode="F01"]').getAttribute('aria-pressed'), 'true', 'Hero CTA switches HomeContact to F01');
  assert.equal(document.activeElement, get('#business-contact [name="name"]'), 'Hero CTA focuses F01 [name="name"]');

  // Toggle back to F02 manually, then click Hero CTA again -> switches back to F01 and re-focuses [name="name"].
  await act(() => get('#business-contact [data-contact-mode="F02"]').click());
  await settle();
  assert.equal(get('#business-contact [data-contact-mode="F02"]').getAttribute('aria-pressed'), 'true');
  await act(() => get('.hero-actions a[href="/#business-contact"]').click());
  await settle();
  assert.equal(get('#business-contact [data-contact-mode="F01"]').getAttribute('aria-pressed'), 'true');
  assert.equal(document.activeElement, get('#business-contact [name="name"]'));

  await act(() => clientRoot.unmount());
  dom.window.close();
  console.log('PASS home-business-intro: F02 default + generalFirst ModeSelector, hydration parity, interactive F02<->F01 toggle/validation/receipt, and /#business-contact F01 switch + [name="name"] focus.');
} finally {
  await rm(temp, {recursive: true, force: true});
}
