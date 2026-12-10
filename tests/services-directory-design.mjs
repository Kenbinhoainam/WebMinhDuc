import {outputPath} from './pages-paths.mjs';
import {build} from 'esbuild';
import {existsSync} from 'node:fs';
import {mkdir, readFile, rm} from 'node:fs/promises';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
import {JSDOM} from 'jsdom';
import postcss from 'postcss';
import React, {act} from 'react';
import {createRoot} from 'react-dom/client';
import {renderToStaticMarkup} from 'react-dom/server';
import {MemoryRouter, Route, Routes} from 'react-router-dom';

const EXPECTED_LANDSCAPE_ASSETS = [
  'minhduc-v6/svc-supply-landscape-1200.webp',
  'minhduc-v6/svc-leasing-campus-1200.webp',
  'minhduc-v6/svc-recruit-landscape-1200.webp',
  'minhduc-v6/svc-edu-landscape-1200.webp',
  'minhduc-v6/svc-hrconsult-card-1120.webp',
];

const tempDir = '.services-directory-design-test';
await mkdir(tempDir, {recursive: true});

try {
  await build({
    stdin: {
      contents: [
        "export {ServicesPage, modelComparison} from './src/pages/info/ServicesPages';",
        "export {services} from './src/pages/info/data';",
        "export {LocaleProvider, localeBase} from './src/i18n';",
        "export {loadLocale, translate} from './src/i18n-runtime/catalog';",
        "export {getCmsSnapshot, saveCmsDraft, publishCms, resetCmsSession} from './src/cms-demo-store';",
      ].join('\n'),
      resolveDir: process.cwd(),
      sourcefile: 'services-directory-test-entry.tsx',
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
  const {
    ServicesPage,
    services,
    LocaleProvider,
    localeBase,
    loadLocale,
    translate,
    getCmsSnapshot,
    saveCmsDraft,
    publishCms,
    resetCmsSession,
  } = mod;

  let viSnapshot = null;

  // 1. 5-Locale Structural, Asset, Hierarchy & Accessibility Contract
  for (const locale of ['vi', 'en', 'zh', 'ko', 'ja']) {
    await loadLocale(locale);
    const base = localeBase(locale);
    const html = renderToStaticMarkup(
      React.createElement(
        LocaleProvider,
        {value: locale},
        React.createElement(
          MemoryRouter,
          {basename: base || '/', initialEntries: [`${base}/services`]},
          React.createElement(
            Routes,
            null,
            React.createElement(Route, {path: '/services', element: React.createElement(ServicesPage)}),
          ),
        ),
      ),
    );

    const dom = new JSDOM(`<main>${html}</main>`);
    const doc = dom.window.document;
    const label = `[${locale} /services]`;

    // Root wrapper + Band 1 Masthead
    const rootEl = doc.querySelector('.cb-services-index');
    assert.ok(rootEl, `${label}: renders .cb-services-index root`);
    const masthead = doc.querySelector('.md-page-masthead.md-photo-masthead.cb-svc-masthead');
    assert.ok(masthead, `${label}: Band 1 masthead preserves .md-photo-masthead.cb-svc-masthead`);
    assert.equal(doc.querySelectorAll('h1').length, 1, `${label}: single H1`);
    const h1Text = doc.querySelector('h1').textContent.trim();
    assert.ok(h1Text.length > 0, `${label}: H1 is non-empty`);

    const picture = masthead.querySelector('figure.md-masthead-figure picture');
    assert.ok(picture, `${label}: masthead uses responsive <picture>`);
    const avifSrcSet = picture.querySelector('source[type="image/avif"]')?.getAttribute('srcset') || '';
    const webpSrcSet = picture.querySelector('source[type="image/webp"]')?.getAttribute('srcset') || '';
    const heroImg = picture.querySelector('img');
    assert.ok(avifSrcSet.includes('hero-arch-1376.avif') && webpSrcSet.includes('hero-arch-1920.webp'), `${label}: hero-arch responsive sources present`);
    assert.ok(heroImg?.getAttribute('src')?.endsWith('/hero-arch-1920.webp'), `${label}: Band 1 fallback matches width=1920 asset`);
    assert.equal(heroImg?.getAttribute('alt'), '', `${label}: decorative masthead photo has empty alt=""`);
    assert.equal(masthead.querySelector('.md-masthead-breadcrumb a')?.getAttribute('href'), base || '/', `${label}: breadcrumb links to localized home`);

    // Verify all image candidates (img[src] + picture source[srcset]) exist in public/
    for (const srcEl of doc.querySelectorAll('img[src], picture source[srcset]')) {
      const urls = [
        srcEl.getAttribute('src'),
        ...(srcEl.getAttribute('srcset') || '').split(',').map(v => v.trim().split(/\s+/)[0]),
      ].filter(Boolean);
      for (const url of urls) {
        if (url.startsWith('/')) {
          assert.ok(existsSync(`public${outputPath(url)}`), `${label}: missing asset on disk for ${url}`);
        }
      }
    }

    // Band 2 Editorial Overview + Open-Canvas Metrics inside .service-directory
    const directory = doc.querySelector('.service-directory.cb-svc-directory');
    assert.ok(directory, `${label}: .service-directory wraps Band 2 & Band 3`);
    const overviewImg = directory.querySelector('.cb-svc-overview-media img');
    assert.ok(overviewImg && overviewImg.getAttribute('src')?.includes('minhduc-working-60s'), `${label}: Band 2 renders workplace 16:9 documentary photo`);
    const overviewAlt = overviewImg.getAttribute('alt')?.trim() || '';
    assert.ok(overviewAlt.length > 0, `${label}: Band 2 documentary photo has descriptive alt`);
    assert.ok(directory.querySelector('.service-index-actions button'), `${label}: F01 consultation CTA button inside .service-directory`);
    assert.ok(directory.querySelector(`.service-index-actions a[href="${base}/jobs"]`), `${label}: B2C /jobs link inside .service-directory`);

    const metrics = directory.querySelectorAll('.md-ref-service-metrics.cb-svc-metrics article[data-claim="po_confirmed"]');
    assert.equal(metrics.length, 4, `${label}: renders 4 PO-confirmed trust metrics`);
    if (locale === 'en') {
      assert.equal(metrics[2].querySelector('.cb-svc-metric-label')?.textContent?.trim(), 'Branches', 'English branch metric reads "03 Branches"');
    }
    assert.equal(directory.querySelectorAll('[data-reveal] [data-reveal]').length, 0, `${label}: zero nested [data-reveal] frames`);

    // Band 3 Asymmetric 2-Lead + 3-Specialist Grid
    const catalog = directory.querySelector('.cb-svc-catalog');
    assert.ok(catalog?.querySelector('.cb-svc-grid-reveal[data-reveal-frame]'), `${label}: Band 3 uses single outer RevealFrame`);
    const navGrid = catalog.querySelector('nav.service-card-grid.cb-svc-grid[aria-label]');
    assert.ok(navGrid, `${label}: semantic nav.service-card-grid`);
    const cards = [...navGrid.querySelectorAll('article.service-gallery-card.cb-svc-card')];
    assert.equal(cards.length, 5, `${label}: renders 5 service cards`);
    assert.equal(catalog.querySelectorAll('.cb-svc-card--lead').length, 2, `${label}: 2 flagship lead cards`);
    assert.equal(catalog.querySelectorAll('.cb-svc-card--specialist').length, 3, `${label}: 3 specialist cards`);

    const cardCtas = [];
    const cardImgs = [];
    for (const [idx, card] of cards.entries()) {
      const svc = services[idx];
      assert.equal(card.querySelectorAll('a').length, 1, `${label} ${svc.slug}: single card link tab stop`);
      const link = card.querySelector('a');
      assert.equal(link.getAttribute('href'), `${base}/services/${svc.slug}`, `${label} ${svc.slug}: exact href`);
      assert.equal(link.hasAttribute('aria-labelledby'), false, `${label} ${svc.slug}: no aria-labelledby override`);
      const iconSpan = card.querySelector('.service-card-icon');
      assert.equal(iconSpan?.className, `service-card-icon service-card-icon--${svc.card.icon}`, `${label} ${svc.slug}: preserves exact .service-card-icon className`);
      const cardPicture = card.querySelector('picture.service-card-media.cb-svc-card-media');
      assert.ok(cardPicture, `${label} ${svc.slug}: card media uses <picture> AVIF/WebP derivative sources`);
      const cardAvif = cardPicture.querySelector('source[type="image/avif"]');
      const cardWebp = cardPicture.querySelector('source[type="image/webp"]');
      assert.ok(cardAvif?.getAttribute('srcset')?.includes('/assets/minhduc-v6/'), `${label} ${svc.slug}: AVIF minhduc-v6 source present`);
      assert.ok(cardWebp?.getAttribute('srcset')?.includes('/assets/minhduc-v6/'), `${label} ${svc.slug}: WebP minhduc-v6 source present`);
      const expectedDeskSize = idx < 2 ? '720px' : '560px';
      assert.ok((cardAvif?.getAttribute('sizes') || '').includes(expectedDeskSize), `${label} ${svc.slug}: responsive sizes >= 560px avoids upscaling`);
      const photo = card.querySelector('.service-card-photo[width][height]');
      assert.ok(photo, `${label} ${svc.slug}: image keeps explicit width/height`);
      const photoSrc = photo.getAttribute('src') || '';
      assert.ok(photoSrc.includes(EXPECTED_LANDSCAPE_ASSETS[idx]), `${label} ${svc.slug}: keeps landscape asset (${EXPECTED_LANDSCAPE_ASSETS[idx]}), got ${photoSrc}`);
      assert.equal(photoSrc.includes('svc-card-'), false, `${label} ${svc.slug}: zero homepage portrait leakage`);
      cardImgs.push(photoSrc);
      assert.ok(card.querySelector('.service-card-summary')?.textContent.trim(), `${label} ${svc.slug}: non-empty summary`);
      assert.ok(card.querySelector('.service-card-detail')?.textContent.trim(), `${label} ${svc.slug}: non-empty detail`);
      cardCtas.push(card.querySelector('.service-card-cta')?.textContent.trim() || '');
    }

    // Band 4 Responsive Comparison Table + Executive Conversion Strip
    const comparison = doc.querySelector('.service-comparison.cb-svc-comparison');
    assert.ok(comparison, `${label}: Band 4 comparison present`);
    const table = comparison.querySelector('table.service-comparison-table.cb-svc-table[role="table"]');
    assert.ok(table, `${label}: table preserves explicit role="table"`);
    assert.ok(table.querySelector('thead[role="rowgroup"] tr[role="row"] th[role="columnheader"]'), `${label}: column headers with ARIA roles`);
    const bodyRows = [...table.querySelectorAll('tbody[role="rowgroup"] tr[role="row"]')];
    assert.equal(bodyRows.length, 4, `${label}: 4 comparison rows`);
    for (const row of bodyRows) {
      assert.ok(row.querySelector('th[scope="row"][role="rowheader"]'), `${label}: rowheader present`);
      assert.equal(row.querySelectorAll('td[role="cell"]').length, 2, `${label}: 2 data cells per row`);
    }
    const colLabels = [...table.querySelectorAll('.cb-svc-col-label[aria-hidden="true"]')].map(el => el.textContent.trim());
    assert.equal(colLabels.length, 8, `${label}: 8 responsive column label spans for mobile card layout`);
    assert.ok(colLabels.every(Boolean), `${label}: all mobile column labels non-empty`);
    assert.ok(comparison.querySelector(`.cb-svc-closing-cta button`) && comparison.querySelector(`.cb-svc-closing-cta a[href="${base}/services/labor-supply"]`) && comparison.querySelector(`.cb-svc-closing-cta a[href="${base}/services/labor-leasing"]`), `${label}: closing executive CTA links`);

    // Cross-locale translation divergence checks
    const navAria = navGrid.getAttribute('aria-label')?.trim() || '';
    const metricsAria = directory.querySelector('.cb-svc-metrics-grid')?.getAttribute('aria-label')?.trim() || '';
    if (locale === 'vi') {
      viSnapshot = {h1Text, overviewAlt, navAria, metricsAria, cta: cardCtas[0], colLabels};
    } else {
      assert.notEqual(h1Text, viSnapshot.h1Text, `${label}: H1 translated from vi`);
      assert.notEqual(overviewAlt, viSnapshot.overviewAlt, `${label}: Band 2 photo alt translated from vi`);
      assert.notEqual(navAria, viSnapshot.navAria, `${label}: card grid nav aria-label translated from vi`);
      assert.notEqual(metricsAria, viSnapshot.metricsAria, `${label}: metrics group aria-label translated from vi`);
      assert.notEqual(cardCtas[0], viSnapshot.cta, `${label}: card CTA translated from vi`);
      assert.notEqual(colLabels[0], viSnapshot.colLabels[0], `${label}: table mobile column label 1 translated from vi`);
      assert.notEqual(colLabels[1], viSnapshot.colLabels[1], `${label}: table mobile column label 2 translated from vi`);
    }
    dom.window.close();
  }

  // 2. CMS Published vs Draft Isolation Check on ServicesPage
  const dom = new JSDOM('<div id="root"></div>', {url: 'https://example.test/services'});
  for (const key of ['window', 'document', 'navigator', 'HTMLElement', 'Element', 'Node', 'Event']) {
    Object.defineProperty(globalThis, key, {configurable: true, writable: true, value: dom.window[key]});
  }
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  const root = createRoot(document.getElementById('root'));
  await loadLocale('vi');
  await act(async () => {
    root.render(
      React.createElement(
        LocaleProvider,
        {value: 'vi'},
        React.createElement(
          MemoryRouter,
          {initialEntries: ['/services']},
          React.createElement(Routes, null, React.createElement(Route, {path: '/services', element: React.createElement(ServicesPage)})),
        ),
      ),
    );
  });

  const supplyCardTitle = () => document.querySelector('.cb-svc-card[data-service-slug="labor-supply"] .service-card-title')?.textContent?.trim();
  const supplyCardDetail = () => document.querySelector('.cb-svc-card[data-service-slug="labor-supply"] .service-card-detail')?.textContent?.trim();
  assert.equal(supplyCardTitle(), services[0].title, 'Initial ServicesPage title matches default service data');

  const seedSnap = getCmsSnapshot();
  const baseDraft = structuredClone(seedSnap.entities['service-labor-supply'].draftVersion);
  const draftResult = await act(async () => saveCmsDraft('service-labor-supply', {
    ...baseDraft,
    title: 'DRAFT_ONLY_TITLE_MUST_NOT_LEAK',
    excerpt: 'Draft only summary must stay inside CMS.',
    detail: 'Draft detail must not leak to public /services.',
  }));
  assert.equal(draftResult.ok, true, 'CMS saveCmsDraft succeeded');
  assert.equal(supplyCardTitle(), services[0].title, 'Draft CMS edit does NOT leak onto /services');

  const pubResult = await act(async () => publishCms('service-labor-supply', {
    ...baseDraft,
    title: 'PUBLISHED_CMS_SUPPLY_TITLE',
    excerpt: 'Published CMS supply summary.',
    detail: 'Published CMS supply detail.',
  }));
  assert.equal(pubResult.ok, true, 'CMS publishCms succeeded');
  assert.equal(supplyCardTitle(), 'PUBLISHED_CMS_SUPPLY_TITLE', 'Published CMS edit renders on /services');
  assert.equal(supplyCardDetail(), 'Published CMS supply detail.', 'Published CMS detail renders on /services');

  await act(async () => { resetCmsSession(); });
  assert.equal(supplyCardTitle(), services[0].title, 'resetCmsSession restores canonical service title');
  await act(async () => { root.unmount(); });
  dom.window.close();

  // 3. PostCSS Scoping & Design Token Audit on services-directory.css
  const cssSource = await readFile('src/pages/info/services-directory.css', 'utf8');
  const parsed = postcss.parse(cssSource);
  let hasReducedMotionHoverReset = false;
  let hasFocusRingColor = false;
  let hasFullWidthPhotoMeta = false;
  let hasEyebrowParity = false;
  let hasRevealOverflowVisible = false;
  let importantCount = 0;

  parsed.walkAtRules('media', atRule => {
    if (atRule.params.includes('prefers-reduced-motion: reduce')) {
      atRule.walkRules(r => {
        if (r.selector.includes(':hover') && r.selector.includes(':focus-visible')) {
          r.walkDecls('transform', d => {
            if (d.value === 'none') hasReducedMotionHoverReset = true;
          });
        }
      });
    }
  });

  parsed.walkRules(rule => {
    if (rule.parent?.type === 'atrule' && rule.parent.name === 'keyframes') return;
    for (const sel of rule.selectors) {
      assert.ok(sel.includes('.cb-services-index'), `Unscoped selector in services-directory.css: ${sel}`);
      if (sel.includes(':focus-visible')) {
        rule.walkDecls('outline', decl => {
          if (decl.value.includes('075FB9') || decl.value.includes('--md-focus')) hasFocusRingColor = true;
        });
      }
    }
    if (rule.selector.includes('.cb-svc-masthead .md-photo-meta')) {
      let wFull = false;
      let mwNone = false;
      rule.walkDecls(d => {
        if (d.prop === 'width' && d.value === '100%') wFull = true;
        if (d.prop === 'max-width' && d.value === 'none') mwNone = true;
      });
      if (wFull && mwNone) hasFullWidthPhotoMeta = true;
    }
    if (rule.selector.includes('.cb-svc-comparison-head p.pub-eyebrow')) {
      let hasColor = false;
      let hasFontSize = false;
      rule.walkDecls(d => {
        if (d.prop === 'color' && d.value.includes('103E8D')) hasColor = true;
        if (d.prop === 'font-size' && d.value.includes('13px')) hasFontSize = true;
      });
      if (hasColor && hasFontSize) hasEyebrowParity = true;
    }
    if (rule.selector.includes('[data-reveal-frame].motion-visible')) {
      rule.walkDecls('overflow', d => {
        if (d.value === 'visible') hasRevealOverflowVisible = true;
      });
    }
    rule.walkDecls(decl => {
      if (decl.important) importantCount++;
    });
  });

  assert.equal(hasReducedMotionHoverReset, true, 'services-directory.css neutralizes hover/focus transforms under prefers-reduced-motion: reduce');
  assert.equal(hasFocusRingColor, true, 'services-directory.css defines Corporate Blue #075FB9 :focus-visible outline');
  assert.equal(hasFullWidthPhotoMeta, true, 'services-directory.css resets .md-photo-meta to full width');
  assert.equal(hasEyebrowParity, true, 'services-directory.css keeps Band 4 .pub-eyebrow 13px Corporate Blue parity');
  assert.equal(hasRevealOverflowVisible, true, 'services-directory.css sets .motion-visible { overflow: visible }');
  assert.equal(importantCount, 0, `services-directory.css uses zero !important declarations (found ${importantCount})`);

  console.log('PASS services-directory-design: 5 locales, 03 Branches, AVIF/WebP hero+cards (minhduc-v6), 560/720px sizes, full-width breadcrumb bar, ARIA table + 8 mobile col labels, CMS draft/published isolation, and 0-!important PostCSS audit verified.');
} finally {
  await rm(tempDir, {recursive: true, force: true});
}
