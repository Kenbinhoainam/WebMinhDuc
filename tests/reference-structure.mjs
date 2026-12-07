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
      if (name==='ServicesPage' || name==='AboutPage' || name==='ServicePage') {
        assert.deepEqual(serviceCards,homeServiceCards.filter(card=>card.href!==base+path),label+' matches the homepage service cards');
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
        assert.equal(doc.querySelector('#business-contact .form-mode button:first-child')?.getAttribute('data-contact-mode'), 'F02');
        assert.equal(doc.querySelector('#business-contact .form-mode button:first-child')?.getAttribute('aria-pressed'), 'true');
        const news=doc.querySelector('.pub-news-grid.home-editorial-layout');
        const enterprise=[...news.querySelectorAll('.pub-news-col--enterprise .pub-news-compact a')];
        const lead=news.querySelector('.pub-news-col--featured .pub-news-overlay-card a');
        const workers=[...news.querySelectorAll('[aria-labelledby="home-news-workers"] ul li .pub-news-compact a')];
        assert.equal(enterprise.length,2,'left column shows 2 compact enterprise stories');
        assert.ok(lead?.querySelector('h4') && lead.querySelector('img'),'center overlay card shows photo and headline');
        assert.equal(workers.length,4,'right column shows 4 worker and guide items');
        assert.equal(news.querySelector('.pub-news-col--enterprise h3 a')?.getAttribute('href'),base+'/news?category=employers#news-listings');
        assert.equal(news.querySelector('#home-news-workers a')?.getAttribute('href'),base+'/news?category=workers#news-listings');
        const storyLinks=[...enterprise,lead,...workers];
        assert.equal(new Set(storyLinks.map(link=>link.getAttribute('href'))).size,7,'seven distinct stories across 3/6/3 columns');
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
        assert.equal(illustrated.length,7,'all seven cards display distinct article images');
        assert.equal(new Set(illustrated.map(photo=>photo.getAttribute('src'))).size,7,'each picture belongs to a distinct story');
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
        assert.ok(doc.querySelector('#open-letter .about-letter-portrait img[src*="leader-duong-thi-luyen.webp"]'));
        assert.ok(doc.querySelector('#open-letter .about-letter-signature'));
        assert.equal(doc.querySelectorAll('#history [role="tab"]').length, 4, 'history displays 4 thematic stages');
        assert.equal(doc.querySelectorAll('#history [role="tabpanel"]').length, 1);
        assert.ok(doc.querySelector('#vision-mission .about-vm-panel'));
        assert.equal(doc.querySelectorAll('#core-values .about-value-card').length, 5);
        const leaderImgs = [...doc.querySelectorAll('#leadership .leader-card img')].map(img => img.getAttribute('src') || '');
        assert.equal(leaderImgs.length, 3, 'all 3 cleared leaders preserved');
        assert.ok(leaderImgs.every(src => /\/leader-(?:ha-ngoc-trung|duong-thi-luyen|do-thi-thu)\.webp$/.test(src)), 'only cleared leader portraits present');
        assert.equal(doc.querySelectorAll('#partners .pub-partner-tile').length, 12);
        assert.equal(doc.querySelectorAll('#achievements .about-cert-card').length, 3);
        assert.equal(doc.querySelectorAll('#achievements .about-cert-card img[src*="/assets/minhduc-v6/cert-"]').length, 3, 'all 3 redacted legal certificate previews rendered');
        assert.equal(doc.querySelectorAll('#achievements .about-cert-view-btn').length, 3, 'all 3 certificate viewer triggers rendered');
        assert.equal(doc.querySelectorAll('#activities .md-v16-activity').length, 4);
        assert.equal(doc.querySelectorAll('button.info-team-card').length, 4, 'sample profiles expose actual dialog triggers');
        for (const id of ['profile','open-letter','history','vision-mission','core-values','leadership','partners','achievements','activities','business-contact']) assert.ok(doc.getElementById(id), `${label}: preserved anchor ${id}`);
        assert.ok(doc.querySelector('form'), 'reference About ends with usable consultation form');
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
        const selectors = ['.md-ref-fee-section','.info-faq-section',...(!recruitment?['.info-service-customers']:[]),'.service-gallery',...(!admissions?['.info-contact-section']:[])];
        const nodes = selectors.map(selector=>doc.querySelector(selector));
        assert.ok(nodes.every(Boolean), `${label}: complete mapped service modules`);
        for(let i=1;i<nodes.length;i++) assert.ok(nodes[i-1].compareDocumentPosition(nodes[i]) & dom.window.Node.DOCUMENT_POSITION_FOLLOWING, `${label}: source service sequence ${selectors[i]}`);
        const slug = path.split('/').at(-1);
        const masthead = doc.querySelector('.md-photo-masthead');
        assert.ok(masthead.querySelector('h1') && masthead.querySelector('img[alt]'));
        assert.ok(doc.querySelector('.service-overview-actions :is(a,button)'), 'opening service overview offers the relevant action');
        const highlights = doc.querySelector(`[data-service-layout="${slug}"]`);
        const decisions = {
          'labor-supply': ['tbody tr',2], 'labor-leasing':['dl dt',3],
          recruitment:['dl dt',3], 'college-admissions':['article',2], 'hr-consulting':['article',3],
        };
        assert.ok(highlights, 'dedicated decision section for this service');
        const [selector,count]=decisions[slug];
        assert.equal(highlights.querySelectorAll(selector).length,count,`${slug}: actionable comparison content`);
        const fee = doc.querySelector('.md-ref-fee-section');
        assert.ok((consulting?fee:highlights).compareDocumentPosition(consulting?highlights:fee) & dom.window.Node.DOCUMENT_POSITION_FOLLOWING, 'consulting expertise follows fees; other mapped variants precede fees');
        const table = doc.querySelector('table.info-fee-table');
        if(recruitment){
          assert.equal(table,null,'executive reference uses a highlighted fee statement');
          assert.ok(fee.querySelector('.md-ref-fee-highlight'));
          assert.equal(doc.querySelector('.info-service-customers'),null,'executive template does not invent a customer band');
        } else {
          assert.ok(table.querySelector('caption')?.textContent.trim(), 'pricing example has a caption');
          assert.equal(table.querySelectorAll('thead th[scope="col"]').length, 3);
          assert.equal(table.querySelectorAll('tbody th[scope="row"]').length, table.querySelectorAll('tbody tr').length);
          assert.ok(table.closest('[tabindex="0"][role="region"]'), 'wide table remains keyboard reachable');
          assert.ok(doc.querySelector('.info-service-customers .partners-track'));
          assert.ok(doc.querySelector('.info-testimonial-rail[tabindex="0"][role="region"]'));
          assert.equal(doc.querySelectorAll('.info-testimonial-rail blockquote').length, 3);
        }
        const related=[...doc.querySelectorAll('.service-gallery-track article a')].map(link=>link.getAttribute('href'));
        assert.equal(new Set(related).size, 4);
        assert.ok(!related.includes(base + path),'related services exclude the current one');
        if (admissions) {
          for (const form of ['F05','F06']) assert.ok(doc.querySelector(`a[href="${base}/education?form=${form}#dang-ky"]`), `${label}: ${form} admissions link`);
          assert.equal(doc.querySelector('.info-contact-section form'), null, `${label}: admissions does not use F01`);
        } else {
          const choices = doc.querySelector('#business-contact form select[name="service"]');
          const values = {'labor-supply':'Giới thiệu & cung ứng nhân lực','labor-leasing':'Cho thuê lao động',recruitment:'Headhunt & lao động tay nghề','hr-consulting':'Setup tổ chức & phần mềm doanh nghiệp'};
          assert.equal(choices.value,values[slug],`${label}: inline F01 retains the service, including translated pages`);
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
        assert.equal(doc.querySelectorAll('.career-feature-grid article').length, 2);
        assert.ok(doc.querySelector('.careers-page .md-page-masthead h1'));
        assert.equal(doc.querySelectorAll('.career-rail-section').length,4);
        assert.equal(doc.querySelectorAll('.career-process-grid .career-step').length,4);
        assert.equal(doc.querySelectorAll('.career-questions .career-track article').length,3);
        assert.equal(doc.querySelectorAll('.career-track[data-auto-rail][tabindex="0"][aria-labelledby]').length,4);
        assert.equal(doc.querySelectorAll('.career-rail-controls > .career-carousel-pause').length,4,'each Careers rail exposes a pause control');
        const photos=[...doc.querySelectorAll('.career-gallery .career-track figure > button[aria-label] > img')];
        assert.equal(new Set(photos.map(photo=>photo.getAttribute('src'))).size,11,'eleven distinct real photographs open at larger size');
        assert.ok(photos.every(photo=>/\/minhduc-v1[68]\//.test(photo.getAttribute('src'))));
      }
      if (name === 'ConsultationPage') {
        assert.ok(doc.querySelector('.consultation-page .md-page-masthead h1'));
        assert.ok(doc.querySelector('form.consultation-choose input[type="date"]#consultation-date'));
        assert.equal(doc.querySelectorAll('input[type="radio"][name="consultation-time"]').length,4);
        assert.ok(doc.querySelector('.md-masthead-description').textContent.trim(), 'mock booking status is disclosed before interaction');
        assert.equal(doc.querySelectorAll('iframe,form[action]').length,0,'no external booking integration is silently enabled');
      }
      if (name === 'JobDetailPage') {
        assert.equal(doc.querySelector('.page-banner-main,.page-hero'), null, 'job detail has no extra image hero');
        assert.ok(doc.querySelector('.job-detail-intro h1'));
        assert.ok(doc.querySelector('.job-detail-layout > aside'));
        assert.ok(doc.querySelector('.job-apply-button,.job-closed'));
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
