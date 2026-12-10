import {outputPath} from './pages-paths.mjs';
import {build} from 'esbuild';
import {JSDOM} from 'jsdom';
import {mkdtemp, readFile, rm} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
import postcss from 'postcss';

const folder = await mkdtemp('.partners-test-');
const file = folder + '/bundle.mjs';
await build({
  stdin: {
    contents: [
      "export {default as PartnersStrip, PartnersGrid} from './src/PartnersStrip';",
      "export {HomePartners} from './src/HomePartners';",
      "export {partners, homePartners} from './src/partners';",
      "export {LocaleProvider, localeBase} from './src/i18n';",
      "export {loadLocale} from './src/i18n-runtime/catalog';",
    ].join('\n'),
    resolveDir: process.cwd(),
    sourcefile: 'partners-entry.tsx',
  },
  bundle: true,
  format: 'esm',
  platform: 'node',
  packages: 'external',
  loader: {'.css': 'empty'},
  outfile: file,
  logLevel: 'silent',
});
const dom = new JSDOM('<div id="root"></div>', {pretendToBeVisual: true});
for (const key of ['window', 'document', 'navigator', 'HTMLElement', 'Element', 'Node', 'Event', 'MutationObserver']) {
  Object.defineProperty(globalThis, key, {configurable: true, writable: true, value: dom.window[key]});
}
globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const frames = new Map();
let frameId = 0, observer, disconnected = false, now = 1000, prefChange;
globalThis.requestAnimationFrame = callback => { frames.set(++frameId, callback); return frameId; };
globalThis.cancelAnimationFrame = id => frames.delete(id);
const motion = {matches: false, addEventListener(_, fn) { prefChange = fn; }, removeEventListener() {}};
window.matchMedia = () => motion;
class TestIntersectionObserver {
  constructor(callback) { this.callback = callback; observer = this; }
  observe(target) { this.target = target; }
  disconnect() { disconnected = true; }
  emit(isIntersecting) { this.callback([{isIntersecting}]); }
}
globalThis.IntersectionObserver = TestIntersectionObserver;

const {act, createElement: h} = await import('react');
const {createRoot} = await import('react-dom/client');
const {renderToStaticMarkup} = await import('react-dom/server');
const {MemoryRouter} = await import('react-router-dom');
const {PartnersStrip, PartnersGrid, HomePartners, partners, homePartners, LocaleProvider, localeBase, loadLocale} =
  await import(pathToFileURL(process.cwd() + '/' + file).href);
const root = createRoot(document.getElementById('root'));

function advance(ms) {
  now += ms;
  const pending = [...frames.values()];
  frames.clear();
  pending.forEach(fn => fn(now));
}

