import {build} from 'esbuild';
import {mkdtemp, rm} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
import {JSDOM} from 'jsdom';
import assert from 'node:assert/strict';

const directory = await mkdtemp('.careers-carousel-test-');
try {
  await build({
    stdin: {contents: "export {CareersPage} from './src/JobsPages'; export {getDemoSubmissions} from './src/demo-submissions';", resolveDir: process.cwd(), sourcefile: 'entry.tsx'},
    bundle: true, platform: 'node', format: 'esm', outfile: directory + '/bundle.mjs', packages: 'external', loader: {'.css': 'empty'}, logLevel: 'silent',
  });
  const dom = new JSDOM('<div id="root"></div>', {url: 'https://example.test/careers', pretendToBeVisual: true});
  for (const key of ['window','document','navigator','HTMLElement','Element','Node','Event','MutationObserver','FormData','localStorage','requestAnimationFrame','cancelAnimationFrame']) {
    Object.defineProperty(globalThis, key, {value: dom.window[key], configurable: true});
  }
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  const media = {matches: false, listeners: new Set(), addEventListener(_, fn){this.listeners.add(fn);}, removeEventListener(_, fn){this.listeners.delete(fn);}};
  window.matchMedia = () => media;
  window.scrollTo = () => {};
  window.HTMLElement.prototype.scrollIntoView = () => {};
  const observers = new Set();
  globalThis.IntersectionObserver = class {
    constructor(cb) {this.cb = cb;}
    observe(element) {this.element = element; observers.add(this);}
    disconnect() {observers.delete(this);}
  };
  const React = await import('react');
  const {act} = React;
  const {createRoot} = await import('react-dom/client');
  const {MemoryRouter} = await import('react-router-dom');
  const {CareersPage, getDemoSubmissions} = await import(pathToFileURL(process.cwd() + '/' + directory + '/bundle.mjs'));
  const root = createRoot(document.getElementById('root'));
  await act(() => root.render(React.createElement(MemoryRouter, {initialEntries: ['/careers']}, React.createElement(CareersPage))));

  assert.equal(document.querySelectorAll('h1').length, 1);
  assert.ok(document.querySelector('.md-page-masthead h1'));
  for (const id of ['open-positions','position-benefits','cv-requirements','career-contact']) {
    assert.ok(document.getElementById(id), `Ref 11 anchor #${id} present`);
  }
  assert.equal(document.querySelectorAll('#open-positions .job-card').length, 2, 'Ref 11 preserves 2 active internal openings');
  assert.equal(document.querySelectorAll('#open-positions .career-companion-card').length, 1, 'Ref 11 3-column grid pairs with balanced companion tile');
  assert.deepEqual(
    [...document.querySelectorAll('#open-positions .job-card a[data-job-link]')].map(link => link.getAttribute('href')),
    ['/jobs/chuyen-vien-tuyen-dung-bac-ninh', '/jobs/cong-tac-vien-tuyen-dung-quang-ninh'],
  );
  assert.equal(document.querySelectorAll('#cv-requirements .career-step').length, 4, 'Ref 11 renders 4 horizontal recruitment steps');

  // Two-step image fallback on position-benefits event photograph
  const eventPhoto = () => document.querySelector('.jobs-event-photo img');
  assert.ok(eventPhoto(), 'benefits split renders event photograph');
  assert.ok(eventPhoto().srcset.includes('480w'), 'benefits photo starts with responsive candidates');
  await act(() => eventPhoto().dispatchEvent(new window.Event('error')));
  assert.ok(eventPhoto() && !eventPhoto().hasAttribute('srcset'), 'first error drops srcset and retries original asset');
  await act(() => eventPhoto().dispatchEvent(new window.Event('error')));
  assert.ok(!document.querySelector('.jobs-event-photo'), 'second error hides figure gracefully');

  // Inline F04 form validation, submission receipt & reduced-motion safety
  const form = document.querySelector('#career-contact form.career-inline-form');
  assert.ok(form, 'Ref 11 includes inline F04 application card');
  await act(() => form.dispatchEvent(new window.Event('submit', {bubbles: true, cancelable: true})));
  assert.ok(document.querySelector('#career-name-error') && document.querySelector('#career-phone-error'), 'missing required fields show accessible alerts');

  const setVal = (name, value) => act(() => {
    const el = form.elements.namedItem(name);
    const proto = dom.window.HTMLInputElement.prototype;
    Object.getOwnPropertyDescriptor(proto, 'value').set.call(el, value);
    el.dispatchEvent(new Event('input', {bubbles: true}));
  });
  await setVal('name', 'Nguyen Binh');
  await setVal('phone', '0912345678');
  await setVal('email', 'binh@example.test');
  await act(() => form.dispatchEvent(new window.Event('submit', {bubbles: true, cancelable: true})));
  const receipt = document.querySelector('.career-inline-success');
  assert.ok(receipt, 'valid inline F04 submit shows demo receipt');
  assert.match(receipt.querySelector('a[href^="/admin-demo"]')?.getAttribute('href') || '', /^\/admin-demo\?type=F04&id=DEMO-/);
  assert.equal(getDemoSubmissions().at(-1)?.type, 'F04');

  media.matches = true;
  await act(() => media.listeners.forEach(listener => listener()));
  await act(() => root.unmount());
  assert.equal(observers.size, 0);
  dom.window.close();
  console.log('PASS Ref 11 careers sections: 2 open positions + companion card, 4 process steps, photo fallback, F04 inline validation/receipt and reduced-motion guard');
} finally {
  await rm(directory, {recursive: true, force: true});
}
