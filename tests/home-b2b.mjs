import {build} from 'esbuild';
import {rm} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
import {JSDOM} from 'jsdom';
const output='.home-b2b-test.mjs';
try {
 await build({stdin:{contents:"export {default as Home} from './src/Home'; export {LocaleProvider} from './src/i18n'; export {loadLocale} from './src/i18n-runtime/catalog';",resolveDir:process.cwd(),sourcefile:'home-b2b-entry.tsx'},bundle:true,platform:'node',format:'esm',outfile:output,packages:'external',loader:{'.css':'empty'},logLevel:'silent'});
 const {Home,LocaleProvider,loadLocale}=await import(pathToFileURL(`${process.cwd()}/${output}`).href);
 const React=await import('react');const {renderToString}=await import('react-dom/server');const {MemoryRouter}=await import('react-router-dom');
 for(const locale of ['vi','en','zh','ko','ja']){
  await loadLocale(locale);
  const html=renderToString(React.createElement(LocaleProvider,{value:locale},React.createElement(MemoryRouter,null,React.createElement(Home))));
  const doc=new JSDOM(html).window.document;
  const services=[...doc.querySelectorAll('.service-gallery-card')];
  assert.equal(services.length,5);
  const titles=services.map(card=>card.querySelector('h3').textContent);
  assert.equal(new Set(titles).size,5);
  assert.deepEqual(services.map(card=>card.querySelector('a').getAttribute('href')),['labor-supply','labor-leasing','recruitment','college-admissions','hr-consulting'].map(slug=>'/services/'+slug));
  assert.equal(new Set(services.map(card=>card.querySelector('img').getAttribute('src'))).size,5);
  assert.equal(doc.querySelectorAll('.partners-strip').length,0);
  assert.equal(doc.querySelectorAll('.pub-partners-grid .pub-partner-tile').length,12);
  assert.equal(doc.querySelectorAll('.pub-partners-grid .pub-partner-tile--logo img').length,12);
  assert.equal(doc.querySelectorAll('.pub-partners-grid .pub-partner-tile--text').length,2);
  assert.ok(doc.querySelector('#business-contact .contact-form'));
  const contactModes=[...doc.querySelectorAll('#business-contact .form-mode button')];
  assert.deepEqual(contactModes.map(button=>button.dataset.contactMode),['F02','F01']);
  assert.equal(contactModes[0].getAttribute('aria-pressed'),'true');
  assert.equal(doc.querySelector('#business-contact [name="company"]'),null);
  assert.ok(doc.querySelector('#business-contact [name="message"]'));
  assert.ok(doc.querySelector('a[href="/about-us#profile"]'));
  assert.ok(doc.querySelector('.section-home-solution > div > a[href="/services"]'));
  assert.equal(doc.querySelectorAll('video').length,1);
  assert.ok(doc.querySelector('.home-film-poster'));
  const figureCards=[...doc.querySelectorAll('.home-figure')];
  assert.equal(figureCards.length,4);
  assert.ok(figureCards.every(card=>card.getAttribute('data-claim')==='po_confirmed'));
  const figures=figureCards.map(card=>card.querySelector('.motion-sr-only').textContent);
  assert.deepEqual(figures,['10+','500+','03',new Intl.NumberFormat(locale==='zh'?'zh-Hans':locale).format(10000)+'+']);
  assert.equal(doc.querySelectorAll('#about .pub-stats-note').length,0);
  assert.doesNotMatch(doc.body.textContent,/Nhân vật giả định|Số liệu mô phỏng/);

 }
 console.log('PASS homepage B2B: five services, PO-confirmed metrics, 10 official partner logos + 2 safe fallbacks, on-demand film and F02 default contact panel in five languages');
} finally {await rm(output,{force:true});}