try {
  // 1. Existing PartnersStrip contract (/partners, /about-us, /services/*)
  const expectedStrip = ['Luxshare-ICT', 'Foxconn', 'Goertek', 'Jinko Solar', 'Pegatron', 'BJ Bumjin', 'GELEX', 'Frasers Property'];
  assert.deepEqual([...partners], expectedStrip);
  await act(() => root.render(h(PartnersStrip)));
  const rail = document.querySelector('.partners-viewport');
  const set = rail.querySelector('.partners-set');
  Object.defineProperty(set, 'offsetWidth', {value: 960});
  rail.scrollTo = ({left}) => { rail.scrollLeft = left; };
  assert.equal(rail.tabIndex, 0);
  assert.equal(rail.querySelectorAll('[aria-hidden=true] li').length, 8);
  assert.equal(rail.querySelectorAll('ul:not([aria-hidden]) li').length, 8);
  assert.deepEqual([...set.children].map(li => li.textContent), expectedStrip);
  assert.equal(rail.querySelector('button'), null);
  assert.equal(set.querySelectorAll('img').length, 8);
  for (const image of set.querySelectorAll('img')) {
    assert.equal(image.alt, '');
    const src = image.getAttribute('src');
    assert.match(outputPath(src), /^\/partners\/[a-z0-9-]+\.(svg|webp)$/);
    if (src.endsWith('.svg')) {
      assert.doesNotMatch(
        await readFile('public' + outputPath(src), 'utf8'),
        /<script|<foreignObject|\son\w+=|(?:href|src)=|https?:\/\/(?!www\.w3\.org\/)/i,
      );
    }
  }
  const mark = set.querySelector('img');
  await act(() => mark.dispatchEvent(new Event('error')));
  assert.equal(set.querySelector('.partner-logo--text').textContent, 'Luxshare-ICT');
  assert.equal(frames.size, 0, 'starts only when seen');
  await act(() => observer.emit(true)); advance(16); advance(50);
  assert.ok(rail.scrollLeft > 0 && rail.scrollLeft < 2, 'small continuous movement at 22px/s');
  await act(() => rail.focus()); assert.equal(frames.size, 0, 'keyboard reader pauses the loop');
  rail.dispatchEvent(new window.KeyboardEvent('keydown', {key: 'End', bubbles: true})); assert.equal(rail.scrollLeft, 840);
  rail.dispatchEvent(new window.KeyboardEvent('keydown', {key: 'ArrowRight', bubbles: true})); assert.equal(rail.scrollLeft, 0);
  await act(() => rail.blur()); assert.equal(frames.size, 1, 'focus departure resumes');
  rail.dispatchEvent(new Event('pointerenter')); assert.equal(frames.size, 0);
  rail.dispatchEvent(new Event('pointerleave')); assert.equal(frames.size, 1);
  rail.dispatchEvent(new Event('pointerdown')); assert.equal(frames.size, 0);
  window.dispatchEvent(new Event('pointerup')); assert.equal(frames.size, 1);
  const pointer = (type, x, id = 7) => Object.assign(new Event(type, {bubbles: true}), {pointerId: id, clientX: x, button: 0, isPrimary: true});
  rail.scrollLeft = 10;
  rail.dispatchEvent(pointer('pointerdown', 20));
  rail.dispatchEvent(pointer('pointermove', 50));
  assert.equal(rail.scrollLeft, 940, 'drag right crosses the beginning');
  rail.dispatchEvent(pointer('pointermove', -20));
  assert.equal(rail.scrollLeft, 50, 'drag left crosses the end');
  window.dispatchEvent(pointer('pointerup', -20));
  assert.equal(rail.dataset.dragging, undefined);
  rail.scrollLeft = 954; advance(16); for (let i = 0; i < 72; i++) advance(32);
  assert.ok(rail.scrollLeft < 50, 'rotation wraps within the identical copy with no reverse traversal');
  await act(() => document.getElementById('root').setAttribute('inert', '')); assert.equal(frames.size, 0);
  await act(() => document.getElementById('root').removeAttribute('inert')); assert.equal(frames.size, 1);
  Object.defineProperty(document, 'hidden', {configurable: true, value: true}); document.dispatchEvent(new Event('visibilitychange')); assert.equal(frames.size, 0);
  Object.defineProperty(document, 'hidden', {configurable: true, value: false}); document.dispatchEvent(new Event('visibilitychange')); assert.equal(frames.size, 1);
  const toggle = document.querySelector('.partners-motion-toggle');
  assert.equal(toggle.getAttribute('aria-controls'), rail.id);
  await act(() => toggle.click()); assert.equal(frames.size, 0, 'manual pause interrupts movement immediately');
  await act(() => observer.emit(false)); await act(() => observer.emit(true));
  assert.equal(frames.size, 0, 'manual pause survives leaving and returning to the viewport');
  await act(() => { document.dispatchEvent(new Event('visibilitychange')); });
  assert.equal(frames.size, 0, 'manual pause survives tab visibility changes');
  await act(() => toggle.click()); assert.equal(frames.size, 1, 'explicit play restarts the loop');
  await act(() => observer.emit(false)); assert.equal(frames.size, 0);
  await act(() => { motion.matches = true; prefChange(); }); assert.equal(rail.tabIndex, -1); assert.equal(rail.querySelectorAll('ul').length, 1);
  await act(() => observer.emit(true)); assert.equal(frames.size, 0);
  await act(() => root.render(null)); assert.ok(disconnected);
  globalThis.IntersectionObserver = class { constructor() { throw Error('unavailable'); } };
  await act(() => root.render(h(PartnersStrip))); assert.equal(document.querySelectorAll('.partners-set').length, 1); assert.equal(frames.size, 0);
  const labels = {vi: 'Đối tác tiêu biểu', en: 'Featured partners', zh: '精选合作伙伴', ko: '주요 파트너', ja: '主なパートナー'};
  for (const [locale, label] of Object.entries(labels)) {
    const doc = new JSDOM(renderToStaticMarkup(h(LocaleProvider, {value: locale}, h(PartnersStrip))));
    assert.equal(doc.window.document.querySelector('[role=region]').getAttribute('aria-label'), label);
    assert.equal(doc.window.document.querySelectorAll('.partners-set li').length, 8);
    doc.window.close();
  }

  // 2. PUB-WP-05 PartnersGrid & HomePartners contract (12 PO entries: 10 verified logo tiles + 2 safe text fallbacks, 0 rAF/marquee)
  const expectedPartners = [
    {id: 'merry-luxshare-ict', mark: 'Merry & Luxshare-ICT', assetStatus: 'verified_official', logoCount: 2},
    {id: 'goertek', mark: 'Goertek', assetStatus: 'verified_official', logoCount: 1},
    {id: 'foxconn', mark: 'Foxconn', assetStatus: 'verified_official', logoCount: 1},
    {id: 'jinko-solar', mark: 'Jinko Solar Việt Nam', assetStatus: 'verified_official', logoCount: 1},
    {id: 'tcl-tonly', mark: 'TCL & Tonly Electronics', assetStatus: 'verified_official', logoCount: 2},
    {id: 'cttv', mark: 'CTTV', assetStatus: 'text_fallback_pending_asset', logoCount: 0},
    {id: 'pegatron', mark: 'Pegatron Việt Nam', assetStatus: 'verified_official', logoCount: 1},
    {id: 'bj-bumjin', mark: 'BJ Bumjin', assetStatus: 'verified_official', logoCount: 1},
    {id: 'jeil-tech-vina', mark: 'Jeil-Tech Vina', assetStatus: 'text_fallback_pending_asset', logoCount: 0},
    {id: 'gelex', mark: 'Tập đoàn GELEX', assetStatus: 'verified_official', logoCount: 1},
    {id: 'frasers-property', mark: 'Frasers Property Vietnam', assetStatus: 'verified_official', logoCount: 1},
    {id: 'ducar', mark: 'Ducar', assetStatus: 'verified_official', logoCount: 1},
  ];
  assert.equal(homePartners.length, 12);
  assert.ok(homePartners.every(p => p.rightsStatus === 'po_confirmed_rights'), 'all 12 entries carry PO-confirmed usage rights');
  assert.deepEqual(
    homePartners.map(p => ({id: p.id, mark: p.mark, assetStatus: p.assetStatus, logoCount: p.logos?.length ?? 0})),
    expectedPartners,
  );
  for (const partner of homePartners) {
    for (const logo of partner.logos ?? []) {
      const localPath = outputPath(logo.src);
      assert.match(localPath, /^\/partners\/[a-z0-9-]+\.(svg|webp)$/);
      if (localPath.endsWith('.svg')) {
        assert.doesNotMatch(
          await readFile('public' + localPath, 'utf8'),
          /<script|<foreignObject|\son\w+=|(?:href|src)=|https?:\/\/(?!www\.w3\.org\/)/i,
        );
      } else {
        const bytes = await readFile('public' + localPath);
        assert.ok(bytes.length > 0, `asset exists: public${localPath}`);
      }
    }
  }

  motion.matches = false;
  globalThis.IntersectionObserver = TestIntersectionObserver;
  frames.clear();
  await act(() => root.render(h(PartnersGrid)));
  const grid = document.querySelector('ul.pub-partners-grid');
  assert.ok(grid, 'PartnersGrid renders ul.pub-partners-grid');
  const tiles = [...grid.querySelectorAll('li.pub-partner-tile')];
  assert.equal(tiles.length, 12);
  assert.equal(grid.querySelectorAll('svg, a, button').length, 0, 'grid contains only local img marks or safe text fallbacks (zero inline svg/links)');
  assert.equal(grid.querySelectorAll('.pub-partner-tile--logo img').length, 12, '10 logo tiles render 12 verified official brand images');
  assert.equal(grid.querySelectorAll('.pub-partner-tile--text').length, 2, 'CTTV and Jeil-Tech Vina keep honest safe text fallbacks');
  assert.equal(document.querySelectorAll('.partners-strip, .partners-track, .partners-motion-toggle').length, 0, 'no marquee controls on PartnersGrid');
  assert.equal(frames.size, 0, 'PartnersGrid schedules zero rAF frames on mount');
  tiles.forEach((tile, index) => {
    const expected = expectedPartners[index];
    assert.equal(tile.dataset.partner, expected.id);
    assert.equal(tile.dataset.assetStatus, expected.assetStatus);
    assert.equal(tile.querySelectorAll('img').length, expected.logoCount);
    assert.equal(tile.dataset.row, index < 6 ? '0' : '1');
  });
  const firstLogoImg = grid.querySelector('li[data-partner="goertek"] img');
  await act(() => firstLogoImg.dispatchEvent(new Event('error')));
  assert.equal(
    grid.querySelector('li[data-partner="goertek"] .pub-partner-mark')?.textContent,
    'Goertek',
    'official logo img error degrades gracefully to safe text fallback',
  );

  const seenHeadings = new Set();
  const seenEyebrows = new Set();
  const seenDescriptions = new Set();
  const seenLinks = new Set();
  for (const locale of ['vi', 'en', 'zh', 'ko', 'ja']) {
    await loadLocale(locale);
    const base = localeBase(locale);
    frames.clear();
    await act(() => root.render(
      h(LocaleProvider, {value: locale},
        h(MemoryRouter, {key: locale, basename: base || '/', initialEntries: [`${base}/`]}, h(HomePartners))),
    ));
    assert.equal(frames.size, 0, `${locale}: HomePartners schedules zero idle rAF`);
    const section = document.querySelector('section.section-home-partners.pub-partners.pub-type');
    assert.ok(section, `${locale}: HomePartners keeps section-home-partners + pub-partners + pub-type`);
    assert.equal(section.getAttribute('aria-labelledby'), 'home-partners-title');
    const heading = section.querySelector('h2#home-partners-title');
    const eyebrow = section.querySelector('.pub-eyebrow');
    const desc = section.querySelector('.pub-partners-desc');
    const link = section.querySelector(`a[href="${base}/partners"]`);
    assert.ok(heading?.textContent.trim(), `${locale}: heading present`);
    assert.ok(eyebrow?.textContent.trim(), `${locale}: eyebrow present`);
    assert.ok(desc?.textContent.trim(), `${locale}: partner subtitle present`);
    assert.ok(link?.textContent.trim(), `${locale}: /partners link present`);
    seenHeadings.add(heading.textContent.trim());
    seenEyebrows.add(eyebrow.textContent.trim());
    seenDescriptions.add(desc.textContent.trim());
    seenLinks.add(link.textContent.trim());
    assert.equal(section.querySelectorAll('ul.pub-partners-grid > li.pub-partner-tile').length, 12);
    assert.equal(section.querySelectorAll('.pub-partners-grid .pub-partner-tile--logo img').length, 12);
    assert.equal(section.querySelectorAll('.pub-partners-grid .pub-partner-tile--text').length, 2);
    assert.equal(section.querySelectorAll('.pub-partners-grid svg').length, 0);
    assert.equal(section.querySelectorAll('.partners-strip, .partners-track').length, 0);
    assert.equal(section.querySelectorAll('[data-reveal] [data-reveal]').length, 0);
    for (const frame of section.querySelectorAll('[data-reveal-frame]')) {
      assert.equal(frame.children.length, 1);
      assert.ok(frame.firstElementChild.classList.contains('motion-content'));
    }
    const ssrDom = new JSDOM(renderToStaticMarkup(
      h(LocaleProvider, {value: locale},
        h(MemoryRouter, {key: locale, basename: base || '/', initialEntries: [`${base}/`]}, h(HomePartners))),
    ));
    const ssrDoc = ssrDom.window.document;
    assert.equal(ssrDoc.querySelectorAll('.pub-partner-tile').length, 12);
    assert.equal(ssrDoc.querySelectorAll('.pub-partners-grid img').length, 12);
    assert.doesNotMatch(ssrDoc.querySelector('.pub-partners-grid').textContent, /SAMSUNG|TACU/i);
    ssrDom.window.close();
  }
  assert.equal(seenHeadings.size, 5, 'HomePartners heading is translated in all 5 locales');
  assert.equal(seenEyebrows.size, 5, 'HomePartners eyebrow is translated in all 5 locales');
  assert.equal(seenDescriptions.size, 5, 'HomePartners illustrative network note is translated in all 5 locales');
  assert.equal(seenLinks.size, 5, 'HomePartners /partners link is translated in all 5 locales');

  // 3. CSS structure check for Corporate Blue sky surface + pure white logo tiles + 6x2 / 3x4 / 2x6 grid & zero marquee animations
  const css = postcss.parse(await readFile('src/home-partners.css', 'utf8'));
  let hasSkySection = false, hasWhiteTile = false, hasDesktop6 = false, hasTablet3 = false, hasMobile2 = false;
  css.walkAtRules('keyframes', () => { assert.fail('home-partners.css must not declare marquee keyframes'); });
  css.walkDecls('animation', () => { assert.fail('home-partners.css must not use continuous CSS animations'); });
  css.walkRules(rule => {
    if (rule.selectors.includes('.pub-partners')) {
      rule.walkDecls('background', decl => { if (/#EAF5FD|#E2F1FC|#F6FAFE/i.test(decl.value)) hasSkySection = true; });
    }
    if (rule.selectors.includes('.pub-partner-tile')) {
      rule.walkDecls('background-color', decl => { if (/#ffffff/i.test(decl.value)) hasWhiteTile = true; });
    }
    if (rule.selectors.includes('.pub-partners-grid')) {
      rule.walkDecls('grid-template-columns', decl => {
        if (!rule.parent || rule.parent.type === 'root') {
          if (decl.value.includes('repeat(6,')) hasDesktop6 = true;
        } else if (rule.parent.params === '(max-width: 1023px)' && decl.value.includes('repeat(3,')) {
          hasTablet3 = true;
        } else if (rule.parent.params === '(max-width: 767px)' && decl.value.includes('repeat(2,')) {
          hasMobile2 = true;
        }
      });
    }
  });
  assert.ok(hasSkySection && hasWhiteTile && hasDesktop6 && hasTablet3 && hasMobile2, 'CSS enforces Corporate Blue sky section + white logo tiles + 6x2 / 3x4 / 2x6 responsive grid');

  console.log('PASS partners: PartnersStrip (8 PO partners) + PartnersGrid/HomePartners (10 verified official logos + 2 safe text fallbacks), 0 rAF/marquee, 5 locales, and responsive 6x2/3x4/2x6 CSS.');
} finally {
  await act(() => root.unmount());
  dom.window.close();
  await rm(folder, {recursive: true, force: true});
}
