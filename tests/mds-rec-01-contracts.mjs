import {build} from 'esbuild';
import {existsSync} from 'node:fs';
import {mkdir, readFile, rm} from 'node:fs/promises';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
import {JSDOM} from 'jsdom';
import React, {act} from 'react';
import {createRoot} from 'react-dom/client';
import {renderToStaticMarkup} from 'react-dom/server';
import {MemoryRouter, Route, Routes} from 'react-router-dom';

const h = React.createElement;
const tempDir = '.mds-rec-01-test';

await mkdir(tempDir, {recursive: true});

try {
  // 1. DTCG JSON & CSS token invariants
  const dtcg = JSON.parse(await readFile('src/design-system/tokens/tokens.dtcg.json', 'utf8'));
  assert.ok(
    dtcg?.$schema && dtcg?.cb?.color && dtcg?.cb?.gradient &&
    dtcg?.pub?.typography && dtcg?.pub?.semantic && dtcg?.pub?.layout && dtcg?.pub?.radius && dtcg?.pub?.elevation && dtcg?.pub?.motion &&
    dtcg?.motion?.t2 && dtcg?.motion?.t3,
    'DTCG token registry contains all core categories',
  );

  const publicTokensCss = await readFile('src/public-tokens.css', 'utf8');
  const brandTypeCss = await readFile('src/brand-type.css', 'utf8');
  const prerenderMjs = await readFile('scripts/prerender.mjs', 'utf8');
  const motionCss = await readFile('src/motion.css', 'utf8');
  const homeAboutCss = await readFile('src/home-about.css', 'utf8');
  const homeAboutTsx = await readFile('src/HomeAbout.tsx', 'utf8');
  const editorialCss = await readFile('src/editorial-reference.css', 'utf8');
  const jobsCss = await readFile('src/jobs.css', 'utf8');

  // Font stack isolation: Be Vietnam Pro on public body, Roboto/Inter locked on .site-header
  assert.match(brandTypeCss, /--font-body:\s*'Be Vietnam Pro'/, 'brand-type.css promotes Be Vietnam Pro primary body font');
  assert.match(publicTokensCss, /\.site-header\s*\{[^}]*--font-body:\s*'Roboto'[^}]*--font-display:\s*'Inter'[^}]*font-family:\s*var\(--font-body\)/s,
    'public-tokens.css isolates .site-header font variables and sets font-family: var(--font-body)');
  assert.match(publicTokensCss, /html\[lang="zh-Hans"\]\s+\.site-header[\s\S]*--font-body:/,
    'public-tokens.css preserves CJK .site-header font isolation');
  assert.match(prerenderMjs, /\.site-header\s*\{[^}]*--font-body:\s*'Roboto'[^}]*--font-display:\s*'Inter'[^}]*font-family:\s*var\(--font-body\)/,
    'prerender.mjs critical inline CSS locks .site-header to Roboto/Inter and font-family: var(--font-body)');

  // Batch 01 preloads preserved in prerender.mjs
  for (const asset of ['home-hero-', 'about-reception-', 'edu-facade-banner-']) {
    assert.ok(prerenderMjs.includes(asset), `prerender.mjs preserves Batch 01 preload pattern: ${asset}`);
  }

  // CMS admin keeps Inter Variable independent of public Be Vietnam Pro stack
  const adminCssPath = existsSync('src/admin-demo/cms-demo.css') ? 'src/admin-demo/cms-demo.css' : 'cms-v5/src/styles.css';
  if (existsSync(adminCssPath)) {
    const adminCss = await readFile(adminCssPath, 'utf8');
    assert.ok(/Inter/i.test(adminCss), `${adminCssPath} preserves Inter font stack for CMS admin`);
  }

  // HR2B Motion runtime contracts
  for (const [nth, delay] of [[1, 300], [2, 500], [3, 700], [4, 900]]) {
    const pattern = new RegExp(`\\.pub-stat:nth-child\\(${nth}\\)\\s*\\{[^}]*transition-delay:\\s*${delay}ms`);
    assert.match(homeAboutCss, pattern, `HR2B stat card ${nth} preserves ${delay}ms transition delay`);
  }
  assert.match(homeAboutTsx, /duration=\{4000\}/, 'HomeAbout stat counter preserves 4000ms HR2B count-up duration');
  assert.match(motionCss, /\[data-reveal-frame\]\.motion-visible\s*\{\s*overflow:\s*visible;\s*\}/,
    'motion.css restores overflow: visible once .motion-visible is reached');
  assert.match(motionCss, /prefers-reduced-motion:\s*reduce/, 'motion.css honors prefers-reduced-motion: reduce');

  // Deprecated / undefined Stage 1 CSS token checks
  assert.equal(editorialCss.includes('--motion-hover-'), false, 'editorial-reference.css removes deprecated --motion-hover-* vars');
  assert.equal(/var\(--cb-ink(?=[,)\s])/.test(jobsCss), false, 'jobs.css removes undefined --cb-ink var');

  // 2. Bundle React public routes and verify rendered cross-workstream & localization contracts
  await build({
    stdin: {
      contents: [
        "export {HomeAbout, homeStats} from './src/HomeAbout';",
        "export {HomeContact} from './src/HomeContact';",
        "export {ContactPage} from './src/Contact';",
        "export {NewsPage, EventsPage, ArticlePage} from './src/EditorialPages';",
        "export {CareersPage, JobsPage} from './src/JobsPages';",
        "export {ServicesPage} from './src/pages/info/ServicesPages';",
        "export {LocaleProvider, localeBase} from './src/i18n';",
        "export {loadLocale} from './src/i18n-runtime/catalog';",
      ].join('\n'),
      resolveDir: process.cwd(),
      sourcefile: 'mds-rec-01-contracts-entry.tsx',
    },
    bundle: true,
    platform: 'node',
    format: 'esm',
    packages: 'external',
    loader: {'.css': 'empty'},
    outfile: `${tempDir}/bundle.mjs`,
    logLevel: 'silent',
  });

  const mod = await import(pathToFileURL(path.resolve(`${tempDir}/bundle.mjs`)).href);
  const {HomeAbout, homeStats, HomeContact, ContactPage, NewsPage, EventsPage, CareersPage, ServicesPage, LocaleProvider, localeBase, loadLocale} = mod;

  // ADD-01 homeStats sanity
  assert.equal(homeStats.length, 4);

  function renderPath(pathUrl, routePath, Component, locale = 'vi') {
    const base = localeBase(locale);
    const html = renderToStaticMarkup(
      h(
        LocaleProvider,
        {value: locale},
        h(
          MemoryRouter,
          {basename: base || '/', initialEntries: [`${base}${pathUrl}`]},
          h(Routes, null, h(Route, {path: routePath, element: h(Component)})),
        ),
      ),
    );
    return new JSDOM(`<main>${html}</main>`).window.document;
  }

  // Localized EditorialCard + FeaturedNews secondary CTA across all 5 locales (never hardcoded Vietnamese outside vi)
  for (const locale of ['vi', 'en', 'zh', 'ko', 'ja']) {
    await loadLocale(locale);
    const newsDoc = renderPath('/news', '/news', NewsPage, locale);
    const sideCtas = [...newsDoc.querySelectorAll('.ed-feature-side-cta span')].map(el => el.textContent?.trim());
    assert.ok(sideCtas.length >= 1, `${locale}: FeaturedNews secondary cards render CTA`);
    if (locale !== 'vi') {
      for (const text of sideCtas) {
        assert.notEqual(text, 'Xem chi tiết', `${locale}: secondary CTA must not leak raw Vietnamese`);
        assert.ok(text && text.length > 0, `${locale}: secondary CTA is non-empty`);
      }
    }
    const cardCtas = [...newsDoc.querySelectorAll('.ed-archive-cta span, .ed-feature-cta span')].map(el => el.textContent?.trim());
    assert.ok(cardCtas.length >= 1, `${locale}: EditorialCard renders CTA`);
    if (locale !== 'vi') {
      for (const text of cardCtas) {
        assert.notEqual(text, 'Xem chi tiết', `${locale}: EditorialCard CTA must be localized`);
      }
    }
    newsDoc.defaultView.close();
  }

  // PR #80 + Batch 03 Services Directory preserved (and admissions-seminar.webp preserved on disk)
  const servicesDoc = renderPath('/services', '/services', ServicesPage, 'vi');
  assert.ok(servicesDoc.querySelector('.cb-services-index .pub-eyebrow'), 'PR #80 .cb-services-index .pub-eyebrow preserved');
  assert.ok(servicesDoc.documentElement.innerHTML.includes('svc-supply-landscape-1200.webp'), 'Batch 03 /services Card 1 landscape preserved');
  assert.ok(servicesDoc.documentElement.innerHTML.includes('svc-edu-landscape-1200.webp'), 'Batch 03 /services Card 4 landscape preserved');
  assert.equal(existsSync('public/assets/editorial/admissions-seminar.webp'), true, 'PR #80 admissions-seminar.webp preserved on disk');
  servicesDoc.defaultView.close();

  // ADD-01 + ADD-02 preserved
  const aboutHomeDoc = renderPath('/', '/', HomeAbout, 'vi');
  assert.ok(aboutHomeDoc.getElementById('home-about-title'), 'ADD-01 #home-about-title preserved');
  assert.equal(aboutHomeDoc.querySelectorAll('.pub-stat').length, 4, 'ADD-01 renders all 4 home stats');
  aboutHomeDoc.defaultView.close();

  const homeContactDoc = renderPath('/', '/', HomeContact, 'vi');
  assert.ok(homeContactDoc.querySelector('.mdv-general-form'), 'ADD-02 .mdv-general-form preserved on HomeContact');
  homeContactDoc.defaultView.close();

  // Wave A HOTFIX-02 /03 /04 preserved alongside Stage 1 refinements
  const eventsDoc = renderPath('/events', '/events', EventsPage, 'vi');
  assert.equal(eventsDoc.querySelectorAll('.ed-event-line').length, 0, 'HOTFIX-02: /events removes legacy schedule rows');
  assert.ok(eventsDoc.getElementById('event-listings'), 'HOTFIX-02: /events keeps #event-listings');
  eventsDoc.defaultView.close();

  const contactDoc = renderPath('/contact', '/contact', ContactPage, 'vi');
  assert.equal(contactDoc.querySelectorAll('.form-mode').length, 0, 'HOTFIX-03: /contact omits legacy .form-mode tabs');
  assert.ok(contactDoc.querySelector('form.contact-general-form'), 'HOTFIX-03: /contact keeps unified GeneralContactForm');
  contactDoc.defaultView.close();

  const careersDoc = renderPath('/careers', '/careers', CareersPage, 'vi');
  assert.ok(careersDoc.querySelector('.cb-arch-backdrop[data-arch-variant="hq-front"]'), 'Batch 01 hq-front preserved on /careers');
  assert.ok(careersDoc.querySelector('.career-hero-search'), 'PR #75 career hero inline search reconciled');
  assert.equal(careersDoc.querySelectorAll('#open-positions .job-corner-ribbon').length, 0, 'HOTFIX-04: internal cards omit urgent ribbon');
  assert.ok(careersDoc.querySelectorAll('#open-positions .job-internal-status').length >= 1, 'HOTFIX-04: internal cards keep status pill');
  assert.ok(careersDoc.querySelectorAll('#open-positions .job-card-emblem--internal').length >= 1, 'HOTFIX-04: internal cards keep emblem');
  careersDoc.defaultView.close();

  // WP-R4 live demoPreview=1 isFeatured bridge integration in NewsPage & EventsPage (prevents EventsPage reference bug)
  {
    const dom = new JSDOM('<div id="root"></div>', {url: 'https://example.test/news?demoPreview=1', pretendToBeVisual: true});
    const prevGlobals = {};
    for (const key of ['window', 'document', 'navigator', 'localStorage', 'HTMLElement', 'Element', 'Node', 'Event', 'StorageEvent', 'CustomEvent']) {
      prevGlobals[key] = Object.getOwnPropertyDescriptor(globalThis, key);
      Object.defineProperty(globalThis, key, {configurable: true, writable: true, value: dom.window[key]});
    }
    dom.window.matchMedia = () => ({matches: false, addEventListener() {}, removeEventListener() {}});
    globalThis.IntersectionObserver = class { observe() {} disconnect() {} };
    globalThis.IS_REACT_ACT_ENVIRONMENT = true;
    try {
      const bridgeFixture = {
        version: 1,
        updatedAt: '2026-12-09T05:00:00+07:00',
        publishedArticles: [
          {
            id: 'art-labor-feat',
            slug: 'tin-tuc-noi-bat-contract-test',
            title: 'Tin tức nổi bật contract',
            sapo: 'Kiểm thử snapshot isFeatured trên /news?demoPreview=1.',
            categoryId: 'LABOR_NEWS',
            categoryLabel: 'Tin tức lao động',
            isFeatured: true,
            tags: [],
            updatedAt: '2026-12-09T05:00:00+07:00',
            publishedAt: '2026-12-09T05:00:00+07:00',
            coverMediaPath: '',
            coverAlt: '',
            blocks: [],
            translations: {},
          },
          {
            id: 'art-act-feat',
            slug: 'hoat-dong-noi-bat-contract-test',
            title: 'Hoạt động nổi bật contract',
            sapo: 'Kiểm thử snapshot isFeatured trên /events?demoPreview=1.',
            categoryId: 'CORPORATE_ACTIVITIES',
            categoryLabel: 'Hoạt động Minh Đức',
            isFeatured: true,
            tags: ['văn hóa'],
            updatedAt: '2026-12-09T05:00:00+07:00',
            publishedAt: '2026-12-09T05:00:00+07:00',
            coverMediaPath: '',
            coverAlt: '',
            blocks: [],
            translations: {},
          },
        ],
      };
      dom.window.localStorage.setItem('mdv.demo.bridge.v1', JSON.stringify(bridgeFixture));
      const root = createRoot(dom.window.document.getElementById('root'));
      await act(async () => {
        root.render(
          h(
            LocaleProvider,
            {value: 'vi'},
            h(
              MemoryRouter,
              {key: 'news-preview', initialEntries: ['/news?demoPreview=1']},
              h(Routes, null, h(Route, {path: '/news', element: h(NewsPage)})),
            ),
          ),
        );
      });
      assert.ok(dom.window.document.querySelector('#featured-news-track a[href*="tin-tuc-noi-bat-contract-test"]'),
        'NewsPage ?demoPreview=1 promotes bridged LABOR_NEWS isFeatured=true into #featured-news-track');
      await act(async () => {
        root.render(
          h(
            LocaleProvider,
            {value: 'vi'},
            h(
              MemoryRouter,
              {key: 'events-preview', initialEntries: ['/events?demoPreview=1']},
              h(Routes, null, h(Route, {path: '/events', element: h(EventsPage)})),
            ),
          ),
        );
      });
      assert.ok(dom.window.document.querySelector('#featured-events-track a[href*="hoat-dong-noi-bat-contract-test"]'),
        'EventsPage ?demoPreview=1 promotes bridged CORPORATE_ACTIVITIES isFeatured=true into #featured-events-track');

      const demotedBridge = {
        ...bridgeFixture,
        publishedArticles: bridgeFixture.publishedArticles.map((item) =>
          item.id === 'art-labor-feat' ? {...item, isFeatured: false} : item,
        ),
      };
      dom.window.localStorage.setItem('mdv.demo.bridge.v1', JSON.stringify(demotedBridge));
      await act(async () => {
        root.render(
          h(
            LocaleProvider,
            {value: 'vi'},
            h(
              MemoryRouter,
              {key: 'news-demote', initialEntries: ['/news?demoPreview=1']},
              h(Routes, null, h(Route, {path: '/news', element: h(NewsPage)})),
            ),
          ),
        );
      });
      assert.ok(!dom.window.document.querySelector('#featured-news-track a[href*="tin-tuc-noi-bat-contract-test"]'),
        'NewsPage ?demoPreview=1 demotes republished isFeatured=false out of #featured-news-track');
      await act(async () => root.unmount());
    } finally {
      dom.window.close();
      for (const [key, desc] of Object.entries(prevGlobals)) {
        if (desc) Object.defineProperty(globalThis, key, desc);
        else delete globalThis[key];
      }
    }
  }

  console.log('PASS MDS-REC-01-CONTRACTS: DTCG/CSS parity, font isolation, HR2B motion timing, localized CTAs, PR #80, ADD-01/02, and Waves A-E verified');
} finally {
  await rm(tempDir, {recursive: true, force: true});
}
