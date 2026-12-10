import {build} from 'esbuild';
import {rm} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
import {JSDOM} from 'jsdom';

const file = process.cwd() + '/.info-v13-test.mjs';
await build({
  stdin: {
    contents: "export {AboutPage} from './src/pages/info/AboutPage';export {ServicePage,ServicesPage} from './src/pages/info/ServicesPages';export {PartnersPage} from './src/pages/info/PartnersPage';",
    resolveDir: process.cwd(),
    sourcefile: 'info-entry.tsx',
  },
  bundle: true,
  platform: 'node',
  format: 'esm',
  outfile: file,
  packages: 'external',
  loader: {'.css': 'empty'},
  logLevel: 'silent',
});

try {
  const dom = new JSDOM('<div id="root"></div>', {url: 'https://example.test/', pretendToBeVisual: true});
  for (const key of ['window', 'document', 'navigator', 'HTMLElement', 'Element', 'Node', 'Event', 'MutationObserver', 'localStorage', 'requestAnimationFrame', 'cancelAnimationFrame']) {
    Object.defineProperty(globalThis, key, {configurable: true, writable: true, value: dom.window[key]});
  }
  window.matchMedia = () => ({matches: true, addEventListener() {}, removeEventListener() {}});
  window.scrollTo = () => {};
  window.HTMLElement.prototype.scrollIntoView = () => {};
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;

  const React = await import('react');
  const {act} = React;
  const {createRoot} = await import('react-dom/client');
  const {MemoryRouter, Routes, Route} = await import('react-router-dom');
  const pages = await import(pathToFileURL(file).href);
  const root = createRoot(document.getElementById('root'));

  const render = async (path, component, pattern = path) => act(() =>
    root.render(
      React.createElement(
        MemoryRouter,
        {key: path, initialEntries: [path]},
        React.createElement(Routes, null, React.createElement(Route, {path: pattern, element: React.createElement(component)})),
      ),
    ),
  );

  // 1. About Us (Corporate Blue V6 — 4 timeline stages, 5 core values, 3 cleared leaders)
  await render('/about-us', pages.AboutPage);
  assert.equal(document.querySelectorAll('.about-values-row .about-value-card').length, 5, 'About renders 5 Core Values');
  assert.equal(document.querySelector('[data-reveal] [data-reveal]'), null, 'about reveal frames do not nest');
  assert.equal(document.querySelectorAll('#profile .about-hero-stat').length, 4, 'About profile renders 4 PO-confirmed stats');

  const historyTabs = [...document.querySelectorAll('.about-timeline-track [role=tab]')];
  assert.equal(historyTabs.length, 4, 'About timeline renders 4 chronological stages');
  await act(() => historyTabs[1].click());
  assert.equal(historyTabs[1].getAttribute('aria-selected'), 'true');
  assert.match(document.querySelector('#history-panel').textContent, /rút ngắn|rà soát quy trình|đội ngũ tư vấn/i);

  const historyDetail = document.querySelector('#history-panel button');
  await act(() => historyDetail.focus());
  await act(() => historyDetail.click());
  assert.ok(document.querySelector('[role=dialog]'), 'History detail button opens dialog');
  await act(() => document.dispatchEvent(new window.KeyboardEvent('keydown', {key: 'Escape', bubbles: true})));
  assert.equal(document.activeElement, historyDetail, 'Escape closes dialog and restores focus');

  const leaderPhotos = [...document.querySelectorAll('.about-leadership-grid .leader-card img')].map(img => img.getAttribute('src') || '');
  assert.equal(leaderPhotos.length, 3, 'About leadership displays 3 cleared leaders');
  assert.ok(leaderPhotos.every(src => /\/leader-(?:ha-ngoc-trung|duong-thi-luyen|do-thi-thu)(?:-cutout)?\.webp$/.test(src)), 'Leadership displays only cleared portraits');
  assert.ok(document.querySelector('.info-document-grid'), 'Certificates document grid rendered');

  const teamTrigger = document.querySelector('.info-team-card');
  if (teamTrigger) {
    teamTrigger.focus();
    await act(() => teamTrigger.click());
    assert.ok(document.querySelector('[role=dialog]'));
    await act(() => document.dispatchEvent(new window.KeyboardEvent('keydown', {key: 'Escape', bubbles: true})));
    assert.equal(document.activeElement, teamTrigger);
  }

  // 2. Services Hub + 5 Service Detail Routes
  await render('/services', pages.ServicesPage);
  assert.equal(document.querySelectorAll('.md-ref-service-metrics article').length, 4);

  for (const slug of ['labor-supply', 'labor-leasing', 'recruitment', 'college-admissions', 'hr-consulting']) {
    await render('/services/' + slug, pages.ServicePage, '/services/:slug');
    assert.ok(document.querySelector('#service-process'), `${slug}: process section present`);
    if (slug === 'college-admissions') {
      assert.equal(document.querySelectorAll('[data-service-layout="college-admissions"] article').length, 2);
      for (const form of ['F05', 'F06']) {
        assert.ok(document.querySelector(`a[href="/education?form=${form}#dang-ky"]`), `admissions ${form} route`);
      }
      assert.ok(!document.querySelector('#business-contact form'));
      assert.ok(document.querySelector('.cb-admissions-coop-form'));
    } else if (slug === 'hr-consulting') {
      assert.ok(document.querySelector('.cb-setup-diagram'));
      assert.equal(document.querySelectorAll('.cb-setup-packages-grid article').length, 4);
      assert.equal(document.querySelectorAll('.cb-setup-proof-card').length, 3);
      assert.ok(document.querySelector('#business-contact form, .info-contact-section form'), `${slug} inline business form`);
    } else {
      assert.equal(document.querySelectorAll('.cb-benefits-grid article, .cb-svc-benefits-grid article').length, 5);
      assert.equal(document.querySelectorAll('.service-faq button').length, slug === 'recruitment' ? 4 : 6);
      assert.ok(document.querySelector('.cb-service-cta-band button'), `${slug} bottom modal trigger`);
      assert.equal(document.querySelector('form'), null, `${slug} delegates consultation to F01 modal`);
    }
    assert.equal(document.querySelector('[data-reveal] [data-reveal]'), null, `no nested reveal frames for ${slug}`);
  }

  // 3. Partners Page
  await render('/partners', pages.PartnersPage);
  const partnerList = document.querySelector('.pub-partners-grid');
  const stories = document.querySelector('.info-testimonial-rail');
  assert.ok(partnerList && stories, 'Partners grid and testimonial rail present');
  assert.ok(partnerList.compareDocumentPosition(stories) & Node.DOCUMENT_POSITION_FOLLOWING, 'partner showcase precedes illustrative stories');
  assert.ok(document.querySelector('.partners-actions a[href="/jobs"]'));

  await act(() => root.unmount());
  dom.window.close();
  console.log('PASS Info page family structure and interactions (V6 reconciled: 4 timeline phases, 5 values, 3 cleared leaders, 5 services, partners)');
} finally {
  await rm(file, {force: true});
}
