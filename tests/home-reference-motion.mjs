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
 let vietnameseTitles, vietnameseAboutHeading, vietnameseStatLabels;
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
  assert.equal(intro.querySelector('.pub-about-copy-col').dataset.reveal,'left');
  assert.equal(intro.querySelector('.pub-about-media-col').dataset.reveal,'right');
  const videoCard=intro.querySelector('.pub-intro-video-card');
  assert.ok(videoCard.querySelector('.pub-intro-video-trigger picture img[alt=""]'),'intro video card renders click-to-load poster thumbnail');
  assert.ok(videoCard.querySelector('source[type="image/avif"]') && videoCard.querySelector('source[type="image/webp"]'));
  assert.equal(intro.querySelectorAll('video').length,0,'zero upfront <video> byte fetch before user click');
  assert.equal(intro.querySelector('.home-about-action').getAttribute('href'),'/about-us#profile');
  const aboutHeading=intro.querySelector('#home-about-title').textContent.trim();
  const metrics=[...intro.querySelectorAll('.home-figures.pub-stats[data-count-group] > .home-figure.pub-stat')];
  assert.equal(metrics.length,4);
  assert.ok(metrics.every(x=>!x.hasAttribute('data-reveal') && x.getAttribute('data-claim')==='po_confirmed' && x.querySelector('[data-count-to]')),'shared counter group avoids nested reveals and marks po_confirmed claims');
  const srValues=metrics.map(x=>x.querySelector('.motion-sr-only').textContent);
  if(expectedMetrics[locale]) assert.deepEqual(srValues,expectedMetrics[locale],`${locale}: SSR stat values match authorized format`);
  else assert.deepEqual(srValues.slice(0,3),['10+','500+','03'],`${locale}: padded 03 and suffixes preserved`);
  const statLabels=metrics.map(x=>x.querySelector('.pub-stat-label').textContent.trim());
  assert.equal(intro.querySelector('.pub-stats-note'),null,`${locale}: obsolete unverified-stat disclaimer removed after PO confirmation`);
  if(locale==='vi'){
   vietnameseAboutHeading=aboutHeading;
   vietnameseStatLabels=statLabels;
  } else {
   assert.notEqual(aboutHeading,vietnameseAboutHeading,`${locale}: About heading is localized`);
   assert.ok(statLabels.every((label,i)=>label!==vietnameseStatLabels[i]),`${locale}: every stat label is localized`);
  }
  assert.equal(doc.querySelector('.section-home-solution h2').closest('[data-reveal]').dataset.reveal,'zoom');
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
 assert.match(motion,/data-reveal="zoom-right"\]\.motion-pending > \.motion-content\s*\{\s*transform:\s*translate3d\(calc\(-1 \* var\(--motion-travel-x,\s*100px\)\),\s*0,\s*0\) scale\(\.6\)/,'HR2B zoom-right starts from -100px X with .6 scale');
 assert.match(motion,/data-reveal="media"\]\.motion-pending > \.motion-content\s*\{\s*transform:\s*translate3d\(0,\s*32px,\s*0\) scale\(1\.05\)/,'media begins with cropped 1.05 scale inside stable frame');
 assert.match(motion,/data-reveal-frame\]\.motion-pending > \.motion-content[^}]*transition-duration:\s*var\(--motion-t2,\s*300ms\);\s*transition-delay:\s*0ms/,'reverse exit is short and has no stagger');
 assert.match(motion,/@media \(prefers-reduced-motion: no-preference\)/,'reveals require motion permission');
 const aboutCss=await readFile('src/home-about.css','utf8');
 assert.match(aboutCss,/transform:\s*translateY\(var\(--pub-shift-stat(?:\s*,\s*100px)?\)\)/,'stat cards enter from vertical lift inside single group frame');
 assert.match(aboutCss,/@media\s*\(prefers-reduced-motion:\s*reduce\)/,'about CSS explicitly collapses transitions on reduced motion');
 const homeAboutTsx=await readFile('src/HomeAbout.tsx','utf8');
 assert.match(homeAboutTsx,/<RevealFrame\b[^>]*delayMs=\{300\}[^>]*className="pub-stats-frame"/,'HomeAbout stat frame preserves 300ms RevealFrame reveal delay');
 assert.match(homeAboutTsx,/<AnimatedNumberGroup\b[^>]*duration=\{4000\}[^>]*delayMs=\{200\}[^>]*staggerMs=\{600\}[^>]*trigger="bottom"/,'HomeAbout counters preserve PO-approved 200/600/4000 bottom-triggered timing (not Option A)');
 console.log('PASS home motion: five locales, click-to-load intro video card, expo-out PO-confirmed stats and reduced-motion guards');
} finally {await rm(temp,{recursive:true,force:true})}
