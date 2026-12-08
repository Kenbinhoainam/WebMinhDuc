import {outputPath} from './pages-paths.mjs';
import {build} from 'esbuild';
import {mkdtemp, rm, readFile, access} from 'node:fs/promises';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
import {JSDOM} from 'jsdom';
import React, {act} from 'react';

function collectAssetPaths(value) {
  if (typeof value === 'string') return [value];
  if (value && typeof value === 'object') return Object.values(value).flatMap(collectAssetPaths);
  return [];
}

const temp = await mkdtemp(join(process.cwd(), '.media-test-'));
try {
  const heroBundle = join(temp, 'hero.mjs');
  await build({
    entryPoints: ['src/HomeHero.tsx'],
    bundle: true,
    platform: 'node',
    format: 'esm',
    outfile: heroBundle,
    packages: 'external',
    loader: {'.css': 'empty'},
    logLevel: 'silent',
  });

  const assets = JSON.parse(await readFile('src/hero-assets.json', 'utf8'));
  assert.ok(assets.mp4Sources?.['576'] && assets.mp4Sources?.['480'], 'mp4Sources 576 and 480 defined');
  assert.ok(assets.posterSources?.avif?.['640'] && assets.posterSources?.avif?.['1024'], 'posterSources avif 640 and 1024 defined');
  assert.ok(assets.posterSources?.webp?.['640'] && assets.posterSources?.webp?.['1024'], 'posterSources webp 640 and 1024 defined');
  for (const assetPath of collectAssetPaths(assets)) {
    await access('public' + outputPath(assetPath));
  }

  const {default: Hero} = await import(pathToFileURL(heroBundle).href);
  const {MemoryRouter} = await import('react-router-dom');
  const {createRoot} = await import('react-dom/client');

  for (const mode of ['desktop', 'mobile', 'reduced']) {
    const dom = new JSDOM('<div id="root"></div>', {url: 'https://example.com/', pretendToBeVisual: true});
    const {window} = dom;
    for (const key of ['window', 'document', 'navigator', 'HTMLElement', 'Element', 'Node', 'Event', 'MutationObserver']) {
      Object.defineProperty(globalThis, key, {configurable: true, writable: true, value: window[key]});
    }
    Object.defineProperty(window, 'innerWidth', {configurable: true, writable: true, value: mode === 'mobile' ? 390 : 1280});
    window.matchMedia = (q) => ({
      matches: mode === 'reduced' && String(q).includes('prefers-reduced-motion'),
      addEventListener() {},
      removeEventListener() {},
    });
    globalThis.IS_REACT_ACT_ENVIRONMENT = true;

    const root = createRoot(document.getElementById('root'));
    await act(async () => root.render(React.createElement(MemoryRouter, null, React.createElement(Hero))));

    const stage = document.querySelector('.home-hero.section-home-banner');
    assert.ok(stage, `${mode}: HomeHero stage present`);
    assert.equal(stage.getAttribute('data-show-brand'), 'true', `${mode}: light architectural hero sets data-show-brand="true"`);
    assert.equal(stage.querySelectorAll('video, source[src$=".mp4"]').length, 0, `${mode}: zero eager hero video network fetch`);

    const heroImg = stage.querySelector('img.pub-hero-photo');
    assert.ok(heroImg, `${mode}: renders architectural hero photograph`);
    assert.equal(heroImg.getAttribute('fetchpriority'), 'high', `${mode}: LCP image keeps fetchpriority="high"`);

    const picture = heroImg.closest('picture');
    const sourceTypes = [...(picture?.querySelectorAll('source') ?? [])].map(s => s.getAttribute('type'));
    assert.ok(sourceTypes.includes('image/avif') && sourceTypes.includes('image/webp'), `${mode}: picture exposes AVIF & WebP sources`);

    const actions = stage.querySelectorAll('.hero-actions a');
    assert.equal(actions.length, 2, `${mode}: hero retains exactly two primary CTAs`);

    await act(async () => root.unmount());
    dom.window.close();
  }

  console.log('PASS media: hero-assets.json files verified and V6 responsive picture/LCP Hero verified across desktop, mobile & reduced-motion');
} finally {
  await rm(temp, {recursive: true, force: true});
}
