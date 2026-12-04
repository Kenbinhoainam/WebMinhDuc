import assert from 'node:assert/strict';
import {mkdtemp, rm} from 'node:fs/promises';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {build} from 'esbuild';
import React, {act} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {JSDOM} from 'jsdom';

// Deterministic viewport/clock checks, not a claim about visual smoothness.
const temp = await mkdtemp(join(process.cwd(), '.home-metric-replay-'));
try {
  const output = join(temp, 'motion.mjs');
  await build({
    stdin: {
      contents: "export {AnimatedNumberGroup, AnimatedNumber} from './src/motion'; export {LocaleProvider} from './src/i18n';",
      resolveDir: process.cwd(),
      sourcefile: 'home-metric-replay-entry.tsx',
    },
    bundle: true,
    platform: 'node',
    format: 'esm',
    packages: 'external',
    loader: {'.css': 'empty'},
    outfile: output,
    logLevel: 'silent',
  });
  const {AnimatedNumberGroup, AnimatedNumber, LocaleProvider: Provider} = await import(pathToFileURL(output).href);

  const DURATION = 4000;
  const STAGGER = 180;
  const values = [10, 500, 3, 10000];
  const suffixes = ['+', '+', '', '+'];
  const pads = [undefined, undefined, 2, undefined];
  const delays = [0, 60, 120, 180];
  const homeMetrics = (key, locale = 'vi') => React.createElement(
    Provider,
    {value: locale},
    React.createElement(
      AnimatedNumberGroup,
      {key, duration: DURATION, easing: 'expo-out', staggerMs: STAGGER, trigger: 'bottom', 'aria-label': 'Các chỉ số Minh Đức Vina'},
      values.map((value, index) => React.createElement(AnimatedNumber, {
        key: index,
        value,
        suffix: suffixes[index],
        pad: pads[index],
        superscriptSuffix: true,
      })),
    ),
  );
  const finalVi = ['10+', '500+', '03', '10.000+'];
  const finalEn = ['10+', '500+', '03', '10,000+'];

  const ssrVi = new JSDOM(renderToStaticMarkup(homeMetrics('ssr-vi', 'vi')));
  assert.deepEqual([...ssrVi.window.document.querySelectorAll('[aria-hidden]')].map(node => node.textContent), finalVi, 'SSR vi presents every final number');
  assert.deepEqual([...ssrVi.window.document.querySelectorAll('.motion-sr-only')].map(node => node.textContent), finalVi);
  assert.equal(ssrVi.window.document.querySelectorAll('[data-count-to] sup').length, 3, 'superscriptSuffix renders <sup> for + suffixes');
  assert.equal(ssrVi.window.document.querySelector('[aria-live]'), null, 'changing visual values are never announced frame by frame');
  ssrVi.window.close();

  const ssrEn = new JSDOM(renderToStaticMarkup(homeMetrics('ssr-en', 'en')));
  assert.deepEqual([...ssrEn.window.document.querySelectorAll('.motion-sr-only')].map(node => node.textContent), finalEn, 'SSR en uses comma grouping and preserves 03 padding');
  ssrEn.window.close();

  // Default caller compatibility (320ms cubic-out) SSR check
  const defaultSsr = new JSDOM(renderToStaticMarkup(
    React.createElement(AnimatedNumberGroup, {'aria-label': 'Default'}, React.createElement(AnimatedNumber, {value: 1200, suffix: '+'})),
  ));
  assert.equal(defaultSsr.window.document.querySelector('.motion-sr-only')?.textContent, '1.200+');
  assert.equal(defaultSsr.window.document.querySelector('sup'), null);
  defaultSsr.window.close();

  const expoAt = (value, delay, elapsed) => {
    const local = Math.max(0, elapsed - delay);
    const pos = Math.min(local / DURATION, 1);
    const eased = pos >= 1 ? 1 : Math.min(1 - Number.EPSILON, 1 - Math.pow(2, -10 * pos));
    return eased >= 1 ? value : Math.trunc(value * eased);
  };

  const dom = new JSDOM('<main id="root"></main>', {url: 'https://example.test/', pretendToBeVisual: true});
  for (const key of ['window', 'document', 'navigator', 'HTMLElement', 'Element', 'Node', 'Event']) {
    Object.defineProperty(globalThis, key, {value: dom.window[key], configurable: true, writable: true});
  }
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  Object.defineProperty(window, 'innerHeight', {value: 800, configurable: true, writable: true});
  Object.defineProperty(window, 'innerWidth', {value: 1440, configurable: true, writable: true});
  let hidden = false;
  Object.defineProperty(document, 'hidden', {get: () => hidden, configurable: true});
  let box = {top: 900, bottom: 1062, left: 20, right: 1420, width: 1400, height: 162};
  window.HTMLElement.prototype.getBoundingClientRect = () => box;
  const listeners = new Set();
  const preference = {matches: false, addEventListener: (_, fn) => listeners.add(fn), removeEventListener: (_, fn) => listeners.delete(fn)};
  window.matchMedia = () => preference;
  let frameId = 0;
  const frames = new Map(), observers = [];
  globalThis.requestAnimationFrame = callback => {frames.set(++frameId, callback); return frameId;};
  globalThis.cancelAnimationFrame = id => frames.delete(id);
  class Observer {
    constructor(callback, options) {this.callback = callback; this.options = options; this.targets = new Set(); observers.push(this);}
    observe(target) {this.targets.add(target);}
    disconnect() {this.targets.clear();}
    emit(intersects, ratio) {
      const target = document.querySelector('[data-count-group]');
      const visibleY = Math.max(0, Math.min(box.bottom, window.innerHeight) - Math.max(box.top, 0));
      const computedRatio = ratio ?? (intersects ? Math.min(1, visibleY / Math.max(1, box.height)) : 0);
      this.callback([{target, isIntersecting: intersects, intersectionRatio: computedRatio, boundingClientRect: box}]);
    }
  }
  globalThis.IntersectionObserver = Observer;
  const {createRoot} = await import('react-dom/client');
  const root = createRoot(document.getElementById('root'));
  const text = () => [...document.querySelectorAll('[data-count-to] > [aria-hidden]')].map(node => node.textContent);
  const numbers = () => text().map(value => Number(value.replace(/\D/g, '')));
  const finalA11y = () => assert.deepEqual([...document.querySelectorAll('.motion-sr-only')].map(node => node.textContent), finalVi);
  const pair = () => observers.slice(-2);
  const cross = async (top, height = box.height) => {
    box = {...box, top, bottom: top + height, height};
    await act(async () => {
      const [entry, exit] = pair();
      entry.emit(box.top < window.innerHeight && box.bottom > 0);
      exit.emit(box.top < window.innerHeight + 8 && box.bottom > -8);
    });
  };
  const tick = async timestamp => act(async () => {
    const callbacks = [...frames.values()];
    frames.clear();
    for (const callback of callbacks) callback(timestamp);
  });
  const visibility = async state => act(async () => {hidden = state; document.dispatchEvent(new Event('visibilitychange'));});
  const reduce = async state => act(async () => {preference.matches = state; for (const listener of [...listeners]) listener();});

  try {
    await act(async () => root.render(React.createElement(React.StrictMode, null, homeMetrics('normal'))));
    assert.deepEqual(text(), finalVi, 'offscreen content keeps final readable numbers rather than sticking at 0+');
    assert.equal(frames.size, 0, 'offscreen content does no animation work');
    assert.equal(listeners.size, 1, 'StrictMode leaves only one live preference listener');
    assert.ok(observers.slice(0, -2).every(observer => observer.targets.size === 0));
    assert.ok(pair().every(observer => observer.targets.size === 1 && observer.targets.has(document.querySelector('[data-count-group]'))), 'both observers watch the full block, never an individual number');

    // Bottom trigger: partial entry (top at 750, bottom at 912 > 792) must NOT start counter yet
    await cross(750);
    assert.deepEqual(text(), finalVi, 'trigger="bottom" waits until whole stat block enters viewport');
    assert.equal(frames.size, 0);

    // Whole block inside viewport (top 620, bottom 782 <= 792) starts run
    await cross(620);
    assert.deepEqual(text(), ['0+', '0+', '00', '0+'], 'starts at padded zero values when block enters');
    assert.equal(frames.size, 1, 'four counters share one frame callback');

    await tick(0);
    await tick(100);
    assert.deepEqual(numbers(), values.map((v, i) => expoAt(v, delays[i], 100)), '100ms sample reflects 0/60/120/180ms stagger');
    assert.equal(numbers()[2], 0, 'third card has 120ms stagger delay');
    assert.equal(numbers()[3], 0, 'fourth card has 180ms stagger delay');

    await tick(500);
    const at500 = numbers();
    assert.deepEqual(at500, values.map((v, i) => expoAt(v, delays[i], 500)), '500ms matches expo-out formula');

    // Edge jitter does not reset an active pass
    await cross(801);
    await cross(805);
    await cross(620);
    assert.deepEqual(numbers(), at500, 'near-edge jitter never resets an active pass');

    await tick(1000);
    assert.deepEqual(numbers(), values.map((v, i) => expoAt(v, delays[i], 1000)), '1000ms matches expo-out formula');
    await tick(2000);
    assert.deepEqual(numbers(), values.map((v, i) => expoAt(v, delays[i], 2000)), '2000ms matches expo-out formula');
    finalA11y();

    await tick(3999);
    assert.deepEqual(numbers(), values.map((v, i) => expoAt(v, delays[i], 3999)), 'at 3999ms none reaches final integer early');
    assert.ok(numbers().every((n, i) => n < values[i]));

    await tick(4000);
    assert.equal(numbers()[0], 10, 'first card finishes at 4000ms');
    assert.ok(numbers()[3] < 10000, 'fourth card still completes its staggered 4000ms run');

    await tick(4180);
    assert.deepEqual(text(), finalVi, 'all four finish at duration + stagger');
    assert.equal(frames.size, 0);

    await cross(300);
    await cross(620);
    assert.deepEqual(text(), finalVi, 'remaining in viewport cannot replay completed counts');

    // Full exit above re-arms and replays on re-entry from above
    await cross(-175);
    assert.deepEqual(text(), finalVi, 'whole-group exit above re-arms without sticking at 0+');
    await cross(20);
    assert.deepEqual(text(), ['0+', '0+', '00', '0+'], 'entry from above restarts together');

    await tick(5000);
    await tick(5600);
    const staleFrame = [...frames.values()][0];
    await cross(810);
    assert.deepEqual(text(), finalVi);
    assert.equal(frames.size, 0, 'full exit below cancels unfinished run and restores final values');
    await cross(620);
    await act(async () => staleFrame(12000));
    assert.deepEqual(numbers(), [0, 0, 0, 0], 'canceled callback cannot advance new pass');

    // Visibility pause excludes hidden time
    await tick(6000);
    await tick(6500);
    const beforeHidden = numbers();
    await visibility(true);
    assert.equal(frames.size, 0);
    await visibility(false);
    await tick(15000);
    assert.deepEqual(numbers(), beforeHidden, 'hidden time is excluded from elapsed duration');
    await tick(18800);
    assert.deepEqual(text(), finalVi);

    // Tall mobile fallback (>= 0.6 viewport coverage) + row exit safety
    window.innerWidth = 390;
    box = {...box, left: 20, right: 370, width: 350};
    await cross(820, 900);
    await cross(100, 900); // taller than 784px viewport; visible 692px >= 0.6 * 784
    assert.deepEqual(numbers(), [0, 0, 0, 0], 'taller-than-viewport group triggers at >= 0.6 coverage');
    await tick(20000);
    await tick(20500);
    const midTall = numbers();
    await cross(-200, 900);
    assert.deepEqual(numbers(), midTall, 'partial top exit cannot reset running mobile counters');
    await tick(24500);
    assert.deepEqual(text(), finalVi, 'completes across staggered mobile timeline');

    // Reduced-motion toggle & bypass
    await cross(-950, 900);
    await cross(100, 900);
    assert.deepEqual(numbers(), [0, 0, 0, 0]);
    await tick(25000);
    await tick(25500);
    await reduce(true);
    assert.deepEqual(text(), finalVi);
    assert.equal(frames.size, 0);
    await reduce(false);
    assert.deepEqual(text(), finalVi);
    assert.equal(frames.size, 0, 'turning motion back on cannot reset visible values');

    await cross(820, 162);
    await cross(620, 162);
    assert.deepEqual(numbers(), [0, 0, 0, 0], 'next genuine pass animates again');
    await tick(26000);
    await tick(30200);
    assert.deepEqual(text(), finalVi);
    finalA11y();

    await reduce(true);
    await cross(820, 162);
    await cross(620, 162);
    assert.deepEqual(text(), finalVi);
    assert.equal(frames.size, 0, 'reduced motion bypasses replay entirely');

    // Unmount and fallback guards
    const staleObservers = pair();
    await act(async () => root.render(null));
    assert.equal(listeners.size, 0);
    assert.equal(frames.size, 0);
    assert.ok(observers.every(observer => observer.targets.size === 0));
    await act(async () => staleObservers.forEach(observer => observer.emit(true)));
    assert.equal(frames.size, 0, 'unmounted observer callbacks do no work');

    preference.matches = false;
    globalThis.IntersectionObserver = undefined;
    await act(async () => root.render(homeMetrics('unsupported')));
    assert.deepEqual(text(), finalVi);
    assert.equal(frames.size, 0, 'unsupported observation fails open');

    globalThis.IntersectionObserver = class extends Observer {observe() {throw new Error('observer unavailable');}};
    await act(async () => root.render(homeMetrics('failure')));
    assert.deepEqual(text(), finalVi);
    assert.equal(frames.size, 0, 'observer failure restores final values');
    assert.ok(observers.every(observer => observer.targets.size === 0));

    globalThis.IntersectionObserver = Observer;
    window.matchMedia = () => {throw new Error('preference unavailable');};
    await act(async () => root.render(homeMetrics('preference-failure')));
    assert.deepEqual(text(), finalVi);
    assert.equal(frames.size, 0, 'preference failure restores final values');

    window.matchMedia = () => ({matches: false});
    await act(async () => root.render(homeMetrics('preference-unsupported')));
    assert.deepEqual(text(), finalVi);
    assert.equal(frames.size, 0, 'unsupported preference events leave final values readable');

    console.log('PASS metric replay: 4000ms expo-out, 180ms stagger, pad=2, bottom trigger, both entry directions, full-block reset, edge jitter, mid-run cancellation, visibility, reduced motion, SSR/a11y, StrictMode and failure/cleanup guards');
  } finally {
    await act(async () => root.unmount());
    dom.window.close();
  }
} finally {
  await rm(temp, {recursive: true, force: true});
}
