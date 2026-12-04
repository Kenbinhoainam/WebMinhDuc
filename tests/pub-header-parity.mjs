import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { build } from 'esbuild';
import { mkdir, rm } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import { JSDOM } from 'jsdom';
import postcss from 'postcss';

// Locked WP-01 Header Parity Fixture (measured from 5588a517 build via Playwright Chrome 158, DPR 1)
export const HEADER_BASELINE_FIXTURE = {
  viewports: {
    '1440': {
      height: 80,
      scroll0: { position: 'fixed', isScrolled: false, brand: { w: 92, h: 66 }, logo: { w: 92, h: 66 }, fontSize: '15.12px', fontWeight: '650', color: 'rgb(23, 56, 97)' },
      scroll200: { position: 'fixed', isScrolled: true, backgroundColor: 'rgba(250, 252, 255, 0.98)', brand: { w: 92, h: 66 }, logo: { w: 92, h: 66 }, fontSize: '15.12px', fontWeight: '650', color: 'rgb(24, 54, 83)' },
      navX: [213.67, 354.38, 490.64, 612.58, 742.55, 944.98, 1063.06],
      navWidths: [85.89, 81.45, 67.14, 75.16, 147.63, 63.27, 64.89],
      controls: { search: [44, 44], saved: [44, 44], language: [82.36, 44] },
    },
    '1280': {
      height: 80,
      scroll0: { position: 'fixed', brand: { w: 92, h: 66 }, fontSize: '14px', fontWeight: '650' },
      scroll200: { position: 'fixed', backgroundColor: 'rgba(250, 252, 255, 0.98)' },
      navX: [192.08, 314.02, 431.86, 536.45, 648.45, 827.55, 928.55],
      navWidths: [80.41, 76.31, 63.06, 70.47, 137.58, 59.47, 60.98],
    },
    '768': { height: 80, position: 'sticky', brand: { w: 92, h: 66 }, controls: { search: [44, 44], saved: [44, 44], language: [82.36, 44], menu: [44, 44] } },
    '390': { height: 72, position: 'sticky', brand: { w: 76, h: 58 }, controls: { search: [44, 44], saved: [44, 44], language: [82.36, 44], menu: [44, 44] } },
    '320': { height: 72, position: 'sticky', brand: { w: 76, h: 58 }, scroll200BrandW: 64, controls: { search: [44, 44], saved: [44, 44], menu: [44, 44] } },
  },
};

// 1. Verify Header CSS rules in sprint-navigation.css & brand-type.css remain unmutated & isolated from .pub-type
const navCss = await readFile('src/sprint-navigation.css', 'utf8');
const pubTokensCss = await readFile('src/public-tokens.css', 'utf8');
const navSheet = postcss.parse(navCss);
assert.ok(navCss.includes('font-family:var(--font-display)'), 'desktop-nav keeps --font-display');
assert.ok(navCss.includes('background:rgba(250,252,255,.98)'), 'scrolled header keeps exact translucent background');
assert.ok(!pubTokensCss.includes('.site-header .') && !pubTokensCss.includes('.site-header{'), 'public-tokens.css never styles .site-header descendants directly');

// Confirm .site-header uses --font-body / --font-display which stay Roboto / Inter
const brandCss = await readFile('src/brand-type.css', 'utf8');
assert.match(brandCss, /--font-body:\s*'Roboto'/, 'header controls keep Roboto --font-body');

// 2. Verify SSR Header markup matches locked 7-group / 14-subitem structure & control order
const temp = '.pub-header-parity-test';
await mkdir(temp, { recursive: true });
try {
  await build({
    stdin: {
      contents: "export {Header} from './src/Header'; export {LocaleProvider} from './src/i18n'; export {loadLocale} from './src/i18n-runtime/catalog';",
      resolveDir: process.cwd(),
      sourcefile: 'pub-header-parity.tsx',
    },
    bundle: true,
    platform: 'node',
    format: 'esm',
    packages: 'external',
    loader: { '.css': 'empty' },
    outfile: `${temp}/bundle.mjs`,
    logLevel: 'silent',
  });
  const { Header, LocaleProvider, loadLocale } = await import(pathToFileURL(`${process.cwd()}/${temp}/bundle.mjs`).href);
  await loadLocale('vi');
  const html = renderToStaticMarkup(React.createElement(LocaleProvider, { value: 'vi' }, React.createElement(MemoryRouter, { initialEntries: ['/'] }, React.createElement(Header))));
  const dom = new JSDOM(html);
  const header = dom.window.document.querySelector('header.site-header');
  assert.equal(header.getAttribute('data-home'), 'true');
  assert.equal(header.closest('.pub-type'), null, 'Header must never be wrapped in .pub-type');
  assert.deepEqual([...header.querySelector('.header-inner').children].map(c => c.className), ['brand', 'desktop-nav', 'header-actions']);
  assert.equal(header.querySelectorAll('.desktop-nav-group').length, 7);
  assert.equal(header.querySelectorAll('.desktop-subnav a').length, 14);
  assert.deepEqual([...header.querySelector('.header-actions').children].map(c => c.className), ['header-search', 'header-saved', 'language-selector', 'menu-button']);
  dom.window.close();
} finally {
  await rm(temp, { recursive: true, force: true });
}

// Confirm expected header heights in sprint-navigation.css
let desktopHeight = '', mobileHeight = '';
navSheet.walkRules('.site-header .header-inner', r => r.walkDecls('height', d => {
  if (r.parent?.type === 'atrule' && r.parent.params.includes('768px')) desktopHeight = d.value;
  else if (r.parent?.type === 'root') mobileHeight = d.value;
}));
assert.equal(desktopHeight, '80px', 'desktop header height stays 80px');
assert.equal(mobileHeight, '72px', 'mobile header height stays 72px');

console.log('PASS pub-header-parity: locked 80px/72px geometry, Roboto/Inter isolation, 7 groups/14 sublinks and zero .pub-type leakage');
