import {build} from 'esbuild';
import {mkdir,readFile,rm} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {MemoryRouter} from 'react-router-dom';
import {JSDOM} from 'jsdom';

const temp='.home-reference-motion';await mkdir(temp,{recursive:true});
try {
 await build({stdin:{contents:"export {default as Home} from './src/Home'; export {LocaleProvider} from './src/i18n'; export {loadLocale} from './src/i18n-runtime/catalog';",resolveDir:process.cwd(),sourcefile:'home-reference-test.tsx'},bundle:true,platform:'node',format:'esm',packages:'external',loader:{'.css':'empty'},outfile:`${temp}/bundle.mjs`,logLevel:'silent'});
 const {Home,LocaleProvider,loadLocale}=await import(pathToFileURL(`${process.cwd()}/${temp}/bundle.mjs`).href);
 let vietnameseTitles, vietnameseAboutHeading, vietnameseStatLabels, vietnameseDisclaimers;
 const expectedMetrics={
  vi:['10+','500+','03','10.000+'],
  en:['10+','500+','03','10,000+'],
 };
 for(const locale of ['vi','en','zh','ko','ja']) {
  await loadLocale(locale);
  const html=renderToStaticMarkup(React.createElement(LocaleProvider,{value:locale},React.createElement(MemoryRouter,null,React.createElement(Home))));
  const dom=new JSDOM(html),doc=dom.window.document;
  const intro=doc.getElementById('about');
  assert.ok(intro.matches('.section-home-about.pub-about.pub-type'),'About root preserves section class and opts into .pub-type');
  assert.equal(intro.querySelector('.pub-about-head-title').dataset.reveal,'left');
  assert.equal(intro.querySelector('.pub-about-head-copy').dataset.reveal,'right');
  const panoramaFrame=intro.querySelector('.pub-about-panorama-frame');
  assert.equal(panoramaFrame.dataset.reveal,'media');
  assert.ok(panoramaFrame.querySelector('.pub-about-panorama picture img[alt]:not([alt=""])'),'panorama renders accessible team photo');
  assert.ok(panoramaFrame.querySelector('.pub-about-panorama source[type="image/avif"]') && panoramaFrame.querySelector('.pub-about-panorama source[type="image/webp"]'));
  assert.equal(intro.querySelector('.home-about-action').getAttribute('href'),'/about-us#profile');
  const aboutHeading=intro.querySelector('#home-about-title').textContent.trim();
  const metrics=[...intro.querySelectorAll('.home-figures.pub-stats[data-count-group] > .home-figure.pub-stat')];
  assert.equal(metrics.length,4);
  assert.ok(metrics.every(x=>!x.hasAttribute('data-reveal') && x.getAttribute('data-claim')==='unverified' && x.querySelector('[data-count-to]') && x.querySelector('.pub-stat-media picture img[alt=""]')),'shared counter group avoids nested reveals, marks unverified claims, and carries decorative hover photos');
  const srValues=metrics.map(x=>x.querySelector('.motion-sr-only').textContent);
  if(expectedMetrics[locale]) assert.deepEqual(srValues,expectedMetrics[locale],`${locale}: SSR stat values match authorized format`);
  else assert.deepEqual(srValues.slice(0,3),['10+','500+','03'],`${locale}: padded 03 and suffixes preserved`);
  const statLabels=metrics.map(x=>x.querySelector('.pub-stat-label').textContent.trim());
  const disclaimer=intro.querySelector('.pub-stats-note')?.textContent.trim();
  assert.ok(disclaimer,`${locale}: visible illustrative disclaimer rendered below stats`);
  if(locale==='vi'){
   vietnameseAboutHeading=aboutHeading;
   vietnameseStatLabels=statLabels;
   vietnameseDisclaimers=disclaimer;
  } else {
   assert.notEqual(aboutHeading,vietnameseAboutHeading,`${locale}: About heading is localized`);
   assert.ok(statLabels.every((label,i)=>label!==vietnameseStatLabels[i]),`${locale}: every stat label is localized`);
   assert.notEqual(disclaimer,vietnameseDisclaimers,`${locale}: stat disclaimer is localized`);
  }
  assert.equal(doc.querySelector('.section-home-solution h2').closest('[data-reveal]').dataset.reveal,'up');
  assert.equal(doc.querySelectorAll('.section-home-partners .pub-partners-grid .pub-partner-tile').length,12);
  assert.equal(doc.querySelectorAll('.partners-strip').length,0);
  const titles=[...doc.querySelectorAll('.service-gallery-card h3')].map(node=>node.textContent.trim());
  assert.equal(new Set(titles).size,5,'service titles remain visible and distinct');
  if(locale==='vi')vietnameseTitles=titles;
  else assert.ok(titles.every((title,i)=>title!==vietnameseTitles[i]),`${locale}: every service title is localized`);
  assert.equal(doc.querySelectorAll('[data-reveal] [data-reveal]').length,0,'no nested animated targets');
  dom.window.close();
 }
 const motion=await readFile('src/motion.css','utf8');
 assert.match(motion,/data-reveal="zoom-right"\]\.motion-pending > \.motion-content\s*\{\s*transform:\s*translateX\(calc\(-1 \* var\(--motion-travel,8px\)\)\) scale\(\.96\)/,'controlled zoom starts from the left');
 assert.match(motion,/data-reveal="media"\]\.motion-pending > \.motion-content\s*\{\s*transform:\s*translateY\(var\(--motion-travel,8px\)\) scale\(1\.04\)/,'media begins with a small cropped zoom');
 assert.match(motion,/data-reveal-frame\]\.motion-pending > \.motion-content[^}]*transition-duration:\s*var\(--motion-t2\);\s*transition-delay:\s*0ms/,'reverse exit is short and has no stagger');
 assert.match(motion,/@media \(prefers-reduced-motion: no-preference\)/,'reveals require motion permission');
 const aboutCss=await readFile('src/home-about.css','utf8');
 assert.match(aboutCss,/clip-path:\s*inset\(0 0 12% 0 round var\(--pub-radius-media(?:\s*,\s*20px)?\)\)/,'panorama uses reversible clip reveal');
 assert.match(aboutCss,/transform:\s*scale\(1\.06\)/,'panorama image zooms smoothly on reveal');
 assert.match(aboutCss,/transform:\s*translateY\(var\(--pub-shift-stat(?:\s*,\s*48px)?\)\)/,'stat cards enter from vertical lift inside single group frame');
 assert.match(aboutCss,/@media \(prefers-reduced-motion: reduce\)/,'about CSS explicitly collapses transitions on reduced motion');
 console.log('PASS home motion: five locales, documentary panorama reveals, 4000ms expo-out stats, disclaimers and reduced-motion guards');
} finally {await rm(temp,{recursive:true,force:true})}
