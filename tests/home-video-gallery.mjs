import {outputPath} from './pages-paths.mjs';
import assert from 'node:assert/strict';
import {mkdtemp, rm, stat} from 'node:fs/promises';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {build} from 'esbuild';
import {JSDOM} from 'jsdom';
import React, {act} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';

const temp = await mkdtemp(join(process.cwd(), '.video-gallery-test-'));
try {
  const output = join(temp, 'gallery.mjs');
  await build({
    stdin:{contents:`export {HomeVideoGallery} from './src/HomeVideoGallery'; export {LocaleProvider, locales} from './src/i18n'; export {videoLibrary} from './src/video-library';`,resolveDir:process.cwd()},
    outfile:output, bundle:true, platform:'node', format:'esm', packages:'external', loader:{'.css':'empty'}, logLevel:'silent',
  });
  const {HomeVideoGallery, LocaleProvider, locales, videoLibrary} = await import(pathToFileURL(output).href);
  const gallery = locale => React.createElement(LocaleProvider,{value:locale},React.createElement(HomeVideoGallery));
  const headings = new Set();

  for (const film of videoLibrary) {
    const [poster, large, small] = await Promise.all([film.poster, film.thumbnail.large, film.thumbnail.small].map(path => stat('public' + outputPath(path))));
    assert.ok(large.size < poster.size && small.size < large.size, 'playlist candidates are lighter than the poster');
  }

  for (const locale of locales) {
    const dom = new JSDOM(renderToStaticMarkup(gallery(locale)));
    const doc = dom.window.document;
    headings.add(doc.querySelector('#home-films-heading').textContent);
    const listing = [...doc.querySelectorAll('.home-film-playlist li a')];
    assert.equal(listing.length, videoLibrary.length);
    assert.equal(doc.querySelectorAll('video,source,dialog').length, 0, 'SSR renders zero video/source/dialog elements');
    assert.equal(doc.querySelector('.home-film-poster').getAttribute('href'), videoLibrary[0].src);
    assert.equal(doc.querySelector('.pub-video-file-link').getAttribute('href'), videoLibrary[0].src);
    for (const [index, link] of listing.entries()) {
      const film = videoLibrary[index];
      assert.equal(link.getAttribute('href'), film.src, 'the asset is reachable without JavaScript');
      assert.equal(link.querySelector('strong').textContent, film.title[locale]);
      assert.equal(link.querySelector('time').dateTime, 'PT' + Math.floor(film.duration) + 'S');
      assert.equal(link.querySelector('img').getAttribute('loading'), 'lazy');
      assert.equal(link.querySelector('img').getAttribute('srcset'), film.thumbnail.small + ' 160w, ' + film.thumbnail.large + ' 320w');
    }
    assert.equal(new Set(listing.map(link => link.querySelector('.film-kind').textContent)).size, 3);
    dom.window.close();
  }
  assert.equal(headings.size, locales.length, 'the section heading is localized in every language');

  const dom = new JSDOM('<main id="root"></main>', {url:'https://example.com/', pretendToBeVisual:true});
  const {window} = dom;
  for (const key of ['window','document','navigator','HTMLElement','Element','Node','Event','KeyboardEvent','MouseEvent','MutationObserver']) {
    Object.defineProperty(globalThis, key, {value:window[key], configurable:true, writable:true});
  }
  window.matchMedia = () => ({matches:false, addEventListener(){}, removeEventListener(){}});
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;

  // Polyfill native <dialog> showModal/close for JSDOM so modal lifecycle & focus restoration can be verified.
  let showModalCalls = 0, closeCalls = 0;
  const dialogProto = window.HTMLDialogElement?.prototype ?? window.HTMLElement.prototype;
  Object.defineProperty(dialogProto, 'open', {
    configurable: true,
    get() { return this.hasAttribute('open'); },
  });
  dialogProto.showModal = function() { showModalCalls++; this.setAttribute('open', ''); };
  dialogProto.close = function() { closeCalls++; this.removeAttribute('open'); this.dispatchEvent(new window.Event('close')); };

  const media = window.HTMLMediaElement.prototype;
  const playing = new WeakSet(), released = new Set(), calls = [];
  let failGesture = false;
  Object.defineProperty(media, 'paused', {configurable:true, get() { return !playing.has(this); }});
  media.canPlayType = () => 'probably';
  media.play = function() {
    calls.push(this.getAttribute('src'));
    if (failGesture) return Promise.reject(new window.DOMException('Blocked', 'NotAllowedError'));
    playing.add(this);
    this.dispatchEvent(new window.Event('playing'));
    return Promise.resolve();
  };
  media.pause = function() { playing.delete(this); };
  media.load = function() { if (!this.hasAttribute('src')) released.add(this); };

  const {createRoot} = await import('react-dom/client');
  const root = createRoot(document.querySelector('#root'));
  const click = node => act(async () => node.click());
  const listButtons = () => [...document.querySelectorAll('.home-film-playlist button.pub-video-tab')];
  const currentVideo = () => document.querySelector('dialog video');
  const dialog = () => document.querySelector('dialog.pub-video-dialog');

  try {
    // Verify localized dialog close labels across all 5 locales
    const closeLabels = new Set();
    for (const locale of locales) {
      await act(async () => root.render(gallery(locale)));
      await click(document.querySelector('button.home-film-poster'));
      closeLabels.add(document.querySelector('.pub-video-dialog-close').getAttribute('aria-label'));
      await click(document.querySelector('.pub-video-dialog-close'));
    }
    assert.equal(closeLabels.size, locales.length, 'dialog close button aria-label is localized across all 5 locales');

    showModalCalls = 0; closeCalls = 0; calls.length = 0;
    await act(async () => root.render(React.createElement(React.StrictMode, null, gallery('vi'))));
    assert.equal(currentVideo(), null, 'no <video> mounted before clicking Play');
    assert.equal(dialog().open, false, 'dialog starts closed');
    assert.equal(listButtons().length, videoLibrary.length, 'playlist cards upgrade to selectable buttons');

    // Selecting playlist items updates featured card without opening the modal
    for (let i = 1; i < videoLibrary.length; i++) {
      const next = videoLibrary[i];
      await click(listButtons()[i]);
      assert.equal(dialog().open, false, 'selecting a playlist card does not auto-open modal');
      assert.equal(currentVideo(), null);
      assert.equal(document.querySelector('#home-film-title').textContent, next.title.vi);
      assert.equal(document.querySelector('#home-film-description').textContent, next.description.vi);
      assert.equal(document.querySelector('.pub-video-file-link').getAttribute('href'), next.src);
      assert.equal(listButtons()[i].getAttribute('aria-current'), 'true');
    }

    // Reselect first film and open modal via poster play button
    const first = videoLibrary[0];
    await click(listButtons()[0]);
    const posterTrigger = document.querySelector('button.home-film-poster');
    posterTrigger.focus();
    await click(posterTrigger);
    assert.equal(showModalCalls, 1);
    assert.equal(dialog().open, true);
    const firstPlayer = currentVideo();
    assert.ok(firstPlayer, '<video> mounts inside open dialog');
    assert.equal(firstPlayer.getAttribute('src'), first.src);
    assert.equal(firstPlayer.controls, true);
    assert.equal(firstPlayer.playsInline, true);
    assert.equal(document.activeElement, document.querySelector('.pub-video-dialog-close'), 'focus moves into dialog');

    // Playback rate selector & collapsible playlist drawer inside Cinematic Hybrid modal
    const speedSelect = document.querySelector('select.pub-video-speed');
    assert.ok(speedSelect, 'modal provides playback speed selector');
    await act(async () => {
      speedSelect.value = '1.25';
      speedSelect.dispatchEvent(new Event('change', {bubbles: true}));
    });
    assert.equal(firstPlayer.playbackRate, 1.25);

    const drawerToggle = document.querySelector('button.pub-video-playlist-toggle');
    assert.ok(drawerToggle, 'modal provides collapsible playlist drawer toggle');
    assert.equal(drawerToggle.getAttribute('aria-expanded'), 'false');
    await act(async () => drawerToggle.click());
    assert.equal(drawerToggle.getAttribute('aria-expanded'), 'true');
    assert.equal(document.querySelectorAll('#pub-video-playlist-drawer .pub-dialog-playlist-item').length, videoLibrary.length);
    await act(async () => drawerToggle.click());
    assert.equal(drawerToggle.getAttribute('aria-expanded'), 'false');

    // Codec fallback inside dialog
    await act(async () => firstPlayer.dispatchEvent(new Event('error')));
    assert.equal(firstPlayer.getAttribute('src'), first.webm, 'full film falls back to WebM on error');

    // Close via Close button -> stops & unmounts <video>, closes dialog, restores focus to exact poster trigger
    await click(document.querySelector('.pub-video-dialog-close'));
    assert.equal(closeCalls, 1);
    assert.equal(dialog().open, false);
    assert.equal(currentVideo(), null, 'closing unmounts <video>');
    assert.ok(released.has(firstPlayer) && firstPlayer.paused && !firstPlayer.hasAttribute('src'), 'closing pauses and releases video src');
    assert.equal(document.activeElement, posterTrigger, 'close button restores focus to triggering poster button');

    // Select second film and open modal via Play CTA button, then close via Escape
    const second = videoLibrary[1];
    await click(listButtons()[1]);
    const playCta = document.querySelector('button.pub-video-play-cta');
    playCta.focus();
    await click(playCta);
    assert.equal(dialog().open, true);
    const secondPlayer = currentVideo();
    assert.equal(secondPlayer.getAttribute('src'), second.src);
    await act(async () => dialog().dispatchEvent(new window.KeyboardEvent('keydown', {key:'Escape', bubbles:true, cancelable:true})));
    assert.equal(dialog().open, false);
    assert.equal(currentVideo(), null);
    assert.ok(released.has(secondPlayer) && secondPlayer.paused);
    assert.equal(document.activeElement, playCta, 'Escape restores focus to exact triggering Play CTA');

    // Open modal again, verify clicking inside panel does NOT close, backdrop click DOES close and restores focus
    await click(posterTrigger);
    assert.equal(dialog().open, true);
    const thirdPlayer = currentVideo();
    await click(document.querySelector('.pub-video-dialog-panel'));
    assert.equal(dialog().open, true, 'clicking inside dialog panel keeps modal open');
    await click(dialog());
    assert.equal(dialog().open, false, 'clicking dialog backdrop closes modal');
    assert.equal(currentVideo(), null);
    assert.ok(released.has(thirdPlayer) && thirdPlayer.paused);
    assert.equal(document.activeElement, posterTrigger, 'backdrop click restores focus to triggering button');

    // Error fallback (no webm) + Retry + Gesture blocked notice
    const last = videoLibrary.at(-1);
    await click(listButtons().at(-1));
    await click(playCta);
    const failingPlayer = currentVideo();
    assert.equal(failingPlayer.getAttribute('src'), last.src);
    await act(async () => failingPlayer.dispatchEvent(new Event('error')));
    assert.equal(currentVideo(), null);
    assert.ok(released.has(failingPlayer));
    assert.equal(document.querySelector('[role="status"] a').getAttribute('href'), last.src);
    const retryBtn = document.querySelector('.pub-video-retry');
    assert.equal(document.activeElement, retryBtn, 'error fallback focuses retry button');

    failGesture = true;
    await click(retryBtn);
    const retriedPlayer = currentVideo();
    assert.equal(retriedPlayer.getAttribute('src'), last.src);
    assert.match(document.querySelector('[role="status"]').textContent, /Nhấn nút phát/);
    failGesture = false;

    // Close and unmount cleanup while playing
    await click(document.querySelector('.pub-video-dialog-close'));
    await click(posterTrigger);
    const finalPlayer = currentVideo();
    await act(async () => root.unmount());
    assert.ok(released.has(finalPlayer) && finalPlayer.paused, 'unmounting closes and releases active modal video');
  } finally {
    if (document.querySelector('#root').hasChildNodes()) await act(async () => root.unmount());
    dom.window.close();
  }
  console.log('PASS video gallery: five locales, 0 SSR videos, 50/50 playlist selection, <dialog> open/close/Escape/backdrop, exact focus restoration, fallback, retry and cleanup');
} finally {
  await rm(temp, {recursive:true, force:true});
}
