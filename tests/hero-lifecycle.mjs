import assert from 'node:assert/strict';
import { mkdtemp, rm } from 'node:fs/promises';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { build } from 'esbuild';
import { JSDOM } from 'jsdom';
import React, { act } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';

const temp = await mkdtemp(join(process.cwd(), '.hero-lifecycle-test-'));

try {
  const outfile = join(temp, 'hero-bundle.mjs');
  await build({
    stdin: {
      contents: `
        export { default as HomeHero } from './src/HomeHero';
        export { HomeVideoGallery } from './src/HomeVideoGallery';
        export { LocaleProvider, locales } from './src/i18n';
        export { loadLocale } from './src/i18n-runtime/catalog';
        export { videoLibrary } from './src/video-library';
      `,
      resolveDir: process.cwd(),
      sourcefile: 'hero-lifecycle-entry.tsx',
    },
    outfile,
    bundle: true,
    platform: 'node',
    format: 'esm',
    packages: 'external',
    loader: { '.css': 'empty', '.png': 'dataurl', '.webp': 'dataurl', '.jpg': 'dataurl', '.svg': 'dataurl' },
    logLevel: 'silent',
  });

  const { HomeHero, HomeVideoGallery, LocaleProvider, locales, loadLocale, videoLibrary } = await import(pathToFileURL(outfile).href);

  // 1. SSR checks across all 5 languages
  for (const locale of locales) {
    await loadLocale(locale);
    const html = renderToStaticMarkup(
      React.createElement(
        LocaleProvider,
        { value: locale },
        React.createElement(
          MemoryRouter,
          null,
          React.createElement(
            React.Fragment,
            null,
            React.createElement(HomeHero),
            React.createElement(HomeVideoGallery),
          ),
        ),
      ),
    );
    const ssrDom = new JSDOM(html);
    const doc = ssrDom.window.document;
    const hero = doc.querySelector('.home-hero.section-home-banner');
    assert.ok(hero, `SSR HomeHero missing on locale ${locale}`);
    assert.equal(hero.getAttribute('data-show-brand'), 'true', 'Bright Corporate Blue V6 hero exposes data-show-brand="true"');
    assert.ok(hero.querySelector('img.pub-hero-photo'), 'Hero renders architectural photograph rather than eager background video');
    assert.equal(hero.querySelectorAll('video, source[src$=".mp4"], source[type^="video/"]').length, 0, 'Hero must not eagerly mount <video> in initial banner');
    assert.ok(hero.querySelector('.hero-actions .btn'), 'Primary CTA present in Hero');
    assert.ok(hero.querySelector('.hero-actions .btn-secondary'), 'Secondary CTA present in Hero');
    assert.ok(hero.querySelector('.pub-hero-curve'), 'Bottom curve divider present in Hero');
    assert.equal(doc.querySelectorAll('video, source[src$=".mp4"], source[type^="video/"]').length, 0, 'SSR HomeVideoGallery defers video streaming until click');
    ssrDom.window.close();
  }

  // 2. Client hydration + modal lifecycle + focus restoration + reduced-motion
  let reducedMotion = false;
  const dom = new JSDOM('<!doctype html><html><body><main id="root"></main></body></html>', {
    url: 'https://example.com/',
    pretendToBeVisual: true,
  });
  const { window } = dom;

  window.matchMedia = (query) => ({
    matches: query.includes('prefers-reduced-motion: reduce') ? reducedMotion : false,
    media: query,
    onchange: null,
    addListener: () => {},
    removeListener: () => {},
    addEventListener: () => {},
    removeEventListener: () => {},
    dispatchEvent: () => false,
  });

  const dialogProto = window.HTMLDialogElement?.prototype ?? window.HTMLElement.prototype;
  Object.defineProperty(dialogProto, 'open', {
    configurable: true,
    get() { return this.hasAttribute('open'); },
  });
  dialogProto.showModal = function showModal() {
    this.setAttribute('open', '');
  };
  dialogProto.close = function close() {
    this.removeAttribute('open');
    this.dispatchEvent(new window.Event('close'));
  };

  const playing = new WeakSet();
  const mediaProto = window.HTMLMediaElement.prototype;
  Object.defineProperty(mediaProto, 'paused', {
    configurable: true,
    get() { return !playing.has(this); },
  });
  mediaProto.canPlayType = () => 'probably';
  mediaProto.play = function play() {
    playing.add(this);
    this.dispatchEvent(new window.Event('playing'));
    return Promise.resolve();
  };
  mediaProto.pause = function pause() {
    playing.delete(this);
  };
  mediaProto.load = function load() {};

  for (const key of ['window', 'document', 'navigator', 'HTMLElement', 'HTMLDialogElement', 'Element', 'Node', 'Event', 'MouseEvent', 'KeyboardEvent', 'MutationObserver', 'matchMedia']) {
    if (window[key] !== undefined) {
      Object.defineProperty(globalThis, key, { value: window[key], configurable: true, writable: true });
    }
  }
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;

  const { createRoot } = await import('react-dom/client');
  const root = createRoot(window.document.querySelector('#root'));

  await act(async () => {
    root.render(
      React.createElement(
        LocaleProvider,
        { value: 'vi' },
        React.createElement(
          MemoryRouter,
          null,
          React.createElement(
            React.Fragment,
            null,
            React.createElement(HomeHero),
            React.createElement(HomeVideoGallery),
          ),
        ),
      ),
    );
  });

  const hero = window.document.querySelector('.home-hero.section-home-banner');
  assert.equal(hero.getAttribute('data-show-brand'), 'true');
  assert.equal(hero.querySelectorAll('video').length, 0);

  const playTrigger = window.document.querySelector('button.pub-video-play-cta');
  assert.ok(playTrigger, 'Hydrated HomeVideoGallery upgrades play CTA to interactive <button>');
  const initialDialog = window.document.querySelector('dialog.pub-video-dialog');
  assert.ok(initialDialog, 'Modal dialog element present in DOM');
  assert.equal(Boolean(initialDialog.open), false, 'Modal starts closed before user interaction');
  assert.equal(window.document.querySelectorAll('video, source[src$=".mp4"]').length, 0, 'No <video> mounted before user interaction');

  playTrigger.focus();
  await act(async () => {
    playTrigger.click();
  });

  const dialog = window.document.querySelector('dialog.pub-video-dialog');
  assert.ok(dialog && dialog.open && dialog.hasAttribute('open'), 'Clicking play CTA opens modal video dialog');
  const video = dialog.querySelector('video');
  assert.ok(video, 'Modal mounts HTML5 video player on demand');
  assert.equal(video.controls, true);
  assert.equal(video.playsInline, true);
  assert.equal(video.getAttribute('preload'), 'metadata');
  assert.equal(video.autoplay, true, 'Default motion preference enables autoplay after explicit click');
  assert.ok(video.getAttribute('src')?.includes(videoLibrary[0].src) || dialog.innerHTML.includes(videoLibrary[0].src));

  const closeBtn = dialog.querySelector('button.pub-video-dialog-close');
  assert.ok(closeBtn, 'Dialog provides accessible close button');
  await act(async () => {
    closeBtn.click();
  });
  assert.equal(Boolean(window.document.querySelector('dialog.pub-video-dialog')?.open), false, 'Closing dialog dismisses modal');
  assert.ok(window.document.activeElement === playTrigger, 'Closing modal restores focus to the launching control');

  const tabs = [...window.document.querySelectorAll('.home-film-playlist button.pub-video-tab')];
  if (tabs.length > 1) {
    await act(async () => {
      tabs[1].click();
    });
    await act(async () => {
      window.document.querySelector('button.home-film-poster').click();
    });
    const updatedSrc = window.document.querySelector('dialog.pub-video-dialog video')?.getAttribute('src') || '';
    assert.ok(updatedSrc.includes(videoLibrary[1].src), 'Selecting playlist tab updates video launched in modal');
    await act(async () => {
      window.document.querySelector('button.pub-video-dialog-close').click();
    });
  }

  // Verify reduced-motion disables autoplay on new modal launch
  reducedMotion = true;
  await act(async () => {
    root.render(
      React.createElement(
        LocaleProvider,
        { value: 'en' },
        React.createElement(
          MemoryRouter,
          null,
          React.createElement(
            React.Fragment,
            null,
            React.createElement(HomeHero),
            React.createElement(HomeVideoGallery),
          ),
        ),
      ),
    );
  });
  const enTrigger = window.document.querySelector('button.pub-video-play-cta');
  await act(async () => {
    enTrigger.click();
  });
  const rmVideo = window.document.querySelector('dialog.pub-video-dialog video');
  assert.ok(rmVideo, 'Reduced-motion modal still renders playable video on click');
  assert.equal(rmVideo.autoplay, false, 'prefers-reduced-motion: reduce disables modal video autoplay');

  await act(async () => {
    root.unmount();
  });
  dom.window.close();
  console.log('PASS hero-lifecycle: V6 SSR architectural hero, click-to-load video modal, playlist switch, focus restoration & reduced-motion verified');
} finally {
  await rm(temp, { recursive: true, force: true });
}
