import assert from 'node:assert/strict';
import {build} from 'esbuild';
import {existsSync} from 'node:fs';
import {mkdtemp, readdir, rm} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
import {JSDOM} from 'jsdom';

const dir = await mkdtemp('.rev-v6-contracts-');
try {
  await build({
    stdin: {
      contents: `
        export {default as HomeHero} from './src/HomeHero';
        export {HomeContact} from './src/HomeContact';
        export {ServiceDirectory, ServiceCards} from './src/ServiceShowcase';
        export {JobsPage, JobDetailPage, CareersPage, jobs} from './src/JobsPages';
        export {EducationPage} from './src/Education';
        export {ServicePage, ServicesPage} from './src/pages/info/ServicesPages';
        export {AboutPage} from './src/pages/info/AboutPage';
        export {ArticlePage, NewsPage, EventsPage} from './src/EditorialPages';
        export {ContactPage} from './src/Contact';
        export {LocaleProvider} from './src/i18n';
        export {loadLocale} from './src/i18n-runtime/catalog';
        export * from './src/demo-submissions';
      `,
      resolveDir: process.cwd(),
      sourcefile: 'rev-v6-entry.tsx',
    },
    bundle: true,
    platform: 'node',
    format: 'esm',
    outfile: `${dir}/bundle.mjs`,
    packages: 'external',
    loader: {'.css': 'empty'},
    logLevel: 'silent',
  });

  const dom = new JSDOM('<div id="root"></div>', {url: 'https://fixture.invalid/', pretendToBeVisual: true});
  const w = dom.window;
  for (const key of ['window', 'document', 'navigator', 'HTMLElement', 'Element', 'Node', 'Event', 'KeyboardEvent', 'MutationObserver', 'FormData', 'localStorage', 'requestAnimationFrame', 'cancelAnimationFrame']) {
    Object.defineProperty(globalThis, key, {value: w[key], configurable: true});
  }
  w.matchMedia = () => ({matches: true, addEventListener() {}, removeEventListener() {}});
  w.HTMLElement.prototype.scrollIntoView = () => {};
  w.scrollTo = () => {};
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;

  const React = await import('react');
  const {act} = React;
  const {createRoot} = await import('react-dom/client');
  const {MemoryRouter, Routes, Route} = await import('react-router-dom');
  const mod = await import(pathToFileURL(`${process.cwd()}/${dir}/bundle.mjs`).href);
  const root = createRoot(document.getElementById('root'));
  let renderSeq = 0;

  const settle = () => act(() => new Promise(resolve => setTimeout(resolve, 25)));
  const q = (sel, scope = document) => {
    const el = scope.querySelector(sel);
    assert.ok(el, `Missing selector: ${sel}`);
    return el;
  };
  const click = async el => act(() => { el.click(); });
  const setVal = async (node, value) => act(() => {
    const proto = node.tagName === 'SELECT'
      ? w.HTMLSelectElement.prototype
      : node.tagName === 'TEXTAREA'
        ? w.HTMLTextAreaElement.prototype
        : w.HTMLInputElement.prototype;
    Object.getOwnPropertyDescriptor(proto, 'value').set.call(node, value);
    node.dispatchEvent(new Event('input', {bubbles: true}));
    node.dispatchEvent(new Event('change', {bubbles: true}));
  });
  const submit = async (form, repeat = 1) => {
    await act(() => {
      for (let i = 0; i < repeat; i++) {
        form.dispatchEvent(new Event('submit', {bubbles: true, cancelable: true}));
      }
    });
    await settle();
  };
  async function renderRoute(path, pattern, Component, locale = 'vi') {
    await mod.loadLocale(locale);
    await act(() => root.render(
      React.createElement(mod.LocaleProvider, {value: locale},
        React.createElement(MemoryRouter, {key: ++renderSeq, initialEntries: [path]},
          React.createElement(Routes, null,
            React.createElement(Route, {path: pattern, element: React.createElement(Component)}),
            React.createElement(Route, {path: '*', element: React.createElement('div')}),
          ),
        ),
      ),
    ));
    await settle();
  }

  // REV-01 & REV-07: JobDetailPage inline position switching updates linkId, F03/F04 & CV field + modal unmount isolation
  mod.resetDemoSubmissions();
  await renderRoute('/jobs/cong-nhan-lap-rap-bac-ninh', '/jobs/:slug', mod.JobDetailPage);
  const inlinePos = q('.job-inline-application [name="position"]');
  assert.equal(inlinePos.value, 'MD001');
  assert.equal(document.querySelector('.job-inline-application [name="cv"]'), null);
  await setVal(inlinePos, 'MD007');
  assert.ok(q('.job-inline-application [name="cv"]'), 'switching inline position to internal role reveals CV uploader');
  await setVal(q('.job-inline-application [name="name"]'), 'Ứng viên REV01');
  await setVal(q('.job-inline-application [name="phone"]'), '0912345678');
  await submit(q('.job-inline-application'), 3);
  assert.equal(mod.getDemoSubmissions().length, 1, 'REV-07: rapid double submit creates one record');
  const r01 = mod.getDemoSubmissions().at(-1);
  assert.equal(r01.type, 'F04');
  assert.equal(r01.linkId, 'MD007');
  assert.equal(document.activeElement, q('.job-inline-success h3'));

  // Modal opens cleanly and unmounts inline card to avoid [name] collisions
  await click(q('.job-apply-button'));
  assert.equal(document.querySelector('.job-inline-application'), null, 'inline form unmounts while ApplicationDialog modal is open');

  // REV-02 & REV-07: CareersPage unsolicited 'CAREER-OPEN' option must NOT fall back to openPositions[0].id
  mod.resetDemoSubmissions();
  await renderRoute('/careers', '/careers', mod.CareersPage);
  const careerSel = q('.career-inline-form [name="position"]');
  await setVal(careerSel, 'CAREER-OPEN');
  await setVal(q('.career-inline-form [name="name"]'), 'Ứng viên REV02');
  await setVal(q('.career-inline-form [name="phone"]'), '0912345678');
  await submit(q('.career-inline-form'), 3);
  assert.equal(mod.getDemoSubmissions().length, 1);
  assert.equal(mod.getDemoSubmissions().at(-1).type, 'F04');
  assert.equal(mod.getDemoSubmissions().at(-1).linkId, 'CAREER-OPEN');

  // REV-03: Education companion track cards update visible select='other' and prefill track note
  await renderRoute('/education', '/education', mod.EducationPage);
  const tiles = [...document.querySelectorAll('.education-program-tile')];
  assert.ok(tiles.length >= 2);
  await click(tiles[0]);
  assert.equal(q('.education-form-card [name="program"]').value, 'other');
  assert.ok(q('.education-form-card [name="question"]').value.includes('Ngôn ngữ & Giao tiếp doanh nghiệp'));
  await click(tiles[1]);
  assert.equal(q('.education-form-card [name="program"]').value, 'other');
  assert.ok(q('.education-form-card [name="question"]').value.includes('Kỹ thuật điện'));

  // REV-04: JobsPage 'Công ty' sidebar tab renders grouped company cards inside real role="tabpanel"
  await renderRoute('/jobs', '/jobs', mod.JobsPage);
  assert.equal(q('#jobs-tab-jobs').getAttribute('aria-selected'), 'true');
  assert.ok(q('#jobs-panel .jobs-grid'));
  await click(q('#jobs-tab-company'));
  assert.equal(q('#jobs-tab-company').getAttribute('aria-selected'), 'true');
  assert.equal(q('#jobs-panel').getAttribute('aria-labelledby'), 'jobs-tab-company');
  assert.ok(document.querySelectorAll('#jobs-panel .jobs-company-card').length >= 3);
  await click(q('.jobs-company-filter-btn'));
  assert.equal(q('#jobs-tab-jobs').getAttribute('aria-selected'), 'true');
  assert.ok(q('#jobs-panel .jobs-grid .job-card'));

  // REV-05 & REV-07: CompactSetupContact shared F01 contract + duplicate submit guard
  mod.resetDemoSubmissions();
  await renderRoute('/services/hr-consulting', '/services/:slug', mod.ServicePage);
  const setupForm = q('#business-contact form.cb-setup-compact-form');
  await submit(setupForm);
  assert.equal(document.activeElement, q('#business-contact [name="name"]'));
  assert.equal(setupForm.querySelectorAll('[aria-invalid="true"]').length, 4, 'requires name, phone, location, notes');
  await setVal(q('[name="email"]', setupForm), 'not-an-email');
  await submit(setupForm);
  assert.equal(q('[name="email"]', setupForm).getAttribute('aria-invalid'), 'true');
  await setVal(q('[name="email"]', setupForm), '');
  assert.equal(q('[name="email"]', setupForm).getAttribute('aria-invalid'), 'false', 'live recheckField clears corrected optional email');
  await setVal(q('[name="name"]', setupForm), 'Doanh nghiệp REV05');
  await setVal(q('[name="phone"]', setupForm), '0912345678');
  await setVal(q('[name="location"]', setupForm), 'Bắc Ninh');
  await setVal(q('[name="notes"]', setupForm), 'Khảo sát chuẩn hóa nhân sự');
  await submit(setupForm, 4);
  assert.equal(mod.getDemoSubmissions().length, 1);
  const r05 = mod.getDemoSubmissions().at(-1);
  assert.equal(r05.type, 'F01');
  assert.equal(r05.fields.location, 'Bắc Ninh');
  assert.equal(r05.fields.service, 'Setup tổ chức & phần mềm doanh nghiệp');
  assert.equal(document.activeElement, q('#business-contact .form-success h3'));
  assert.ok(q('#business-contact .form-success a').getAttribute('href').includes('type=F01'));

  // POST-01: BusinessSetupDiagram renders 5 stacked isometric discs & 5 horizontal connectors
  assert.equal(document.querySelectorAll('.cb-setup-diagram .cb-setup-pillar-card').length, 5);
  assert.equal(document.querySelectorAll('.cb-setup-hub-svg .cb-setup-connectors line').length, 5, 'POST-01: 5 horizontal connectors present');

  // REV-06 & REV-07 & POST-03: AdmissionsCoopBand distinguishes student F05 vs institutional partnership F01
  mod.resetDemoSubmissions();
  await renderRoute('/services/college-admissions', '/services/:slug', mod.ServicePage);
  const coopForm = q('.cb-admissions-coop-form');
  await setVal(q('[name="name"]', coopForm), 'Học viên REV06');
  await setVal(q('[name="phone"]', coopForm), '0912345678');
  await submit(coopForm, 2);
  assert.equal(mod.getDemoSubmissions().length, 1);
  const f05Sub = mod.getDemoSubmissions().at(-1);
  assert.equal(f05Sub.type, 'F05');
  assert.equal(f05Sub.linkId, '—', 'POST-03: general admissions inquiry does not hardcode a program slug');
  assert.equal(f05Sub.fields.program, '');
  await click(q('.cb-admissions-coop-card .cb-edu-outline-btn'));
  await setVal(q('[name="track"]', q('.cb-admissions-coop-form')), 'Liên kết tuyển sinh doanh nghiệp');
  assert.ok(q('.cb-admissions-coop-form [name="location"][required]'), 'partnership switches to F01 required location & notes');
  await submit(q('.cb-admissions-coop-form'));
  assert.equal(mod.getDemoSubmissions().length, 1, 'missing required partnership fields blocked');
  await setVal(q('.cb-admissions-coop-form [name="name"]'), 'Trường đối tác REV06');
  await setVal(q('.cb-admissions-coop-form [name="phone"]'), '0912345678');
  await setVal(q('.cb-admissions-coop-form [name="location"]'), 'Bắc Giang');
  await setVal(q('.cb-admissions-coop-form [name="notes"]'), 'Liên kết tuyển sinh đầu ra');
  await submit(q('.cb-admissions-coop-form'), 3);
  assert.equal(mod.getDemoSubmissions().length, 2);
  assert.equal(mod.getDemoSubmissions().at(-1).type, 'F01');
  assert.equal(mod.getDemoSubmissions().at(-1).linkId, 'college-admissions');

  // REV-12 & REV-13 & POST-02: AboutPage ARIA timeline keyboard & Canva P2b institutional signoff + legal docs across 5 locales
  for (const locale of ['vi', 'en', 'zh', 'ko', 'ja']) {
    await renderRoute('/about-us', '/about-us', mod.AboutPage, locale);
    const sig = q('#open-letter .about-letter-signature').textContent;
    if (locale === 'vi') {
      assert.ok(sig.includes('Công ty TNHH Nhân lực Minh Đức Vina'));
      assert.equal(sig.includes('Ông Hà Ngọc Trung'), false, 'POST-02: Open Letter uses institutional close without mismatched executive attribution');
    } else {
      assert.ok(sig.trim().length > 10 && !sig.includes('Công ty TNHH Nhân lực Minh Đức Vina'), `${locale}: translated signature present`);
    }
    assert.ok(q('#open-letter img[src*="leader-duong-thi-luyen-cutout.webp"]'));
    assert.equal(document.querySelectorAll('#achievements .about-cert-card img[src*="cert-"]').length, 3);
  }
  await renderRoute('/about-us', '/about-us', mod.AboutPage, 'vi');
  const panel = q('#history-panel');
  assert.equal(panel.hasAttribute('hidden'), false, 'REV-12: active tabpanel must never be hidden at rest');
  assert.ok(panel.classList.contains('is-compact'));
  const tab0 = q('#history-tab-0');
  tab0.focus();
  await act(() => { tab0.dispatchEvent(new KeyboardEvent('keydown', {key: 'ArrowRight', bubbles: true})); });
  assert.equal(q('#history-tab-1').getAttribute('aria-selected'), 'true');
  assert.equal(document.activeElement, q('#history-tab-1'));
  assert.ok(q('#history-panel').classList.contains('is-expanded'));
  await act(() => { q('#history-panel').dispatchEvent(new KeyboardEvent('keydown', {key: 'Escape', bubbles: true})); });
  assert.ok(q('#history-panel').classList.contains('is-compact'));
  assert.equal(document.activeElement, q('#history-tab-1'));

  // ArticlePage Canva P14 consultation card + F01 duplicate guard + TOC disclosure
  mod.resetDemoSubmissions();
  await renderRoute('/news/ho-so-xin-viec', '/news/:slug', mod.ArticlePage);
  assert.equal(q('.ed-toc details').open, false);
  assert.equal(document.querySelectorAll('.ed-reader-consult a').length, 0);
  const rcForm = q('.ed-reader-consult-form');
  await setVal(q('[name="name"]', rcForm), 'Độc giả mẫu');
  await setVal(q('[name="phone"]', rcForm), '0912345678');
  await setVal(q('[name="location"]', rcForm), 'Bắc Ninh');
  await setVal(q('[name="notes"]', rcForm), 'Tư vấn nhân sự nhà máy');
  await submit(rcForm, 3);
  assert.equal(mod.getDemoSubmissions().length, 1);
  assert.equal(mod.getDemoSubmissions().at(-1).type, 'F01');
  assert.equal(document.activeElement, q('.ed-reader-consult-success h3'));

  // Withheld legacy photo purge check on NewsPage & editorial dataset
  await renderRoute('/news', '/news', mod.NewsPage);
  assert.equal(document.documentElement.innerHTML.includes('team-flag-salute.webp'), false, 'Withheld legacy photo must not render on /news');
  assert.ok(q('.cb-arch-backdrop[data-arch-variant="hq-front"] img[src*="hq-front-banner-"]'), '/news uses D04 hq-front banner');

  // Batch 01 + Batch 02 + Batch 03 route-specific visual asset separation & accepted slot contracts
  const assertNoForbiddenAssets = html => {
    for (const bad of [
      'team-flag-salute',
      '1200x1500',
      'landscape-architecture-alternate',
      'svc-recruit-wide-1600',
      'D02',
      'D03',
      'D06',
      'D08',
      'MDV-HOME-CONTACT-BG-001',
      'MDV-SVC-ADMISSIONS-WIDE-001',
      'MDV-SVC-CARD-RECRUIT-001',
      'MDV-SVC-CARD-EDU-001',
      'MDV-SVC-CARD-SUPPLY-001',
      'MDV-SVC-CARD-HRCONSULT-001',
      'MDV-SVC-CARD-LEASING-001',
      'leader-hoang-van-truong',
    ]) {
      assert.equal(html.includes(bad), false, `Forbidden asset string "${bad}" must never appear in rendered DOM`);
    }
  };

  await renderRoute('/', '/', () => React.createElement(React.Fragment, null, React.createElement(mod.HomeHero), React.createElement(mod.ServiceCards, {variant: 'home'}), React.createElement(mod.HomeContact)));
  assert.ok(q('.pub-hero-photo[src*="home-hero-1376.webp"]'), 'Homepage Hero uses D07 home-hero');
  assert.equal(document.querySelectorAll('.pub-hero-bg img[src*="hero-arch"]').length, 0, 'Homepage Hero does not fall back to shared hero-arch');
  assert.ok(q('.pub-contact-backdrop[src*="home-contact-bg-1024.webp"]'), 'Homepage Contact uses dedicated home-contact-bg');
  assert.equal(document.querySelectorAll('.pub-contact-media img[src*="industrial-campus"]').length, 0, 'Homepage Contact is decoupled from industrial-campus');
  assert.ok(q('.pub-solution-card[data-service-slug="labor-supply"] img[src*="svc-card-supply-portrait-1024.webp"]'), 'Homepage labor-supply card uses dedicated portrait asset');
  assert.ok(q('.pub-solution-card[data-service-slug="labor-leasing"] img[src*="svc-card-leasing-portrait-1024.webp"]'), 'Homepage labor-leasing card uses validated Batch 03 branded portrait asset');
  assert.ok(q('.pub-solution-card[data-service-slug="recruitment"] img[src*="svc-card-recruit-portrait-1024.webp"]'), 'Homepage recruitment card preserves Batch 01 AI01 portrait');
  assert.ok(q('.pub-solution-card[data-service-slug="college-admissions"] img[src*="svc-card-edu-portrait-1024.webp"]'), 'Homepage college-admissions card uses dedicated edu portrait asset');
  assert.ok(q('.pub-solution-card[data-service-slug="hr-consulting"] img[src*="svc-card-hrconsult-portrait-1024.webp"]'), 'Homepage hr-consulting card uses dedicated hrconsult portrait asset');
  assertNoForbiddenAssets(document.documentElement.innerHTML);

  await renderRoute('/services', '/services', () => React.createElement(mod.ServiceDirectory, {variant: 'default'}));
  const defaultImgs = [...document.querySelectorAll('.service-card-photo')].map(img => img.getAttribute('src') || '').join(' ');
  assert.ok(defaultImgs.includes('editorial/business-team.webp'), 'Legacy ServiceDirectory preserves landscape editorial/business-team.webp');
  assert.ok(defaultImgs.includes('minhduc-v18/field-team.webp'), 'Legacy ServiceDirectory preserves authentic field-team.webp');
  assert.equal(defaultImgs.includes('svc-card-'), false, 'Legacy ServiceDirectory does not use homepage portrait cards');
  assertNoForbiddenAssets(document.documentElement.innerHTML);

  await renderRoute('/services', '/services', mod.ServicesPage);
  const directoryImgs = [...document.querySelectorAll('.cb-svc-card .service-card-photo')].map(img => img.getAttribute('src') || '').join(' ');
  for (const stem of ['svc-supply-landscape-1200.webp', 'svc-leasing-campus-1200.webp', 'svc-recruit-landscape-1200.webp', 'svc-edu-landscape-1200.webp', 'svc-hrconsult-card-1120.webp']) {
    assert.ok(directoryImgs.includes(stem), `ServicesPage directory card renders ${stem}`);
  }
  assert.equal(directoryImgs.includes('svc-card-'), false, 'ServicesPage directory cards never leak homepage portrait cards');
  assertNoForbiddenAssets(document.documentElement.innerHTML);

  await renderRoute('/services/recruitment', '/services/:slug', mod.ServicePage);
  assert.ok(q('.cb-svc-hero-figure img[src*="minhduc-working-60s"]'), '/services/recruitment preserves authentic hero documentary photography');
  assert.ok(q('.cb-capabilities-media img[src*="svc-recruit-wide-1200.webp"]'), '/services/recruitment capabilities uses slot-measured 4:3 svc-recruit-wide');
  assert.ok(q('.cb-arch-backdrop[data-arch-variant="hero"] img[src*="hero-arch-"]'), '/services/recruitment keeps shared hero-arch backdrop');
  assertNoForbiddenAssets(document.documentElement.innerHTML);

  await renderRoute('/services/college-admissions', '/services/:slug', mod.ServicePage);
  assert.ok(q('.cb-svc-hero-figure img[src*="svc-edu-landscape-1200.webp"]'), '/services/college-admissions hero uses Batch 03 branded svc-edu-landscape');
  assert.ok(q('.cb-admissions-frame-media img[src*="admissions-wide-1600.webp"]'), '/services/college-admissions partnership banner uses admissions-wide');
  assertNoForbiddenAssets(document.documentElement.innerHTML);

  await renderRoute('/services/labor-supply', '/services/:slug', mod.ServicePage);
  assert.ok(q('.cb-svc-hero-figure img[src*="svc-supply-landscape-1200.webp"]'), '/services/labor-supply hero uses Batch 03 cleaned svc-supply-landscape');
  assert.ok(q('.cb-arch-backdrop[data-arch-variant="hero"] img[src*="hero-arch-"]'), '/services/labor-supply keeps shared hero-arch backdrop');

  await renderRoute('/services/hr-consulting', '/services/:slug', mod.ServicePage);
  assert.ok(q('.cb-arch-backdrop[data-arch-variant="reception"] img[src*="about-reception-"]'), '/services/hr-consulting uses D01 reception backdrop');
  assert.equal(document.documentElement.innerHTML.includes('svc-hrconsult-card'), false, '/services/hr-consulting keeps 1120w card crop restricted to small /services card slot');

  await renderRoute('/careers', '/careers', mod.CareersPage);
  assert.ok(q('.cb-arch-backdrop[data-arch-variant="hq-front"] img[src*="hq-front-banner-"]'), '/careers uses D04 hq-front banner');

  await renderRoute('/jobs/cong-nhan-lap-rap-bac-ninh', '/jobs/:slug', mod.JobDetailPage);
  assert.ok(q('.jobs-detail-hero .cb-arch-backdrop[data-arch-variant="hq-front"][data-arch-scrim="clean"] img[src*="hq-front-banner-"]'), '/jobs/:slug uses D04 hq-front with clean scrim');

  await renderRoute('/jobs', '/jobs', mod.JobsPage);
  assert.equal(document.documentElement.innerHTML.includes('hq-front-banner'), false, '/jobs directory keeps shared hero-arch instead of D04');

  await renderRoute('/education', '/education', mod.EducationPage);
  assert.ok(q('.education-arch-banner .cb-arch-backdrop[data-arch-variant="edu-facade"][data-arch-scrim="clean"] img[src*="edu-facade-banner-"]'), '/education masthead uses D05 edu-facade banner with clean scrim');
  assert.ok(q('.education-directory-photo img[src*="edu-facade-intro-1024.webp"]'), '/education intro uses D05 16:10 cropped intro image');
  assert.ok(q('[data-program="tu-xa-quan-tri"] img[src*="svc-recruit-wide-1200.webp"]'), '/education distance business card uses 4:3 svc-recruit-wide (6:5 safe)');

  await renderRoute('/about-us', '/about-us', mod.AboutPage);
  assert.ok(q('.about-profile-photo[src*="about-reception-1376.webp"]'), '/about-us#profile uses D01 reception backdrop');
  assert.ok(q('.about-vm-photo--vision img[src*="svc-recruit-wide-1200.webp"]'), '/about-us Vision card uses slot-measured svc-recruit-wide');
  assertNoForbiddenAssets(document.documentElement.innerHTML);

  assert.ok(existsSync('public/assets/minhduc-v6/hero-arch-1376.webp') && existsSync('public/assets/minhduc-v6/about-hero-1376.webp') && existsSync('public/assets/editorial/business-team.webp') && existsSync('public/assets/minhduc-v18/field-team.webp'), 'shared hero-arch, about-hero, editorial/business-team, and field-team preserved on disk');
  const v6Files = await readdir('public/assets/minhduc-v6');
  assert.equal(v6Files.some(f => /1200x1500|landscape-architecture-alternate|svc-recruit-wide-1600|D0[1-8]|MDV-SVC-CARD-RECRUIT/i.test(f)), false, 'no upscaled, rejected, or raw private filenames in public/assets/minhduc-v6');

  // Wave A HOTFIX-02 / HOTFIX-03 / HOTFIX-04 contracts
  await renderRoute('/events', '/events', mod.EventsPage);
  assert.equal(document.querySelectorAll('.ed-event-line').length, 0, 'HOTFIX-02: /events removes legacy event schedule');
  assert.ok(q('.ed-events .ed-news-hero') && document.querySelectorAll('.ed-events .ed-archive-row').length === 5, 'HOTFIX-02: /events uses editorial archive with 5 company activity articles');
  await renderRoute('/contact', '/contact', mod.ContactPage);
  assert.equal(document.querySelectorAll('.contact-reference-form .form-mode').length, 0, 'HOTFIX-03: /contact removes default F01/F02 mode tabs');
  assert.ok(q('#consultation [name="company"]') && q('#consultation [name="service"]'), 'HOTFIX-03: /contact uses unified 6-service general form');
  assert.equal(q('#consultation [name="service"]').querySelectorAll('option[value]:not([value=""])').length, 6);
  mod.resetDemoSubmissions();
  await setVal(q('#consultation [name="name"]'), 'Doanh nghiep Contact');
  await setVal(q('#consultation [name="phone"]'), '0912345678');
  await setVal(q('#consultation [name="service"]'), 'labor-supply');
  await submit(q('#consultation form.contact-general-form'), 2);
  assert.equal(mod.getDemoSubmissions().length, 1);
  assert.equal(mod.getDemoSubmissions().at(-1).source, '/contact', 'HOTFIX-03: /contact records distinct source telemetry');
  await renderRoute('/contact?form=F01', '/contact', mod.ContactPage);
  assert.ok(q('#consultation [name="location"][required]') && q('#consultation [name="notes"][required]'), 'HOTFIX-03: /contact?form=F01 preserves F01 form');
  await renderRoute('/careers', '/careers', mod.CareersPage);
  assert.equal(document.querySelectorAll('#open-positions .job-corner-ribbon').length, 0, 'HOTFIX-04: internal cards omit urgent red ribbon');
  assert.ok(document.querySelectorAll('#open-positions .job-internal-status').length >= 1, 'HOTFIX-04: internal cards render authentic internal status pill');
  assert.ok(document.querySelectorAll('#open-positions .job-card-emblem--internal').length >= 1, 'HOTFIX-04: internal cards render corporate emblem');

  await act(() => root.unmount());
  w.close();
  console.log('PASS REV-V6-CONTRACTS: REV-01..REV-07, REV-12, REV-13, modal isolation, Canva P14 consultation card & Batch 01 + Batch 02 + Batch 03 route-asset separation verified');
} finally {
  await rm(dir, {recursive: true, force: true});
}
