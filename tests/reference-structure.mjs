import {outputPath} from './pages-paths.mjs';
import {build} from 'esbuild';
import {mkdir, rm, readFile} from 'node:fs/promises';
import {existsSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
import {JSDOM} from 'jsdom';
import postcss from 'postcss';
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {MemoryRouter, Routes, Route} from 'react-router-dom';

// Structural requirements inspected in the supplied reference templates. These
// check real regions/content/controls, but cannot establish pixel equivalence.
const temp = '.reference-structure-test';
await mkdir(temp, {recursive: true});
try {
  await build({stdin: {contents: "export {default as Home} from './src/Home'; export {default as Footer} from './src/Footer'; export {AboutPage,ServicesPage,ServicePage,NewsPage,ArticlePage,EventPage} from './src/InfoPages'; export {JobsPage,CareersPage,JobDetailPage,jobs} from './src/JobsPages'; export {ContactPage} from './src/Contact'; export {EducationPage,EducationDetailPage,educationPrograms} from './src/Education'; export {default as ConsultationPage} from './src/Consultation'; export {LocaleProvider,localeBase} from './src/i18n'; export {loadLocale} from './src/i18n-runtime/catalog';", resolveDir: process.cwd(), sourcefile: 'reference-structure.tsx'}, bundle: true, platform: 'node', format: 'esm', packages: 'external', loader: {'.css': 'empty'}, outfile: `${temp}/bundle.mjs`, logLevel: 'silent'});
  const components = await import(pathToFileURL(`${process.cwd()}/${temp}/bundle.mjs`).href);
  const {LocaleProvider, localeBase, loadLocale, jobs} = components;
  const cases = [['/', '/', 'Home'], ['/about-us', '/about-us', 'AboutPage'], ['/services', '/services', 'ServicesPage'], ...['labor-supply','labor-leasing','recruitment','college-admissions','hr-consulting'].map(slug=>[`/services/${slug}`, '/services/:slug', 'ServicePage']), ['/education','/education','EducationPage'], ...components.educationPrograms.map(program=>[`/education/${program.slug}`,'/education/:slug','EducationDetailPage']), ['/news', '/news', 'NewsPage'], ['/news?page=2', '/news', 'NewsPage'], ['/news/ho-so-xin-viec', '/news/:slug', 'ArticlePage'], ['/events/ngay-hoi-ket-noi-viec-lam', '/events/:slug', 'EventPage'], ['/jobs', '/jobs', 'JobsPage'], ['/careers', '/careers', 'CareersPage'], [`/jobs/${jobs[0].slug}`, '/jobs/:slug', 'JobDetailPage'], ['/contact', '/contact', 'ContactPage'], ['/consultation', '/consultation', 'ConsultationPage']];
  let vietnameseHomeHeadlines;
  for (const locale of ['vi', 'en', 'zh', 'ko', 'ja']) {
    await loadLocale(locale);
    const base = localeBase(locale);
    let homeServiceCards;
    for (const [path, pattern, name] of cases) {
      const html = renderToStaticMarkup(React.createElement(LocaleProvider, {value: locale}, React.createElement(MemoryRouter, {basename: base || '/', initialEntries: [`${base}${path}`]}, React.createElement(Routes, null, React.createElement(Route, {path: pattern, element: React.createElement(components[name])})))));
      const dom = new JSDOM(`<main>${html}</main>`);
      const doc = dom.window.document;
      const label = `${locale} ${path}`;
      assert.equal(doc.querySelectorAll('h1').length, 1, `${label}: one page title`);
      assert.ok(doc.querySelector('h1').textContent.trim());
      for (const image of doc.querySelectorAll('img')) {
        const candidates = [image.getAttribute('src'), ...(image.getAttribute('srcset') || '').split(',').map(value=>value.trim().split(/\s+/)[0])].filter(Boolean);
        for (const url of candidates) if (url.startsWith('/')) assert.ok(existsSync(`public${outputPath(url)}`), `${label}: missing local image ${url}`);
      }
      for (const node of doc.querySelectorAll('a[href],form[action],script[src],iframe[src]')) {
        const url = node.getAttribute('href') || node.getAttribute('action') || node.getAttribute('src') || '';
        assert.doesNotMatch(url, /^(?:https?:)?\/\/(?:www\.)?hr2b\.com|^(?:mailto:)[^\s]*@hr2b\.com/i, `${label}: reference presentation must not restore HR2B service endpoints`);
      }
      const serviceCards = [...doc.querySelectorAll('.service-gallery-card')].map(card => {
        const link = card.querySelector('a');
        const heading = link.querySelector('h3');
        const action = link.querySelector('.service-card-cta');
        const summary = link.querySelector('.service-card-summary');
        const detail = link.querySelector('.service-card-detail');
        assert.equal(link.hasAttribute('aria-labelledby'),false,'single card link uses natural visible content per WCAG 2.5.3');
        assert.ok(action,'the visible CTA belongs to the accessible link name');
        assert.ok(heading,'single card link is named by its service');
        assert.equal(card.querySelectorAll('a').length,1,'a whole card is one tab stop');
        const details=[summary?.textContent, detail?.textContent];
        assert.ok(details.length===2 && details.every(Boolean),'summary and expanded detail are accessible');
        return {href:link.getAttribute('href'),title:heading.textContent,details,
          photo:card.querySelector('.service-card-photo[width][height]').getAttribute('src'),
          icon:card.querySelector('.service-card-icon').className,
          action:action.textContent.trim()};
      });
      if (name==='Home') homeServiceCards=serviceCards;
      if (name==='ServicesPage') {
        const homeFallbackBySlug = {
          'labor-supply': ['/WebMinhDuc/assets/minhduc-v6/svc-card-supply-portrait-1024.webp', '/WebMinhDuc/assets/minhduc-v6/svc-supply-landscape-1200.webp'],
          'labor-leasing': ['/WebMinhDuc/assets/minhduc-v6/svc-card-leasing-portrait-1024.webp', '/WebMinhDuc/assets/minhduc-v6/svc-leasing-campus-1200.webp'],
          'recruitment': ['/WebMinhDuc/assets/minhduc-v6/svc-card-recruit-portrait-1024.webp', '/WebMinhDuc/assets/minhduc-v6/svc-recruit-landscape-1200.webp'],
          'college-admissions': ['/WebMinhDuc/assets/minhduc-v6/svc-card-edu-portrait-1024.webp', '/WebMinhDuc/assets/minhduc-v6/svc-edu-landscape-1200.webp'],
          'hr-consulting': ['/WebMinhDuc/assets/minhduc-v6/svc-card-hrconsult-portrait-1024.webp', '/WebMinhDuc/assets/minhduc-v6/svc-hrconsult-card-1120.webp'],
        };
        const expectedCards = homeServiceCards.filter(card=>card.href!==base+path).map(card => {
          const slug = Object.keys(homeFallbackBySlug).find(key => card.href.endsWith('/services/' + key));
          if (!slug) return card;
          const [expectedHomePhoto, expectedDirectoryPhoto] = homeFallbackBySlug[slug];
          assert.equal(card.photo, expectedHomePhoto, `${label}: homepage ${slug} portrait card uses dedicated portrait asset`);
          return {...card, photo: expectedDirectoryPhoto};
        });
        assert.deepEqual(serviceCards,expectedCards,label+' matches the homepage service cards');
      }
      if (name === 'Home') {
        const sections = [...doc.querySelector('main').children].filter(node => node.tagName === 'SECTION');
        const sequence=sections.map(section=>section.classList[0]);
        assert.deepEqual(sequence,['home-hero','section-home-about','section-home-solution','section-home-partners','home-editorial','home-b2b-contact'],label);
        for (const section of sections.slice(1,6)) assert.ok(section.querySelector('[data-reveal]'), section.className);
        const frames=[...doc.querySelectorAll('[data-reveal-frame]')];
        assert.ok(frames.length > 4, 'stable frames cover the journey');
        for (const frame of frames) {
          assert.equal(frame.children.length, 1, 'each observed frame has one normal-flow animation child');
          assert.ok(frame.firstElementChild.classList.contains('motion-content'));
        }
        assert.equal(doc.querySelectorAll('[data-reveal] [data-reveal]').length, 0, 'nested reveals must not multiply transforms or hide interactive descendants twice');
        assert.ok(doc.querySelector('#about.section-home-about.pub-about.pub-type'));
        assert.ok(doc.querySelector('#about .pub-intro-video-card img[alt=""]'));
        assert.equal(doc.querySelectorAll('#about .home-figure.pub-stat[data-claim="po_confirmed"]').length, 4);
        assert.equal(doc.querySelectorAll('#about .pub-stats-note').length, 0);
        assert.equal(doc.querySelectorAll('.service-gallery-card').length,5);
        assert.ok(doc.querySelector('.section-home-partners .pub-partners-grid'));
        assert.equal(doc.querySelectorAll('.section-home-partners .pub-partner-tile').length,12);
        assert.equal(doc.querySelectorAll('.section-home-partners .pub-partner-tile--logo img').length,12);
        assert.equal(doc.querySelectorAll('.section-home-partners .pub-partner-tile--text').length,2);
        assert.equal(doc.querySelectorAll('.section-home-partners .pub-partners-grid svg').length,0);
        assert.equal(doc.querySelectorAll('.partners-strip').length,0);
        assert.ok(doc.querySelector('#business-contact .pub-contact-panel .contact-form'));
        assert.equal(doc.querySelectorAll('#business-contact .form-mode').length, 0, `${label}: Home Contact has no F01/F02 mode toggle`);
        assert.equal(doc.querySelectorAll('#business-contact .contact-form select[name="service"] option[value]:not([value=""])').length, 6);
        const news=doc.querySelector('.pub-news-grid.home-editorial-layout');
        const enterprise=[...news.querySelectorAll('.pub-news-col--enterprise .pub-news-compact a')];
        const lead=news.querySelector('.pub-news-col--featured .pub-news-overlay-card a');
        const workers=[...news.querySelectorAll('[aria-labelledby="home-news-workers"] ul li .pub-news-compact a')];
        assert.equal(enterprise.length,3,'left column shows 3 compact enterprise stories');
        assert.ok(lead?.querySelector('h4') && lead.querySelector('img'),'center overlay card shows photo and headline');
        assert.equal(workers.length,5,'right column shows 5 worker and guide items');
        assert.equal(news.querySelector('.pub-news-col--enterprise h3 a')?.getAttribute('href'),base+'/news?category=employers#news-listings');
        assert.equal(news.querySelector('#home-news-workers a')?.getAttribute('href'),base+'/news?category=workers#news-listings');
        const storyLinks=[...enterprise,lead,...workers];
        assert.equal(new Set(storyLinks.map(link=>link.getAttribute('href'))).size,9,'nine distinct stories across 3/1/5 layout');
        for (const link of storyLinks) {
          const headline=link.querySelector('h4');
          const date=link.querySelector('time[datetime]');
          assert.ok(headline && headline.compareDocumentPosition(date) & dom.window.Node.DOCUMENT_POSITION_FOLLOWING,'headline comes before its publication date');
          assert.equal(link.hasAttribute('aria-labelledby'),false,'story link uses natural visible content per WCAG 2.5.3');
          assert.equal(link.closest('article').querySelectorAll('a[href]').length,1);
        }
        const titles=storyLinks.map(link=>link.querySelector('h4').textContent.trim());
        if (locale==='vi') vietnameseHomeHeadlines=titles;
        else assert.ok(titles.every((title,index)=>title && title!==vietnameseHomeHeadlines[index]),label+' all home headlines are localized');
        const illustrated=[...news.querySelectorAll('img')];
        assert.equal(illustrated.length,9,'all nine cards display article images');
        assert.ok(new Set(illustrated.map(photo=>photo.getAttribute('src'))).size >= 8,'home editorial showcases distinct article photography');
        for (const photo of illustrated) {
          const link=photo.closest('a');
          assert.ok(link?.getAttribute('href').startsWith(base+'/news/'));
        }
        assert.ok(doc.querySelector('.pub-intro-video-trigger'));
        assert.equal(doc.querySelectorAll('video').length,0,'video element is created only after user clicks intro play trigger');
        const footerHtml = renderToStaticMarkup(React.createElement(LocaleProvider, {value: locale}, React.createElement(MemoryRouter, {basename: base || '/', initialEntries: [`${base}/`]}, React.createElement(components.Footer))));
        const footerDoc = new JSDOM(footerHtml).window.document;
        const footerEl = footerDoc.querySelector('footer.site-footer.reference-footer.pub-footer.pub-type');
        assert.ok(footerEl, `${locale}: compact navy footer classes`);
        assert.ok(footerEl.querySelector('h2')?.textContent.trim(), `${locale}: footer legal h2`);
        assert.equal(footerEl.querySelectorAll('.footer-services a').length, 5, `${locale}: 5 service links`);
        assert.equal(footerEl.querySelectorAll('.footer-offices a').length, 3, `${locale}: 3 office links`);
        assert.ok(footerEl.querySelector('a[href="tel:+84364562868"]'), `${locale}: verified tel link`);
        assert.ok(footerEl.querySelector('a[href$="/privacy-policy"]') && footerEl.querySelector('a[href$="/terms-of-use"]'), `${locale}: legal links`);
      }
      if (name === 'AboutPage') {
        assert.ok(doc.querySelector('#profile h1') && doc.querySelector('#profile h2#about-profile-title'));
        assert.equal(doc.querySelectorAll('#profile .about-hero-stat').length, 4);
        assert.ok(doc.querySelector('#open-letter .about-letter-portrait img[src*="leader-duong-thi-luyen-cutout.webp"]'));
        assert.ok(doc.querySelector('#open-letter .about-letter-signature'));
        assert.equal(doc.querySelectorAll('#history [role="tab"]').length, 4, 'history displays 4 thematic stages');
        assert.equal(doc.querySelectorAll('#history [role="tabpanel"]').length, 1);
        assert.ok(doc.querySelector('#vision-mission .about-vm-panel'));
        assert.equal(doc.querySelectorAll('#core-values .about-value-card').length, 5);
        const leaderImgs = [...doc.querySelectorAll('#leadership .leader-card img')].map(img => img.getAttribute('src') || '');
        assert.equal(leaderImgs.length, 3, 'all 3 cleared leaders preserved');
        assert.ok(leaderImgs.every(src => /\/leader-(?:ha-ngoc-trung|duong-thi-luyen|do-thi-thu)-cutout\.webp$/.test(src)), 'only cleared cutout leader portraits present');
        assert.equal(doc.querySelectorAll('#partners .pub-partner-tile').length, 12);
        assert.equal(doc.querySelectorAll('#achievements .about-cert-card').length, 3);
        assert.equal(doc.querySelectorAll('#achievements .about-cert-card img[src*="/assets/minhduc-v6/cert-"]').length, 3, 'all 3 redacted legal certificate previews rendered');
        assert.equal(doc.querySelectorAll('#achievements .about-cert-view-btn').length, 3, 'all 3 certificate viewer triggers rendered');
        assert.equal(doc.querySelectorAll('button.info-team-card').length, 3, 'leadership cutout cards expose modal triggers');
        for (const id of ['profile','open-letter','history','vision-mission','core-values','leadership','partners','achievements']) assert.ok(doc.getElementById(id), `${label}: preserved anchor ${id}`);
      }
      if (name === 'ServicesPage') {
        assert.equal(doc.querySelector('[role="tablist"]'), null);
        const directory=doc.querySelector('.service-directory');
        assert.equal(directory.querySelectorAll('nav.service-card-grid article > a').length,5,'all services visible in the directory grid');
        assert.equal(doc.querySelector('.service-gallery-track'),null,'the directory has one set of cards');
        assert.ok(doc.querySelector('.md-photo-masthead .md-masthead-figure').compareDocumentPosition(directory) & dom.window.Node.DOCUMENT_POSITION_FOLLOWING,'service grid follows the masthead');
        assert.ok(directory.querySelector('.service-index-actions button') && directory.querySelector('a[href="'+base+'/jobs"]'));
      }
      if (name === 'ServicePage') {
        const recruitment = path.endsWith('/recruitment');
        const consulting = path.endsWith('/hr-consulting');
        const admissions = path.endsWith('/college-admissions');
        const slug = path.split('/').at(-1);
        assert.ok(doc.querySelector('h1'), `${label}: service h1 present`);
        assert.ok(doc.querySelector('.service-overview-actions :is(a,button), .cb-svc-hero-actions :is(a,button), .cb-edu-hero-actions :is(a,button)'), 'opening service hero offers the relevant CTA');
        assert.ok(doc.querySelector('#service-process'), `${label}: process band present`);
        assert.ok(doc.querySelector('.cb-service-pager'), `${label}: bottom service pager present`);
        if (admissions) {
          assert.equal(doc.querySelectorAll('[data-service-layout="college-admissions"] article').length, 2, 'admissions comparison cards');
          assert.equal(doc.querySelectorAll('#service-process .cb-edu-step, #service-process li, #service-process article').length, 4, 'admissions 4-step roadmap');
          for (const form of ['F05','F06']) assert.ok(doc.querySelector(`a[href="${base}/education?form=${form}#dang-ky"]`), `${label}: ${form} admissions link`);
          assert.ok(!doc.querySelector('#business-contact form'), `${label}: admissions does not use inline F01`);
          assert.ok(doc.querySelector('.cb-admissions-coop-form'), `${label}: admissions renders inline F05 cooperation form`);
        } else if (consulting) {
          assert.ok(doc.querySelector('.cb-setup-diagram'), 'hr-consulting renders organizational diagram');
          assert.equal(doc.querySelectorAll('#service-process .cb-setup-step, #service-process li, #service-process article').length, 5, 'hr-consulting 5-step approach');
          assert.equal(doc.querySelectorAll('.cb-setup-packages-grid article').length, 4, 'hr-consulting 4 royal-blue packages');
          assert.equal(doc.querySelectorAll('.cb-setup-proof-card').length, 3, 'hr-consulting 3 factual operational principles');
          const choices = doc.querySelector('#business-contact form select[name="service"]');
          assert.equal(choices?.value, 'Setup tổ chức & phần mềm doanh nghiệp', `${label}: inline F01 retains hr-consulting service`);
        } else {
          assert.equal(doc.querySelectorAll('#service-process [role="tab"], #service-process li, #service-process article').length, 6, `${slug}: 6-step interactive process`);
          assert.equal(doc.querySelectorAll('.cb-benefits-grid article, .cb-svc-benefits-grid article').length, 5, `${slug}: 5 benefit pillars`);
          assert.equal(doc.querySelectorAll('.service-faq button').length, recruitment ? 4 : 6, `${slug}: FAQ accordion count`);
          assert.ok(doc.querySelector('.cb-service-cta-band button'), `${slug}: bottom CTA opens F01 modal`);
          assert.equal(doc.querySelector('form'), null, `${slug}: uses modal CTA instead of duplicated inline form`);
        }
      }
      if (name === 'EducationPage' || name === 'EducationDetailPage') {
        const form = doc.querySelector('#dang-ky form');
        assert.ok(form.querySelector('[name="phone"][required]'));
        const modeButtons=doc.querySelectorAll('.education-form-tabs button');
        assert.equal(modeButtons.length,2);
        if(name === 'EducationPage') {
          assert.equal(doc.querySelectorAll('.education-program-groups > section').length,2);
          assert.equal(new Set([...doc.querySelectorAll('.education-program-groups a')].map(link=>link.href)).size,3);
        } else {
          assert.equal(!!doc.querySelector('.md-masthead-figure'), path.endsWith('/chinh-quy-cong-nghe'), 'only on-campus program details depict campus facilities');
          assert.equal(form.querySelector('[name="program"]').value,path.split('/').at(-1),'deep link selects the program in the form');
          assert.ok(doc.querySelector(`a[href="${base}${path}?form=F06#dang-ky"]`));
        }
      }
      if (name === 'NewsPage' && !path.includes('?')) {
        assert.ok(doc.querySelector('.info-featured-news article'), 'feature presentation remains separate');
        const featureSlides=doc.querySelectorAll('.editorial-feature-slide');
        assert.ok(featureSlides.length>1,'feature is a real rail of unique articles');
        assert.equal(doc.querySelector('.info-featured-news .ed-feature-pause').getAttribute('aria-controls'),'featured-news-track');
        assert.equal(new Set([...featureSlides].map(node=>node.querySelector('a.ed-feature').getAttribute('href'))).size,featureSlides.length);
        assert.ok(doc.querySelector('.editorial-feature-track[tabindex="0"][role="region"]'));
        assert.equal(doc.querySelectorAll('.editorial-feature-slide img[loading="eager"]').length,1,'offscreen feature images do not all fetch eagerly');
        assert.ok(doc.querySelectorAll('.info-news-grid article').length > 1, 'regular article listing remains separate');
        const featureBand=doc.querySelector('.info-featured-news').closest('section');
        const listingBand=doc.querySelector('.info-news-grid').closest('section');
        assert.notEqual(featureBand,listingBand, 'featured and regular articles occupy separate background bands');
        assert.equal(featureBand.parentElement,listingBand.parentElement, 'news bands are siblings');
      }
      if (name === 'NewsPage' && path.includes('?')) {
        assert.ok(!doc.querySelector('.info-news-section'), 'later pages do not leave an empty padded feature band');
        assert.ok(doc.querySelector('.info-news-listing article'));
      }
      if (name === 'CareersPage') {
        for (const id of ['open-positions','position-benefits','cv-requirements','career-contact']) assert.ok(doc.getElementById(id), `${label}: stable career anchor ${id}`);
        assert.ok(doc.querySelector('.careers-page .md-page-masthead h1'));
        assert.equal(doc.querySelectorAll('.career-process-grid .career-step').length,4);
        assert.equal(doc.querySelectorAll('#open-positions .job-card').length,2);
        assert.equal(doc.querySelectorAll('#open-positions .career-companion-card').length,1);
        assert.ok(doc.querySelector('#position-benefits .jobs-event-photo'));
        assert.ok(doc.querySelector('#career-contact form'));
      }
      if (name === 'ConsultationPage') {
        assert.ok(doc.querySelector('.consultation-page .md-page-masthead h1'));
        assert.ok(doc.querySelector('form.consultation-choose input[type="date"]#consultation-date'));
        assert.equal(doc.querySelectorAll('input[type="radio"][name="consultation-time"]').length,4);
        assert.ok(doc.querySelector('.md-masthead-description').textContent.trim(), 'mock booking status is disclosed before interaction');
        assert.equal(doc.querySelectorAll('iframe,form[action]').length,0,'no external booking integration is silently enabled');
      }
      if (name === 'JobDetailPage') {
        assert.equal(doc.querySelector('.page-banner-main,.page-hero'), null, 'job detail uses architectural card banner without duplicate page-hero');
        assert.ok(doc.querySelector('.job-detail-card'));
        assert.ok(doc.querySelector('.job-detail-intro h1'));
        assert.ok(doc.querySelector('.job-detail-body'));
        assert.ok(doc.querySelector('.job-apply-button,.job-closed'));
        assert.ok(doc.querySelector('.job-inline-apply form'));
      }
      if (name === 'ArticlePage') {
        assert.ok(!doc.querySelector('.page-banner-main,.page-hero'), 'article detail starts with its heading, without an extra image banner');
        assert.ok(doc.querySelector('.info-article h1'));
        assert.equal(doc.querySelectorAll('.info-related-news').length,1,'one related reading region');
        assert.ok(doc.querySelector('.info-related-news article'), 'related articles occupy their dedicated region');
        assert.ok(doc.querySelector('.editorial-related-aside .editorial-related-item img'),'source sidebar includes actual related thumbnails');
        assert.equal(doc.querySelector('.editorial-related-aside a[href$="/contact"]'),null,'article sidebar does not restore the old unsourced contact card');
      }
      if (name === 'EventPage') {
        assert.ok(doc.querySelector('.page-banner-main h1'), 'event retains its image banner');
        const links = [...doc.querySelectorAll('.info-event-nav a')];
        assert.deepEqual(links.map(link=>link.getAttribute('href')), ['#overview','#schedule','#location','#gallery','#other-events']);
        assert.equal(links[0].textContent, {vi:'Tổng quan',en:'Overview',zh:'概览',ko:'개요',ja:'概要'}[locale]);
        assert.ok(links.every(link=>doc.getElementById(link.getAttribute('href').slice(1))), 'all event section links resolve');
      }
      if (name === 'ContactPage') {
        assert.ok(doc.querySelector('.contact-page-v18 .md-page-masthead h1'));
        assert.equal(doc.querySelectorAll('.contact-office').length, 3);
        assert.equal(doc.querySelectorAll('article.contact-office').length, 3);
        assert.ok(doc.querySelector('#contact-map iframe[title]'),'the map is labelled and accompanies the persistent office directions');
        assert.ok(doc.querySelector('form.contact-form'));
        assert.ok(doc.getElementById('consultation'));
      }
      dom.window.close();
    }
  }
  const gallery = postcss.parse(await readFile('src/service-showcase.css','utf8'));
  const responsiveWidths=[];
  gallery.walkRules('.service-gallery-track',rule=>rule.walkDecls('grid-auto-columns',decl=>responsiveWidths.push(decl.value)));
  assert.deepEqual(responsiveWidths,['calc((100% - 2 * var(--card-gap)) / 3)','calc((100% - var(--card-gap)) / 2)','100%'],'three desktop services, two on a tablet, one on a phone');
  let narrowCardsUseContentHeight=false;
  gallery.walkAtRules('media',rule=>{
    if (rule.params!=='(max-width:350px)') return;
    rule.walkRules('.service-gallery-card > a',card=>card.walkDecls('aspect-ratio',decl=>{
      narrowCardsUseContentHeight ||= decl.value==='auto';
    }));
  });
  assert.ok(narrowCardsUseContentHeight,'at 320px the card height follows its text and CTA');
  gallery.walkRules('.service-gallery-card > a',rule=>rule.walkDecls(decl=>{
    assert.ok(!['height','max-height','block-size','max-block-size','overflow'].includes(decl.prop),'content can grow, only the photo is cropped');
  }));
  const serviceCss=postcss.parse(await readFile('src/pages/info/services-reference.css','utf8'));
  serviceCss.walkRules(rule=>{
    for(const selector of rule.selectors){
      assert.notEqual(selector,'.md-ref-service-highlights>div','the observed outer frame must not form a three-column grid around its sole child');
      assert.ok(!['.md-ref-detail-intro>div','.md-ref-service-intro-row>div'].includes(selector),'intro frame wrappers must not inherit the old image/copy padding');
    }
  });
  const aboutCss=postcss.parse(await readFile('src/pages/info/about-reference.css','utf8'));
  let reducedTimeline=false;
  aboutCss.walkAtRules('media',rule=>{if(rule.params.replace(/\s+/g,'').includes('prefers-reduced-motion:reduce')) rule.walkRules(r=>{
    if(r.selectors.includes('.about-page .about-timeline-ring')) r.walkDecls('transition',d=>{if(d.value==='none') reducedTimeline=true;});
  });});
  assert.ok(reducedTimeline,'timeline medallions become static when reduced motion is requested');
  const dom = new JSDOM('<div id="root"></div>', {url:'https://example.test/news', pretendToBeVisual:true});
  for (const key of ['window','document','navigator','HTMLElement','Element','Node','Event','MutationObserver']) Object.defineProperty(globalThis,key,{configurable:true,value:dom.window[key]});
  dom.window.matchMedia=()=>({matches:true,addEventListener(){},removeEventListener(){}});
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  const {createRoot} = await import('react-dom/client');
  const root = createRoot(document.getElementById('root'));
  try {
    await React.act(()=>root.render(React.createElement(LocaleProvider,{value:'vi'},React.createElement(MemoryRouter,{initialEntries:['/news']},React.createElement(components.NewsPage)))));
    const track = document.querySelector('.editorial-feature-track');
    assert.equal(track.getAttribute('tabindex'),'-1','static reduced-motion layout does not add a tab stop');
    assert.ok([...track.children].every(child => !child.hasAttribute('inert')),'all featured articles are reachable without movement');
    assert.equal(document.querySelector('.ed-feature-pause').hidden,true);
    assert.ok(document.querySelectorAll('.info-news-grid h2').length > 0);
  } finally { await React.act(()=>root.unmount()); dom.window.close(); }
  console.log('PASS independent reference structures: page families × five locales, five service variants, news pagination, spanning values, scheduling and career composition; no HR2B endpoints');
} finally {
  await rm(temp, {recursive: true, force: true});
}
